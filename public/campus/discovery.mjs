import {states, ttl} from './catalog.mjs';

export function freshStatuses(place, live, now = Date.now()) {
  return Object.values(live[place.id] || {}).filter(entry => {
    const dimension = states[entry.status]?.[1];
    return dimension && now-entry.time < ttl[dimension]*60000 && now < (entry.expiresAt ?? Infinity);
  });
}

export function matchesNow(place, live, now = Date.now()) {
  const current = freshStatuses(place, live, now);
  if (place.kind === 'food' && current.some(entry =>
    states[entry.status][1]==='service' && (entry.status==='closed' || entry.confidence==='mixed'))) return false;
  const wanted = place.kind==='parking' ? 'spaces' : 'quiet';
  return current.some(entry => entry.status===wanted && entry.confidence==='corroborated');
}

export function placeURL(origin, id, practice = false) {
  const url = new URL('/', origin);
  url.searchParams.set('place', id);
  if (practice) url.searchParams.set('demo', '1');
  return url.href;
}
