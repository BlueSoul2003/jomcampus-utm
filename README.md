# JomCampus

**Real-time food court, cafe, and parking status across UTM Johor Bahru — updated by students already there.**

> **[Open Live App →](https://jomcampus-utm.netlify.app/)** &nbsp;·&nbsp; **[Try Interactive Demo (Off-Campus) →](https://jomcampus-utm.netlify.app/?demo=1&place=meranti)** &nbsp;·&nbsp; **[Download Offline Demo HTML](https://github.com/BlueSoul2003/jomcampus-utm/raw/refs/heads/main/JomCampus-Demo.html)**

<p align="center">
  <img src="docs/screenshots/mobile-map.png" alt="JomCampus live UTM street map with 31 locations" width="240" />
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

- **31 Verified UTM Locations**: Covers 16 arkeds, food courts, cafes, and restaurants plus 15 campus parking zones across UTM Skudai (coordinates verified against OpenStreetMap), with instant search and category filters.
- **Live Street Map + Embedded Google Map**: Interactive OpenStreetMap campus view with minimal status-colored pins (`Quiet / Spaces` in blue, `Mixed` in amber, `Busy / Full` in crimson), plus an in-card **Google Map** tab so users never get bounced out of the app.
- **4-Step On-Site Quick Check-In**:
  1. Optional GPS check-in prompt on entry (or anytime via **Check in**)
  2. Automatic nearest-location confirmation (`Is this your current location?`)
  3. Full-screen one-tap status buttons (`Quiet`, `Busy`, `Open`, `Closed` / `Spaces available`, `Full`)
  4. Instant **+10 XP** progress animation and collectible campus stamps
- **EN / BM / 中文 Tri-Language + PWA**: Switch cleanly between English, Bahasa Melayu, and Simplified Chinese; installable to iOS/Android home screens (`manifest.json`); zero external JS/CSS frameworks for fast loading on campus mobile data.
- **Try Anywhere with Demo Mode**: Open **[Demo Mode](https://jomcampus-utm.netlify.app/?demo=1&place=meranti)** off campus to test GPS matching, full-screen quick reporting, one-tap corroboration, and stamp rewards safely on your device without touching live campus data.

---

## Whole-UTM Coverage (31 Places)

| Category | Count | Locations Included |
| --- | :---: | --- |
| **Arkeds & Food Courts** | 7 | Arked Meranti, Arked Cengal, Arked Lestari (K9/K10), Arked Angkasa (KTDI), Arked KDSE, Arked Merbau (KTHO), P19 Cafe Area (FKE) |
| **Cafes & Restaurants** | 9 | Richiamo Coffee, ZUS Coffee, Tealive (Meranti), He & She Coffee (PSZ), Toksu Cafe (FABU), Pak Lah Cafe, Cafe U7 (Kolej Perdana), Hot Meal Ba (KRP), Warisan Tomok (KTR) |
| **Campus Parking Zones** | 15 | KTF H16–H18, Parking L50, Parking B11, Parking PSZ (Library), Parking DSI, P19 / Solar Garage, Parking N24, Parking N28 (Computing), Dataran Resak Parking, H25 Parking Lot, J01 Parking Lot, KDSE Car Park, PRZS Parking Lot, Car Parking C/D, Car Park 1 (South) |

---

## Built for Trust & Privacy

| Mechanism | How It Works |
| --- | --- |
| **On-site GPS check (zero coordinate storage)** | Live reports verify the student is within **100 m** (accuracy ≤ 65 m, fix ≤ 90 s old), then **immediately discard the GPS coordinates** server-side. |
| **Privacy-safe browser identity** | Uses a first-party `HttpOnly` cookie (`jom_scout`) — no login, no email, and no personal identifiers exposed on the public board. |
| **Automatic freshness expiry** | Crowd reports expire after **20 min**, parking after **10 min**, and opening status after **60 min**. Closing a venue clears older crowd votes. |
| **Two-browser corroboration** | A single browser report is marked **Unconfirmed** (with a 1-tap **Still true · Confirm** button). Two matching browsers within 5 minutes upgrade it to **Corroborated**; disagreements mark it **Mixed** and exclude it from recommendations. |
| **Scout rewards (Octalysis-inspired)** | First eligible report earns **+10 XP** (15-min XP cooldown per place, 10-min repeat cooldown per dimension), levels up every **50 XP** (*Freshie Scout → Arked Explorer → Parking Hero → UTM Legend*), and unlocks unique campus stamps. |

---

## Quick Start (Local Development)

Requires **Node.js 22.12+**.

```bash
npm install          # install @netlify/blobs for full-stack bundling
npm start            # start local full-stack server at http://127.0.0.1:4178
npm test             # run all 15 automated API, trust, TTL & privacy tests
npm run check        # run tests, build dist/web, and export standalone offline Demo
```

Verify the live production deployment:

```bash
npm run smoke -- https://jomcampus-utm.netlify.app
```

---

## Project Structure

```text
public/campus/
  index.html         # App shell, map card, guided GPS modal, quick buttons & XP overlay
  style.css          # Apple HIG-inspired responsive UI (320px–desktop)
  app.mjs            # Tri-language state, 4-step check-in flow, 1-tap confirm & polling
  map.mjs            # Zero-dependency Web Mercator street map + status pins
  catalog.mjs        # 31 verified UTM Johor Bahru locations, TTL & corroboration rules
  discovery.mjs      # Freshness filtering, recommendations & shareable place URLs
  manifest.json      # Installable PWA metadata
lib/board.mjs        # Shared board state, GPS proximity validation & conditional writes
netlify/functions/
  campus.mjs         # Netlify Functions API (/api/board, /api/report) backed by Netlify Blobs
tests/               # 15 automated Node test cases (board, discovery, corroboration)
scripts/             # Local dev server, build, offline HTML exporter, smoke test & release zip
```

---

## Competition & Release Status

- **Competition**: [ILMUcode: Jom Bina](https://hackathon.ilmu.ai/competitions/2) (submission deadline: **8 December 2026, 12:00 MYT**)
- **Team checklist & assignments**: [competition/TEAM.md](competition/TEAM.md)
- **Live deployment**: [jomcampus-utm.netlify.app](https://jomcampus-utm.netlify.app/) · [Netlify Deploys](https://app.netlify.com/projects/jomcampus-utm/deploys)
- **Verified checks (6 Dec 2026)**: 15/15 automated unit tests passing, production `npm run smoke` passing (frontend + `campus` function `/api/board` & `/api/report`), headless Chrome checks passing across `320px`, `390px`, `430px`, `1280px`, and standalone offline HTML.

<details>
<summary><strong>Deployment & Recovery Guide (Maintainers)</strong></summary>

1. **Automated check & build**: Run `npm run check` (Node 22.12+) to execute all 15 tests, build `dist/web`, and regenerate `dist/offline/JomCampus-Demo.html`.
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
