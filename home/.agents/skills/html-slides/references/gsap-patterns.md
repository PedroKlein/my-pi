# GSAP Patterns for Slides

Animation recipes specifically for HTML presentations. All patterns assume GSAP 3.12+ loaded from
CDN and `gsap.registerPlugin()` called for any plugins used.

## Slide Entrance Choreography

Every slide should have a GSAP timeline that orchestrates element entrances. Attach it to the
slide DOM element as `._tl` so the navigation system can control playback.

### Basic Staggered Entrance

```javascript
const slide = document.querySelector('[data-slide="1"]');
slide._tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } })
  .from(slide.querySelector('.title'), { y: 60, opacity: 0, duration: 0.7 })
  .from(slide.querySelector('.subtitle'), { y: 30, opacity: 0, duration: 0.5 }, '-=0.4')
  .from(slide.querySelectorAll('.content > *'), { y: 20, opacity: 0, stagger: 0.08, duration: 0.4 }, '-=0.2');
```

### Cinematic Entrance (Slow, Dramatic)

```javascript
slide._tl = gsap.timeline({ paused: true })
  .from(slide.querySelector('.bg-image'), { scale: 1.1, opacity: 0, duration: 1.5, ease: 'power2.inOut' })
  .from(slide.querySelector('.headline'), { y: 80, opacity: 0, duration: 1, ease: 'power3.out' }, '-=0.8')
  .from(slide.querySelector('.detail'), { opacity: 0, duration: 0.8 }, '-=0.3');
```

### Sharp/Technical Entrance (Fast, Precise)

```javascript
slide._tl = gsap.timeline({ paused: true, defaults: { duration: 0.25, ease: 'expo.out' } })
  .set(slide.querySelectorAll('.block'), { clipPath: 'inset(0 100% 0 0)' })
  .to(slide.querySelectorAll('.block'), { clipPath: 'inset(0 0% 0 0)', stagger: 0.05 })
  .from(slide.querySelectorAll('.label'), { opacity: 0, x: -10, stagger: 0.03 }, '-=0.1');
```

### Playful Entrance (Bouncy)

```javascript
slide._tl = gsap.timeline({ paused: true })
  .from(slide.querySelectorAll('.card'), {
    scale: 0, rotation: -5, opacity: 0,
    stagger: 0.1, duration: 0.6,
    ease: 'back.out(1.7)'
  });
```

---

## Timeline Position Parameter

The position parameter is critical for choreography. Master these patterns:

```javascript
tl.to('.a', { x: 100 })                    // after previous ends (default)
  .to('.b', { y: 50 }, '<')                 // same time as previous START
  .to('.c', { opacity: 1 }, '<0.1')         // 0.1s after previous START
  .to('.d', { scale: 2 }, '-=0.3')          // 0.3s before previous END
  .to('.e', { rotation: 45 }, '+=0.5')      // 0.5s gap after previous END
  .addLabel('phase2')
  .to('.f', { x: 200 }, 'phase2')           // at label
  .to('.g', { y: 100 }, 'phase2+=0.2');     // 0.2s after label
```

**Key insight for slides:** Use `<` and `<0.1` heavily. Slide entrances should overlap — elements
don't wait for the previous to fully finish. Stagger within a group, overlap between groups.

---

## SplitText for Headlines

Animate individual characters/words for dramatic headline reveals:

```javascript
gsap.registerPlugin(SplitText);

const split = SplitText.create(slide.querySelector('.headline'), { type: 'chars,words' });
slide._tl = gsap.timeline({ paused: true })
  .from(split.chars, {
    opacity: 0, y: 30, rotationX: -40,
    stagger: 0.03, duration: 0.5,
    ease: 'back.out(1.4)'
  });
```

### Word-by-word reveal:

```javascript
const split = SplitText.create(el, { type: 'words' });
tl.from(split.words, { opacity: 0, y: 20, stagger: 0.06, duration: 0.4, ease: 'power2.out' });
```

### Line-by-line with mask (reveal from below):

```javascript
const split = SplitText.create(el, { type: 'lines', mask: 'lines' });
tl.from(split.lines, { yPercent: 100, stagger: 0.1, duration: 0.6, ease: 'power3.out' });
```

