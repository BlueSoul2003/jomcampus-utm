import {places,states,summarize,profile,distance} from './catalog.mjs';
import {freshStatuses, matchesNow, placeURL} from './discovery.mjs';
import {campusMap} from './map.mjs';

const $=s=>document.querySelector(s);
const paths={
 map:'<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15"/>',
 book:'<rect x="5" y="3" width="15" height="18" rx="2"/><path d="M9 3v18m3-12h5m-5 4h4"/>',
 bolt:'<path d="M13 2 5 14h6l-1 8 9-13h-6z"/>',
 pin:'<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.3"/>',
 play:'<path d="m8 5 10 7-10 7z"/>',
 layers:'<path d="m2 8 10-5 10 5-10 5zM3 12l9 5 9-5M3 16l9 5 9-5"/>',
 rotate:'<path d="M20 9a8 8 0 1 0 .3 6M20 4v5h-5"/>',
 food:'<path d="M4 3v6a3 3 0 0 0 6 0V3M7 3v18M18 21V3c-3 2-4 5-4 10h4"/>',
 cafe:'<path d="M4 7h13v6a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6zM17 8h2a3 3 0 1 1 0 6h-2M3 21h16M8 2v2m4-2v2"/>',
 parking:'<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M9 17V7h4a3 3 0 1 1 0 6H9"/>',
 radio:'<circle cx="12" cy="12" r="2"/><path d="M7.7 7.7a6 6 0 0 0 0 8.6m8.6-8.6a6 6 0 0 1 0 8.6M4.7 4.7a10 10 0 0 0 0 14.6m14.6-14.6a10 10 0 0 1 0 14.6"/>',
 target:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/>',
 check:'<path d="M20 6 9 17l-5-5"/>',
 stamp:'<path d="m12 2 3 3 4 .7.7 4 2.3 2.3-2.3 3-.7 4-4 .7-3 2.3-3-2.3-4-.7-.7-4L2 12l2.3-2.3.7-4 4-.7z"/><path d="m8 12 3 3 5-6"/>'
};
const ico=k=>'<i aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">'+paths[k]+'</svg></i>';
document.querySelectorAll('[data-icon]').forEach(e=>e.outerHTML=ico(e.dataset.icon));
const icon=p=>ico(p.kind==='parking'?'parking':p.group==='Coffee outlet'?'cafe':'food');

