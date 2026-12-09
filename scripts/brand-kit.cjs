#!/usr/bin/env node
/**
 * Brand kit: regenerates the W logo, the favicon, the touch icon, the mascot and the social ads.
 *
 *   npm run brand
 *
 * Writes:
 *   public/favicon.svg, public/apple-touch-icon.png         the W on an ink tile
 *   docs/brand/logo-w.svg, logo-w-paper.svg, logo-w-tile.svg, logo-w-1024.png, avatar-512.png
 *   docs/brand/mascot.svg, mascot-1024.png                   the Wayfarer, from the `mascot` sprite in voxel.tsx
 *   docs/brand/ad-square-1080x1080.png, ad-landscape-1200x628.png, ad-story-1080x1920.png
 *
 * The SVGs need nothing but Node. The PNGs are screenshots, so the `playwright` package and its Chromium must
 * be resolvable (pre-installed in Claude cloud sessions; locally: `npm i --no-save playwright && npx playwright
 * install chromium`). Without it the script writes the SVGs and says which PNGs it skipped.
 *
 * Change the logo here (W_* constants), the mascot in src/components/drawings/voxel.tsx (sprite + materials),
 * and the ad copy below (it mirrors src/content/copy.ts: keep them identical).
 */
const fs = require('fs');
const path = require('path');

const repo = path.resolve(__dirname, '..');
const out = (...p) => path.join(repo, ...p);
const fx = (n) => +n.toFixed(2);
const pts = (p) => p.map((q) => q.map(fx).join(',')).join(' ');

const C = { ink: '#0d0b0a', ink3: '#2e241c', paper: '#fbf6f1', muted: '#cbb29c', ember: '#d77757' };

/* ---------------------------------------------------------------- the W logo */

// The W is a centreline with sharp mitred joints, cut flat at the top and split into four faceted strokes
// (alternate strokes take the second tone). A pennant flies from the right arm: the wayfarer's flag.
const W_LINE = [
  [10, 22],
  [29, 82],
  [48, 44],
  [67, 82],
  [86, 22],
];
const W_STROKE = 14;
const W_TOP = 22;

function wFacets() {
  const norm = (v) => {
    const l = Math.hypot(v[0], v[1]);
    return [v[0] / l, v[1] / l];
  };
  const segs = W_LINE.slice(0, -1).map((a, i) => {
    const b = W_LINE[i + 1];
    const d = norm([b[0] - a[0], b[1] - a[1]]);
    const h = W_STROKE / 2;
    return { d, L: [a[0] - d[1] * h, a[1] + d[0] * h], R: [a[0] + d[1] * h, a[1] - d[0] * h] };
  });
  const cross = (p, d, q, e) => {
    const t = ((q[0] - p[0]) * e[1] - (q[1] - p[1]) * e[0]) / (d[0] * e[1] - d[1] * e[0]);
    return [p[0] + d[0] * t, p[1] + d[1] * t];
  };
  const atTop = (p, d) => [p[0] + d[0] * ((W_TOP - p[1]) / d[1]), W_TOP];
  return segs.map((s, i) => {
    const prev = segs[i - 1];
    const next = segs[i + 1];
    const L0 = prev ? cross(prev.L, prev.d, s.L, s.d) : atTop(s.L, s.d);
    const R0 = prev ? cross(prev.R, prev.d, s.R, s.d) : atTop(s.R, s.d);
    const L1 = next ? cross(s.L, s.d, next.L, next.d) : atTop(s.L, s.d);
    const R1 = next ? cross(s.R, s.d, next.R, next.d) : atTop(s.R, s.d);
    return [L0, L1, R1, R0];
  });
}

const FACETS = wFacets();
const armTop = Math.max(...FACETS[3].map((p) => (p[1] === W_TOP ? p[0] : -Infinity)));
const PENNANT = [
  [armTop, W_TOP],
  [armTop, W_TOP - 20],
  [armTop + 17.7, W_TOP - 10],
];
const allPts = [...FACETS.flat(), ...PENNANT];
const BOX = {
  x: Math.min(...allPts.map((p) => p[0])),
  y: Math.min(...allPts.map((p) => p[1])),
  x2: Math.max(...allPts.map((p) => p[0])),
  y2: Math.max(...allPts.map((p) => p[1])),
};
BOX.w = BOX.x2 - BOX.x;
BOX.h = BOX.y2 - BOX.y;

