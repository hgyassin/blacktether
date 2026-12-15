#!/usr/bin/env node
/**
 * Layout map + transitions map of the live site (design references for docs/references/layout/).
 *
 *   npm run maps                      redraw both SVGs (+ PNGs) from docs/references/layout/measurements.json
 *   npm run maps -- --measure         re-measure first from a running `npm run preview` (http://localhost:4173)
 *
 * Writes docs/references/layout/blacktether-layout.svg|png and blacktether-transitions-map.svg|png.
 * The layout map draws every section at its measured size (desktop 1440×900 and phone 390×844); the transitions
 * map documents the motion system: the hero film timeline (from HeroWorkflow.tsx), page transitions and the
 * device matrix. Copy is read from src/content/copy.ts so the maps never drift from the site's wording.
 */
const fs = require('fs');
const path = require('path');

const repo = path.resolve(__dirname, '..');
const out = (...p) => path.join(repo, ...p);
const DIR = 'docs/references/layout';
const MEAS = out(DIR, 'measurements.json');

const C = {
  paper: '#FBF6F1', paper2: '#F5E6D8', paper3: '#EADBCB', muted: '#CBB29C', b400: '#A68C76',
  ink: '#0D0B0A', ink2: '#1A1410', ink3: '#2E241C', inkMuted: '#5E4E42',
  ember: '#D77757', ember4: '#E8957A', ember6: '#AD5034', peach: '#F2B394', cream: '#FBEEE6', lilac: '#D6AAD6', coral: '#E8826E',
};
const SANS = "'Inter Tight', 'Inter', 'Helvetica Neue', Arial, sans-serif";
const MONO = "'Geist Mono', ui-monospace, Menlo, monospace";
const SERIF = "'Playfair Display', Georgia, serif";
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const r1 = (n) => Math.round(n * 10) / 10;
/** a font size that keeps the longest line inside w (Inter Tight semibold ≈ 0.5em per character) */
const fit = (lines, w, size) => Math.min(size, w / (Math.max(...lines.map((l) => l.length)) * 0.5));

/* ------------------------------------------------------------------ copy, read from copy.ts */
const copySrc = fs.readFileSync(out('src/content/copy.ts'), 'utf8');
const grab = (re, fallback) => (copySrc.match(re) || [])[1] || fallback;
const COPY = {
  slogan: grab(/slogan:\s*'([^']+)'/, 'Protect agents, and the World.'),
  climax: grab(/headline:\s*'(Protect[^']+)'/, 'Protect AI Agents, and the World.'),
};

/* ------------------------------------------------------------------ svg helpers */
const T = (x, y, s, o = {}) =>
  `<text x="${r1(x)}" y="${r1(y)}" font-family="${o.f || SANS}" font-size="${o.size || 12}" font-weight="${o.w || 400}" fill="${o.fill || C.ink}"${o.anchor ? ` text-anchor="${o.anchor}"` : ''}${o.ls ? ` letter-spacing="${o.ls}"` : ''}${o.op ? ` opacity="${o.op}"` : ''}>${esc(s)}</text>`;
const R = (x, y, w, h, o = {}) =>
  `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}"${o.rx ? ` rx="${o.rx}"` : ''} fill="${o.fill || 'none'}"${o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw || 1}"` : ''}${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}${o.op ? ` opacity="${o.op}"` : ''}/>`;
const L = (x1, y1, x2, y2, o = {}) =>
  `<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" stroke="${o.stroke || C.ink}" stroke-width="${o.sw || 1}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}${o.op ? ` opacity="${o.op}"` : ''}/>`;
const eyebrow = (x, y, s, size, fill) => `${R(x, y - size * 0.78, size * 0.62, size * 0.62, { fill: C.ember })}${T(x + size, y, s.toUpperCase(), { f: MONO, size, fill, ls: 0.6 })}`;
const pill = (x, y, w, h, label, onInk, size) =>
  `${R(x, y, w, h, { rx: h / 2, fill: C.ink, stroke: onInk ? 'rgba(251,246,241,.35)' : null })}${T(x + h * 0.55, y + h * 0.64, label, { size, w: 600, fill: C.paper })}<circle cx="${r1(x + w - h / 2)}" cy="${r1(y + h / 2)}" r="${r1(h * 0.36)}" fill="url(#aurora)"/>`;
const DEFS = `<defs>
  <linearGradient id="aurora" x1="0" x2="1"><stop offset="0" stop-color="${C.ember}"/><stop offset=".3" stop-color="${C.peach}"/><stop offset=".55" stop-color="${C.cream}"/><stop offset=".8" stop-color="${C.lilac}"/><stop offset="1" stop-color="${C.coral}"/></linearGradient>
  <linearGradient id="auroraSoft" x1="0" x2="1"><stop offset="0" stop-color="#F7DCD0"/><stop offset=".45" stop-color="#FBE6DA"/><stop offset="1" stop-color="#F1E2F1"/></linearGradient>
  <pattern id="dotsInk" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.6" fill="${C.ink}"/></pattern>
  <pattern id="dotsEmber" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.5" fill="${C.ember}"/></pattern>
  <linearGradient id="fadeDown" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity="1"/></linearGradient>
  <linearGradient id="fadeUp" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity="1"/></linearGradient>
  <mask id="mDown" maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill="url(#fadeDown)"/></mask>
  <mask id="mUp" maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill="url(#fadeUp)"/></mask>
  <radialGradient id="orb"><stop offset=".55" stop-color="${C.ember}" stop-opacity="0"/><stop offset=".72" stop-color="${C.ember}" stop-opacity=".55"/><stop offset=".86" stop-color="${C.lilac}" stop-opacity=".45"/><stop offset="1" stop-color="${C.lilac}" stop-opacity="0"/></radialGradient>
  <marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${C.ember6}"/></marker>
