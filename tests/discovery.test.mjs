import test from 'node:test';
import assert from 'node:assert/strict';
import {matchesNow, placeURL} from '../public/campus/discovery.mjs';

const now = 1700000000000;
const food = {id:'meranti',kind:'food'};
const parking = {id:'ktf',kind:'parking'};
const entry = (status, minutes) => ({status, confidence:"corroborated", time: now-minutes*60000});

test('show only freshly quiet places and exclude closed outlets', () => {
  const live = {meranti: {crowd:entry('quiet',19)}};
  assert.equal(matchesNow(food, live, now), true);
  assert.equal(matchesNow(food, live, now+60000), false);
  live.meranti.service = entry('closed',1);
  assert.equal(matchesNow(food, live, now), false);
  assert.equal(matchesNow(food, {}, now), false);
});

test('available parking expires exactly ten minutes after its observation', () => {
  const live = {ktf:{parking:entry('spaces',9)}};
  assert.equal(matchesNow(parking,live,now),true);
  assert.equal(matchesNow(parking,live,now+60000),false);
  live.ktf.parking = entry('full',0);
  assert.equal(matchesNow(parking,live,now),false);
});

test('sharing selects the venue, preserves practice mode and strips all other URL state', () => {
  const source='https://campus.example/campus/?lat=0&lon=1#journal';
  assert.equal(placeURL(source,'meranti'),'https://campus.example/?place=meranti');
  assert.equal(placeURL(source,'ktf',true),'https://campus.example/?place=ktf&demo=1');
});
