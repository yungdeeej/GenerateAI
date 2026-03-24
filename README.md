# Claude Code Prompt — EduAd Studio v2
## AI-Powered Meta Ad Generation Platform for MCG, InFocus & College Admissions CA

---

## PROJECT OVERVIEW

Build a full-stack web application called **EduAd Studio** — a multi-brand Meta ad generation platform for a group of Canadian educational institutions. The app allows marketing users to select a college brand and program, upload past high-performing ads with real Meta performance data (CTR, CPL), and generate complete Meta-ready ad packages: copy variants, image briefs, and AI-generated images via FAL.ai.

All ads target **Canada-wide audiences**. No geographic targeting or location-specific language should appear in any generated copy or brand profiles — campaigns run nationally.

The platform serves three brand groups:
- **MCG Career College** (4 campuses but national audience)
- **InFocus Film School** (national audience)
- **College Admissions CA** — umbrella platform with two sub-colleges:
  - Cornerstone International College of Canada (CICCC)
  - AEC (Alberta Education Centre)

---

## TECH STACK

- **Runtime**: Node.js (Express backend)
- **Frontend**: React + Vite + Tailwind CSS
- **Database**: Replit PostgreSQL (built-in) — use the `@replit/database` package or the `pg` npm package connecting to `process.env.DATABASE_URL` which Replit auto-provides
- **Auth**: Custom JWT auth — `bcrypt` for password hashing, `jsonwebtoken` for tokens, stored in httpOnly cookies
- **Image Generation**: FAL.ai API — use `fal-ai/flux-pro` model via `@fal-ai/client` npm package
- **AI Copy Generation**: Anthropic Claude API (`claude-sonnet-4-5`) with web search tool enabled for research phase
- **File Storage**: Store generated images as base64 in DB for MVP, or write to Replit's `/tmp` directory and serve statically — keep it simple, no external storage
- **Deployment**: Replit (configure `.replit` and `replit.nix` accordingly)

---

## ENVIRONMENT VARIABLES

Set these in Replit Secrets:
```
ANTHROPIC_API_KEY=
FAL_KEY=
JWT_SECRET=                  # random 64-char string
DATABASE_URL=                # auto-provided by Replit PostgreSQL
ADMIN_INVITE_CODE=           # a simple code admins share with team members to register
```

---

## DATABASE SCHEMA

Use the `pg` npm package. On server startup, run a `initDB()` function that creates all tables if they don't exist.

```sql
-- Users table
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT CHECK (role IN ('admin', 'member')) DEFAULT 'member',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Uploaded reference ads (past performers)
CREATE TABLE IF NOT EXISTS ad_uploads (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  college_id TEXT NOT NULL,
  program TEXT NOT NULL,
  image_data TEXT,              -- base64 encoded image
  image_mime TEXT,              -- e.g. 'image/jpeg'
  headline TEXT,
  primary_text TEXT,
  cta TEXT,
  ctr NUMERIC,                  -- e.g. 2.4 (percent)
  cpl NUMERIC,                  -- cost per lead in CAD
  performance_tag TEXT CHECK (performance_tag IN ('high', 'medium', 'low')),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Generated ad packages
CREATE TABLE IF NOT EXISTS generated_ads (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  college_id TEXT NOT NULL,
  program TEXT NOT NULL,
  funnel_stage TEXT NOT NULL,
  ad_format TEXT NOT NULL,
  additional_context TEXT,
  research_summary TEXT,
  variants JSONB NOT NULL,       -- array of 4 variant objects with copy + image data
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Performance insights cache (aggregated per college+program)
CREATE TABLE IF NOT EXISTS performance_insights (
  id SERIAL PRIMARY KEY,
  college_id TEXT NOT NULL,
  program TEXT NOT NULL,
  avg_ctr NUMERIC,
  avg_cpl NUMERIC,
  best_angle TEXT,
  top_hooks TEXT[],              -- array of best performing headline hooks
  upload_count INTEGER DEFAULT 0,
  last_updated TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(college_id, program)
);
```

---

## BRAND CONFIGURATION

Create `/server/config/brands.js`:

