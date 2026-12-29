// The desk: a workshop desk in 3D where every object opens something (the computer, the notebook, the
// poster, the phone, the floppy drives with the freelance projects).
//
// Usage: createDesk({ canvas, disks, plans, onPick, onHover, still, onProgress }) -> the desk's API
// (focus, unfocus, openBook, turn, insert, rect, at, hover, poke, run...), used by desk-hud.js.
// Built in steps, so the page can draw its loading bar between them. Textures are photos in
// src/assets/desk; everything else (labels, pages, the poster) is painted on canvases here.
import * as T from 'three';
import {EXRLoader} from 'three/addons/loaders/EXRLoader.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
// the workshop light: a CC0 HDRI from Poly Haven, by way of @pmndrs/assets
import HDR from '../../assets/desk/workshop.exr?url';
import jWood from '../../assets/desk/wood.jpg?url';
import jWoodN from '../../assets/desk/wood_n.jpg?url';
import jWoodR from '../../assets/desk/wood_r.jpg?url';
import jPeg from '../../assets/desk/peg.jpg?url';
import jPegDay from '../../assets/desk/peg_day.jpg?url';
import jPegN from '../../assets/desk/peg_n.jpg?url';
import jGrime from '../../assets/desk/grime.jpg?url';
import jKnit from '../../assets/desk/knit.jpg?url';
import jSuede from '../../assets/desk/suede.jpg?url';
import jScuff from '../../assets/desk/scuff.jpg?url';
import WP from '../../assets/desk/wp.jpg?url';
import { SITE } from '../../lib/site';

const GREEN = 0x10b981;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ss = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const mix = (a, b, t) => a + (b - a) * t;

/* Phones have far less graphics memory than computers: on a touch screen the desk draws lighter (no edge
   smoothing, softer texture filtering, smaller shadows). LITE is set when the graphics crashed once on this
   device (see createDesk): then the desk draws with no shadows and at the screen's own resolution. */
const PHONE = matchMedia('(pointer:coarse)').matches, LITE = sessionStorage.getItem('desk-lite') === '1', ANISO = PHONE || LITE ? 4 : 12;
// how much of each picture's size goes to the graphics memory: photos and wood, and the pages that are read
const PIC = LITE ? .3 : PHONE ? .5 : 1, PAGE = LITE ? .5 : PHONE ? .65 : 1;
const shrink = (im, k) => { const c = document.createElement('canvas'); c.width = Math.max(4, Math.round(im.width * k)); c.height = Math.max(4, Math.round(im.height * k)); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, c.height); return c; };

let imgN = 0, imgD = 0; const imgOk = () => { imgD++; };
const TL = new T.TextureLoader(), files = {};
/* a picture as a texture. The same file used twice (the wood is on the desk, the shelf and the table's front) is
   loaded and kept in memory once: later uses are clones that share it. */
const pic = (src, rx = 1, ry = 1, color) => {
  const key = src + (color ? 'c' : ''); let e = files[key], t;
  if (e) { t = e.first.clone(); e.all.push(t); if (e.done) t.needsUpdate = true; }
  else { imgN++; e = files[key] = {all: []}; t = e.first = TL.load(src, x => { if (PIC < 1 && x.image.width > 256) x.image = shrink(x.image, PIC); e.done = true; for (const c of [x, ...e.all]) c.needsUpdate = true; imgOk(); }, undefined, imgOk); }
  t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = ANISO; if (color) t.colorSpace = T.SRGBColorSpace; return t;
};
const suede = pic(jSuede, 3, 3), scuff = pic(jScuff, 1, 1), knit = pic(jKnit, 16, 7), grit = pic(jSuede, 1.5, 1.5);
const M = {
  white: new T.MeshStandardMaterial({color: 0xd2d1ca, roughness: .66, bumpMap: grit, bumpScale: .5}), enamel: new T.MeshPhysicalMaterial({color: 0x0b0c0d, roughness: .42, metalness: .1, clearcoat: .8, clearcoatRoughness: .22, bumpMap: scuff, bumpScale: .5}), plank: new T.MeshStandardMaterial({map: pic(jWood, .28, .25, 1), normalMap: pic(jWoodN, .28, .25), roughness: .7}),
  dark: new T.MeshStandardMaterial({color: 0x1b1d21, roughness: .38, metalness: .55}),
  key: new T.MeshStandardMaterial({color: 0x0d0e11, roughness: .7}),
  steel: new T.MeshStandardMaterial({color: 0x8f9296, roughness: .34, metalness: 1, roughnessMap: scuff}),
  sling: new T.MeshStandardMaterial({color: 0x23262a, roughness: .95, bumpMap: knit, bumpScale: 1}),
  green: new T.MeshStandardMaterial({color: GREEN, roughness: .38, metalness: .1}),
  amber: new T.MeshStandardMaterial({color: 0xd98a2b, roughness: .34, metalness: .85}),
  liquid: new T.MeshStandardMaterial({color: 0x3d8876, roughness: .05, transparent: true, opacity: .72, emissive: 0x1f6a55, emissiveIntensity: .1}),
  raw: new T.MeshStandardMaterial({map: pic(jWood, .3, .22, 1), normalMap: pic(jWoodN, .3, .22), roughness: .85, color: new T.Color(1.75, 1.72, 1.6)}),
  rim: new T.MeshStandardMaterial({color: 0xcfe0da, roughness: .1, metalness: .3, transparent: true, opacity: .65}),
  glass: new T.MeshPhysicalMaterial({color: 0xdfe9e6, roughness: .02, metalness: 0, transparent: true, opacity: .13, clearcoat: 1, envMapIntensity: 4, side: T.DoubleSide, depthWrite: false})
};
const mesh = (g, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };
const rbox = (w, h, d, r = .06, s = 3) => new RoundedBoxGeometry(w, h, d, s, r);
const slab = (w, h, t, r = .1, b = .012) => { const s = new T.Shape(), a = w / 2 - b, c = h / 2 - b, q = Math.min(r, a, c); s.moveTo(-a + q, -c); s.lineTo(a - q, -c); s.absarc(a - q, -c + q, q, -Math.PI / 2, 0); s.lineTo(a, c - q); s.absarc(a - q, c - q, q, 0, Math.PI / 2); s.lineTo(-a + q, c); s.absarc(-a + q, c - q, q, Math.PI / 2, Math.PI); s.lineTo(-a, -c + q); s.absarc(-a + q, -c + q, q, Math.PI, Math.PI * 1.5); const g = new T.ExtrudeGeometry(s, {depth: t - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 4, curveSegments: 12}); g.translate(0, 0, b - t / 2); return g; };
const cyl = (r, h, n = 28, r2 = r) => new T.CylinderGeometry(r2, r, h, n);

/* ---------- the things on the desk, about 2 units wide ---------- */
function tubes() {
  const g = new T.Group(), L = [];
  g.add(mesh(rbox(2.3, .1, .62, .02), M.white, 0, -.93), mesh(rbox(2.3, .075, .56, .02), M.white, 0, .22), mesh(rbox(.085, 1.2, .56, .02), M.white, -1.09, -.36), mesh(rbox(.085, 1.2, .56, .02), M.white, 1.09, -.36));
  for (let i = 0; i < 4; i++) {
    const x = -.78 + i * .52, r = .17;
    const pts = []; for (let k = 0; k <= 8; k++) { const a = k / 8 * Math.PI / 2; pts.push(new T.Vector2(Math.sin(a) * r, -Math.cos(a) * r)); } pts.push(new T.Vector2(r, 1.62), new T.Vector2(r + .035, 1.64), new T.Vector2(r + .035, 1.69));
    const t = mesh(new T.LatheGeometry(pts, 28), M.glass, x, -.68); t.renderOrder = 3; g.add(t, mesh(new T.TorusGeometry(r + .02, .018, 8, 36), M.rim, x, 1.0, 0, Math.PI / 2));
    const lp = pts.slice(0, 9).map(p => new T.Vector2(p.x * .84, p.y * .84)); lp.push(new T.Vector2(r * .84, 1), new T.Vector2(0, 1));
    const geo = new T.LatheGeometry(lp, 24), q = mesh(geo, M.liquid, x, -.68), base = geo.attributes.position.array.slice(); q.userData.noWire = true; g.add(q);
    const bub = []; for (let b = 0; b < 4; b++) { const m = mesh(new T.SphereGeometry(.026 + .01 * (b % 2), 10, 8), M.white, x, -9, .06); m.userData.noWire = true; g.add(m); bub.push(m); }
    L.push({q, base, bub, x, f: .35, to: .35});
  }
  g.userData.tick = (t, dt) => L.forEach((o, i) => {
    o.f += (o.to - o.f) * Math.min(1, dt * 2.6); const h = .06 + o.f * 1.24, a = o.q.geometry.attributes.position; for (let k = 1; k < a.array.length; k += 3) if (o.base[k] > .5) a.array[k] = h; a.needsUpdate = true;
    o.bub.forEach((m, b) => { const c = (t * (.22 + .06 * b) + b * .27 + i * .13) % 1; m.position.set(o.x + Math.sin(t * 3 + b * 2) * .05, -.74 + c * h, .05 * Math.cos(b * 3)); m.scale.setScalar(o.f > .12 ? Math.sin(Math.PI * c) : 0); });
  });
  g.userData.fill = v => L.forEach((o, i) => o.to = v[i]);
  g.userData.box = [-1.05, 1.05];
  return g;
}
function sewing() {
  const g = new T.Group();
  // an old cast-iron machine: curved arm, worn gold scrolls, wooden plinth
  const A = new T.Shape(); A.moveTo(1.02, -.7); A.lineTo(1.0, -.5); A.bezierCurveTo(.95, -.2, .95, .1, 1.04, .3); A.bezierCurveTo(1.08, .54, .96, .69, .76, .7); A.bezierCurveTo(.3, .69, -.2, .64, -.6, .67); A.bezierCurveTo(-.9, .7, -.98, .62, -.98, .44); A.lineTo(-.98, -.12); A.bezierCurveTo(-.98, -.2, -.66, -.2, -.66, -.12); A.lineTo(-.63, .12); A.bezierCurveTo(-.5, .22, .1, .22, .34, .13); A.bezierCurveTo(.54, -.02, .56, -.3, .5, -.5); A.lineTo(.46, -.7); A.closePath();
  g.add(mesh(new T.ExtrudeGeometry(A, {depth: .36, bevelEnabled: true, bevelSize: .07, bevelThickness: .11, bevelSegments: 8, curveSegments: 26}), M.enamel, 0, 0, -.18), mesh(rbox(2.5, .17, .84, .03), M.plank, 0, -.9), mesh(rbox(2.36, .1, .7, .035), M.enamel, 0, -.78));
  const scroll = document.createElement('canvas'); scroll.width = 1024; scroll.height = 200; { const x = scroll.getContext('2d'); x.strokeStyle = x.fillStyle = '#c79a4a'; x.lineCap = 'round'; const curl = (X, Y, s, d) => { x.beginPath(); for (let a = 0; a < 11; a += .18) { const r = s * (1 - a / 12); x.lineTo(X + Math.cos(a * d) * r, Y + Math.sin(a * d) * r); } x.lineWidth = 5; x.stroke(); }; x.lineWidth = 4; for (const y of [16, 184]) { x.beginPath(); x.moveTo(20, y); x.lineTo(1004, y); x.stroke(); } for (let i = 0; i < 6; i++) { curl(110 + i * 160, 100 + (i % 2 ? 16 : -16), 52, i % 2 ? 1 : -1); x.beginPath(); x.ellipse(190 + i * 160, 100, 26, 9, i % 2 ? .7 : -.7, 0, 7); x.fill(); } x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 260; i++) { x.globalAlpha = .35 + (i * 37 % 60) / 100; x.fillRect(i * 397 % 1024, i * 151 % 200, 4 + i * 13 % 34, 2 + i * 7 % 8); } }
  const sTex = new T.CanvasTexture(scroll); sTex.colorSpace = T.SRGBColorSpace; const gilt = new T.MeshStandardMaterial({map: sTex, transparent: true, roughness: .4, metalness: .6, polygonOffset: true, polygonOffsetFactor: -2}); g.add(mesh(new T.PlaneGeometry(1.42, .2), gilt, .0, .4, .294), mesh(new T.PlaneGeometry(.62, .1), gilt, .8, -.1, .294, 0, 0, 1.52), mesh(new T.PlaneGeometry(2.1, .07), gilt, 0, -.778, .352));
  const wheel = new T.Group(); wheel.position.set(1.2, .4, 0); wheel.add(mesh(new T.TorusGeometry(.26, .05, 14, 44), M.enamel, 0, 0, 0, 0, Math.PI / 2), mesh(new T.TorusGeometry(.26, .012, 8, 44), M.steel, .046, 0, 0, 0, Math.PI / 2), mesh(cyl(.08, .16, 20), M.steel, 0, 0, 0, 0, 0, Math.PI / 2), mesh(cyl(.05, .2, 14), M.dark, .03, .15, 0, 0, 0, Math.PI / 2)); for (let i = 0; i < 5; i++) wheel.add(mesh(rbox(.05, .46, .05, .02), M.enamel, 0, 0, 0, i * Math.PI / 5)); g.add(wheel, mesh(cyl(.06, .3, 16), M.steel, 1.08, .4, 0, 0, 0, Math.PI / 2), mesh(cyl(.075, .05, 20), M.steel, -.56, .4, .31, Math.PI / 2), mesh(cyl(.11, .02, 30), M.steel, .8, .36, .295, Math.PI / 2));
  const needle = new T.Group(); needle.add(mesh(cyl(.045, .34, 14), M.steel, 0, .06), mesh(cyl(.006, .3, 10, .022), M.steel, 0, -.24)); needle.position.set(-.8, -.28, 0); g.add(needle);
  g.add(mesh(rbox(.26, .035, .2, .015), M.steel, -.8, -.66, 0), mesh(cyl(.03, .5, 10), M.steel, .45, .95), mesh(cyl(.165, .34, 34), new T.MeshStandardMaterial({color: 0x2b6b43, roughness: .9, bumpMap: (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 128; const x = c.getContext('2d'); for (let i = 0; i < 128; i++) { x.fillStyle = i % 4 < 2 ? '#fff' : '#000'; x.fillRect(0, i, 4, 1); } return new T.CanvasTexture(c); })(), bumpScale: 2}), .45, .98), mesh(cyl(.21, .05, 30), M.plank, .45, 1.17), mesh(cyl(.21, .05, 30), M.plank, .45, .79));
  const th = new T.CatmullRomCurve3([[.3, 1.02, .05], [-.2, .92, .18], [-.72, .82, .3], [-.8, .4, .33], [-.8, -.1, .3], [-.8, -.34, .04]].map(p => new T.Vector3(...p))); const tm = mesh(new T.TubeGeometry(th, 50, .006, 6), new T.MeshStandardMaterial({color: 0x3c7a55, roughness: .8})); tm.userData.noWire = true; g.add(tm);
  const cloth = mesh(rbox(2.1, .03, .5, .012), M.dark, -.35, -.7, .02); g.add(cloth);
  const st = []; for (let i = 0; i < 12; i++) { const m = mesh(new T.BoxGeometry(.075, .012, .022), M.green, 0, -.68, .02); m.userData.noWire = true; g.add(m); st.push(m); }
  let ph = 0, sp = 1;
  g.userData.tick = (t, dt, s) => { sp += ((s.hot ? 5 : 1) - sp) * Math.min(1, dt * 4); ph += dt * sp * 3; needle.position.y = -.28 + Math.sin(ph) * .1; wheel.rotation.x = ph; st.forEach((m, i) => { const u = ((i / 12 + ph * .013) % 1); m.position.x = -.8 - u * .58; m.visible = u < .98; }); };
  g.userData.box = [-1.02, 1.22];
  return g;
}
function climbing() {
  const g = new T.Group(), sw = new T.Group(); sw.position.y = 1.02; g.add(sw);
  const biner = (mat, y, flip) => {
    const b = new T.Group(), P = [[-.3, .3], [-.12, .5], [.16, .48], [.32, .26], [.3, -.12], [.18, -.4], [-.08, -.5], [-.29, -.36], [-.33, 0]].map(p => new T.Vector3(p[0], p[1], 0));
    b.add(mesh(new T.TubeGeometry(new T.CatmullRomCurve3(P, true), 90, .05, 14, true), mat), mesh(cyl(.036, .56, 14), M.steel, .335, .02, .0, 0, 0, .05), mesh(cyl(.05, .13, 14), M.steel, .3, -.26, 0, 0, 0, .1)); b.position.y = y; b.scale.y = flip; return b;
  };
  const sling = new T.Group(); for (let i = 0; i < 9; i++) sling.add(mesh(rbox(.3, .1, .11, .025, 2), M.sling, 0, -.88 - i * .092, 0));
  const orange = new T.MeshStandardMaterial({color: 0xd9621e, roughness: .4, metalness: .5}), low = biner(M.steel, -2, -1); low.children[1].material = low.children[2].material = orange; sw.add(biner(M.steel, -.4, 1), sling, low); g.add(mesh(cyl(.03, .5, 12), M.steel, .02, 1.05, -.18, Math.PI / 2), mesh(cyl(.03, .16, 12), M.steel, .02, 1.12, .07), mesh(cyl(.026, .55, 12), M.steel, .02, 1.3, -.05));
  const R = new T.CatmullRomCurve3([[-1.15, -.2, .3], [-.75, -.62, .22], [-.2, -1.42, .1], [.1, -1.46, -.02], [.5, -.9, -.2], [.95, -.2, -.3], [1.2, .2, -.3]].map(p => new T.Vector3(...p))); const rope = mesh(new T.TubeGeometry(R, 120, .075, 12), M.green); rope.position.y = .15; g.add(rope);
  let v = 0, a = .12; g.userData.kick = () => { v += 1.7; };
  g.userData.tick = (t, dt) => { const n = Math.min(dt, .03); v += (-9 * a - .7 * v) * n + Math.sin(t * 1.3) * .0025; a += v * n; if (Math.abs(a) > .38) { a = Math.sign(a) * .38; v *= -.2; } sw.rotation.z = a; rope.rotation.z = a * .12; };
  g.userData.box = [-1.55, 1.2]; g.position.y = 0;
  return g;
}


