// Sparrow, the chapter films in the style of the opening ("Thirteen Steps"): "The vigil" (chapter 3),
// "Thursday, 23:33" (chapter 4) and "For whoever listens" (the finale). Painted layers, saved as WebP.
// Run: node tools/art/paint.mjs tools/art/scenes/sparrow-films.js cases/sparrow/assets/art
// Low-key, warm tungsten and candle against night blue, one accent: Lamplight violet #7a5cff. No country markers.
/* global rng, lerp, clamp, canvas, rgba, mix, fbm, contrast, tintMask, path, fillPoly, lg, rg, glow, atop, blurred, blurAll, texture, bloom, dither, TAU */

const W = 1152;
const H = 2048;
const UI = '-apple-system, "SF Pro Text", "Helvetica Neue", "Liberation Sans", Arial, sans-serif';
const CANDLE = '#ffb050';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** A head-and-shoulders silhouette seen from behind or front, rim-lit from one side. */
function bust(ctx, x, y, s, { col = '#07050a', rim = CANDLE, rimA = 0.5, side = 1, hair = 0 } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.ellipse(0, -150, 62 + hair * 10, 76 + hair * 14, 0, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-170, 120);
  ctx.quadraticCurveTo(-165, -40, -40, -60);
  ctx.lineTo(40, -60);
  ctx.quadraticCurveTo(165, -40, 170, 120);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-36, -100, 72, 50);
  // rim light along one edge of the head and shoulder
  ctx.strokeStyle = rgba(rim, rimA);
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(0, -150, 62 + hair * 10, 76 + hair * 14, 0, side > 0 ? -1.3 : Math.PI + 0.2, side > 0 ? -0.2 : Math.PI + 1.3);
  ctx.stroke();
  ctx.beginPath();
  if (side > 0) {
    ctx.moveTo(40, -58);
    ctx.quadraticCurveTo(160, -40, 168, 60);
  } else {
    ctx.moveTo(-40, -58);
    ctx.quadraticCurveTo(-160, -40, -168, 60);
  }
  ctx.stroke();
  ctx.restore();
}

/* ------------------------------------------------------------------ The vigil (chapter 3) */

// Lamplight's night room, Monday night, filmed on Pim's phone from the back: candles on every desk, mourners'
// heads, Ruth's photo on an easel at the front, Daniel speaking beside it (his own layer).
const VG = { easel: { x: 760, y: 820, w: 250, h: 320 }, horizon: 1000 };