const I18N={
 en:{
  placesTab:'Places',journalTab:'Journal',guideTitle:'Campus guide',journalTitle:'My journal',
  mastSub:'Live student checks for food & parking',
  studentReports:'Student reports',sampleReports:'Sample reports',offline:'Offline',
  refresh:'Refresh',boardUpdated:'Board updated',
  mapTitle:'Campus map',mapSub:'Tap a pin or drag to rotate',nearMe:'Near me',
  hideMap:'Hide',showMap:'Show',keyOk:'Quiet',keyMix:'Mixed',keyWarn:'Busy',
  placesHeading:'Places',filterAll:'All',filterFood:'Food',filterParking:'Parking',
  freshAll:'Confirmed quiet places or free parking',freshFood:'Confirmed quiet places only',freshPark:'Confirmed spaces only',
  recentHeading:'Latest observations',recentEmpty:'Fresh observations will appear here after an on-site report.',
  footerNote:'UTM Johor Bahru · Student pilot',
  shareUpdate:'Share an update',tryUpdate:'Try an update',directions:'Directions',sharePlace:'Share place',
  confirmBtn:'Still true · Confirm',checkingGps:'Checking GPS…',confirming:'Confirming…',
  confirmedToast:'Confirmed',updateShared:'Update shared',practiceSaved:'Practice saved',
  noMatchesTitle:'No confirmed matches',noMatchesBody:'This filter needs two matching reports. Show all places to see individual updates.',showAllPlaces:'Show all places',
  status:{quiet:'Quiet',busy:'Busy',open:'Open',closed:'Closed',spaces:'Spaces available',full:'Full'},
  desc:{quiet:'< 5 min wait',busy:'> 15 min wait',open:'Serving now',closed:'Not serving',spaces:'Open bays visible',full:'No bays left'},
  dim:{crowd:'Crowd',service:'Opening',parking:'Parking'},
  group:{'Food court':'Food court','Coffee outlet':'Coffee outlet','Parking zone':'Parking zone'},
  differ:'reports differ',matching:'matching reports',recentReps:'recent reports',
  unconfirmed:'One report · Unconfirmed',needsUpdate:'Needs update',loading:'Loading',unavailable:'Unavailable',
  tapToUpdate:'Tap to view or share an update',checkingLatest:'Checking latest student reports…',reconnectDemo:'Reconnect or try Demo',
  justNow:'Just now',minAgo:'min ago',moreStatus:'status',
  sheetPractice:'Practice report',sheetLive:'On-site report',sheetTitle:'What’s it like?',
  placeLabel:'Place',autoGps:'Auto-match GPS',chooseObs:'Choose one observation',chooseStatus:'Choose a status',
  sharePrefix:'Share',tryAgain:'Try again',
  hintDemo:'Practice reports stay on this device.',hintLive:'Sending checks your location once.',
  oneGpsCheck:'One on-site location check',savingReport:'Saving your report…',
  shareDialogTitle:'Share this place',copyLinkLabel:'Copy this link',linkCopied:'Place link copied',
  demoGpsMatched:'Demo GPS · Selected',locating:'Finding nearest spot…',nearestPrefix:'Nearest:',
  journalEyebrow:'Scout progress',levelPrefix:'Level',xpEarned:'XP earned',xpToNext:'XP to level',
  sharedUpdates:'shared updates',ofPlaces:'of',placesFresh:'places have a fresh report.',
  practiceJournal:'Practice journal.',browserProgress:'Progress is tied to this browser.',
  stampsEyebrow:'Places visited',stampsTitle:'Campus stamps',stampsCopy:'Your first report at each place unlocks its stamp.',
  collected:'Collected',toDiscover:'Still to discover',
  ranks:['Freshie Scout','Arked Explorer','Parking Hero','UTM Legend'],
  errPracticeDup:'Practice update already saved. Try another status or place.',
  errBoardOffline:'The live board is offline. Try again when connected.',
  errSaveFailed:'Unable to save your report.',
  errLiveFetch:'Live connection unavailable. Try Demo or reconnect to see current reports.',
  errNoGeo:'Location is unavailable. Try a phone on HTTPS.',
  errGeoDenied:'Location permission is off. Allow location in your browser and try again.',
  errGeoTimeout:'Location timed out. Try again near the entrance.',
  errGeoOther:'Location is unavailable. Move outside and try again.'
 },
 bm:{
  placesTab:'Lokasi',journalTab:'Jurnal',guideTitle:'Panduan kampus',journalTitle:'Jurnal saya',
  mastSub:'Semakan masa nyata makanan & parkir oleh pelajar',
  studentReports:'Laporan pelajar',sampleReports:'Laporan contoh',offline:'Luar talian',
  refresh:'Muat semula',boardUpdated:'Status dikemas kini',
  mapTitle:'Peta kampus',mapSub:'Ketik pin atau seret untuk putar',nearMe:'Berdekatan',
  hideMap:'Sembunyi',showMap:'Papar',keyOk:'Lengang',keyMix:'Bercampur',keyWarn:'Sesak',
  placesHeading:'Lokasi',filterAll:'Semua',filterFood:'Makanan',filterParking:'Parkir',
  freshAll:'Lokasi lengang atau parkir kosong yang disahkan',freshFood:'Lokasi lengang disahkan sahaja',freshPark:'Parkir ada kosong disahkan sahaja',
  recentHeading:'Laporan terkini',recentEmpty:'Laporan baharu akan muncul selepas kemas kini di lokasi.',
  footerNote:'UTM Johor Bahru · Projek pelajar',
  shareUpdate:'Kongsi status',tryUpdate:'Cuba kemas kini',directions:'Arah jalan',sharePlace:'Kongsi lokasi',
  confirmBtn:'Sahkan betul',checkingGps:'Menyemak GPS…',confirming:'Mengesahkan…',
  confirmedToast:'Disahkan',updateShared:'Status dikongsi',practiceSaved:'Latihan disimpan',
  noMatchesTitle:'Tiada padanan disahkan',noMatchesBody:'Penapis ini perlukan dua laporan sepadan. Papar semua lokasi untuk lihat laporan tunggal.',showAllPlaces:'Papar semua lokasi',
  status:{quiet:'Lengang',busy:'Sesak',open:'Buka',closed:'Tutup',spaces:'Ada parkir',full:'Penuh'},
  desc:{quiet:'Tunggu < 5 min',busy:'Tunggu > 15 min',open:'Sedang beroperasi',closed:'Tidak beroperasi',spaces:'Petak kosong ada',full:'Tiada petak kosong'},
  dim:{crowd:'Orang ramai',service:'Operasi',parking:'Parkir'},
  group:{'Food court':'Medan selera','Coffee outlet':'Kedai kopi','Parking zone':'Zon parkir'},
  differ:'laporan berbeza',matching:'laporan sepadan',recentReps:'laporan terkini',
  unconfirmed:'1 laporan · Belum disahkan',needsUpdate:'Perlu kemas kini',loading:'Memuatkan',unavailable:'Tidak tersedia',
  tapToUpdate:'Ketik untuk lihat atau kongsi status',checkingLatest:'Menyemak laporan pelajar terkini…',reconnectDemo:'Sambung semula atau cuba Demo',
  justNow:'Baru sahaja',minAgo:'min lalu',moreStatus:'status lagi',
  sheetPractice:'Laporan latihan',sheetLive:'Laporan di lokasi',sheetTitle:'Macam mana di sini?',
  placeLabel:'Lokasi',autoGps:'Auto GPS',chooseObs:'Pilih satu pemerhatian',chooseStatus:'Pilih status dahulu',
  sharePrefix:'Kongsi',tryAgain:'Cuba lagi',
  hintDemo:'Laporan latihan hanya disimpan pada peranti ini.',hintLive:'Menghantar akan semak lokasi anda sekali.',
  oneGpsCheck:'Satu semakan GPS di lokasi',savingReport:'Menyimpan laporan…',
  shareDialogTitle:'Kongsi lokasi ini',copyLinkLabel:'Salin pautan ini',linkCopied:'Pautan lokasi disalin',
  demoGpsMatched:'GPS Demo · Dipilih',locating:'Mencari lokasi terdekat…',nearestPrefix:'Terdekat:',
  journalEyebrow:'Kemajuan pengakap',levelPrefix:'Tahap',xpEarned:'XP terkumpul',xpToNext:'XP ke tahap',
  sharedUpdates:'kemas kini dikongsi',ofPlaces:'daripada',placesFresh:'lokasi ada laporan baharu.',
  practiceJournal:'Jurnal latihan.',browserProgress:'Kemajuan disimpan dalam pelayar ini.',
  stampsEyebrow:'Lokasi dilawati',stampsTitle:'Cop kampus',stampsCopy:'Laporan pertama di setiap lokasi membuka copnya.',
  collected:'Diperoleh',toDiscover:'Belum diterokai',
  ranks:['Pengakap Baru','Penjelajah Arked','Wira Parkir','Legenda UTM'],
  errPracticeDup:'Status latihan sudah disimpan. Cuba status atau lokasi lain.',
  errBoardOffline:'Papan langsung luar talian. Cuba lagi bila bersambung.',
  errSaveFailed:'Gagal menyimpan laporan anda.',
  errLiveFetch:'Sambungan langsung tidak tersedia. Cuba Demo atau sambung semula.',
  errNoGeo:'Lokasi tidak tersedia. Gunakan telefon dengan HTTPS.',
  errGeoDenied:'Kebenaran lokasi dimatikan. Benarkan lokasi dalam pelayar dan cuba lagi.',
  errGeoTimeout:'Semakan lokasi tamat tempoh. Cuba lagi berhampiran pintu masuk.',
  errGeoOther:'Lokasi tidak tersedia. Bergerak ke ruang terbuka dan cuba lagi.'
 },
 zh:{
  placesTab:'地点',journalTab:'记录',guideTitle:'校园实况',journalTitle:'我的记录',
  mastSub:'UTM 学生现场回报食堂人流与停车位',
  studentReports:'学生实况',sampleReports:'演示数据',offline:'离线',
  refresh:'刷新',boardUpdated:'看板已更新',
  mapTitle:'校园地图',mapSub:'点选地标或拖动旋转',nearMe:'最近地点',
  hideMap:'收起',showMap:'展开',keyOk:'顺畅',keyMix:'有分歧',keyWarn:'拥挤',
  placesHeading:'地点列表',filterAll:'全部',filterFood:'餐饮',filterParking:'停车',
  freshAll:'仅看已确认人少或有空位',freshFood:'仅看已确认人少的餐饮',freshPark:'仅看已确认有空位的停车区',
  recentHeading:'最新动态',recentEmpty:'有同学现场上报后，最新状态会显示在这里。',
  footerNote:'UTM Johor Bahru · 学生试点',
  shareUpdate:'上报实况',tryUpdate:'试着上报',directions:'导航路线',sharePlace:'分享地点',
  confirmBtn:'仍属实 · 确认',checkingGps:'正在核对定位…',confirming:'正在确认…',
  confirmedToast:'已确认',updateShared:'已上报实况',practiceSaved:'演示记录已保存',
  noMatchesTitle:'暂无已确认地点',noMatchesBody:'此筛选需要至少两位同学交叉印证。显示全部地点即可查看单条实况。',showAllPlaces:'显示全部地点',
  status:{quiet:'人少',busy:'人多',open:'营业中',closed:'已打烊',spaces:'有空位',full:'已满'},
  desc:{quiet:'排队 < 5 分钟',busy:'排队 > 15 分钟',open:'正常开放',closed:'暂停营业',spaces:'可见空车位',full:'暂无空位'},
  dim:{crowd:'人流',service:'营业',parking:'车位'},
  group:{'Food court':'食堂','Coffee outlet':'咖啡店','Parking zone':'停车区'},
  differ:'上报存在分歧',matching:'条一致上报',recentReps:'条近期上报',
  unconfirmed:'1 条上报 · 待交叉确认',needsUpdate:'待更新',loading:'加载中',unavailable:'暂不可用',
  tapToUpdate:'点击查看详情或上报实况',checkingLatest:'正在读取最新实况…',reconnectDemo:'重连网络或切换 Demo',
  justNow:'刚刚',minAgo:'分钟前',moreStatus:'项状态',
  sheetPractice:'演示上报',sheetLive:'现场上报',sheetTitle:'现在情况如何？',
  placeLabel:'地点',autoGps:'定位匹配',chooseObs:'选择一项实况',chooseStatus:'请先选择状态',
  sharePrefix:'提交',tryAgain:'重试',
  hintDemo:'演示上报只保存在本机浏览器中。',hintLive:'提交时会校验一次你的现场位置。',
  oneGpsCheck:'仅做一次现场定位校验',savingReport:'正在提交实况…',
  shareDialogTitle:'分享该地点',copyLinkLabel:'复制链接',linkCopied:'地点链接已复制',
  demoGpsMatched:'演示定位 · 已选中',locating:'正在查找最近地点…',nearestPrefix:'最近地点：',
  journalEyebrow:'探索进度',levelPrefix:'等级',xpEarned:'已获得 XP',xpToNext:'XP 升至下一级',
  sharedUpdates:'次实况分享',ofPlaces:'/',placesFresh:'个地点已有新鲜实况。',
  practiceJournal:'当前为演示记录。',browserProgress:'进度仅保存在当前浏览器。',
  stampsEyebrow:'去过的地点',stampsTitle:'校园印章',stampsCopy:'每个地点首次有效上报即可解锁对应印章。',
  collected:'已收集',toDiscover:'待解锁',
  ranks:['校园新手','食堂达人','找位能手','UTM 传奇'],
  errPracticeDup:'这条演示状态刚刚提交过，试试其他状态或地点。',
  errBoardOffline:'实时看板离线，请联网后重试。',
  errSaveFailed:'无法保存上报，请稍后再试。',
  errLiveFetch:'暂无法连接实时看板，请切换 Demo 或重连网络。',
  errNoGeo:'无法读取定位，请用手机通过 HTTPS 打开。',
  errGeoDenied:'定位权限已关闭，请在浏览器允许定位后重试。',
  errGeoTimeout:'定位超时，请移至空旷处或入口附近重试。',
  errGeoOther:'暂时无法定位，请移步室外后重试。'
 }
};

