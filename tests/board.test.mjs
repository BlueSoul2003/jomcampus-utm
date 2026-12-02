import {test} from 'node:test';
import assert from 'node:assert/strict';
import {emptyBoard,handle} from '../lib/board.mjs';
import {places,summarize,profile} from '../public/campus/catalog.mjs';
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