function vigilRoom(ctx) {
  // the back wall: dark plaster, the line's lamp logo painted large and faint, a window of night
  ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, '#0b0807'], [0.45, '#17100c'], [0.6, '#1d140e'], [1, '#080605']]);
  ctx.fillRect(0, 0, W, H);
  // window on the river at the left, rain, a few far lights
  ctx.fillStyle = lg(ctx, 0, 300, 0, 820, [[0, '#0a0f1c'], [1, '#141a2a']]);
  ctx.fillRect(70, 320, 330, 480);
  const r = rng(301);
  for (let k = 0; k < 18; k++) glow(ctx, 90 + r() * 290, 640 + r() * 140, 10 + r() * 12, r() < 0.7 ? '#ffb468' : '#a8c0ff', 0.4);
  ctx.fillStyle = '#060505';
  ctx.fillRect(225, 320, 14, 480);
  ctx.fillRect(70, 550, 330, 12);
  ctx.strokeStyle = '#060505';
  ctx.lineWidth = 18;
  ctx.strokeRect(70, 320, 330, 480);
  // the lamp logo, painted on the wall in violet, half lost in the dark
  ctx.save();
  ctx.globalAlpha = 0.34;
  ctx.fillStyle = '#7a5cff';
  fillPoly(ctx, [[835, 380], [935, 380], [965, 470], [805, 470]], '#7a5cff');
  ctx.fillRect(877, 470, 16, 90);
  ctx.fillRect(840, 560, 90, 14);
  ctx.font = `700 46px ${UI}`;
  ctx.textAlign = 'center';
  ctx.fillText('LAMPLIGHT', 885, 650);
  ctx.restore();
  // the easel with Ruth's photo, out of focus: warm portrait, light hair, grey jumper
  {
    const { x, y, w, h } = VG.easel;
    ctx.strokeStyle = '#1a110a';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.5, y - 40);
    ctx.lineTo(x + w * 0.1, y + h + 330);
    ctx.moveTo(x + w * 0.5, y - 40);
    ctx.lineTo(x + w * 0.9, y + h + 330);
    ctx.stroke();
    const ph = canvas(w, h);
    const p = ph.getContext('2d');
    p.fillStyle = lg(p, 0, 0, 0, h, [[0, '#c9a878'], [1, '#8a6a48']]);
    p.fillRect(0, 0, w, h);
    p.fillStyle = '#a88850';
    p.beginPath();
    p.ellipse(w * 0.5, h * 0.42, w * 0.3, h * 0.36, 0, 0, TAU);
    p.fill();
    p.fillStyle = '#e6c2a2';
    p.beginPath();
    p.ellipse(w * 0.5, h * 0.42, w * 0.18, h * 0.22, 0, 0, TAU);
    p.fill();
    p.fillStyle = '#9a9aa2';
    p.beginPath();
    p.ellipse(w * 0.5, h * 1.02, w * 0.46, h * 0.32, 0, 0, TAU);
    p.fill();
    ctx.fillStyle = '#e9e2d4';
    ctx.fillRect(x - 14, y - 14, w + 28, h + 28);
    ctx.save();
    ctx.filter = 'blur(9px)';
    ctx.drawImage(ph, x, y);
    ctx.restore();
    // flowers at its foot
    for (let k = 0; k < 14; k++) glow(ctx, x + r() * w, y + h + 60 + r() * 60, 22 + r() * 16, r() < 0.5 ? '#e8e0f0' : '#9a7cff', 0.35);
  }
  // rows of desks with candles running back to the wall, and the mourners' heads filling the lower third
  const candles = [];
  for (let row = 0; row < 4; row++) {
    const y = 1080 + row * 130;
    const k = 0.55 + row * 0.2;
    ctx.fillStyle = mix('#2a1c12', '#140d09', row / 4);
    ctx.fillRect(-20, y, W + 40, 26 * k);
    for (let c = 0; c < 6 + row; c++) candles.push([((c + 0.5 + r() * 0.4) / (6 + row)) * W, y - 4, k]);
  }
  for (const [x, y, k] of candles) {
    ctx.fillStyle = '#efe4cc';
    ctx.fillRect(x - 6 * k, y - 34 * k, 12 * k, 34 * k);
    glow(ctx, x, y - 44 * k, 9 * k, '#fff3d0', 1);
    glow(ctx, x, y - 40 * k, 70 * k, CANDLE, 0.4);
    glow(ctx, x, y + 10, 160 * k, '#ff9a40', 0.12, 'lighter', 0.4);
  }
  // mourners, backs to us, three ranks, the nearer ones softer (the phone focuses on the front)
  for (const [y, sc, n, a, bl] of [[1290, 0.7, 7, 0.22, 1.5], [1480, 0.95, 6, 0.26, 3], [1760, 1.35, 4, 0.3, 6]]) {
    const layer = canvas(W, H);
    const lx = layer.getContext('2d');
    for (let k = 0; k < n; k++) {
      const x = ((k + 0.5) / n) * W + (r() - 0.5) * 90;
      bust(lx, x, y + (r() - 0.5) * 30, sc * (0.9 + r() * 0.2), { rimA: a, side: x < W / 2 ? 1 : -1, hair: r() < 0.5 ? 1 : 0 });
    }
    ctx.save();
    ctx.filter = `blur(${bl}px)`;
    ctx.drawImage(layer, 0, 0);
    ctx.restore();
  }
  ctx.fillStyle = '#050304';
  ctx.fillRect(0, 1880, W, H);
  texture(ctx, contrast(fbm(W, H, { scale: 20, octaves: 3, seed: 303 }), 1.8), 'overlay', 0.08);
  dither(ctx, 6, 304);
}