const langKey='jomcampus-lang-v1';
let lang='en';
try{const saved=localStorage.getItem(langKey);if(saved&&Object.hasOwn(I18N,saved))lang=saved}catch{}
const t=k=>I18N[lang][k]??I18N.en[k]??k;
const statusLabel=s=>I18N[lang].status[s]||states[s][0];
const statusDesc=s=>I18N[lang].desc[s]||'';
const groupLabel=g=>I18N[lang].group[g]||g;
const rankTitle=level=>{const list=I18N[lang].ranks;return list[Math.min(list.length-1,Math.max(0,level-1))]};

const blank=()=>({live:{},recent:[],me:profile(0,[],0)});
let board=blank(),liveError='',demo=false,filter='all',chosen=places[0],view='map',generation=0,posting=false,timer;
let freshOnly=false;
let ready=false, pendingRead=null,modalToken=0;
const map=campusMap($('#model'),$('#pins'),id=>selectPlace(id));

let sampleTime=Date.now();
const starter=[['meranti','quiet',2],['meranti','open',3],['cengal','busy',4],['richiamo','open',9],['zus','quiet',3],['ktf','spaces',2],['meranti','quiet',1],['cengal','quiet',3],['ktf','spaces',1]];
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

const age=tm=>{const m=Math.max(0,Math.floor((Date.now()-tm)/60000));return m===0?t('justNow'):(lang==='zh'?m+t('minAgo'):m+' '+t('minAgo'))};
function entries(p){return freshStatuses(p,board.live)}

