# JomCampus

A mobile-first campus map for UTM Johor Bahru. Select a food court, coffee outlet or parking zone to see the most recent student observation. Open Demo to try reporting off campus and collect practice stamps.

## December 3 pilot handoff

The six backend regression tests passed. Two independent Chromium sessions with simulated on-site and off-site location verified automatic cross-browser refresh, private XP, and rejection outside the venue. The standalone demo was also tested at desktop and 390-pixel mobile widths, including reporting, rotating the map and collecting a stamp.

- [Private project source](https://github.com/BlueSoul2003/jomcampus-utm)
- [Download the offline demo](https://github.com/BlueSoul2003/jomcampus-utm/raw/refs/heads/demo-download/JomCampus-Demo.html) or generate it with `node scripts/offline.mjs` and open `dist/offline/JomCampus-Demo.html`.
- [Netlify project](https://app.netlify.com/projects/jomcampus-utm/deploys). Production publishes from `main` when the repository is linked. At handoff the first ready deployment and a campus field report are pending.
- ILMU Console shows the contest quota. The organizer's desktop installer was blocked in Edge. Once installed, open this directory in ILMUcode. A useful first feature for the pilot is a Bahasa Melayu switch for the four food and two parking reports. Record the actual development and the field result when completed.

## Run it

Use Node 22.12 or newer in this directory. `npm start` serves the complete app at http://127.0.0.1:4178. The local server has no external dependencies. `npm test` checks two-viewer sharing, GPS checks, rewards, conflicts and expiry. `npm run build` creates the deployable frontend. The Netlify build installs the pinned Blobs SDK and deploys the campus function with the frontend. Production data is separate from local data and from the demo.

## Pilot decisions

The rotatable map is an illustrative miniature. The six real pilot sites have separate IDs and reference coordinates in `public/campus/catalog.mjs`. Nearby stores share an arrival area, so students explicitly select the store. A report requests location once. The server checks a 100 m radius, a GPS accuracy of up to 65 m, and a reading no older than 90 seconds. Browser coordinates can be simulated. Verify the pins on site, particularly KTF parking. Parking status covers the indicated zone.

The server stores the place, observation, timestamp and a pseudonymous contributor identifier. It discards the coordinates after the check. Browser identity is an HttpOnly first-party cookie. Clearing the cookie starts a new journal. Fresh reports update other viewers on a 10-second poll. Crowding expires after 20 minutes, parking after 10 and opening status after 60. Each dimension uses the latest observation. Closing a venue clears older crowd observations. Individual submissions age out of storage on the next write after an hour. Aggregate stamp and XP progress persists in the private site-level store. Conditional writes prevent concurrent reports from overwriting each other.

### Scout rewards

Following Yu-kai Chou’s Octalysis, meaning and social contribution are expressed through campus coverage, feedback through an immediate status change, accomplishment through XP and scout levels, and ownership and exploration through collectible place stamps. First eligible report earns 10 XP. Each place awards at most once per browser in 15 minutes. Repeat reports for the same dimension have a 10-minute cooldown. Every 50 XP advances a level. Students can return at their own pace.

### Competition and field check

ILMUcode: Jom Bina. Organizer email lists 8 December 2026, 12 noon Malaysia time as the submission deadline. A deployed product, real ILMUcode development and use by a real person are separate milestones. Synthetic test reports stay in local development or Demo. For the pilot, one student at Meranti selects the actual outlet, checks its status and shares a report. A second device opens Live and checks that outlet within 10 seconds. Then ask whether the information changed a lunch or parking decision.

### Sources

- [UTM commercial directory](https://dvcdev.utm.my/commercial/arked-kafeteria-kiosk/)
- [Arked Meranti footprint](https://www.openstreetmap.org/way/686051868), [Richiamo](https://www.openstreetmap.org/node/9641953873), [ZUS](https://www.openstreetmap.org/node/12250966982)
- [Cengal map pin](https://goo.gl/maps/qLMTWkNA1nWUdSSV9), [Lestari map pin](https://goo.gl/maps/Vum3Cq1uYQHCyPeu8), [KTF H16–H18 parking directory](https://www.malay.business/en/parking-lot-h-h-ktf-utm)
- [Octalysis framework](https://octalysisgroup.com/octalysis-framework/), [competition page](https://hackathon.ilmu.ai/competitions/2)
