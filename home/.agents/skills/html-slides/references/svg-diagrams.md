# SVG Diagrams for Slides

Hand-crafted SVG diagrams with GSAP animations. NOT Mermaid — full creative control over
every element, color, path, and animation sequence.

## Why SVG + GSAP for Diagrams

- Full control over aesthetics (matches your presentation style)
- Animated path drawing (connections appear, flows animate)
- Nodes can enter with choreography (stagger, bounce, scale)
- Interactive: click nodes to reveal details, hover for tooltips
- Resolution-independent within the 1920×1080 canvas

## SVG Structure Pattern

All SVGs are inline (not `<img>`) so GSAP can target internal elements:

```html
<div class="slide" data-slide="3">
  <svg class="diagram" viewBox="0 0 1200 600" fill="none">
    <!-- Connections (paths) — drawn behind nodes -->
    <g class="connections">
      <path class="conn" d="M200,300 C350,300 350,150 500,150" stroke="var(--accent)" stroke-width="2"/>
      <path class="conn" d="M200,300 C350,300 350,450 500,450" stroke="var(--accent)" stroke-width="2"/>
    </g>
    <!-- Nodes — positioned on top -->
    <g class="nodes">
      <g class="node" transform="translate(120,260)">
        <rect width="160" height="80" rx="8" fill="var(--node-bg)"/>
        <text x="80" y="45" text-anchor="middle" fill="var(--text)" font-size="14">Service A</text>
      </g>
      <!-- more nodes... -->
    </g>
    <!-- Arrowheads -->
    <defs>
      <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5"
              markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--accent)"/>
      </marker>
    </defs>
  </svg>
</div>
```

## CSS for Diagrams

```css
.diagram {
  width: 100%;
  height: 100%;
  position: absolute;
  top: 0; left: 0;
}

/* Initial state: everything hidden (GSAP reveals) */
.diagram .node { opacity: 0; }
.diagram .conn {
  stroke-dasharray: 1000;
  stroke-dashoffset: 1000;
}
```

---

## Animation: Path Drawing (stroke-dasharray method)

For drawing connections between nodes WITHOUT the DrawSVG plugin:

```javascript
// Calculate actual path length
const paths = slide.querySelectorAll('.conn');
paths.forEach(p => {
  const length = p.getTotalLength();
  p.style.strokeDasharray = length;
  p.style.strokeDashoffset = length;
});

slide._tl = gsap.timeline({ paused: true })
  // First: nodes appear
  .from(slide.querySelectorAll('.node'), { opacity: 0, scale: 0.8, stagger: 0.1, duration: 0.4, ease: 'back.out(1.4)' })
  // Then: connections draw themselves
  .to(paths, { strokeDashoffset: 0, stagger: 0.15, duration: 0.8, ease: 'power2.inOut' }, '-=0.2');
```

## Animation: Path Drawing (DrawSVG plugin)

If DrawSVG is loaded (cleaner API, handles edge cases):

```javascript
gsap.registerPlugin(DrawSVGPlugin);

slide._tl = gsap.timeline({ paused: true })
  .from(slide.querySelectorAll('.node'), { opacity: 0, scale: 0.8, stagger: 0.1, duration: 0.4 })
  .from(slide.querySelectorAll('.conn'), { drawSVG: 0, stagger: 0.15, duration: 0.8, ease: 'power2.inOut' }, '-=0.2');
```

---

## Diagram Types

### Flowchart (Top-to-Bottom or Left-to-Right)

```svg
<!-- Nodes as rounded rects with text -->
<g class="node" transform="translate(x, y)">
  <rect width="W" height="H" rx="8" fill="..." stroke="..."/>
  <text x="W/2" y="H/2+5" text-anchor="middle" font-size="14">Label</text>
</g>

<!-- Connections as cubic beziers -->
<path class="conn" d="M startX,startY C cp1x,cp1y cp2x,cp2y endX,endY" 
      stroke="..." stroke-width="2" marker-end="url(#arrow)"/>
```

### Architecture Diagram (Boxes with Grouped Layers)

```svg
<!-- Background layers -->
<rect class="layer" x="40" y="40" width="500" height="300" rx="12" 
      fill="var(--layer-bg)" stroke="var(--layer-border)" stroke-dasharray="4"/>
<text x="60" y="70" font-size="11" fill="var(--muted)" text-transform="uppercase">Frontend</text>

<!-- Services inside layers -->
<g class="node" transform="translate(80, 100)">
  <rect width="120" height="60" rx="6" fill="var(--node-bg)"/>
  <text x="60" y="35" text-anchor="middle" font-size="12">React App</text>
</g>
```

### Data Flow (Animated dots along paths)

After drawing the connection, animate a dot traveling along it:

```javascript
// After connection is drawn, animate a dot along the path
const dot = slide.querySelector('.flow-dot');
const path = slide.querySelector('.conn');

tl.to(dot, {
  motionPath: { path: path, align: path, alignOrigin: [0.5, 0.5] },
  duration: 1.5, ease: 'power1.inOut', repeat: -1
}, '+=0.3');
```

