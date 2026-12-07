# JomCampus

**Real-time food court, cafe, and parking status across UTM Johor Bahru — updated by students already there.**

> **[Open Live App →](https://jomcampus-utm.netlify.app/)** &nbsp;·&nbsp; **[Try Interactive Demo (Off-Campus) →](https://jomcampus-utm.netlify.app/?demo=1&place=meranti)** &nbsp;·&nbsp; **[Download Offline Demo HTML](https://github.com/BlueSoul2003/jomcampus-utm/raw/refs/heads/main/JomCampus-Demo.html)**

<p align="center">
  <img src="docs/screenshots/mobile-map.png" alt="JomCampus campus guide on a phone" width="240" />
  &nbsp;&nbsp;
  <img src="docs/screenshots/mobile-quick.png" alt="Full-screen one-tap quick status buttons" width="240" />
  &nbsp;&nbsp;
  <img src="docs/screenshots/mobile-xp.png" alt="Full-screen XP and campus stamp reward" width="240" />
</p>

---

## Why JomCampus?

At UTM Johor Bahru, students regularly walk across campus to **Arked Meranti**, **Arked Cengal**, or **Arked Lestari** only to find long lunch queues — or circle **KTF**, **L50**, **PSZ**, and **N28** parking lots looking for a bay before class.

**JomCampus** lets any student check fresh crowd and parking reports in seconds, confirm an unconfirmed report with one tap, or share an on-site update without creating an account.

---

## Key Features

- **32 UTM locations** cover 16 food venues and 16 parking zones. Students can search by name or filter by category.
- **Food and parking on the map.** The whole pin shows the latest reported status. A red **P** square means full parking. A red cutlery circle means a busy food venue, with a small no-entry badge for a reported closure. Blue means quiet, open or spaces available. Amber means reports disagree. Grey means the map has no current status for that place. A single report is labelled **Unconfirmed** in the details.
- **Optional verified journal.** Open **Sign in → Create account** in Live mode and confirm the email link. Any email address is welcome. Signing in on another device restores XP, stamps and the number of reports. To keep earlier guest progress, select **My account → Add this device’s progress** on the browser where those reports were made.
- **4-Step On-Site Quick Check-In**:
  1. Optional GPS check-in prompt on entry (or anytime via **Check in**)
  2. Confirm the nearest place whose check-in area covers your GPS reading. If none covers it, the app shows the nearest pin, its distance, and its reporting radius.
  3. Full-screen one-tap status buttons (`Quiet`, `Busy`, `Open`, `Closed` / `Spaces available`, `Full`)
  4. Instant **+10 XP** progress animation and collectible campus stamps
- **EN / BM / 中文 Tri-Language + PWA**: Switch cleanly between English, Bahasa Melayu, and Simplified Chinese; installable to iOS/Android home screens (`manifest.json`); zero external JS/CSS frameworks for fast loading on campus mobile data.
- **Try Anywhere with Demo Mode**: Open **[Demo Mode](https://jomcampus-utm.netlify.app/?demo=1&place=meranti)** off campus to test GPS matching, full-screen quick reporting, one-tap corroboration, and stamp rewards safely on your device without touching live campus data.

---

## Whole-UTM Coverage (32 Places)

| Category | Count | Locations Included |
| --- | :---: | --- |
| **Arkeds & Food Courts** | 7 | Arked Meranti, Arked Cengal, Arked Lestari (K9/K10), Arked Angkasa (KTDI), Arked KDSE, Arked Merbau (KTHO), P19 Cafe Area (FKE) |
| **Cafes & Restaurants** | 9 | Richiamo Coffee, ZUS Coffee, Tealive (Meranti), He & She Coffee (PSZ), Toksu Cafe (FABU), Pak Lah Cafe, Cafe U7 (Kolej Perdana), Hot Meal Ba (KRP), Warisan Tomok (KTR) |
| **Campus Parking Zones** | 16 | KTF H16–H18, Parking L50, Parking B11, Parking PSZ (Library), Parking DSI, P19 / Solar Garage, Parking N24, Parking N28 (Computing), Dataran Resak Parking, H25 Parking Lot, J01 Parking Lot, KDSE Car Park, PRZS Parking Lot, Car Parking C/D, Car Park 1 (South), Blok K11 Parking (Kolej Tun Razak) |

### GPS reporting areas

Each entry in [the place catalogue](public/campus/catalog.mjs) sets its own `radiusM`, measured from the pin. A report at the radius is eligible. The browser and the report API use the same rule. Where circles overlap, GPS suggests the nearest eligible pin. Students can choose another eligible venue if they can see its conditions.

| Place | Pilot radius | Basis |
| --- | ---: | --- |
| Parking DSI | 185 m | The pin is on the south-east edge of the hall, closer to the southern parking aisles. It covers the far end of the mapped access aisle and keeps the PSZ parking pin outside. [Hall](https://www.openstreetmap.org/way/207409195) · [Parking aisle](https://www.openstreetmap.org/way/170719529) |
| Arked Cengal | 120 m | The pin is centred on the mapped food court. The circle also covers the southern approach near H06–H08. [Food court](https://www.openstreetmap.org/way/302533859) |
| Blok K11 Parking, Kolej Tun Razak | 110 m | The pin marks the block. The circle includes the access road along its east side. The parking boundary still needs a field check. [Block](https://www.openstreetmap.org/way/206293153) · [Access road](https://www.openstreetmap.org/way/206294384) |
| ZUS Coffee, Arked Meranti | 45 m | An individual outlet shares the arcade with several other venues. |

The radii are initial operating estimates. For mapped lots such as L50 and B11, they cover the distance from the pin to the outer bays plus about 40 m for normal GPS variation. Outlets and places without a clear mapped footprint use provisional values. To calibrate on site, open **Check in** at the entrance and at the furthest usable bay or stall. Compare the displayed place, distance and radius on two phones. Adjust the individual pin or radius if a genuine on-site position falls outside. Map geometry © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).

---

## Built for Trust & Privacy

| Mechanism | How It Works |
| --- | --- |
| **On-site GPS check (zero coordinate storage)** | The server checks the selected place’s radius, GPS accuracy (≤ 65 m) and fix age (≤ 90 s). It discards the coordinates after validation. |
| **Guest and signed-in journals** | Guests use a first-party `HttpOnly` cookie (`jom_scout`). Netlify Identity handles accounts and requires email confirmation. The app links signed-in progress to a private account key. Public reports show the place, status and time. |
| **Automatic freshness expiry** | Crowd reports expire after **20 min**, parking after **10 min**, and opening status after **60 min**. Closing a venue clears older crowd votes. |
| **Independent reports** | Two matching reporters within five minutes corroborate a status. Repeat reports from the same signed-in account count as one reporter, even across devices. Conflicting observations display as **Mixed**. |
| **Scout rewards (Octalysis-inspired)** | First eligible report earns **+10 XP** (15-min XP cooldown per place, 10-min repeat cooldown per dimension), levels up every **50 XP** (*Freshie Scout → Arked Explorer → Parking Hero → UTM Legend*), and unlocks unique campus stamps. |

---

## Quick Start (Local Development)

Requires **Node.js 22.12+**.

```bash
npm ci               # install pinned browser, function and build dependencies
npm start            # start local full-stack server at http://127.0.0.1:4178
npm test             # run API, proximity, trust, TTL and privacy tests
npm run check        # run tests, build dist/web, and export standalone offline Demo
```

Verify the live production deployment:

```bash
npm run smoke -- https://jomcampus-utm.netlify.app
```

Email signup and recovery use the hosted Netlify site. In **Project → Identity → Registration**, use **Open** registration and **Required** email confirmation. The local server supports guest reporting. The standalone Demo keeps practice progress on the device. [Netlify Identity setup](https://docs.netlify.com/manage/security/secure-access-to-sites/identity/get-started/)

---

## Project Structure

```text
public/campus/
  index.html         # App shell, map card, guided GPS modal, quick buttons & XP overlay
  style.css          # Apple HIG-inspired responsive UI (320px–desktop)
  app.mjs            # Tri-language state, 4-step check-in flow, 1-tap confirm & polling
  account.mjs        # Sign-in, verification links, password recovery and guest progress transfer
  map.mjs            # Zero-dependency Web Mercator street map + status pins
  catalog.mjs        # UTM locations, GPS radii, matching, TTL and corroboration rules
  discovery.mjs      # Freshness filtering, recommendations & shareable place URLs
  manifest.json      # Installable PWA metadata
lib/board.mjs        # Shared board state, GPS proximity validation & conditional writes
netlify/functions/
  campus.mjs         # Board, report and account claim endpoints backed by Netlify Blobs
tests/               # Node tests for reporting, proximity, discovery and corroboration
scripts/             # Local dev server, build, offline HTML exporter, smoke test & release zip
```

---

## Competition & Release Status

- **Competition**: [ILMUcode: Jom Bina](https://hackathon.ilmu.ai/competitions/2) (submission deadline: **8 December 2026, 12:00 MYT**)
- **Team checklist & assignments**: [competition/TEAM.md](competition/TEAM.md)
- **Live deployment**: [jomcampus-utm.netlify.app](https://jomcampus-utm.netlify.app/) · [Netlify Deploys](https://app.netlify.com/projects/jomcampus-utm/deploys)
- **Journal sign-in fix, 7 Dec 2026.** The journal now checks the visitor’s access cookie with Netlify Identity. The previous lookup could use the platform credential and sign a verified visitor out. All 27 automated checks passed. With a simulated Identity service, two independent mobile browser sessions completed email confirmation, password sign-in, refresh and journal recovery after a temporary outage. To check an existing account on a phone, open the journal, sign in with the original password, then reload and check that **My account** still shows the verified email. [Open the journal](https://jomcampus-utm.netlify.app/#journal) · [Deployment](https://app.netlify.com/projects/jomcampus-utm/deploys/6b1616ee5b9ac34ec290296c)
- **Verified journals and map categories, 7 Dec 2026.** The live registration form accepts any email and requires confirmation. Two isolated browser sessions shared a claimed journal using the real SDK with a simulated mail provider. [Initial deployment](https://app.netlify.com/projects/jomcampus-utm/deploys/6b161139d27dae671aac97d4)
- **GPS release, 7 Dec 2026.** All 20 tests passed, including both sides of every venue boundary. In mobile Chromium, the same simulated DSI parking position that received HTTP 422 in the old version received HTTP 201 in this release. The Cengal and Blok K11 approaches also passed. The production smoke check passed. The live API returned each tested venue’s own radius for out-of-area requests. Next, check those three approaches on two phones on campus. [Verified deployment](https://app.netlify.com/projects/jomcampus-utm/deploys/6b160cbdaa9af418c5ac9440)
- **Verified checks (6 Dec 2026)**: 15/15 automated unit tests passing, production `npm run smoke` passing (frontend + `campus` function `/api/board` & `/api/report`), headless Chrome checks passing across `320px`, `390px`, `430px`, `1280px`, and standalone offline HTML.

<details>
<summary><strong>Deployment & Recovery Guide (Maintainers)</strong></summary>

1. **Automated check & build**: Run `npm run check` (Node 22.12+) to execute the tests, build `dist/web`, and regenerate `dist/offline/JomCampus-Demo.html`.
2. **CLI full-stack production deploy**:
   ```bash
   npm install
   npm run check
   npx --yes netlify-cli@27.11.2 deploy --build --prod --skip-functions-cache --site dc88477b-bd89-4140-8d0f-e7201ca916d9
   npm run smoke -- https://jomcampus-utm.netlify.app
   ```
   *(Pass `--skip-functions-cache` whenever `catalog.mjs`, `lib/board.mjs`, or `netlify/functions/campus.mjs` changes.)*
3. **Drag-and-drop source archive deploy**: Run `python scripts/package_release.py` to generate `dist/release/JomCampus-build.zip`, then upload it in the [Netlify Deploys tab](https://app.netlify.com/projects/jomcampus-utm/deploys) and verify `campus` appears under Functions.
4. **GitHub Actions**: `.github/workflows/check.yml` tests, packages, and smoke-tests every push. Adding a `NETLIFY_AUTH_TOKEN` repository secret enables automatic production publishing on pushes to `main`.
5. **Recovery**: Revert any bad commit on `main`, redeploy via CLI or source zip, and re-run `npm run smoke -- https://jomcampus-utm.netlify.app`. Production Blobs data persists across releases.

</details>

## Sources & References

- [UTM Commercial Directory](https://dvcdev.utm.my/commercial/arked-kafeteria-kiosk/)
- OpenStreetMap UTM Johor Bahru POIs (Arked Meranti, Cengal, Lestari, Angkasa, KDSE, Merbau, P19, PSZ, DSI, N24, N28, L50, B11, KTF, KRP, KTR, PRZS)
- [Octalysis Gamification Framework](https://octalysisgroup.com/octalysis-framework/) · [ILMUcode: Jom Bina](https://hackathon.ilmu.ai/competitions/2)