/** Daniel at the front beside the easel: dark jacket, open collar, back-lit by the candles, face mostly in shadow. */
function vigilDaniel(ctx) {
  ctx.save();
  ctx.translate(560, 700);
  ctx.scale(0.82, 0.82);
  const skin = '#3a271d';
  // jacket: shoulders, arms hanging; the rows of heads hide him from the waist down
  ctx.fillStyle = lg(ctx, -160, 0, 160, 0, [[0, '#0a090c'], [0.6, '#141218'], [1, '#08070a']]);
  ctx.beginPath();
  ctx.moveTo(-150, 760);
  ctx.lineTo(-160, 300);
  ctx.quadraticCurveTo(-158, 150, -60, 128);
  ctx.lineTo(60, 128);
  ctx.quadraticCurveTo(158, 150, 160, 300);
  ctx.lineTo(150, 760);
  ctx.closePath();
  ctx.fill();
  // the fold of the lapels and the arms against the body
  ctx.strokeStyle = 'rgba(0,0,0,0.6)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-30, 130);
  ctx.lineTo(-8, 400);
  ctx.moveTo(30, 130);
  ctx.lineTo(8, 400);
  ctx.moveTo(-120, 260);
  ctx.quadraticCurveTo(-110, 500, -118, 760);
  ctx.moveTo(120, 260);
  ctx.quadraticCurveTo(110, 500, 118, 760);
  ctx.stroke();
  // shirt in the open collar, catching a little light
  fillPoly(ctx, [[-30, 128], [30, 128], [0, 230]], '#4a4650');
  // neck and head; short dark hair, greying at the temple
  ctx.fillStyle = skin;
  ctx.fillRect(-26, 70, 52, 70);
  ctx.beginPath();
  ctx.ellipse(0, 10, 54, 70, 0, 0, TAU);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 10, 54, 70, 0, 0, TAU);
  ctx.clip();
  // soft modelling: brow and eye sockets in shadow, the nose's shadow, the lit right cheek and jaw from below
  blurred(ctx, 9, (x) => {
    x.setTransform(ctx.getTransform());
    x.fillStyle = 'rgba(0,0,0,0.55)';
    x.fillRect(-60, -14, 120, 26);
    x.fillStyle = 'rgba(0,0,0,0.4)';
    x.fillRect(-10, 0, 14, 44);
    x.fillRect(-22, 52, 44, 8);
    x.fillStyle = 'rgba(0,0,0,0.6)';
    x.fillRect(-60, -70, 50, 160);
    glow(x, 36, 52, 46, '#ffb070', 0.32);
    glow(x, 12, 70, 30, '#ffb070', 0.18);
  });
  ctx.restore();
  blurred(ctx, 2.5, (x) => {
    x.setTransform(ctx.getTransform());
    x.fillStyle = '#121010';
    x.beginPath();
    x.ellipse(0, -14, 58, 58, 0, Math.PI * 1.04, TAU * 0.98);
    x.quadraticCurveTo(30, -40, 0, -36);
    x.quadraticCurveTo(-30, -40, -57, -24);
    x.fill();
  });
  ctx.fillStyle = '#4a4542';
  ctx.fillRect(41, -20, 10, 30);
  // rim light from the candles behind him: hair, ear, shoulder
  ctx.strokeStyle = rgba('#ffc888', 0.55);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, 0, 58, 72, 0, -1.5, 0.15);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(60, 130);
  ctx.quadraticCurveTo(150, 150, 158, 290);
  ctx.stroke();
  ctx.strokeStyle = rgba('#ffc888', 0.25);
  ctx.beginPath();
  ctx.ellipse(0, 0, 58, 72, 0, Math.PI + 0.3, Math.PI + 1.0);
  ctx.stroke();
  ctx.restore();
  blurAll(ctx, 1.6);
}

/** Foreground: candle flames near the lens, along the bottom, big and soft (screen). */
function vigilCandles(ctx, w, h) {
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, w, h);
  const r = rng(305);
  for (let k = 0; k < 9; k++) {
    const x = r() * w, y = h * (0.84 + r() * 0.14), s = 30 + r() * 50;
    glow(ctx, x, y, s, '#ffd28a', 0.6);
    glow(ctx, x, y, s * 2.8, CANDLE, 0.22);
  }
  blurAll(ctx, 10);
}

