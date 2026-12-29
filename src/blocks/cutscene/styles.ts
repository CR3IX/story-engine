/**
 * The cutscene block's styles, injected once on first use, so the block brings its own look
 * (it works in any shell, and Node tools can import the block without a CSS loader).
 * Everything that moves is transform / opacity (GPU); the frame keeps the cutscene's aspect inside any
 * screen, and what is left over is black: natural letterboxing.
 */
const CSS = `
.cs-stage {
  position: fixed;
  inset: 0;
  z-index: 1000;
  background: #000;
  display: grid;
  place-items: center;
  overflow: hidden;
  user-select: none;
  -webkit-user-select: none;
  -webkit-tap-highlight-color: transparent;
  touch-action: manipulation;
  cursor: pointer;
  color: #f3eee6;
  font-family: 'Archivo', system-ui, sans-serif;
}
.cs-stage.paused *,
.cs-stage.loading *,
.cs-stage.gate * {
  animation-play-state: paused !important;
}
.cs-frame {
  position: relative;
  aspect-ratio: var(--cs-aspect, 0.5625);
  width: min(100vw, calc(100vh * var(--cs-aspect, 0.5625)));
  width: min(100vw, calc(100dvh * var(--cs-aspect, 0.5625)));
  max-height: 100dvh;
  overflow: hidden;
  container-type: size;
  background: #000;
  contain: layout paint;
}
.cs-picture,
.cs-shot,
.cs-wobble,
.cs-layer,
.cs-black,
.cs-dip {
  position: absolute;
  inset: 0;
}
.cs-picture {
  overflow: hidden;
}
.cs-shot {
  overflow: hidden;
}
.cs-wobble,
.cs-layer,
.cs-box,
.cs-motion {
  will-change: transform;
  backface-visibility: hidden;
  transform-origin: 50% 50%;
}
.cs-wobble {
  inset: -3%;
}
.cs-exit {
  position: absolute;
  inset: 0;
  will-change: transform;
}
/* Whip pan: horizontal smear over both shots while they slide (a pre-baked gradient, no live blur). */
.cs-smear {
  position: absolute;
  inset: 0;
  opacity: 0;
  pointer-events: none;
  background:
    repeating-linear-gradient(0deg, rgba(255, 255, 255, 0.06) 0 1px, rgba(255, 255, 255, 0) 1px 5px),
    linear-gradient(90deg, rgba(0, 0, 0, 0.75), rgba(10, 12, 20, 0.35) 50%, rgba(0, 0, 0, 0.75));
}
.cs-soft,
.cs-haze {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
.cs-box {
  position: absolute;
}
.cs-motion,
.cs-motion > img,
.cs-fill {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.cs-motion > img {
  display: block;
  pointer-events: none;
}
.cs-black {
  background: #000;
  opacity: 0;
  z-index: 900;
  pointer-events: none;
}
.cs-dip {
  z-index: 890;
  pointer-events: none;
}
.cs-bar {
  position: absolute;
  left: 0;
  right: 0;
  background: #000;
  z-index: 950;
}
.cs-bar.top {
  top: 0;
}
.cs-bar.bottom {
  bottom: 0;
}

/* A soft shade under the subtitles while a line is on screen, so they read over any picture. */
.cs-scrim {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 34%;
  z-index: 960;
  pointer-events: none;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.62), rgba(0, 0, 0, 0.32) 45%, rgba(0, 0, 0, 0));
  opacity: 0;
  transition: opacity 0.6s ease;
}
.cs-scrim.on {
  opacity: 1;
}

/* Subtitles: always on, lower third, with a soft shadow instead of a box so the picture stays clean. */
.cs-subs {
  position: absolute;
  left: 7%;
  right: 7%;
  z-index: 980;
  display: flex;
  justify-content: center;
  pointer-events: none;
}
.cs-sub {
  margin: 0;
  text-align: center;
  font-size: clamp(15px, 4.6cqw, 26px);
  line-height: 1.38;
  font-weight: 500;
  text-wrap: balance;
  text-shadow: 0 1px 2px #000, 0 0 14px rgba(0, 0, 0, 0.9), 0 0 30px rgba(0, 0, 0, 0.6);
  animation: cs-subin 0.35s ease-out both;
}
.cs-who {
  display: block;
  font-size: 0.62em;
  letter-spacing: 0.24em;
  text-transform: uppercase;
  color: #e7c48a;
  margin-bottom: 0.3em;
  font-weight: 600;
}
@keyframes cs-subin {
  from {
    opacity: 0;
    transform: translate3d(0, 6px, 0);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

/* Title cards */
.cs-title {
  position: absolute;
  inset: 0;
  z-index: 970;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  pointer-events: none;
  padding: 0 8%;
  will-change: transform, opacity;
}
.cs-title.bottom {
  justify-content: flex-end;
  padding-bottom: 24%;
}
.cs-title.top {
  justify-content: flex-start;
  padding-top: 18%;
}
.cs-title.left {
  align-items: flex-start;
  text-align: left;
  justify-content: flex-end;
  padding-bottom: 26%;
}
.cs-title strong {
  font-family: 'Iowan Old Style', 'Palatino Linotype', Palatino, 'Book Antiqua', Georgia, 'DejaVu Serif', serif;
  font-weight: 400;
  text-shadow: 0 2px 24px rgba(0, 0, 0, 0.85);
}
.cs-title.main strong {
  font-size: clamp(30px, 10.5cqw, 72px);
  letter-spacing: 0.2em;
  text-transform: uppercase;
  line-height: 1.1;
  margin-right: -0.2em;
}
.cs-title.chapter strong {
  font-size: clamp(22px, 7cqw, 44px);
  letter-spacing: 0.06em;
}
.cs-title.place strong {
  font-family: 'Archivo', system-ui, sans-serif;
  font-size: clamp(12px, 3.4cqw, 18px);
  letter-spacing: 0.42em;
  text-transform: uppercase;
  font-weight: 600;
}
.cs-tkicker,
.cs-tsub {
  font-size: clamp(10px, 2.9cqw, 15px);
  letter-spacing: 0.4em;
  text-transform: uppercase;
  color: #d8b98a;
  margin: 0.9em 0;
  text-shadow: 0 1px 10px rgba(0, 0, 0, 0.9);
}
.cs-tsub {
  color: rgba(243, 238, 230, 0.75);
  letter-spacing: 0.28em;
}

/* On-screen typing (a typewriter caption, a phone screen) */
.cs-type {
  position: absolute;
  left: 8%;
  right: 8%;
  z-index: 975;
  font-family: 'Courier Prime', 'Courier New', 'DejaVu Sans Mono', monospace;
  font-size: clamp(13px, 4cqw, 22px);
  letter-spacing: 0.12em;
  text-transform: uppercase;
  text-shadow: 0 1px 8px rgba(0, 0, 0, 0.95);
  pointer-events: none;
  white-space: pre-wrap;
}
.cs-type.bottom {
  bottom: 24%;
}
.cs-type.top {
  top: 12%;
}
.cs-type.center {
  top: 46%;
  text-align: center;
}
.cs-type.left {
  bottom: 30%;
}
.cs-type i {
  display: inline-block;
  width: 0.55em;
  height: 1em;
  margin-left: 0.1em;
  vertical-align: -0.12em;
  background: currentColor;
  animation: cs-caret 0.9s steps(1) infinite;
}
.cs-type i.done {
  animation-duration: 0.6s;
}
@keyframes cs-caret {
  50% {
    opacity: 0;
  }
}

/* Loading, tap-to-play, paused */
.cs-veil,
.cs-pause {
  position: absolute;
  inset: 0;
  z-index: 1100;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  background: #000;
  text-align: center;
  padding: 24px;
}
.cs-pause {
  background: rgba(0, 0, 0, 0.62);
  backdrop-filter: blur(3px);
  -webkit-backdrop-filter: blur(3px);
  cursor: default;
}
.cs-pause-tip {
  font-size: 13px;
  color: #a89a86;
}
.cs-pause .cs-pause-skip {
  position: absolute;
  bottom: calc(env(safe-area-inset-bottom, 0px) + 7%);
  min-width: 0;
  font-size: 14px;
  padding: 10px 18px;
  opacity: 0.8;
}
.cs-pause .cs-pause-skip.armed {
  opacity: 1;
  border-color: #f3eee6;
  background: rgba(243, 238, 230, 0.14);
}
.cs-pause strong {
  letter-spacing: 0.4em;
  text-transform: uppercase;
  font-size: 13px;
  color: #d8b98a;
  margin-bottom: 6px;
}
.cs-kicker {
  font-size: 11px;
  letter-spacing: 0.4em;
  text-transform: uppercase;
  color: #a89a86;
}
.cs-veil-title {
  font-family: 'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, 'DejaVu Serif', serif;
  font-weight: 400;
  font-size: 26px;
  letter-spacing: 0.06em;
}
.cs-play {
  margin-top: 18px;
  padding: 12px 22px;
  border: 1px solid rgba(243, 238, 230, 0.45);
  border-radius: 999px;
  letter-spacing: 0.14em;
  font-size: 14px;
  animation: cs-breathe 2s ease-in-out infinite alternate;
}
@keyframes cs-breathe {
  from {
    opacity: 0.55;
  }
  to {
    opacity: 1;
  }
}
.cs-load {
  width: 120px;
  height: 2px;
  background: rgba(255, 255, 255, 0.15);
  margin-top: 16px;
  overflow: hidden;
}
.cs-load i {
  display: block;
  height: 100%;
  background: #e7c48a;
  transform-origin: 0 50%;
  transition: transform 0.25s ease-out;
}
.cs-btn {
  min-width: 200px;
  padding: 13px 22px;
  border-radius: 999px;
  border: 1px solid rgba(243, 238, 230, 0.4);
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 15px;
  letter-spacing: 0.06em;
  cursor: pointer;
}
.cs-btn.primary {
  background: #f3eee6;
  color: #111;
  border-color: #f3eee6;
}

/* Hold-to-skip */
.cs-skipwrap {
  position: absolute;
  top: max(14px, env(safe-area-inset-top));
  right: max(14px, env(safe-area-inset-right));
  z-index: 1050;
  display: flex;
  align-items: center;
  gap: 10px;
  transition: opacity 0.6s ease;
}
.cs-skipwrap.faded {
  opacity: 0.35;
}
.cs-skip {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px 8px 10px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.28);
  background: rgba(0, 0, 0, 0.45);
  color: #f3eee6;
  font: inherit;
  font-size: 13px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  cursor: pointer;
  touch-action: none;
}
.cs-skip svg {
  width: 22px;
  height: 22px;
  transform: rotate(-90deg);
}
.cs-skip circle {
  fill: none;
  stroke-width: 3;
}
.cs-skip .track {
  stroke: rgba(255, 255, 255, 0.22);
}
.cs-skip .ring {
  stroke: #f3eee6;
  stroke-dasharray: 100.6;
  stroke-dashoffset: 100.6;
  transition: stroke-dashoffset 0.12s linear;
}
.cs-skip.holding .ring {
  stroke-dashoffset: 0;
  transition: stroke-dashoffset 0.75s linear;
}
.cs-skiphint {
  font-size: 12px;
  letter-spacing: 0.08em;
  color: rgba(243, 238, 230, 0.85);
  text-shadow: 0 1px 6px #000;
}

/* Closing: the whole stage fades to black before it hands back to the game. */
.cs-endfade {
  position: absolute;
  inset: 0;
  z-index: 1200;
  background: #000;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.45s ease-in;
}
.cs-stage.ending .cs-endfade {
  opacity: 1;
}

/* Feed card: a replayable cutscene in the story */
.cs-card {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  max-width: 420px;
  margin: 6px auto;
  padding: 8px;
  border-radius: 14px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(0, 0, 0, 0.35);
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.cs-card:disabled {
  cursor: default;
}
.cs-card-thumb {
  position: relative;
  width: 64px;
  height: 64px;
  flex: none;
  border-radius: 10px;
  overflow: hidden;
  background: #000;
}
.cs-card-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.cs-card-thumb::after {
  content: '▶';
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  font-size: 18px;
  color: #fff;
  text-shadow: 0 1px 8px #000;
}
.cs-card-meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}
.cs-card-meta .k {
  font-size: 10px;
  letter-spacing: 0.3em;
  text-transform: uppercase;
  opacity: 0.6;
}
.cs-card-meta .s {
  font-size: 12px;
  opacity: 0.65;
}

@media (prefers-reduced-motion: reduce) {
  .cs-wobble {
    animation: none !important;
  }
}
`;

export function ensureStyles() {
  if (typeof document === 'undefined' || document.getElementById('cutscene-styles')) return;
  const el = document.createElement('style');
  el.id = 'cutscene-styles';
  el.textContent = CSS;
  document.head.appendChild(el);
}
