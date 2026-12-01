# Oxsnow Studio — project status and next actions

## 2026-12-01 — Standard VOD price is now M10.00

- [x] Standard film rent changed from M9.99 to **M10.00** (`FILM_PRICE = 1000` in `src/lib/vod/rules.mjs`). Display labels, checkout amount placeholders and the M-Pesa adapter all read from that single value via `src/lib/vod/pricing.js`; the VOD storefront, Cultural Pass panel and payment panels update automatically. Test in `tests/vod.test.mjs` updated to the new value.
- [ ] The 30-day Cultural Pass was left at M99.99 because only the single-film price was requested. No pending EcoCash orders at the old price were checked in this session — confirm with the studio before go-live if any M9.99 report is still awaiting verification.

## 2026-12-01 — Search visibility on Vercel (no tool repo installed locally)

- [x] Located the remembered SEO material: there is **no local SEO tool repository**. The evidence is `C:\Users\User\oxsnow-audit.md` (19 Nov 2026 website audit, including a Search visibility section) which adapted the public Website Audit Suite methodology; no plugin or script was ever installed on this machine. The audit remains the checklist used here.
- [x] Added `src/lib/seo.js` with the canonical `https://oxsnow.vercel.app` origin and Organization JSON-LD (real studio email, phone, Maseru address and official social profiles from `src/lib/site.js`).
- [x] `src/app/layout.js` now sets `metadataBase`, canonical fallback, per-page-derived OG/Twitter titles and descriptions, OG image/site name/locale, and server-rendered Organization structured data.
- [x] Added `src/app/robots.js` (allow public pages; disallow `/api/`, `/admin`, `/account`, `/watchlist`, `/hire/checkout`, `/hire/bookings`; advertise the sitemap) and `src/app/sitemap.js` (13 public URLs with change frequency and priority).
- [x] Added self-referencing canonical URLs to the homepage, films, VOD, commercial, services, academy, hire, contact, about, events, gallery, hire quote and hire terms pages.
- [x] VERIFIED locally after `npm run build`: `/robots.txt` and `/sitemap.xml` serve valid content; `/films` serves `<link rel="canonical" href="https://oxsnow.vercel.app/films">` plus unique "Films & Projects | Oxsnow Studio" OG/Twitter title and its own description; the homepage keeps the studio default OG title; `/vod` HTML contains M10.00 and only the intentionally separate M99.99 pass price. Vercel needs no config change — these are normal Next.js routes.
- [ ] Remaining from the 19 Nov audit: dedicated server-rendered `/films/[slug]` pages with real card links, per-film Movie/VideoObject structured data, and a 1200×630 OG image. Submit the sitemap in Google Search Console and check coverage after deployment. These were not done in this session.

## 2026-12-01 — Phone smoothness

- [x] `src/components/EmberBackground.jsx`: coarse-pointer phones now render one static ember frame at DPR 1 with ~18 particles and no canvas shadow blur, instead of a full-screen `requestAnimationFrame` loop with 46 blurred particles. Existing reduced-motion behaviour and the desktop animation are unchanged.
- [x] `src/components/HoverVideo.jsx`: in-view autoplay is skipped on Save-Data and slow-2g/2g/3g connections, and the video warm-up margin dropped from 600px to 300px so fewer clips buffer ahead on mobile.
- [ ] Not verified here: real-device frame rate, Core Web Vitals field data, and a browser click-through; these need a physical phone. The 18 ESLint `<img>` warnings are pre-existing and untouched.

## 2026-11-30 — Standard VOD prices

- [x] Standard film rent is now **M9.99** and the 30-day Cultural Pass is **M99.99**. Single source of truth: `FILM_PRICE = 999` / `PASS_PRICE = 9999` in `src/lib/vod/rules.mjs`, reused by the payment API and M-Pesa adapter; labels come from `src/lib/vod/pricing.js`.
- [x] Updated every displayed price on the VOD storefront, the checkout panels, the Cultural Pass panel on the homepage and the admin quantity error text. No pending EcoCash orders existed at the old prices, so no legacy price handling was needed.
- [ ] Event ticket prices in `src/lib/site.js` were left unchanged — they are not VOD prices.

## 2026-11-30 — Hire clean-up, Get flow and homepage coverage proof