</defs>`;

/* ------------------------------------------------------------------ one page frame, drawn from measurements */
function frame(m, vw, X, Y, k, mobile) {
  const s = (v) => v * k;
  const bx = (b, o) => (b ? R(X + s(b[0]), Y + s(b[1]), s(b[2]), s(b[3]), o) : '');
  const W = s(vw);
  let g = `<g>`;
  g += `<clipPath id="clip${vw}"><rect x="${X}" y="${Y}" width="${r1(W)}" height="${r1(s(m.total))}"/></clipPath><g clip-path="url(#clip${vw})">`;
  // sections
  for (const id of ['top', 'reality', 'value', 'cohort']) {
    const b = m.sec[id];
    g += bx(b, { fill: id === 'reality' || id === 'cohort' ? C.ink : C.paper });
  }
  // seams (canvases): 0 seam-down, 1 orb, 2 seam-up, 3 tall seam-down, 4 footer field
  const cv = m.canv;
  g += `<rect x="${X}" y="${r1(Y + s(cv[0][1]))}" width="${r1(W)}" height="${r1(s(cv[0][3]))}" fill="url(#dotsInk)" mask="url(#mDown)"/>`;
  g += `<circle cx="${r1(X + s(cv[1][0] + cv[1][2] / 2))}" cy="${r1(Y + s(cv[1][1] + cv[1][3] / 2))}" r="${r1(s(cv[1][2] / 2))}" fill="url(#orb)"/>`;
  g += `<rect x="${X}" y="${r1(Y + s(cv[2][1]))}" width="${r1(W)}" height="${r1(s(cv[2][3]))}" fill="url(#dotsInk)" mask="url(#mUp)"/>`;
  g += `<rect x="${X}" y="${r1(Y + s(cv[3][1]))}" width="${r1(W)}" height="${r1(s(cv[3][3]))}" fill="url(#dotsInk)" mask="url(#mDown)"/>`;
  g += `<rect x="${X}" y="${r1(Y + s(cv[4][1]))}" width="${r1(W)}" height="${r1(s(cv[4][3]))}" fill="url(#dotsEmber)" mask="url(#mDown)"/>`;
  // nav
  g += bx(m.nav, { fill: 'rgba(251,246,241,.92)' }) + L(X, Y + s(m.nav[3]), X + W, Y + s(m.nav[3]), { stroke: C.paper3 });
  g += T(X + s(mobile ? 20 : 64), Y + s(m.nav[3]) * 0.66, 'BlackTether', { f: SERIF, w: 700, size: Math.max(7, s(mobile ? 22 : 26)) });
  const c0 = m.ctas[0];
  g += pill(X + s(c0[0]), Y + s(c0[1]), s(c0[2]), s(c0[3]), mobile ? 'Join' : 'Join the Founders Waitlist', false, Math.max(4.5, s(c0[3]) * 0.34));
  // hero
  const sz = (b, f) => Math.max(5, s(b[3]) * f);
  g += eyebrow(X + s(m.eyebrow[0]), Y + s(m.eyebrow[1] + m.eyebrow[3] * 0.8), mobile ? 'Private MVP cohort now open' : 'Private MVP cohort now open — Accepting AI-Native Startup Founders', Math.max(4, s(mobile ? 12 : 13)), C.inkMuted);
  const h1 = m.h1;
  const h1lines = mobile ? ['AI Red Team, for', 'AI Startups.'] : ['AI Red Team,', 'for AI Startups.'];
  const h1size = fit(h1lines, s(h1[2]), (s(h1[3]) / 2) * 0.86);
  const cx = X + s(h1[0] + h1[2] / 2);
  {
    // the soft aurora highlighter behind "AI Startups." (second line)
    const line = h1lines[1];
    const lw = line.length * 0.47 * h1size;
    const start = mobile ? X + s(h1[0]) : cx - lw / 2;
    const pre = mobile ? 0 : 'for '.length * 0.47 * h1size;
    g += R(start + pre - 2, Y + s(h1[1]) + h1size * 1.18, lw - pre + 4, h1size * 0.92, { fill: 'url(#auroraSoft)' });
  }
  h1lines.forEach((l, i) => (g += T(mobile ? X + s(h1[0]) : cx, Y + s(h1[1]) + h1size * (0.92 + i * 1.02), l, { size: h1size, w: 600, ls: -h1size * 0.04, anchor: mobile ? null : 'middle' })));
  g += R(X + s(m.sub[0]), Y + s(m.sub[1]), s(m.sub[2]), s(m.sub[3]) * 0.38, { fill: C.paper3 }) + R(X + s(m.sub[0]), Y + s(m.sub[1] + m.sub[3] * 0.55), s(m.sub[2]) * 0.7, s(m.sub[3]) * 0.38, { fill: C.paper3 });
  const c1 = m.ctas[1];
  g += pill(X + s(c1[0]), Y + s(c1[1]), s(c1[2]), s(c1[3]), 'Join the Founders Waitlist', false, Math.max(4.5, s(c1[3]) * 0.3));
  g += T(X + s(m.trust[0] + m.trust[2] / 2), Y + s(m.trust[1] + Math.min(m.trust[3], 23) * 0.8), mobile ? 'No Code Changes • PII Masking • Pay Only for Verified' : 'No Code Changes • In-Memory PII Masking • Pay Only for Verified Vulnerabilities', { f: MONO, size: Math.max(4, s(12)), fill: C.inkMuted, anchor: 'middle' });
  const f = m.film;
  g += bx(f, { stroke: C.ember, dash: '4 3', sw: 1 });
  g += T(X + s(f[0] + f[2] / 2), Y + s(f[1] + f[3] / 2) - 6, 'HERO FILM (clear look)', { f: MONO, size: mobile ? 7 : 11, fill: C.ember6, anchor: 'middle', w: 600 });
  g += T(X + s(f[0] + f[2] / 2), Y + s(f[1] + f[3] / 2) + 9, mobile ? '360×520 stage' : 'a workflow → b PII → c graph → d report', { f: MONO, size: mobile ? 6 : 9, fill: C.inkMuted, anchor: 'middle' });
  // S2
  const s2 = m.sec.reality;
  g += eyebrow(X + s(mobile ? 20 : 64), Y + s(s2[1] + (mobile ? 106 : 161) + 14), 'The reality of delivery at AI speed', Math.max(4, s(12)), C.b400);
  const h2 = m.s2h;
  const h2lines = mobile ? ['One AI Agent is', 'compromised. Your', 'entire business is', 'exposed.'] : ['One AI Agent is', 'compromised. Your', 'entire business is exposed.'];
  const h2size = fit(h2lines, s(h2[2]), (s(h2[3]) / h2lines.length) * 0.86);
  h2lines.forEach((l, i) => (g += T(X + s(h2[0]), Y + s(h2[1]) + h2size * (0.92 + i * 1.04), l, { size: h2size, w: 600, fill: C.paper, ls: -h2size * 0.04 })));
  const names = ['Leaked Non-Human Tokens', 'Shadow AI Endpoints', 'Agentic & MCP Hijacking', 'Autonomous Sandbox Escaping'];
  m.pills.forEach((p, i) => {
    const open = i === 0;
    const hh = open ? s((m.pills[1][1] - p[1]) - 42) : s(p[3]);
    g += R(X + s(p[0]), Y + s(p[1]), s(p[2]), hh, { rx: open ? s(24) : hh / 2, fill: 'rgba(251,246,241,.10)', stroke: 'rgba(251,246,241,.32)' });
    g += T(X + s(p[0] + 16), Y + s(p[1]) + s(22), names[i], { size: Math.max(5, s(14)), w: 600, fill: C.paper });
    if (open) {
      g += R(X + s(p[0] + 16), Y + s(p[1] + 44), s(p[2] * 0.6), s(8), { fill: 'rgba(251,246,241,.25)' });
      g += R(X + s(p[0] + p[2] * 0.55), Y + s(p[1] + 70), s(p[2] * 0.38), s(140), { fill: C.ember, op: 0.5 });
      g += T(X + s(p[0] + p[2] * 0.74), Y + s(p[1] + 145), 'ThreatIcon', { f: MONO, size: Math.max(4, s(11)), fill: C.paper, anchor: 'middle' });
    }
  });
  // S3
  const s3 = m.sec.value;
  g += eyebrow(X + s(m.s3eyebrow[0]), Y + s(m.s3eyebrow[1] + 15), 'We help your business ship at AI speed', Math.max(4, s(12)), C.inkMuted);
  const s3lines = mobile ? ['Prove every way in is', 'secured, before walking', 'into your next deal.'] : ['Prove every way in is secured,', 'before walking into your next deal.'];
  const s3size = fit(s3lines, s(m.s3h[2]), (s(m.s3h[3]) / s3lines.length) * 0.82);
  s3lines.forEach((l, i) => (g += T(X + s(m.s3h[0]), Y + s(m.s3h[1]) + s3size * (0.92 + i * 1.06), l, { size: s3size, w: 600, ls: -s3size * 0.04 })));
  const cardH = mobile ? 430 : 560;
  const titles = ['Probe Continuously', 'Mask PII in Real-Time', 'Adapt Dynamically', 'Pay Only for Verified…'];
  m.slides.forEach((c, i) => {
    g += R(X + s(c[0]), Y + s(c[1] - 40), s(c[2]), s(cardH), { fill: C.paper2, stroke: C.paper3 });
    g += T(X + s(c[0] + 18), Y + s(c[1] - 14), `0${i + 1}`, { f: MONO, size: Math.max(4, s(12)), fill: C.ember6 });
    g += T(X + s(c[0] + 18), Y + s(c[1] + 22), titles[i], { size: Math.max(5, s(24)), w: 600 });
    g += R(X + s(c[0] + 18), Y + s(c[1] + 150), s(c[2] - 36), s(cardH - 230), { fill: C.ember, op: 0.18 });
    g += T(X + s(c[0] + c[2] / 2), Y + s(c[1] + 150 + (cardH - 230) / 2), 'ValueIcon', { f: MONO, size: Math.max(4, s(11)), fill: C.ember6, anchor: 'middle' });
  });
  const barY = m.slides[0][1] - 40 + cardH + 34;
  g += R(X + s(mobile ? 20 : 64), Y + s(barY), W - s(mobile ? 40 : 128), Math.max(1.5, s(4)), { fill: C.paper3 });
  g += R(X + s(mobile ? 20 : 64), Y + s(barY), (W - s(mobile ? 40 : 128)) * 0.3, Math.max(1.5, s(4)), { fill: 'url(#aurora)' });
  // pinned range: the strip stays under the nav while the page scrolls this far
  const midY = Y + s(barY + (s3[1] + s3[3] - barY) / 2);
  g += T(X + W / 2, midY, 'PINNED: the heading and strip stay put', { f: MONO, size: mobile ? 6 : 10, fill: C.ember6, anchor: 'middle', w: 600 });
  g += T(X + W / 2, midY + (mobile ? 9 : 15), 'while scrolling slides the cards ←', { f: MONO, size: mobile ? 6 : 10, fill: C.ember6, anchor: 'middle' });
  const pinTop = s3[1] + (mobile ? 0 : 0);
  g += L(X + W - 8, Y + s(pinTop + 900), X + W - 8, Y + s(s3[1] + s3[3] - 260), { stroke: C.ember6, sw: 1.2, dash: '3 3' });
  // S4
  const s4 = m.sec.cohort;
  g += eyebrow(X + s(vw / 2 - 82), Y + s(s4[1] + 140), 'Private MVP cohort', Math.max(4, s(12)), C.b400);
  const s4lines = mobile ? ['Protect AI Agents,', 'and the World.'] : [COPY.climax];
  const s4size = fit(s4lines, s(m.s4h[2]), (s(m.s4h[3]) / s4lines.length) * 0.86);
  s4lines.forEach((l, i) => (g += T(X + W / 2, Y + s(m.s4h[1]) + s4size * (0.9 + i * 1.02), l, { size: s4size, w: 600, fill: C.paper, anchor: 'middle', ls: -s4size * 0.04 })));
  g += R(X + W / 2 - s(mobile ? 170 : 300), Y + s(m.s4h[1] + m.s4h[3] + 40), s(mobile ? 340 : 600), s(10), { fill: 'rgba(203,178,156,.45)' });
  g += R(X + W / 2 - s(mobile ? 150 : 260), Y + s(m.s4h[1] + m.s4h[3] + 62), s(mobile ? 300 : 520), s(10), { fill: 'rgba(203,178,156,.45)' });
  const c2 = m.ctas[2];
  g += pill(X + s(c2[0]), Y + s(c2[1]), s(c2[2]), s(c2[3]), 'Join the Founders Waitlist', true, Math.max(4.5, s(c2[3]) * 0.3));
  const ft = m.footer;
  g += T(X + s(ft[0]), Y + s(ft[1] + 26), 'BlackTether', { f: SERIF, w: 700, size: Math.max(6, s(24)), fill: C.paper });
  g += T(X + s(ft[0]), Y + s(ft[1] + 50), COPY.slogan, { size: Math.max(4, s(13)), fill: C.muted });
  g += T(X + s(ft[0]), Y + s(ft[1] + (mobile ? 90 : 84)), 'Privacy Policy • Terms of Use • Cookie Settings', { size: Math.max(4, s(12)), fill: C.muted });
  g += T(X + s(ft[0]), Y + s(ft[1] + ft[3] - 8), '© 2026 BlackTether Security, Agentic security for agentic AI', { f: MONO, size: Math.max(3.5, s(11)), fill: C.b400 });
  g += `</g>${R(X, Y, W, s(m.total), { stroke: C.ink3, sw: 1 })}</g>`;
  return g;
}

/* ------------------------------------------------------------------ the layout map */
function layoutSvg(M) {
  const D = M['1440'];
  const P = M['390'];
  const kd = 0.4;
  const km = 0.42;
  const Y0 = 170;
  const XD = 60;
  const XM = 1160;
  const Hd = D.total * kd;
  const H = Math.max(Hd, P.total * km) + Y0 + 90;
  const W = 1640;
  let s = `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Math.round(H)}" width="${W}" height="${Math.round(H)}">${DEFS}`;
  s += R(0, 0, W, H, { fill: C.paper });
  s += T(60, 64, 'BlackTether — Layout map', { f: SERIF, w: 700, size: 36 });
  s += T(60, 94, `HOME PAGE AT MEASURED SIZE · DESKTOP 1440×900 (×${kd}) · PHONE 390×844 (×${km}) · ${M.measuredAt.split(',')[0]}`, { f: MONO, size: 12, fill: C.inkMuted, ls: 0.4 });
  s += T(60, 116, 'Paper ↔ ink sections meet at halftone seams · 12-col grid, left gutter clamp(20px, 4.44vw, 64px) · text cap 60vw ≥ 1180px · every button obsidian with the aurora arrow chip', { f: MONO, size: 11, fill: C.b400 });
  s += T(XD, Y0 - 14, 'DESKTOP 1440 × 900', { f: MONO, size: 11, w: 600, fill: C.ember6 });
  s += T(XM, Y0 - 14, 'PHONE 390 × 844', { f: MONO, size: 11, w: 600, fill: C.ember6 });
  s += frame(D, 1440, XD, Y0, kd, false);
  s += frame(P, 390, XM, Y0, km, true);
  // gutter guides (desktop)
  s += L(XD + 64 * kd, Y0, XD + 64 * kd, Y0 + Hd, { stroke: C.ember, op: 0.5, dash: '2 4' });
  s += L(XD + (1440 - 64) * kd, Y0, XD + (1440 - 64) * kd, Y0 + Hd, { stroke: C.ember, op: 0.5, dash: '2 4' });

  // annotations (desktop column → x 660..1120)
  const AX = 690;
  const note = (yPage, head, lines, m = D, k = kd) => {
    const y = Y0 + yPage * k;
    let g = L(XD + 1440 * k + 4, y, AX - 10, y, { stroke: C.ember6, sw: 1, op: 0.7 }) + `<circle cx="${XD + 1440 * k + 4}" cy="${r1(y)}" r="3" fill="${C.ember6}"/>`;
    g += T(AX, y + 4, head, { f: MONO, size: 12, w: 700, fill: C.ink });
    lines.forEach((l, i) => (g += T(AX, y + 22 + i * 16, l, { size: 12.5, fill: C.inkMuted })));
    return g;
  };
  const d = D.sec;
  s += note(D.nav[1] + 30, `NAVBAR · sticky · ${D.nav[3]}px`, ['Wordmark (Playfair 700) left, obsidian CTA pill right.', 'Transparent at the top → solid paper + hairline by 160px.']);
  s += note(d.top[1] + 180, `S1 HERO · paper · ${d.top[3]}px`, ['PulseDots eyebrow → word-by-word H1 (highlight on "AI Startups.")', '→ sub (34ch) → CTA → mono trust strip.', 'Copy column ≈ 75vw, centred.']);
  s += note(D.film[1] + 120, `HERO FILM · ${D.film[2]}×${D.film[3]}`, ['min(88vw, (100svh − nav − 24px) × 1.71): as wide as possible', 'while the whole film fits the screen. 960×560 stage scaled.', 'Clear look: no window, tabs or captions. aria-hidden.']);
  s += note(D.canv[0][1] + 60, 'SEAM ↓ · 120px DotField', ['Ink dots grow until they merge into the ink section.', 'Overlaps the next section by 2px (no hairline).']);
  s += note(d.reality[1] + 230, `S2 AGITATION · ink · ${d.reality[3]}px`, ['Copy left; glass morph pills right over the rotating orb.', 'Exclusive pills (one open at a time): header → copy →', 'big ThreatIcon. Pills fade in without a lift.']);
  s += note(d.value[1] + 40, 'SEAM ↑ · 120px DotField', ['Ink dots shrink back into the paper.']);
  s += note(d.value[1] + 360, `S3 VALUE MAP · paper · ${d.value[3]}px`, ['Pinned scroll-swipe: heading + a screen-wide strip of', 'sharp cards (8px seams) pin under the nav. Scrolling', 'slides the strip from the left gutter to the right gutter,', 'with a magnetic dwell per card and an aurora progress bar.']);
  s += note(d.value[1] + 1300, `PINNED RANGE ≈ ${d.value[3] - 900}px of scroll`, ['Dashed rule on the frame: the strip stays pinned', 'while the visitor scrolls; no timer.']);
  s += note(D.canv[3][1] + 70, 'SEAM ↓ · 220px tall dotted band', ['The S3 → S4 seam is the tallest band on the page.']);
  s += note(d.cohort[1] + 170, `S4 CLIMAX · ink · ${d.cohort[3]}px`, ['Centred: eyebrow, H2, one paragraph, CTA with a paper', 'hairline. No drawing.']);
  s += note(D.footer[1] + 40, 'FOOTER (SiteFooter) + FIELD', ['Wordmark + slogan · legal links · Our mission · legal line.', 'Ember wave field below, never behind text.']);

  // phone notes (right of phone frame)
  const PX = 1350;
  const pnote = (yPage, head, lines) => {
    const y = Y0 + yPage * km;
    let g = L(XM + 390 * km + 4, y, PX - 8, y, { stroke: C.ember6, op: 0.7 }) + `<circle cx="${r1(XM + 390 * km + 4)}" cy="${r1(y)}" r="3" fill="${C.ember6}"/>`;
    g += T(PX, y + 4, head, { f: MONO, size: 11, w: 700 });
    lines.forEach((l, i) => (g += T(PX, y + 20 + i * 15, l, { size: 11.5, fill: C.inkMuted })));
    return g;
  };
  const p = P.sec;
  s += pnote(P.h1[1] + 40, `HERO · ${p.top[3]}px`, ['Left-aligned copy, 20px', 'gutter, CTA centred.']);
  s += pnote(P.film[1] + 200, 'FILM · tall stage', ['360×520 layout under', '520px wide (makeTall).']);
  s += pnote(p.reality[1] + 300, `S2 · ${p.reality[3]}px`, ['Stacked: copy, then the', 'pills over the orb.', 'Tapped pill is held in', 'place while drawers move.']);
  s += pnote(p.value[1] + 500, `S3 · ${p.value[3]}px`, ['One card at a time', '(84vw), same pinned', 'swipe and dwell.']);
  s += pnote(p.cohort[1] + 250, `S4 · ${p.cohort[3]}px`, ['Centred, footer stacks', 'into one column.']);
  s += `</svg>\n`;
  return s;
}

