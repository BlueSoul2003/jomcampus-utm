import {test} from 'node:test';
import assert from 'node:assert/strict';
import {emptyBoard,handle} from '../lib/board.mjs';
import {places,summarize,profile,coverageAt,matchLocation} from '../public/campus/catalog.mjs';
const origin='https://test.example';
function memory(){let state=emptyBoard();return {async read(){return {state:structuredClone(state),etag:state.seq}},async save(next,etag){if(state.seq!==etag)return false;state=next;return true}}}
const now=1800000000000;
async function visit(db,cookie='',t=now){const r=await handle(new Request(origin+'/api/board',{headers:{cookie}}),db,t);return {cookie:(r.headers.get('set-cookie')||cookie).split(';')[0],board:await r.json()}}
function report(db,cookie,p,status,more={},t=now){return handle(new Request(origin+'/api/report',{method:'POST',headers:{origin,cookie},body:JSON.stringify({place:p.id,status,lat:p.lat,lon:p.lon,accuracy:12,measuredAt:t,...more})}),db,t)}
test('two browsers share a fresh report; progress, coordinates and reporter identity stay private',async()=>{
 const db=memory(),a=await visit(db),b=await visit(db),p=places[0];
 assert.notEqual(a.cookie,b.cookie);assert.equal((await report(db,a.cookie,p,'quiet')).status,201);
 const next=await visit(db,b.cookie);assert.equal(next.board.live.meranti.crowd.status,'quiet');assert.equal(next.board.me.xp,0);
 assert.equal((await visit(db,a.cookie)).board.me.xp,10);
 assert.deepEqual((await visit(db,a.cookie)).board.me.stampIds,[p.id]);
 assert.doesNotMatch(JSON.stringify((await db.read()).state),/accuracy|measuredAt|latitude|longitude|"lat"|"lon"/);
 assert.doesNotMatch(JSON.stringify(next.board),/visitor|jom_scout/);
});
test('proximity, accuracy, timestamp and matching place type are required',async()=>{
 const db=memory(),{cookie}=await visit(db),p=places[0];
 for(const data of [{lat:p.lat+.002},{accuracy:100},{lat:null},{measuredAt:now-100000}])assert.equal((await report(db,cookie,p,'busy',data)).status,422);
 assert.equal((await report(db,cookie,p,'full')).status,400);
 assert.equal((await report(db,'',p,'quiet')).status,403);
});
test('the map and report API agree one metre inside and outside every place radius',async()=>{
 const db=memory(),{cookie}=await visit(db);
 for(const place of places){
  assert.ok(Number.isFinite(place.radiusM) && place.radiusM>1,place.name);
  const status=place.kind==='parking'?'spaces':'quiet';
  for(const [offset,expectedInRange,expectedStatus] of [[1,false,422],[-1,true,201]]){
   const lat=place.lat+(place.radiusM+offset)/111195;
   const check=coverageAt(place,lat,place.lon);
   assert.equal(check.inRange,expectedInRange,place.name);
   const response=await report(db,cookie,place,status,{lat});
   assert.equal(response.status,expectedStatus,place.name);
  }
 }
});

test('mapped approaches at DSI, Cengal and KTR Blok K11 match the requested place and accept reports',async()=>{
 const db=memory(),{cookie}=await visit(db);
 const samples=[
  {placeId:'park-dsi',lat:1.5578444,lon:103.6394075,status:'spaces'},
  {placeId:'cengal',lat:1.5608135,lon:103.6320846,status:'busy'},
  {placeId:'park-k11',lat:1.5635338,lon:103.6268342,status:'full'}
 ];
 for(const {placeId,lat,lon,status} of samples){
  const match=matchLocation(lat,lon);
  assert.equal(match.place.id,placeId);
  assert.equal(match.inRange,true,placeId);
  assert.equal((await report(db,cookie,match.place,status,{lat,lon})).status,201,placeId);
 }
});

test('auto-match prefers the nearest eligible place and labels off-campus suggestions as outside',()=>{
 const eastOfMeranti=matchLocation(1.55965,103.63442);
 assert.equal(eastOfMeranti.place.id,'meranti');
 assert.equal(eastOfMeranti.inRange,true);
 const atZus=matchLocation(1.55959,103.63386);
 assert.equal(atZus.place.id,'zus');
 assert.equal(atZus.inRange,true);
 const southOfCampus=matchLocation(1.55,103.63);
 assert.equal(southOfCampus.place.id,'park-cp1');
 assert.equal(southOfCampus.inRange,false);
});

test('separate car parks exclude each other’s centre pins',()=>{
 for(const [a,b] of [['park-dsi','park-psz'],['park-n24','park-n28']]){
  const first=places.find(p=>p.id===a),second=places.find(p=>p.id===b);
  assert.equal(coverageAt(first,second.lat,second.lon).inRange,false,a);
  assert.equal(coverageAt(second,first.lat,first.lon).inRange,false,b);
 }
});

test('the API checks the selected outlet radius even when the surrounding food court covers the fix',async()=>{
 const db=memory(),{cookie}=await visit(db);
 const outlet=places.find(p=>p.id==='zus');
 const point={lat:1.55965,lon:103.63442,accuracy:65};
 const outside=await report(db,cookie,outlet,'quiet',{...point,radiusM:500});
 assert.equal(outside.status,422);
 assert.match((await outside.json()).error,/45 m.*ZUS Coffee/);
 const foodCourt=places.find(p=>p.id==='meranti');
 assert.equal((await report(db,cookie,foodCourt,'quiet',{...point,accuracy:66})).status,422);
 assert.equal((await report(db,cookie,foodCourt,'quiet',point)).status,201);
});

test('concurrent submissions only award once and independent service reports stay available',async()=>{
 const db=memory(),{cookie}=await visit(db),p=places[0];
 assert.deepEqual((await Promise.all([report(db,cookie,p,'busy'),report(db,cookie,p,'busy')])).map(x=>x.status).sort(),[201,429]);
 const r=await report(db,cookie,p,'open');assert.equal((await r.json()).xp,0);
 const board=(await visit(db,cookie)).board;assert.equal(board.live.meranti.service.status,'open');assert.equal(board.live.meranti.crowd.status,'busy');assert.equal(board.me.xp,10);
});
test('expired parking and crowd entries disappear while service status has its own lifetime',async()=>{
 const db=memory(),a=await visit(db),p=places.find(x=>x.kind==='parking');await report(db,a.cookie,p,'spaces');
 assert.equal((await visit(db,a.cookie,now+600000)).board.live.ktf,undefined);
 const rows=[{seq:1,place:'meranti',status:'open',time:now},{seq:2,place:'meranti',status:'quiet',time:now+1}];
 assert.equal(summarize(rows,now+21*60000).meranti.crowd,undefined);assert.equal(summarize(rows,now+21*60000).meranti.service.status,'open');
});
test('reopening a closed outlet cannot revive crowd data from before the closure',()=>{
 const rows=['busy','closed','open'].map((status,i)=>({seq:i+1,place:'meranti',status,time:now+i}));
 assert.equal(summarize(rows,now+5).meranti.crowd,undefined);
});
test('a fresh report can recover a place; XP levels at fifty and a stamp is unique',async()=>{
 const db=memory(),{cookie}=await visit(db);
 for(const p of places.slice(0,5))await report(db,cookie,p,'quiet');
 await report(db,cookie,places[0],'busy',{},now+16*60000);
 const me=(await visit(db,cookie,now+16*60000)).board.me;
 assert.equal(me.level,2);assert.equal(me.xp,60);assert.equal(me.stampIds.length,5);
 assert.equal(profile(0,[],0).next,50);
});