```js
export const BRANDS = {
  mcg: {
    label: "MCG Career College",
    group: "MCG",
    tone: "Professional, outcome-driven, results-focused",
    audience: "Adults 25–45 across Canada looking to change careers or gain an in-demand credential quickly. Often have some work history but no formal credential in their target field. Motivated by job security, income growth, and a faster path than a 4-year degree.",
    voice: "Direct and credible. Lead with employment outcomes, salary ranges, and speed-to-employment. Use social proof from graduates. Avoid overly academic or corporate language. Numbers and stats are your best friend — be specific.",
    colorPalette: "Navy blue, gold/amber, white",
    adStyle: "Clean, professional. Stat-forward headlines. Real graduate outcomes. Benefit-driven body copy.",
    metaPolicy: "Do not guarantee specific income. Do not use before/after framing. Avoid superlatives like 'best' without substantiation.",
    programs: [
      "Health Care Aide (HCA)",
      "Medical Office Assistant",
      "Pharmacy Technician",
      "IT Support Technician",
      "Business Administration",
      "Accounting Technician",
      "Early Childhood Education",
      "Legal Administrative Assistant",
    ],
  },

  infocus: {
    label: "InFocus Film School",
    group: "InFocus",
    tone: "Creative, cinematic, aspirational, bold — never corporate",
    audience: "Aspiring filmmakers, storytellers, and digital creators aged 18–30 across Canada. Artistic, intrinsically motivated, looking for a real launchpad into the film and content industry. They want craft, community, and industry connection — not just a diploma.",
    voice: "Speak like a creative director, not a recruiter. Inspire first, inform second. Use cinematic language. Reference the craft, the industry, storytelling as a career. Avoid any corporate or institutional tone entirely. Short punchy sentences. Emotional resonance over feature lists.",
    colorPalette: "Dark cinematic — deep blacks, charcoals, warm amber/gold accents",
    adStyle: "Cinematic stills, moody lighting, behind-the-scenes feel. Strong visual storytelling. Vertical formats preferred for Reels/Stories. UGC-style or documentary-feel imagery. Avoid stock photo look entirely.",
    metaPolicy: "Do not guarantee employment outcomes. Avoid income claims. Creative/aspirational language is fine.",
    programs: [
      "Film Production",
      "Digital Media & Content Creation",
      "Screenwriting",
      "Cinematography",
      "Post-Production & Editing",
    ],
  },

  cornerstone: {
    label: "Cornerstone International College (CICCC)",
    group: "College Admissions CA",
    tone: "Modern, opportunity-forward, ambitious",
    audience: "Domestic Canadian students exploring private college pathways. Interested in business, technology, or hospitality. Want strong career outcomes and industry connections without a 4-year university timeline. Savvy, goal-oriented.",
    voice: "Clear, energetic, outcome-focused. Emphasize career outcomes, co-op placements, and industry connections. Professional but human. Avoid institutional jargon.",
    colorPalette: "Vibrant, modern — CICCC brand colors",
    adStyle: "Urban, modern. Campus energy + career destination imagery. Outcome-driven stats. Mix of aspirational and practical.",
    metaPolicy: "Do not guarantee employment. Avoid income claims. Co-op and industry connection language is permissible.",
    programs: [
      "Business Administration",
      "Digital Marketing",
      "Hospitality & Tourism Management",
      "IT & Cybersecurity",
      "Project Management",
      "Co-op Programs",
    ],
  },

  aec: {
    label: "AEC — Alberta Education Centre",
    group: "College Admissions CA",
    tone: "Accessible, practical, no-nonsense",
    audience: "Domestic Canadian students and career changers who want a fast, affordable path to employment. Budget-conscious. Pragmatic. Want clear ROI on their education investment without a long timeline.",
    voice: "Down-to-earth and practical. No fluff. Lead with affordability, speed, and real job demand. Speak to the pragmatic student who wants to get to work, not spend years in school.",
    colorPalette: "AEC brand colors — clean, professional",
    adStyle: "Clean, clear, benefit-forward. Less lifestyle, more outcomes. Straightforward and honest.",
    metaPolicy: "Do not guarantee income. Avoid before/after claims. Affordability and speed framing is fine.",
    programs: [
      "Business Administration",
      "Accounting",
      "Office Administration",
      "Healthcare Support",
    ],
  },
};

export const FUNNEL_STAGES = [
  {
    value: "awareness",
    label: "Awareness",
    description: "Cold audience — brand introduction, no prior exposure",
  },
  {
    value: "consideration",
    label: "Consideration",
    description: "Warm audience — has engaged with content or visited site",
  },
  {
    value: "lead_gen",
    label: "Lead Generation",
    description: "Direct response — drive form fills and inquiries",
  },
  {
    value: "retargeting",
    label: "Retargeting",
    description: "Website visitors or ad engagers — push to convert",
  },
];

export const AD_FORMATS = [
  { value: "single_image", label: "Single Image Ad", description: "Generates 1:1 + 1.91:1 versions" },
  { value: "carousel", label: "Carousel Ad", description: "3-card carousel with individual copy per card" },
  { value: "story_reel", label: "Story / Reel", description: "9:16 vertical format for Stories and Reels" },
  { value: "video_script", label: "Video Ad Script", description: "15–30 second video script concept with visual direction" },
];

// Meta character limits for real-time validation
export const META_LIMITS = {
  headline: 40,
  primaryText: 125,    // recommended, not hard limit
  description: 30,
  linkTitle: 25,
};
```

