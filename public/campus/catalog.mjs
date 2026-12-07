export const campus = { id: 'utm-jb', name: 'UTM Johor Bahru', lat: 1.5608, lon: 103.6368 };
// Pilot check-in radii in metres include room for GPS drift. See README for calibration.
export const places = [
  // Core pilot venues (indices 0..5 preserved for test & live-data compatibility)
  {id:'meranti', name:'Arked Meranti', group:'Food court', kind:'food', area:'Jalan Meranti', lat:1.55965, lon:103.63379, radiusM:75, color:'#b23b1e'},
  {id:'cengal', name:'Arked Cengal', group:'Food court', kind:'food', area:'Jalan Cengal', lat:1.5616122, lon:103.6323069, radiusM:120, color:'#7686c6'},
  {id:'richiamo', name:'Richiamo Coffee', group:'Coffee outlet', kind:'food', area:'Arked Meranti', lat:1.55959, lon:103.63371, radiusM:45, color:'#b98266'},
  {id:'zus', name:'ZUS Coffee', group:'Coffee outlet', kind:'food', area:'Arked Meranti', lat:1.55959, lon:103.63386, radiusM:45, color:'#537fbd'},
  {id:'lestari', name:'Arked Lestari', group:'Food court', kind:'food', area:'K9 / K10 (UA4)', lat:1.5593943, lon:103.6486627, radiusM:85, color:'#dfa260'},
  {id:'ktf', name:'KTF H16–H18', group:'Parking zone', kind:'parking', area:'Kolej Tun Fatimah', lat:1.558342, lon:103.629063, radiusM:130, color:'#9da4ba'},

  // Whole-campus UTM Arkeds, Cafes & Restaurants (verified OSM coordinates)
  {id:'angkasa', name:'Arked Angkasa', group:'Food court', kind:'food', area:'KTDI / Angkasa', lat:1.566852, lon:103.634596, radiusM:75, color:'#a84b36'},
  {id:'kdse-arked', name:'Arked KDSE', group:'Food court', kind:'food', area:'Kolej Datin Seri Endon', lat:1.567326, lon:103.624624, radiusM:85, color:'#c97c4b'},
  {id:'merbau', name:'Arked Merbau', group:'Food court', kind:'food', area:'KTHO / Jalan Merbau', lat:1.562939, lon:103.631827, radiusM:110, color:'#8a5e4b'},
  {id:'p19-cafe', name:'P19 Cafe Area', group:'Food court', kind:'food', area:'Blok P19 / FKE', lat:1.558953, lon:103.641445, radiusM:85, color:'#c26d52'},
  {id:'tealive-meranti', name:'Tealive (Meranti)', group:'Coffee outlet', kind:'food', area:'Arked Meranti', lat:1.559701, lon:103.633967, radiusM:45, color:'#7C1D3A'},
  {id:'heandshe', name:'He & She Coffee', group:'Coffee outlet', kind:'food', area:'PSZ Library', lat:1.559796, lon:103.637212, radiusM:45, color:'#6d5347'},
  {id:'toksu', name:'Toksu Cafe', group:'Restaurant', kind:'food', area:'FABU / Central', lat:1.559222, lon:103.635211, radiusM:55, color:'#b87643'},
  {id:'paklah', name:'Pak Lah Cafe', group:'Restaurant', kind:'food', area:'Kolej Perdana', lat:1.557823, lon:103.648316, radiusM:50, color:'#c4844e'},
  {id:'cafe-u7', name:'Cafe U7', group:'Restaurant', kind:'food', area:'Kolej Perdana (U7)', lat:1.559135, lon:103.647725, radiusM:55, color:'#9c6848'},
  {id:'hotmeal-krp', name:'Hot Meal Ba (KRP)', group:'Restaurant', kind:'food', area:'Kolej Rahman Putra', lat:1.560171, lon:103.631543, radiusM:60, color:'#b2553a'},
  {id:'warisan-tomok', name:'Warisan Tomok', group:'Restaurant', kind:'food', area:'Kolej Tun Razak', lat:1.562413, lon:103.628906, radiusM:60, color:'#a86c3d'},

  // Whole-campus UTM Parking Zones (verified OSM coordinates)
  {id:'park-l50', name:'Parking L50', group:'Parking zone', kind:'parking', area:'Lecture Complex L50', lat:1.56111, lon:103.633998, radiusM:120, color:'#7a859e'},
  {id:'park-b11', name:'Parking B11', group:'Parking zone', kind:'parking', area:'FABU / Lingkaran Ilmu', lat:1.558495, lon:103.634871, radiusM:125, color:'#7a859e'},
  {id:'park-psz', name:'Parking PSZ (Library)', group:'Parking zone', kind:'parking', area:'Sultanah Zanariah Library', lat:1.559474, lon:103.636963, radiusM:150, color:'#7a859e'},
  {id:'park-dsi', name:'Parking DSI', group:'Parking zone', kind:'parking', area:'Dewan Sultan Iskandar', lat:1.5588284, lon:103.6390201, radiusM:185, color:'#7a859e'},
  {id:'park-p19', name:'P19 / Solar Garage', group:'Parking zone', kind:'parking', area:'Blok P19 / FKE', lat:1.559897, lon:103.642048, radiusM:55, color:'#7a859e'},
  {id:'park-n24', name:'Parking N24', group:'Parking zone', kind:'parking', area:'Dewan Kuliah N24', lat:1.563126, lon:103.639261, radiusM:165, color:'#7a859e'},
  {id:'park-n28', name:'Parking N28 (Computing)', group:'Parking zone', kind:'parking', area:'Faculty of Computing', lat:1.56415, lon:103.638103, radiusM:170, color:'#7a859e'},
  {id:'park-resak', name:'Dataran Resak Parking', group:'Parking zone', kind:'parking', area:'Resak / N28 West', lat:1.564242, lon:103.635803, radiusM:65, color:'#7a859e'},
  {id:'park-h25', name:'H25 Parking Lot', group:'Parking zone', kind:'parking', area:'KTF / KRP', lat:1.561048, lon:103.63019, radiusM:85, color:'#7a859e'},
  {id:'park-j01', name:'J01 Parking Lot', group:'Parking zone', kind:'parking', area:'Kolej Tun Razak', lat:1.560024, lon:103.627511, radiusM:100, color:'#7a859e'},
  {id:'park-kdse', name:'KDSE Car Park', group:'Parking zone', kind:'parking', area:'Kolej Datin Seri Endon', lat:1.566058, lon:103.626205, radiusM:80, color:'#7a859e'},
  {id:'park-przs', name:'PRZS Parking Lot', group:'Parking zone', kind:'parking', area:'Kolej 9 & 10 / PRZS', lat:1.563686, lon:103.650807, radiusM:120, color:'#7a859e'},
  {id:'park-cd', name:'Car Parking C / D', group:'Parking zone', kind:'parking', area:'Academic South', lat:1.555849, lon:103.638644, radiusM:80, color:'#7a859e'},
  {id:'park-cp1', name:'Car Park 1 (South)', group:'Parking zone', kind:'parking', area:'FKM / South Gate', lat:1.555024, lon:103.633775, radiusM:85, color:'#7a859e'},
  {id:'park-k11', name:'Blok K11 Parking', group:'Parking zone', kind:'parking', area:'Kolej Tun Razak (KTR)', lat:1.5640249, lon:103.6264489, radiusM:110, color:'#7a859e'}
];
export const states = {quiet:['Quiet','crowd'],busy:['Busy','crowd'],open:['Open','service'],closed:['Closed','service'],spaces:['Spaces available','parking'],full:['Full','parking']};
export const ttl = {crowd:20,service:60,parking:10};
export function distance(a,b,c,d) {
  const r = Math.PI/180;
  const h = Math.sin((c-a)*r/2)**2 + Math.cos(a*r)*Math.cos(c*r)*Math.sin((d-b)*r/2)**2;
  return 12742000*Math.asin(Math.min(1,Math.sqrt(h)));
}
export function isUsableFix({lat, lon, accuracy, measuredAt}, now=Date.now()) {
  return [lat, lon, accuracy, measuredAt].every(Number.isFinite) &&
    Math.abs(lat)<=90 && Math.abs(lon)<=180 && accuracy>0 && accuracy<=65 &&
    measuredAt>=now-90000 && measuredAt<=now+15000;
}
export function coverageAt(place, lat, lon) {
  const distanceM = distance(lat, lon, place.lat, place.lon);
  return {place, distanceM, inRange:distanceM <= place.radiusM};
}
export function matchLocation(lat, lon) {
  const nearby = places.map(place=>coverageAt(place, lat, lon))
    .sort((a,b)=>a.distanceM-b.distanceM);
  return nearby.find(match=>match.inRange) ?? nearby[0];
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
