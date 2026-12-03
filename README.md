# JomCampus

A mobile-first campus map for UTM Johor Bahru. Select a food court, coffee outlet or parking zone to see the most recent student observation. Open Demo to try reporting off campus and collect practice stamps.

## Pilot and release

- [Competition evidence, deadlines and four-person assignments](competition/TEAM.md).
- [Live campus map](https://jomcampus-utm.netlify.app/) · [Try Demo off campus](https://jomcampus-utm.netlify.app/?demo=1&place=meranti).
- [GitHub source](https://github.com/BlueSoul2003/jomcampus-utm) · [Netlify deploys](https://app.netlify.com/projects/jomcampus-utm/deploys).
- Open Demo to try a report away from campus. Use the quiet-food/free-parking filter for corroborated observations, Directions to open the selected venue, and Share place to send a link that reopens that venue. Practice links preserve Demo mode.
- [Offline demo](https://github.com/BlueSoul2003/jomcampus-utm/raw/refs/heads/main/JomCampus-Demo.html). Regenerate it with `node scripts/offline.mjs`.
- Published on 3 December at 14:50 MYT from the source archive. [Production deployment](https://app.netlify.com/projects/jomcampus-utm/deploys/6b1111279d4740bdb1148f3f) includes the campus function. The public API returned a clean board, and the Live report panel opened. [Release checks](https://github.com/BlueSoul2003/jomcampus-utm/actions/runs/47051863365) passed. Two simulated browsers verified sharing and refresh. A real student field observation, ILMUcode development evidence and the two-minute competition video remain outstanding.

The mobile reporting and corroboration update has passed 15 automated tests and separate browser checks at 320–430 px and desktop size. The three-browser flow covered an initial single report, a matching second report and removal from recommendations after a conflicting third. Before field testing the new version, verify that production passes `npm run smoke -- https://jomcampus-utm.netlify.app` from this revision.

### Publish and recover

1. Use Node 22.12 or newer. Run `npm run check` to run the tests, build the site and export the offline copy. GitHub packages a checked build on pushes and pull requests and then starts a clean server for an HTTP smoke test.
2. **Working release path without Git provider authorization.** Run `python scripts/package_release.py`. In [the existing site’s Deploys tab](https://app.netlify.com/projects/jomcampus-utm/deploys), upload `dist/release/JomCampus-build.zip` using **browse files to upload**. Confirm the deploy says **Build from drop deployment**, lists `campus` under Functions, and shows **Published**. GitHub Actions also produces a downloadable artifact containing this zip.
3. To publish from GitHub Actions, configure this repository’s `NETLIFY_AUTH_TOKEN` secret with access to the existing campus site. After checks pass on `main`, the release job uses the fixed site ID, publishes, then verifies the mobile reporting entry point and campus API. Without that secret, Actions only packages the release. As an alternative, for Netlify Git CD connect only `BlueSoul2003/jomcampus-utm` and set the production branch to `main`. Keep the settings from `netlify.toml`. The build publishes `dist/web` and deploys the campus function. The public frontend and API ship in the same release.
4. Once Git is linked, test a pull request on its Deploy Preview. Preview observations use a per-deploy Blobs store. Merge a checked revision and wait for Netlify to mark it Published. A failed build leaves the previous successful release serving.
5. Run `npm run smoke -- https://jomcampus-utm.netlify.app` to check the anonymous site, the guide assets and the actual board API and confirm that the write endpoint rejects an unidentified visitor. You can also run **Verify published campus site** from the Actions tab. For write-path acceptance, have a real student report what they see at a pilot site. Verify on a second phone and record the exact revision.
6. If the published release regresses, revert the offending commit on GitHub. Upload the rebuilt package or let linked Git CD publish the fix, then rerun the smoke check. Production observations persist across releases.

For a first manual full-stack release from an authenticated local terminal, run `npm install`, then `npm run check`, then `npx --yes netlify-cli@27.11.2 deploy --build --prod --site dc88477b-bd89-4140-8d0f-e7201ca916d9`. Verify the public address with the same smoke command. Git linking enables later automatic deploys.

## Run it

Use Node 22.12 or newer in this directory. `npm start` serves the complete app at http://127.0.0.1:4178. The local server has no external dependencies. `npm test` checks two-viewer sharing, GPS checks, rewards, conflicts and expiry. `npm run build` creates the deployable frontend. The Netlify build installs the pinned Blobs SDK and deploys the campus function with the frontend. Production data is separate from local data and from the demo.

## Pilot decisions

The rotatable map is an illustrative miniature. The six real pilot sites have separate IDs and reference coordinates in `public/campus/catalog.mjs`. Nearby stores share an arrival area, so students explicitly select the store. A report requests location once. The server checks a 100 m radius, a GPS accuracy of up to 65 m, and a reading no older than 90 seconds. Browser coordinates can be simulated. Verify the pins on site, particularly KTF parking. Parking status covers the indicated zone.

The server stores the place, observation, timestamp and a pseudonymous contributor identifier. It discards the coordinates after the check. Browser identity is an HttpOnly first-party cookie. Clearing the cookie starts a new journal. Fresh reports update other viewers on a 10-second poll. Crowding expires after 20 minutes, parking after 10 and opening status after 60. For each place and dimension, compare observations made within five minutes of the newest one. Count each browser once. A single report is labeled unconfirmed. Two or more matching browsers qualify as corroborated. Any disagreement in that group marks the status as mixed and removes it from the quiet-food or available-parking filter. Evidence also expires with its status lifetime. Browser agreement indicates corroboration, not verified student identity. Closing a venue clears older crowd observations. Individual submissions age out of storage on the next write after an hour. Aggregate stamp and XP progress persists in the private site-level store. Conditional writes prevent concurrent reports from overwriting each other.

The campus guide uses a phone-first directory in paper, ink and terracotta. The list prioritizes conflicting or closed reports, then crowding; the selected place shows all fresh status dimensions. [Editable mobile designs](https://www.figma.com/design/P5yHxWlAbnQNcxOdNW4DH5?node-id=1-11) include the directory and report sheet. The arcade illustration is an original campus-inspired print. Its [WebGL2 shader](art/campus-print.glsl) uses the layered silhouettes of the shader-skills `sdf-2d-poster` example. The demo serves the pre-rendered WebP, including in the standalone export. The shader’s `DEBUG_MODE=1` shows roof, gallery and palms separately.

On phones the selected venue and a fixed update button are available before opening the optional 3D map. The reporting sheet lets a student change the venue, select one observation, then send. Only sending requests a location fix. The demo stays separate from live reporting.

### Scout rewards

Following Yu-kai Chou’s Octalysis, meaning and social contribution are expressed through campus coverage, feedback through immediate acknowledgment, accomplishment through XP and scout levels, and ownership and exploration through collectible place stamps. First eligible report earns 10 XP. Each place awards at most once per browser in 15 minutes. Repeat reports for the same dimension have a 10-minute cooldown. Every 50 XP advances a level. Students can return at their own pace.

### Competition and field check

ILMUcode: Jom Bina. Organizer email lists 8 December 2026, 12 noon Malaysia time as the submission deadline. A deployed product, real ILMUcode development and use by a real person are separate milestones. Synthetic test reports stay in local development or Demo. For the pilot, one student at Meranti selects the actual outlet, checks its status and shares a report. A second device opens Live and checks that outlet within 10 seconds. Then ask whether the information changed a lunch or parking decision.

### Sources

- [UTM commercial directory](https://dvcdev.utm.my/commercial/arked-kafeteria-kiosk/)
- [Arked Meranti footprint](https://www.openstreetmap.org/way/686051868), [Richiamo](https://www.openstreetmap.org/node/9641953873), [ZUS](https://www.openstreetmap.org/node/12250966982)
- [Cengal map pin](https://goo.gl/maps/qLMTWkNA1nWUdSSV9), [Lestari map pin](https://goo.gl/maps/Vum3Cq1uYQHCyPeu8), [KTF H16–H18 parking directory](https://www.malay.business/en/parking-lot-h-h-ktf-utm)
- [Octalysis framework](https://octalysisgroup.com/octalysis-framework/), [competition page](https://hackathon.ilmu.ai/competitions/2)