---

## APPLICATION STRUCTURE

```
/
├── server/
│   ├── index.js                  # Express entry, initDB on startup
│   ├── db.js                     # pg pool setup + initDB() function
│   ├── middleware/
│   │   └── auth.js               # JWT verification middleware
│   ├── routes/
│   │   ├── auth.js               # register, login, logout, me
│   │   ├── uploads.js            # POST/GET/DELETE ad uploads
│   │   ├── generate.js           # POST /generate — main pipeline
│   │   ├── history.js            # GET generated ads history
│   │   └── insights.js           # GET performance insights per college/program
│   └── services/
│       ├── claude.js             # Anthropic API — research + copy generation
│       ├── fal.js                # FAL.ai image generation
│       └── insights.js           # Recalculate performance_insights after upload
├── src/
│   ├── main.jsx
│   ├── App.jsx
│   ├── config/
│   │   └── brands.js             # Same brand config, shared with server via import
│   ├── pages/
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── Dashboard.jsx         # Main generation interface
│   │   ├── AdLibrary.jsx         # Upload + browse past ads
│   │   └── History.jsx           # Past generated packages
│   └── components/
│       ├── NavBar.jsx
│       ├── BrandSelector.jsx
│       ├── ProgramSelector.jsx
│       ├── FunnelStageSelector.jsx
│       ├── AdFormatSelector.jsx
│       ├── ReferenceAdPicker.jsx  # Multi-select from uploaded library
│       ├── GenerationForm.jsx
│       ├── ProgressSteps.jsx      # Live generation progress indicator
│       ├── AdPackageCard.jsx      # Renders one complete variant
│       ├── CopyField.jsx          # Text field with char counter + copy button
│       ├── MetaComplianceChecker.jsx
│       ├── InsightsBanner.jsx     # "What's Working" panel per college/program
│       └── UploadAdModal.jsx
├── .env
├── .replit
└── replit.nix
```

---

## AUTH SYSTEM

### Registration (`POST /api/auth/register`)
- Requires: `email`, `password`, `fullName`, `inviteCode`
- `inviteCode` must match `ADMIN_INVITE_CODE` env var (first registered user becomes admin automatically if no users exist yet)
- Hash password with `bcrypt` (salt rounds: 12)
- Return JWT in httpOnly cookie (7-day expiry)

### Login (`POST /api/auth/login`)
- Verify email + password
- Return JWT in httpOnly cookie

### Auth Middleware
- All `/api/*` routes except `/api/auth/*` require valid JWT cookie
- Attach `req.user = { id, email, role }` to request

