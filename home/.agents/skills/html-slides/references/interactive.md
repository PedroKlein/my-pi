# Interactive Patterns for Slides

Interactivity transforms presentations from passive viewing to engaged exploration. Use these
patterns when slides need click-to-reveal, step-through animations, hover effects, or
presenter-triggered sequences.

## Design Principle

Interactive elements serve TWO purposes:
1. **Live presentations** — Presenter clicks to reveal content at their pace
2. **Async viewing** — Reader explores at their own pace, guided by visual affordances

Always ensure interactive slides are usable WITHOUT interaction (final state is reachable
via navigation or auto-play after a timeout).

---

## Pattern 1: Click-to-Reveal (Step-Through)

Progressive disclosure within a single slide. Presenter clicks to advance through content steps.

### HTML Structure

```html
<div class="slide" data-slide="5" data-steps="4">
  <h2>Architecture Evolution</h2>
  <div class="step" data-step="1">
    <div class="step-content"><!-- Step 1 content --></div>
  </div>
  <div class="step" data-step="2">
    <div class="step-content"><!-- Step 2 content --></div>
  </div>
  <div class="step" data-step="3">
    <div class="step-content"><!-- Step 3 content --></div>
  </div>
  <div class="step" data-step="4">
    <div class="step-content"><!-- Step 4 content --></div>
  </div>
  <div class="step-indicator">
    <span class="step-dot active"></span>
    <span class="step-dot"></span>
    <span class="step-dot"></span>
    <span class="step-dot"></span>
  </div>
</div>
```

### CSS

```css
.step { opacity: 0; pointer-events: none; }
.step.visible { opacity: 1; pointer-events: all; }

.step-indicator {
  position: absolute;
  bottom: 80px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 8px;
}
.step-dot {
  width: 6px; height: 6px;
  border-radius: 50%;
  background: rgba(255,255,255,0.2);
  transition: background 0.3s;
}
.step-dot.active { background: var(--accent); }
```

### JavaScript (Integrate with Navigation)

Modify the main navigation to handle sub-steps:

```javascript
// Track sub-step state per slide
const stepStates = {};

function getMaxSteps(slide) {
  return parseInt(slide.dataset.steps || '0', 10);
}

function getCurrentStep(slideIdx) {
  return stepStates[slideIdx] || 0;
}

// Override the go() function's next behavior:
function advance() {
  const maxSteps = getMaxSteps(slides[cur]);
  const currentStep = getCurrentStep(cur);

  if (maxSteps > 0 && currentStep < maxSteps) {
    // Advance sub-step within current slide
    stepStates[cur] = currentStep + 1;
    revealStep(slides[cur], stepStates[cur]);
  } else {
    // Move to next slide
    go(cur + 1);
  }
}

function retreat() {
  const currentStep = getCurrentStep(cur);

  if (currentStep > 0) {
    // Go back one sub-step
    stepStates[cur] = currentStep - 1;
    hideStep(slides[cur], currentStep);
  } else {
    // Move to previous slide
    go(cur - 1);
  }
}

function revealStep(slide, stepNum) {
  const step = slide.querySelector(`[data-step="${stepNum}"]`);
  if (!step) return;
  step.classList.add('visible');

  // Animate the step in
  const tl = gsap.timeline();
  tl.from(step.querySelector('.step-content'), {
    y: 20, opacity: 0, duration: 0.4, ease: 'power2.out'
  });

  // Update step indicator
  const dots = slide.querySelectorAll('.step-dot');
  dots.forEach((d, i) => d.classList.toggle('active', i < stepNum));
}

function hideStep(slide, stepNum) {
  const step = slide.querySelector(`[data-step="${stepNum}"]`);
  if (step) {
    step.classList.remove('visible');
    gsap.set(step.querySelector('.step-content'), { clearProps: 'all' });
  }
  // Update step indicator
  const dots = slide.querySelectorAll('.step-dot');
  dots.forEach((d, i) => d.classList.toggle('active', i < stepNum - 1));
}

// Replace keyboard handlers:
document.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); advance(); }
  if (e.key === 'ArrowLeft') { e.preventDefault(); retreat(); }
  if (e.key === 'f' || e.key === 'F') toggleFS();
});
```

---

## Pattern 2: Hover Reveals

Elements that show detail on hover — good for diagrams, architecture overviews.

### HTML

```html
<div class="hover-target" data-tooltip="Handles 10K req/s with Redis caching">
  <div class="node">API Gateway</div>
  <div class="hover-detail">
    <p>Handles 10K req/s</p>
    <p>Redis caching layer</p>
    <p>Rate limiting enabled</p>
  </div>
</div>
```

### CSS

```css
.hover-target { position: relative; cursor: pointer; }
.hover-detail {
  position: absolute;
  top: calc(100% + 8px);
  left: 50%;
  transform: translateX(-50%) translateY(5px);
  opacity: 0;
  pointer-events: none;
  background: var(--tooltip-bg, rgba(0,0,0,0.9));
  padding: 12px 16px;
  border-radius: 8px;
  min-width: 180px;
  transition: opacity 0.2s, transform 0.2s;
  z-index: 100;
}
.hover-target:hover .hover-detail {
  opacity: 1;
  transform: translateX(-50%) translateY(0);
  pointer-events: all;
}
```

### With GSAP (for richer hover animations)

```javascript
slide.querySelectorAll('.hover-target').forEach(target => {
  const detail = target.querySelector('.hover-detail');
  const tl = gsap.timeline({ paused: true })
    .to(detail, { opacity: 1, y: 0, duration: 0.25, ease: 'power2.out' })
    .from(detail.querySelectorAll('p'), { x: -10, opacity: 0, stagger: 0.05, duration: 0.2 }, '-=0.1');

  target.addEventListener('mouseenter', () => tl.play());
  target.addEventListener('mouseleave', () => tl.reverse());
});
```