/** Pim's phone camera, our own clean UI: red dot and time, thin frame corners. */
function vigilUi(ctx) {
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 4;
  const m = 70, L = 70;
  for (const [x, y, dx, dy] of [[m, m + 60, 1, 1], [W - m, m + 60, -1, 1], [m, H - m - 120, 1, -1], [W - m, H - m - 120, -1, -1]]) {
    ctx.beginPath();
    ctx.moveTo(x, y + dy * L);
    ctx.lineTo(x, y);
    ctx.lineTo(x + dx * L, y);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  roundRect(ctx, W / 2 - 110, 90, 220, 64, 18);
  ctx.fill();
  ctx.fillStyle = '#ff3b30';
  ctx.beginPath();
  ctx.arc(W / 2 - 66, 122, 13, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = `600 38px ${UI}`;
  ctx.fillText('00:41', W / 2 - 40, 136);
}

/* ------------------------------------------------------------------ Thursday, 23:33 (chapter 4) */

/** The recorder's file as a voice-recorder screen: one long blue waveform, the playhead at 23:33. */
function tapeWave(ctx) {
  ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, '#04060b'], [0.5, '#070b14'], [1, '#03040a']]);
  ctx.fillRect(0, 0, W, H);
  const r = rng(401);
  const cy = H * 0.5;
  const lvl = (t) => {
    // quiet hiss, the click at 23:31, two voices 23:32-23:33, then the fall
    let v = 0.04 + r() * 0.04;
    if (t > 0.16 && t < 0.18) v = 0.35;
    if (t > 0.3 && t < 0.62) v = 0.18 + 0.32 * Math.abs(Math.sin(t * 90)) * (0.5 + r() * 0.5);
    if (t > 0.66 && t < 0.78) v = 0.3 + r() * 0.6;
    return v;
  };
  const bars = 150, bw = W / bars;
  for (let k = 0; k < bars; k++) {
    const t = k / bars;
    const hh = lvl(t) * 520;
    const played = t < 0.55;
    ctx.fillStyle = played ? '#5aa0ff' : 'rgba(90,160,255,0.35)';
    roundRect(ctx, k * bw + 1.5, cy - hh / 2, bw - 3, Math.max(4, hh), 2);
    ctx.fill();
  }
  // playhead
  ctx.fillStyle = '#ff4a3a';
  ctx.fillRect(W * 0.55 - 2, cy - 330, 4, 660);
  ctx.beginPath();
  ctx.arc(W * 0.55, cy - 330, 12, 0, TAU);
  ctx.fill();
  glow(ctx, W * 0.5, cy, 700, '#3a7cff', 0.12);
  // header and time
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(230,238,255,0.85)';
  ctx.font = `600 44px ${UI}`;
  ctx.fillText('THU 10 DEC · hall.wav', W / 2, 520);
  ctx.fillStyle = '#e8f0ff';
  ctx.font = `300 120px ${UI}`;
  ctx.fillText('23:33', W / 2, cy + 470);
  ctx.fillStyle = 'rgba(230,238,255,0.5)';
  ctx.font = `400 36px ${UI}`;
  ctx.fillText('23:31', W * 0.18, cy + 300);
  ctx.fillText('23:50', W * 0.82, cy + 300);
  bloom(ctx, 12, 0.5, 0.45);
  dither(ctx, 4, 402);
}