### Roles
- **admin**: Full access — upload/delete any ad, view all users' history, access user management
- **member**: Generate ads, upload own ads, view own history + shared library (read-only on others' uploads)

---

## CORE FEATURE: AD GENERATION PIPELINE

### `POST /api/generate`

**Request body:**
```json
{
  "collegeId": "infocus",
  "program": "Film Production",
  "funnelStage": "lead_gen",
  "adFormat": "single_image",
  "additionalContext": "Focus on the storytelling craft angle. Avoid anything that sounds like a school.",
  "referenceAdIds": [1, 3, 7]
}
```

Execute the following steps sequentially, with SSE (Server-Sent Events) streaming progress updates to the frontend after each step:

---

#### STEP 1 — Load Context
- Load brand config for `collegeId`
- Fetch referenced uploaded ads from DB (if any), ordered by CTR descending
- Fetch `performance_insights` row for this `college_id + program` (if exists)
- Emit SSE: `{ step: 1, status: 'complete', message: 'Brand profile loaded' }`

---

#### STEP 2 — Research Phase (Claude API with web_search tool)

Call Anthropic API with `web_search` tool enabled. The research phase runs ONE Claude call that uses web search to gather competitive intelligence.

**System prompt for research:**
```
You are a senior Meta advertising strategist specializing in Canadian education marketing.
Your job is to research what's currently working for Meta ads in this specific context BEFORE any copy is written.

Research the following using web search:
1. Search Meta Ad Library for active Canadian education ads in this program category: https://www.facebook.com/ads/library/?active_status=active&ad_type=all&country=CA&q=[program keyword]
2. Search for: "Meta ads [program type] education Canada 2025 best performing"
3. Look for: effective hooks, emotional angles, CTAs, and visual styles working for this category right now
4. Identify: what competitors are doing and any gaps/opportunities

Return a structured research summary with these sections:
- WHAT'S WORKING: 3–5 bullet points on proven angles and hooks for this program type
- COMPETITOR INTEL: What Canadian education advertisers are running right now
- OPPORTUNITY GAPS: Angles that appear underused or differentiated
- RECOMMENDED ANGLES: Top 4 distinct strategic angles to test (these will become the 4 ad variants)
- VISUAL DIRECTION: What imagery/style is performing well for this category

Be specific and actionable. This feeds directly into copy generation.
```

**User message:** `Research Meta ad landscape for: [brand.label] | Program: [program] | Funnel: [funnelStage] | Format: [adFormat]`

After research completes, extract the text response and emit:
`{ step: 2, status: 'complete', message: 'Market research complete', data: { researchSummary } }`

---

#### STEP 3 — Copy Generation (Claude API, no tools)

Single Claude call that generates all 4 variants as a JSON array.

**System prompt:**
```
You are a world-class Meta advertising copywriter specializing in Canadian education marketing.
You write ads that convert — not ads that sound like ads. You are blunt, strategic, and creative.

BRAND CONTEXT:
College: [brand.label]
Tone: [brand.tone]
Target Audience: [brand.audience]
Voice Guidelines: [brand.voice]
Meta Policy Constraints: [brand.metaPolicy]
Program: [program]
Funnel Stage: [funnelStage] — [funnelStage description]
Ad Format: [adFormat]

MARKET RESEARCH (use this to inform your angles):
[researchSummary]

REFERENCE ADS (past performers from this account — ranked by CTR):
[For each reference ad: "CTR: X% | CPL: $Y | Headline: '...' | Primary Text: '...' | Performance: high/medium/low"]
[If no reference ads: "No reference ads uploaded yet for this college/program."]

PERFORMANCE INSIGHTS (aggregate data from uploaded ads):
[If insights exist: "Avg CTR: X% | Avg CPL: $Y | Best performing angle: [best_angle] | Top hooks: [top_hooks]"]
[If no insights: "No historical performance data available yet."]

TASK:
Generate exactly 4 ad copy variants. Each must use a COMPLETELY DIFFERENT strategic angle — not 4 versions of the same idea.

STRICT RULES:
- Mobile-first: the first line of primaryText must stop the scroll immediately
- Lead with value and outcomes, never features
- Specificity beats generality — use numbers, timeframes, real outcomes where brand policy allows
- Match tone EXACTLY to voice guidelines — InFocus ads should never sound like MCG ads
- For lead_gen funnel: include urgency or scarcity where authentic and policy-compliant
- For awareness funnel: prioritize intrigue and emotional resonance over direct response
- For retargeting: acknowledge prior awareness, push toward decision
- Image prompts must describe photorealistic scenes — no AI-looking imagery, no cheesy stock photo clichés
- imagePrompt must be optimized for FLUX Pro image generation — highly detailed, cinematic direction
- Carousel format: generate 3 cards, each with its own headline and copy, unified by a theme
- Video script format: write a 15–30 second script with [VISUAL] and [VOICEOVER] direction markers

Return ONLY a valid JSON array of 4 objects. No preamble, no explanation, no markdown code fences. Raw JSON only.

Schema for each variant (single_image / story_reel):
{
  "angle": "Short name for this strategic angle",
  "headline": "Max 40 chars",
  "primaryText": "Main ad body. 2–4 sentences. Conversational. Mobile-first.",
  "description": "Max 30 chars",
  "cta": "One of: Learn More | Apply Now | Get Quote | Sign Up | Contact Us",
  "imageBrief": "Detailed visual direction for a designer. Subject, mood, lighting, composition, color palette, any text overlay.",
  "imagePrompt": "Optimized FLUX Pro prompt. Photorealistic. Cinematic. Detailed scene description with lighting, style, subject, mood.",
  "imageAspectRatios": ["1:1", "1.91:1"],
  "rationale": "1–2 sentences: why this angle was chosen for this audience and funnel stage."
}

For carousel format, add a "cards" array with 3 objects, each containing: { "headline", "primaryText", "imagePrompt" }
For video_script format, replace imagePrompt with "script": "Full 15–30 second script with [VISUAL] and [VOICEOVER] markers"
```

Parse the JSON response. Validate it has exactly 4 variants. Emit:
`{ step: 3, status: 'complete', message: 'Ad copy generated', data: { variants } }`

---

#### STEP 4 — Image Generation (FAL.ai)

For each variant, generate images using FAL.ai `fal-ai/flux-pro`.

Format → image size mapping:
- `single_image` → generate BOTH `1024x1024` (1:1) AND `1200x628` (1.91:1) per variant
- `story_reel` → `1080x1920` (9:16)
- `carousel` → `1024x1024` per card (3 cards = 3 images per variant)
- `video_script` → skip image generation, output script only

Run all image generations concurrently with `Promise.allSettled()`. For each variant, store the base64 image data or URL in the variant object.

Emit progress per image: `{ step: 4, status: 'progress', message: 'Generating image 2 of 4...' }`

After all complete: `{ step: 4, status: 'complete', message: 'Images generated' }`

If any image fails, mark that variant's image as `null` and include an error flag — do not fail the whole package.

---

#### STEP 5 — Save & Return

Save complete package to `generated_ads` table.

Emit: `{ step: 5, status: 'complete', message: 'Package ready', data: { generatedAdId } }`

Return full package:
```json
{
  "id": 42,
  "collegeId": "infocus",
  "program": "Film Production",
  "funnelStage": "lead_gen",
  "adFormat": "single_image",
  "researchSummary": "...",
  "variants": [
    {
      "angle": "The Craft Obsessive",
      "headline": "Film Is Your Language.",
      "primaryText": "You don't need permission to tell stories. You need the right tools and the right people around you. InFocus puts both in your hands.",
      "description": "Start Your Film Career",
      "cta": "Learn More",
      "imageBrief": "...",
      "imagePrompt": "...",
      "rationale": "...",
      "images": {
        "square": "data:image/jpeg;base64,...",
        "landscape": "data:image/jpeg;base64,...",
        "error": null
      }
    }
  ]
}
```

---

## PERFORMANCE INSIGHTS ENGINE

After every new ad upload, recalculate `performance_insights` for that `college_id + program` combination:

```js
// server/services/insights.js
async function recalculateInsights(collegeId, program) {
  // Fetch all uploads for this college+program
  const uploads = await db.query(
    `SELECT ctr, cpl, headline, performance_tag FROM ad_uploads 
     WHERE college_id = $1 AND program = $2 AND ctr IS NOT NULL`,
    [collegeId, program]
  );

  if (uploads.rows.length === 0) return;

  const avgCtr = average(uploads.rows.map(r => r.ctr));
  const avgCpl = average(uploads.rows.map(r => r.cpl).filter(Boolean));
  
  // Extract top hooks from high-performing ads
  const highPerformers = uploads.rows
    .filter(r => r.performance_tag === 'high' || r.ctr > avgCtr * 1.2)
    .map(r => r.headline)
    .filter(Boolean)
    .slice(0, 5);

  await db.query(`
    INSERT INTO performance_insights (college_id, program, avg_ctr, avg_cpl, top_hooks, upload_count, last_updated)
    VALUES ($1, $2, $3, $4, $5, $6, NOW())
    ON CONFLICT (college_id, program) DO UPDATE SET
      avg_ctr = $3, avg_cpl = $4, top_hooks = $5, upload_count = $6, last_updated = NOW()
  `, [collegeId, program, avgCtr, avgCpl, highPerformers, uploads.rows.length]);
}
```

---

## FRONTEND — UI/UX DESIGN

### Design System

Dark, editorial, creative-agency aesthetic. This is a professional tool — make it feel like something a top ad agency built for internal use.

**Tokens:**
```css
--bg: #08080D;
--surface: #0F0F1A;
--surface-raised: #161625;
--border: #1F1F35;
--accent: #6366F1;
--accent-hover: #4F46E5;
--accent-glow: rgba(99,102,241,0.15);
--text-primary: #F0F0F8;
--text-secondary: #8B8BA8;
--text-muted: #4A4A6A;
--success: #10B981;
--warning: #F59E0B;
--error: #EF4444;
--font-display: 'Sora', sans-serif;
--font-body: 'DM Sans', sans-serif;
```

Load from Google Fonts: `Sora` (weights 400, 600, 700) and `DM Sans` (weights 400, 500).

Apply subtle grain texture to `--bg` using a CSS noise overlay. Use `box-shadow` and `border` liberally to create depth. Cards should feel like they're floating.

---

### Pages

#### Login / Register Pages
- Centered card on dark gradient background (radial from indigo, very subtle)
- "EduAd Studio" logotype in Sora, tracked out
- Tagline: "AI-powered ad generation for Canadian education"
- Register page requires invite code field
- Clean, no clutter

#### Dashboard (Main Interface)

**Layout**: Two-column split. Left panel fixed width (420px), right panel fills remaining space. On mobile: stacked.

**Left Panel — Generation Form**

Section headers in small uppercase tracked text.

1. **College Selector** — dropdown grouped by brand group:
   - MCG Career College
   - InFocus Film School
   - College Admissions CA → Cornerstone / AEC
   Each option shows a colored dot indicator (MCG=navy, InFocus=amber, CA=indigo).

2. **Program Selector** — dynamic dropdown based on selected college. Searchable.

3. **Insights Banner** (shows only if performance data exists for selected college+program):
   - Small card: "📊 What's Working — Avg CTR: X% | Avg CPL: $Y | Top hooks: [list]"
   - Subtle indigo-tinted background

4. **Funnel Stage** — 4-option card selector (not a dropdown). Each card shows label + description. Selected state has indigo border + glow.

5. **Ad Format** — 4-option card selector. Shows format name + description.

6. **Reference Ads** — collapsible section. Shows grid of uploaded ads for this college (if any). User can select 1–5 to include as reference. Unselected = dimmed. Selected = highlighted border.

7. **Additional Context** — textarea. Placeholder: "Optional: specific angles to try, things to avoid, seasonal context, etc."

8. **Generate Button** — full width, large. Indigo background. Text: "Generate Ad Package →". Disabled + spinner during generation.

---

**Right Panel — Results**

Initially shows empty state: illustration + "Select a college and program, then generate your first ad package."

After generation starts, show **Progress Steps** component:
```
Step 1: Brand profile loaded ✓
Step 2: Researching market trends... ⟳
Step 3: Pending
Step 4: Pending
Step 5: Pending
```

After completion:

**Research Summary Card** (collapsible, collapsed by default)
- Header: "🔍 Market Research" + toggle
- Shows formatted research summary with sections

**4 Ad Variant Cards** — displayed as a tab row (Variant 1 / 2 / 3 / 4) with angle name as tab label.

Each variant card contains:
- **Angle badge** — pill with angle name, colored by funnel stage
- **Generated Image(s)** — displayed in toggle: "Square (1:1)" / "Landscape" for single_image. Full-width display. Loading skeleton while generating.
- **Copy Fields** (each with character counter + copy-to-clipboard button):
  - Headline — with red highlight if >40 chars
  - Primary Text — with yellow highlight if >125 chars
  - Description — with red highlight if >30 chars
  - CTA badge
- **Rationale** — small italic text below copy, muted color
- **Meta Compliance Check** — small indicator: ✅ Compliant / ⚠️ Review [specific issue]
- **Regenerate This Variant** button — opens a small inline form: "Direction for regeneration (optional)" + "Regenerate" button. Reruns just this variant's copy + image generation.

**Export Package** button — fixed at bottom of right panel. On click:
- Generates a downloadable ZIP containing:
  - `brief.txt` — research summary + all variant copy (formatted)
  - `images/variant-1-square.jpg`, `variant-1-landscape.jpg`, etc.
  - `meta-upload-ready/` — images pre-named per Meta upload conventions

---

#### Ad Library Page

Header: "Ad Library" + "Upload Ad" button (top right).

**Upload Modal** fields:
- College selector
- Program (dynamic dropdown)
- Image upload (drag & drop + file picker). Accept: PNG, JPG, WEBP. Max: 10MB.
- Headline
- Primary Text
- CTA
- CTR (%) — number input
- CPL ($CAD) — number input
- Performance Tag — radio: High / Medium / Low
- Notes — textarea
- Submit button

**Ad grid**: Masonry-style card layout. Each card:
- Image thumbnail (or placeholder if no image)
- College + Program badge
- Metrics row: CTR% badge (green if >2%, yellow if 1–2%, red if <1%) + CPL badge
- Performance tag indicator
- Headline (truncated)
- Hover: expand to show full copy + delete button (admin or own upload only)

Filter bar: College filter + Program filter + Performance filter. Search box.

---

#### History Page

Reverse-chronological list. Each row:
- Timestamp + College + Program + Format + Funnel Stage
- "X variants" badge
- Expand button → opens full package inline
- Re-generate button (uses same params, reruns pipeline)

---

## REAL-TIME PROGRESS VIA SERVER-SENT EVENTS (SSE)

Generation endpoint (`POST /api/generate`) immediately returns a `generationId`, then the client connects to `GET /api/generate/:generationId/stream` which emits SSE events.

```js
// Client subscribes to progress
const eventSource = new EventSource(`/api/generate/${generationId}/stream`);
eventSource.onmessage = (e) => {
  const { step, status, message, data } = JSON.parse(e.data);
  updateProgressUI(step, status, message);
  if (status === 'complete' && step === 5) {
    setResults(data);
    eventSource.close();
  }
};
```

Store in-progress generation state in a server-side Map (keyed by generationId) since this is a single-server Replit deployment.

---

## META COMPLIANCE CHECKER

Implement a `checkCompliance(variant, brandId)` function that runs client-side on every generated variant:

```js
function checkCompliance(variant, brand) {
  const issues = [];
  
  if (variant.headline.length > 40) 
    issues.push('Headline exceeds 40 characters');
  
  if (variant.description.length > 30) 
    issues.push('Description exceeds 30 characters');
  
  // Education-specific Meta policy checks
  const bannedPhrases = [
    /earn \$[\d,]+ /i,           // income guarantees
    /guaranteed (job|employment|salary)/i,
    /before.*after/i,            // before/after framing
    /\bbest (school|college|program)\b/i,  // unsupported superlatives
    /#1 (school|college|program)/i,
  ];
  
  const fullText = `${variant.headline} ${variant.primaryText} ${variant.description}`;
  bannedPhrases.forEach(pattern => {
    if (pattern.test(fullText)) {
      issues.push(`Potential policy issue: "${fullText.match(pattern)[0]}"`);
    }
  });
  
  return {
    compliant: issues.length === 0,
    issues
  };
}
```

Render on each variant card:
- ✅ **Compliant** (green) if no issues
- ⚠️ **Review Required** (amber) with expandable issue list if issues found

---

## `POST /api/generate/:id/variant/:variantIndex/regenerate`

Regenerates a single variant without re-running research or other variants.

**Request body:**
```json
{ "direction": "Make it more urgency-driven. Focus on enrollment deadlines." }
```

Re-runs Step 3 for just that variant index (inject the direction as an additional instruction), then re-runs Step 4 for just that variant's images. Returns updated variant object.

---

## ERROR HANDLING

- **FAL.ai timeout (>45s)**: Mark image as failed, set `imageError: true` on variant. Show "Image generation failed — retry" button per variant.
- **Claude API error**: Surface error message clearly. Show "Retry generation" button.
- **Invalid image upload**: Client-side validation — PNG/JPG/WEBP only, max 10MB. Show inline error.
- **Character limit violations**: Real-time highlighting as user views results — don't block display, just flag.
- **DB connection failure on startup**: Log clearly, prevent server from starting without DB.
- **JWT expiry**: Redirect to login with "Your session expired" message.

---

## REPLIT CONFIGURATION

`.replit`:
```toml
run = "npm run dev:all"

[nix]
channel = "stable-24_05"

[[ports]]
localPort = 5173
externalPort = 80

[[ports]]
localPort = 3001
externalPort = 3001
```

`package.json` (root):
```json
{
  "scripts": {
    "dev:all": "concurrently \"npm run server\" \"npm run client\"",
    "server": "node --watch server/index.js",
    "client": "vite",
    "build": "vite build"
  },
  "dependencies": {
    "@anthropic-ai/sdk": "latest",
    "@fal-ai/client": "latest",
    "bcrypt": "^5.1.1",
    "concurrently": "latest",
    "cookie-parser": "latest",
    "cors": "latest",
    "express": "^4.18.2",
    "jsonwebtoken": "^9.0.2",
    "pg": "^8.11.3",
    "uuid": "^9.0.0"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "latest",
    "autoprefixer": "latest",
    "postcss": "latest",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.20.0",
    "tailwindcss": "latest",
    "vite": "latest"
  }
}
```

Vite config — proxy `/api` to Express:
```js
// vite.config.js
export default {
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://localhost:3001'
    }
  }
}
```

---

## BUILD ORDER FOR CLAUDE CODE

Build in this exact sequence to avoid dead ends:

1. **DB setup** — `db.js` with `initDB()`, verify Replit PostgreSQL connection
2. **Auth system** — register/login/logout routes + JWT middleware + Login + Register pages
3. **Brand config** — `brands.js`, verify all 4 colleges render correctly in BrandSelector
4. **Ad Library** — upload modal + grid display (no AI needed, pure CRUD)
5. **Generation pipeline (mocked)** — stub Claude and FAL responses, get SSE streaming + UI working end-to-end
6. **Claude research phase** — wire in real Anthropic API with web_search
7. **Claude copy generation** — wire in real copy generation, validate JSON parsing
8. **FAL.ai image generation** — wire in real image gen, handle parallel generation
9. **Performance insights** — recalculate after uploads, surface in Insights Banner
10. **Variant regeneration** — single-variant re-gen endpoint + UI
11. **Export (ZIP download)** — assemble and serve ZIP
12. **Meta compliance checker** — client-side, runs on every variant display
13. **History page** — list + expand past generated packages
14. **Polish** — loading states, error states, empty states, mobile layout

---

## FINAL CHECKLIST

- [ ] All 4 college brands load with correct programs (no location-specific language anywhere)
- [ ] Register with invite code → JWT cookie set → protected routes accessible
- [ ] Ad upload with image + CTR/CPL saves and displays in library
- [ ] Performance insights recalculate after each upload
- [ ] Insights banner appears on Dashboard when data exists
- [ ] SSE progress steps update in real time during generation
- [ ] Research summary renders in collapsible card
- [ ] 4 copy variants generated with distinct angles
- [ ] Images generate in correct aspect ratios per format
- [ ] Failed images show retry option (don't break the package)
- [ ] Character counters and Meta compliance flags work on all fields
- [ ] Copy-to-clipboard works on all text fields
- [ ] Single variant regeneration works with direction input
- [ ] Export ZIP downloads with correct images + copy brief
- [ ] History page shows all past packages, expandable
- [ ] Admin can see all users' history; members see own only
- [ ] Mobile layout works (stacked panels)
- [ ] JWT expiry handled gracefully (redirect to login)

---

*EduAd Studio v2 | Stack: React + Vite + Express + Replit PostgreSQL + Anthropic Claude API + FAL.ai | Auth: JWT/bcrypt | Deployment: Replit*