function observation(x){
 const dimName=I18N[lang].dim[states[x.status][1]];
 if(x.confidence==='mixed'){
   return {
     label:lang==='zh'?dimName+t('differ'):dimName+' '+t('differ'),
     tone:'mixed',
     source:lang==='zh'?x.reports+t('recentReps'):x.reports+' '+t('recentReps')
   };
 }
 return {
   label:statusLabel(x.status),
   tone:x.confidence==='corroborated'?x.status:'unconfirmed',
   source:x.confidence==='corroborated'?(lang==='zh'?x.reports+t('matching'):x.reports+' '+t('matching')):t('unconfirmed')
 };
}

function chips(p,allowConfirm=false){
 const arr=entries(p);
 if(!arr.length)return '<span class="chip">'+(liveError&&!demo?t('unavailable'):ready||demo?t('needsUpdate'):t('loading'))+'</span>';
 return arr.map(x=>{
   const info=observation(x);
   const confirmHtml=allowConfirm&&x.confidence==='single'
     ?'<button type="button" class="confirm-btn" data-confirm-status="'+x.status+'">'+ico('check')+'<span>'+t('confirmBtn')+'</span></button>'
     :'';
   return '<span class="observation"><span class="chip '+info.tone+'">'+info.label+'</span><small>'+info.source+' · '+age(x.time)+'</small>'+confirmHtml+'</span>';
 }).join('');
}

