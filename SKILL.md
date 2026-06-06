---
name: threads-carousel
user_invocable: true
description: >
  Convert text posts into visual carousel images or presentations for Threads, Instagram, LinkedIn, TikTok, YouTube.
  12 slide types (incl. image/emoji/number), 6 format presets (incl. 1920×1080 wide), 8 background styles (incl. ruled paper), 3-axis style system (font × color × purpose), highlighted keywords with optional italic-box style.
  Generates PNG or single-file PDF via Next.js preview + browser export. RU/EN toolbar.
  Triggers: threads carousel, instagram carousel, linkedin carousel, tiktok carousel, карусель, slides, carousel images, presentation deck, presentation pdf.
---

# Threads Carousel Generator

Converts a text post into a set of visual carousel slides for Threads, Instagram, LinkedIn, TikTok, Stories, YouTube, or a standalone presentation deck. Composable design system with three independent style axes (font × color × purpose) and 12 slide types.

## Invocation

```
/threads-carousel <post text>
/threads-carousel path/to/post.md
```

## Format presets (choose target platform)

| Preset | Size | Platforms |
|---|---|---|
| `threads-4x5` *(default)* | 1080×1350 | Threads, Instagram feed (portrait) |
| `instagram-square` | 1080×1080 | Instagram, Facebook, LinkedIn feed |
| `linkedin-square` | 1080×1080 | LinkedIn document post (PDF) |
| `tiktok-9x16` | 1080×1920 | TikTok Photo Mode, Reels, Shorts |
| `story-9x16` | 1080×1920 | Instagram Stories, Threads Stories |
| `wide-16x9` | 1920×1080 | Presentations, YouTube, desktop decks |

## Slide types (12)

| Type | Purpose | Required fields |
|---|---|---|
| `hook` | Opening slide — the catchiest line | `text` |
| `body` | Title + paragraph | `title`, `text` |
| `body` (points) | Pros/cons list with ✓/✗ SVG icons | `title`, `points[]` (instead of `text`) |
| `list` | Numbered items (ordered list) | `title`, `items[]` |
| `stats` | Big numbers with labels | `title`, `stats[]` |
| `quote` | Large pulled quote | `text`, `author` |
| `checklist` | Checkmark bullets | `title`, `items[]` |
| `process` | Numbered steps with connector line | `title`, `steps[]` |
| `comparison` | Two-column VS / before-after | `leftLabel`, `leftItems[]`, `rightLabel`, `rightItems[]` |
| `cta` | Final call to action | `text`, `handle` |
| `image` | Title + screenshot/photo + optional caption | `imageSrc`, optional `title`, `imageCaption` |
| `emoji` | Giant emoji illustration + title + text | `emoji`, optional `title`, `text` |
| `number` | Huge hero number/string + title + text | `bigNumber`, optional `title`, `text` |

`points` shape: `Array<{ type: "plus" | "minus"; text: string }>` — green ✓ for plus, muted ✗ for minus. Adaptive sizing (44–62px) based on item count and longest line.

All types also support optional:
- `badge` — small outlined tag above title (e.g. `"01"`, `"TIP"`)
- `highlight` — a word or phrase within `text`/`title` that will be colored in the preset's highlight color (yellow for dark themes)
- `highlightStyle: "italic-box"` — renders the highlighted word in Playfair italic on a colored rectangle (instead of plain color)

### Images in slides

`image` slides expect `imageSrc` as a path served by Next.js under `/public/`. External URLs are forbidden — `html-to-image` blanks them on capture. Everything must end up in `template/public/images/` and be referenced as `/images/<file>`.

#### Autonomous image pipeline (recommended)

The skill ships with three CLI tools under `tools/` so Claude can source images itself, no manual file uploads required:

| Tool | Purpose | Env needed |
|---|---|---|
| `tools/fetch_unsplash.py "query"` | Pick top Unsplash photo, download | `UNSPLASH_ACCESS_KEY` |
| `tools/gen_nano_banana.py "subject"` | Generate via Gemini `gemini-2.5-flash-image` ("nano-banana"), forcing pure green (#00FF00) chroma background | `GEMINI_API_KEY` |
| `tools/chroma_remove.py in out` | Cut green background → transparent PNG (pure Pillow) | none |

Each tool prints the resulting `/images/<file>` path on stdout (or writes to a given `out_path` for chroma). All three live in `~/.claude/skills/threads-carousel/tools/`.

**Pick the right source by content:**

- **Real-world photo** (laptop, office, hands, coffee, sunset, person…) → `fetch_unsplash.py "query"`. Single network call, returns a 1080-wide JPEG.
- **Concept / illustration / isolated object** (rocket, chart, icon, character) → `gen_nano_banana.py "subject"`, then `chroma_remove.py raw cut`. The Gemini wrapper hard-codes the prompt to use a flat #00FF00 background that the chroma tool peels away.

**Pipeline for illustration:**

```bash
RAW=$(tools/gen_nano_banana.py "isolated rocket launching upward" \
        --style "minimal flat illustration, bold lines" \
        --mood "clean tech, confident")
RAW_ABS=template/public/images/$(basename "$RAW")
CUT_ABS=${RAW_ABS%.png}-cut.png
tools/chroma_remove.py "$RAW_ABS" "$CUT_ABS" --feather 1.5 --despill
# imageSrc value: /images/$(basename "$CUT_ABS")
```

`--feather 1.5 --despill` is the recommended default — it softens edges and kills the green halo around the subject.

**Prompt-writing for Gemini:** keep `subject` to one noun phrase. Use `--style` and `--mood` to express the carousel's visual identity:

| Carousel preset | `--style` | `--mood` |
|---|---|---|
| dark + yellow (tech) | `minimal flat illustration, bold lines` | `clean tech, confident` |
| paper + orange (literary) | `hand-drawn ink illustration, warm tones` | `thoughtful, intimate` |
| ember + lime (dramatic) | `neon outlines on dark, bold` | `urgent, high-contrast` |
| white + coral (editorial) | `clean vector, soft pastels` | `editorial, modern` |

#### Manual override

If the user drops a local file path like `/Users/me/Desktop/screenshot.png`, copy it into `template/public/images/` under a safe lowercase name and reference as `/images/<file>` — same end-state, no tools needed.

#### Failure handling

If both image tools error out (missing keys, API quota, network) and you still want an `image` slide, **drop the slide and pick a different type** (`stats`, `quote`, `comparison`, `body+points`). Never ship `imageSrc` pointing to a nonexistent file.

## Background decorations (8 types)

Switchable via toolbar in preview. Default: `glow`.

| Type | What it is |
|---|---|
| `none` | Solid background |
| `blobs` | Organic colored shapes |
| `grid` | Dotted grid pattern |
| `lines` | Diagonal line pattern |
| `paper` | Ruled notebook lines + left margin (use with `paper`/`light`/`white` colors for a literary feel) |
| `noise` | SVG grain overlay (overlay blend) |
| `bignumber` | Giant slide index as watermark (01, 02…) |
| `glow` *(default)* | Soft radial gradient in alternating corners |

## Style system (3 independent axes)

The final style is composed at runtime from three axes via `composePreset(font, color, purpose)`:

**Font axis** (`DEFAULT_FONT`), 5 typefaces:

| Id | Font | Feel |
|---|---|---|
| `minimal` *(default)* | Unbounded (body + hook) | Geometric display, bold, distinctive |
| `editorial` | Playfair Display | Classic serif, literary |
| `clean` | Inter | Neutral sans-serif, most standard |
| `mono` | JetBrains Mono | Monospace, tech/dev feel |
| `condensed` | Oswald | Narrow + tall, editorial poster |

**Surface axis** (`DEFAULT_SURFACE`) — bg + text neutrals, 8 options:

| Id | Bg | Text | Feel |
|---|---|---|---|
| `dark` *(default)* | `#0A0A0A` | white | default bold |
| `white` | pure `#FFFFFF` | near-black | sharp clinical, Apple-style |
| `light` | cool zinc `#F4F4F5` | near-black | neutral cool grey, Vercel-style |
| `paper` | cream `#ECE2C8` | warm brown | notebook / literary warm |
| `gradient` | purple→pink→amber | white | bright gradient |
| `pastel` | lilac `#EDE9FE` | indigo | soft |
| `neon` | dark gradient | light cyan | tech dark |
| `ember` | black→red radial | near-white | dramatic |

**Accent axis** (`DEFAULT_ACCENT`) — pop color for highlighted words, 8 options:

| Id | Hex | Matches surfaces |
|---|---|---|
| `yellow` *(default)* | `#FACC15` | dark, ember |
| `red` | `#DC2626` | pure red — white, light, paper |
| `teal` | `#14B8A6` | versatile — dark, white, light, paper |
| `coral` | `#FB7185` | pink-family — paper, light, white |
| `orange` | `#F97316` | pumpkin — paper, light, dark |
| `violet` | `#A78BFA` | dark, neon, ember |
| `lime` | `#D9F056` | ember, dark |
| `blue` | `#3B82F6` | white, light, paper, dark |
| `fuchsia` | `#C026D3` | pastel, white, dark |
| `pink` | `#EC4899` | pastel, dark, light |
| `amber` | `#F59E0B` | gradient, dark, paper |

Total combinations: 8 surfaces × 8 accents × 5 fonts × 2 purposes = **640 valid styles**. Pick surface for neutral base, accent for pop color — independently.

**Reference combos** (inspired by design refs):
- `dark + teal` — noir / minimalist tech
- `paper + orange` — literary warm
- `ember + lime` — dramatic announcement
- `white + coral` — sharp editorial
- `light + teal` — calm informational

**Purpose axis** (`DEFAULT_PURPOSE`):

| Id | Title | Body | Divider |
|---|---|---|---|
| `carousel` *(default)* | 44px, weight 800, UPPERCASE | weight 600, `textColor`, line-height 1.2 | visible (96×4px accent) |
| `presentation` | 72px, weight 700, sentence case | weight 400, `textSecondary`, line-height 1.45 | hidden |

Pick `purpose: "presentation"` + `format: "wide-16x9"` for a desktop / YouTube presentation deck. Any 3 × 8 × 2 = 48 combinations are valid.

### Per-slide style overrides

Any slide can override the global `font` / `surface` / `accent` / `bg` axes individually:

```ts
{ type: "body", title: "Hero", text: "Этот слайд кричит",
  surface: "neon", accent: "fuchsia", bg: "blobs" }   // overrides only on this slide
```

Use this to:
- **выделить главный слайд** карусели (например, surface=`neon` / accent=`fuchsia` / bg=`blobs` среди `dark`+`yellow`+`glow`)
- задать литературному квоту бумажную подложку (`surface: "paper"`, `font: "editorial"`, `bg: "paper"`)
- сделать stats-слайд драматичным (`surface: "ember"`, `accent: "lime"`, `bg: "bignumber"`)

Не злоупотреблять — 1-2 override-слайда на 6-8 общих, иначе теряется ритм.

---

## Workflow

### Step 1 — Get the text

- If passed inline — use it.
- If a file path (`.md`, `.txt`) — read it.
- If text is long (>500 chars) — confirm it's complete before planning.

### Step 2 — Clarify parameters (optional, can assume defaults)

Ask once, combined:

1. **Number of slides** (3–10, default 6)
2. **Format** (see table above, default `threads-4x5`; use `wide-16x9` for a presentation deck)
3. **Purpose** (`carousel` or `presentation`, default `carousel`)
4. **Font** (`minimal` / `editorial` / `clean`, default `minimal`)
5. **Color** (8 palettes, default `dark`)
6. **Handle** for CTA slide (e.g. `@username`)

Shortcut: if user says "presentation" / "презентация" / "slide deck" → default to `purpose: presentation`, `format: wide-16x9`, `font: clean`, `color: white`.

If user says "your call" — apply defaults, do not block.

### Step 3 — Plan the slide breakdown

Show the user a preview list before generation:

```
Slide 1 (hook): "Headline..."  [highlight: "word"]
Slide 2 (body): badge 01 — "Title" / "Text..."
Slide 3 (list): badge 02 — "iOS stack" / 3 items
Slide 4 (stats): badge 03 — "Growth" / 3 stats
Slide 5 (quote): "Quote..." — Author
Slide 6 (cta): "Final message" @username
```

### Rules for splitting text into slides

1. **Hook** = single most intriguing line from the post. 1–3 short lines. Works as a standalone thumbnail.
2. **Body slides** = one idea each. Max 40 words. Max 5 lines. Never join two ideas with "and".
3. **Mix slide types** for visual variety: prefer `list` for enumerations, `stats` for numbers, `quote` for direct speech, `comparison` for VS/before-after. Don't make every slide a `body`.
4. **CTA** = conclusion + follow handle. Centered, short.

### Step 4 — Generate

#### Prepare working copy

```bash
WORK_DIR="/tmp/carousel-$(date +%s)"
rsync -a --exclude=node_modules ~/.claude/skills/threads-carousel/template/ "$WORK_DIR/"
ln -s ~/.claude/skills/threads-carousel/template/node_modules "$WORK_DIR/node_modules"
cd "$WORK_DIR"
```

Symlinking `node_modules` avoids the 350MB copy per run.

#### Inject content into `src/slides.ts`

All content + defaults live in `src/slides.ts` — never touch the engine (`src/app/CarouselApp.tsx`, `src/lib/*`). Edit the `SLIDES` array and the 5 default constants.

Full injection example:

```ts
import type { SlideData, BgType, FormatId, FontId, ColorThemeId, PurposeId } from "./lib/types";

export const SLIDES: SlideData[] = [
  { type: "hook", text: "Line one\nline two", highlight: "two" },
  { type: "body", badge: "01", title: "Title", text: "Body text...", highlight: "key" },
  { type: "body", badge: "02", title: "Pros & Cons", points: [
    { type: "plus",  text: "One click to register" },
    { type: "plus",  text: "Works on any background" },
    { type: "minus", text: "Requires provider setup" },
  ]},
  { type: "list", badge: "03", title: "Steps", items: ["First", "Second", "Third"] },
  { type: "stats", title: "Numbers", stats: [
    { value: "10×", label: "Faster" },
    { value: "50%", label: "Smaller" },
  ]},
  { type: "quote", text: "Big idea\nin few words", author: "Someone", role: "2026" },
  { type: "checklist", title: "Pre-flight", items: ["One", "Two", "Three"] },
  { type: "cta", text: "Last word", handle: "@username" },
];

export const DEFAULT_FONT: FontId = "minimal";
export const DEFAULT_COLOR: ColorThemeId = "dark";
export const DEFAULT_PURPOSE: PurposeId = "carousel";
export const DEFAULT_BG: BgType = "glow";
export const DEFAULT_FORMAT: FormatId = "threads-4x5";
```

#### Launch preview and export

```bash
bun dev --port 3333
```

Tell the user to open `http://localhost:3333`. They can:
- Switch **Format / Mode / Font / Color / Background** live via toolbar rows
- Toggle UI language **RU / EN** in the top-right
- Click **PDF** to download all slides in one file (JPEG-compressed, ~5–8 MB for 10 slides)
- Click **PNG** (a.k.a. "Export All") to download every slide as `01-hook.png`, `02-body.png`, …
- Click an individual slide thumbnail to export just that one as PNG

After export, stop the dev server.

#### Parallel carousels

If making multiple carousels at once: create multiple work dirs and launch on ports 3333, 3334, 3335 — they run side by side without conflict.

---

## Design system

Canonical look (`font: minimal`, `color: dark`, `purpose: carousel`):

- **Display typeface:** Unbounded (Google Fonts), for hooks — applied only when the font axis provides `hookFontFamily`
- **Body typeface:** Space Grotesk (minimal) / Playfair (editorial) / Inter (clean) — everything else uses `preset.fontFamily`
- **Palette (dark):** `#0A0A0A` bg, `#FFFFFF` text, `#FACC15` highlight
- **Layout:** 80px padding, left-aligned, slide counter bottom-center
- **Title discipline:** carousel purpose — title → a 96×4px accent divider → body, with ≥64px breathing room above body. Presentation purpose — no divider, sentence case, 72px.
- **Hook size:** 104–140px, adaptive by character/line count
- **Body text size:** 48–88px, adaptive
- **Text balance:** `textWrap: "balance"` on hook + title (no orphan words)

### Typography table (carousel purpose)

The `presentation` purpose overrides titles to 72px / 700 / sentence case and body to 400 / `textSecondary` / line-height 1.45.

| Element | Size | Weight | Font source |
|---|---|---|---|
| Hook | 104–140px | 800 | `hookFontFamily` ?? `fontFamily` |
| Title | 44px | 800 uppercase | `fontFamily` |
| Body | 48–88px | 600 | `fontFamily` |
| Points (pros/cons) | 44–62px | 600 | `fontFamily` |
| Badge | 26px | 800 uppercase | `fontFamily` |
| Stats value | 140–170px | 900 | `fontFamily` |
| Stats label | 32px | 500 uppercase | `fontFamily` |
| Quote | 62px | 600 | `fontFamily` |
| List item | 46px | 600 | `fontFamily` (numbers 48px) |
| Checklist item | 44px | 600 | `fontFamily` |
| Process step title | 36px | 700 | `fontFamily` |
| Handle | 36px | 500 | `fontFamily` |

## Common mistakes

| Mistake | Fix |
|---|---|
| Too much text on a slide | Max 40 words, max 5 lines |
| Two ideas on one slide | Split into two slides |
| All slides are `body` type | Mix in `list`, `stats`, `quote`, `checklist` for visual variety |
| No hook on first slide | Slide 1 must be the catchiest line |
| No CTA on last slide | Slide N must end with a handle or call to action |
| Highlight word too long | Keep highlight to 1–2 words, not whole phrase |
| Badge has too many characters | Max 2–4 characters (`01`, `TIP`, `NEW`) |

## Remotion video rendering (hook slide → MP4)

The template includes a Remotion composition that renders the **hook slide** as an animated MP4 — useful as a video cover for Threads, Instagram Reels, or TikTok.

### How it works

| File | Purpose |
|---|---|
| `src/remotion/HookVideo.tsx` | Remotion composition — animated hook slide (fade-in + spring) |
| `src/remotion/Root.tsx` | Registers `Hook-<formatId>` compositions for all 6 format presets |
| `src/remotion/index.ts` | Entry point referenced by `remotion.config.ts` |
| `remotion.config.ts` | Entry point + optional Chrome path via `REMOTION_CHROME_EXECUTABLE` |
| `scripts/render-hook.ts` | Programmatic renderer (used by the API route; also runnable as CLI) |
| `src/app/api/render-video/route.ts` | Next.js POST route — accepts JSON props, returns `video/mp4` |

### Rendering from the browser (via API)

While `bun dev` is running, POST to `http://localhost:3333/api/render-video`:

```json
{
  "text": "Тренд:\nпервый слайд карусели —\nкороткое видео",
  "highlight": "видео",
  "fontId": "minimal",
  "surfaceId": "dark",
  "accentId": "yellow",
  "bgType": "glow",
  "formatId": "threads-4x5",
  "index": 0,
  "total": 6,
  "motion": "courier"
}
```

The endpoint returns the raw MP4 file (`Content-Type: video/mp4`). Download as `01-hook.mp4`.

`motion` is an optional string. Omit it (or leave empty) for the default clean fade-in. Set it to a registered motion id to play a custom animated layer (see "Custom hook motion" below).

### Rendering from CLI

```bash
echo '{"text":"Hook text","fontId":"minimal","surfaceId":"dark","accentId":"yellow","bgType":"glow","formatId":"threads-4x5","index":0,"total":6}' > /tmp/props.json
bun scripts/render-hook.ts /tmp/props.json /tmp/01-hook.mp4
```

### Chrome executable

Remotion needs a Chromium/Chrome binary. Resolved in this order:
1. `REMOTION_CHROME_EXECUTABLE` env variable
2. macOS: `/Applications/Google Chrome.app/...` or Chromium
3. Linux: `/usr/bin/google-chrome`, `/usr/bin/chromium`, `/usr/bin/chromium-browser`
4. If none found — Remotion downloads its own headless browser automatically

### Extending the Remotion composition

`HookVideo.tsx` uses `useCurrentFrame()`, `interpolate()`, and `spring()` from Remotion. All 5 font axes and all 8 surface/accent palettes are wired up via `@remotion/google-fonts`.

To add new slide types as animated compositions, add them in `Root.tsx` and implement a new `<Composition>` component alongside `HookVideo.tsx`.

**Important:** CSS transitions and Tailwind animation classes will NOT render correctly in Remotion. Use `interpolate()` and `spring()` for all animations.

### Custom hook motion (freeform)

The hook video supports per-carousel custom animation via the optional `motion` prop (`z.string().optional()` in `hookVideoSchema`). Motion is **freeform**: there is no fixed library — for a new request you write a bespoke layer component.

- **Default is clean.** With `motion` unset the hook renders a plain word-by-word fade-in. Never add animation unless asked, and never break the empty default.
- **Each effect is gated by id.** Inside `HookVideo` the layer is rendered as `{props.motion === "<id>" && <YourLayer .../>}`. The shipped example is `motion: "courier"` → `CourierScene`: the Claude sunburst (with eyes that track its direction) runs back and forth hauling task-cards from a metrics stack into a draft-PR tray, with squash/stretch gait, lean, dust puffs and a footfall shadow. Use it as a reference implementation.
- **To build a new one:** pick a short id, implement a layer component next to `CourierScene`, add a `props.motion === "<id>"` branch, then set `"motion": "<id>"` in `template/hook-props.json` (or the API/CLI props).
- **Stay clear of the text.** Keep the motion layer in the bottom ~25% of the canvas and size everything off `width`/`height` from `useVideoConfig` so it survives all 6 format presets.
- Animate only with `interpolate()` / `spring()` / `useCurrentFrame()`.
- The live preview (`bun dev`) shows a static hook — motion only appears in the rendered MP4.

The `template/.agents/skills/remotion-best-practices/` directory contains the official Remotion AI skill with detailed best practices for `interpolate`, `spring`, `Sequence`, fonts, timing, and more — these are loaded automatically by Claude Code when working with the Remotion code.

---

## Future work / TODOs

- **All slide types as Remotion compositions** — currently only the hook slide is animatable; extend to body, list, stats, quote, etc.
- **Cyrillic-optimized adaptive sizing** — current thresholds are calibrated for Latin; Russian copy tends to be 20–30% longer at the same font size.
- **Pencil MCP mode** — previous skill version had a manual design mode via Pencil; not currently implemented in the template.
