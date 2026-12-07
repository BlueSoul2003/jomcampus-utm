import {places,states,coverageAt,isUsableFix,profile,summarize} from '../public/campus/catalog.mjs';

export const emptyBoard=()=>({rows:[],scouts:{},seq:0});
const minute=60000;
function response(data,status=200,headers={}) {
 return Response.json(data,{status,headers:{'Cache-Control':'private, no-store',...headers}});
}
function identity(req){return (req.headers.get('cookie')||'').match(/(?:^|;\s*)jom_scout=([a-f0-9]{64})(?:;|$)/)?.[1]}
function hex(bytes){return Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('')}
async function visitorId(key){return hex(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key))))}
function newGuestCookie(url){
 const token=hex(crypto.getRandomValues(new Uint8Array(32)));
 return {'Set-Cookie':'jom_scout='+token+'; Path=/; HttpOnly; SameSite=Strict; Max-Age=15552000'+(url.protocol==='https:'?'; Secure':'')};
}
function newScout(){return {count:0,stamps:[],xp:0}}
async function claimGuest(store,guestId,accountId,url){
 if(!guestId)return response({claimed:false});
 for(let attempt=0;attempt<6;attempt++){
  const {state,etag}=await store.read(),guest=state.scouts[guestId];
  if(!guest?.count)return response({claimed:false});
  const account=state.scouts[accountId]??=newScout();
  account.count+=guest.count;
  account.xp+=guest.xp;
  account.stamps=[...new Set([...account.stamps,...guest.stamps])];
  for(const row of state.rows)if(row.visitor===guestId)row.visitor=accountId;
  // Retire the old credential without retaining a link to the account.
  state.scouts[guestId]={claimed:true};
  state.seq++;
  if(await store.save(state,etag))return response({claimed:true},200,newGuestCookie(url));
 }
 return response({error:'The journal changed during the transfer. Please retry.'},503);
}
export async function handle(req,store,now=Date.now(),user=null){
 const url=new URL(req.url);
 const guestToken=identity(req);
 const guestId=guestToken?await visitorId(guestToken):null;
 if(user && !(typeof user.id==='string' && user.id && typeof user.email==='string' && user.email &&
               typeof user.confirmedAt==='string' && Number.isFinite(Date.parse(user.confirmedAt))))
  return response({error:'Confirm your email and sign in again.'},401);
 const hasAuthCredential=req.headers.has('authorization') || /(?:^|;\s*)nf_(?:jwt|refresh)=/.test(req.headers.get('cookie')||'');
 if(!user && (hasAuthCredential || req.headers.get('X-JomCampus-Account')==='required' || url.pathname==='/api/account/claim'))
  return response({error:'Sign in with a verified email to use this journal.'},401);
 const accountId=user?await visitorId('netlify-identity:'+user.id):null;
 const id=accountId??guestId;
 if(req.method==='GET' && url.pathname==='/api/board'){
  const {state}=await store.read(), guest=state.scouts[guestId];
  const scout=state.scouts[id]?.count?state.scouts[id]:newScout();
  const rows=state.rows.filter(x=>now-x.time<60*minute);
  const headers=(!guestId||guest?.claimed)?newGuestCookie(url):{};
  const account=user?{email:user.email,verified:true,canClaimGuest:Boolean(guest?.count)}:null;
  return response({live:summarize(rows,now),recent:rows.slice(-8).reverse().map(({place,status,time})=>({place,status,time})),me:profile(scout.count,scout.stamps,scout.xp),account},200,headers);
 }
 if(req.method!=='POST'||!['/api/report','/api/account/claim'].includes(url.pathname))return response({error:'Unknown route.'},404);
 if(!id||req.headers.get('origin')!==url.origin)return response({error:'Refresh the map before reporting.'},403);
 if(url.pathname==='/api/account/claim')return claimGuest(store,guestId,accountId,url);
 let data;try{data=await req.json()}catch{return response({error:'Invalid report.'},400)}
 const place=places.find(p=>p.id===data?.place);
 const options=place?.kind==='food'?['quiet','busy','open','closed']:['spaces','full'];
 if(!place||!options.includes(data?.status))return response({error:'Choose a status for this place.'},400);
 const {lat,lon,status}=data;
 if(!isUsableFix(data,now))
  return response({error:'Get a fresh, more precise location outside and try again.'},422);
 if(!coverageAt(place,lat,lon).inRange)
  return response({error:'Move within '+place.radiusM+' m of '+place.name+' to share an update.'},422);
 const dimension=states[status][1];
 for(let attempt=0;attempt<6;attempt++){
  const {state,etag}=await store.read();
  if(!user && state.scouts[guestId]?.claimed)return response({error:'Refresh the map before reporting.'},409,newGuestCookie(url));
  state.rows=state.rows.filter(x=>now-x.time<60*minute);
  const same=state.rows.filter(x=>x.place===place.id && (x.visitor===id || (guestId && x.visitor===guestId)));
  if(same.some(x=>states[x.status][1]===dimension&&now-x.time<10*minute))
   return response({error:'You already updated this status. Try again in 10 minutes.'},429);
  const xp=same.some(x=>now-x.time<15*minute)?0:10;
  state.rows.push({seq:++state.seq,visitor:id,place:place.id,status,time:now});
  const scout=state.scouts[id]??=newScout();
  scout.count++;scout.xp+=xp;if(!scout.stamps.includes(place.id))scout.stamps.push(place.id);
  if(await store.save(state,etag))return response({xp},201);
 }
 return response({error:'Several students just reported at once. Please retry.'},503);
}