function placeCardState(p){
 const arr=entries(p);
 if(!arr.length){
   const label=liveError&&!demo?t('unavailable'):ready||demo?t('needsUpdate'):t('loading');
   const meta=liveError&&!demo?t('reconnectDemo'):ready||demo?t('tapToUpdate'):t('checkingLatest');
   return {badge:'<span class="chip">'+label+'</span>',meta,tone:'idle'};
 }
 const primary=arr.find(x=>x.confidence==='mixed' || x.status==='closed') || arr.find(x=>states[x.status][1]==='crowd') || arr[0];
 const info=observation(primary);
 const extra=arr.length>1?' · +'+(arr.length-1)+(lang==='zh'?t('moreStatus'):' '+t('moreStatus')):'';
 return {
   badge:'<span class="chip '+info.tone+'">'+info.label+'</span>',
   meta:info.source+' · '+age(primary.time)+extra,
   tone:info.tone
 };
}

function setNotice(text){const n=$('#notice');n.textContent=text;n.hidden=!text}
function toast(s){const n=$('#toast');clearTimeout(timer);n.textContent=s;n.hidden=false;timer=setTimeout(()=>n.hidden=true,3800)}

function updateStaticCopy(){
 document.documentElement.lang=lang==='zh'?'zh-Hans':lang==='bm'?'ms':'en';
 $('#maptab').textContent=t('placesTab');
 $('#journaltab').textContent=t('journalTab');
 $('#mastsub').textContent=t('mastSub');
 $('#refreshlabel').textContent=t('refresh');
 $('#maptitle').textContent=t('mapTitle');
 $('#mapsubtitle').textContent=t('mapSub');
 $('#locatelabel').textContent=t('nearMe');
 const open=$('#maptoggle').getAttribute('aria-expanded')==='true';
 $('#maptoggle .maptoggle-label').textContent=open?t('hideMap'):t('showMap');
 $('[data-key="ok"]').textContent=t('keyOk');
 $('[data-key="mix"]').textContent=t('keyMix');
 $('[data-key="warn"]').textContent=t('keyWarn');
 $('#placesheading').textContent=t('placesHeading');
 $('[data-filter="all"]').textContent=t('filterAll');
 $('[data-filter="food"] span').textContent=t('filterFood');
 $('[data-filter="parking"] span').textContent=t('filterParking');
 $('#recentheading').textContent=t('recentHeading');
 $('#footernote').textContent=t('footerNote');
 document.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===lang)));
}

function render(){
 const previousFocus=document.activeElement,focusId=previousFocus?.id,focusPlace=previousFocus?.dataset.place;
 if(demo)board=practice();
 updateStaticCopy();
 $('#xp').textContent=board.me.xp+' XP';
 $('#live').setAttribute('aria-pressed',String(!demo));
 $('#demo').setAttribute('aria-pressed',String(demo));
 $('#refreshbtn').hidden=demo;
 setNotice(demo?'':liveError);
 $('#modehint').textContent=demo?t('sampleReports'):liveError?t('offline'):t('studentReports');
 document.body.classList.toggle('in-journal',view==='journal');
 $('#maptab').classList.toggle('active',view==='map');
 $('#journaltab').classList.toggle('active',view==='journal');
 $('#quickdock').hidden=view!=='map';
 $('#mapview').hidden=view!=='map';
 $('#journal').hidden=view!=='journal';
 $('#pagetitle').textContent=view==='map'?t('guideTitle'):t('journalTitle');

 if(view==='journal'){renderJournal();return}
 const list=places.filter(place=>(filter==='all'||place.kind===filter)&&(!freshOnly||matchesNow(place,board.live)));
 if(list.length&&!list.some(place=>place.id===chosen.id))chosen=list[0];
 const p=chosen;
 $('#dockplace').textContent=p.name;
 $('#quickreport span').textContent=demo?t('tryUpdate'):t('shareUpdate');
 const d=$('#detail');
 d.className=p.kind;
 d.innerHTML='<p class="detailMeta">'+icon(p)+groupLabel(p.group)+' · '+p.area+'</p><h2>'+p.name+'</h2><div class="chips">'+chips(p,true)+'</div><div class="detailfoot"><button id="report" class="action">'+ico('radio')+' '+(demo?t('tryUpdate'):t('shareUpdate'))+'</button></div>';
 if(list.length){
   $('#report').onclick=openSheet;
   d.querySelectorAll('[data-confirm-status]').forEach(btn=>{
     btn.onclick=()=>confirmObservation(p,btn.dataset.confirmStatus,btn);
   });
   const links=document.createElement('div');links.className='placeactions';
   const directions=document.createElement('a');
   directions.textContent=t('directions');directions.target='_blank';directions.rel='noopener noreferrer';
   directions.href='https://www.google.com/maps/dir/?api=1&destination='+p.lat+','+p.lon;
   links.append(directions);
   if(location.protocol==='https:'||location.protocol==='http:'){
     const share=document.createElement('button');share.type='button';share.textContent=t('sharePlace');
     share.onclick=()=>sharePlace(p);links.append(share);
   }
   d.querySelector('.detailfoot').append(links);
 }else{
   d.className='no-match';
   d.innerHTML='<h2>'+t('noMatchesTitle')+'</h2><p>'+t('noMatchesBody')+'</p><button class="action" id="resetmatches">'+t('showAllPlaces')+'</button>';
   $('#resetmatches').onclick=()=>{freshOnly=false;render()};
 }
 $('#freshonly').checked=freshOnly;
 $('#freshlabel').textContent=filter==='parking'?t('freshPark'):filter==='food'?t('freshFood'):t('freshAll');
 $('#placecount').textContent=list.length;
 $('#placelist').innerHTML=list.map(place=>{
   const card=placeCardState(place);
   return '<button type="button" class="place '+place.kind+(place.id===chosen.id?' sel':'')+'" data-place="'+place.id+'" aria-pressed="'+(place.id===chosen.id)+'"><span class="place-top"><span class="place-id"><span class="placeicon">'+icon(place)+'</span><span class="place-titles"><strong>'+place.name+'</strong><small>'+groupLabel(place.group)+' · '+place.area+'</small></span></span><span class="placestate">'+card.badge+'</span></span><span class="place-meta">'+card.meta+'</span></button>';
 }).join('');
 document.querySelectorAll('[data-place]').forEach(b=>b.onclick=()=>{
   selectPlace(b.dataset.place);
   if(matchMedia('(max-width:700px)').matches){
     const detail=$('#detail');
     if(detail.getBoundingClientRect().top<56){
       detail.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
     }
   }
 });
 document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===filter)));
 const recent=places.flatMap(place=>entries(place).map(entry=>({place,entry}))).sort((x,y)=>y.entry.time-x.entry.time);
 $('#recent').innerHTML=recent.length?recent.slice(0,4).map(({place,entry})=>{
   const info=observation(entry);
   return '<div class="feedline">'+icon(place)+'<div class="feedmain"><b>'+place.name+'</b><div class="feedsub"><span class="chip '+info.tone+'">'+info.label+'</span><span>'+info.source+'</span></div></div><small>'+age(entry.time)+'</small></div>';
 }).join(''):'<p class="empty">'+t('recentEmpty')+'</p>';

 const statusTones=Object.fromEntries(places.map(place=>[place.id,placeCardState(place).tone]));
 map.select(list.length?p.id:null,filter,list.map(place=>place.id),statusTones);

 if(previousFocus && !previousFocus.isConnected && !sheet.open){
   const next=focusPlace?document.querySelector('[data-place="'+focusPlace+'"]'):focusId?document.getElementById(focusId):null;
   next?.focus({preventScroll:true});
 }
}