/** The old blue tin by daylight, open: buttons, a key, and the small black recorder with its red light. */
function tapeTin(ctx, { night = false } = {}) {
  ctx.fillStyle = night ? '#060507' : lg(ctx, 0, 0, 0, H, [[0, '#4a4440'], [1, '#2a2622']]);
  ctx.fillRect(0, 0, W, H);
  // the shelf top: old painted wood
  ctx.fillStyle = night ? '#140f0c' : '#5a4a3a';
  ctx.fillRect(0, H * 0.32, W, H);
  texture(ctx, contrast(fbm(W, H, { scale: 120, octaves: 5, seed: 410, stretch: [4, 0.25] }), 1.3), 'overlay', 0.12);
  const cx = W / 2, cy = H * 0.56, rx = 430, ry = 300;
  // the tin: dented, rusted blue, seen from above, its lid set aside top right
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.filter = 'blur(30px)';
  ctx.beginPath();
  ctx.ellipse(cx + 30, cy + 60, rx + 20, ry + 30, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = night ? '#1c2a44' : '#2c4a78';
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU);
  ctx.fill();
  // rust and wear at the rim, a dent
  const r = rng(411);
  for (let k = 0; k < 60; k++) {
    const a = r() * TAU;
    glow(ctx, cx + Math.cos(a) * rx * (0.92 + r() * 0.08), cy + Math.sin(a) * ry * (0.92 + r() * 0.08), 10 + r() * 22, '#8a4a20', 0.35, 'source-over');
  }
  ctx.strokeStyle = night ? '#2a3a58' : '#4a6a9a';
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx - 14, ry - 12, 0, 0, TAU);
  ctx.stroke();
  ctx.strokeStyle = night ? 'rgba(200,210,240,0.2)' : 'rgba(220,230,255,0.45)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx - 6, ry - 6, 0, Math.PI * 1.1, Math.PI * 1.7);
  ctx.stroke();
  // inside
  ctx.fillStyle = night ? '#0a0d14' : '#1a2234';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 10, rx - 30, ry - 26, 0, 0, TAU);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, cy + 10, rx - 30, ry - 26, 0, 0, TAU);
  ctx.clip();
  // buttons
  for (let k = 0; k < 26; k++) {
    const x = cx + (r() - 0.5) * 700, y = cy + (r() - 0.5) * 460, s = 18 + r() * 22;
    if (Math.abs(x - cx - 60) < 170 && Math.abs(y - cy) < 110) continue;
    ctx.fillStyle = ['#b8a890', '#4a3a6a', '#8a2a2a', '#d8d0c0', '#2a3a2a', '#6a5a40'][k % 6];
    if (night) ctx.fillStyle = mix(ctx.fillStyle, '#000000', 0.6);
    ctx.beginPath();
    ctx.arc(x, y, s, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    for (const [dx, dy] of [[-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25], [0.25, 0.25]]) {
      ctx.beginPath();
      ctx.arc(x + dx * s, y + dy * s, s * 0.12, 0, TAU);
      ctx.fill();
    }
  }
  // an old key
  ctx.strokeStyle = night ? '#4a3a1a' : '#a8884a';
  ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.arc(cx - 230, cy + 120, 34, 0, TAU);
  ctx.moveTo(cx - 196, cy + 120);
  ctx.lineTo(cx - 60, cy + 150);
  ctx.stroke();
  ctx.restore();
  // the recorder: small, black, a grille, a tiny red light
  ctx.save();
  ctx.translate(cx + 60, cy - 10);
  ctx.rotate(-0.18);
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.filter = 'blur(10px)';
  roundRect(ctx, -140, -60, 300, 150, 30);
  ctx.fill();
  ctx.filter = 'none';
  ctx.fillStyle = lg(ctx, 0, -70, 0, 70, [[0, '#2a2a30'], [1, '#0c0c10']]);
  roundRect(ctx, -150, -70, 300, 140, 28);
  ctx.fill();
  ctx.fillStyle = '#060608';
  for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) {
    ctx.beginPath();
    ctx.arc(-100 + i * 22, -24 + j * 22, 5, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(200,210,230,0.35)';
  ctx.fillRect(40, -30, 80, 30);
  ctx.restore();
  // light: daylight from the fanlight for the chapter 4 shot; one warm lamp from the stairs for the night one
  if (night) {
    ctx.fillStyle = rg(ctx, cx - 200, cy - 500, 1500, [[0, 'rgba(0,0,0,0)'], [0.5, 'rgba(0,0,0,0.4)'], [1, 'rgba(0,0,0,0.9)']]);
    ctx.fillRect(0, 0, W, H);
    atop(ctx, (x) => glow(x, cx - 260, cy - 520, 900, '#ffae5e', 0.32, 'source-over', 0.9), 'lighter', 1);
  } else {
    atop(ctx, (x) => glow(x, cx - 300, cy - 600, 1400, '#cfd8ff', 0.25, 'source-over', 0.9), 'lighter', 1);
    ctx.fillStyle = rg(ctx, cx, cy, 1300, [[0, 'rgba(0,0,0,0)'], [0.6, 'rgba(0,0,0,0.3)'], [1, 'rgba(0,0,0,0.75)']]);
    ctx.fillRect(0, 0, W, H);
  }
  dither(ctx, 5, 412);
}

/** Ruth's hand setting the recorder in (its own layer, so it can withdraw): grey knitted cuff, the watch strap. */
function rtHand(ctx) {
  const cx = W / 2 + 60, cy = H * 0.56 - 10;
  const r = rng(420);
  ctx.save();
  ctx.translate(cx + 70, cy - 40);
  ctx.rotate(-0.75);
  const skin = '#8a6452';
  // fingers curled over the recorder's far edge, thumb on the near side
  ctx.fillStyle = skin;
  for (let k = 0; k < 4; k++) {
    roundRect(ctx, -250 + k * 8, -70 + k * 34, 190, 30, 15);
    ctx.fill();
  }
  roundRect(ctx, -170, 80, 150, 34, 17);
  ctx.fill();
  // back of the hand, the wrist
  ctx.beginPath();
  ctx.ellipse(10, 20, 150, 92, 0, 0, TAU);
  ctx.fill();
  ctx.fillRect(100, -50, 160, 130);
  // freckles, the knuckles' shadow
  ctx.fillStyle = 'rgba(70,35,18,0.45)';
  for (let k = 0; k < 16; k++) {
    ctx.beginPath();
    ctx.arc(-40 + r() * 170, -40 + r() * 110, 2.5 + r() * 3, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(-80, -70, 18, 170);
  // the watch strap at the wrist, then the grey cuff
  ctx.fillStyle = '#111116';
  ctx.fillRect(180, -64, 46, 158);
  ctx.fillStyle = '#5e5e66';
  ctx.fillRect(226, -110, 520, 250);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 9;
  for (let k = 236; k < 740; k += 22) {
    ctx.beginPath();
    ctx.moveTo(k, -110);
    ctx.lineTo(k + 6, 140);
    ctx.stroke();
  }
  ctx.restore();
  // lamplight from the stairs on the top of the hand, shadow underneath
  atop(ctx, (x) => {
    x.fillStyle = 'rgba(0,0,0,0.55)';
    x.fillRect(0, 0, W, H);
    glow(x, cx - 260, cy - 520, 1000, '#ffae5e', 0.45, 'lighter', 0.9);
  }, 'source-over', 1);
  blurAll(ctx, 1.5);
}

/** The recorder's little red light on its own (screen), so it can pulse. */
function tinLight(ctx) {
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, W, H);
  const cx = W / 2 + 60, cy = H * 0.56 - 10;
  const [x, y] = [cx + 95 * Math.cos(-0.18) - -40 * Math.sin(-0.18), cy + 95 * Math.sin(-0.18) + -40 * Math.cos(-0.18)];
  glow(ctx, x, y, 12, '#ffffff', 1);
  glow(ctx, x, y, 34, '#ff3020', 0.9);
  glow(ctx, x, y, 140, '#ff2010', 0.25);
}

/* ------------------------------------------------------------------ For whoever listens (finale) */

/** A phone in a violet case on a Lamplight desk at night, its screen the app's home: "Someone's still up." */
function rtLine(ctx) {
  ctx.fillStyle = '#050406';
  ctx.fillRect(0, 0, W, H);
  // desk top, warm from a lamp off frame left
  ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, '#1a110b'], [0.5, '#2a1a10'], [1, '#0e0906']]);
  ctx.fillRect(0, 0, W, H);
  texture(ctx, contrast(fbm(W, H, { scale: 150, octaves: 5, seed: 501, stretch: [0.15, 4] }), 1.6), 'overlay', 0.3);
  atop(ctx, (x) => glow(x, 80, 500, 1300, '#ffb468', 0.35, 'source-over', 0.9), 'lighter', 1);
  // a mug ring and a pen
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(220, 1620, 90, 0, TAU);
  ctx.stroke();
  ctx.strokeStyle = '#0c0a10';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(840, 1500);
  ctx.lineTo(1040, 1820);
  ctx.stroke();
  // the phone
  const cx = 560, cy = 1000, w = 500, h = 1000;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(0.06);
  ctx.save();
  ctx.filter = 'blur(28px)';
  ctx.fillStyle = 'rgba(0,0,0,0.8)';
  ctx.fillRect(-w / 2 + 30, -h / 2 + 40, w, h);
  ctx.restore();
  roundRect(ctx, -w / 2, -h / 2, w, h, 70);
  ctx.fillStyle = lg(ctx, -w / 2, 0, w / 2, 0, [[0, '#3a2a7a'], [0.1, '#6a50d8'], [0.5, '#5a44c0'], [0.9, '#3c2c88'], [1, '#22184a']]);
  ctx.fill();
  roundRect(ctx, -w / 2 + 24, -h / 2 + 24, w - 48, h - 48, 50);
  ctx.clip();
  ctx.fillStyle = lg(ctx, 0, -h / 2, 0, h / 2, [[0, '#211857'], [1, '#0c0a22']]);
  ctx.fillRect(-w / 2, -h / 2, w, h);
  glow(ctx, 0, -h * 0.08, 340, '#7a5cff', 0.4);
  // the lamp glyph, big
  ctx.fillStyle = '#f4f0ff';
  fillPoly(ctx, [[-70, -230], [70, -230], [110, -110], [-110, -110]], '#f4f0ff');
  ctx.fillRect(-10, -110, 20, 110);
  ctx.fillRect(-70, 0, 140, 16);
  glow(ctx, 0, -100, 160, '#fff2c8', 0.35);
  ctx.textAlign = 'center';
  ctx.font = `600 50px ${UI}`;
  ctx.fillText("Someone's still up.", 0, 150);
  ctx.fillStyle = 'rgba(244,240,255,0.6)';
  ctx.font = `400 32px ${UI}`;
  ctx.fillText('Lamplight · tonight 20:00', 0, 210);
  roundRect(ctx, -150, 340, 300, 80, 40);
  ctx.fillStyle = '#7a5cff';
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = `600 34px ${UI}`;
  ctx.fillText('Start shift', 0, 392);
  ctx.restore();
  dither(ctx, 5, 502);
}

