export const campus = { id: 'utm-jb', name: 'UTM Johor Bahru', lat: 1.55965, lon: 103.63379 };
export const places = [
  {id:'meranti', name:'Arked Meranti', group:'Food court', kind:'food', area:'Meranti', lat:1.55965, lon:103.63379, model:'hall', pin:[-3,0], color:'#e47c58'},
  {id:'cengal', name:'Arked Cengal', group:'Food court', kind:'food', area:'Jalan Cengal', lat:1.5617705, lon:103.6321319, model:'cengal', pin:[0,-3.4], color:'#7686c6'},
  {id:'richiamo', name:'Richiamo Coffee', group:'Coffee outlet', kind:'food', area:'Arked Meranti', lat:1.55959, lon:103.63371, model:'cafe', pin:[-1.7,1.7], color:'#b98266'},
  {id:'zus', name:'ZUS Coffee', group:'Coffee outlet', kind:'food', area:'Arked Meranti', lat:1.55959, lon:103.63386, model:'zus', pin:[0.4,2], color:'#537fbd'},
  {id:'lestari', name:'Arked Lestari', group:'Food court', kind:'food', area:'K9 / K10', lat:1.5593943, lon:103.6486627, model:'lestari', pin:[3.4,-0.8], color:'#dfa260'},
  {id:'ktf', name:'KTF H16–H18', group:'Parking zone', kind:'parking', area:'Kolej Tun Fatimah', lat:1.558342, lon:103.629063, model:'parking', pin:[-3.6,-2.7], color:'#9da4ba'}
];
export const states = {quiet:['Quiet','crowd'],busy:['Busy','crowd'],open:['Open','service'],closed:['Closed','service'],spaces:['Spaces available','parking'],full:['Full','parking']};
export const ttl = {crowd:20,service:60,parking:10};
export function distance(a,b,c,d) {
  const r = Math.PI/180;
  const h = Math.sin((c-a)*r/2)**2 + Math.cos(a*r)*Math.cos(c*r)*Math.sin((d-b)*r/2)**2;
  return 12742000*Math.asin(Math.min(1,Math.sqrt(h)));
}
export function profile(count, stampIds, xp) {
  const level = 1 + Math.floor(xp/50);
  return {count, stampIds, xp, level, next:level*50};
}
// Compare reports made within five minutes of the newest observation.
export function summarize(rows, now=Date.now()) {
  const live = {};
  const groups = new Map();
  const lastClosure = new Map();
  for (const row of rows) {
    const dimension = states[row.status]?.[1];
    if (!dimension || now-row.time >= ttl[dimension]*60000) continue;
    const key = row.place+'/'+dimension;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(row);
    if (row.status==='closed') lastClosure.set(row.place, Math.max(lastClosure.get(row.place)||0,row.seq));
  }
  for (const observations of groups.values()) {
    observations.sort((a,b)=>b.time-a.time || b.seq-a.seq);
    const latest = observations[0];
    const dimension = states[latest.status][1];
    const votes = new Map();
    for (const row of observations) {
      if (latest.time-row.time>5*60000) break;
      if (dimension==='crowd' && row.seq < (lastClosure.get(row.place)||0)) continue;
      const voter = row.visitor || null;
      if (!votes.has(voter)) votes.set(voter,row);
    }
    if (!votes.size) continue;
    const evidence = [...votes.values()];
    const mixed = evidence.some(row=>row.status!==latest.status);
    const count = evidence.filter(row=>row.visitor).length;
    const confidence = mixed ? 'mixed' : count>=2 ? 'corroborated' : 'single';
    const place = live[latest.place] ??= {};
    place[dimension] = {status:latest.status,time:latest.time,seq:latest.seq,confidence,
      reports:votes.size,expiresAt:Math.min(...evidence.map(row=>row.time))+ttl[dimension]*60000};
  }
  for (const entry of Object.values(live)) {
    if (entry.service?.status==='closed' || entry.service?.confidence==='mixed') delete entry.crowd;
  }
  return live;
}