function renderJournal(){
 const m=board.me,covered=places.filter(p=>entries(p).length).length;
 const xpLine=lang==='zh'
   ? ('已获 '+m.xp+' XP · 还差 '+(m.next-m.xp)+' XP 升至等级 '+(m.level+1))
   : (m.xp+' '+t('xpEarned')+' · '+(m.next-m.xp)+' '+t('xpToNext')+' '+(m.level+1));
 const countLine=lang==='zh'
   ? (m.count+' '+t('sharedUpdates')+' · '+covered+t('ofPlaces')+places.length+' '+t('placesFresh')+' '+(demo?t('practiceJournal'):t('browserProgress')))
   : (m.count+' '+t('sharedUpdates')+' · '+covered+' '+t('ofPlaces')+' '+places.length+' '+t('placesFresh')+' '+(demo?t('practiceJournal'):t('browserProgress')));
 $('#journal').innerHTML='<article><div class="eyebrow">'+t('journalEyebrow')+'</div><h2>'+t('levelPrefix')+' '+m.level+' · '+rankTitle(m.level)+'</h2><p class="copy">'+xpLine+'</p><div class="progress"><div style="width:'+(m.xp%50)*2+'%"></div></div><p class="mini">'+countLine+'</p></article><article><div class="eyebrow">'+t('stampsEyebrow')+'</div><h2>'+t('stampsTitle')+'</h2><p class="copy">'+t('stampsCopy')+'</p><div class="stampgrid">'+places.map(p=>'<div class="stamp '+(m.stampIds.includes(p.id)?'earned':'')+'"><span class="stampicon">'+icon(p)+'</span><div><b>'+p.name+'</b><small>'+(m.stampIds.includes(p.id)?t('collected'):t('toDiscover'))+'</small></div></div>').join('')+'</div></article>';
}

async function refresh(){
 if(demo)return;
 const current=generation;
 if(pendingRead?.generation===current)return pendingRead.task;
 const task=(async()=>{try{
   const r=await fetch('/api/board',{cache:'no-store'});if(!r.ok)throw Error();
   const data=await r.json();if(current!==generation)return;board=data;ready=true;liveError='';
 }catch{if(current!==generation)return;liveError=t('errLiveFetch');ready=false;board=blank()}
 if(current===generation)render()})();
 pendingRead={generation:current,task};try{await task}finally{if(pendingRead?.task===task)pendingRead=null}
}

async function sharePlace(p){
 const url=placeURL(location.origin,p.id,demo);
 try{
   if(navigator.share){await navigator.share({title:p.name+' · JomCampus',url});return}
   await navigator.clipboard.writeText(url);toast(t('linkCopied'));return;
 }catch(error){if(error.name==='AbortError')return}
 $('#sheetbody').innerHTML='<h2 id="sheet-title" class="dialogtitle">'+t('shareDialogTitle')+'</h2><label class="fieldlabel" for="sharelink">'+t('copyLinkLabel')+'</label><input id="sharelink" class="shareinput" readonly>';
 const input=$('#sharelink');input.value=url;sheet.showModal();input.select();
}