- [x] Public `/hire` and equipment detail pages now show only confirmed, publicly listed items. Added `hire_equipment.public_listed` (migration + seed schema), an **Admin → Hire → Equipment → "List publicly for rent (confirmed item)"** checkbox, and filters in `listEquipment`, `getEquipmentBySlug` and `getRelatedEquipment`. The demo/"model to confirm" catalogue rows remain in the database for history but are no longer exposed; the two Sony ZV-E10 packages are the only public items right now.
- [x] Removed public price displays from equipment cards, Sony showcase, detail page and related cards. Rates/deposits still exist in the database, admin totals, quotes and the existing EcoCash booking/payment flow.
- [x] Added **Get** buttons built from `src/lib/hire/enquiry.mjs`: a short audience choice (Student / Independent creator / Working professional / Production house or brand), optional note, and a prefilled "I want [item]. How much is it for a day?" message. Buttons open WhatsApp (`wa.me` using `site.phone`) or a `mailto:` to the studio, with copy-message and Facebook/Instagram/YouTube/TikTok fallbacks. "Independent creator" is the respectful label for street-smart/self-taught filmmakers.
- [x] Added a WhatsApp icon, and the commercial follow strips now use priority order Facebook → Instagram → YouTube → TikTok.
- [x] Added a homepage **"Your day. Our lens."** commercial proof section with real published client names (no invented social proof), links to `/commercial` and `/contact`, and the existing marquee/turntable visual language. Corrected the stale "Online giving coming soon" text on the homepage.
- [x] Fixed a pre-existing bug found during end-to-end testing: `saveEquipment()` generated an equipment `id` but never inserted it, so creating equipment failed with a NOT NULL error.
- [x] Verification: `npm test` 26/26 (3 new hire-enquiry tests), `npm run build` passed, `npm run lint` 0 errors / 18 pre-existing `<img>` warnings. Local production-server HTML checks confirmed no "Photo pending", "Currently unavailable", "Stock not confirmed", "model to confirm", "Demo listing", "M600/day" or "M850/day" on `/hire`, and Sony ZV-E10 + Get buttons present. Founder create → public appearance → database cleanup of a temporary item all succeeded.
- [x] The homepage coverage card now plays the studio's YouTube film (`pSSwIQzeTiw`) in an iframe when pressed, so plays register as YouTube views. The video ID and short link are in `site.coverageVideoId` / `site.coverageVideoUrl`; a real uploaded MP4 would not register a YouTube view.
- [ ] Not verified here: real WhatsApp delivery, real social conversion, desktop/mobile visual pass, and a real browser click-through of the audience questionnaire or YouTube player.

## 2026-11-30 — Commercial & coverage showcase (implemented, deployed)

- [x] Added a public `/commercial` reel that mirrors the Films page: `FilmsGrid` now accepts custom filters, a custom open handler, a custom CTA label and optional watchlist/unoptimised images; the films page is unchanged in behaviour.
- [x] Added a founder-only **Admin → Commercial** tab with create, edit, publish/unpublish, feature, reorder, delete and preview controls. Data lives in the new `commercial_items` table (no fictional seed content).
- [x] Added `GET /api/commercial` (public, published only) and `GET/POST /api/admin/commercial` (founder auth + origin check).
- [x] Free playback: the coverage video plays in a dedicated modal without any VOD entitlement or customer login. After the video ends, an animated follow panel offers TikTok, Instagram, Facebook and YouTube; the same links sit under the video and in a bottom-of-page follow block. An "Need coverage like this? Talk to us" link points to `/contact`.
- [x] Discoverability: `Commercial` added to nav and footer Explore, plus a link from the Films hero.
- [x] Verification: `npm test` 23/23 (3 new commercial tests), `npm run build` passed (50 pages), `npm run lint` 0 errors / 18 pre-existing `<img>` warnings. Local production server smoke test: `/commercial` 200, `/api/commercial` 200 with empty list, `/api/admin/commercial` 401 unauthenticated, founder create → publish → public appearance → delete all succeeded; the temporary test item was removed.
- [x] Deployed `dpl_5LKDUShsATFdgfUJB4eQvuyPYMzP` to https://oxsnow.vercel.app (build passed on Vercel).
- [ ] Not verified here: visual browser pass at desktop/mobile, a real uploaded coverage video, and actual social conversion from a live visitor.

## 2026-11-30 — Verification pass and follow-up

Verified locally this session:

- [x] `npm test` — 20/20 passed (EcoCash, hire rules, services, Sony request policy and VOD simulator).
- [x] `npm run build` — passed; 47 pages generated, including `/api/admin/push` and `/manifest.webmanifest`.
- [x] `npm run lint` — 0 errors, 18 `<img>` warnings (no new errors).