/* ------------------------------------------------------------------ the transitions map */
function transitionsSvg() {
  const hw = fs.readFileSync(out('src/components/drawings/HeroWorkflow.tsx'), 'utf8');
  const num = (re, d) => Number((hw.match(re) || [])[1] || d);
  const SPEED = num(/const SPEED = ([\d.]+)/, 1.25);
  const CYCLE = num(/const CYCLE = (\d+)/, 31600);
  const SCENES = JSON.parse((hw.match(/const SCENES = (\[[^\]]+\])/) || [])[1] || '[0,12800,18400,25800]');
  const VEC = [...hw.matchAll(/\{ node: '(\w+)', at: (\d+), card: '([\w-]+)' \}/g)].map((x) => ({ node: x[1], at: +x[2], card: x[3] }));
  const PROBE = num(/const PROBE = (\d+)/, 1200);
  const FOUND = num(/const FOUND = (\d+)/, 1500);
  const GHOST = num(/const GHOST_AT = (\d+)/, 3500);

  const W = 1640;
  const H = 1500;
  let s = `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${DEFS}`;
  s += R(0, 0, W, H, { fill: C.paper });
  s += T(60, 64, 'BlackTether — Transitions map', { f: SERIF, w: 700, size: 36 });
  s += T(60, 94, `MOTION SYSTEM · HERO FILM ${(CYCLE / 1000).toFixed(1)}s FILM TIME AT ${SPEED}× ≈ ${(CYCLE / 1000 / SPEED).toFixed(1)}s PER LOOP · 100ms CLOCK (useLoop), ONLY WHILE ON SCREEN · CSS DOES THE EASING`, { f: MONO, size: 12, fill: C.inkMuted, ls: 0.3 });

  // --- 1. film timeline
  const TX = 60;
  const TW = W - 120;
  const TY = 150;
  const tx = (t) => TX + (t / CYCLE) * TW;
  s += T(TX, TY - 16, '1 · HERO FILM TIMELINE (HeroWorkflow.tsx: SCENES, VECTORS, PROBE, FOUND, GHOST_AT)', { f: MONO, size: 13, w: 700 });
  const sceneName = ['a · Workflow probed, four ways in found', 'b · PII masked in memory', 'c · OSINT knowledge graph, 4-hop path', 'd · Verified attack-chain report'];
  const sceneFill = [C.ink, C.ink2, C.ink3, C.inkMuted];
  SCENES.forEach((t0, i) => {
    const t1 = SCENES[i + 1] ?? CYCLE;
    s += R(tx(t0), TY, tx(t1) - tx(t0) - 3, 46, { fill: sceneFill[i] });
    s += T(tx(t0) + 12, TY + 20, sceneName[i], { size: 13, w: 600, fill: C.paper });
    s += T(tx(t0) + 12, TY + 37, `${(t0 / 1000).toFixed(1)}s → ${(t1 / 1000).toFixed(1)}s film · ${((t1 - t0) / 1000 / SPEED).toFixed(1)}s real`, { f: MONO, size: 10.5, fill: C.muted });
  });
  // ticks
  for (let t = 0; t <= CYCLE; t += 2000) {
    s += L(tx(t), TY + 50, tx(t), TY + 56, { stroke: C.b400 });
    s += T(tx(t), TY + 68, `${t / 1000}s`, { f: MONO, size: 9.5, fill: C.b400, anchor: 'middle' });
  }
  // vectors within scene a
  const names = { tokens: 'Leaked Non-Human Tokens (APIs)', 'shadow-ai': 'Shadow AI Endpoints (/v1/infer)', 'mcp-hijack': 'Agentic & MCP Hijacking', 'sandbox-escape': 'Autonomous Sandbox Escaping' };
  VEC.forEach((v, i) => {
    const y = TY + 92 + i * 30;
    s += R(tx(v.at), y, tx(v.at + PROBE) - tx(v.at), 16, { fill: 'url(#aurora)', rx: 3 });
    s += R(tx(v.at + PROBE), y, tx(v.at + PROBE + FOUND) - tx(v.at + PROBE), 16, { fill: C.ember, rx: 3 });
    s += T(tx(v.at + PROBE + FOUND) + 8, y + 12, `${names[v.card] || v.card} · probe ${PROBE / 1000}s → found ${FOUND / 1000}s`, { size: 11.5, fill: C.ink });
  });
  s += L(tx(GHOST), TY + 84, tx(GHOST), TY + 214, { stroke: C.ember6, dash: '3 3' });
  s += T(tx(GHOST) + 4, TY + 226, `shadow /v1/infer endpoint appears at ${GHOST / 1000}s`, { f: MONO, size: 10, fill: C.ember6 });
  s += T(TX, TY + 252, 'Aurora = probe travelling along its wire (offset-path, CSS 0.95s ≤ PROBE / SPEED) · ember = finding shown on its block · reduced motion: scene a’s final frame', { f: MONO, size: 10.5, fill: C.inkMuted });

  // scene thumbnails
  const thY = TY + 280;
  const thW = (TW - 36) / 4;
  const th = (i, body) => {
    const x = TX + i * (thW + 12);
    return `<g>${R(x, thY, thW, 190, { fill: C.paper2, stroke: C.paper3 })}${T(x + 12, thY + 22, sceneName[i].split(' · ')[0].toUpperCase() + ' · ' + sceneName[i].split(' · ')[1], { f: MONO, size: 10.5, w: 700 })}<g transform="translate(${r1(x)} ${thY})">${body}</g></g>`;
  };
  const node = (x, y, label, hot) => `${R(x - 34, y - 13, 68, 26, { fill: C.paper, stroke: hot ? C.ember : C.paper3, sw: hot ? 1.6 : 1, rx: 4 })}${T(x, y + 4, label, { f: MONO, size: 9, anchor: 'middle', fill: hot ? C.ember6 : C.ink })}`;
  const cx0 = thW / 2;
  let a = '';
  const ring = [['Model', -130, -40], ['Memory', -130, 25], ['Inference', 130, -40], ['APIs', 130, 25], ['MCP Tools', -60, 70], ['Sandbox', 60, 70]];
  ring.forEach(([n, dx, dy]) => (a += L(cx0, 105, cx0 + dx, 105 + dy, { stroke: C.paper3 })));
  ring.forEach(([n, dx, dy]) => (a += node(cx0 + dx, 105 + dy, n, ['APIs', 'MCP Tools', 'Sandbox'].includes(n))));
  a += R(cx0 - 44, 92, 88, 26, { fill: C.ink, rx: 4 }) + T(cx0, 109, 'support copilot', { f: MONO, size: 9, fill: C.paper, anchor: 'middle' });
  a += `<path d="M${cx0 + 130} 145 Q ${cx0 + 170} 165 ${cx0 + 160} 120" fill="none" stroke="url(#aurora)" stroke-width="2.5"/>` + T(cx0 + 150, 178, 'adversary', { f: MONO, size: 8.5, fill: C.ember6, anchor: 'middle' });
  s += th(0, a);
  let b = '';
  ['email: j•••@acme.io', 'card: •••• 4821', 'ssn: •••-••-••••', 'token: sk_live_••••'].forEach((l, i) => {
    b += R(24, 44 + i * 34, thW - 48, 26, { fill: C.paper, stroke: C.paper3, rx: 4 }) + T(36, 61 + i * 34, l, { f: MONO, size: 10 }) + R(thW - 90, 50 + i * 34, 50, 14, { fill: C.ember, rx: 7, op: 0.85 }) + T(thW - 65, 60 + i * 34, 'MASKED', { f: MONO, size: 7.5, fill: C.paper, anchor: 'middle', w: 700 });
  });
  s += th(1, b);
  let c = '';
  const cy = 112;
  for (let i = 0; i < 9; i++) {
    const an = (i / 9) * Math.PI * 2;
    const x = cx0 + Math.cos(an) * 110;
    const y = cy + Math.sin(an) * 58;
    c += L(cx0, cy, x, y, { stroke: C.paper3 }) + `<circle cx="${r1(x)}" cy="${r1(y)}" r="7" fill="${i < 4 ? C.ember : C.paper}" stroke="${C.ink3}" stroke-width=".8"/>`;
  }
  c += `<circle cx="${cx0}" cy="${cy}" r="11" fill="${C.ink}"/>` + T(cx0, cy + 76, '4-hop path to customer data', { f: MONO, size: 9, anchor: 'middle', fill: C.ember6 });
  s += th(2, c);
  let dd = R(30, 40, thW - 60, 136, { fill: C.paper, stroke: C.paper3, rx: 4 }) + T(44, 62, 'Verified attack chain', { size: 12, w: 700 });
  ['Leaked token → API', 'API → MCP tool', 'MCP → sandbox', 'Sandbox → customer data'].forEach((l, i) => (dd += `<circle cx="50" cy="${80 + i * 22}" r="4" fill="${C.ember}"/>` + T(62, 84 + i * 22, l, { f: MONO, size: 9.5 })));
  dd += R(thW - 120, 52, 76, 18, { fill: C.ink, rx: 9 }) + T(thW - 82, 65, 'VERIFIED', { f: MONO, size: 8.5, fill: C.paper, anchor: 'middle', w: 700 });
  s += th(3, dd);

  // --- 2. page transitions
  const PY = thY + 250;
  s += T(TX, PY, '2 · PAGE TRANSITIONS (scroll and tap; all honour prefers-reduced-motion)', { f: MONO, size: 13, w: 700 });
  const cardW = (TW - 36) / 4;
  const card = (i, row, title, lines, art) => {
    const x = TX + i * (cardW + 12);
    const y = PY + 18 + row * 250;
    let g = R(x, y, cardW, 234, { fill: '#fff', stroke: C.paper3 });
    g += T(x + 14, y + 24, title, { f: MONO, size: 11, w: 700 });
    lines.forEach((l, j) => (g += T(x + 14, y + 168 + j * 15, l, { size: 11.5, fill: C.inkMuted })));
    g += `<g transform="translate(${r1(x)} ${y})">${art}</g>`;
    return g;
  };
  // navbar
  let n = R(16, 40, cardW - 32, 26, { fill: 'none', stroke: C.paper3, dash: '3 3' }) + T(26, 58, 'BlackTether', { f: SERIF, w: 700, size: 12 });
  n += R(16, 96, cardW - 32, 26, { fill: C.paper, stroke: C.paper3 }) + T(26, 114, 'BlackTether', { f: SERIF, w: 700, size: 12 }) + L(16, 122, cardW - 16, 122, { stroke: C.ink3 });
  n += `<path d="M${cardW / 2} 70 V 92" stroke="${C.ember6}" marker-end="url(#arr)"/>` + T(cardW / 2 - 60, 86, 'scroll 0 → 160px: --nav-bg 0 → 1', { f: MONO, size: 9, fill: C.ember6 });
  s += card(0, 0, 'NAVBAR', ['Transparent at the top, solid paper + hairline', 'after 160px, and back on the way up. Height', 'measured into --nav-h.'], n);
  // words
  let w = '';
  ['Prove', 'every', 'way', 'in'].forEach((t, j) => (w += T(16 + j * 52, 90 + (3 - j) * 7, t, { size: 18, w: 600, op: [1, 0.75, 0.45, 0.2][j] })));
  w += T(16, 132, 'data-in → each word rises + fades in, staggered', { f: MONO, size: 9, fill: C.ember6 });
  s += card(1, 0, 'REVEAL · WORDS', ['Headlines enter word by word on first view;', 'blocks fade in (Reveal). The S2 pills use', 'Reveal fade: no lift under a finger.'], w);
  // seams
  let sm = '';
  for (let j = 0; j < 7; j++) for (let i = 0; i < 18; i++) sm += `<circle cx="${18 + i * 14 + (j % 2) * 7}" cy="${44 + j * 14}" r="${r1(0.6 + j * 1.1)}" fill="${C.ink}"/>`;
  s += card(2, 0, 'HALFTONE SEAMS', ['DotField canvases: dots grow until they merge', 'into the next colour. 30 fps only on screen;', 'one still frame under reduced motion.'], sm);
  // orb
  let ob = `<circle cx="${cardW / 2}" cy="92" r="58" fill="url(#orb)"/>` + `<path d="M${cardW / 2 + 52} 52 a 66 66 0 0 1 10 40" fill="none" stroke="${C.ember6}" marker-end="url(#arr)"/>`;
  s += card(3, 0, 'ORB (S2)', ['The ember → lilac ring rotates slowly behind', 'the glass pills: the only glass on the site,', 'because only here is there something behind it.'], ob);
  // pills XOR
  let px = '';
  px += R(16, 40, cardW - 32, 22, { rx: 11, fill: C.ink2, stroke: C.ink3 }) + T(28, 55, 'Shadow AI Endpoints', { size: 10, w: 600, fill: C.paper });
  px += R(16, 68, cardW - 32, 70, { rx: 12, fill: C.ink2, stroke: C.ember }) + T(28, 83, 'Leaked Non-Human Tokens  (open)', { size: 10, w: 600, fill: C.paper }) + R(28, 92, cardW - 140, 6, { fill: C.ink3 }) + R(cardW - 96, 90, 64, 40, { fill: C.ember, op: 0.6 });
  px += T(16, 154, '32px → 24px radius, opening one closes the other', { f: MONO, size: 9, fill: C.ember6 });
  s += card(0, 1, 'S2 · MORPH PILLS (XOR)', ['Tap → the pill is held in place (absolute scroll', 'target, released on any touch or wheel) while', 'the drawers animate: header → copy → ThreatIcon.'], px);
  // S3 pinned swipe
  let sw = R(16, 40, cardW - 32, 104, { fill: 'none', stroke: C.paper3, dash: '3 3' });
  [0, 1, 2].forEach((j) => (sw += R(24 + j * 96, 54, 88, 72, { fill: C.paper2, stroke: C.paper3 }) + T(32 + j * 96, 68, `0${j + 1}`, { f: MONO, size: 8, fill: C.ember6 })));
  sw += R(24, 134, (cardW - 48) * 0.33, 4, { fill: 'url(#aurora)' }) + `<path d="M${cardW - 30} 96 H ${cardW - 70}" stroke="${C.ember6}" marker-end="url(#arr)"/>`;
  s += card(1, 1, 'S3 · PINNED SCROLL-SWIPE', ['Scroll down → strip slides left; scroll up →', 'right. Magnetic dwell per card, aurora progress', 'bar. No timer: nothing moves on its own.'], sw);
  // cta chip
  let ct = pill(20, 70, cardW - 60, 40, 'Join the Founders Waitlist', false, 12) + T(20, 140, 'hover: ink → ink-3 · chip nudges the arrow', { f: MONO, size: 9, fill: C.ember6 });
  s += card(2, 1, 'CTA · ARROW CHIP', ['Every button is obsidian; on ink sections it', 'adds a paper hairline. The aurora chip carries', 'the arrow. Focus rings: ember-500.'], ct);
  // reduced motion
  let rm = R(16, 44, cardW - 32, 90, { fill: C.paper2, stroke: C.paper3 }) + T(cardW / 2, 86, 'final frame only', { size: 14, w: 600, anchor: 'middle' }) + T(cardW / 2, 106, 'no loops · no word stagger', { f: MONO, size: 9.5, anchor: 'middle', fill: C.inkMuted });
  s += card(3, 1, 'PREFERS-REDUCED-MOTION', ['Film: scene a’s final frame. DotFields: one', 'still frame. Reveal/Words: shown at once.', 'Pinned swipe still follows the scroll.'], rm);

  // --- 3. device matrix
  const MY = PY + 18 + 2 * 250 + 30;
  s += T(TX, MY, '3 · DEVICE MATRIX (useDeviceProfile: shortest edge → html[data-device][data-orient])', { f: MONO, size: 13, w: 700 });
  const cols = ['', 'Phone portrait  (min < 600)', 'Phone tilted  (min < 600)', 'Tablet  (min ≥ 600, < 1180)', 'Desktop  (≥ 1180)'];
  const rows = [
    ['Variant', 'mobile:', 'mobile-land:', 'tablet:', 'desktop:'],
    ['Hero film', '360×520 tall stage', 'wide stage, smaller H1', 'wide stage', 'wide, ≤ 88vw'],
    ['S2 pills', 'stacked under copy', 'right of copy', 'stacked (portrait)', 'right of copy'],
    ['S3 strip', 'one card, 84vw', 'heading scrolls past first', '≈ 60vw cards', '≈ 36vw cards, ≤ 540px'],
    ['Text cap', 'full width − 20px gutters', 'full width', 'full width', '60vw from 1180px'],
  ];
  const cw = [170, (TW - 170) / 4, (TW - 170) / 4, (TW - 170) / 4, (TW - 170) / 4];
  let y = MY + 18;
  let x = TX;
  cols.forEach((c2, i) => {
    s += R(x, y, cw[i] - 4, 28, { fill: i ? C.ink : 'none' }) + T(x + 10, y + 18, c2, { f: MONO, size: 10.5, w: 700, fill: C.paper });
    x += cw[i];
  });
  rows.forEach((r, ri) => {
    y += 32;
    x = TX;
    r.forEach((cell, i) => {
      s += R(x, y, cw[i] - 4, 28, { fill: i ? '#fff' : C.paper2, stroke: C.paper3 }) + T(x + 10, y + 18, cell, { f: i && ri === 0 ? MONO : SANS, size: 11.5, w: i ? 400 : 600, fill: i && ri === 0 ? C.ember6 : C.ink });
      x += cw[i];
    });
  });
  s += `</svg>\n`;
  return { svg: s, H };
}