async function locateNearest(onSelect){
 if(demo){
   const sample=places[0];
   if(onSelect)onSelect(sample);
   else{filter='all';selectPlace(sample.id)}
   toast(t('demoGpsMatched')+' '+sample.name);
   return;
 }
 toast(t('locating'));
 try{
   const pos=await here();
   let nearest=places[0],best=Infinity;
   for(const place of places){
     const dist=distance(pos.lat,pos.lon,place.lat,place.lon);
     if(dist<best){best=dist;nearest=place}
   }
   const distText=best<1000?Math.round(best)+' m':(best/1000).toFixed(1)+' km';
   if(onSelect)onSelect(nearest);
   else{filter='all';selectPlace(nearest.id)}
   toast(t('nearestPrefix')+' '+nearest.name+' ('+distText+')');
 }catch(e){toast(e.message||t('errGeoOther'))}
}

async function confirmObservation(p,status,button){
 if(posting)return;
 posting=true;
 const labelEl=button.querySelector('span');
 button.disabled=true;
 let xp=0;
 try{
   if(demo){
     const now=Date.now(),same=demoRows.filter(x=>x.own&&x.place===p.id);
     if(same.some(x=>states[x.status][1]===states[status][1]&&now-x.time<600000))throw Error(t('errPracticeDup'));
     xp=same.some(x=>now-x.time<900000)?0:10;
     demoRows.push({place:p.id,status,time:now,seq:demoRows.length+1,own:true,visitor:"practice-self",xp});
     try{sessionStorage.setItem(demoKey,JSON.stringify(demoRows.filter(x=>x.own)))}catch{}
   }else{
     if(!ready){await refresh();if(!ready)throw Error(t('errBoardOffline'))}
     if(labelEl)labelEl.textContent=t('checkingGps');
     const position=await here();
     if(labelEl)labelEl.textContent=t('confirming');
     const r=await fetch('/api/report',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({place:p.id,status,...position})});
     const data=await r.json();if(!r.ok)throw Error(data.error||t('errSaveFailed'));
     xp=data.xp;generation++;await refresh();
   }
   render();
   toast(t('confirmedToast')+(xp?' · +'+xp+' XP':'')+' · '+p.name);
 }catch(e){
   button.disabled=false;
   if(labelEl)labelEl.textContent=t('confirmBtn');
   toast(e.message||t('tryAgain'));
 }finally{posting=false}
}

$('#freshonly').onchange=e=>{freshOnly=e.target.checked;render()};
function selectPlace(id){chosen=places.find(p=>p.id===id)||chosen;render()}
function switchMode(value){if(posting||demo===value)return;demo=value;generation++;ready=false;liveError='';board=value?practice():blank();render();if(!demo)refresh()}
function switchView(v){view=v;history.replaceState(null,'','#'+v);render()}

document.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{
 if(lang===b.dataset.lang)return;
 lang=b.dataset.lang;
 try{localStorage.setItem(langKey,lang)}catch{}
 if(liveError)liveError=t('errLiveFetch');
 render();
});
$('#maptab').onclick=()=>switchView('map');
$('.brand').onclick=e=>{e.preventDefault();switchView('map')};
$('#journaltab').onclick=$('#xpbutton').onclick=()=>switchView('journal');
$('#demo').onclick=()=>switchMode(true);
$('#live').onclick=()=>switchMode(false);
$('#refreshbtn').onclick=async()=>{
 if(demo)return;
 const btn=$('#refreshbtn');
 btn.classList.add('is-spinning');
 await refresh();
 btn.classList.remove('is-spinning');
 if(!liveError)toast(t('boardUpdated'));
};
$('#locatebtn').onclick=()=>locateNearest();
document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;if(filter!=='all'&&chosen.kind!==filter)chosen=places.find(p=>p.kind===filter);render()});
$('#maptoggle').onclick=()=>{
 const button=$('#maptoggle');
 const card=button.closest('.mapcard');
 const open=button.getAttribute('aria-expanded')!=='true';
 button.setAttribute('aria-expanded',String(open));
 card.classList.toggle('collapsed',!open);
 button.querySelector('.maptoggle-label').textContent=open?t('hideMap'):t('showMap');
 if(open)requestAnimationFrame(()=>map.draw());
};
$('#quickreport').onclick=openSheet;
$('#rotate').onclick=()=>map.rotate();
$('#bigger').onclick=()=>map.zoom(.14);
$('#smaller').onclick=()=>map.zoom(-.14);