/** The screen's violet light spilling on the desk (screen blend). */
function rtLineGlow(ctx, w, h) {
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, w, h);
  glow(ctx, w * 0.49, h * 0.49, w * 0.75, '#7a5cff', 0.35, 'lighter', 1.3);
}

const LAYERS = {
  sp_cs_vigil_room: { w: W, h: H, paint: vigilRoom },
  sp_cs_vigil_daniel: { w: W, h: H, paint: vigilDaniel },
  sp_cs_vigil_candles: { w: W / 2, h: H / 2, paint: vigilCandles },
  sp_cs_vigil_ui: { w: W, h: H, paint: vigilUi },
  sp_cs_tape_wave: { w: W, h: H, paint: tapeWave },
  sp_cs_tape_tin: { w: W, h: H, paint: (ctx) => tapeTin(ctx) },
  sp_cs_tape_light: { w: W / 2, h: H / 2, paint(ctx) { ctx.scale(0.5, 0.5); tinLight(ctx); } },
  sp_cs_rt_tin: { w: W, h: H, paint: (ctx) => tapeTin(ctx, { night: true }) },
  sp_cs_rt_hand: { w: W, h: H, paint: rtHand },
  sp_cs_rt_line: { w: W, h: H, paint: rtLine },
  sp_cs_rt_glow: { w: W / 2, h: H / 2, paint: rtLineGlow },
};
