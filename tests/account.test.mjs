import test from 'node:test';
import assert from 'node:assert/strict';
import {emptyBoard,handle} from '../lib/board.mjs';
import {places} from '../public/campus/catalog.mjs';

const origin='https://campus.test';
const now=1800000000000;
const alice={id:'identity-user-a',email:'alice@example.test',confirmedAt:'2026-01-02T00:00:00Z'};
const ben={id:'identity-user-b',email:'ben@example.test',confirmedAt:'2026-01-03T00:00:00Z'};
const [meranti,cengal]=places;

function memory(){
 let state=emptyBoard(),version=0;
 return {
  async read(){return {state:structuredClone(state),etag:version}},
  async save(next,etag){
   if(etag!==version)return false;
   state=next;
   version++;
   return true;
  }
 };
}

function simultaneousReads(db){
 let reads=0,release;
 const ready=new Promise(resolve=>{release=resolve});
 return {...db,async read(){
  const snapshot=await db.read();
  if(++reads===2)release();
  await ready;
  return snapshot;
 }};
}

async function request(db,path,{cookie='',user=null,data,method='GET',headers={},time=now}={}){
 const req=new Request(origin+path,{method,headers:{cookie,origin,...headers},body:JSON.stringify(data)});
 const res=await handle(req,db,time,user);
 return {status:res.status,body:await res.json(),cookie:res.headers.get('set-cookie')?.split(';')[0]};
}
function board(db,opts){return request(db,'/api/board',opts)}
function claim(db,opts){return request(db,'/api/account/claim',{...opts,method:'POST'})}
function report(db,place,status,opts){
 return request(db,'/api/report',{...opts,method:'POST',data:{
  place:place.id,status,lat:place.lat,lon:place.lon,accuracy:12,measuredAt:opts.time??now
 }});
}

test('claim moves the legacy guest journal once; old credentials cannot read it after logout',async()=>{
 const db=memory();
 const {cookie}=await board(db);
 assert.equal((await report(db,meranti,'quiet',{cookie})).status,201);
 assert.equal((await report(db,cengal,'busy',{user:alice})).status,201);
 const before=(await board(db,{cookie,user:alice})).body;
 assert.deepEqual(before.account,{email:alice.email,verified:true,canClaimGuest:true});
 assert.equal(before.me.count,1);
 assert.equal((await claim(db,{cookie,user:alice,headers:{origin:'https://elsewhere.test'}})).status,403);
 assert.deepEqual((await claim(db,{cookie,user:alice})).body,{claimed:true});
 assert.deepEqual((await claim(db,{cookie,user:alice})).body,{claimed:false});
 assert.deepEqual((await claim(db,{cookie,user:ben})).body,{claimed:false});

 const account=(await board(db,{user:{...alice,email:'renamed@example.test'}})).body;
 assert.equal(account.me.xp,20);
 assert.equal(account.me.count,2);
 assert.deepEqual(account.me.stampIds.sort(),[cengal.id,meranti.id].sort());
 assert.equal(account.account.canClaimGuest,false);
 assert.equal((await board(db,{cookie,user:ben})).body.me.count,0);
 const guest=await board(db,{cookie});
 assert.equal(guest.body.account,null);
 assert.equal(guest.body.me.count,0);
 assert.notEqual(guest.cookie,cookie);
 assert.equal((await report(db,meranti,'quiet',{cookie})).status,409);
 assert.equal((await report(db,cengal,'busy',{cookie:guest.cookie})).status,201);
 assert.equal((await board(db,{user:alice})).body.me.count,2);
 assert.doesNotMatch(JSON.stringify(guest.body),/identity-user|@example|visitor/);
 assert.doesNotMatch(JSON.stringify((await db.read()).state),/@example|identity-user|accuracy|measuredAt|"lat"|"lon"/);
});

test('two devices signed into one verified account share repeat and XP cooldowns',async()=>{
 const db=memory(),first=(await board(db)).cookie,second=(await board(db)).cookie;
 const race=simultaneousReads(db);
 const reports=await Promise.all([first,second].map(cookie=>report(race,meranti,'quiet',{cookie,user:alice})));
 assert.deepEqual(reports.map(r=>r.status).sort(),[201,429]);
 const opening=await report(db,meranti,'open',{cookie:second,user:alice});
 assert.equal(opening.status,201);
 assert.equal(opening.body.xp,0);
 const live=(await board(db)).body.live;
 assert.equal(live.meranti.crowd.confidence,'single');
 assert.equal((await board(db,{cookie:second,user:alice})).body.me.xp,10);
});

test('claim relabels active guest evidence and applies guest cooldowns on another signed-in device',async()=>{
 const db=memory(),{cookie}=await board(db);
 assert.equal((await report(db,cengal,'quiet',{cookie})).status,201);
 assert.equal((await report(db,cengal,'quiet',{user:alice})).status,201);
 assert.equal((await board(db)).body.live.cengal.crowd.confidence,'corroborated');
 assert.equal((await report(db,meranti,'busy',{cookie})).status,201);
 assert.equal((await claim(db,{cookie,user:alice})).body.claimed,true);
 assert.equal((await board(db)).body.live.cengal.crowd.confidence,'single');
 assert.equal((await report(db,meranti,'busy',{user:alice})).status,429);
 const opening=await report(db,meranti,'open',{user:alice});
 assert.equal(opening.status,201);
 assert.equal(opening.body.xp,0);
});

test('concurrent accounts cannot both claim one browser journal',async()=>{
 const db=memory(),{cookie}=await board(db);
 await report(db,cengal,'busy',{cookie});
 const race=simultaneousReads(db);
 const results=await Promise.all([alice,ben].map(user=>claim(race,{cookie,user})));
 assert.deepEqual(results.map(r=>r.body.claimed).sort(),[false,true]);
 const counts=await Promise.all([alice,ben].map(async user=>(await board(db,{cookie,user})).body.me.count));
 assert.deepEqual(counts.sort(),[0,1]);
});

test('a guest report racing a claim is included once or rejected without reopening the old journal',async()=>{
 const db=memory(),{cookie}=await board(db);
 await report(db,meranti,'quiet',{cookie});
 const race=simultaneousReads(db);
 const [transfer,update]=await Promise.all([
  claim(race,{cookie,user:alice}),
  report(race,cengal,'busy',{cookie})
 ]);
 assert.equal(transfer.body.claimed,true);
 assert.ok([201,409].includes(update.status));
 assert.equal((await board(db,{user:alice})).body.me.count,update.status===201?2:1);
 assert.equal((await board(db,{cookie})).body.me.count,0);
});

test('unverified identities and failed account sessions cannot read, report, or claim',async()=>{
 const db=memory(),{cookie}=await board(db);
 for(const opts of [
  {user:{id:alice.id,email:alice.email}},
  {user:{...alice,confirmedAt:'invalid'}},
  {headers:{'X-JomCampus-Account':'required'}},
  {headers:{authorization:'Bearer expired'}},
  {headers:{cookie:cookie+'; nf_jwt=expired'}},
  {headers:{cookie:cookie+'; nf_refresh=expired'}}
 ]){
  assert.equal((await board(db,{cookie,...opts})).status,401);
  assert.equal((await report(db,cengal,'busy',{cookie,...opts})).status,401);
  assert.equal((await claim(db,{cookie,...opts})).status,401);
 }
 assert.equal((await claim(db,{cookie})).status,401);
 assert.equal((await board(db,{cookie})).body.me.count,0);
});