const sheet=$('#sheet');$('#close').onclick=()=>sheet.close();sheet.onclose=()=>{modalToken++};
function openSheet(){
 if(posting||sheet.open)return;
 modalToken++;
 const body=$('#sheetbody');
 body.innerHTML='<div class="sheetkind">'+(demo?t('sheetPractice'):t('sheetLive'))+'</div><h2 id="sheet-title" class="dialogtitle">'+t('sheetTitle')+'</h2><div class="fieldrow"><label class="fieldlabel" for="reportplace">'+t('placeLabel')+'</label><button type="button" id="modalgps" class="modal-gps-btn">'+ico('target')+'<span>'+t('autoGps')+'</span></button></div><select id="reportplace"></select><fieldset id="statusset"><legend>'+t('chooseObs')+'</legend><div class="options"></div></fieldset><p class="hint" id="feedback" role="status"></p><button type="button" class="action" id="sendreport" disabled>'+t('chooseStatus')+'</button>';
 const select=$('#reportplace'),options=body.querySelector('.options'),send=$('#sendreport');
 for(const p of places)select.add(new Option(p.name,p.id));
 select.value=chosen.id;
 let place,selected;
 function showOptions(){
   place=places.find(p=>p.id===select.value);selected=null;send.disabled=true;send.textContent=t('chooseStatus');
   $('#feedback').textContent=demo?t('hintDemo'):t('hintLive');
   const values=place.kind==='parking'?['spaces','full']:['quiet','busy','open','closed'];
   options.innerHTML=values.map(value=>'<button type="button" class="pick tone-'+value+'" data-status="'+value+'" aria-pressed="false"><span class="pick-label"><span class="pick-dot" aria-hidden="true"></span><span class="pick-text"><span>'+statusLabel(value)+'</span><small class="pick-desc">'+statusDesc(value)+'</small></span></span><i class="choice-mark" aria-hidden="true"></i></button>').join('');
   for(const button of options.children)button.onclick=()=>{
     selected=button.dataset.status;
     for(const b of options.children)b.setAttribute('aria-pressed',String(b===button));
     send.disabled=false;send.textContent=t('sharePrefix')+' “'+statusLabel(selected)+'”';
     $('#feedback').textContent=place.name+' · '+(demo?t('sheetPractice'):t('oneGpsCheck'));
   };
 }
 $('#modalgps').onclick=()=>locateNearest(nearest=>{select.value=nearest.id;showOptions()});
 select.onchange=showOptions;showOptions();send.onclick=()=>{if(selected)submit(place,selected)};
 sheet.showModal();
}

function here(){return new Promise((res,rej)=>{
 if(!navigator.geolocation)return rej(Error(t('errNoGeo')));
 navigator.geolocation.getCurrentPosition(pos=>res({lat:pos.coords.latitude,lon:pos.coords.longitude,accuracy:pos.coords.accuracy,measuredAt:pos.timestamp}),err=>rej(Error(err.code===1?t('errGeoDenied'):err.code===3?t('errGeoTimeout'):t('errGeoOther'))),{enableHighAccuracy:true,maximumAge:0,timeout:13000});
})}

async function submit(p,status){
 if(posting)return;posting=true;const token=modalToken;
 const buttons=[...sheet.querySelectorAll('[data-status],#sendreport,#reportplace,#modalgps')];buttons.forEach(b=>b.disabled=true);
 const feedback=$('#feedback');let xp=0;
 try{
   if(demo){
    const now=Date.now(),same=demoRows.filter(x=>x.own&&x.place===p.id);
    if(same.some(x=>states[x.status][1]===states[status][1]&&now-x.time<600000))throw Error(t('errPracticeDup'));
    xp=same.some(x=>now-x.time<900000)?0:10;demoRows.push({place:p.id,status,time:now,seq:demoRows.length+1,own:true,visitor:"practice-self",xp});
    try{sessionStorage.setItem(demoKey,JSON.stringify(demoRows.filter(x=>x.own)))}catch{}
   }else{
    if(!ready){await refresh();if(!ready)throw Error(t('errBoardOffline'))}
    feedback.textContent=t('checkingGps');const position=await here();
    if(token!==modalToken)return;
    feedback.textContent=t('savingReport');
    const r=await fetch('/api/report',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({place:p.id,status,...position})});
    const data=await r.json();if(!r.ok)throw Error(data.error||t('errSaveFailed'));xp=data.xp;generation++;await refresh();
   }
   if(token===modalToken){
     freshOnly=false;if(filter!=='all'&&filter!==p.kind)filter=p.kind;chosen=p;sheet.close();
   }
   render();toast((demo?t('practiceSaved'):t('updateShared'))+(xp?' · +'+xp+' XP':'')+' · '+p.name);
 }catch(e){if(token===modalToken){feedback.textContent=e.message||t('tryAgain');$('#sendreport').textContent=t('tryAgain')}}
 finally{posting=false;buttons.forEach(b=>b.disabled=false)}
}

const linkedPlace=new URLSearchParams(location.search).get('place');
chosen=places.find(p=>p.id===linkedPlace)||chosen;
view=location.hash==='#journal'?'journal':'map';if(new URLSearchParams(location.search).get('demo')==='1')demo=true;
render();refresh();setInterval(()=>{if(!document.hidden){if(demo)render();else refresh()}},10000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