/* ---------- painted textures ---------- */
const tex = (w, h, f, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(PAGE < 1 && w * h > 3e5 ? shrink(c, PAGE) : c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...rep); } return t; };
const PIX = '"Geist Mono Variable",monospace', SANS = '"Geist Variable",sans-serif', MONO = '"Geist Mono Variable",monospace', HAND = 'Kalam,cursive', INK = '#14201b';
const wrap = (x, s, X, Y, W, L) => { let l = ''; for (const w of s.split(' ')) { if (x.measureText(l + w).width > W) { x.fillText(l, X, Y); Y += L; l = ''; } l += w + ' '; } x.fillText(l, X, Y); return Y + L; };

/* ---------- the notebook pages: each one is painted once, 1000 x 1340 ---------- */
const G1 = '#0b7a55', RED = '#c23b22', BLU = '#2b5aa0';
function page(n, draw, o = {}) { return tex(1000, 1340, (x, w, h) => {
  x.fillStyle = o.bg || '#fbf7ea'; x.fillRect(0, 0, w, h);
  if (!o.plain) { x.strokeStyle = '#8fb4c955'; x.lineWidth = 2; for (let y = 150; y < h - 60; y += 58) { x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); } }
  const g = x.createLinearGradient(n % 2 ? 0 : w, 0, n % 2 ? 130 : w - 130, 0); g.addColorStop(0, '#5a4a2a66'); g.addColorStop(1, '#5a4a2a00');
  x.lineCap = x.lineJoin = 'round'; draw(x, w, h, {
    t(s, X, Y, z = 100, c = INK, r = 0) { x.save(); x.translate(X, Y); x.rotate(r); x.fillStyle = c; x.font = `700 ${z}px Caveat,cursive`; x.fillText(s, 0, 0); x.restore(); },
    p(s, X, Y, W = 820, z = 46, c = '#1a2621') { x.fillStyle = c; x.font = `400 ${z}px ${HAND}`; let l = ''; for (const q of s.split(' ')) { if (x.measureText(l + q).width > W) { x.fillText(l, X, Y); Y += 58; l = ''; } l += q + ' '; } x.fillText(l, X, Y); return Y + 58; },
    l(w2, c, ...p) { x.strokeStyle = c; x.lineWidth = w2; x.beginPath(); x.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.stroke(); },
    c(X, Y, q, c, f) { x.beginPath(); x.arc(X, Y, q, 0, 7); if (f) { x.fillStyle = f; x.fill(); } if (c) { x.strokeStyle = c; x.lineWidth = 6; x.stroke(); } },
    tape(X, Y, W, r = 0) { x.save(); x.translate(X, Y); x.rotate(r); x.fillStyle = '#f1d98a99'; x.fillRect(-W / 2, -22, W, 44); x.restore(); }
  });
  x.fillStyle = g; x.fillRect(0, 0, w, h);
}); }
const notebookPages = () => [
  page(0, (x, w, h, k) => { x.fillStyle = '#e9e4d6'; x.fillRect(0, 0, w, h); let s = 3; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 4200; i++) { x.fillStyle = r() > .5 ? '#7a68400c' : '#ffffff30'; x.fillRect(r() * w, r() * h, 2 + r() * 9, 1 + r() * 2); } x.fillStyle = '#17191b'; x.fillRect(0, 0, 118, h); x.fillStyle = '#00000022'; x.fillRect(118, 0, 9, h); x.textAlign = 'center'; k.t('About', 560, 560, 330, '#17191b', -.03); k.t('me', 570, 880, 330, '#17191b', -.03); x.fillStyle = '#4b4f4c'; x.font = `400 70px ${HAND}`; x.fillText('Luara Silva', 560, 1150); }, {plain: 1}),
  page(0, (x, w, h, k) => { x.strokeStyle = '#0b7a5522'; x.lineWidth = 4; for (let i = 0; i < 9; i++) for (let j = 0; j < 12; j++) { const X = 70 + i * 110, Y = 70 + j * 110; x.strokeRect(X - 18, Y - 18, 36, 36); } x.fillStyle = '#fbf7ea'; x.beginPath(); x.roundRect(120, 420, 760, 430, 16); x.fill(); x.strokeStyle = G1; x.lineWidth = 6; x.stroke(); k.p('This notebook belongs to', 180, 520); k.t('Luara Silva', 176, 640, 130, G1); k.p('If you find it, write to', 180, 736); x.fillStyle = INK; x.font = `700 44px ${HAND}`; x.fillText(SITE.email, 180, 798); }, {plain: 1, bg: '#dcebd9'}),
  page(1, (x, w, h, k) => { k.t('Hi, I’m Luara.', 90, 230, 150); let y = k.p('I like opening closed boxes to find out how the thing inside works.', 94, 384); k.p('First it was cells and pollen. Now it is software.', 94, y + 30); const X = 500, Y = 950; for (const [a, b, c, d] of [[-190, 0, -190, 210], [190, 0, 190, 210], [0, 90, 0, 310], [-190, 210, 0, 310], [190, 210, 0, 310], [-190, 0, 0, 90], [190, 0, 0, 90], [-190, 0, 0, -90], [190, 0, 0, -90]]) k.l(9, G1, X + a, Y + b, X + c, Y + d); k.l(7, '#f0a23a', X, Y - 40, X, Y - 180); k.l(7, '#f0a23a', X - 70, Y - 40, X - 130, Y - 150); k.l(7, '#f0a23a', X + 70, Y - 40, X + 130, Y - 150); k.t('turn the page', 560, 1290, 62, RED, -.05); k.l(6, RED, 880, 1272, 940, 1262, 916, 1240); k.l(6, RED, 940, 1262, 922, 1286); }),
  page(2, (x, w, h, k) => { k.t('2016', 90, 200, 150, RED); k.t('The honey lab', 90, 320, 104); k.p('Laboratory technician at the Institute of Botany in São Paulo. I looked at honey through a microscope and named the pollen in it.', 94, 444); k.c(500, 960, 270, INK, '#f6d98a'); for (const [X, Y, q, n] of [[400, 880, 82, 12], [600, 860, 58, 9], [610, 1040, 96, 14], [420, 1090, 54, 8]]) { k.c(X, Y, q, '#9a5b12', '#eda82f'); for (let i = 0; i < n; i++) { const a = i / n * 6.283; k.l(6, '#9a5b12', X + Math.cos(a) * q, Y + Math.sin(a) * q, X + Math.cos(a) * (q + 17), Y + Math.sin(a) * (q + 17)); } k.c(X, Y, q * .3, '#9a5b1288'); } k.t('pollen!', 770, 760, 76, RED, .1); k.l(5, RED, 790, 780, 690, 840); }),
  page(3, (x, w, h, k) => { k.t('2018', 90, 200, 150, RED); k.t('The classroom', 90, 320, 104); k.p('Then I taught biology in São Paulo. If a class could follow it, I had understood it myself.', 94, 444); x.fillStyle = '#1f4a3a'; x.fillRect(110, 700, 780, 480); x.strokeStyle = '#8a5a30'; x.lineWidth = 20; x.strokeRect(110, 700, 780, 480); const W = '#f3f0e2'; x.strokeStyle = W; x.lineWidth = 7; x.beginPath(); x.ellipse(400, 940, 200, 150, -.1, 0, 7); x.stroke(); k.c(370, 950, 58, W); k.c(384, 940, 16, W, W); x.beginPath(); x.ellipse(500, 880, 48, 24, .5, 0, 7); x.stroke(); x.beginPath(); x.ellipse(490, 1010, 48, 24, -.5, 0, 7); x.stroke(); k.t('a cell', 660, 860, 84, W); k.l(5, W, 650, 850, 566, 880); k.t('a tiny app', 622, 1040, 68, '#7fe3b8'); }),
  page(4, (x, w, h, k) => { k.t('2021', 90, 200, 150, RED); k.t('The first line of code', 90, 320, 96); k.p('Plain JavaScript, small projects and a lot of bugs. Then React.', 94, 444); k.tape(260, 640, 170, -.08); k.tape(760, 640, 170, .06); x.fillStyle = '#101a16'; x.beginPath(); x.roundRect(110, 650, 780, 470, 14); x.fill(); x.font = `500 43px ${MONO}`; [['const', ' me = {', '#5fe0b2'], ['', "  was: 'biologist',", ''], ['', "  now: 'developer',", ''], ['', '  bugs: Infinity', ''], ['', '};', ''], ['while', ' (stuck) read();', '#5fe0b2']].forEach(([a, b, c], i) => { x.fillStyle = c || '#e9efe9'; x.fillText(a, 160, 740 + i * 68); x.fillStyle = '#e9efe9'; x.fillText(b, 160 + x.measureText(a).width, 740 + i * 68); }); k.t('still true', 640, 1250, 76, RED, -.05); k.l(5, RED, 700, 1190, 610, 1010); }),
  page(5, (x, w, h, k) => { k.t('A very long move', 90, 200, 118); k.p('São Paulo to Finland. New language, new trade, much less sun.', 94, 320); x.fillStyle = '#cfe3d2'; for (const P of [[150, 860, 300, 790, 400, 850, 420, 960, 330, 1080, 280, 1140, 235, 1110, 190, 1000], [640, 560, 760, 500, 840, 560, 820, 700, 740, 760, 680, 690]]) { x.beginPath(); x.moveTo((P[0] + P[2]) / 2, (P[1] + P[3]) / 2); for (let i = 2; i < P.length; i += 2) { const a = P[i], b = P[i + 1], c = P[(i + 2) % P.length], d = P[(i + 3) % P.length]; x.quadraticCurveTo(a, b, (a + c) / 2, (b + d) / 2); } x.closePath(); x.fill(); x.strokeStyle = G1; x.lineWidth = 5; x.stroke(); } x.setLineDash([22, 20]); x.strokeStyle = RED; x.lineWidth = 8; x.beginPath(); x.moveTo(330, 1010); x.bezierCurveTo(420, 700, 560, 900, 752, 640); x.stroke(); x.setLineDash([]); k.c(330, 1010, 17, null, RED); k.c(752, 640, 17, null, RED); k.t('São Paulo', 390, 1090, 82); k.t('Finland', 600, 860, 82); k.p('Portuguese, English, Finnish and Spanish: I can ask for coffee in four languages.', 94, 1226, 820, 42); }),
  page(6, (x, w, h, k) => { k.t('2024', 90, 200, 150, RED); k.t('Learning the trade', 90, 320, 104); let y = k.p('Software development studies at Omnia, and an internship at Codemenders in Espoo.', 94, 444); k.t('What I did there', 94, y + 70, 78, G1); y += 150; for (const s of ['Front-end SDK features', 'REST APIs', 'Refactoring old code', 'Mocha tests']) { x.strokeStyle = INK; x.lineWidth = 6; x.strokeRect(100, y - 38, 42, 42); k.l(9, G1, 106, y - 20, 122, y - 2, 156, y - 54); k.p(s, 186, y, 700, 48); y += 92; } k.t('all green!', 600, 1210, 92, RED, -.08); }),
  page(7, (x, w, h, k) => { k.t('2025', 90, 200, 150, RED); k.t('Back to school', 90, 320, 104); k.p('Software engineering at Metropolia in Helsinki. This time I am the one asking questions.', 94, 444); k.tape(500, 730, 190, .03); x.save(); x.translate(500, 940); x.rotate(-.04); x.fillStyle = '#fff'; x.fillRect(-300, -200, 600, 400); x.strokeStyle = '#c9c2ad'; x.lineWidth = 3; x.strokeRect(-300, -200, 600, 400); x.fillStyle = INK; x.textAlign = 'center'; x.font = `600 135px ${PIX}`; x.fillText('4.46', 0, 10); x.font = `400 42px ${HAND}`; x.fillText('average, out of 5', 0, 84); x.fillText('137 of 240 credits', 0, 146); x.restore(); }),
  page(8, (x, w, h, k) => { k.t('2026', 90, 200, 150, RED); k.t('Building in public', 90, 320, 104); k.p('Three hackathons, an engineering journal, and Twinora: scan a plant room and walk through it in the browser.', 94, 444); const B = (X, Y, s, z, c) => { const a = s * .87, b = s * .5; k.l(8, c, X, Y, X + a, Y - b, X, Y - 2 * b, X - a, Y - b, X, Y); k.l(8, c, X, Y, X, Y - z); k.l(8, c, X + a, Y - b, X + a, Y - b - z); k.l(8, c, X - a, Y - b, X - a, Y - b - z); k.l(8, c, X, Y - z, X + a, Y - b - z, X, Y - 2 * b - z, X - a, Y - b - z, X, Y - z); }; x.strokeStyle = '#14201b33'; x.lineWidth = 3; for (let i = -4; i < 5; i++) { x.beginPath(); x.moveTo(500 + i * 78 - 350, 1010 + i * 45); x.lineTo(500 + i * 78 + 350, 1010 + i * 45 - 404 + 404); } B(360, 1120, 130, 190, INK); B(610, 1190, 100, 110, INK); B(700, 1030, 90, 270, G1); k.t('pump', 800, 800, 74, G1); k.l(5, G1, 800, 806, 740, 840); }),
  page(9, (x, w, h, k) => { k.t('When I’m not coding', 90, 200, 112); k.p('I sew. A pattern is a plan: cut the pieces, join them in the right order, try it on, fix it.', 94, 320); x.save(); x.translate(110, 580); x.scale(2.05, 1.75); const P = new Path2D('M150 34 L128 42 Q116 84 134 122 L142 164 L92 330 Q90 338 98 340 Q200 356 302 340 Q310 338 308 330 L258 164 L266 122 Q284 84 272 42 L250 34 Q236 84 200 84 Q164 84 150 34Z'); x.fillStyle = '#f3e3b6'; x.fill(P); x.strokeStyle = INK; x.lineWidth = 3; x.stroke(P); x.setLineDash([9, 6]); x.strokeStyle = RED; x.lineWidth = 2.4; for (const s of ['M142 158 H258', 'M170 176 Q158 260 146 338', 'M230 176 Q242 260 254 338', 'M200 90 V340']) x.stroke(new Path2D(s)); x.setLineDash([]); x.restore(); k.t('cut 2', 690, 760, 78, BLU); k.t('fold', 556, 1090, 66, BLU, -1.57); }),
  page(10, (x, w, h, k) => { k.t('And I climb.', 90, 200, 130); k.p('Bouldering is debugging with your hands. You fall, look at the wall again, and try another way.', 94, 320); const Hs = [[250, 1200], [420, 1110], [330, 980], [560, 930], [470, 800], [690, 750], [600, 620]]; x.setLineDash([16, 16]); k.l(6, RED, ...Hs.flat()); x.setLineDash([]); Hs.forEach(([X, Y], i) => { x.save(); x.translate(X, Y); x.rotate(i * 1.3); x.fillStyle = [G1, '#f0a23a', BLU, RED][i % 4]; x.beginPath(); x.ellipse(0, 0, 52, 34, 0, 0, 7); x.fill(); x.fillStyle = '#0003'; x.beginPath(); x.ellipse(8, 6, 20, 11, 0, 0, 7); x.fill(); x.restore(); }); k.t('start', 90, 1230, 74); k.t('top!', 690, 610, 90, G1); k.t('fell here', 740, 960, 62, RED, .08); k.l(5, RED, 734, 940, 622, 930); }),
  page(11, (x, w, h, k) => { k.t('Next page:', 100, 300, 130); k.t('your project?', 100, 440, 150, G1); k.p('Tell me what you do and what your website should help with.', 104, 590, 780, 48); k.p('Leave me a voice message on the phone, or write to', 104, 800, 780, 48); x.fillStyle = INK; x.font = `700 50px ${HAND}`; x.fillText(SITE.email, 104, 940); k.t('Luara', 560, 1170, 170, BLU, -.08); }, {plain: 1, bg: '#f7edcb'})
];

