import {states, ttl} from './catalog.mjs';

export function freshStatuses(place, live, now = Date.now()) {
  return Object.values(live[place.id] || {}).filter(entry => {
    const dimension = states[entry.status]?.[1];
    return dimension && now - entry.time < ttl[dimension] * 60000;
  });
}

export function matchesNow(place, live, now = Date.now()) {
  const current = freshStatuses(place, live, now).map(entry => entry.status);
  if (place.kind === 'parking') return current.includes('spaces');
  return current.includes('quiet') && !current.includes('closed');
}

export function placeURL(origin, id, practice = false) {
  const url = new URL('/', origin);
  url.searchParams.set('place', id);
  if (practice) url.searchParams.set('demo', '1');
  return url.href;
}