/** the W's shapes; tones: [stroke, alternate stroke, pennant] */
const wShapes = ([a, b, p]) =>
  FACETS.map((f, i) => `<polygon points="${pts(f)}" fill="${i % 2 ? b : a}"/>`).join('') + `<polygon points="${pts(PENNANT)}" fill="${p}"/>`;

const logo = (tones, pad = 4) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${fx(BOX.x - pad)} ${fx(BOX.y - pad)} ${fx(BOX.w + pad * 2)} ${fx(BOX.h + pad * 2)}">${wShapes(tones)}</svg>\n`;

/** the W centred on a rounded ink tile of n×n */
const tile = (n, fill = 0.66) => {
  const k = (n * fill) / Math.max(BOX.w, BOX.h);
  const ox = (n - BOX.w * k) / 2 - BOX.x * k;
  const oy = (n - BOX.h * k) / 2 - BOX.y * k;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}"><rect width="${n}" height="${n}" rx="${fx(n * 0.22)}" fill="${C.ink}"/><g transform="translate(${fx(ox)} ${fx(oy)}) scale(${k.toFixed(4)})">${wShapes([C.paper, C.muted, C.ember])}</g></svg>\n`;
};

/* ---------------------------------------------------------------- the mascot (from voxel.tsx) */

const voxelSrc = fs.readFileSync(out('src/components/drawings/voxel.tsx'), 'utf8');
const sprite = (name) => {
  const m = voxelSrc.match(new RegExp(`\\n  ${name}: \\[([\\s\\S]*?)\\],`));
  if (!m) throw new Error(`sprite ${name} not found in voxel.tsx`);
  return [...m[1].matchAll(/'([^']*)'/g)].map((x) => x[1]);
};
const MAT = {};
for (const m of voxelSrc.matchAll(/\n  (\w): \{ front: '(#\w+)', top: '(#\w+)', side: '(#\w+)' \}/g)) MAT[m[1]] = [m[2], m[3], m[4]];
const U = 10;
const D = 3.6;