---

## Clip-Path Reveals

Powerful for sharp, modern entrances. No plugin needed.

```javascript
// Reveal from left
tl.fromTo(el, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.6 });

// Reveal from center (circle)
tl.fromTo(el, { clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(75% at 50% 50%)', duration: 0.8 });

// Reveal from bottom
tl.fromTo(el, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 0.5 });

// Diamond reveal
tl.fromTo(el, { clipPath: 'polygon(50% 50%, 50% 50%, 50% 50%, 50% 50%)' },
              { clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)', duration: 0.7 });
```

---

## Counter / Number Animations

Animate numbers counting up for statistics slides:

```javascript
const counter = { val: 0 };
const target = slide.querySelector('.stat-number');
const endVal = parseInt(target.dataset.value, 10);

tl.to(counter, {
  val: endVal,
  duration: 1.5,
  ease: 'power2.out',
  onUpdate: () => { target.textContent = Math.round(counter.val).toLocaleString(); }
});
```

---

## Morphing / Shape Transitions

For transitioning between visual states (icons, shapes):

```javascript
gsap.registerPlugin(MorphSVGPlugin);

// Morph one path into another
tl.to('#shape-a', { morphSVG: '#shape-b', duration: 1, ease: 'power2.inOut' });
```

---

## Stagger Patterns

### Grid stagger (for card grids):
```javascript
tl.from('.card', {
  y: 40, opacity: 0, scale: 0.9,
  stagger: { amount: 0.6, from: 'start', grid: [2, 3] },
  duration: 0.5, ease: 'power2.out'
});
```

### Center-out stagger:
```javascript
tl.from('.item', { opacity: 0, scale: 0, stagger: { amount: 0.4, from: 'center' }, duration: 0.4 });
```

### Random stagger:
```javascript
tl.from('.particle', { opacity: 0, stagger: { each: 0.02, from: 'random' }, duration: 0.3 });
```

---

## Repeating / Looping Animations

For background effects or idle states on a slide (e.g., floating particles, pulsing elements):

```javascript
// Floating effect
gsap.to('.float-el', { y: -10, duration: 2, ease: 'sine.inOut', yoyo: true, repeat: -1 });

// Pulsing glow
gsap.to('.glow', { opacity: 0.6, duration: 1.5, ease: 'sine.inOut', yoyo: true, repeat: -1 });
```

**Important:** These infinite animations should be created OUTSIDE the slide's `._tl` timeline
(which gets paused on exit). Instead, kill them manually in the slide's leave logic or use
`gsap.context()`:

```javascript
const ctx = gsap.context(() => {
  gsap.to('.float', { y: -10, yoyo: true, repeat: -1, duration: 2, ease: 'sine.inOut' });
}, slide);

// When leaving slide:
ctx.revert();
```

---

## Performance Rules

1. **Animate transforms and opacity only** — `x`, `y`, `scale`, `rotation`, `opacity`, `autoAlpha`.
   Never animate `width`, `height`, `top`, `left`, `margin`, `padding`.

2. **Use `autoAlpha` instead of `opacity`** — Also sets `visibility: hidden` at 0 (better
   rendering, no phantom clicks).

3. **Limit simultaneous animations** — On a single slide, aim for <20 simultaneous tweens.
   Stagger is your friend.

4. **Hardware acceleration** — Transforms automatically get GPU compositing. Don't add
   `will-change` manually (GSAP handles it).

5. **Kill on exit** — Always pause or kill timelines when leaving a slide. Orphaned tweens
   consume CPU invisibly.

---

## prefers-reduced-motion

**MANDATORY** — Always wrap animation setup:

```javascript
const mm = gsap.matchMedia();
mm.add('(prefers-reduced-motion: no-preference)', () => {
  // All GSAP timeline code goes here
  // When this media query doesn't match, none of these animations exist
  // Slides show their final state immediately (CSS handles visibility via .active class)
});
```

For users who prefer reduced motion: slides transition instantly via the CSS `.active` opacity
change (which is still allowed — it's a state change, not decorative motion).
