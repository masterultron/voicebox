# Voicebox — Project Notes & Living Changelog

Living log of everything done on **Voicebox · AI Marketing Director for SMEs** — tracking **what changed**, **what update was made to what**, **when**, and **why**. Every future change must append an entry to the Changelog below.

---

## Architecture & Design Tokens Snapshot

- **Stack**: React 19, Vite 6, Tailwind CSS v4 (`@tailwindcss/vite`), `lucide-react`, `three` (WebGL 3D), Vercel/Cloudflare serverless API (`api/generate.js`), Supabase Postgres + Auth + Storage schema (`supabase/schema.sql`).
- **Design System (extracted from Figma Make prototype)**:
  - Canvas `#faf5ee`, Ink `#1f1a17`, Muted `#73685e`, Line `#e8e0d6`, Warm Line `#cdbba8`
  - Accent `#d9622b` / `#ac431a`, Soft Orange `#fceddf`, Sage `#748367` / `#46603d` / `#f0f4ea`
  - Typography: **Newsreader** (display headings) + **DM Sans** (UI/body)
- **Core Product Loop**:
  1. **Step 1 — Teach (Brand Brain Onboarding)**: Learns the SME first (vertical, offerings, target customers, sample captions, PDF guidelines, website, locations, monthly priorities).
  2. **Step 2 — Tune (Voice & Visual Identity Studio)**: Tunes energy, length, emojis, local flavour, phrase feedback (`Not me` / `More like this`), guardrails, and a 6-style SME Visual Identity Profile.
  3. **Step 3 — Monthly Plan (Flexible Calendar & Per-Day Studio)**: Generates a full month of paired captions + picture/content styles with 3 independent per-day modes:
     - `ai_suggested` (default monthly suggestion)
     - `owner_idea` (custom idea for one day → regenerates BOTH caption and picture style for that day only)
     - `existing_media` (uploaded photo/content → locks the visual and adapts ONLY the caption in the business's voice)

---

## Changelog (What Changed · To What · When · Why)

### 2026-12-27 · Discovery, Product Spec & Architecture
- **What**: Inspected the Figma Make prototype (`https://yam-move-47048255.figma.site/`), extracted its exact design tokens, and authored the SME Marketing Director product spec, 7-table data model, and $0/month free-tier architecture.
- **Why**: To graduate Voicebox from a café-only clickable prototype into a real marketing executive for any SME (and lean/university marketing teams) where onboarding builds a Brand Brain, captions avoid generic AI clichés, and every post pairs its caption with a realistic picture/content style while staying flexible day-by-day.

### 2026-12-28 20:30 (+04) · Commit `8150cea` — Initial Voicebox SME MVP & PR #1
- **What changed & to what**:
  - `package.json`, `vite.config.js`, `index.html`, `src/main.jsx`, `src/index.css`, `.gitignore`, `.env.example`: Scaffolded the React 19 + Vite 6 + Tailwind CSS v4 project with preserved Figma Make tokens and env placeholders (`GEMINI_API_KEY`, `GROQ_API_KEY`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`).
  - `supabase/schema.sql`: Created the 7-table Postgres schema (`businesses`, `brand_sources`, `voice_profiles`, `visual_profiles`, `locations`, `content_calendars`, `calendar_posts`) with Row-Level Security policies.
  - `src/data/presets.js`: Added 6 SME verticals, 4 one-click SME demo presets (`Corner Cup Café`, `Glow Studio`, `Khayyr Modest Studio`, `Kaduna Solar Works`), 6 SME visual styles, shooting constraints, content pillars, and default guardrails.
  - `src/lib/brandBrain.js`: Built client-side PDF text extraction (`extractPdfTextLocally`), `buildBrandLearnings`, `generateCaptionParts`, `generateVisualBrief`, `generateMonthlyCalendar`, `generateSingleDaySmart` (calls `/api/generate` with seamless local Brand Brain fallback), and CSV / `.ics` calendar exporters.
  - `api/generate.js`: Built free-tier serverless AI proxy supporting Google Gemini 2.5 Flash and Groq Llama 3.3 70B with strict JSON output and anti-cliché rules so API keys never leak to the browser.
  - `src/components/Header.jsx`, `StepTeach.jsx`, `StepTune.jsx`, `StepMonthlyPlan.jsx`, `src/App.jsx`: Built the full 3-step SME flow with `localStorage` persistence, phrase feedback modal, editable Brand Brain pills, multi-location flavour, and Per-Day Studio (`AI suggest`, `My idea`, `My content`).
  - `notes.md`: Created initial project notes file.
- **Why**: Deliver a complete, testable end-to-end SME MVP outside Figma Make on GitHub (`masterultron/voicebox`, PR #1) that works immediately without requiring paid services or API keys up front.

### 2026-12-30 09:15 (+04) · Commit `ba8f1cd` — Live Three.js WebGL 3D Brand Brain Stage & Tactile 3D UI
- **What changed & to what**:
  - `package.json` & `package-lock.json`: Added `three` dependency for real-time 60fps WebGL 3D rendering.
  - `src/components/VoiceboxStage3D.jsx` (new): Built a live interactive Three.js WebGL 3D Brand Brain stage (glossy terracotta icosahedron core, geodesic wireframe shell, 3 orbiting metallic rings, 6 animated 3D soundwave pillars, 180 floating particles, cursor-reactive parallax, and floating telemetry HUD chips that react live to `Energy`, active step, locations, picture styles, and monthly post count).
  - `src/components/TiltCard.jsx` (new): Built a pointer-reactive CSS 3D tilt wrapper with dynamic radial specular glare.
  - `src/components/PhoneMockup3D.jsx` (new): Replaced the flat Step 2 preview with a sculpted 3D metallic iPhone mockup featuring Dynamic Island, 3D tilt, live paired picture-style stage, and interactive tap-a-phrase caption.
  - `src/index.css`: Added warm volumetric radial backdrop mesh, `.card-3d` multi-layer depth shadows, and `.btn-3d` tactile bevelled 3D buttons.
  - `src/components/Header.jsx`: Upgraded to frosted glass sticky header, 3D bevelled logo mark, and elevated pill stepper.
  - `src/App.jsx`, `src/components/StepTeach.jsx`, `src/components/StepTune.jsx`, `src/components/StepMonthlyPlan.jsx`: Mounted `VoiceboxStage3D` globally, wrapped Step 1 source cards in `TiltCard`, swapped Step 2 preview to `PhoneMockup3D`, and applied `.card-3d` / `.btn-3d` across all 3 steps.
  - `notes.md`: Appended Section 5 documenting the 3D upgrade.
- **Why**: The flat MVP UI felt too basic; upgrading to a live interactive 3D WebGL stage, sculpted 3D device preview, and tactile spatial cards creates an immersive "wow" experience while preserving Voicebox's warm editorial palette.

### 2026-12-30 10:20 (+04) · Structured Living Changelog in `notes.md`
- **What changed & to what**:
  - `notes.md`: Reorganized into a structured living changelog with timestamps, commit hashes, file-by-file changes, rationale ("why"), and a prioritized Next Steps roadmap.
- **Why**: User requested a single source of truth in `notes.md` recording everything done, what changed, what update was made to what, when, and why, to be updated continuously with every change going forward.

---

## Next Steps (Prioritized Roadmap)

1. **Connect Real Free-Tier AI (`GEMINI_API_KEY` or `GROQ_API_KEY`)**
   - Plug a free Google AI Studio (`Gemini 2.5 Flash`) or `Groq` key into the dev server and deployment env so `/api/generate` replaces the deterministic local fallback with live, context-rich, non-generic captions.
   - Upgrade `My content` mode with **Gemini Vision** so uploading an actual photo lets the AI see the image and write a caption tailored to what is in the shot.
2. **Add University / Campus Marketing Vertical & Demo Preset**
   - Add a `University / Campus Marketing` vertical and one-click preset in `src/data/presets.js` (campus events, society nights, deadlines, student tone) for university marketing teams.
3. **Wire Supabase Auth, Postgres & Storage (Free Tier)**
   - Run `supabase/schema.sql` on a free Supabase project, add `@supabase/supabase-js`, and replace `localStorage`-only persistence with real team workspaces, saved monthly calendars, and uploaded photo/PDF storage.
4. **Figma Integration Polish (Optional)**
   - Pull any custom frames, icons, or visual tokens directly from a specific Figma file via the connected Figma MCP integration if you want bespoke visual assets layered into the 3D UI.
5. **Performance & Code-Splitting Polish**
   - Replace deprecated `THREE.Clock` in `src/components/VoiceboxStage3D.jsx` with `THREE.Timer` (or `performance.now()`), and lazy-load `VoiceboxStage3D` so the initial JS bundle stays under 500 kB.
6. **Review, Merge PR #1 & Deploy Free-Tier Production URL**
   - Review and merge [PR #1](https://github.com/masterultron/voicebox/pull/1) into `main`, then connect `masterultron/voicebox` to **Vercel** (or Cloudflare Pages) with `GEMINI_API_KEY` + Supabase env vars so founders and your uni marketing team can use a live public URL.