export async function createDesk({canvas, disks, plans, onPick, onHover, still = false, onProgress = () => {}, onLost = () => {}, onBack = () => {}, day = false}) {
  // the graphics can be taken away at any time (out of memory, or a phone that puts the browser to sleep). A reload
  // right after a crash is refused by the browser, so the page asks for a tap instead (desk-hud.js, noDesk)
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); onLost('the graphics ran out of memory'); });
  canvas.addEventListener('webglcontextrestored', () => onBack());
  // the scene is built in steps, and the page gets a moment to draw the loading bar between them
  let ready = false, steps = 0; const rest = () => new Promise(r => { let d = 0; const f = () => { if (!d) { d = 1; r(); } }; requestAnimationFrame(() => setTimeout(f)); setTimeout(f, 60); }), step = () => { onProgress('build', ++steps / 9); return rest(); };
  const R = new T.WebGLRenderer({canvas, antialias: !PHONE && !LITE, powerPreference: PHONE ? 'default' : 'high-performance'});
  R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.22; R.shadowMap.enabled = !LITE; R.shadowMap.type = T.PCFShadowMap;
  const S = new T.Scene(); S.background = new T.Color(day ? 0xa9bba6 : 0x0b1512); S.fog = new T.Fog(day ? 0xa9bba6 : 0x0b1512, 20, 40);
  const cam = new T.PerspectiveCamera(28, 1, .05, 80), pm = new T.PMREMGenerator(R); const hu = await (await fetch(HDR)).arrayBuffer(), hd = new EXRLoader().parse(hu), ht = new T.DataTexture(hd.data, hd.width, hd.height, hd.format, hd.type); ht.colorSpace = T.LinearSRGBColorSpace; ht.minFilter = ht.magFilter = T.LinearFilter; ht.flipY = false; ht.needsUpdate = true; ht.mapping = T.EquirectangularReflectionMapping; S.environment = pm.fromEquirectangular(ht).texture;
  const sun = new T.DirectionalLight(0xffe9d2, 1); sun.position.set(-4.2, 8.6, 6.2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, {left: -8, right: 8, top: 8, bottom: -6, near: 1, far: 26}); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; sun.shadow.radius = 5; S.add(sun, sun.target);
  const std = (c, r = .6, m = 0, o = {}) => new T.MeshStandardMaterial({color: c, roughness: r, metalness: m, ...o});
  const blk = std(0x1a1c1f, .5, .25), ink = std(0x24272b, .5, .1), glow = new T.MeshBasicMaterial({color: 0x9df7d6, toneMapped: false});

  await step();
  /* wall + desk */
  const wall = mesh(new T.PlaneGeometry(26, 11.7), std(day ? 0xffffff : 0xa6ffff, .74, 0, {map: pic(day ? jPegDay : jPeg, 13.2, 5.94, 1), normalMap: pic(jPegN, 13.2, 5.94)}), 0, 4.6, -2.6); S.add(wall, mesh(new T.PlaneGeometry(26, 11.7), new T.MeshBasicMaterial({color: 0x04110b, transparent: true, opacity: day ? .1 : .3, alphaMap: pic(jGrime, 1.6, 1.4), depthWrite: false}), 0, 4.6, -2.592));
  const desk = mesh(rbox(24, .36, 9.6, .07), std(0xffffff, 1, 0, {map: pic(jWood, 2.2, 1.9, 1), normalMap: pic(jWoodN, 2.2, 1.9), roughnessMap: pic(jWoodR, 2.2, 1.9), normalScale: new T.Vector2(.9, .9)}), 0, -.18, 2.2); S.add(desk); // the desk's front, in the same wood, down past the bottom of the view: the hero ends on wood, not in the dark
  const under = mesh(new T.PlaneGeometry(26, 6), std(0xb8b8b8, 1, 0, {map: pic(jWood, 2.2, .55, 1), normalMap: pic(jWoodN, 2.2, .55)}), 0, -3.3, 6.6); S.add(under);

  // soft contact shadows: darkness where things touch the desk and where the wall meets it
  const soft = tex(128, 128, x => { const q = x.createRadialGradient(64, 64, 8, 64, 64, 64); q.addColorStop(0, '#000'); q.addColorStop(.55, '#0009'); q.addColorStop(1, '#0000'); x.fillStyle = q; x.fillRect(0, 0, 128, 128); }), softM = new T.MeshBasicMaterial({map: soft, color: 0x120803, transparent: true, opacity: .62, depthWrite: false, toneMapped: false});
  const ground = (id, b, c, z, rig) => { if (!['computer', 'tower', 'music', 'contact', 'notebook', 'sewing', 'tray'].includes(id)) return; const m = mesh(new T.PlaneGeometry(z.x * 1.28, z.z * 1.38), softM, c.x, .006, c.z, -Math.PI / 2); m.renderOrder = -1; rig.add(m); };

  const O = {}, hits = [], add = (id, g, o) => { const rig = new T.Group(); rig.add(g); S.add(rig); const b = new T.Box3().setFromObject(g), c = b.getCenter(new T.Vector3()), z = b.getSize(new T.Vector3()); const hit = new T.Mesh(new T.BoxGeometry(z.x + .12, z.y + .12, z.z + .12), new T.MeshBasicMaterial({visible: false})); hit.position.copy(c); hit.userData.id = id; rig.add(hit); hits.push(hit); ground(id, b, c, z, rig); O[id] = {id, g, rig, hit, h: 0, top: b.max.y, s: 1, ...o}; return O[id]; };

  await step();
  /* laptop: a plain matte black work machine */
  const SW = 3.1, SH = 1.962, LA = .2, LH = .17, LZ = -.62, SC = .16 + SH / 2, pc = new T.Group(), matt = std(0x121316, .52, .4);
  const alu = std(0x696b70, .44, 1), fx = -Math.PI / 2;
  { pc.add(mesh(slab(SW + .3, 2.24, .115, .15, .035), alu, 0, .1, .5, fx), mesh(slab(3.0, 1.3, .008, .05, .002), std(0x0b0b0d, .7), 0, .1585, .3, fx), mesh(slab(1.3, .5, .006, .05, .002), std(0x5f6166, .36, 1), 0, .1585, 1.27, fx));
    const kc = std(0x17181b, .62), im = new T.InstancedMesh(rbox(.18, .03, .172, .012, 2), kc, 70), m = new T.Matrix4(); let i = 0; for (let r = 0; r < 5; r++) for (let c = 0; c < 14; c++) { m.setPosition(-1.33 + c * .2047, .172, -.18 + r * .2); im.setMatrixAt(i++, m); } pc.add(im);
    pc.add(mesh(rbox(1.16, .03, .172, .012, 2), kc, 0, .172, .82)); for (const k of [-1, 1]) for (let q = 0; q < 4; q++) pc.add(mesh(rbox(.18, .03, .172, .012, 2), kc, k * (.71 + q * .2047), .172, .82));
    const leg = tex(1500, 650, x => { x.fillStyle = '#d6dad8'; x.textAlign = 'center'; x.font = `500 30px ${SANS}`; ['~1234567890-=', ' QWERTYUIOP[]\\', ' ASDFGHJKL;\'', ' ZXCVBNM,./'].forEach((q, r) => [...q].forEach((c, k) => x.fillText(c, 85 + k * 102, 197 + r * 100))); x.font = `500 19px ${SANS}`; for (let k = 0; k < 14; k++) x.fillText(k ? 'F' + k : 'esc', 85 + k * 102, 92); });
    pc.add(mesh(new T.PlaneGeometry(3, 1.3), new T.MeshStandardMaterial({map: leg, transparent: true, roughness: .8, depthWrite: false, emissive: 0xffffff, emissiveMap: leg, emissiveIntensity: .12}), 0, .1885, .3, fx), mesh(cyl(.055, 2.7, 20), std(0x101113, .5, .4), 0, .15, LZ - .01, 0, 0, Math.PI / 2)); for (const [x, z] of [[-1.4, -.4], [1.4, -.4], [-1.4, 1.4], [1.4, 1.4]]) pc.add(mesh(cyl(.07, .045, 16), matt, x, .022, z)); }
  /* wired mouse, plugged into the side of the laptop */
  { const ms = new T.Group(), sm = std(0x17181a, .62, .05), body = new T.SphereGeometry(1, 40, 22, 0, Math.PI * 2, 0, Math.PI / 2); body.scale(.2, .15, .33); const wl = mesh(cyl(.042, .035, 18), std(0x2b2c30, .7), 0, .118, -.17, 0, 0, Math.PI / 2);
    ms.add(mesh(body, sm, 0, .018, 0), wl, mesh(new T.BoxGeometry(.007, .012, .16), std(0x08090a), 0, .08, -.262, .75)); ms.position.set(2.08, 0, .98); ms.rotation.y = .1; ms.scale.setScalar(1.18); pc.add(ms);
    pc.add(mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[2.04, .05, .6], [2.0, .025, .38], [2.13, .022, .12], [2.12, .025, -.12], [1.96, .06, -.2], [1.8, .085, -.17]].map(p => new T.Vector3(...p))), 60, .017, 8), std(0x121316, .7)), mesh(rbox(.13, .05, .085, .012), std(0x2a2c31, .5), 1.77, .085, -.17)); }
  pc.add(mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[-1.68, .09, -.1], [-1.95, .09, -.1], [-2.12, .05, -.3], [-2.0, .03, -.75], [-1.75, .03, -1.15], [-1.7, .03, -2.2]].map(p => new T.Vector3(...p))), 60, .024, 10), std(0x17181a, .7)), mesh(rbox(.16, .06, .1, .02), std(0x2a2c2f, .5, .3), -1.76, .09, -.1));
  const lid = new T.Group(); lid.position.set(0, LH, LZ); lid.rotation.x = -LA; pc.add(lid);
  lid.add(mesh(slab(SW + .3, SH + .28, .07, .1, .016), alu, 0, SC - .015, 0), mesh(slab(SW + .25, SH + .23, .012, .08, .003), std(0x050506, .25), 0, SC - .015, .037), mesh(cyl(.018, .01, 14), std(0x1c2a3a, .15), 0, SC + SH / 2 + .05, .044, Math.PI / 2));
  lid.add(mesh(new T.PlaneGeometry(.66, .1), new T.MeshBasicMaterial({transparent: true, map: tex(496, 80, x => { x.fillStyle = '#6f757b'; x.font = `600 40px ${SANS}`; x.letterSpacing = '3px'; x.fillText('MY WORKSTATION', 4, 52); })}), -SW / 2 + .4, SC - SH / 2 - .064, .046));
  const sc = document.createElement('canvas'); sc.width = 1024; sc.height = 648; const st = new T.CanvasTexture(sc); st.colorSpace = T.SRGBColorSpace; st.anisotropy = 8;
  const scr = mesh(new T.PlaneGeometry(SW, SH), new T.MeshBasicMaterial({map: st, toneMapped: false}), 0, SC, .052); lid.add(scr);
  const glass = mesh(new T.PlaneGeometry(SW, SH), new T.MeshPhysicalMaterial({color: 0xffffff, transparent: true, opacity: .05, roughness: .2, clearcoat: .6, depthWrite: false}), 0, SC, .056); lid.add(glass);
  const sl = new T.PointLight(0x6fa8e8, 2, 5, 1.8); sl.position.set(0, 1.2, .5); pc.add(sl); add('computer', pc, {label: 'Use the computer', noLift: 1, wide: [0, 0, -.1], tall: [-.42, 0, -.55]});

  const HUES = [[0x8fa2ff, 0xa886f7, 0x86c4d6], [0x7dffd0, 0x35d79c, 0x8fe0ff], [0xffc08a, 0xf59a4a, 0xff8f7a]]; let hue = 0, fanV = 1;
  /* tower: glass side and front, drives go in at the top */
  const tw = new T.Group(), TWW = 1.14, TH = 2.5, TD = 1.9, fans = [], lights = [], slotP = new T.Vector3(0, TH - .24, TD / 2 + .02);
  const WHT = new T.Color(1, 1, 1), tint = (m, h) => m.color.setHex(HUES[h][m.userData.k]).lerp(WHT, m.userData.w).multiplyScalar(m.userData.w > .6 ? 1.7 : 1), lit3 = (k, o = {}, w = .5) => { const m = new T.MeshBasicMaterial({toneMapped: false, ...o}); m.userData.k = k; m.userData.w = w; tint(m, 0); lights.push(m); return m; };
  const led = mesh(new T.BoxGeometry(.05, .03, .02), new T.MeshBasicMaterial({color: 0x0c3527, toneMapped: false}), .36, TH - .34, TD / 2 + .05);
  { const hx = Math.PI / 2, X = -TWW / 2, sat = std(0x0d0e10, .42, .55), gloss = std(0x060708, .12, .3), plas = std(0x111215, .6, .15), gun = std(0x9da0a6, .42, .8), silv = std(0xa9adb4, .3, 1), dkm = std(0x1f2127, .45, .6), rub = std(0x0c0d0e, .85, 0, {bumpMap: knit, bumpScale: 1.2});
    const V = p => new T.CatmullRomCurve3(p.map(q => new T.Vector3(...q))), tube = (p, r, m) => tw.add(mesh(new T.TubeGeometry(V(p), 40, r, 12), m)), box = (w, h, d, m, x, y, z, r = .012) => tw.add(mesh(rbox(w, h, d, r, 2), m, x, y, z));
    // swept fan blades in one piece
    const rotor = (n, a, b, sw, wd, t) => { const L = []; for (let k = 0; k < n; k++) { const q = k / n * 6.2832, S1 = new T.Shape(), at = (r, g) => [Math.cos(q + g) * r, Math.sin(q + g) * r]; S1.moveTo(...at(a, 0)); S1.quadraticCurveTo(...at((a + b) / 2, sw * .35), ...at(b, sw)); S1.absarc(0, 0, b, q + sw, q + sw + wd, false); S1.quadraticCurveTo(...at((a + b) / 2, sw * .55 + wd), ...at(a, wd * .75)); L.push(S1); } return new T.ExtrudeGeometry(L, {depth: t, bevelEnabled: true, bevelSize: .003, bevelThickness: .003, bevelSegments: 1, curveSegments: 6}); };
    // case
    box(TWW, .07, TD, sat, 0, TH - .035, 0, .025); box(TWW, .16, TD, sat, 0, .16, 0, .03); box(TWW, TH - .1, .07, sat, 0, TH / 2 + .03, -TD / 2 + .035, .02); box(.05, TH - .1, TD, sat, TWW / 2 - .025, TH / 2 + .03, 0, .015); for (const x of [-1, 1]) box(.05, TH - .1, .07, sat, x * (TWW / 2 - .025), TH / 2 + .03, TD / 2 - .035, .015); box(TWW, .3, .07, sat, 0, TH - .22, TD / 2 - .035, .015);
    for (const [x, z] of [[-.38, .76], [.38, .76], [-.38, -.76], [.38, -.76]]) tw.add(mesh(cyl(.075, .09, 20, .09), gloss, x, .045, z), mesh(cyl(.092, .02, 20), silv, x, .085, z));
    { const wT = tex(256, 300, (x, w, h) => { x.fillStyle = '#040407'; x.fillRect(0, 0, w, h); const q = x.createRadialGradient(130, 90, 10, 130, 110, 170); q.addColorStop(0, '#4c55a0'); q.addColorStop(.5, '#23264f'); q.addColorStop(1, '#04040700'); x.fillStyle = q; x.fillRect(0, 0, w, h); }), sT = tex(128, 32, x => { const q = x.createLinearGradient(0, 0, 128, 0); q.addColorStop(0, '#040407'); q.addColorStop(.6, '#141428'); q.addColorStop(1, '#34325c'); x.fillStyle = q; x.fillRect(0, 0, 128, 32); }), em = (m, e) => std(0xffffff, .7, 0, {map: m, emissive: 0xffffff, emissiveMap: m, emissiveIntensity: e, side: T.DoubleSide});
      const a = mesh(new T.PlaneGeometry(TWW - .08, 1.7), em(sT, .5), 0, 1.53, TD / 2 - .15), c = mesh(new T.PlaneGeometry(TWW - .08, 1.7), em(sT, .5), 0, 1.53, -TD / 2 + .08), fl = mesh(new T.PlaneGeometry(TD - .1, TWW - .1), std(0xffffff, .3, .3, {map: tex(256, 160, (x, w, h) => { x.fillStyle = '#08080c'; x.fillRect(0, 0, w, h); const q = x.createRadialGradient(128, 60, 6, 128, 70, 130); q.addColorStop(0, '#4a4878'); q.addColorStop(1, '#0a0a1000'); x.fillStyle = q; x.fillRect(0, 0, w, h); x.filter = 'blur(10px)'; x.fillStyle = '#000000d8'; x.fillRect(30, 60, 200, 90); })}), 0, .684, 0, -hx, 0, -hx); tw.add(a, c, fl, mesh(new T.PlaneGeometry(TD - .1, TH - .3), em(wT, .5), TWW / 2 - .058, TH / 2 + .08, 0, 0, -hx)); }
    // motherboard with parts standing on it
    const pcb = tex(700, 860, (x, w, h) => { x.fillStyle = '#0d0f12'; x.fillRect(0, 0, w, h); x.lineWidth = 2; for (let k = 0; k < 74; k++) { const a = 16 + k * 9.2, y = 520 - (k * 53) % 210; x.strokeStyle = k % 3 ? '#1b1f26' : '#262b35'; x.beginPath(); x.moveTo(a, h); x.lineTo(a, y); x.lineTo(a + 26, y - 40); x.lineTo(a + 26, 20 + (k * 41) % 120); x.stroke(); } for (let k = 0; k < 260; k++) { const a = (k * 97) % 680, b = (k * 151) % 840, q = k % 5; x.fillStyle = ['#3b3f48', '#8b7a4a', '#23262c', '#585d68', '#15171b'][q]; x.fillRect(a, b, 5 + q * 2, 4 + (k % 3) * 2); } x.fillStyle = '#c8ccd2'; x.font = `500 13px ${SANS}`; for (let k = 0; k < 40; k++) x.fillText('C' + (k * 7 + 11), (k * 173) % 650, (k * 211) % 840); });
    tw.add(mesh(rbox(.02, 1.62, 1.32, .008, 1), std(0x0c0e10, .6), .435, 1.52, -.14), mesh(new T.PlaneGeometry(1.31, 1.61), std(0xffffff, .5, .15, {map: pcb}), .424, 1.52, -.14, 0, -hx));
    const fins = (w, h, d, n, x, y, z, up) => { box(w, h, d, dkm, x, y, z); for (let k = 0; k < n; k++) { const o = (k + .5) / n - .5; tw.add(mesh(new T.BoxGeometry(w * .7, up ? h / n * .45 : h * .96, up ? d * .96 : d / n * .45), dkm, x - w * .55, y + (up ? o * h : 0), z + (up ? 0 : o * d))); } };
    fins(.13, .15, .56, 12, .35, 2.18, -.3, 0); fins(.13, .62, .15, 13, .35, 1.86, -.66, 1); box(.2, .8, .11, gun, .32, 1.86, -.76); fins(.07, .3, .3, 8, .38, 1.0, .3, 1); box(.05, .1, .62, gun, .39, 1.36, -.1); box(.05, .1, .5, gun, .39, .86, -.2);
    const cap = new T.InstancedMesh(new T.CylinderGeometry(.018, .018, .06, 10), std(0x8c9099, .35, .8), 26), cm = new T.Matrix4().makeRotationZ(hx); for (let k = 0; k < 26; k++) { cm.setPosition(.4, k < 12 ? 2.05 : 1.48, k < 12 ? -.52 + k * .045 : -.5 + (k - 12) * .045); cap.setMatrixAt(k, cm); } tw.add(cap);
    for (const y of [1.27, .78]) box(.05, .035, 1.0, plas, .39, y, -.12, .005);
    // memory: metal sticks with a frosted light bar
    for (let k = 0; k < 4; k++) { const z = .2 + k * .074; box(.4, .6, .036, dkm, .23, 1.76, z, .008); tw.add(mesh(rbox(.05, .6, k % 2 ? .042 : .02, .008, 2), k % 2 ? lit3(2, {}, .72) : dkm, k % 2 ? -.02 : .03, 1.76, z)); }
    // light: soft haze textures tinted by the current colour
    const haze = tex(256, 256, x => { const q = x.createRadialGradient(128, 128, 0, 128, 128, 128); q.addColorStop(0, '#0000'); q.addColorStop(.36, '#ffffff10'); q.addColorStop(.6, '#ffffff8c'); q.addColorStop(.68, '#ffffff70'); q.addColorStop(1, '#fff0'); x.fillStyle = q; x.fillRect(0, 0, 256, 256); }), glowD = tex(256, 256, x => { x.fillStyle = '#050508'; x.fillRect(0, 0, 256, 256); const q = x.createRadialGradient(128, 128, 20, 128, 128, 128); q.addColorStop(0, '#0b0a10'); q.addColorStop(.14, '#17141f'); q.addColorStop(.22, '#ffffff'); q.addColorStop(.3, '#f0eaff'); q.addColorStop(.42, '#a79fc4'); q.addColorStop(.75, '#6d6788'); q.addColorStop(.93, '#39354a'); q.addColorStop(1, '#08080c'); x.fillStyle = q; x.beginPath(); x.arc(128, 128, 128, 0, 7); x.fill(); }), hz = (k, o) => { const m = lit3(k, {map: haze, transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false}, .12); return m; }, blur = tex(128, 128, x => { const q = x.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, '#ffffffcc'); q.addColorStop(.3, '#ffffff70'); q.addColorStop(.65, '#ffffff1c'); q.addColorStop(1, '#fff0'); x.fillStyle = q; x.fillRect(0, 0, 128, 128); }), spill = (w, h, o, x, y, z) => tw.add(mesh(new T.PlaneGeometry(w, h), lit3(1, {map: blur, transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false}, .15), x, y, z, 0, -hx));
    spill(.5, .95, .7, -.06, 1.76, .33); spill(.8, .8, .4, .1, 1.78, -.2); tw.add(mesh(new T.PlaneGeometry(1.8, 1.5), lit3(0, {map: blur, transparent: true, opacity: .2, blending: T.AdditiveBlending, depthWrite: false}, 0), .15, 1.75, -.1, 0, -hx));
    // liquid cooler: glass-topped pump, sleeved tubes, radiator and its fans
    const ring = (r, w, m, x, y, z, ry = hx) => tw.add(mesh(new T.TorusGeometry(r, w, 12, 56), m, x, y, z, 0, ry));
    tw.add(mesh(cyl(.235, .24, 44), plas, .32, 1.78, -.2, 0, 0, hx), mesh(cyl(.225, .03, 44), gloss, .21, 1.78, -.2, 0, 0, hx), mesh(cyl(.235, .03, 44), silv, .38, 1.78, -.2, 0, 0, hx)); { const fr = tex(256, 256, x => { const q = x.createRadialGradient(128, 128, 0, 128, 128, 128); q.addColorStop(.5, '#0000'); q.addColorStop(.56, '#fff'); q.addColorStop(.66, '#d0c8e8'); q.addColorStop(.86, '#8f86b0'); q.addColorStop(1, '#5a5470'); x.fillStyle = q; x.fillRect(0, 0, 256, 256); }); tw.add(mesh(new T.CircleGeometry(.225, 56), lit3(1, {map: fr, transparent: true, opacity: .62}, .1), .19, 1.78, -.2, 0, -hx)); ring(.123, .012, lit3(1, {}, .92), .186, 1.78, -.2); }
    for (const [a, b, c] of [[.07, .12, .5], [-.07, .0, .62]]) { tube([[.24, 1.78 + a, -.04], [.1, 1.8 + a, .1], [-.02 - b, 1.9 + a, .34], [-.02 - b, 2.12, c], [.06, 2.3, c + .04]], .042, rub); tw.add(mesh(cyl(.05, .07, 18), silv, .22, 1.78 + a, -.03, hx)); }
    box(.62, .1, 1.56, sat, .06, 2.36, .02); const grill = new T.InstancedMesh(new T.BoxGeometry(.6, .07, .006), dkm, 60), gm = new T.Matrix4(); for (let k = 0; k < 60; k++) { gm.setPosition(.055, 2.36, -.74 + k * .0257); grill.setMatrixAt(k, gm); } grill.position.x = -.012; tw.add(grill);
    for (const z of [-.38, .42]) { box(.6, .085, .74, plas, .06, 2.255, z); for (const q of [2.3, 2.215]) { tw.add(mesh(rbox(.016, .02, .54, .006, 2), lit3(1, {}, .82), -.25, q, z)); spill(.8, .16, .75, -.262, q, z); } }
    // graphics card: brushed metal shroud with three real fans
    { const q = new T.Shape(), F3 = [-.51, 0, .49]; q.moveTo(-.78, -.2); q.bezierCurveTo(-.74, -.27, -.6, -.27, -.51, -.268); q.bezierCurveTo(-.36, -.265, -.36, -.2, -.255, -.2); q.bezierCurveTo(-.15, -.2, -.15, -.268, 0, -.268); q.bezierCurveTo(.15, -.268, .14, -.2, .245, -.2); q.bezierCurveTo(.35, -.2, .36, -.268, .5, -.268); q.lineTo(.72, -.25); q.quadraticCurveTo(.78, -.23, .78, -.14); q.lineTo(.78, .2); q.quadraticCurveTo(.77, .27, .69, .27); q.lineTo(.5, .268); q.bezierCurveTo(.36, .268, .35, .19, .245, .19); q.bezierCurveTo(.14, .19, .15, .268, 0, .268); q.bezierCurveTo(-.15, .268, -.15, .19, -.255, .19); q.bezierCurveTo(-.36, .19, -.36, .268, -.51, .268); q.lineTo(-.7, .27); q.quadraticCurveTo(-.78, .26, -.78, .18); q.closePath(); for (const z of F3) { const c = new T.Path(); c.absarc(z, 0, .212, 0, 6.2832, true); q.holes.push(c); }
      const card = new T.Group(); card.position.set(-.3, 1.07, -.06); card.rotation.y = -hx; for (const [a, b] of [[-.255, 1], [.245, 1], [-.255, -1], [.245, -1]]) { const w = new T.Shape(); w.moveTo(-.1, .16 * b + .02 * b); w.quadraticCurveTo(0, .1 * b, .1, .18 * b); w.quadraticCurveTo(.03, .02 * b, 0, .02 * b); w.quadraticCurveTo(-.03, .02 * b, -.1, .18 * b); card.add(mesh(new T.ShapeGeometry(w), std(0x0a0b0d, .35, .4, {side: T.DoubleSide}), a, 0, .062)); } card.add(mesh(new T.ExtrudeGeometry(q, {depth: .05, bevelEnabled: true, bevelSize: .02, bevelThickness: .026, bevelSegments: 5, curveSegments: 40}), std(0xa39d94, .34, .86), 0, 0, -.02), mesh(rbox(1.56, .53, .04, .02, 2), std(0x0c0d0f, .5, .3), 0, 0, -.03), mesh(rbox(1.52, .5, .32, .02, 2), std(0x0a0b0c, .7, .2), -.02, 0, -.2), mesh(rbox(1.56, .02, .4, .005, 1), std(0x15161a, .4, .6), -.02, .285, -.2));
      for (const z of [-.51, 0, .49]) card.add(mesh(new T.TorusGeometry(.222, .012, 10, 60), std(0xc9ccd1, .22, 1), z, 0, .03));
      for (const z of [-.51, 0, .49]) { card.add(mesh(new T.TorusGeometry(.208, .009, 10, 60), silv, z, 0, .036), mesh(new T.CircleGeometry(.208, 40), std(0x040405, .9), z, 0, -.03)); const f = new T.Group(); f.position.set(z, 0, -.01); f.add(mesh(rotor(11, .058, .196, .5, .34, .01), std(0x1d1f23, .38, .35)), mesh(cyl(.066, .035, 30), plas, 0, 0, .012, hx), mesh(new T.CircleGeometry(.046, 28), std(0xb59f86, .35, .95), 0, 0, .031)); fans.push(f); card.add(f); }
      tw.add(card); for (let k = 0; k < 6; k++) tube([[-.1, 1.36, .5 + k * .026], [-.16, 1.48, .55 + k * .026], [-.02, 1.5, .72 + k * .012], [.2, 1.2, .78], [.3, .8, .78]], .012, k % 2 ? rub : std(0x2a2c31, .8)); for (let k = 0; k < 8; k++) tube([[.36, 1.55 + k * .035, .53], [.26, 1.55 + k * .035, .64], [.3, 1.5 + k * .03, .78], [.4, 1.3, .8]], .013, rub); }
    // power supply cover
    box(TWW - .1, .44, TD - .16, gloss, .0, .46, 0, .015); for (let k = 0; k < 9; k++) tw.add(mesh(new T.BoxGeometry(.008, .012, .34), std(0x1c1e21, .5), X + .042, .36 + k * .026, -.55)); 
    // rear fan, seen from the side
    ring(.285, .038, lit3(1, {}, .3), -.06, 1.84, -.83, 0); ring(.262, .014, lit3(1, {}, .92), -.06, 1.84, -.8, 0); { const f = new T.Group(); f.position.set(-.06, 1.84, -.86); f.add(mesh(rotor(9, .06, .235, .5, .42, .012), std(0x2a2733, .4)), mesh(cyl(.075, .04, 24), plas, 0, 0, .01, hx)); fans.push(f); tw.add(f, mesh(new T.PlaneGeometry(.86, .86), hz(1, 1), -.06, 1.84, -.79)); } tw.add(mesh(new T.PlaneGeometry(.66, .66), hz(1, .6), .185, 1.78, -.2, 0, -hx));
    const inn = new T.PointLight(HUES[0][1], 3.4, 2.4, 1.5); inn.position.set(-.34, 1.9, .05); const key = new T.PointLight(0xe8e6ff, 1.5, 1.6, 1.4); key.position.set(-.85, 1.55, .15); tw.add(key); tw.add(inn); tw.userData.inn = inn;
    // side glass: thin black border, screws, a clean reflection
    const gM = new T.MeshPhysicalMaterial({color: 0x07080b, transparent: true, opacity: .1, roughness: .03, envMapIntensity: 3.4, clearcoat: 1, depthWrite: false}), pane = mesh(new T.PlaneGeometry(TD - .02, TH - .22), gM, X - .012, TH / 2 + .05, 0, 0, -hx); pane.userData.noShadow = 1; tw.add(pane, mesh(new T.PlaneGeometry(TD - .2, TH - .4), new T.MeshBasicMaterial({map: tex(128, 160, x => { const q = x.createLinearGradient(0, 160, 128, 0); q.addColorStop(0, '#fff6'); q.addColorStop(.28, '#fff2'); q.addColorStop(.29, '#fff0'); q.addColorStop(.62, '#fff0'); q.addColorStop(.63, '#fff1'); q.addColorStop(1, '#fff0'); x.fillStyle = q; x.fillRect(0, 0, 128, 160); }), color: 0x9aa8c0, transparent: true, opacity: .16, blending: T.AdditiveBlending, depthWrite: false}), X - .01, TH / 2 + .05, 0, 0, -hx));
    for (const [y, h] of [[.27, .07], [TH - .105, .09]]) box(.014, h, TD - .02, gloss, X - .006, y, 0, .005); for (const z of [-1, 1]) { box(.014, TH - .22, .1, gloss, X - .006, TH / 2 + .05, z * (TD / 2 - .06), .005); for (const y of [.28, TH - .11]) tw.add(mesh(cyl(.026, .022, 20), silv, X - .02, y, z * (TD / 2 - .05), 0, 0, hx), mesh(cyl(.012, .006, 6), plas, X - .033, y, z * (TD / 2 - .05), 0, 0, hx)); }
    // front: three lit fans behind smoked glass
    for (let i = 0; i < 3; i++) { const y = .42 + i * .64, k = i === 1 ? 2 : 1, f = new T.Group(); f.position.set(0, y, TD / 2 - .08); f.add(mesh(rbox(.98, .64, .05, .03, 2), plas, 0, 0, -.03), mesh(new T.CircleGeometry(.29, 56), lit3(k, {map: glowD}, .22), 0, 0, .002)); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) f.add(mesh(cyl(.016, .01, 12), silv, a * .31, b * .27, 0, hx));
      const bl = new T.Group(); bl.position.z = .012; bl.add(mesh(rotor(7, .1, .278, .5, .5, .008), new T.MeshPhysicalMaterial({color: 0x9c94b8, transparent: true, opacity: .2, roughness: .35, clearcoat: 1})), mesh(cyl(.066, .03, 32), plas, 0, 0, .012, hx), mesh(new T.TorusGeometry(.082, .012, 10, 44), lit3(k, {}, .85), 0, 0, .02)); f.add(bl); fans.push(bl); tw.add(f, mesh(new T.PlaneGeometry(.96, .96), hz(k, .2), 0, y, TD / 2 + .035)); }
    const front = mesh(new T.PlaneGeometry(TWW - .02, TH - .5), gM.clone(), 0, 1.06, TD / 2 + .02); front.material.opacity = .12; front.userData.noShadow = 1; tw.add(front); for (const x of [-1, 1]) box(.03, TH - .46, .014, gloss, x * (TWW / 2 - .02), 1.06, TD / 2 + .012, .004);
    box(TWW - .1, .2, .06, gloss, 0, TH - .26, TD / 2 + .01, .02); tw.add(mesh(new T.BoxGeometry(.8, .045, .03), std(0x000000, .9), 0, TH - .24, TD / 2 + .035), led, mesh(cyl(.034, .016, 28), silv, -.36, TH + .004, .72), mesh(new T.TorusGeometry(.04, .005, 8, 32), lit3(0), -.36, TH + .003, .72, hx)); for (let k = 0; k < 2; k++) box(.09, .008, .034, std(0x000000, .9), -.18 + k * .14, TH, .72, .003);
    add('tower', tw, {label: 'My PC: drives go in here', noLift: 1, wide: [2.62, 0, -1.45, .98], tall: [1.36, 0, -1.8, .85], s: 1.2, sTall: 1.08}); }



  await step();
  const up2 = tex(128, 64, x => { const im = x.createImageData(128, 64); for (let j = 0; j < 64; j++) for (let i = 0; i < 128; i++) { const u = Math.min(1, Math.min(i, 127 - i) / 34), k = (j * 128 + i) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = 255; im.data[k + 3] = 235 * Math.pow(1 - j / 63, 3) * u * u * (3 - 2 * u); } x.putImageData(im, 0, 0); });
  /* floppy holder = the black box */
  const tray = new T.Group(), TW = 3.86;
  { tray.add(mesh(new T.BoxGeometry(TW, .06, .9), blk, 0, .03, 0), mesh(new T.BoxGeometry(TW, .34, .05), blk, 0, .17, .43), mesh(new T.BoxGeometry(TW, .62, .05), blk, 0, .31, -.43), mesh(new T.BoxGeometry(.05, .4, .9), blk, -TW / 2, .2, 0), mesh(new T.BoxGeometry(.05, .4, .9), blk, TW / 2, .2, 0));
    tray.add(mesh(new T.BoxGeometry(TW - .06, .034, .03), glow, 0, .034, .475)); { const q = mesh(new T.PlaneGeometry(TW + .5, .7), new T.MeshBasicMaterial({map: up2, color: 0x46c795, blending: T.AdditiveBlending, transparent: true, depthWrite: false, side: T.DoubleSide}), 0, .007, .8, -Math.PI / 2); tray.add(q); } tray.add(mesh(new T.PlaneGeometry(3.5, .27), new T.MeshBasicMaterial({transparent: true, toneMapped: false, map: tex(1680, 130, (x, w, h) => { x.fillStyle = '#74dcb4'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `600 98px ${SANS}`; x.letterSpacing = '13px'; x.fillText('FREELANCING SHOWCASE', w / 2 + 6, h / 2 + 4); })}), 0, .175, .462)); S.add(tray); O.tray = {rig: tray, wide: [-4.1, 0, .7, .17], tall: [0, 0, 1.75, 0], s: 1, deco: 1, sTall: .98}; }
  disks.forEach((d, i) => {
    const g = new T.Group(), body = std(d.color, .55, .15, {roughnessMap: scuff}), shell = std(0x222528, .5, .4);
    g.add(mesh(rbox(1.08, 1.12, .1, .045, 4), shell), mesh(rbox(1.095, .2, .112, .03), body, 0, .33, 0), mesh(rbox(.5, .05, .06, .012), std(0x101214, .5), -.12, .575, 0)); for (let i = 0; i < 9; i++) g.add(mesh(new T.BoxGeometry(.026, .046, .064), M.amber, -.32 + i * .05, .58, 0));
    for (const [x, y] of [[-.47, -.5], [.47, -.5], [-.47, .5], [.47, .5]]) g.add(mesh(cyl(.022, .012, 12), M.steel, x, y, .05, Math.PI / 2)); g.add(mesh(new T.PlaneGeometry(.5, .13), new T.MeshBasicMaterial({transparent: true, map: tex(400, 104, x => { x.fillStyle = '#f3efe6'; x.font = `650 74px ${SANS}`; x.fillText('SSD', 6, 78); })}), -.24, .33, .0575));
    const lt = tex(640, 480, (x, w, h) => { x.fillStyle = '#fbf8ef'; x.beginPath(); x.roundRect(0, 0, w, h, 20); x.fill(); x.save(); x.clip(); x.fillStyle = d.css; x.fillRect(0, 0, w, 104); x.restore(); x.fillStyle = '#fff'; x.font = '700 80px "Barlow Condensed"'; x.letterSpacing = '4px'; x.fillText(d.kind, 24, 80); x.letterSpacing = '0px';
      x.fillStyle = '#080c0a'; let z = 210; do x.font = `700 ${z--}px "Barlow Condensed"`; while (x.measureText(d.short).width > w - 44); x.save(); x.translate(22, 300); x.scale(1, 1.28); x.fillText(d.short, 0, 0); x.restore(); x.font = '700 86px "Barlow Condensed"'; x.fillStyle = '#33413a'; x.fillText(d.town, 24, 432); }); lt.anisotropy = 16;
    g.add(mesh(new T.PlaneGeometry(1.02, .765), std(0xffffff, .8, 0, {map: lt, transparent: true, emissive: 0xffffff, emissiveMap: lt, emissiveIntensity: .16}), 0, -.158, .053));
    const q = add('disk:' + d.id, g, {label: d.name, disk: i, t: 0}); q.home = [-1.26 + i * 1.26, .9, .05];
  });

  await step();
  /* bluetooth speaker: a fabric cylinder with a light strip that follows the music */
  const bb = new T.Group(), reels = [], cones = [], bars = [];
  { const R0 = .46, L = 1.62, lay = new T.Group(); lay.position.y = R0 + .05; bb.add(lay);
    { const P = [], r = .17; for (let k = 0; k <= 10; k++) { const a = k / 10 * Math.PI / 2; P.push(new T.Vector2(R0 - r + Math.sin(a) * r, -L / 2 - .05 + r - Math.cos(a) * r)); } for (let k = 10; k >= 0; k--) { const a = k / 10 * Math.PI / 2; P.push(new T.Vector2(R0 - r + Math.sin(a) * r, L / 2 + .05 - r + Math.cos(a) * r)); } const G = new T.LatheGeometry(P, 72), u = G.attributes.uv, p = G.attributes.position; for (let k = 0; k < u.count; k++) u.setY(k, p.getY(k) / L + .5); lay.add(mesh(G, std(0x2a2e35, .9, 0, {map: knit, bumpMap: knit, bumpScale: 4}), 0, 0, 0, 0, 0, Math.PI / 2)); }
    for (const k of [-1, 1]) { const c = new T.Group(); c.position.set(k * (L / 2 + .052), 0, 0); c.rotation.y = k * Math.PI / 2; c.add(mesh(new T.CircleGeometry(R0 - .15, 44), std(0x0b0c0e, .75)), mesh(new T.TorusGeometry(.27, .03, 10, 40), std(0x141518, .6), 0, 0, .005), mesh(new T.SphereGeometry(.2, 26, 12, 0, 7, 0, 1.1), std(0x1a1b1e, .5, .2), 0, 0, -.09, Math.PI / 2)); cones.push(c); lay.add(c); }
    lay.add(mesh(rbox(.74, .03, .16, .014), std(0x15171c, .5), 0, R0 + .005, .04)); for (let i = 0; i < 4; i++) lay.add(mesh(cyl(.034, .02, 18), std(0x3a3c41, .7), -.24 + i * .16, R0 + .025, .04));
    for (let i = 0; i < 12; i++) { const m = mesh(rbox(.085, .035, .02, .01, 2), new T.MeshBasicMaterial({color: 0x101114, toneMapped: false}), -.605 + i * .11, -.2, R0 - .028, .45); bars.push(m); lay.add(m); }
    bb.add(mesh(rbox(1.2, .07, .34, .03), std(0x101216, .8), 0, .035, 0)); add('music', bb, {label: 'Play music', wide: [4.45, 0, -.1, -.16], tall: [-1.05, 0, 4.2, .14], s: .84, sTall: .72}); }

  /* cell phone on a small stand */
  const hs = new T.Group(); let PT = null; const phoneArt = (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0f3d30'); g.addColorStop(1, '#06140f'); x.fillStyle = g; x.beginPath(); x.roundRect(0, 0, w, h, 46); x.fill(); x.fillStyle = '#000'; x.beginPath(); x.arc(w / 2, 34, 13, 0, 7); x.fill(); if (PT) return; x.textAlign = 'center'; x.fillStyle = '#f3efe2'; x.font = `600 58px ${SANS}`; x.fillText('Leave me', w / 2, 190); x.fillText('a voice', w / 2, 260); x.fillText('message', w / 2, 330); x.fillStyle = '#ff4b36'; x.beginPath(); x.arc(w / 2, 560, 118, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.roundRect(w / 2 - 28, 486, 56, 100, 28); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 11; x.lineCap = 'round'; x.beginPath(); x.arc(w / 2, 560, 48, .1, 3.04); x.stroke(); x.beginPath(); x.moveTo(w / 2, 608); x.lineTo(w / 2, 634); x.stroke(); x.fillStyle = '#ffffff99'; x.beginPath(); x.roundRect(w / 2 - 66, h - 34, 132, 9, 5); x.fill(); }; PT = null; const PT0 = tex(420, 880, phoneArt); PT = 1; const PT1 = tex(420, 880, phoneArt), phM = new T.MeshBasicMaterial({map: PT0, toneMapped: false, transparent: true});
  { const p = new T.Group(); p.add(mesh(rbox(.92, .08, .8, .035), ink, 0, .04, .02), mesh(rbox(.9, .1, .1, .03), ink, 0, .12, .32), mesh(rbox(.5, 1.0, .07, .03), ink, 0, .52, -.12, -.3));
    hs.add(mesh(slab(.86, 1.72, .085, .11, .02), std(0x2b2d31, .28, .9), 0, .85, 0), mesh(slab(.83, 1.69, .01, .1, .003), std(0x040505, .12), 0, .85, .038), mesh(new T.PlaneGeometry(.775, 1.624), phM, 0, .85, .0455), mesh(rbox(.012, .2, .03, .005), M.steel, .424, 1.15, 0)); hs.position.set(0, .13, .25); hs.rotation.x = -.3; p.add(hs);
    add('contact', p, {label: 'Leave me a voice message', wide: [5.48, 0, 1.2, -.32], tall: [1.12, 0, 4.75, -.22], sTall: .72}); }

  /* price card, ID card, CV: paper things */
  const paper = (w, h, t, e = 0) => mesh(new T.PlaneGeometry(w, h), std(0xffffff, .85, 0, {map: t, side: T.DoubleSide, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: e}));
  await step();
  /* freelancing poster */
  const PW = 1.56, PH = 2.13;
  { const g = new T.Group(), t = tex(1400, 1912, (x, w, h) => {
      // a printed service sheet: two blocks of green ink on cream paper, khaki and yellow lettering, line drawing
      const GR = '#0b3f2b', K = '#12382a', K2 = '#4c5f50', CR = '#f1ead6', KH = '#cfc198', Y = '#f4c21f', F = '"Barlow Condensed"'; let sd = 11; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
      const tx = (s, X, Y0, px, wt = 500, c = K, max = 9e3, al = 'left', fam = F) => { x.textAlign = al; x.fillStyle = c; do x.font = `${wt} ${px--}px ${fam}`; while (x.measureText(s).width > max); x.fillText(s, X, Y0); const q = x.measureText(s).width; x.textAlign = 'left'; return q; };
      const ln = (W0, c, ...p) => { x.strokeStyle = c; x.lineWidth = W0; x.beginPath(); for (let i = 0; i < p.length; i += 2) i ? x.lineTo(p[i], p[i + 1]) : x.moveTo(p[0], p[1]); x.stroke(); };
      x.fillStyle = CR; x.fillRect(0, 0, w, h); x.lineJoin = x.lineCap = 'round';
      for (let i = 0; i < 5200; i++) { x.fillStyle = rnd() > .5 ? '#6b552710' : '#ffffff30'; x.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 5, 1 + rnd() * 2); }
      // rolled ink: rough edge, streaks of the roller, small gaps where the paper shows
      const inkBlock = (p, ang) => { x.save(); x.beginPath(); for (let i = 0; i < p.length; i++) { const [X0, Y0] = p[i], [X1, Y1] = p[(i + 1) % p.length], n = Math.ceil(Math.hypot(X1 - X0, Y1 - Y0) / 13); for (let k = 0; k < n; k++) x.lineTo(X0 + (X1 - X0) * k / n + (rnd() - .5) * 5, Y0 + (Y1 - Y0) * k / n + (rnd() - .5) * 5); } x.closePath(); x.fillStyle = GR; x.fill(); x.clip();
        const xs = p.map(q => q[0]), ys = p.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); x.translate((x0 + x1) / 2, (y0 + y1) / 2); x.rotate(ang); const W0 = x1 - x0 + 200, H0 = y1 - y0 + 300;
        for (let i = 0; i < 520; i++) { x.fillStyle = rnd() > .45 ? `rgba(4,34,23,${.04 + rnd() * .13})` : `rgba(66,140,100,${.03 + rnd() * .1})`; x.fillRect(-W0 / 2 + rnd() * W0, -H0 / 2 + rnd() * H0, 90 + rnd() * 620, 1 + rnd() * 7); }
        for (let i = 0; i < 1500; i++) { x.fillStyle = `rgba(241,234,214,${.08 + rnd() * .3})`; const q = rnd(); x.fillRect(-W0 / 2 + rnd() * W0, -H0 / 2 + rnd() * H0, 1 + q * q * 9, 1 + rnd() * 2.4); } x.restore(); };
      inkBlock([[46, 44], [1356, 52], [1350, 806], [50, 880]], -.02); inkBlock([[52, 1592], [1352, 1560], [1354, 1868], [46, 1866]], .015);
      tx('Luara Silva', 104, 140, 62, 700, CR); tx('software development', 372, 140, 50, 500, KH); x.fillStyle = Y; x.fillRect(104, 164, 230, 11);
      ['HAVE AN', 'IDEA?', 'LET’S', 'BUILD IT.'].forEach((q, k) => tx(q, 100, 346 + k * 158, 182, 900, k > 1 ? Y : KH, 700, 'left', '"Big Shoulders"'));
      // exploded view of a website: page, logic, data
      const U = .82, V = .37, iso = (cx, cy, k, fn) => { x.save(); x.transform(U * k, V * k, -U * k, V * k, cx, cy); fn(); x.restore(); };
      const plate = (cx, cy, k, on, lw, c, fill, art) => { const q = 130 * k, e = 17 * k, A = [cx, cy - 2 * q * V], B = [cx + 2 * q * U, cy], C = [cx, cy + 2 * q * V], D = [cx - 2 * q * U, cy]; x.fillStyle = fill; x.beginPath(); for (const p of [A, B, [B[0], B[1] + e], [C[0], C[1] + e], [D[0], D[1] + e], D]) x.lineTo(...p); x.closePath(); x.fill();
        if (on) { x.fillStyle = on; x.beginPath(); for (const p of [A, B, C, D]) x.lineTo(...p); x.fill(); } ln(lw, c, ...A, ...B, ...C, ...D, ...A); ln(lw, c, ...D, D[0], D[1] + e, C[0], C[1] + e, B[0], B[1] + e, ...B); ln(lw, c, ...C, C[0], C[1] + e); if (art) iso(cx, cy, k, art); };
      const cx = 1030; x.setLineDash([12, 12]); for (const d of [-213, 0, 213]) ln(3.5, KH, cx + d, d ? 246 : 340, cx + d, d ? 666 : 760); x.setLineDash([]);
      const bx = (X, Y0, W0, H0, c) => { x.fillStyle = c || CR; x.fillRect(X, Y0, W0, H0); }, bs = (X, Y0, W0, H0) => { x.strokeStyle = CR; x.lineWidth = 5; x.strokeRect(X, Y0, W0, H0); }, DG = '#083020';
      plate(cx, 664, 1, 0, 5, CR, DG, () => { for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) { bs(-96 + c * 66, -94 + r * 48, 58, 38); if (!r) bx(-96 + c * 66, -94, 58, 38); } });
      plate(cx, 454, 1, 0, 5, CR, DG, () => { for (const [X, Y0] of [[-98, -84], [38, -84], [38, 40], [-98, 40]]) bs(X, Y0, 60, 46); ln(6, CR, -36, -61, 34, -61); ln(6, CR, 68, -36, 68, 36); ln(6, CR, 34, 63, -34, 63); bx(-98, -84, 60, 46, Y); });
      plate(cx, 244, 1, 0, 5, CR, DG, () => { bx(-104, -104, 208, 22); bx(-104, -64, 108, 18); bx(-104, -34, 78, 18); bx(-104, 0, 56, 26, Y); bs(22, -66, 82, 92); for (let c = 0; c < 3; c++) bs(-104 + c * 73, 50, 62, 50); });
      [['the page', 244], ['the logic', 454], ['the data', 664]].forEach(([q, Y0]) => { ln(4, KH, cx + 122, Y0 + 60, cx + 146, Y0 + 88); tx(q, cx + 134, Y0 + 124, 48, 500, KH, 160); });
      // services
      plans.forEach((p, k) => { const y = 880 + k * 212; if (k) ln(4, K, 60, y, 1340, y); for (let j = 2; j >= 0; j--) plate(154, y + 70 + j * 36, .28, j <= k ? GR : 0, 3.5, j <= k ? '#0a2c1f' : K2, CR);
        tx(p.n, 280, y + 84, 90, 700, K, p.from ? 480 : 700); const pw = tx(p.price, 1336, y + 86, 92, 900, GR, 400, 'right', '"Big Shoulders"'); if (p.from) tx('from', 1336 - pw - 16, y + 86, 44, 500, K2, 200, 'right');
        p.f.forEach((q, i) => tx(q, 282 + (i % 2) * 410, y + 140 + (i >> 1) * 48, 44, 500, K, 388)); if (p.care) tx('care ' + p.care, 1336, y + 188, 44, 700, K2, 250, 'right'); });
      ln(4, K, 60, 1516, 1340, 1516); tx('Care is updates, backups and small changes, billed separately from the build.', 62, 1562, 38, 500, K2, 1240);
      // contact and signature
      tx('HAVE A PROJECT IN MIND?', 102, 1704, 96, 900, Y, 800, 'left', '"Big Shoulders"'); tx(SITE.email, 102, 1772, 60, 700, CR); tx('or record a message on the phone', 102, 1826, 46, 500, KH);
      ln(4, KH, 940, 1622, 940, 1826); tx('Drawn by', 976, 1664, 42, 500, KH); x.save(); x.translate(966, 1750); x.rotate(-.05); x.fillStyle = CR; x.font = '700 88px Caveat,cursive'; x.fillText('Luara Silva', 0, 0); x.restore(); tx('Helsinki, sheet 1 of 1', 976, 1824, 42, 500, KH);
      // it has been folded once each way
      const fold = (X0, Y0, X1, Y1) => { const l = x.createLinearGradient(X0, Y0, X1, Y1); l.addColorStop(0, '#5a451a00'); l.addColorStop(.48, '#3a2c1040'); l.addColorStop(.5, '#fffdf34a'); l.addColorStop(.54, '#5a451a14'); l.addColorStop(1, '#5a451a00'); x.fillStyle = l; x.fillRect(0, 0, w, h); }; fold(0, 926, 0, 986); fold(790, 0, 850, 0); });
    const G = new T.PlaneGeometry(PW, PH, 14, 20), q = G.attributes.position; for (let i = 0; i < q.count; i++) { const u = q.getX(i) / PW, v = .5 - q.getY(i) / PH; q.setZ(i, .008 + v ** 3 * .05 + Math.max(0, u + v - .98) ** 2 * .42 + .012 * Math.exp(-((v - .5) ** 2) * 900)); } G.computeVertexNormals();
    const m = paper(PW, PH, t, .02); m.material.color.setHex(0xe9e2d4); m.geometry = G; g.add(m); const tp = std(0xd9c58c, .75, 0, {transparent: true, opacity: .86, side: T.DoubleSide});
    for (const [X, r] of [[-1, .72], [1, -.66]]) { const s = mesh(new T.PlaneGeometry(.42, .13), tp, X * (PW / 2 - .05), PH / 2 - .05, .02, 0, 0, r); g.add(s); }
    add('poster', g, {label: 'My services and prices', w: PW, hh: PH, wide: [-3.0, 3.66, -2.56, 0, .03], tall: [-.95, 4.25, -2.56, 0, .03], sTall: .72}); }
  /* sticky notes: how I work, and what I can help with */
  let layNotes;
  { const g = new T.Group(), OK = '#17251f', N = 640, all = [], bend = q => { const G = new T.PlaneGeometry(q, q, 1, 10), p = G.attributes.position; for (let i = 0; i < p.count; i++) { const k = .5 - p.getY(i) / q; p.setZ(i, .012 + k ** 3 * .12 * q); } G.computeVertexNormals(); return G; };
    const note = (q, bg, draw) => { const m = mesh(bend(q), std(0xffffff, .9, 0, {side: T.DoubleSide, emissive: 0xffffff, emissiveIntensity: .02})), t = tex(N, N, x => { const l = x.createLinearGradient(0, 0, 0, N); l.addColorStop(0, '#0000001a'); l.addColorStop(.16, '#00000000'); l.addColorStop(.8, '#00000000'); l.addColorStop(1, '#ffffff40'); x.fillStyle = bg; x.fillRect(0, 0, N, N); x.fillStyle = l; x.fillRect(0, 0, N, N); x.fillStyle = OK; x.strokeStyle = OK; x.lineWidth = 9; x.lineCap = x.lineJoin = 'round'; draw(x); }); m.material.map = m.material.emissiveMap = t; m.userData.q = q; g.add(m); all.push(m); };
    const step = (n, title, body) => note(.86, '#e0c45c', x => { x.font = '700 104px Caveat,cursive'; x.fillStyle = '#a3200c'; x.fillText(n, 46, 122); x.fillStyle = OK; x.font = '700 88px Caveat,cursive'; x.fillText(title, 46, 212); x.fillRect(48, 234, 130, 7); x.font = `700 47px ${HAND}`; wrap(x, body, 48, 302, 560, 60); });
    step('01', 'Discovery & Scope', 'Understanding your problem, exploring feasibility, and scoping out the simplest MVP.');
    step('02', 'Build & Iterate', 'Weekly demos, transparent updates, and continuous integration.');
    step('03', 'Handover & Docs', 'Clean code, deployment setup, and straightforward documentation.');
    const help = (bg, lines, ic) => note(.645, bg, x => { x.save(); x.translate(130, 150); ic(x, (...p) => { x.beginPath(); x.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.stroke(); }); x.restore(); x.font = '700 97px Caveat,cursive'; lines.forEach((l, k) => x.fillText(l, 46, 600 - (lines.length - k) * 96 + 50)); });
    help('#e39a63', ['Automating', 'company', 'systems'], (x, l) => { l(-78, 66, -78, -8, -34, 22, -34, -8, 10, 22, 10, -60, 50, -60, 50, 66, -78, 66); l(-46, 44, -22, 44); l(4, 44, 28, 44); });
    help('#a5c08a', ['Websites'], (x, l) => { x.strokeRect(-80, -64, 176, 132); l(-80, -26, 96, -26); l(-50, 6, 20, 6); l(-50, 36, -6, 36); });
    help('#7fb0c4', ['Full-stack', 'applications'], (x, l) => { l(0, -72, 88, -34, 0, 4, -88, -34, 0, -72); l(-88, 2, 0, 40, 88, 2); l(-88, 38, 0, 76, 88, 38); });
    help('#b08cc4', ['Integration or', 'refactoring'], (x, l) => { l(-24, -78, -24, -40); l(24, -78, 24, -40); l(-54, -40, 54, -40); l(-42, -40, -42, 4); l(42, -40, 42, 4); x.beginPath(); x.arc(0, 4, 42, 0, Math.PI); x.stroke(); l(0, 46, 0, 80); });
    const strip = (s, w) => { const m = mesh(new T.PlaneGeometry(w, .2), std(0xffffff, .9, 0, {map: tex(Math.round(w * 640), 128, (x, W1, H1) => { x.fillStyle = '#efe8d2'; x.fillRect(0, 0, W1, H1); x.fillStyle = '#0c3a2b'; x.textAlign = 'center'; x.font = '700 104px Caveat,cursive'; x.fillText(s, W1 / 2, 92); })})); m.position.z = .02; g.add(m); return m; }, h1 = strip('How I work', .86), h2 = strip('What I can help with', 1.36);
    layNotes = t => { const o = O.notes, R0 = [.03, -.025, .02, -.03, .025, -.02, .03], X = .45; let w = 2.78, h = 2.12;
      if (t) { w = 1.86; h = 4.36; const r = [1.42, .52]; [[-X, r[0]], [X, r[0]], [-X, r[1]], [-X, -.72], [X, -.72], [-X, -1.62], [X, -1.62]].forEach(([a, b], i) => all[i].position.set(a, b, 0)); h1.position.set(-.45, 2.04, .02); h2.position.set(0, -.1, .02); all[2].position.x = 0; }
      else { [-.92, 0, .92].forEach((a, i) => all[i].position.set(a, .36, 0)); [-1.05, -.35, .35, 1.05].forEach((a, i) => all[i + 3].position.set(a, -.7, 0)); h1.position.set(-.92, .93, .02); h2.position.set(-.69, -.235, .03); }
      all.forEach((m, i) => { m.rotation.z = R0[i]; m.scale.setScalar(t && i > 2 ? .86 / .645 : 1); }); o.w = w; o.hh = h; o.hit.scale.set(w / 2.78, h / 2.12, 1); };
    add('notes', g, {label: 'How I work and what I can help with', wide: [2.66, 4.08, -2.57, 0, 0], tall: [.98, 4.27, -2.57, 0, 0], sTall: .46}); layNotes(false); O.notes.hit.geometry = new T.BoxGeometry(2.8, 2.16, .2); O.notes.hit.position.set(0, 0, 0); O.notes.top = 1.05; }
  /* notebook: a hard cover and five leaves that bend while they turn */
  const NW = 1.3, NH = 1.742, NL = 5, bk = {k: 0, to: 0, i: 0, side: 1, sx: 0, leaves: []}, nb = new T.Group(), nbIn = new T.Group(); nb.add(nbIn);
  { const P = notebookPages(), mat = (t, s) => std(0xc9c3b6, .8, 0, {map: t, side: s, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .12}), flip = t => { t.wrapS = T.RepeatWrapping; t.repeat.x = -1; t.offset.x = 1; return t; };
    for (let i = 0; i < NL; i++) { const geo = new T.PlaneGeometry(NW, NH, 22, 1); geo.translate(NW / 2, 0, 0); const base = geo.attributes.position.array.slice(), f = new T.Mesh(geo, mat(P[i * 2], T.FrontSide)), b = new T.Mesh(geo, mat(flip(P[i * 2 + 1]), T.BackSide)); f.frustumCulled = b.frustumCulled = false; nbIn.add(f, b); bk.leaves.push({geo, base, a: 0, to: 0, f, b}); }
    const last = mesh(new T.PlaneGeometry(NW, NH), mat(P[NL * 2], T.FrontSide), NW / 2, 0, -.004); nbIn.add(last, mesh(rbox(NW + .05, NH + .06, .03, .012), std(0x1b1d1f, .8), NW / 2 + .005, 0, -.024), mesh(rbox(.06, NH + .06, .07, .02), std(0x141618, .8), -.01, 0, -.006));
    nb.rotation.x = -Math.PI / 2; nb.position.y = .045; const hold = new T.Group(); hold.add(nb); add('notebook', hold, {label: 'About me', wide: [3.56, 0, 1.4, 0], tall: [-.42, 0, 5.4, 0], sTall: .7, s: .9, noLift: 1}); }
  function bookFrame(dt) { // the book stays on the table; the camera comes to it
    bk.one = W / H < 1.05; const want = bk.one ? (bk.side ? NW / 2 : -NW / 2) : 0; bk.sx += (want - bk.sx) * (still ? 1 : Math.min(1, dt * 6));
    bk.leaves.forEach((L, i) => { const go = (i || tgt === 'notebook' ? L.to : .045 * O.notebook.h) - L.a, aim = L.a + go; if (Math.abs(go) > .0005 || !L.set) { L.a = still ? aim : clamp(L.a + Math.sign(go) * Math.min(Math.abs(go), dt / .85)); L.set = 1; const e = ss(L.a), th = e * Math.PI, stiff = i ? 1 : .12, cu = -1.25 * Math.sin(th) * stiff, z0 = mix((NL - i) * .0045, (i + 1) * .0045, e), p = L.geo.attributes.position, nn = L.geo.attributes.normal, N = 22; let X = 0, Z = 0; const xs = [0], zs = [0], fs = [th + cu * -.5]; for (let j = 1; j <= N; j++) { const f = th + cu * ((j - .5) / N - .5); X += Math.cos(f) * NW / N; Z += Math.sin(f) * NW / N; xs.push(X); zs.push(Z); fs.push(f); }
      for (let j = 0; j <= N; j++) for (const r of [0, 1]) { const q = r * (N + 1) + j; p.setX(q, xs[j]); p.setZ(q, zs[j] + z0); nn.setXYZ(q, -Math.sin(fs[j]), 0, Math.cos(fs[j])); } p.needsUpdate = nn.needsUpdate = true; } });
  }
  function turn(d) { // one step forwards or back; on narrow screens one page at a time
    if (bk.one && ((d > 0 && !bk.side) || (d < 0 && bk.side && bk.i))) { bk.side = d > 0 ? 1 : 0; return true; }
    if (d > 0 && bk.i < NL) { bk.leaves[bk.i++].to = 1; bk.side = 0; return true; } if (d < 0 && bk.i > 0) { bk.leaves[--bk.i].to = 0; bk.side = 1; return true; } return false; }

  await step();
  /* the hobby shelf */
  { const s = new T.Group(); s.add(mesh(rbox(2.35, .13, .82, .02), M.raw, 0, 0, 0), ...[-.8, .8].flatMap(x => [mesh(rbox(.09, .42, .03, .01), std(0x55585b, .5, .8), x, -.26, -.36), mesh(rbox(.09, .03, .56, .01), std(0x55585b, .5, .8), x, -.065, -.1)])); S.add(s); O.shelf = {rig: s, wide: [5.35, 2.92, -2.2], deco: 1, s: 1}; }
  const tb = tubes(); tb.position.y = .98; add('tubes', tb, {label: 'Lab work, first career', wide: [5.35, 2.97, -2.15, -.15], s: .8, toy: 1}); tb.userData.fill([.3, .55, .8, .45]);
  const sw = sewing(); sw.position.y = .99; add('sewing', sw, {label: 'I sew, too', wide: [-4.6, 0, -1.4, .3], s: 1, toy: 1});
  const cl = climbing(); cl.children.at(-1).visible = false; add('climbing', cl, {label: 'I climb', wide: [-5.55, 3.75, -2.25, 0], s: .8, toy: 1});
  await step();
  { const g = new T.Group(), up = std(0x3a6a9e, .88, 0, {bumpMap: suede, bumpScale: .9}), rub = std(0x15181d, .72, 0, {bumpMap: grit, bumpScale: .8}), str = std(0x0b0c0e, .85, 0, {bumpMap: suede, bumpScale: 1});
    const shoe = () => { const s = new T.Group(), A = new T.Shape(); A.moveTo(-.44, -.13); A.bezierCurveTo(-.54, .02, -.5, .26, -.43, .47); A.quadraticCurveTo(-.3, .5, -.13, .43); A.bezierCurveTo(-.08, .27, .06, .2, .24, .12); A.bezierCurveTo(.45, .04, .6, -.06, .62, -.19); A.quadraticCurveTo(.6, -.27, .48, -.24); A.bezierCurveTo(.24, -.13, .1, -.07, -.04, -.12); A.quadraticCurveTo(-.26, -.22, -.44, -.13);
      s.add(mesh(new T.ExtrudeGeometry(A, {depth: .16, bevelEnabled: true, bevelSize: .06, bevelThickness: .08, bevelSegments: 5, curveSegments: 18}), up, 0, 0, -.08));
      const B = new T.Shape(); B.moveTo(-.47, -.15); B.bezierCurveTo(-.55, -.02, -.53, .1, -.5, .2); B.quadraticCurveTo(-.4, .06, -.24, -.03); B.bezierCurveTo(-.05, .0, .2, .02, .38, .06); B.bezierCurveTo(.58, -.02, .67, -.1, .66, -.21); B.quadraticCurveTo(.62, -.32, .48, -.28); B.bezierCurveTo(.24, -.17, .1, -.11, -.04, -.16); B.quadraticCurveTo(-.27, -.26, -.47, -.15);
      s.add(mesh(new T.ExtrudeGeometry(B, {depth: .19, bevelEnabled: true, bevelSize: .035, bevelThickness: .07, bevelSegments: 4, curveSegments: 18}), rub, 0, 0, -.095));
      for (const [x, y, r] of [[.02, .25, -.62], [-.12, .36, -.5]]) s.add(mesh(rbox(.1, .23, .37, .03), str, x, y, 0, 0, 0, r)); s.add(mesh(cyl(.17, .04, 24), rub, -.29, .47, 0, 0, 0, .1), mesh(new T.TorusGeometry(.075, .018, 8, 20), str, -.5, .42, 0)); return s; };
    const a = shoe(), b = shoe(); a.scale.setScalar(.86); b.scale.setScalar(.86); a.position.set(-.13, -1.02, .1); a.rotation.set(0, .25, -1.02); b.position.set(.2, -1.2, -.08); b.rotation.set(0, -.2, -1.18); g.add(a, b);
    const cord = (x, y, z) => mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[0, .02, .06], [x * .5, y * .45, z], [x, y, z]].map(p => new T.Vector3(...p))), 24, .014, 6), str); g.add(cord(-.17, -.62, .1), cord(.2, -.72, -.08), mesh(cyl(.026, .3, 12), M.steel, 0, .02, 0, Math.PI / 2), mesh(cyl(.022, .5, 12), M.steel, 0, .26, .1), mesh(new T.SphereGeometry(.05, 14, 10), M.steel, 0, .02, .16));
    add('shoes', g, {label: 'I climb', wide: [-5.03, 4.42, -2.36], s: .98, toy: 1}); }


  await step();
  /* lamp */
  const inShade = std(0xf3e6c8, .6, 0, {side: T.DoubleSide, emissive: 0xffc070, emissiveIntensity: 1}), lamp = new T.Group(), bulb = mesh(new T.SphereGeometry(.2, 24, 16), new T.MeshBasicMaterial({color: 0xffe9bd, toneMapped: false}), 0, -.14, 0); lamp.add(...[[0, new T.MeshPhysicalMaterial({color: 0x1a5a3f, roughness: .5, clearcoat: .45, clearcoatRoughness: .4, bumpMap: scuff, bumpScale: .3, side: T.DoubleSide})], [.012, inShade]].map(([d, m]) => mesh(new T.LatheGeometry([[.13, .72], [.16, .6], [.18, .5], [.24, .45], [.34, .41], [.66, .2], [.74, .13], [.78, .04], [.8, -.1], [.87, -.17]].map(([a, b]) => new T.Vector2(a - d, b - d)), 64), m)), mesh(cyl(.12, .16, 28, .09), ink, 0, .76, 0), mesh(cyl(.018, 4), ink, 0, 2.4, 0), ...Array.from({length: 16}, (_, i) => mesh(new T.SphereGeometry(i === 15 ? .036 : .013, 10, 8), std(0xa48a56, .4, .9), .42, -.14 - i * .034 - (i === 15 ? .02 : 0), 0)), bulb);
  add('lamp', lamp, {label: 'Lamp', wide: [0, 4.83, .3], noLift: 1}); const ll = new T.PointLight(0xffb866, 6, 9, 1.8); ll.position.y = -.42; const LG = new T.Group(); S.add(LG); LG.add(ll);
  // the lamp is the key light: a wide warm cone with real shadows
  const spot = new T.SpotLight(0xffbd74, 60, 24, 1.22, .85, 1.5); spot.position.set(0, -.12, .1); spot.target.position.set(0, -5, .5); LG.add(spot, spot.target); spot.castShadow = true; spot.shadow.mapSize.set(2048, 2048); spot.shadow.camera.near = .6; spot.shadow.camera.far = 14; spot.shadow.bias = -.0006; spot.shadow.normalBias = .03; spot.shadow.radius = 6; lamp.traverse(o => { if (o.isMesh) o.userData.noShadow = 1; });
  const pool = new T.SpotLight(0xffb866, 60, 14, 1.12, 1, 1.5); pool.position.set(0, .05, -.95); pool.target.position.set(0, -2.6, -2.9); LG.add(pool, pool.target);
  const halo = tex(128, 128, x => { const q = x.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, '#ffffff99'); q.addColorStop(.25, '#ffffff33'); q.addColorStop(.5, '#ffffff12'); q.addColorStop(1, '#ffffff00'); x.fillStyle = q; x.fillRect(0, 0, 128, 128); }), flare = new T.Sprite(new T.SpriteMaterial({map: halo, color: 0xffc27a, blending: T.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false})); flare.position.set(0, -.4, .35); flare.scale.setScalar(2.1); flare.raycast = () => {}; lamp.add(flare);
  // a green light strip hidden behind the back edge of the desk
  const up = tex(256, 128, x => { const im = x.createImageData(256, 128); for (let j = 0; j < 128; j++) for (let i = 0; i < 256; i++) { const u = Math.min(1, Math.min(i, 255 - i) / 96), k = (j * 256 + i) * 4, e = j / 127; im.data[k] = im.data[k + 1] = im.data[k + 2] = 255; im.data[k + 3] = 255 * Math.pow(e, 4.2 - u * 1.4) * u * u * (3 - 2 * u); } x.putImageData(im, 0, 0); }), leds = new T.MeshBasicMaterial({map: up, color: 0x4fd39a, blending: T.AdditiveBlending, transparent: true, depthWrite: false}), ledD = leds.clone(); ledD.color.setHex(0x2a9465); S.add(mesh(new T.PlaneGeometry(5.6, 1.25), leds, -6.2, .66, -2.585), mesh(new T.PlaneGeometry(6.4, 1.25), leds, 5.6, .62, -2.585)); { ledD.side = T.DoubleSide; for (const [x, w] of [[-6.2, 5.4], [5.6, 6.2]]) { const q = mesh(new T.PlaneGeometry(w, .9), ledD, x, .005, -2.14, -Math.PI / 2); q.scale.y = -1; S.add(q); } }
  const gl = [-6.6, 5.8].map(x => { const p = new T.PointLight(0x55e0a4, 2, 4, 1.8); p.position.set(x, .22, -2.3); S.add(p); return p; });

  S.traverse(o => { if (o.isMesh && !o.material.isMeshBasicMaterial && o !== glass && !o.userData.noShadow) { o.castShadow = o !== wall && o !== desk && !o.material.transparent; o.receiveShadow = true; } });

  /* ---------- state ---------- */
  let W = 1, H = 1, tall = false, t = 0, last = 0, raf = 0, run = true, intro = still ? 1 : 0, fly = 0, flyTo = 0, flyRes = null, tgt = null, full = false, pan = -1, panV = -1, lift = 0, liftTo = 0, swing = 0, swV = 0, lit = 1, litV = still ? 1 : 0, hot = null, mx = 0, my = 0, px = 0, py = 0, playing = false, level = () => 0, inD = null, ring = 0, sew = 0, msg = null, msgT = 0;
  let slow = 0, fN = 0, fT = 0; if (matchMedia('(pointer:coarse)').matches) for (const l of [sun, spot]) l.shadow.mapSize.set(768, 768);
  const camP = new T.Vector3(), camL = new T.Vector3(), A = new T.Vector3(), B = new T.Vector3(), QI = new T.Quaternion(), QL = new T.Quaternion().setFromEuler(new T.Euler(-LA, 0, 0)), tan = Math.tan(14 * Math.PI / 180);
  function size() {
    W = canvas.clientWidth || innerWidth; H = canvas.clientHeight || innerHeight; tall = W / H < 1.05; layNotes(tall); R.setPixelRatio(LITE ? 1 : Math.min(devicePixelRatio, [tall ? 1.75 : 2, 1.35, 1][slow], PHONE ? 1.5 : 2)); R.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix();
    for (const k in O) { const o = O[k]; if (o.home) continue; const p = tall ? o.tall : o.wide; o.rig.visible = !!p; if (!p) continue; o.p = p; o.rig.position.set(p[0], p[1], p[2]); o.rig.rotation.set(0, p[3] || 0, p[4] || 0); o.sc = (tall && o.sTall) || o.s; o.rig.scale.setScalar(o.sc); }
    if (tall) { camL.set(0, 1.7, 1.3); const d = Math.max(4.9 / (2 * tan * cam.aspect), 9.7 * H / (H - 96) / (2 * tan)); camP.set(0, 1.7 + d * .47, 1.3 + d * .883); } else { const lo = H < 580, wd = W / H > 2, ly = lo || wd ? 2.0 : 2.1; camL.set(0, ly, 0); const d = Math.max((wd ? 14.6 : 13.7) / (2 * tan * cam.aspect), (lo ? 7 : 6.75) / (2 * tan)); camP.set(0, ly + d * .15, d * .988); }
    desk.position.z = tall ? 2.2 : W / H > 2 ? -1.95 : -1.05; under.position.z = desk.position.z + 4.81; LG.position.set(0, tall ? 5.9 : 4.83, tall ? .9 : .3); draw(0);
  }
  /* the desktop as seen from the desk; the live one is HTML laid over the glass */
  // evening: the lamp lights the desk. Day: daylight from the side, and the lamp is hardly noticed
  const DL = day ? {base: 1.2, sun: 1.5, lamp: .22, glow: .3, env0: .5, env: .42} : {base: .25, sun: 1.75, lamp: 1.12, glow: 1, env0: .16, env: .46};
  let icons = []; const wpI = new Image(); wpI.onload = () => { paint(); draw(0); }; wpI.src = WP;
  function paint() {
    const x = sc.getContext('2d'), w = 1024, h = 648; if (wpI.complete) x.drawImage(wpI, 0, 0, w, h); else { x.fillStyle = '#12263f'; x.fillRect(0, 0, w, h); }
    x.fillStyle = '#050d18a8'; x.fillRect(0, 0, w, 40); x.fillStyle = '#fff'; x.font = `600 17px ${SANS}`; x.textAlign = 'left'; x.fillText('\u2190 Desk     Luara Silva', 18, 26);
    if (msg) { x.save(); x.shadowColor = '#000a'; x.shadowBlur = 40; x.shadowOffsetY = 14; x.fillStyle = '#fff'; x.beginPath(); x.roundRect(212, 180, 600, 290, 18); x.fill(); x.restore(); x.fillStyle = '#5a6660'; x.font = `550 26px ${SANS}`; x.fillText('Opening drive', 262, 246); x.fillStyle = '#17201c'; x.font = `700 62px ${SANS}`; x.fillText(msg, 260, 330); x.fillStyle = '#e4eae7'; x.beginPath(); x.roundRect(262, 390, 500, 14, 7); x.fill(); x.fillStyle = '#0f9f70'; x.beginPath(); x.roundRect(262, 390, Math.max(14, 500 * clamp(msgT)), 14, 7); x.fill(); }
    else { x.textAlign = 'center'; x.font = `550 18px ${SANS}`; icons.forEach(({im, n}, i) => { const X = 122 + (i % 6) * 156, Y = 82 + Math.floor(i / 6) * 150; x.drawImage(im, X - 38, Y, 76, 76); x.fillStyle = '#fff'; const q = n.split(' '); if (x.measureText(n).width > 150 && q.length > 1) { x.fillText(q[0], X, Y + 102); x.fillText(q.slice(1).join(' '), X, Y + 124); } else x.fillText(n, X, Y + 102); }); x.textAlign = 'left'; }
    st.needsUpdate = true;
  }

  let pk = '';
  const slot = new T.Vector3(), q0 = new T.Quaternion(), q1 = new T.Quaternion().setFromEuler(new T.Euler(-Math.PI / 2, 0, 0)), qh = new T.Quaternion(), va = new T.Vector3(), vb = new T.Vector3(), vn = new T.Vector3();
  function frame(dt) {
    t += dt; intro = Math.min(1, intro + dt / 2.1); px += (mx - px) * Math.min(1, dt * 3); py += (my - py) * Math.min(1, dt * 3);
    litV += (lit * (intro > .16 && (intro > .3 || Math.sin(intro * 190) > 0) ? 1 : 0) - litV) * Math.min(1, dt * 14);
    sun.intensity = DL.base + DL.sun * (tall ? 1.35 : 1) * litV; pool.intensity = (tall ? 32 : 24) * DL.lamp * litV; ll.intensity = 7 * DL.lamp * litV; spot.intensity = 58 * DL.lamp * litV; inShade.emissiveIntensity = 1.1 * litV; flare.material.opacity = .8 * litV; gl.forEach(p => p.intensity = (5 - 3.4 * litV) * DL.glow); S.environmentIntensity = DL.env0 + DL.env * litV; bulb.material.color.setRGB(.12 + .95 * litV, .1 + .82 * litV, .08 + .6 * litV); sl.intensity = 2 + 5 * (1 - litV);
    // camera: the home view, and a straight-on view of whatever is opened
    if (fly !== flyTo) { fly = still ? flyTo : clamp(fly + Math.sign(flyTo - fly) * dt / 1.15); if (Math.abs(fly - flyTo) < .001) { fly = flyTo; if (!fly) tgt = null; const r = flyRes; flyRes = null; r && r(); } }
    panV += (pan - panV) * Math.min(1, dt * 5); const f = ss(fly), i = 1 - (1 - intro) ** 3, free = 1 - f; A.copy(camP); if (!still) { A.x += px * .55 * free; A.y -= py * .28 * free; } A.lerp(va.copy(camL).multiplyScalar(-1).add(camP).multiplyScalar(1.22).add(camL), 1 - i);
    cam.position.copy(A); cam.lookAt(camL); if (tgt) { goal(tgt, B); cam.position.lerp(B, f); if (tgt === 'notebook') { const n = O.notebook, g = ss(clamp(fly * 1.7)); va.set(n.rig.position.x + bk.sx * n.sc, .06, n.rig.position.z + 2 * tan * Math.max(0, B.y - .06) / Math.cos(.16) * BAR() / 2 / H); vb.copy(camL).lerp(va, g); cam.lookAt(vb); } else cam.quaternion.slerp(tgt === 'computer' ? QL : tgt === 'contact' ? phQ : QI, f); } cam.updateMatrixWorld();
    for (const k of ['poster']) if (O[k].p) O[k].rig.rotation.z = (O[k].p[4] || 0) * (tgt === k ? 1 - f : 1);

    // hover lift
    for (const k in O) { const o = O[k]; if (o.deco) continue; o.h += ((hot === k ? 1 : 0) - o.h) * Math.min(1, dt * 9); if (o.home || !o.p || o.noLift) continue; const e = o.h; o.rig.scale.setScalar(o.sc * (1 + .05 * e)); o.rig.position.z = o.p[2] + .1 * e; }
    // floppies
    tray.updateMatrixWorld(true); tw.updateWorldMatrix(true, false); slot.copy(slotP).applyMatrix4(tw.matrixWorld); const TQ = O.tower.rig.quaternion, sn = vn.set(0, 0, 1).applyQuaternion(TQ), ts = O.tower.sc; q1.copy(TQ).multiply(q0.setFromEuler(new T.Euler(-Math.PI / 2, 0, 0)));
    for (const d of disks) { const o = O['disk:' + d.id], tg = inD === d.id ? 1 : 0; o.t = still ? tg : clamp(o.t + Math.sign(tg - o.t) * Math.min(Math.abs(tg - o.t), dt / (tg ? 1.5 : 1)));
      va.set(...o.home); va.y += o.h * .24 * (1 - o.t); va.applyMatrix4(tray.matrixWorld); qh.copy(tray.quaternion).multiply(q0.setFromEuler(new T.Euler(-.2 + .1 * o.h, 0, 0))); const s0 = tray.scale.x * 1.12, a = ss(o.t / .72), b = ss((o.t - .72) / .28);
      vb.copy(slot).addScaledVector(sn, .62 * ts); va.lerp(vb, a); va.y += Math.sin(Math.PI * a) * 1.0; va.addScaledVector(sn, -b * .93 * ts); o.rig.position.copy(va); o.rig.quaternion.copy(qh).slerp(q1, a); o.rig.scale.setScalar(mix(s0, .69 * ts, a)); if (inD === d.id) msgT = b; }
    led.material.color.setHex(inD && Math.sin(t * 40) > -.2 ? 0x9fb6ff : 0x1a2145);
    fanV += ((inD ? 2.6 : 1) - fanV) * Math.min(1, dt * 2); fans.forEach(f => f.rotation.z -= dt * 5 * fanV);
    // player
    const lv = playing ? level() : 0; reels.forEach(r => r.rotation.z -= playing ? dt * 2.6 : 0); cones.forEach(c => c.scale.setScalar(1 + lv * .07)); bars.forEach((m, n) => m.material.color.setHex(playing && lv * 13 > n ? (n % 2 ? 0xb78bff : 0x4f8cff) : 0x101114));
    // phone
    ring = Math.max(0, ring - dt); const rg = ring > 0 || O.contact.h > .3 ? 1 : 0; hs.rotation.z = rg * Math.sin(t * 70) * .012; lift += (liftTo - lift) * Math.min(1, dt * 7); hs.position.set(rg * Math.sin(t * 83) * .006, .13 + lift * .5, .25 + lift * .35);
    // hobbies
    sew = Math.max(0, sew - dt); swV += (-26 * swing - 1.1 * swV) * Math.min(dt, .04); swing += swV * Math.min(dt, .04); if (O.shoes) O.shoes.g.rotation.z = swing + Math.sin(t * .9) * .015; bookFrame(dt); if (!tall) { tb.userData.tick(t, dt, {}); sw.userData.tick(t, sew > 0 || hot === 'sewing' ? dt : 0, {hot: true}); cl.userData.tick(t, Math.min(dt, .04), {}); }
    const key = msg + (msg ? Math.floor(clamp(msgT) * 60) : ''); if (key !== pk) { pk = key; paint(); }
  }
  let sf = 0; R.shadowMap.autoUpdate = false;
  const aoRT = new T.WebGLRenderTarget(4, 4, {depthTexture: new T.DepthTexture(4, 4, T.UnsignedIntType), minFilter: T.NearestFilter, magFilter: T.NearestFilter}), aoRT2 = new T.WebGLRenderTarget(4, 4, {minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false}), flat = new T.MeshBasicMaterial({side: T.DoubleSide}), VS = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const aoU = {d: {value: aoRT.depthTexture}, px: {value: new T.Vector2()}, P: {value: new T.Matrix4()}, I: {value: new T.Matrix4()}, k: {value: 1}}, mixU = {a: {value: aoRT2.texture}, d: {value: aoRT.depthTexture}, px: {value: aoU.px.value}, I: aoU.I};
  const aoM = new T.ShaderMaterial({uniforms: aoU, vertexShader: VS, depthTest: false, depthWrite: false, fragmentShader: `varying vec2 u;uniform sampler2D d;uniform vec2 px;uniform mat4 P,I;
vec3 V(vec2 c){vec4 p=I*vec4(vec3(c,texture2D(d,c).x)*2.-1.,1.);return p.xyz/p.w;}
void main(){vec3 p=V(u);vec3 l=p-V(u-vec2(px.x,0.)),r=V(u+vec2(px.x,0.))-p,b=p-V(u-vec2(0.,px.y)),t=V(u+vec2(0.,px.y))-p;vec3 n=normalize(cross(abs(l.z)<abs(r.z)?l:r,abs(b.z)<abs(t.z)?b:t));
float q=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583))))*6.2832,o=0.;for(int i=0;i<20;i++){float f=(float(i)+.5)/20.,a=q+float(i)*2.39996,z=f*.92+.08,h=sqrt(1.-z*z);vec3 s=vec3(cos(a)*h,sin(a)*h,z);vec3 x=normalize(abs(n.y)<.9?cross(n,vec3(0.,1.,0.)):vec3(1.,0.,0.)),y=cross(n,x);float R=i%2==0?.62:.2;vec3 w=p+n*.012+(x*s.x+y*s.y+n*s.z)*R*mix(.15,1.,fract(f*7.31));vec4 c=P*vec4(w,1.);vec2 e=c.xy/c.w*.5+.5;float g=V(e).z;o+=step(w.z+.012,g)*smoothstep(0.,1.,R*1.4/max(abs(p.z-g),.001));}
gl_FragColor=vec4(1.-o/20.,0.,0.,1.);}`});
  const mixM = new T.ShaderMaterial({uniforms: mixU, vertexShader: VS, depthTest: false, depthWrite: false, transparent: true, blending: T.CustomBlending, blendSrc: T.ZeroFactor, blendDst: T.SrcColorFactor, toneMapped: false, fragmentShader: `varying vec2 u;uniform sampler2D a,d;uniform vec2 px;uniform mat4 I;
float Z(vec2 c){vec4 p=I*vec4(0.,0.,texture2D(d,c).x*2.-1.,1.);return p.z/p.w;}
void main(){float z=Z(u),s=0.,w=0.;for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){vec2 c=u+vec2(float(i),float(j))*px*1.3;float k=exp(-abs(Z(c)-z)*9.);s+=texture2D(a,c).x*k;w+=k;}float o=pow(clamp(s/w*1.12,0.,1.),2.1);gl_FragColor=vec4(mix(vec3(.06,.05,.045),vec3(1.),o),1.);}`});
  const qS = new T.Scene(), qC = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), qM = new T.Mesh(new T.PlaneGeometry(2, 2), aoM); qM.frustumCulled = false; qS.add(qM); S.traverse(o => { if (o.isMesh && !o.material.transparent && o.material.visible !== false) o.layers.enable(1); });
  const coarse = matchMedia('(pointer:coarse)').matches;
  function depthShade() { if (slow || coarse || fly === 1 && tgt === 'computer') return; const w = Math.round(W * .75), h = Math.round(H * .75); if (aoRT.width !== w || aoRT.height !== h) { aoRT.setSize(w, h); aoRT2.setSize(w, h); aoU.px.value.set(1 / w, 1 / h); }
    aoU.P.value.copy(cam.projectionMatrix); aoU.I.value.copy(cam.projectionMatrixInverse); const bg = S.background, au = R.autoClear; R.shadowMap.needsUpdate = false; S.background = null; S.overrideMaterial = flat; cam.layers.set(1); R.setRenderTarget(aoRT); R.clear(); R.render(S, cam); S.overrideMaterial = null; S.background = bg; cam.layers.set(0);
    qM.material = aoM; R.setRenderTarget(aoRT2); R.render(qS, qC); R.setRenderTarget(null); R.autoClear = false; qM.material = mixM; R.render(qS, qC); R.autoClear = au; }
  function draw(dt) { if (!ready) return; frame(dt); if (sf++ % 2 === 0 || dt === 0) R.shadowMap.needsUpdate = true; R.render(S, cam); depthShade(); }
  function loop(n) { raf = requestAnimationFrame(loop); const dt = Math.min(.05, (n - last) / 1000 || 0); last = n; draw(dt); if (intro === 1 && slow < 2) { fT += dt; if (++fN === 50) { if (fT / fN > .03) { slow++; if (slow === 2) { sun.castShadow = false; S.traverse(o => { if (o.isMesh) o.material.needsUpdate = true; }); } size(); } fN = fT = 0; } } }
  let seen = true; new IntersectionObserver(e => { const s = e[e.length - 1].isIntersecting; if (s !== seen) { seen = s; go(true); } }).observe(canvas); // rests while the page is scrolled past it
  const go = v => { cancelAnimationFrame(raf); raf = 0; if (v && run && seen && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  document.addEventListener('visibilitychange', () => go(true));

  /* pointer */
  const rc = new T.Raycaster(), v2 = new T.Vector2();
  const pickAt = e => { v2.set(e.clientX / W * 2 - 1, 1 - e.clientY / H * 2); rc.setFromCamera(v2, cam); const h = rc.intersectObjects(hits.filter(x => x.parent.visible))[0]; return h ? h.object.userData.id : null; };
  const labelPos = id => { const o = O[id]; va.set(0, o.top + .1, 0).applyMatrix4(o.rig.matrixWorld).project(cam); return {x: (va.x + 1) / 2 * W, y: (1 - va.y) / 2 * H}; };
  const setHot = id => { if (id === hot) return; hot = id; canvas.style.cursor = id ? 'pointer' : ''; onHover(id ? {id, label: O[id].label, ...labelPos(id)} : null); };
  canvas.addEventListener('pointermove', e => { mx = e.clientX / W * 2 - 1; my = e.clientY / H * 2 - 1; if (tgt === 'poster' && fly === 1) pan = clamp(my * 1.25, -1, 1); if (e.pointerType === 'mouse' && fly === 0) setHot(pickAt(e)); });
  canvas.addEventListener('pointerleave', () => setHot(null));
  canvas.addEventListener('click', e => { if (fly !== flyTo) return; if (tgt) return onPick('@', e); const id = pickAt(e); if (id) onPick(id, e); });
  function poke(id) { if (id === 'tower') { hue = (hue + 1) % 3; lights.forEach(m => tint(m, hue)); tw.userData.inn.color.setHex(HUES[hue][1]); fanV = 5; } if (id === 'shoes') swV += 2.2; if (id === 'contact') ring = 1.1; if (id === 'lamp') lit = lit ? 0 : 1; if (id === 'sewing') sew = 2.4; if (id === 'climbing') cl.userData.kick(); if (id === 'tubes') tb.userData.fill([0, 0, 0, 0].map(() => .2 + Math.random() * .75)); }
  addEventListener('resize', size); size(); await step();
  const SN = [0, Math.sin(LA), Math.cos(LA)], scrAt = (dx, dy, out, v) => { const p = O.computer.rig.position, h = SC + dy, z = .052 + out; return v.set(p.x + dx, p.y + LH + h * Math.cos(LA) + z * SN[1], p.z + LZ - h * Math.sin(LA) + z * SN[2]); }; // a point on (or in front of) the screen
  let barPx = 0; function BAR() { return barPx; }
  function goal(id, v) { // where the camera stands to look at something straight on
    const fr = (H - BAR()) / H, fit = (w, h, fw, fh) => Math.max(h / (2 * tan * fh * fr), w / (2 * tan * cam.aspect * fw)), dn = z => 2 * tan * z * BAR() / 2 / H;
    if (id === 'computer') return (z => scrAt(0, fillScreen() ? 0 : -dn(z), z, v))(fillScreen() ? Math.min(SW * .93 / (2 * tan * cam.aspect), SH * .93 / (2 * tan)) : fit(SW, SH, .93, H < 620 ? .965 : .92));
    if (id === 'contact') { phoneAt(v); const w = PSW * O.contact.sc, h = PSH * O.contact.sc, z = fit(w, h, .93, H < 640 ? .97 : .88); return v.addScaledVector(phN, z).add(vn.set(0, -dn(z), 0).applyQuaternion(phQ)); }
    if (id === 'notebook') { const o = O.notebook, k = o.sc, z = Math.max(NH * k / (2 * tan * .86 * fr), (bk.one ? NW : 2 * NW) * k / (2 * tan * cam.aspect * .93)), a = .16; return v.set(o.rig.position.x + bk.sx * k, .06 + Math.cos(a) * z, o.rig.position.z + Math.sin(a) * z + dn(z)); }
    const o = O[id], p = o.rig.position, w = o.w * o.sc, h = o.hh * o.sc; if (id === 'notes') { const z = fit(w, h, .95, .95); return v.set(p.x, p.y - dn(z), p.z + z); } if (id === 'poster') { if (H > 640 || W < 700) { const z = fit(w, h, .94, .95); return v.set(p.x, p.y - dn(z), p.z + z); } const z = w * W / 640 / (2 * tan * cam.aspect), vh = 2 * tan * z; return v.set(p.x, p.y - panV * Math.max(0, (h * 1.05 - vh * fr) / 2) - dn(z), p.z + z); }
    if (H > 640 || W < 700) { const z = Math.max(fit(PW * O.poster.sc, PH * O.poster.sc, .94, .95), fit(w, h, .94, .95)); return v.set(p.x, p.y, p.z + z); }
    const z = w * W / 640 / (2 * tan * cam.aspect), vh = 2 * tan * z; return v.set(p.x, h > vh * .96 ? p.y + h / 2 - vh / 2 + vh * .03 : p.y, p.z + z); }
  const PSW = .775, PSH = 1.624, phN = new T.Vector3(), phQ = new T.Quaternion(), pq = new T.Quaternion(), px3 = new T.Vector3(1, 0, 0);
  function phoneAt(v) { const r = O.contact.rig, k = O.contact.sc; phQ.copy(r.quaternion).multiply(pq.setFromAxisAngle(px3, -.3)); phN.set(0, 0, 1).applyQuaternion(phQ); return v.set(0, .85, .0455).applyAxisAngle(px3, -.3).add(vn.set(0, .13, .25)).multiplyScalar(k).applyQuaternion(r.quaternion).add(vn.set(O.contact.p[0], O.contact.p[1], O.contact.p[2])); }
  function fillScreen() { return W < 820 || full; }
  function rect(id) { if (id === 'contact') { const c = phoneAt(new T.Vector3()), k = O.contact.sc, q = (x, y) => { va.set(x * PSW / 2 * k, y * PSH / 2 * k, 0).applyQuaternion(phQ).add(c).project(cam); return [(va.x + 1) / 2 * W, (1 - va.y) / 2 * H]; }, a = q(-1, 1), b = q(1, -1); return {x: a[0], y: a[1], w: b[0] - a[0], h: b[1] - a[1]}; } if (id === 'computer') { scrAt(-SW / 2, SH / 2, 0, va).project(cam); const l = (va.x + 1) / 2 * W, t = (1 - va.y) / 2 * H; scrAt(SW / 2, -SH / 2, 0, va).project(cam); return {x: l, y: t, w: (va.x + 1) / 2 * W - l, h: (1 - va.y) / 2 * H - t}; } const o = O[id], c = id === 'notebook' ? null : [o.rig.position.x, o.rig.position.y, o.rig.position.z, o.w * o.sc, o.hh * o.sc]; const P = (x, y, z) => { va.set(x, y, z).project(cam); return [(va.x + 1) / 2 * W, (1 - va.y) / 2 * H]; };
    if (!c) { const o = O.notebook, k = o.sc, X = o.rig.position.x, Z = o.rig.position.z, a = P(X - (bk.i ? NW * k : 0), .06, Z - NH * k / 2), b = P(X + NW * k, .06, Z + NH * k / 2), m = P(X, .06, Z); return {x: a[0], y: a[1], w: b[0] - a[0], h: b[1] - a[1], mid: m[0]}; }
    const a = P(c[0] - c[3] / 2, c[1] + c[4] / 2, c[2]), b = P(c[0] + c[3] / 2, c[1] - c[4] / 2, c[2]); return {x: a[0], y: a[1], w: b[0] - a[0], h: b[1] - a[1]}; }
  const flight = k => { setHot(null); flyTo = k; if (fly === k) return Promise.resolve(); if (still) { fly = k; if (!k) tgt = null; draw(0); return Promise.resolve(); } return new Promise(r => flyRes = r); };
  const api = {
    insert(id) { const d = disks.find(x => x.id === id); setHot(null); msg = d.short; msgT = 0; const was = inD; inD = id; return new Promise(r => setTimeout(r, still || was === id ? 0 : 1900)); },
    eject() { inD = null; msg = null; }, get disk() { return inD; },
    pan(k) { pan = k; }, focus(id) { tgt = id; pan = panV = -1; return flight(1); }, unfocus() { return flight(0); }, get target() { return tgt; }, full(v) { full = v; draw(0); }, get bar() { return barPx; }, set bar(v) { barPx = v; draw(0); }, rect,
openBook() { setHot(null); bk.i = 0; bk.side = 1; bk.leaves.forEach(l => l.to = 0); bk.sx = bk.one = W / H < 1.05; bk.sx = bk.one ? NW / 2 : 0; tgt = 'notebook'; return flight(1); }, closeBook() { bk.i = 0; bk.side = 1; bk.leaves.forEach(l => l.to = 0); return flight(0); }, turn, book: bk, get bookOpen() { return tgt === 'notebook' && flyTo === 1; },
    icons(l) { icons = l; paint(); draw(0); }, lift(v) { liftTo = v ? 1 : 0; }, blank(v) { phM.map = v ? PT1 : PT0; draw(0); }, at(id) { O[id].hit.getWorldPosition(va).project(cam); return {x: (va.x + 1) / 2 * W, y: (1 - va.y) / 2 * H, on: O[id].rig.visible}; },
    run(v) { run = v; if (v) size(); go(v); }, music(on, fn) { playing = on; if (fn) level = fn; O.music.label = on ? 'Stop the music' : 'Play music'; }, light: () => !!lit, poke, hover: setHot, label: id => ({id, label: O[id].label, ...labelPos(id)}),
    test(s) { go(false); for (let k = 0; k < s * 30; k++) frame(1 / 30); draw(0); }
  };

  // textures first, then every material on its own, so the first picture appears in one go
  while (imgD < imgN) { onProgress('pictures', imgD / imgN * .5); await rest(); }
  { const mats = new Map(), maps = new Set(); S.traverse(o => { if (!o.material || o.material.visible === false) return; if (!mats.has(o.material)) mats.set(o.material, o); for (const k of ['map', 'normalMap', 'roughnessMap', 'bumpMap', 'alphaMap', 'emissiveMap']) o.material[k] && maps.add(o.material[k]); });
    let i = 0; for (const t of maps) { R.initTexture(t); if (++i % 5 === 0) { onProgress('pictures', .5 + i / maps.size * .5); await rest(); } }
    const list = [...mats.values()]; for (let n = 0; n < list.length; n += 6) { await Promise.race([Promise.all(list.slice(n, n + 6).map(o => R.compileAsync(o, cam, S))), new Promise(r => setTimeout(r, 6000))]).catch(() => {}); onProgress('light', Math.min(1, (n + 6) / list.length) * .85); await rest(); } }
  ready = true; draw(0); await rest(); onProgress('light', 1); intro = still ? 1 : 0;
  return api;
}
