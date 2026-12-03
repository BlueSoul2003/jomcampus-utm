import {places,states,summarize,profile} from './catalog.mjs';
import {freshStatuses, matchesNow, placeURL} from './discovery.mjs';
import {campusMap} from './map.mjs';
const $=s=>document.querySelector(s);
const paths={
 map:'<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15"/>',
 book:'<rect x="5" y="3" width="15" height="18" rx="2"/><path d="M9 3v18m3-12h5m-5 4h4"/>',
 bolt:'<path d="M13 2 5 14h6l-1 8 9-13h-6z"/>',
 pin:'<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.3"/>',
 play:'<path d="m8 5 10 7-10 7z"/>', layers:'<path d="m2 8 10-5 10 5-10 5zM3 12l9 5 9-5M3 16l9 5 9-5"/>',
 rotate:'<path d="M20 9a8 8 0 1 0 .3 6M20 4v5h-5"/>',
 food:'<path d="M4 3v6a3 3 0 0 0 6 0V3M7 3v18M18 21V3c-3 2-4 5-4 10h4"/>',
 cafe:'<path d="M4 7h13v6a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6zM17 8h2a3 3 0 1 1 0 6h-2M3 21h16M8 2v2m4-2v2"/>',
 parking:'<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M9 17V7h4a3 3 0 1 1 0 6H9"/>',
 radio:'<circle cx="12" cy="12" r="2"/><path d="M7.7 7.7a6 6 0 0 0 0 8.6m8.6-8.6a6 6 0 0 1 0 8.6M4.7 4.7a10 10 0 0 0 0 14.6m14.6-14.6a10 10 0 0 1 0 14.6"/>',
 target:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/>',
 stamp:'<path d="m12 2 3 3 4 .7.7 4 2.3 2.3-2.3 3-.7 4-4 .7-3 2.3-3-2.3-4-.7-.7-4L2 12l2.3-2.3.7-4 4-.7z"/><path d="m8 12 3 3 5-6"/>'
};
const ico=k=>'<i aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">'+paths[k]+'</svg></i>';
document.querySelectorAll('[data-icon]').forEach(e=>e.outerHTML=ico(e.dataset.icon));
const icon=p=>ico(p.kind==='parking'?'parking':p.group==='Coffee outlet'?'cafe':'food');
const blank=()=>({live:{},recent:[],me:profile(0,[],0)});
let board=blank(),liveError='',demo=false,filter='all',chosen=places[0],view='map',generation=0,posting=false,timer;
let freshOnly=false;
let ready=false, pendingRead=null,modalToken=0;
const map=campusMap($('#model'),$('#pins'),id=>selectPlace(id));
let sampleTime=Date.now();
const starter=[['meranti','quiet',2],['meranti','open',5],['cengal','busy',4],['richiamo','open',9],['zus','quiet',3],['ktf','spaces',2],['meranti','quiet',1],['cengal','quiet',3],['ktf','spaces',1]];
const demoRows=starter.map(([place,status,min],i)=>({place,status,time:sampleTime-min*60000,seq:i+1,visitor:"sample-"+i,own:false,xp:0}));
const demoKey='jomcampus-practice-v1';
try{
 const stored=JSON.parse(sessionStorage.getItem(demoKey)||'[]');
 for(const row of stored)if(places.some(p=>p.id===row.place)&&Object.hasOwn(states,row.status)&&Number.isFinite(row.time)&&row.own)demoRows.push({...row,visitor:"practice-self"});
}catch{}
function practice(){
 const own=demoRows.filter(x=>x.own);
 return {live:summarize(demoRows),recent:[...demoRows].sort((a,b)=>b.time-a.time).slice(0,8),me:profile(own.length,[...new Set(own.map(x=>x.place))],own.reduce((n,x)=>n+x.xp,0))};
}
const age=t=>{const m=Math.max(0,Math.floor((Date.now()-t)/60000));return m===0?'Just now':m+' min ago'};
function entries(p){return freshStatuses(p,board.live)}
const dimensions={crowd:'Crowd',service:'Opening',parking:'Parking'};
function observation(x){
 const dimension=dimensions[states[x.status][1]];
 if(x.confidence==='mixed')return {label:dimension+' reports differ',tone:'mixed',source:x.reports+' recent reports'};
 return {label:states[x.status][0],tone:x.confidence==='corroborated'?x.status:'unconfirmed',source:x.confidence==='corroborated'?(x.reports+' matching reports'):'One report · Unconfirmed'};
}
function chips(p){
 const arr=entries(p);
 if(!arr.length)return '<span class="chip">'+(liveError&&!demo?'Unavailable':ready||demo?'Needs update':'Loading')+'</span>';
 return arr.map(x=>{
   const info=observation(x);
   return '<span class="observation"><span class="chip '+info.tone+'">'+info.label+'</span><small>'+info.source+' · '+age(x.time)+'</small></span>';
 }).join('');
}
function setNotice(text){const n=$('#notice');n.textContent=text;n.hidden=!text}
function toast(s){const n=$('#toast');clearTimeout(timer);n.textContent=s;n.hidden=false;timer=setTimeout(()=>n.hidden=true,3800)}
function render(){
 const previousFocus=document.activeElement,focusId=previousFocus?.id,focusPlace=previousFocus?.dataset.place;
 if(demo)board=practice();
 $('#xp').textContent=board.me.xp+' XP';
 $('#live').setAttribute('aria-pressed',String(!demo));$('#demo').setAttribute('aria-pressed',String(demo));
 setNotice(demo?'Demo mode · Sample reports and practice XP stay on this device.':liveError);
 $('#maptab').classList.toggle('active',view==='map');$('#journaltab').classList.toggle('active',view==='journal');
 $('#quickdock').hidden=view!=='map';$('#mapview').hidden=view!=='map';$('#journal').hidden=view!=='journal';
 $('#pagetitle').innerHTML=(view==='map'?'Campus now':'My journal')+'<span>.</span>';
 $('#sub').textContent=view==='map'?'Food courts, coffee stops and parking at UTM.':'Your field notes, campus stamps and scout progress.';
 if(view==='journal'){renderJournal();return}
 const list=places.filter(place=>(filter==='all'||place.kind===filter)&&(!freshOnly||matchesNow(place,board.live)));
 if(list.length&&!list.some(place=>place.id===chosen.id))chosen=list[0];
 const p=chosen;
 $('#dockplace').textContent=p.name;
 $('#quickreport span').textContent=demo?'Try an update':'Share an update';
 const d=$('#detail');d.className=p.kind;d.innerHTML='<div class="detailtop"><div class="bigicon">'+icon(p)+'</div><span class="eyebrow">SELECTED PLACE</span></div><h2>'+p.name+'</h2><p class="detailMeta">'+p.group+' · '+p.area+'</p><div class="chips">'+chips(p)+'</div><div class="detailfoot"><button id="report" class="action">'+ico('radio')+' '+(demo?'Try a report':'Share an update')+'</button><p class="hint">'+(demo?'Practice here from anywhere.':'On-site GPS check · up to 10 XP')+'</p></div>';
 if(list.length){
   $('#report').onclick=openSheet;
   const links=document.createElement('div');links.className='placeactions';
   const directions=document.createElement('a');
   directions.textContent='Directions';directions.target='_blank';directions.rel='noopener noreferrer';
   directions.href='https://www.google.com/maps/dir/?api=1&destination='+p.lat+','+p.lon;
   links.append(directions);
   if(location.protocol==='https:'||location.protocol==='http:'){
     const share=document.createElement('button');share.type='button';share.textContent='Share place';
     share.onclick=()=>sharePlace(p);links.append(share);
   }
   d.querySelector('.detailfoot').append(links);
 }else{
   d.className='no-match';d.innerHTML='<h2>No confirmed matches</h2><p>This filter needs two matching reports. Show all places to see individual updates.</p><button class="action" id="resetmatches">Show all places</button>';
   $('#resetmatches').onclick=()=>{freshOnly=false;render()};
 }
 $('#freshonly').checked=freshOnly;
 $('#freshlabel').textContent=filter==='parking'?'Spaces with 2+ matching reports':filter==='food'?'Quiet with 2+ matching reports':'Quiet food or spaces · 2+ matching reports';
 $('#placecount').textContent=list.length;
 $('#placelist').innerHTML=list.map(p=>'<button class="place '+p.kind+(p.id===chosen.id?' sel':'')+'" data-place="'+p.id+'" aria-pressed="'+(p.id===chosen.id)+'"><span class="placeicon">'+icon(p)+'</span><span><strong>'+p.name+'</strong><small>'+p.group+' · '+p.area+'</small></span><span class="placestate">'+chips(p)+'</span></button>').join('');
 document.querySelectorAll('[data-place]').forEach(b=>b.onclick=()=>{selectPlace(b.dataset.place);if(matchMedia('(max-width:700px)').matches)$('#detail').scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})});
 document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===filter)));
 const recent=places.flatMap(place=>entries(place).map(entry=>({place,entry}))).sort((x,y)=>y.entry.time-x.entry.time);
 $('#recent').innerHTML=recent.length?recent.slice(0,4).map(({place,entry})=>{
   const info=observation(entry);return '<div class="feedline">'+icon(place)+'<div><b>'+place.name+'</b><span>'+info.label+' · '+info.source+'</span></div><small>'+age(entry.time)+'</small></div>';
 }).join(''):'<p class="empty">Fresh observations will appear here after an on-site report.</p>';
 map.select(list.length?p.id:null,filter,list.map(place=>place.id));
 if(previousFocus && !previousFocus.isConnected && !sheet.open){
   const next=focusPlace?document.querySelector('[data-place="'+focusPlace+'"]'):focusId?document.getElementById(focusId):null;
   next?.focus({preventScroll:true});
 }
}
function renderJournal(){
 const m=board.me,covered=places.filter(p=>entries(p).length).length;
 $('#journal').innerHTML='<article><div class="eyebrow">SCOUT PROGRESS</div><h2>Level '+m.level+' · Campus scout</h2><p class="copy">'+m.xp+' XP earned · '+(m.next-m.xp)+' XP to level '+(m.level+1)+'</p><div class="progress"><div style="width:'+(m.xp%50)*2+'%"></div></div><p class="mini">'+m.count+' shared updates · '+covered+' of '+places.length+' places have a fresh report. '+(demo?'Practice journal.':'Progress is tied to this browser.')+'</p></article><article><div class="eyebrow">FIELD COLLECTION</div><h2>Campus stamps</h2><p class="copy">Your first report at each place unlocks its stamp.</p><div class="stampgrid">'+places.map(p=>'<div class="stamp '+(m.stampIds.includes(p.id)?'earned':'')+'"><span class="stampicon">'+icon(p)+'</span><div><b>'+p.name+'</b><small>'+(m.stampIds.includes(p.id)?'Collected':'Still to discover')+'</small></div></div>').join('')+'</div></article>';
}
async function refresh(){
 if(demo)return;
 const current=generation;
 if(pendingRead?.generation===current)return pendingRead.task;
 const task=(async()=>{try{
   const r=await fetch('/api/board',{cache:'no-store'});if(!r.ok)throw Error();
   const data=await r.json();if(current!==generation)return;board=data;ready=true;liveError='';
 }catch{if(current!==generation)return;liveError='Live connection unavailable. Try Demo or reconnect to see current reports.';ready=false;board=blank()}
 if(current===generation)render()})();
 pendingRead={generation:current,task};try{await task}finally{if(pendingRead?.task===task)pendingRead=null}
}
async function sharePlace(p){
 const url=placeURL(location.origin,p.id,demo);
 try{
   if(navigator.share){await navigator.share({title:p.name+' · JomCampus',url});return}
   await navigator.clipboard.writeText(url);toast('Place link copied');return;
 }catch(error){if(error.name==='AbortError')return}
 $('#sheetbody').innerHTML='<h2 id="sheet-title" class="dialogtitle">Share this place</h2><label for="sharelink">Copy this link</label><input id="sharelink" class="shareinput" readonly>';
 const input=$('#sharelink');input.value=url;sheet.showModal();input.select();
}
$('#freshonly').onchange=e=>{freshOnly=e.target.checked;render()};
function selectPlace(id){chosen=places.find(p=>p.id===id)||chosen;render()}
function switchMode(value){if(posting||demo===value)return;demo=value;generation++;ready=false;liveError='';board=value?practice():blank();render();if(!demo)refresh()}
function switchView(v){view=v;history.replaceState(null,'','#'+v);render()}
$('#maptab').onclick=()=>switchView('map');$('.brand').onclick=e=>{e.preventDefault();switchView('map')};$('#journaltab').onclick=$('#xpbutton').onclick=()=>switchView('journal');
$('#demo').onclick=()=>switchMode(true);$('#live').onclick=()=>switchMode(false);
document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;if(filter!=='all'&&chosen.kind!==filter)chosen=places.find(p=>p.kind===filter);render()});
$('#maptoggle').onclick=()=>{
 const button=$('#maptoggle');
 const open=button.getAttribute('aria-expanded')!=='true';
 button.setAttribute('aria-expanded',String(open));button.querySelector('span').textContent=open?'Hide 3D map':'Show 3D map';
};
$('#quickreport').onclick=openSheet;
$('#rotate').onclick=()=>map.rotate();$('#bigger').onclick=()=>map.zoom(.14);$('#smaller').onclick=()=>map.zoom(-.14);
const sheet=$('#sheet');$('#close').onclick=()=>sheet.close();sheet.onclose=()=>{modalToken++};
function openSheet(){
 if(posting||sheet.open)return;
 modalToken++;
 const body=$('#sheetbody');
 body.innerHTML='<div class="eyebrow">'+(demo?'PRACTICE':'ON SITE')+'</div><h2 id="sheet-title" class="dialogtitle">Share an update</h2><label class="fieldlabel" for="reportplace">Where are you?</label><select id="reportplace"></select><fieldset id="statusset"><legend>What do you see?</legend><div class="options"></div></fieldset><p class="hint" id="feedback" role="status"></p><button type="button" class="action" id="sendreport" disabled>Choose a status</button>';
 const select=$('#reportplace'),options=body.querySelector('.options'),send=$('#sendreport');
 for(const p of places)select.add(new Option(p.name,p.id));
 select.value=chosen.id;
 let place,selected;
 function showOptions(){
   place=places.find(p=>p.id===select.value);selected=null;send.disabled=true;send.textContent='Choose a status';
   $('#feedback').textContent=demo?'Practice updates stay in this browser.':'Sending checks your location once. Check the outlet name before sharing.';
   const values=place.kind==='parking'?['spaces','full']:['quiet','busy','open','closed'];
   options.innerHTML=values.map(value=>'<button type="button" class="pick" data-status="'+value+'" aria-pressed="false">'+states[value][0]+'</button>').join('');
   for(const button of options.children)button.onclick=()=>{
     selected=button.dataset.status;
     for(const b of options.children)b.setAttribute('aria-pressed',String(b===button));
     send.disabled=false;send.textContent='Share “'+states[selected][0]+'”';
     $('#feedback').textContent=place.name+' · '+(demo?'Practice report':'One on-site location check');
   };
 }
 select.onchange=showOptions;showOptions();send.onclick=()=>{if(selected)submit(place,selected)};
 sheet.showModal();
}
function here(){return new Promise((res,rej)=>{
 if(!navigator.geolocation)return rej(Error('Location is unavailable. Try a phone on HTTPS.'));
 navigator.geolocation.getCurrentPosition(pos=>res({lat:pos.coords.latitude,lon:pos.coords.longitude,accuracy:pos.coords.accuracy,measuredAt:pos.timestamp}),err=>rej(Error(err.code===1?'Location permission is off. Allow location in your browser and try again.':err.code===3?'Location timed out. Try again near the entrance.':'Location is unavailable. Move outside and try again.')),{enableHighAccuracy:true,maximumAge:0,timeout:13000});
})}
async function submit(p,status){
 if(posting)return;posting=true;const token=modalToken;
 const buttons=[...sheet.querySelectorAll('[data-status],#sendreport,#reportplace')];buttons.forEach(b=>b.disabled=true);
 const feedback=$('#feedback');let xp=0;
 try{
   if(demo){
    const now=Date.now(),same=demoRows.filter(x=>x.own&&x.place===p.id);
    if(same.some(x=>states[x.status][1]===states[status][1]&&now-x.time<600000))throw Error('Practice update already saved. Try another status or place.');
    xp=same.some(x=>now-x.time<900000)?0:10;demoRows.push({place:p.id,status,time:now,seq:demoRows.length+1,own:true,visitor:"practice-self",xp});
    try{sessionStorage.setItem(demoKey,JSON.stringify(demoRows.filter(x=>x.own)))}catch{}
   }else{
    if(!ready){await refresh();if(!ready)throw Error('The live board is offline. Try again when connected.')}
    feedback.textContent='Checking your location…';const position=await here();
    if(token!==modalToken)return;
    feedback.textContent='Saving your report…';
    const r=await fetch('/api/report',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({place:p.id,status,...position})});
    const data=await r.json();if(!r.ok)throw Error(data.error||'Unable to save your report.');xp=data.xp;generation++;await refresh();
   }
   if(token===modalToken){
     freshOnly=false;if(filter!=='all'&&filter!==p.kind)filter=p.kind;chosen=p;sheet.close();
   }
   render();toast((demo?'Practice saved':'Update shared')+(xp?' · +'+xp+' XP':'')+' · '+p.name);
 }catch(e){if(token===modalToken){feedback.textContent=e.message||'Please try again.';$('#sendreport').textContent='Try again'}}
 finally{posting=false;buttons.forEach(b=>b.disabled=false)}
}
const linkedPlace=new URLSearchParams(location.search).get('place');
chosen=places.find(p=>p.id===linkedPlace)||chosen;
view=location.hash==='#journal'?'journal':'map';if(new URLSearchParams(location.search).get('demo')==='1')demo=true;
render();refresh();setInterval(()=>{if(!document.hidden){if(demo)render();else refresh()}},10000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