Verified on the live site (https://oxsnow.vercel.app):

- [x] `/` → 200, `/manifest.webmanifest` → 200, `/sw.js` → 200, `/api/admin/push` → 401 (correct: founder auth required). The last pushed build is serving the PWA/push assets.

Fixed this session:

- [x] Hire payment instructions: the saved `hire_settings.payment_instructions` row was still `status: draft` with "Draft — EcoCash number to be supplied by Oxsnow Studio." It is now the approved merchant `129091` instructions, with an audit row written. `src/lib/db.js` seed updated so fresh databases match. Verified before/after in the live database.
- [x] Added the missing public `NEXT_PUBLIC_ECOCASH_MERCHANT_CODE=129091` to local `.env.local` (gitignored).
- [x] Corrected the EcoCash USSD dial code from `*200#` to `*100#` everywhere: `src/lib/payments/ecocash.js` (drives all customer payment panels), `src/lib/db.js` and `src/lib/hire/data.js` (hire settings), the EcoCash test, and the saved live `hire_settings` row.
- [x] Corrected the stale EcoCash and donations notes below.

Vercel configuration and deployment:

- [x] Added `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` (Secrets) and `NEXT_PUBLIC_ECOCASH_MERCHANT_CODE` (Config) to the **Production** environment with `vercel env add`, sourcing values from local `.env.local` via stdin. The private key was never printed or committed.
- [x] Deployed to production with `vercel --prod --yes`. Deployment `dpl_6FZp53nJXvbk7YFhT9d8DRoch4N5` is READY and aliased to https://oxsnow.vercel.app (build passed on Vercel: 47 pages).

Still blocked / not executed here:

- [ ] One real admin device with Web Push and one small real EcoCash payment end to end (toast → verify → film auto-unlock): requires a physical enrolled device and real money; cannot be executed from this environment. On iPhone, Add to Home Screen first.
- [ ] Optional later: separate admin logins, customer email on verification, automatic EcoCash API.

## 2026-11-29 — Short status and tomorrow's list

Done tonight (verified locally, pushed):

- [x] Manual EcoCash (merchant `129091`) for films, Cultural Pass, hire and donations; reports stored as `awaiting_confirmation`.
- [x] Admin **Payments to Verify (N)** tab with badge, toast and 20s poll; **Verify & Mark Paid** grants the entitlement.
- [x] Web Push toggle per admin device + service worker + VAPID + PWA manifest; customer warning, top banner and 15s auto-unlock polling.
- [x] `npm run build` passed; `npm test` 20/20; ESLint 0 errors (2 old `<img>` warnings). Pushed: `oxsnow` fe31793, `default-memory` fe97827.

Tomorrow (status updated 2026-11-30):

- [x] Add `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`, `NEXT_PUBLIC_ECOCASH_MERCHANT_CODE` to Vercel (done 2026-11-30 via `vercel env add`; private key never printed or committed).
- [x] Deploy, then check `/manifest.webmanifest`, `/sw.js` and `/api/admin/push` on the live site — deployed `dpl_6FZp53nJXvbk7YFhT9d8DRoch4N5`; all reachable (200/200/401).
- [ ] Enable notifications on one real admin device and run one small real payment end to end: toast/popup → verify → film auto-unlocks. On iPhone, Add to Home Screen first. Requires studio device and real money.
- [x] In Admin → Hire → Settings, save the merchant `129091` instructions (old saved "Draft" text overrides the fallback) — done via the live `hire_settings` row plus the `src/lib/db.js` seed.
- [x] Correct the stale notes below: EcoCash and donations are no longer "coming soon".
- [ ] Optional later: separate admin logins, customer email on verification, automatic EcoCash API.

## 2026-11-24 — Centralized film management and dynamic VOD (planned)

**Goal:** Let authorized Oxsnow staff manage film releases, media and the public VOD catalogue without editing code or redeploying for ordinary catalogue changes. This is a requested project, not an implemented or production-ready feature. Continue from this checklist when work resumes.

### Current evidence and initial projections

- `src/app/community/page.js` contains Community and Events feed choices. `src/components/AdminFilms.jsx` and `src/app/api/admin/films/route.js` already support founder-authorized **private metadata drafts**, stored in `meta`; the existing interface explicitly says uploads and publishing are not available there yet.
- `src/lib/site.js` still contains static film and VOD records, including `movie: null` entries. `src/lib/payments/catalog.js` maps a fixed list of titles to environment-based movie URLs. Inspect the current implementation and production configuration again before deciding what to reuse.
- `src/app/api/community/upload/route.js` authenticates staff but buffers files through the server, limits them to 4 MB and uploads them publicly. It is not a suitable protected full-film upload mechanism as written.
- `src/app/api/payments/route.js` currently sets `CREDIT_SALES_READY = false`. Existing VOD credit/session work and the development simulator need real PostgreSQL, provider, private-storage and browser verification; do not mistake test simulation for a live payment or bypass this restriction.
- [ ] **Before implementation**, provide the user with an evidence-based breakdown of existing components, extensions, new database structures, estimated time per component and total time, storage/bandwidth and recurring-cost assumptions, payment/streaming dependencies and genuine blockers. Obtain current provider pricing and usage estimates before quoting costs; estimates are not yet established. Then continue implementation without waiting for approval unless genuinely blocked.

### Implementation

- [ ] Add a founder/staff-authorized **Movies Feed** alongside Community and Events, reusing existing controls and drafts where appropriate. Support create, edit, search/filter, preview, draft, publish/unpublish, schedule, archive, featured and catalogue placement; ordinary users must not gain publishing or upload access.
- [ ] Design persistent, migration-safe film, media, collection, placement and publication records with immutable stable film IDs. Migrate genuine existing films and private drafts without changing existing orders, watchlists, customer entitlements, metadata or assets; preserve a rollback plan and never replace one purchased film with another under the same ID.
- [ ] Manage title, synopsis, year, genre, duration, language, supported subtitles, director/cast, portrait poster, landscape image, teaser/trailer, protected full movie, collection and publication schedule. Use validated, resumable/direct large-file uploads with real progress, retry and private full-film storage; keep promotional media public only where appropriate.
- [ ] Implement draft, uploading/processing, ready, scheduled, published, unpublished and archived lifecycle states. Enforce readiness for paid playback; allow explicitly labelled teaser-only upcoming films. Use Africa/Maseru for staff-facing schedules and a reliable server-side release mechanism. Protect existing purchasers when unpublishing or archiving.
- [ ] Make the persistent catalogue the source of truth for public film and VOD views, shared playback and future releases. Automatically expose eligible published films in their collections; hide empty collections and artificial placeholders, while allowing deliberately published genuine upcoming titles.
- [ ] Add an accessible **VOD Manager** for published featured films and collections: create, rename, reorder, hide, preview and publish catalogue changes; add/remove/reorder films, with drag-and-drop where useful and keyboard-accessible move controls. Changing placement must not alter underlying film identity or access rights.
- [ ] Integrate dynamically published films with server-authoritative M9.99/two-credit film access and M99.99/30-day Cultural Pass access, watchlists and shared playback. Verify paid-order idempotency, sessions and protected streaming; do not enable production sales until actual provider verification and protected media are ready.
- [ ] Keep the interface simple and consistent with Oxsnow's black, silver, steel and restrained ember identity. Preserve Academy, Community, Events, hire, existing admin/account features, navigation and all unrelated work.

### Verification and release requested by the user

- [ ] On an **isolated test database and storage**, exercise a non-production test film end to end: draft; poster, teaser and full-film uploads; metadata; collection; publish; public appearance; featured change; collection ordering; teaser and protected playback; individual/pass entitlements; edit/unpublish; refresh/persistence. Verify staff authorization, ordinary-user denial, schedule execution, rollback and migration of existing records. Remove or isolate test content; never expose fictional test films on production.
- [ ] Test upload interruption/retry, validation, scheduling across Africa/Maseru dates, concurrent access/credit consumption, unpublishing with existing customers, desktop/mobile, keyboard and reduced motion. Run migration checks, relevant automated tests and the production build; report which checks actually passed.
- [ ] After verification, the user requests committing intended changes, pushing to the confirmed production branch, and deploying to Vercel automatically without an additional approval pause. First verify branch, deployment configuration, credentials, safe migration/rollback and that no secrets, unrelated work or large movie files are included. If a real blocker or unsafe deployment state remains, report it rather than claiming success.
- [ ] Confirm the actual live website and authenticated administrative workflow where access permits; report URLs, commit, deployment, screenshots, verified features, costs/dependencies and unresolved limitations. Update this file from evidence.

## 2026-11-23 — Sony ZV-E10 hire redesign (in progress)

- [x] Compared the live `/hire` page with the local repository. Both lacked the requested Sony ZV-E10 packages; the live page displayed the earlier demo inventory. Existing local catalogue edits concern image filenames and must be preserved.
- [x] Inspected `C:\Users\User\Downloads\oxsnow-equipment-kit.zip` and copied the supplied Sony image into `public/equipment/sony-zve10.webp`. The supplied package contains no photograph establishing the exact support/rig model.
- [ ] Finish and verify the two requested package options: camera only M600/day and Ready-to-Shoot kit M850/day. Studio must confirm physical availability, deposit and exact support/rig details; do not describe the unknown support as a confirmed gimbal or stabilizer.
- [ ] Finish the booking and checkout UI and backend integration. Work has begun to accept only the Sony packages as pending requests and reject other inventory and stale-cart requests; this is **not yet verified**. Check existing booking creation, staff approval, shared-camera conflicts, pricing and confirmation emails end to end. Do not invent stock counts or a confirmed deposit.
- [ ] Finish the hire catalogue/detail pages and homepage showcase, normalize equipment image stages, and remove misleading demo-stock/availability claims. Preserve all existing equipment records and historical prices.
- [ ] Review the change to catalogue synchronization in `src/lib/db.js`: it has been adjusted to avoid overwriting existing records or archiving legacy equipment. Verify the migration behavior with an isolated test database before release; do not assume the local database is isolated from production.
- [ ] Run the build, relevant tests and desktop/mobile browser checks. Inspect the working tree and preserve pre-existing changes in `src/lib/hire/catalogue.mjs`, `src/components/VideoPlayer.jsx`, `src/components/watch/WatchModal.jsx`, and untracked equipment images.
- [ ] Do not commit, push or deploy the Sony redesign until the user approves. The current work is incomplete and may not compile until the remaining integration is finished.

This is an evidence-based snapshot, not a production-readiness claim. Check the current code and deployed configuration before changing status.

### 2026-11-24 — local continuation

- Sony package request UI, rental estimates, server-side request policy, shared-camera approval conflict checks and pending-request emails have been revised. The deposit remains subject to studio confirmation; existing booking records and catalogue data are retained.
- `npm test` passes 12 tests, including Sony request-policy and pricing checks. `npm run build` passed before the final small follow-up edits. Targeted ESLint passed with image warnings; full lint timed out.
- Still required: verify booking creation, staff approvals and emails end to end using an isolated test database; test catalogue migration there; perform desktop/mobile browser checks. Docker and `psql` were not available in the current environment. Do not use the configured database for destructive testing without confirming its isolation.

## Implemented and verified locally

- [x] Events, Services and Academy routes exist and render locally; the Events page groups the static records by their dates in Lesotho time.
- [x] Admin dashboard and customer account pages and API routes exist.
- [x] Sesotho language controls and translations exist; translation coverage has not been audited.
- [x] `.agents/skills/` and `skills-lock.json` are ignored and are not tracked in the current Git index.

## Implemented, production behavior unverified

### 2026-11-24 — Services experience

- Replaced the geometric Services placeholders with distinct, explicitly labelled illustrative Unsplash imagery and a plain-language four-step process. The production portfolio continues to use the existing Oxsnow film catalogue. The stock images are hotlinked and depend on third-party availability; applicable releases and rights should be reviewed for their intended commercial use.
- Browser checks on the revised page at 1440px and 390px confirmed that the hero and all four service images loaded, service selection and the general enquiry link worked, unauthenticated admin requests returned 401, and invalid enquiries returned 400. Full-page screenshots were captured; a successful submission and authorized admin retrieval against an isolated real database remain unverified.
- Refined the project builder with five plain-language starting choices, an idea field, an optional recommendation request, expandable advanced requirements and a direct contact link. The "not sure yet" choice is accepted by server validation and stored with the enquiry.
- Headless browser checks on the revised desktop and mobile layouts verified the five choices, help selection, live summary, contact step, direct contact link, studio-specific advanced fields and absence of horizontal overflow. The existing floating back-to-top button can overlap part of the mobile viewport and needs usability review. These checks do not replace testing with real visitors.
- Added a Services navigator with original interface illustrations, a selectable production timeline, a live project brief builder and a dedicated founder-only project-brief dashboard. Existing catalogue posters are used only for the production portfolio; no additional stock photography was added.
- `npm run build` passed. `npm test` passed 17 tests, including service validation and persistence/retrieval in an in-memory PostgreSQL emulator. Focused lint passed. Browser checks at desktop, tablet and mobile sizes verified layout width, service switching, conditional fields, live brief updates, empty-brief validation, contact-stage navigation and manual timeline selection. Unauthenticated admin access returned 401 and invalid API submission returned 400.
- Still required: a valid end-to-end submission and founder retrieval using an isolated real PostgreSQL database, production migration verification, and review of the studio's service/portfolio claims. The browser checks did not submit data to the configured database because its isolation is unconfirmed.

### 2026-11-24 — Academy interface continuation

- Reworked the Academy hero, discipline selector and guided application. The selected discipline is shared with the existing application payload. The API now returns an error when database persistence fails instead of reporting a successful submission.
- The Academy admin API reads `academy_applications`, but actual persistence and admin visibility have not been tested against an isolated database. The existing duration, intake, sponsorship and on-set/screen-credit claims require studio confirmation. Production-specific behind-the-scenes and discipline imagery still need verification; the interface currently uses existing community photography and film posters.
- Desktop and mobile-sized headless browser screenshots were captured for the hero; interaction, reduced motion and full application submission remain to be checked in a browser. The supplied Sony turntable GIF was found and converted to MP4 for the homepage showcase.

### 2026-11-24 — VOD credit implementation in progress

- Added separate account-based credit grants, 30-day pass grants, playback-session history, resume positions and a private-Blob media proxy. Legacy records and transaction amounts are retained. Legacy film access is recognized for the owning account; legacy passes are interpreted as valid for 30 days from their original paid timestamp. Device-key migration still needs review.
- Added a development-only payment simulator restricted to an explicitly configured loopback test database. See `docs/VOD-CREDITS-IMPLEMENTATION.md` for setup and session rules. Real sales remain disabled pending provider integration.
- `npm test` passes 15 tests, including three VOD tests using an in-memory PostgreSQL emulator: simulated success/failure, two credits, idempotent grant, resume position, repeat viewing, pass precedence/expiry and legacy film access. This does not verify real PostgreSQL locks or actual browser/media playback.
- `npm run build` passed during this implementation; focused ESLint reported image warnings and no errors. Still required: real isolated PostgreSQL concurrency/migration tests, private Blob delivery and actual full-film playback, desktop/mobile checks, provider verification and reconciliation. Progressive media and client playback events do not provide DRM-grade enforcement.

- [ ] Test the deployed Academy application flow end to end, including persistence and email delivery.
- [ ] Verify customer registration, login and account recovery requirements in the deployed environment. The film-payment code still uses a device buyer key.
- [ ] Verify deployed contact and Academy email delivery and whether the required Gmail configuration is present. Do not put secret values in this file.
- [ ] Verify deployed newsletter storage and connect an approved email delivery provider if the studio wants to send dispatches.
- [ ] Review all Sesotho translations and missing coverage with a fluent reviewer.

## Partially implemented / external dependencies

- [ ] **M-PESA:** complete Vodacom Lesotho's online checkout onboarding, obtain the approved API specifications and credentials, implement the provider TODOs in `src/lib/payments/mpesa.js`, and verify sandbox payment, status, callback and reconciliation before seeking go-live approval. Existing simulated payment behavior is not proof of real payment processing.
- [x] **EcoCash (manual, verified):** films, Cultural Pass, hire and donations accept an EcoCash reference for merchant `129091`; staff verify it in Admin → Payments to Verify and the entitlement unlocks. See the 2026-11-29 and 2026-11-30 entries.
- [ ] **EcoCash (automatic):** provider onboarding and API integration remain pending; the manual flow is the current fallback.
- [ ] **Events:** current event actions lead to the contact form; no event-specific reservations, capacity tracking, ticket payment or booking confirmations were found. Decide on a booking backend and confirm actual event data before offering live availability.
- [ ] **Films:** the static catalogue has `movie: null` entries. Confirm whether full films exist in an approved external source and verify the entitlement and streaming flow before claiming paid playback works.
- [x] **Donations (manual EcoCash, verified):** the Support panel accepts an EcoCash reference and stores it as `awaiting_confirmation` for staff verification. Card and automatic M-Pesa donations remain unavailable.

## Verification and maintenance

- [ ] Run the full lint suite and resolve any current errors; older notes about four specific hook errors may be outdated.
- [ ] Confirm whether event dates, venues, prices and listed capacities are current with the studio. Past entries are retained in the archive; no availability is tracked online.
- [ ] Confirm deployed email, payment and full-film status with the appropriate service owners; local code and a successful build do not verify production.
