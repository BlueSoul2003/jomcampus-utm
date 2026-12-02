import {places,states,distance,profile,summarize} from '../public/campus/catalog.mjs';

export const emptyBoard=()=>({rows:[],scouts:{},seq:0});
const minute=60000;
function response(data,status=200,headers={}) {
 return Response.json(data,{status,headers:{'Cache-Control':'private, no-store',...headers}});
}
function identity(req){return (req.headers.get('cookie')||'').match(/(?:^|;\s*)jom_scout=([a-f0-9]{64})(?:;|$)/)?.[1]}
function hex(bytes){return Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('')}
async function visitorId(key){return hex(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key))))}
export async function handle(req,store,now=Date.now()){
 const url=new URL(req.url);
 if(req.method==='GET' && url.pathname==='/api/board'){
  const cookie=identity(req),key=cookie||hex(crypto.getRandomValues(new Uint8Array(32))),id=await visitorId(key);
  const {state}=await store.read(), scout=state.scouts[id]||{count:0,stamps:[],xp:0};
  const rows=state.rows.filter(x=>now-x.time<60*minute);
  const headers=cookie?{}:{'Set-Cookie':'jom_scout='+key+'; Path=/; HttpOnly; SameSite=Strict; Max-Age=15552000'+(url.protocol==='https:'?'; Secure':'')};
  return response({live:summarize(rows,now),recent:rows.slice(-8).reverse().map(({place,status,time})=>({place,status,time})),me:profile(scout.count,scout.stamps,scout.xp)},200,headers);
 }
 if(req.method!=='POST'||url.pathname!=='/api/report')return response({error:'Unknown route.'},404);
 const cookie=identity(req);if(!cookie||req.headers.get('origin')!==url.origin)return response({error:'Refresh the map before reporting.'},403);
 let data;try{data=await req.json()}catch{return response({error:'Invalid report.'},400)}
 const place=places.find(p=>p.id===data?.place);
 const options=place?.kind==='food'?['quiet','busy','open','closed']:['spaces','full'];
 if(!place||!options.includes(data?.status))return response({error:'Choose a status for this place.'},400);
 const {lat,lon,accuracy,measuredAt,status}=data;
 if(![lat,lon,accuracy,measuredAt].every(Number.isFinite)||Math.abs(lat)>90||Math.abs(lon)>180||accuracy<=0||accuracy>65||measuredAt<now-90000||measuredAt>now+15000)
  return response({error:'Get a fresh, more precise location outside and try again.'},422);
 if(distance(lat,lon,place.lat,place.lon)>100)return response({error:'Move within 100 m of '+place.name+' to share an update.'},422);
 const id=await visitorId(cookie),dimension=states[status][1];
 for(let attempt=0;attempt<6;attempt++){
  const {state,etag}=await store.read();
  state.rows=state.rows.filter(x=>now-x.time<60*minute);
  const same=state.rows.filter(x=>x.visitor===id&&x.place===place.id);
  if(same.some(x=>states[x.status][1]===dimension&&now-x.time<10*minute))
   return response({error:'You already updated this status. Try again in 10 minutes.'},429);
  const xp=same.some(x=>now-x.time<15*minute)?0:10;
  state.rows.push({seq:++state.seq,visitor:id,place:place.id,status,time:now});
  const scout=state.scouts[id]??={count:0,xp:0,stamps:[]};
  scout.count++;scout.xp+=xp;if(!scout.stamps.includes(place.id))scout.stamps.push(place.id);
  if(await store.save(state,etag))return response({xp},201);
 }
 return response({error:'Several students just reported at once. Please retry.'},503);
}