# Navigation Boilerplate

Complete navigation system for HTML slides: keyboard, touch/swipe, progress dots, fullscreen,
auto-hide, and deep-linking.

## HTML Structure

Add this after the `.deck` container:

```html
<nav class="nav" id="nav">
  <button class="nav-btn" id="prev" aria-label="Previous slide">
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M15 18l-6-6 6-6"/>
    </svg>
  </button>
  <div class="dots" id="dots"></div>
  <button class="nav-btn" id="next" aria-label="Next slide">
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M9 18l6-6-6-6"/>
    </svg>
  </button>
  <span class="counter" id="counter"></span>
  <button class="nav-btn" id="fs-btn" aria-label="Toggle fullscreen">
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M8 3H5a2 2 0 00-2 2v3m18 0V5a2 2 0 00-2-2h-3m0 18h3a2 2 0 002-2v-3M3 16v3a2 2 0 002 2h3"/>
    </svg>
  </button>
</nav>
```

## CSS

```css
.nav {
  position: fixed;
  bottom: 32px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 9999;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 20px;
  border-radius: 40px;
  background: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  transition: opacity 0.4s ease;
}
.nav.hidden { opacity: 0; pointer-events: none; }

.nav-btn {
  background: none;
  border: none;
  color: rgba(255, 255, 255, 0.6);
  cursor: pointer;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: color 0.2s, background 0.2s;
}
.nav-btn:hover { color: #fff; background: rgba(255, 255, 255, 0.1); }

.dots { display: flex; gap: 6px; align-items: center; }
.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.25);
  cursor: pointer;
  transition: background 0.2s, transform 0.2s;
}
.dot.active {
  background: var(--accent, #fff);
  transform: scale(1.4);
}

.counter {
  font-family: var(--font-mono, monospace);
  font-size: 12px;
  color: rgba(255, 255, 255, 0.5);
  min-width: 40px;
  text-align: center;
}
```

## JavaScript (Complete)

Drop this entire block into a `<script>` at the end of `<body>`. Do NOT modify arithmetic
operators — `cur - 1`, `cur + 1`, `dx < 0` are critical.

```javascript
// === Deck scaling (16:9 fixed aspect) ===
function scaleDeck() {
  const deck = document.querySelector('.deck');
  const sw = 1920, sh = 1080;
  const scale = Math.min(window.innerWidth / sw, window.innerHeight / sh);
  deck.style.transform = `scale(${scale})`;
}
window.addEventListener('resize', scaleDeck);
scaleDeck();

// === Navigation ===
const slides = document.querySelectorAll('.slide');
const dotsEl = document.getElementById('dots');
const counter = document.getElementById('counter');
const nav = document.getElementById('nav');
let cur = 0;

// Build dots
slides.forEach((_, i) => {
  const d = document.createElement('div');
  d.className = 'dot';
  d.addEventListener('click', () => go(i));
  dotsEl.appendChild(d);
});

function go(n) {
  // Cleanup: kill previous slide's timeline if it exists
  if (slides[cur]._tl) slides[cur]._tl.pause(0);

  slides[cur].classList.remove('active');
  dotsEl.children[cur].classList.remove('active');
  cur = (n + slides.length) % slides.length;
  slides[cur].classList.add('active');
  dotsEl.children[cur].classList.add('active');
  counter.textContent = `${cur + 1} / ${slides.length}`;

  // Trigger slide entrance animation
  if (slides[cur]._tl) slides[cur]._tl.restart();

  // Persist & deep-link
  sessionStorage.setItem('deck-slide', cur);
  history.replaceState(null, '', `#${cur + 1}`);
}

// Initialize
const hash = parseInt(location.hash.replace('#', ''), 10);
if (hash > 0 && hash <= slides.length) cur = hash - 1;
const stored = sessionStorage.getItem('deck-slide');
if (!hash && stored) cur = Math.min(parseInt(stored, 10), slides.length - 1);

slides.forEach(s => s.classList.remove('active'));
slides[cur].classList.add('active');
dotsEl.children[cur].classList.add('active');
counter.textContent = `${cur + 1} / ${slides.length}`;

// Keyboard
document.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === ' ') { e.preventDefault(); go(cur + 1); }
  if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); go(cur - 1); }
  if (e.key === 'f' || e.key === 'F') toggleFS();
});

// Click prev/next
document.getElementById('next').addEventListener('click', () => go(cur + 1));
document.getElementById('prev').addEventListener('click', () => go(cur - 1));

// Fullscreen
function toggleFS() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(() => {});
  } else {
    document.exitFullscreen();
  }
}
document.getElementById('fs-btn').addEventListener('click', toggleFS);

// Touch/swipe
let touchX = 0;
document.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, { passive: true });
document.addEventListener('touchend', e => {
  const dx = e.changedTouches[0].clientX - touchX;
  if (Math.abs(dx) > 50) go(dx < 0 ? cur + 1 : cur - 1);
}, { passive: true });

// Auto-hide nav
let hideTimer;
function showNav() {
  nav.classList.remove('hidden');
  clearTimeout(hideTimer);
  hideTimer = setTimeout(() => nav.classList.add('hidden'), 2000);
}
document.addEventListener('mousemove', showNav);
document.addEventListener('touchstart', showNav, { passive: true });
document.addEventListener('keydown', showNav);
showNav();
```

## Per-Slide Timelines (Integration Point)

Each slide can have a GSAP timeline attached to `slide._tl`. The navigation system
automatically calls `.restart()` when entering and `.pause(0)` when leaving.

Example — attaching a timeline to a slide:

```javascript
// After DOM is ready, set up per-slide animations
const slide3 = document.querySelector('[data-slide="3"]');
slide3._tl = gsap.timeline({ paused: true })
  .from(slide3.querySelector('h2'), { y: 40, opacity: 0, duration: 0.6, ease: 'power3.out' })
  .from(slide3.querySelectorAll('.item'), { y: 30, opacity: 0, stagger: 0.1, duration: 0.5 }, '-=0.3');

// For the initial active slide, play its timeline on load
if (slides[cur]._tl) slides[cur]._tl.play();
```

## Reduced Motion

Wrap all GSAP setup in a matchMedia check:

```javascript
const mm = gsap.matchMedia();
mm.add('(prefers-reduced-motion: no-preference)', () => {
  // All timeline setup goes here
  // When reduced motion is preferred, slides show content instantly (no animation)
});
```

## Hash Navigation

Users can share links like `presentation.html#5` to jump to slide 5.
The `go()` function updates the hash on every navigation.
`hashchange` listener (optional — add if needed):

```javascript
window.addEventListener('hashchange', () => {
  const idx = parseInt(location.hash.replace('#', ''), 10) - 1;
  if (idx >= 0 && idx < slides.length && idx !== cur) go(idx);
});
```