---

## Pattern 3: Click-to-Expand (Detail Panels)

Click a node/card to expand a detail panel:

```html
<div class="expandable" data-expand="service-a">
  <div class="card-face">Service A</div>
</div>

<div class="expand-panel" id="panel-service-a">
  <button class="close-panel">×</button>
  <h3>Service A</h3>
  <p>Details about the service...</p>
  <pre><code>GET /api/v1/users</code></pre>
</div>
```

```css
.expand-panel {
  position: absolute;
  top: 50%; left: 50%;
  transform: translate(-50%, -50%) scale(0.9);
  opacity: 0;
  pointer-events: none;
  background: var(--panel-bg);
  border-radius: 12px;
  padding: 40px;
  max-width: 600px;
  z-index: 200;
  box-shadow: 0 20px 60px rgba(0,0,0,0.4);
}
.expand-panel.open {
  opacity: 1;
  pointer-events: all;
  transform: translate(-50%, -50%) scale(1);
}

/* Backdrop dimming */
.expand-backdrop {
  position: absolute; inset: 0;
  background: rgba(0,0,0,0.5);
  opacity: 0;
  pointer-events: none;
  z-index: 199;
}
.expand-backdrop.open { opacity: 1; pointer-events: all; }
```

```javascript
slide.querySelectorAll('.expandable').forEach(el => {
  el.addEventListener('click', () => {
    const panelId = `panel-${el.dataset.expand}`;
    const panel = slide.querySelector(`#${panelId}`);
    const backdrop = slide.querySelector('.expand-backdrop');

    panel.classList.add('open');
    backdrop.classList.add('open');

    gsap.from(panel, { scale: 0.85, opacity: 0, duration: 0.3, ease: 'back.out(1.4)' });
  });
});

// Close panel
slide.querySelectorAll('.close-panel').forEach(btn => {
  btn.addEventListener('click', () => {
    const panel = btn.closest('.expand-panel');
    const backdrop = slide.querySelector('.expand-backdrop');
    gsap.to(panel, { scale: 0.9, opacity: 0, duration: 0.2, onComplete: () => {
      panel.classList.remove('open');
      backdrop.classList.remove('open');
    }});
  });
});
```

---

## Pattern 4: Toggle / Switch States

Show before/after, enable/disable, or compare states:

```html
<div class="toggle-container">
  <button class="toggle-btn active" data-state="before">Before</button>
  <button class="toggle-btn" data-state="after">After</button>
</div>
<div class="state-view state-before active"><!-- before content --></div>
<div class="state-view state-after"><!-- after content --></div>
```

```javascript
const btns = slide.querySelectorAll('.toggle-btn');
const views = slide.querySelectorAll('.state-view');

btns.forEach(btn => {
  btn.addEventListener('click', () => {
    btns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    views.forEach(v => {
      const isTarget = v.classList.contains(`state-${btn.dataset.state}`);
      if (isTarget) {
        v.classList.add('active');
        gsap.from(v, { opacity: 0, x: 20, duration: 0.3 });
      } else {
        v.classList.remove('active');
      }
    });
  });
});
```

---

## Pattern 5: Animated Code Typing

Reveal code as if being typed (for live demo slides):

```javascript
const codeEl = slide.querySelector('.typed-code');
const fullCode = codeEl.textContent;
codeEl.textContent = '';

let charIdx = 0;
tl.to({}, {
  duration: fullCode.length * 0.03, // ~30ms per char
  onUpdate: function() {
    const progress = this.progress();
    const chars = Math.floor(progress * fullCode.length);
    if (chars > charIdx) {
      codeEl.textContent = fullCode.substring(0, chars);
      charIdx = chars;
    }
  },
  ease: 'none'
});
```

For line-by-line reveal (better for readability):

```javascript
const lines = slide.querySelectorAll('.code-line');
tl.from(lines, { opacity: 0, x: -10, stagger: 0.15, duration: 0.3, ease: 'power2.out' });
```

---

## Pattern 6: Presenter-Triggered Animations

Bind specific keyboard shortcuts to trigger animations within the active slide
(beyond the standard step-through):

```javascript
// 'T' key triggers a specific animation on the current slide
document.addEventListener('keydown', e => {
  if (e.key === 't' && slides[cur].querySelector('.trigger-animation')) {
    const el = slides[cur].querySelector('.trigger-animation');
    gsap.to(el, { scale: 1.2, duration: 0.3, yoyo: true, repeat: 1, ease: 'power2.inOut' });
  }
});
```

---

## Accessibility for Interactive Elements

- All clickable elements need `role="button"` and `tabindex="0"`
- Keyboard activation: handle `Enter` and `Space` on focusable elements
- Hover-only information must also be accessible via click/focus
- Step-through slides should auto-advance for `prefers-reduced-motion` users (show all steps)

```javascript
// Make hover-targets keyboard accessible
slide.querySelectorAll('.hover-target').forEach(el => {
  el.setAttribute('role', 'button');
  el.setAttribute('tabindex', '0');
  el.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      el.dispatchEvent(new Event('mouseenter'));
    }
  });
  el.addEventListener('blur', () => el.dispatchEvent(new Event('mouseleave')));
});
```

---

## Integration Notes

- Interactive elements must NOT interfere with slide navigation (arrow keys always navigate)
- When a panel is open or an interaction is active, consider blocking slide navigation
  (or clicking outside the panel should close it AND advance)
- Reset all interactive state when leaving a slide (in the `go()` function)
- Test with both mouse and keyboard — presentations happen on all input devices