function voxelSvg(rows) {
  const at = (r, c) => (rows[r] || '')[c] || '.';
  let faces = '';
  let fronts = '';
  rows.forEach((row, r) =>
    [...row].forEach((ch, c) => {
      const m = MAT[ch];
      if (!m) return;
      const x = c * U;
      const y = D + r * U;
      if (!MAT[at(r - 1, c)]) faces += `<path d="M${x} ${y}l${D} ${-D}h${U}l${-D} ${D}z" fill="${m[1]}"/>`;
      if (!MAT[at(r, c + 1)]) faces += `<path d="M${x + U} ${y}l${D} ${-D}v${U}l${-D} ${D}z" fill="${m[2]}"/>`;
      fronts += `<rect x="${x}" y="${y}" width="${U + 0.35}" height="${U + 0.35}" fill="${m[0]}"/>`;
    }),
  );
  const w = Math.max(...rows.map((r) => r.length)) * U + D;
  const h = rows.length * U + D;
  return { w, h, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges">${faces}${fronts}</svg>\n` };
}
const mascot = voxelSvg(sprite('mascot'));

/* ---------------------------------------------------------------- write the SVGs */

const write = (p, s) => {
  fs.writeFileSync(out(p), s);
  console.log('  wrote', p);
};
fs.mkdirSync(out('docs/brand'), { recursive: true });
write('public/favicon.svg', tile(64));
write('docs/brand/logo-w.svg', logo([C.ink, C.ink3, C.ember]));
write('docs/brand/logo-w-paper.svg', logo([C.paper, C.muted, C.ember]));
write('docs/brand/logo-w-tile.svg', tile(512));
write('docs/brand/mascot.svg', mascot.svg);

/* ---------------------------------------------------------------- the PNGs (ads use the exact copy from copy.ts) */

const COPY = {
  h1: 'AI Red Team, for AI Startups.',
  sub: 'Close your next deal with confidence. Your AI Agents won’t go rogue.',
  cta: 'Join the Founders Waitlist',
  eyebrow: 'Private MVP cohort now open',
  tagline: 'Agentic security for agentic AI',
  slogan: 'Protect agents, and everything they touch.',
  wordmark: 'Wayfarers',
};

let chromium;
try {
  ({ chromium } = require('playwright'));
} catch {
  console.log('\nplaywright not found: SVGs written, PNGs skipped (apple-touch-icon, logo-w-1024, avatar-512, mascot-1024, ads).');
  process.exit(0);
}

const font = (f) => 'data:font/woff2;base64,' + fs.readFileSync(out('node_modules', f)).toString('base64');
const fonts = `@font-face{font-family:Inter;src:url(${font('@fontsource-variable/inter-tight/files/inter-tight-latin-wght-normal.woff2')});font-weight:100 900}
@font-face{font-family:Mono;src:url(${font('@fontsource-variable/geist-mono/files/geist-mono-latin-wght-normal.woff2')});font-weight:100 900}
@font-face{font-family:Play;src:url(${font('@fontsource/playfair-display/files/playfair-display-latin-700-normal.woff2')});font-weight:700}`;
const aurora = 'linear-gradient(100deg,#d77757 0%,#f2b394 30%,#fbeee6 55%,#d6aad6 80%,#e8826e 100%)';
// the obsidian mascot needs light behind it on ink: a soft aurora glow
const glow = (size) =>
  `<div style="position:absolute;left:50%;top:52%;width:${size}px;height:${size}px;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(closest-side,rgba(242,179,148,.55),rgba(215,119,87,.28) 45%,rgba(214,170,214,.12) 70%,transparent)"></div>`;
const mascotAt = (width, withGlow) =>
  `<div style="position:relative;width:${width}px">${withGlow ? glow(width * 1.7) : ''}<div style="position:relative">${mascot.svg}</div></div>`;
const brandRow = (size, dark) =>
  `<div style="display:flex;align-items:center;gap:${size * 0.4}px"><div style="width:${size * 1.15}px">${logo(dark ? [C.paper, C.muted, C.ember] : [C.ink, C.ink3, C.ember], 0)}</div><span class="word" style="font-size:${size}px;color:${dark ? C.paper : C.ink}">${COPY.wordmark}</span></div>`;
const field = (h, opacity = 1) => `<canvas class="f" style="height:${h}px;opacity:${opacity}"></canvas>`;
const fieldScript = `<script>for(const c of document.querySelectorAll('canvas.f')){const r=c.getBoundingClientRect();c.width=r.width*2;c.height=r.height*2;const x=c.getContext('2d');x.scale(2,2);
const s=12;for(let j=0;j<r.height/s+1;j++)for(let i=0;i<r.width/s+1;i++){const X=i*s+(j%2?s/2:0),Y=j*s,nx=X/r.width,ny=Y/r.height;
const w=.5+.25*Math.sin(nx*7+1)*Math.cos(ny*5)+.25*Math.sin((nx+ny)*9-.6);const v=w*ny*ny*(3-2*ny)*.9;if(v<.03)continue;
x.fillStyle='rgb(215,119,87)';x.beginPath();x.arc(X,Y,s*.72*Math.min(1,v),0,7);x.fill();}}</script>`;
const page = (w, h, body) => `<!doctype html><html><head><style>${fonts}
*{box-sizing:border-box;margin:0}body{width:${w}px;height:${h}px;overflow:hidden;font-family:Inter;position:relative}
.word{font-family:Play;font-weight:700;letter-spacing:-.01em}.eye{font-family:Mono;text-transform:uppercase;letter-spacing:.08em}
.cta{display:inline-flex;align-items:center;gap:14px;border-radius:999px;font-weight:600;letter-spacing:-.01em}
.chip{display:grid;place-items:center;border-radius:50%;background:${aurora}}
mark{background:linear-gradient(100deg,#f7dcd0,#fbe6da 40%,#f1e2f1);color:inherit;padding:0 .08em}
canvas.f{position:absolute;left:0;right:0;bottom:0;width:100%}
</style></head><body>${body}${fieldScript}</body></html>`;
const arrow = (n, bg, fg) =>
  `<span class="chip" style="width:${n}px;height:${n}px${bg ? `;background:${bg}` : ''}"><svg width="${n * 0.5}" height="${n * 0.5}" viewBox="0 0 16 16"><path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="${fg}" stroke-width="1.8"/></svg></span>`;

const ads = {
  'ad-square-1080x1080': [
    1080,
    1080,
    `<div style="background:${C.paper};width:100%;height:100%;padding:76px">
    ${brandRow(44, false)}
    <div class="eye" style="margin-top:70px;font-size:20px;color:#5e4e42">${COPY.eyebrow}</div>
    <h1 style="margin-top:22px;font-size:96px;line-height:.95;letter-spacing:-.045em;font-weight:600;color:${C.ink};max-width:600px">AI Red Team, for <mark style="white-space:nowrap">AI Startups.</mark></h1>
    <p style="margin-top:30px;font-size:30px;line-height:1.35;color:#5e4e42;max-width:560px;font-weight:500">${COPY.sub}</p>
    <div class="cta" style="margin-top:44px;background:${C.ink};color:${C.paper};font-size:28px;padding:22px 22px 22px 38px">${COPY.cta} ${arrow(48, null, C.ink)}</div>
    <div style="position:absolute;right:80px;bottom:240px">${mascotAt(300, false)}</div>
    <div style="position:absolute;left:0;right:0;bottom:0;height:190px;background:${C.ink}">${field(190)}</div></div>`,
  ],
  'ad-landscape-1200x628': [
    1200,
    628,
    `<div style="background:${C.ink};width:100%;height:100%;padding:60px 64px;color:${C.paper}">
    ${brandRow(36, true)}
    <h1 style="margin-top:46px;font-size:74px;line-height:.98;letter-spacing:-.045em;font-weight:600;max-width:640px">${COPY.tagline}</h1>
    <p class="eye" style="margin-top:24px;font-size:17px;color:${C.muted}">${COPY.slogan}</p>
    <div class="cta" style="margin-top:40px;background:${aurora};color:${C.ink};font-size:23px;padding:16px 16px 16px 30px">${COPY.cta} ${arrow(40, C.ink, C.paper)}</div>
    <div style="position:absolute;right:110px;top:84px">${mascotAt(290, true)}</div>
    ${field(150, 0.75)}</div>`,
  ],
  'ad-story-1080x1920': [
    1080,
    1920,
    `<div style="background:${C.ink};width:100%;height:100%;padding:110px 86px;color:${C.paper};text-align:center">
    <div style="display:flex;justify-content:center">${brandRow(56, true)}</div>
    <div style="margin:130px auto 0;width:470px">${mascotAt(470, true)}</div>
    <h1 style="margin-top:110px;font-size:104px;line-height:.96;letter-spacing:-.045em;font-weight:600">AI Red Team,<br>for AI Startups.</h1>
    <p class="eye" style="margin-top:36px;font-size:24px;color:${C.muted}">${COPY.tagline}</p>
    <div class="cta" style="margin-top:64px;background:${aurora};color:${C.ink};font-size:34px;padding:26px 26px 26px 46px">${COPY.cta} ${arrow(58, C.ink, C.paper)}</div>
    ${field(360, 0.8)}</div>`,
  ],
};

(async () => {
  const browser = await chromium.launch();
  const shot = async (w, h, html, file, transparent = false) => {
    const p = await browser.newPage({ viewport: { width: w, height: h } });
    await p.setContent(html, { waitUntil: 'load' });
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(200);
    await p.screenshot({ path: out(file), omitBackground: transparent });
    await p.close();
    console.log('  wrote', file);
  };
  const bare = (n, svg) => `<body style="margin:0;width:${n}px;height:${n}px">${svg.replace('<svg ', `<svg width="${n}" height="${n}" `)}</body>`;
  await shot(180, 180, bare(180, tile(180)), 'public/apple-touch-icon.png');
  await shot(1024, 1024, bare(1024, tile(1024)), 'docs/brand/logo-w-1024.png');
  await shot(512, 512, bare(512, tile(512)), 'docs/brand/avatar-512.png');
  const mw = Math.round((1024 * 0.86 * mascot.w) / mascot.h);
  await shot(1024, 1024, `<body style="margin:0;background:transparent;display:grid;place-items:center;width:1024px;height:1024px"><div style="width:${mw}px">${mascot.svg}</div></body>`, 'docs/brand/mascot-1024.png', true);
  for (const [name, [w, h, body]] of Object.entries(ads)) await shot(w, h, page(w, h, body), `docs/brand/${name}.png`);
  await browser.close();
})();
