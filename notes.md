# Voicebox — Project Notes

Step-by-step log of every task, architecture decision, and code module written for **Voicebox · AI Marketing Director for SMEs**.

## 1. Origin & Evolution
- Inspected the Figma Make prototype (`https://yam-move-47048255.figma.site/`) — a café-only clickable demo for Corner Cup Café built with React + Vite + Tailwind CSS v4.
- Extracted the exact design tokens:
  - Canvas `#faf5ee`, Ink `#1f1a17`, Muted `#73685e`, Line `#e8e0d6`, Warm Line `#cdbba8`
  - Accent `#d9622b` / `#ac431a`, Soft Orange `#fceddf`, Sage `#748367` / `#46603d` / `#f0f4ea`
  - Typography: **Newsreader** (display headings) + **DM Sans** (UI/body)
- Expanded the product scope from café caption demo to a full **AI Marketing Director for SMEs**:
  1. **Onboarding = Brand Brain**: Learns the SME first (vertical, offerings, target customer, sample captions, PDF guidelines, website, locations, monthly priorities).
  2. **Voice & Visual Identity Studio**: Preserves Voicebox's tone/emoji/local-flavour sliders, phrase feedback (`Not me` / `More like this`), and guardrails — and adds a 6-style SME Visual Identity Profile.
  3. **Flexible Monthly Calendar**: Generates a full month of paired captions + picture/content styles, with 3 per-day modes:
     - `ai_suggested` (default monthly suggestion)
     - `owner_idea` (owner edits what they want to post on a specific day → regenerates BOTH caption and picture style for that day only)
     - `existing_media` (owner uploads an already-taken photo/content for a day → locks the visual and adapts ONLY the caption to match that content in the business's voice)

## 2. Project Scaffolding
- Created `/home/ubuntu/repos/voicebox` with React 19, Vite 6, Tailwind CSS v4 (`@tailwindcss/vite`), and `lucide-react`.
- Added `supabase/schema.sql` implementing the 7-table free-tier Postgres schema (`businesses`, `brand_sources`, `voice_profiles`, `visual_profiles`, `locations`, `content_calendars`, `calendar_posts`) with Row-Level Security.
- Added `.env.example` for optional free-tier Gemini 2.5 Flash / Groq keys and Supabase credentials.

## 3. Core Data & Brand Brain Engine
- `src/data/presets.js`: Added 6 SME verticals, 4 one-click SME demo presets (`Corner Cup Café`, `Glow Studio`, `Khayyr Modest Studio`, `Kaduna Solar Works`), 6 SME visual styles (`Warm editorial`, `Clean product studio`, `Behind-the-scenes raw`, `Customer & human moment`, `Before & after / proof`, `Bold promo / info card`), shooting constraints, content pillars, and default guardrails.
- `src/lib/brandBrain.js`: Implemented local PDF text extraction (`extractPdfTextLocally`), `buildBrandLearnings`, `generateCaptionParts` (respecting energy, length, emojis, local flavour, never-says, and 3 per-day modes), `generateVisualBrief`, `generateMonthlyCalendar`, `generateSingleDaySmart` (calls `/api/generate` when deployed with free-tier AI keys and falls back seamlessly to the local Brand Brain engine), and CSV / `.ics` calendar exporters.
- `api/generate.js`: Built free-tier Vercel/Cloudflare serverless AI proxy supporting Google Gemini 2.5 Flash and Groq Llama 3.3 70B with strict JSON output.

## 4. UI Modules (Figma Make Design System Preserved)
- `src/components/Header.jsx`: Voicebox logo mark, 3-step progress nav (`1 Teach` · `2 Tune` · `3 Monthly plan`), and tagline pill.
- `src/components/StepTeach.jsx`: Step 1 SME Brand Brain Onboarding — 1-click SME presets, structured business intake (name, vertical, offerings, target customers, CTA, monthly priorities), 3 brand source cards (PDF drag-and-drop, Instagram + sample real captions, website + tagline), editable `What we learned` pills (`RULES`, `NEVER SAYS`, `STYLE`, `FACTS`), and multi-location flavour manager.
- `src/components/StepTune.jsx`: Step 2 Voice & Visual Identity Studio — location switcher, sticky Instagram preview pairing suggested picture style with interactive tap-a-phrase caption (`Not me` / `More like this`), tone controls, 6-style visual selector, shooting constraints, and guardrails.
- `src/components/StepMonthlyPlan.jsx`: Step 3 Flexible Monthly Calendar & Per-Day Studio — month switcher, cadence control (`3×/wk`, `4×/wk`, `5×/wk`), CSV + `.ics` export, interactive monthly post grid, and Per-Day Studio with 3 modes (`AI suggest`, `My idea` updating caption + picture style for that day only, `My content` uploading an image and locking the visual to adapt caption only), plus Voicebox's Before/After AI comparison card.
- `src/App.jsx` & `src/main.jsx`: Full state orchestration with `localStorage` persistence, phrase feedback modal, brand learning edit modal, and toast notifications.

## 5. Immersive Live 3D UI Upgrade
- Installed `three` for real-time 60fps WebGL 3D rendering.
- `src/components/VoiceboxStage3D.jsx`: Built an interactive Three.js WebGL 3D Brand Brain stage with a glossy terracotta icosahedron crystal core, geodesic wireframe shell, 3 orbiting metallic rings, 6 animated 3D Voicebox soundwave pillars, 180 floating golden particles, cursor-reactive 3D camera parallax, and live HUD telemetry chips that react to tone energy (`Playful` / `Balanced` / `Calm`), active step, locations, picture styles, and monthly post count.
- `src/components/TiltCard.jsx`: Built a pointer-reactive CSS 3D spatial tilt card with dynamic radial specular glare.
- `src/components/PhoneMockup3D.jsx`: Replaced the flat Step 2 preview with a sculpted 3D metallic iPhone device mockup (Dynamic Island, 3D tilt, live paired picture-style stage, and interactive tap-a-phrase caption).
- `src/index.css`: Added warm volumetric radial backdrop mesh, `.card-3d` multi-layer depth shadows, `.btn-3d` tactile bevelled 3D buttons, and frosted glass sticky header.
