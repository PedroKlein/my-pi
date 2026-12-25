---
name: html-slides
description: >
  Build visually rich, animated HTML presentations that exploit the full creative freedom of the
  web — SVG diagrams with animated paths, GSAP-powered motion, interactive elements, and cinematic
  reveals. Single-file, self-contained, 16:9 fixed-aspect decks. Use when the user asks to create
  slides, a presentation, a deck, HTML slides, animated slides, an interactive presentation, a
  GSAP presentation, or wants to turn content into a visual deck. Triggers on: "make slides",
  "create a presentation", "build a deck", "HTML presentation", "animated slides", "interactive
  slides", "GSAP slides", "web deck", "slide deck", "turn this into slides", "present this".
  Do NOT use for PowerPoint/Google Slides, for converting between formats, or for non-visual
  document generation.
disable-model-invocation: true
---

# HTML Slides

Build presentations as single-file HTML that exploit what the web offers: animated SVG diagrams,
GSAP-driven motion, interactive reveals, and hand-crafted visuals. Not "PowerPoint in a browser"
— a creative medium.

## Light Workflow

Before building, gather context that changes structural decisions. Use `ask_user` with options:

### Questions to Ask

1. **Delivery mode** — Are you presenting live (you click through) or is this async/self-paced?
   → Changes: auto-play timelines vs. click-triggered reveals, pacing, text density

2. **Audience & tone** — Who's watching? (technical peers, executives, students, conference)
   → Changes: animation density, diagram complexity, information per slide, writing voice

3. **Duration / scale** — Roughly how many slides or how long?
   → Mapping: 5min→8-12 slides, 10min→12-18, 15min→18-25, 20min→25-30

4. **Visual emphasis** — What's the star? (diagrams/flows, code, data/charts, images, storytelling)
   → Changes: SVG investment, layout templates, GSAP complexity budget

5. **Animation energy** — Subtle/professional, cinematic/slow, playful/bouncy, or sharp/fast?
   → Changes: easing, durations, stagger timings (see Animation Energy table below)

6. **Color palette / style direction** — Any colors, fonts, or visual references?
   → Changes: CSS custom properties, font loading

### Animation Energy Table

| Energy | Easing | Duration | Stagger | Entrance Style |
|--------|--------|----------|---------|----------------|
| Subtle | `power2.out` | 0.3-0.5s | 0.05-0.08s | Fade + tiny translateY (8px) |
| Cinematic | `power3.inOut` | 0.8-1.5s | 0.15-0.25s | Slow fade, scale from 0.95, blur |
| Playful | `back.out(1.7)` / `elastic.out(1,0.35)` | 0.5-0.7s | 0.08-0.12s | Bounce in, overshoot, rotation |
| Sharp | `expo.out` | 0.2-0.35s | 0.03-0.05s | Clip-path reveals, hard cuts |

---

## Architecture: Single-File 16:9

Every presentation is ONE `.html` file. Inline CSS, inline JS, GSAP loaded from CDN.
No build step. Opens in any browser. Works offline after first load (CDN cached).

Shell: `<!DOCTYPE html>` → `<head>` (fonts CDN + GSAP CDN + `<style>`) → `<body>` →
`.deck` container → `.slide` divs → `<nav>` → `<script>` (all JS inline).

GSAP CDN (load only what you use):
```html
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
<!-- Optional plugins (only if used): -->
<!-- <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js"></script> -->
<!-- <script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/SplitText.min.js"></script> -->
<!-- <script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/DrawSVGPlugin.min.js"></script> -->
```

### 16:9 Scaling (NOT fluid viewport)

The deck is a fixed 1920×1080 canvas that scales uniformly via JS `transform: scale()`:

```css
body { margin: 0; overflow: hidden; background: #000;
  display: flex; align-items: center; justify-content: center;
  height: 100vh; width: 100vw; }
.deck { width: 1920px; height: 1080px; position: relative; transform-origin: center; }
.slide { position: absolute; inset: 0; opacity: 0; pointer-events: none;
  transition: opacity 0.4s ease; }
.slide.active { opacity: 1; pointer-events: all; }
```

```javascript
function scaleDeck() {
  const scale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
  document.querySelector('.deck').style.transform = `scale(${scale})`;
}
window.addEventListener('resize', scaleDeck);
scaleDeck();
```

**Consequence:** All positions, font sizes, and SVG coordinates use absolute pixel values within
1920×1080. No `clamp()`, no responsive breakpoints. The entire canvas scales uniformly like a
PDF. This simplifies everything — position elements with `px`, not `%` or `vw`.

---

## Core Principle: Exploit HTML's Freedom

The LLM's failure mode is making slides that look like PowerPoint — text boxes with bullets.

Do NOT default to "title + bullet list" layouts. Each slide should be designed for its content:
- A flow explanation → animated SVG diagram
- A comparison → side-by-side with visual differentiation
- A key insight → large typography with dramatic reveal
- A process → step-through interactive animation
- Data → custom CSS/SVG charts (not generic chart libraries)
- Code → syntax-highlighted with line-by-line GSAP reveal
- A question → full-screen typography with dramatic pause