The dot element:
```svg
<circle class="flow-dot" r="4" fill="var(--accent)"/>
```

### Timeline / Sequence Diagram

Horizontal line with nodes at intervals:

```svg
<!-- Main timeline line -->
<line class="timeline-line" x1="100" y1="300" x2="1100" y2="300" 
      stroke="var(--muted)" stroke-width="2"/>

<!-- Events on the timeline -->
<g class="event" transform="translate(200, 270)">
  <circle r="8" fill="var(--accent)"/>
  <text y="-20" text-anchor="middle" font-size="12">Step 1</text>
  <text y="30" text-anchor="middle" font-size="11" fill="var(--muted)">Description</text>
</g>
```

Animation: line draws first, then events pop in along it:

```javascript
tl.from('.timeline-line', { drawSVG: 0, duration: 1 })
  .from('.event', { opacity: 0, scale: 0, stagger: 0.15, duration: 0.4, ease: 'back.out(2)' });
```

---

## Node Styles

Mix and match for visual hierarchy:

```css
/* Primary node */
.node-primary rect { fill: var(--accent); }
.node-primary text { fill: #fff; }

/* Secondary node */
.node-secondary rect { fill: transparent; stroke: var(--accent); stroke-width: 1.5; }
.node-secondary text { fill: var(--text); }

/* Ghost node (future/planned) */
.node-ghost rect { fill: transparent; stroke: var(--muted); stroke-dasharray: 4; }
.node-ghost text { fill: var(--muted); }
```

## Connection Styles

```css
/* Solid connection (direct dependency) */
.conn-solid { stroke-width: 2; }

/* Dashed connection (optional/async) */
.conn-dashed { stroke-dasharray: 6 4; }

/* Thick connection (primary flow) */
.conn-thick { stroke-width: 3; }

/* Animated pulse on a connection (for "active" flows) */
@keyframes pulse-conn {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
}
.conn-active { animation: pulse-conn 2s infinite; }
```

---

## Labels and Annotations

Add floating labels near connections:

```svg
<text class="conn-label" x="350" y="140" font-size="11" fill="var(--muted)">
  HTTP/REST
</text>
```

Add badges/icons inside nodes:

```svg
<g class="node" transform="translate(100, 100)">
  <rect width="160" height="70" rx="8" fill="var(--node-bg)"/>
  <!-- Icon (small SVG path or emoji via foreignObject) -->
  <text x="20" y="30" font-size="16">🗄️</text>
  <text x="45" y="32" font-size="13" fill="var(--text)">PostgreSQL</text>
  <text x="45" y="52" font-size="10" fill="var(--muted)">v15 · Primary</text>
</g>
```

---

## Positioning Tips

Within the 1920×1080 canvas (but SVGs often use their own viewBox):

1. **Use a viewBox that matches your content** — e.g., `viewBox="0 0 1400 700"` for a wide diagram.
   Position the SVG absolutely within the slide and size it with CSS.

2. **Center large diagrams** — Use `width: 80%; left: 10%; top: 15%` on the SVG element.

3. **Leave breathing room** — Don't fill the entire slide. Diagrams need margins and titles.

4. **Consistent spacing** — Use a grid (e.g., 40px intervals for node positions).

---

## Complex Example: Microservice Architecture

```javascript
// Phase 1: Background layers fade in
tl.from(slide.querySelectorAll('.layer'), { opacity: 0, stagger: 0.2, duration: 0.5 })
  // Phase 2: Nodes appear within their layers
  .from(slide.querySelectorAll('.node'), {
    opacity: 0, scale: 0.8, stagger: { amount: 0.6, from: 'start' },
    duration: 0.4, ease: 'back.out(1.4)'
  }, '-=0.2')
  // Phase 3: Connections draw between nodes
  .from(slide.querySelectorAll('.conn'), {
    drawSVG: 0, stagger: 0.1, duration: 0.6, ease: 'power2.inOut'
  }, '-=0.3')
  // Phase 4: Labels fade in
  .from(slide.querySelectorAll('.conn-label'), { opacity: 0, duration: 0.3, stagger: 0.05 });
```

---

## NEVER for SVG Diagrams

- **NEVER use Mermaid or mermaid.js** — defeats the purpose. Hand-craft the SVG.
- **NEVER use `<img src="diagram.svg">`** — must be inline SVG for GSAP to animate internals.
- **NEVER animate `cx`/`cy`/`x`/`y` when transforms work** — Use `transform="translate(...)"` on
  a `<g>` wrapper and animate with GSAP `x`/`y` for performance.
- **NEVER forget `fill="none"` on the root SVG** — Otherwise paths get unwanted fills.
- **NEVER hardcode colors** — Use CSS custom properties via `fill="var(--name)"` so diagrams
  inherit the presentation's color scheme.
