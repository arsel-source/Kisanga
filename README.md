# Studio Protocol

Problem-first shooting guidance, courses and a Virtual Studio for solo photographers and videographers.
Brand rules: premium minimal white/gray, shooting only (no marketing/editing lessons), one creator, no crew, never shoot alone.

**Status: working prototype.** Rule-based guidance + live AI, one written course, Virtual Studio simulation.
No accounts, payments or server database yet (see [Roadmap](#roadmap)).

## Open it in Visual Studio Code

1. Install [Node.js 18+](https://nodejs.org) and [VS Code](https://code.visualstudio.com).
2. VS Code: **File > Open Folder…** and choose this folder (or open `studio-protocol.code-workspace`).
3. Accept the **recommended extensions** prompt (Prettier, Live Server, Playwright, Netlify).
4. Terminal: `npm install`
5. Run the site: right-click `src/index.html` > **Open with Live Server** (port 5500), or `npm run dev`.
6. Terminal > Run Task… offers: *Serve site*, *Build single file*, *Run smoke tests*, *Format code*.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Serve `src/` locally (no build step needed) |
| `npm run format` | Prettier-format all code (run once after opening: the code was auto-formatted and has some long lines) |
| `npm test` | Playwright smoke test of the main flows against `src/` (`npx playwright install chromium` first) |
| `npm run build` | Bundle `src/` into one file: `dist/studio-protocol-single.html` |
| `npm run test:single` | Build, then run the same tests against the single file |

## Project layout

```
src/
  index.html            page shell + <script> tags in dependency order
  css/styles.css        all styles (CSS variables for light/dark; layout modes)
  assets/img/           home-page montage photos (see "Content and licenses")
  js/
    data/               plain data: courses, guidance rules, studio presets, plans, lab scenarios
    core/               util ($, esc), storage (ld/sv), state (F, PG, ...)
    services/           ai.js (AI client), host.js (Claude/Netlify detection), sync.js (cloud sync)
    lib/                guidance engine, lighting diagram, shared HTML snippets
    views/              one file per page: shoot, learn, course, path, plan, membership, studio, lab, ai-page
    app.js              router, layout modes, global event handling, start-up (loaded last)
netlify/functions/ask.mjs   server-side AI endpoint (holds the API key)
tools/build-single.mjs      bundles src/ into one HTML file
tests/smoke.mjs             end-to-end smoke test
```

## Architecture

- **Plain browser JavaScript, no framework, no build step.** Files are classic `<script>`s that share globals,
  loaded in the order listed in `index.html`. Each file starts with a header comment saying what it owns.
- **Views are functions that return HTML strings** (`shootView()`, `learn()`, `studio()` ...). `route()` in `app.js`
  picks one by `location.hash` and writes it into `#app`.
- **One delegated click handler** (in `app.js`) handles buttons via `data-*` attributes; feature files expose
  `studioClick`, `pathClick` etc. that it calls first.
- **State:** `F` (current Shoot flow), `PG` (equipment profile), `S3` (Virtual Studio scene). Persisted data goes
  through `ld(key, default)` / `sv(key, value)`.

### Saved data (localStorage, prefix `sp3_`)

| Key | Contents |
|---|---|
| `gear` | `{ g: [equipment chips], t: "notes" }` |
| `projects` | `[{ n, s, d, t, it: [{ x, d }] }]` projects with checklist items |
| `prog` | lesson progress `{ "<course>-<lesson>": true }` |
| `member`, `trial` | previewed plan name, free-preview start time (**client-side only, not secure**) |
| `path`, `fbk` | learning path, photo-feedback history (small thumbnails) |
| `scene` | Virtual Studio scene |
| `fb`, `lab`, `mode`, `ts` | helpfulness votes, lab ratings, layout mode, last-change time |

### Courses (`data/courses.js`, `views/course.js`)

- `C` is the catalogue (15 entries, shown on Learn). `COURSES` holds the **written** content, keyed by the catalogue index.
  Written drafts today: **0** Restaurant menu photography, **1** Food and drink hero video, **4** Clean clothing product photography,
  **5** Automotive exterior photography. Entries without a `COURSES` record show as "Planned" (an outline only).
- Lesson fields: `t` title, `min` minutes, `body` HTML (`{{DIAG}}` inserts the lighting diagram), `practice` task,
  `studio: [kind, presetIndex]` (adds a "See this setup in Virtual Studio" button), `brief` (owner-only recording brief
  shown to the site owner so they can record the matching video).
- To add a course: add its text to `COURSES[<index>]`; the Learn list, course page, progress and learning path pick it up.
  To map a subject to a course in the learning path, edit `COURSE_FOR` in `views/path.js`.
- Access: lesson 1 is free; later lessons need the free preview or a plan. This is a client-side flag (see limitations).
- Video: each lesson shows a "Video lesson coming soon" slot. Add a `video` URL field and render it in `lessonHTML()` when you have footage.

### AI

- `AI(messages, { images, onText })` returns `{ text }`. `messages` = `[{ role, content }]`.
- **Claude-hosted page:** `services/host.js` gets `AI` from `claude.use("sample")`.
- **Anywhere else:** `services/ai.js` `mkAI()` posts to `/.netlify/functions/ask`; `host.js` first probes it (GET) and
  only enables the AI panel if the function reports it is configured. Otherwise the page falls back to rule-based tips.
- `netlify/functions/ask.mjs` holds the **system prompt**, caps message length, image size and answer length, and
  rate-limits per visitor (in memory only, so treat the Anthropic spend limit as the real safety net).
- Rule-based guidance (`lib/guidance.js` + `data/guidance.js`) is the offline fallback and powers the Test lab.

### Virtual Studio (`views/studio.js`)

Top-down SVG stage (drag items) + a per-pixel lighting preview drawn on a canvas. `S3.kind` is Portrait, Food, Car
or Product; `KD` (in `data/studio-data.js`) sets scale, defaults and eye height. `objPix()` returns the surface
(normal, color, gloss) at a point; `render()` lights it (wrap diffuse + simple specular + exposure curve).
It is **illustrative, not physically measured**. Real reference photos can be dropped in as
`src/photos/<kind>-<preset>.jpg` (for example `food-side-light.jpg`); see `exUpdate()`.

## Deploy

**Netlify (recommended):** connect the repo; settings come from `netlify.toml` (`publish = "src"`).
Set environment variables for live AI:

| Variable | Purpose |
|---|---|
| `ANTHROPIC_API_KEY` | required for AI answers; never commit it or put it in client code |
| `ANTHROPIC_MODEL` | optional, default `claude-sonnet-5-5` |
| `HOURLY_LIMIT` | optional, questions per visitor per hour (default 20) |
| `ALLOWED_ORIGIN` | optional, e.g. `https://yourdomain.com` |

**Claude artifact / single file:** `npm run build`, then publish `dist/studio-protocol-single.html`.
On that host AI, cloud sync and the owner-only tools come from the Claude runtime.

## Known limitations and technical debt

- **No real security yet:** membership, free preview and plan unlocks are client-side flags. Accounts, payments and
  server-side access control are needed before charging anyone.
- **Legacy code:** steps 1 and 2 of `shootView()` (an old wizard), `route_adv()` and the `adv`/`data-fu` click branches are
  unreachable. Delete them when convenient.
- **HTML in JS strings:** views build HTML with string concatenation. Move to templates or a small framework (for example
  Preact) when the UI grows; add `esc()` to every user-supplied value.
- **Globals:** classic scripts share one namespace. Migrate to ES modules (and then TypeScript) incrementally.
- **Formatting:** run `npm run format`; some generated lines are long.
- **Tests:** one smoke test only. Add unit tests for `lib/guidance.js` and the Studio math (`render`, `camInfo`).
- **Accessibility:** needs an audit (focus order, contrast, screen reader labels on the stage).
- **Studio:** 2D stage and simple shaded stand-ins; no real 3D models or cast shadows.

## Roadmap

1. AI live on Netlify with usage limits (function is ready; add the key).
2. Accounts + database (suggested: Supabase), storing members, projects, progress and photo feedback.
3. Payments (suggested: Stripe) and server-side checks for course video, Studio and AI limits.
4. Record the flagship courses; photograph the real reference examples for Studio.
5. Admin tools for lessons and members; installable PWA.

## Content and licenses

- The six montage photos in `src/assets/img/` came from an earlier mockup (credited there to a stock site).
  **Confirm you have the right to use them** or replace them with your own.
- *set.a.light 3D* is a separate desktop product by elixxier Software GmbH. The site only links to it; there is no
  partnership or bundled license.
- Course text and lesson content are drafts that need expert review before launch.

## Back end (accounts, payments, protected lessons)

Off by default. The site stays a working demo until `/.netlify/functions/config` reports `configured: true`; then it switches to real accounts automatically.

**Pieces**
- Supabase: Auth (email + password), Postgres with Row Level Security (`supabase/schema.sql`), protected lesson text (`lessons`), saved data (`user_state`), daily AI counter (`ai_usage`).
- Stripe: Checkout (`checkout`), billing portal (`billing-portal`) and a webhook (`stripe-webhook`) that keeps `profiles.plan/status` in sync.
- Netlify functions in `netlify/functions`, shared code in `netlify/lib`. `ask` requires sign-in and enforces a per-plan daily quota.
- Browser: `src/js/services/backend.js` and `src/js/views/account.js`.

**Setup checklist**
1. Supabase: create a project, run `supabase/schema.sql`, then `supabase/seed-lessons.sql` (regenerate with `npm run export:lessons`). Turn on email sign-in.
2. Stripe: create three products with a monthly and a yearly price each. Add a webhook to `https://YOUR-SITE/.netlify/functions/stripe-webhook` for `checkout.session.completed` and `customer.subscription.created/updated/deleted`. Enable the customer portal.
3. Netlify: deploy from Git (or the Netlify CLI), because drag-and-drop does not include functions. Set the environment variables below.
4. Set `PROTECT_CONTENT=true` so lessons 2+ are removed from the public files.

| Variable | Notes |
|---|---|
| `ANTHROPIC_API_KEY` | Your own key. Server only. |
| `SUPABASE_URL`, `SUPABASE_ANON_KEY` | Public values. |
| `SUPABASE_SERVICE_ROLE_KEY` | Secret. Server only. |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | Secret. Server only. |
| `STRIPE_PRICE_{ESSENTIAL,PROFESSIONAL,STUDIO}_{MONTH,YEAR}` | Six Stripe price ids. |
| `SITE_URL` | e.g. `https://yoursite.com` (checkout return links). |
| `PROTECT_CONTENT` | `true` in production. |
| `ALLOWED_ORIGIN`, `AI_DAILY_FREE/ESSENTIAL/PROFESSIONAL/STUDIO` | Optional. Defaults 5 / 30 / 100 / 300 units a day; a photo review costs 3. |

**Security model.** The browser only holds the public Supabase URL and anon key. Plan and status are written only by the webhook (service role); users can read, never change, them. Lesson text and AI use are checked in the database, not in the page. Never put a secret in `src/`.

**Tests.** `npm run test:all` runs the demo flow, a mocked back-end flow and the function unit tests. These use fakes only: the code has not been run against real Supabase or Stripe accounts, so test with Stripe test mode first.