---

## Per-Slide Design Thinking

Before designing EACH slide, ask yourself:

1. **What is the ONE thing?** — What single idea does this slide communicate? If you can't
   say it in 5 words, split into multiple slides.
2. **What is the best medium?** — Is this idea best expressed as a diagram, animation,
   typography, code, image, interaction, or data visualization?
3. **What enters, and when?** — Plan the GSAP timeline: what appears first (anchor),
   what follows (supporting), what's the rhythm?
4. **Does this contrast with adjacent slides?** — Avoid 3+ slides with the same layout.
   Alternate visual density. Follow a complex slide with a breathing slide.
5. **Would a screenshot of this slide look like PowerPoint?** — If yes, redesign it.
   Push toward what only HTML can do.

---

## Writing on Slides

### Tone Rules

- **Match motion to words** — Punchy animations need punchy text. Cinematic motion needs breathing room.
- **Rhythm matters** — Alternate between dense slides and breathing slides. 3 text-heavy → 1 visual-only.
- **One idea per slide** — If you need a bullet list, each bullet is probably its own slide.
- **Short > long** — Max ~15-20 words visible at once (excluding code). Headlines: 3-7 words.

### Avoid AI Slop

Never use: "leverage", "robust", "empower", "delve", "holistic", "utilize", "synergy",
"cutting-edge", "revolutionary", "game-changing", "seamlessly". These mark text as AI-generated.

Write like a human talks to peers. Direct. Specific. No filler.

**Companion:** When writing longer explanatory slides, apply the `humanizer` skill principles.

---

## NEVER

- **NEVER make slides that look like PowerPoint** — No centered title + bullet list as the default
  layout. Each slide should be visually distinct and designed for its specific content.
- **NEVER use scrolling inside a slide** — Content must fit 1920×1080. If it doesn't, split into
  multiple slides. `overflow: hidden` always.
- **NEVER ignore `prefers-reduced-motion`** — Wrap GSAP animations in a matchMedia check. Users
  with vestibular disorders must get a usable experience (instant state, no motion).
- **NEVER use inline styles for theming** — All colors, fonts, and spacing via CSS custom properties
  on `:root`. Inline styles only for truly per-element one-offs (SVG coordinates).
- **NEVER load external assets that break portability** — Only CDN-hosted JS/CSS (GSAP, fonts) are
  allowed. Images must be base64-encoded or SVG inline. The file must work offline after first load.
- **NEVER use generic chart libraries** (Chart.js, D3) — Build custom SVG/CSS visualizations that
  match the presentation's style. Generic charts scream "default."
- **NEVER use blanket find-and-replace on files with JS** — Arithmetic operators (`cur - 1`,
  `clientX - tx`) get corrupted. Use targeted edits only.
- **NEVER forget to register GSAP plugins** — `gsap.registerPlugin(...)` before any usage.
- **NEVER chain animations with delay** — Use `gsap.timeline()` with position parameters instead.

---

## Edge Cases & Limits

- **File size budget** — Target <300KB for the final .html. Base64 images are the main risk.
  One high-res PNG can add 150-200KB. Prefer SVG or CSS-only visuals when possible.
- **GSAP CDN unavailable** — If building for an air-gapped environment, inline the GSAP source
  (gsap.min.js is ~60KB). Navigation still works without GSAP (CSS `.active` transition).
- **Safari gotchas** — `clip-path` animations on SVG can flicker. Use `will-change: clip-path`
  or fall back to opacity. `backdrop-filter` needs `-webkit-` prefix.
- **Many slides (30+)** — All slides are in the DOM simultaneously. For 50+ slides, consider
  lazy-loading slide content or splitting into chapters (separate .html files linked together).
- **Projector colors** — Projectors wash out low-contrast colors. When presenting live, ensure
  text has ≥7:1 contrast ratio against backgrounds. Test dark themes especially.

---

## References

**MANDATORY — load `references/navigation.md`** for the complete navigation boilerplate (keyboard,
touch, swipe, progress dots, fullscreen, auto-hide). Always load this.

**MANDATORY — load `references/gsap-patterns.md`** when building any animation beyond basic
fade-in (timelines, staggers, SplitText, entrance choreography, per-slide timelines).
**Do NOT load** for simple decks where CSS transitions on `.active` are sufficient.

**MANDATORY — load `references/svg-diagrams.md`** when the presentation includes custom diagrams,
flowcharts, architecture diagrams, or any hand-drawn SVG visual with animation.
**Do NOT load** for text-only or image-focused presentations with no diagramming.

**MANDATORY — load `references/interactive.md`** when slides need click-to-reveal, step-through
animations, hover interactions, or presenter-triggered sequences.
**Do NOT load** for linear presentations where the presenter simply clicks through slides
without within-slide interactivity.