/* ------------------------------------------------------------------ measure, write, render */
async function measure() {
  const { chromium } = require('playwright');
  const b = await chromium.launch();
  const res = {};
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.goto('http://localhost:4173/', { waitUntil: 'load' });
    const total = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < total; y += 400) {
      await p.evaluate((y) => scrollTo(0, y), y);
      await p.waitForTimeout(30);
    }
    await p.evaluate(() => scrollTo(0, 0));
    await p.waitForTimeout(300);
    res[w] = await p.evaluate(() => {
      const box = (e) => {
        if (!e) return null;
        const r = e.getBoundingClientRect();
        return [Math.round(r.x), Math.round(r.y + scrollY), Math.round(r.width), Math.round(r.height)];
      };
      const q = (s) => document.querySelector(s);
      const qa = (s) => [...document.querySelectorAll(s)];
      const vis = (s) => qa(s).find((e) => e.getBoundingClientRect().height > 0);
      const top = q('#top');
      return {
        total: document.documentElement.scrollHeight,
        nav: box(q('header')),
        sec: Object.fromEntries(['top', 'reality', 'value', 'cohort'].map((id) => [id, box(q('#' + id))])),
        eyebrow: box(top.querySelector('p')), h1: box(q('h1')), sub: box(top.querySelectorAll('p')[1]),
        ctas: qa('a[href*="waitlist"]').map(box),
        trust: box([...top.querySelectorAll('*')].find((e) => /No Code Changes/.test(e.textContent) && e.children.length < 8 && e.getBoundingClientRect().height < 120)),
        film: box(top.querySelector('[class*="max-w-[min(88vw"]')),
        s2h: box(q('#reality h2')), pills: qa('#reality button').map(box),
        s3h: box(vis('#value h2')), s3eyebrow: box([...q('#value').querySelectorAll('p')].find((e) => e.getBoundingClientRect().height > 0)),
        slides: qa('#value h3').map((e) => box(e.parentElement)),
        s4h: box(q('#cohort h2')), footer: box(q('footer')), canv: qa('canvas').map(box),
      };
    });
  }
  await b.close();
  res.measuredAt = `${new Date().toISOString().slice(0, 10)}, production build, 1440×900 and 390×844, after scrolling the page once`;
  fs.writeFileSync(MEAS, JSON.stringify(res, null, 1));
  console.log('  measured', MEAS);
}

