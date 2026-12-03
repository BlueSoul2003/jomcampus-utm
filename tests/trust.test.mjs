import test from 'node:test';
import assert from 'node:assert/strict';
import {summarize} from '../public/campus/catalog.mjs';
import {matchesNow,freshStatuses} from '../public/campus/discovery.mjs';
const now=1800000000000, food={id:'meranti',kind:'food'}, park={id:'ktf',kind:'parking'};
function row(visitor,status,minutes,seq,place='meranti'){
  return {visitor,status,place,time:now-minutes*60000,seq};
}
test('single and repeated reports never qualify for the quiet recommendation',()=>{
  const rows=[row('a','quiet',12,1),row('a','quiet',2,2)];
  const live=summarize(rows,now);
  assert.equal(live.meranti.crowd.confidence,'single');assert.equal(matchesNow(food,live,now),false);
});
test('fresh matching browsers corroborate without exposing identifiers',()=>{
  const live=summarize([row('reporter-one','quiet',4,1),row('reporter-two','quiet',0,2)],now);
  assert.equal(live.meranti.crowd.reports,2);assert.equal(matchesNow(food,live,now),true);
  assert.doesNotMatch(JSON.stringify(live),/reporter|visitor/);
});
test('conflicting parking reports suppress recommendations even with a majority',()=>{
  const live=summarize([row('a','spaces',3,1,'ktf'),row('b','spaces',2,2,'ktf'),row('c','full',1,3,'ktf')],now);
  assert.equal(live.ktf.parking.confidence,'mixed');assert.equal(matchesNow(park,live,now),false);
});
test('a distant observation, repeated identity and unidentified rows cannot provide corroboration',()=>{
  for(const rows of [[row('a','quiet',6,1),row('b','quiet',0,2)],[row(null,'quiet',2,1),row('b','quiet',1,2)]]){
    assert.equal(summarize(rows,now).meranti.crowd.confidence,'single');
  }
  const changed=summarize([row('a','quiet',3,1),row('a','busy',0,2)],now);
  assert.equal(changed.meranti.crowd.status,'busy');assert.equal(changed.meranti.crowd.reports,1);
});
test('evidence ages out at the oldest backing observation, including on a cached screen',()=>{
  const rows=[row('a','spaces',9,1,'ktf'),row('b','spaces',6,2,'ktf')];
  const live=summarize(rows,now);
  assert.equal(matchesNow(park,live,now),true);
  assert.deepEqual(freshStatuses(park,live,now+60000),[]);
  assert.equal(summarize(rows,now+60000).ktf.parking.confidence,'single');
});
test('opening disputes block quiet recommendations; prior closure hides old crowd votes',()=>{
  const rows=[row('c','closed',4,1),row('a','quiet',3,2),row('b','quiet',2,3),row('d','open',0,4)];
  const live=summarize(rows,now);
  assert.equal(live.meranti.service.confidence,'mixed');assert.equal(matchesNow(food,live,now),false);
});