(async () => {
  if (process.argv.includes('--measure')) await measure();
  const M = JSON.parse(fs.readFileSync(MEAS, 'utf8'));
  const lay = layoutSvg(M);
  const tr = transitionsSvg();
  fs.writeFileSync(out(DIR, 'blacktether-layout.svg'), lay);
  fs.writeFileSync(out(DIR, 'blacktether-transitions-map.svg'), tr.svg);
  console.log('  wrote', DIR + '/blacktether-layout.svg', DIR + '/blacktether-transitions-map.svg');
  let chromium;
  try {
    ({ chromium } = require('playwright'));
  } catch {
    return console.log('playwright not found: PNGs skipped');
  }
  const font = (f) => 'data:font/woff2;base64,' + fs.readFileSync(out('node_modules', f)).toString('base64');
  const css = `@font-face{font-family:'Inter Tight';src:url(${font('@fontsource-variable/inter-tight/files/inter-tight-latin-wght-normal.woff2')});font-weight:100 900}
@font-face{font-family:'Geist Mono';src:url(${font('@fontsource-variable/geist-mono/files/geist-mono-latin-wght-normal.woff2')});font-weight:100 900}
@font-face{font-family:'Playfair Display';src:url(${font('@fontsource/playfair-display/files/playfair-display-latin-700-normal.woff2')});font-weight:700}
body{margin:0}`;
  const b = await chromium.launch();
  for (const name of ['blacktether-layout', 'blacktether-transitions-map']) {
    const svg = fs.readFileSync(out(DIR, name + '.svg'), 'utf8').replace(/^<\?xml[^>]*>\n/, '');
    const [, w, h] = svg.match(/viewBox="0 0 (\d+) (\d+)"/);
    const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
    await p.setContent(`<html><head><style>${css}</style></head><body>${svg}</body></html>`, { waitUntil: 'load' });
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(150);
    await p.screenshot({ path: out(DIR, name + '.png') });
    await p.close();
    console.log('  wrote', `${DIR}/${name}.png`);
  }
  await b.close();
})();
