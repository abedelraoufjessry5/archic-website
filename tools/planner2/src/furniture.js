/* Furniture and fittings, room by room. Everything is built from rounded solids with real proportions (seat 45 cm,
   table 75 cm, worktop 90 cm, bed 50 cm...). Local space of a piece: width along x, its front towards +z. */
import * as THREE from 'three';
import { MAT } from './mats.js';
import { Piece, add, boxMM } from './build.js';
import { FL } from './house.js';

const P = (x, z, ry = 0, y = FL) => new Piece(x, z, ry, y);
const Y = { N: 0, E: Math.PI / 2, S: Math.PI, W: -Math.PI / 2 };   // which way the front of a piece faces: N = +z

// ---------------------------------------------------------------- pieces
function sofa(p, w, d = 0.95, fab = MAT.fabricBeige, { arms = true, legs = MAT.blackMetal, cushions = true } = {}) {
  const arm = arms ? 0.2 : 0, sh = 0.42, bh = 0.8;
  p.box(w, 0.2, d, 0, 0.17, 0, fab, 0.05);                                           // base
  p.box(w - 0.02, 0.5, 0.22, 0, 0.47, -d / 2 + 0.12, fab, 0.08);                      // back
  if (arms) for (const s of [-1, 1]) p.box(arm, 0.4, d, s * (w / 2 - arm / 2), 0.4, 0, fab, 0.07);
  const n = Math.max(1, Math.round((w - 2 * arm) / 0.8)), cw = (w - 2 * arm) / n;
  for (let i = 0; i < n; i++) { const x = -w / 2 + arm + cw * (i + 0.5);
    p.box(cw - 0.02, 0.16, d - 0.24, x, sh - 0.06, 0.06, fab, 0.07);                  // seat cushion
    if (cushions) p.box(cw - 0.06, 0.42, 0.18, x, sh + 0.2, -d / 2 + 0.3, fab, 0.09); } // back cushion
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) p.cyl(0.018, 0.012, 0.08, sx * (w / 2 - 0.08), 0.04, sz * (d / 2 - 0.08), legs, 10);
  p.collide(w, d);
}
function armchair(p, fab = MAT.fabricRust) { sofa(p, 0.85, 0.85, fab); }
function coffeeTable(p, w = 1.2, d = 0.65, top = MAT.counter) { p.box(w, 0.04, d, 0, 0.4, 0, top, 0.015); p.box(w - 0.2, 0.34, d - 0.2, 0, 0.19, 0, MAT.walnut, 0.02); p.collide(w, d); }
function sideTable(p, top = MAT.brass) { p.cyl(0.25, 0.25, 0.03, 0, 0.55, 0, MAT.counter, 32); p.cyl(0.015, 0.015, 0.54, 0, 0.27, 0, top, 10); p.cyl(0.16, 0.16, 0.015, 0, 0.008, 0, top, 24); }
function rug(x0, z0, x1, z1, mat) { const g = new THREE.BoxGeometry(x1 - x0, 0.012, z1 - z0); g.translate((x0 + x1) / 2, FL + 0.006, (z0 + z1) / 2);
  // rug textures map once over the rug, not per metre
  const uv = g.attributes.uv; add(g, mat, { uv: false }); }
function art(p, w, h, mat, y = 1.55) { p.box(w + 0.06, h + 0.06, 0.035, 0, y, 0.018, MAT.walnut, 0.005); const g = new THREE.PlaneGeometry(w, h); g.translate(0, y, 0.037); p.geo(g, mat, { uv: false }); }
function plant(p, s = 1, pot = MAT.pot) {
  p.cyl(0.2 * s, 0.15 * s, 0.42 * s, 0, 0.21 * s, 0, pot, 28); p.cyl(0.185 * s, 0.185 * s, 0.01, 0, 0.41 * s, 0, MAT.soil, 24);
  for (let i = 0; i < 4; i++) p.cyl(0.012 * s, 0.015 * s, 0.9 * s, Math.sin(i * 1.7) * 0.05, 0.8 * s, Math.cos(i * 1.7) * 0.05, MAT.bark, 6);
  const rnd = (k) => (Math.sin(k * 12.9898) * 43758.5453) % 1;
  for (let i = 0; i < 16; i++) { const a = i * 2.4, h = (0.75 + (i % 5) * 0.16) * s, r = (0.12 + (i % 3) * 0.08) * s, q = new THREE.PlaneGeometry(0.55 * s, 0.55 * s);
    q.rotateY(a); q.rotateX((rnd(i) - 0.5) * 0.8); q.translate(Math.cos(a) * r, h, Math.sin(a) * r); p.geo(q, i % 2 ? MAT.leaf : MAT.leafDark, { uv: false }); }
}
function curtain(x0, x1, z, y0, y1, side = 1, folds = 0) {   // gathered sheer panel along x at depth z, as a wave
  const w = x1 - x0, n = Math.max(8, Math.round(w / 0.08)), g = new THREE.PlaneGeometry(w, y1 - y0, n, 1), pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i); pos.setZ(i, Math.sin((x - x0) / 0.12 * Math.PI) * 0.035 * side); }
  g.computeVertexNormals(); g.translate((x0 + x1) / 2, (y0 + y1) / 2, z); add(g, CURTAIN || (CURTAIN = new THREE.MeshPhysicalMaterial({ color: 0xf4efe6, roughness: 0.9, transparent: true, opacity: 0.82, side: THREE.DoubleSide, sheen: 1, sheenColor: new THREE.Color(0xffffff) })), { uv: false });
}
let CURTAIN = null;
function curtainZ(z0, z1, x, y0, y1, side = 1) { const w = z1 - z0, n = Math.max(8, Math.round(w / 0.08)), g = new THREE.PlaneGeometry(w, y1 - y0, n, 1), pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin((pos.getX(i)) / 0.12 * Math.PI) * 0.035 * side); g.computeVertexNormals(); g.rotateY(Math.PI / 2); g.translate(x, (y0 + y1) / 2, (z0 + z1) / 2); add(g, CURTAIN, { uv: false }); }
function bed(p, w, l = 2.1, fab = MAT.linen, head = MAT.fabricNavy) {
  p.box(w + 0.1, 0.28, l, 0, 0.14 + 0.02, l / 2, MAT.walnut, 0.02);                    // base
  p.box(w, 0.24, l - 0.06, 0, 0.42, l / 2 + 0.02, MAT.paper, 0.06);                     // mattress
  p.box(w + 0.04, 0.08, l * 0.62, 0, 0.56, l * 0.62, fab, 0.04);                       // duvet
  p.box(w + 0.06, 0.04, 0.5, 0, 0.6, l * 0.42, MAT.linenGrey, 0.02);                   // throw
  for (const s of (w > 1.5 ? [-0.45, 0.45] : [0])) p.box(0.62, 0.16, 0.4, s * (w / 0.9) * 0.9, 0.62, 0.32, MAT.linen, 0.07);
  p.box(w + 0.5, 1.2, 0.1, 0, 0.6, 0.02, head, 0.04);                                   // upholstered headboard
  p.collide(w + 0.1, l, 0, l / 2);
}
function nightstand(p) { p.box(0.5, 0.45, 0.4, 0, 0.32, 0, MAT.walnut, 0.015); p.box(0.46, 0.01, 0.01, 0, 0.32, 0.201, MAT.brass); for (const s of [-1, 1]) p.cyl(0.01, 0.01, 0.1, s * 0.2, 0.05, 0, MAT.brass, 6); p.collide(0.5, 0.4); }
function wardrobe(p, w, h = 2.6, mat = MAT.lacquerWhite) { p.box(w, h, 0.62, 0, h / 2, 0, mat, 0.005); const n = Math.round(w / 0.55);
  for (let i = 1; i < n; i++) p.box(0.004, h - 0.04, 0.005, -w / 2 + w * i / n, h / 2, 0.312, MAT.dark); for (let i = 0; i < n; i++) p.box(0.012, 0.35, 0.02, -w / 2 + w * (i + 0.5) / n + (i % 2 ? -0.2 : 0.2) * (w / n), 1.1, 0.32, MAT.brass); p.collide(w, 0.62); }
function tvUnit(p, w = 2.4) { p.box(w, 0.42, 0.45, 0, 0.29, 0, MAT.walnut, 0.01); for (let i = 1; i < 4; i++) p.box(0.004, 0.36, 0.005, -w / 2 + w * i / 4, 0.29, 0.226, MAT.dark); p.collide(w, 0.45); }
function tv(p, y = 1.35) { p.box(1.45, 0.84, 0.03, 0, y, 0.02, MAT.blackMetal, 0.005); const g = new THREE.PlaneGeometry(1.42, 0.81); g.translate(0, y, 0.0355); p.geo(g, MAT.tv, { uv: false }); }
function diningTable(p, w = 1.9, d = 0.95) { p.box(w, 0.05, d, 0, 0.75, 0, MAT.oak, 0.01); for (const sx of [-1, 1]) p.box(0.08, 0.72, d - 0.2, sx * (w / 2 - 0.25), 0.36, 0, MAT.blackMetal, 0.005); p.collide(w, d); }
function chair(p, fab = MAT.fabricGrey) { p.box(0.46, 0.08, 0.46, 0, 0.47, 0, fab, 0.03); p.box(0.46, 0.42, 0.06, 0, 0.72, -0.21, fab, 0.03);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) p.cyl(0.013, 0.011, 0.45, sx * 0.19, 0.22, sz * 0.19, MAT.oak, 8); }
function stool(p) { p.cyl(0.19, 0.19, 0.06, 0, 0.72, 0, MAT.leather, 24); p.cyl(0.02, 0.02, 0.7, 0, 0.36, 0, MAT.blackMetal, 10); p.cyl(0.2, 0.2, 0.012, 0, 0.3, 0, MAT.blackMetal, 24); p.cyl(0.2, 0.22, 0.02, 0, 0.01, 0, MAT.blackMetal, 24); }
function counterRun(p, w, { sink = false, hob = false, uppers = false, splash = 0.62 } = {}) {
  p.box(w, 0.1, 0.56, 0, 0.05, -0.02, MAT.dark);                                        // plinth
  p.box(w, 0.76, 0.6, 0, 0.48, 0, MAT.lacquerGrey, 0.004);                              // base units
  const n = Math.round(w / 0.6); for (let i = 1; i < n; i++) p.box(0.003, 0.72, 0.004, -w / 2 + w * i / n, 0.48, 0.301, MAT.dark);
  p.box(w + 0.02, 0.04, 0.64, 0, 0.88, 0.01, MAT.counter, 0.004);                       // worktop
  p.box(w, splash, 0.015, 0, 0.9 + splash / 2, -0.3, MAT.counter);                         // splashback
  if (sink !== false) { const sx = +sink; p.box(0.7, 0.012, 0.42, sx, 0.902, 0.02, MAT.steel); p.box(0.66, 0.006, 0.38, sx, 0.904, 0.02, MAT.dark);
    p.cyl(0.015, 0.015, 0.32, sx, 1.06, -0.2, MAT.chrome, 10); p.box(0.03, 0.03, 0.2, sx, 1.22, -0.12, MAT.chrome, 0.012); }
  if (hob !== false) { p.box(0.6, 0.008, 0.5, hob, 0.904, 0.02, MAT.tv); for (const [a, b] of [[-0.15, -0.1], [0.15, -0.1], [-0.15, 0.13], [0.15, 0.13]]) p.cyl(0.09, 0.09, 0.002, hob + a, 0.909, 0.02 + b, MAT.blackMetal, 24); }
  if (uppers) { p.box(w, 0.72, 0.36, 0, 1.92, -0.12, MAT.lacquerWhite, 0.004); for (let i = 1; i < n; i++) p.box(0.003, 0.7, 0.004, -w / 2 + w * i / n, 1.92, 0.061, MAT.dark); }
  p.collide(w, 0.64);
}
function tall(p, w, mat = MAT.lacquerWhite) { p.box(w, 2.4, 0.62, 0, 1.2, 0, mat, 0.004); p.box(0.012, 0.8, 0.02, w / 2 - 0.06, 1.1, 0.32, MAT.steel); p.collide(w, 0.62); }
function island(p, w = 2.4, d = 1.0) { p.box(w, 0.86, d - 0.06, 0, 0.43, 0, MAT.walnut, 0.005); p.box(w + 0.1, 0.04, d + 0.25, 0, 0.88, 0.12, MAT.counter, 0.005); p.collide(w + 0.1, d + 0.25, 0, 0.12); }
function vanity(p, w = 1.2) { p.box(w, 0.45, 0.5, 0, 0.62, 0, MAT.walnut, 0.008); p.box(w + 0.02, 0.03, 0.52, 0, 0.86, 0.005, MAT.counter, 0.004);
  p.cyl(0.21, 0.17, 0.14, 0, 0.945, 0.02, MAT.ceramic, 36); p.cyl(0.185, 0.15, 0.02, 0, 1.006, 0.02, MAT.dark, 36);
  p.cyl(0.012, 0.012, 0.28, 0, 1.0, -0.2, MAT.chrome, 10); p.box(0.025, 0.025, 0.17, 0, 1.14, -0.13, MAT.chrome, 0.01);
  p.box(0.8, 0.9, 0.02, 0, 1.75, -0.24, MAT.mirror, 0.005); p.collide(w, 0.5); }
function wc(p) { p.box(0.37, 0.36, 0.54, 0, 0.42, 0.04, MAT.ceramic, 0.12); p.box(0.36, 0.02, 0.46, 0, 0.61, 0.07, MAT.ceramic, 0.04); p.box(0.25, 0.16, 0.01, 0, 1.05, -0.24, MAT.ceramic, 0.004); p.collide(0.4, 0.6, 0, 0.04); }
function towelRail(p) { for (let i = 0; i < 5; i++) p.cyl(0.008, 0.008, 0.5, 0, 0.9 + i * 0.14, 0.05, MAT.chrome, 8).geo(new THREE.BoxGeometry(0.01, 0.01, 0.01), MAT.chrome);
  p.box(0.5, 0.6, 0.025, 0, 1.15, 0.09, MAT.linenGrey, 0.01); }
function books(p, n = 8) { let x = -0.2; for (let i = 0; i < n; i++) { const w = 0.025 + (i % 3) * 0.01, h = 0.2 + (i % 4) * 0.03; p.box(w, h, 0.15, x, h / 2, 0, [MAT.fabricNavy, MAT.fabricRust, MAT.linenGrey, MAT.fabricOlive][i % 4], 0.003); x += w + 0.004; } }
function vase(p, h = 0.35, mat = MAT.potLight) { p.cyl(0.07, 0.1, h, 0, h / 2, 0, mat, 24); }
function console_(p, w = 1.4) { p.box(w, 0.03, 0.38, 0, 0.82, 0, MAT.counter, 0.008); for (const sx of [-1, 1]) p.box(0.03, 0.8, 0.34, sx * (w / 2 - 0.05), 0.4, 0, MAT.brass); p.collide(w, 0.38); }
function bench(p, w = 1.3) { p.box(w, 0.1, 0.42, 0, 0.42, 0, MAT.velvetGreen, 0.04); for (const sx of [-1, 1]) p.box(0.04, 0.38, 0.38, sx * (w / 2 - 0.06), 0.19, 0, MAT.brass); p.collide(w, 0.42); }
function desk(p, w = 1.2) { p.box(w, 0.03, 0.6, 0, 0.74, 0, MAT.oak, 0.008); for (const sx of [-1, 1]) for (const sz of [-1, 1]) p.box(0.03, 0.72, 0.03, sx * (w / 2 - 0.05), 0.36, sz * 0.25, MAT.blackMetal); p.collide(w, 0.6); }
function mirrorRound(p, r = 0.45, y = 1.6) { const g = new THREE.CylinderGeometry(r, r, 0.02, 48); g.rotateX(Math.PI / 2); g.translate(0, y, 0.012); p.geo(g, MAT.mirror, { uv: false }); const t = new THREE.TorusGeometry(r, 0.018, 8, 64); t.translate(0, y, 0.015); p.geo(t, MAT.brass, { uv: false }); }

// ---------------------------------------------------------------- rooms
export function furnish() {
  // reception salon: two sofas face to face, two armchairs, on a Persian carpet; sheer curtains on the glazing
  rug(-7.6, -4.15, -4.2, -1.25, MAT.rug);
  sofa(P(-5.9, -1.05, Y.S), 2.4, 0.95, MAT.fabricBeige); sofa(P(-5.9, -4.45, Y.N), 2.4, 0.95, MAT.fabricBeige);
  armchair(P(-8.0, -2.75, Y.E), MAT.velvetGreen); armchair(P(-3.8, -2.75, Y.W), MAT.velvetGreen);
  coffeeTable(P(-5.9, -2.75), 1.3, 0.7); vase(P(-5.6, -2.7, 0, FL + 0.42), 0.22, MAT.brass); books(P(-6.2, -2.75, 0.2, FL + 0.42), 5);
  sideTable(P(-7.6, -0.75)); sideTable(P(-4.2, -0.75)); sideTable(P(-7.6, -4.85)); sideTable(P(-4.2, -4.85));
  art(P(-6.8, -5.44, Y.N), 1.6, 1.1, MAT.art1, 1.85); console_(P(-6.8, -5.25, Y.N), 1.8); vase(P(-7.4, -5.25, 0, FL + 0.84), 0.34, MAT.pot); books(P(-6.3, -5.25, 0, FL + 0.84), 6);
  plant(P(-8.55, -0.55), 1.2); plant(P(-2.55, -5.0), 1.0);
  curtain(-8.35, -7.3, -0.14, 0.17, 3.1, 1); curtain(-4.2, -3.15, -0.14, 0.17, 3.1, -1);
  // family room: TV wall, an L sofa, dining for six by the kitchen
  tvUnit(P(-6.9, -5.8, Y.S)); tv(P(-6.9, -5.565, Y.S)); vase(P(-7.9, -5.8, 0, FL + 0.5), 0.3, MAT.pot); books(P(-5.9, -5.8, Math.PI, FL + 0.5), 6);
  rug(-8.4, -9.4, -5.2, -6.6, MAT.rugPlain);
  sofa(P(-6.5, -8.85, Y.N), 2.8, 0.95, MAT.fabricGrey); sofa(P(-8.3, -7.75, Y.E), 1.2, 0.95, MAT.fabricGrey, { arms: false });
  coffeeTable(P(-6.5, -7.4), 1.1, 0.6, MAT.walnut);
  diningTable(P(-3.75, -9.8, Y.E), 1.9, 0.95);
  for (const z of [-10.45, -9.8, -9.15]) { chair(P(-4.42, z, Y.E)); chair(P(-3.08, z, Y.W)); }
  vase(P(-3.75, -9.8, 0, FL + 0.775), 0.28, MAT.potLight);
  plant(P(-8.6, -11.6), 1.25); art(P(-8.94, -6.6, Y.E), 0.9, 1.2, MAT.art3, 1.6);
  curtainZ(-10.6, -10.0, -8.86, 0.17, 3.1, 1);
  // kitchen: run under the window, a side run with uppers, tall units, an island with stools
  counterRun(P(0.845, -11.68, Y.N), 4.29, { sink: -0.645, splash: 0.12 });
  counterRun(P(2.67, -10.25, Y.W), 2.1, { hob: 0.0, uppers: true });
  tall(P(2.67, -8.3, Y.W), 1.25); tall(P(-1.66, -11.0, Y.E), 1.25, MAT.lacquerGrey);
  island(P(0.35, -9.5, Y.N), 2.4, 1.0); for (const x of [-0.45, 0.35, 1.15]) stool(P(x, -8.6));
  vase(P(0.9, -9.6, 0, FL + 0.9), 0.18, MAT.potLight);
  // hall: console and round mirror, a bench, plants by the door
  console_(P(1.75, -3.2, Y.W), 1.5); mirrorRound(P(1.935, -3.2, Y.W), 0.55, 1.7); vase(P(1.75, -3.6, 0, FL + 0.84), 0.3, MAT.pot);
  bench(P(1.7, -5.3, Y.W), 1.2); plant(P(-1.55, -0.6), 1.1); plant(P(1.5, -0.5), 0.9);
  art(P(-1.935, -5.12, Y.E), 0.7, 0.9, MAT.art2, 1.6);
  rug(-0.7, -6.2, 0.7, -1.6, MAT.rugNavy);
  // corridor: art along the wall
  art(P(4.2, -5.565, Y.S), 1.2, 0.8, MAT.art2, 1.6); art(P(6.0, -5.565, Y.S), 1.2, 0.8, MAT.art1, 1.6); plant(P(8.6, -6.25), 0.9);
  // master bedroom: king bed against the solid wall, wardrobe wall, reading corner
  bed(P(2.06, -2.75, Y.E), 1.9, 2.1, MAT.linen, MAT.fabricNavy);
  nightstand(P(2.33, -1.45, Y.E)); nightstand(P(2.33, -4.05, Y.E));
  rug(3.2, -4.3, 5.6, -1.2, MAT.rugPlain);
  bench(P(4.55, -2.75, Y.E), 1.5);
  wardrobe(P(4.85, -5.13, Y.N), 5.4);
  armchair(P(8.3, -0.8, Y.W - 0.6), MAT.fabricBeige); sideTable(P(7.65, -0.5));
  curtain(3.5, 4.3, -0.14, 0.17, 3.1, 1); curtain(6.9, 7.7, -0.14, 0.17, 3.1, -1);
  art(P(8.94, -4.85, Y.W), 0.6, 0.8, MAT.art3, 1.6);
  // second bedroom: bed, desk under the side window, wardrobe by the door
  bed(P(5.56, -9.6, Y.E), 1.4, 2.0, MAT.linenGrey, MAT.fabricOlive); nightstand(P(5.83, -8.6, Y.E));
  desk(P(8.55, -9.8, Y.W), 1.3); chair(P(8.05, -9.8, Y.E), MAT.fabricNavy); books(P(8.7, -10.2, Y.W, FL + 0.755), 7);
  wardrobe(P(6.1, -7.37, Y.S), 1.0); rug(6.3, -10.6, 7.9, -8.6, MAT.rugNavy);
  // bathroom: vanity and mirror, wall-hung WC, walk-in shower with a glass screen and a rain head
  vanity(P(3.31, -9.0, Y.E), 1.2); wc(P(5.19, -8.3, Y.W)); towelRail(P(5.44, -9.6, Y.W));
  boxMM(3.06, FL, -11.94, 5.44, FL + 0.02, -10.7, MAT.darkStone);
  { const g = new THREE.BoxGeometry(1.5, 2.0, 0.01); g.translate(3.81, FL + 1.02, -10.7); add(g, MAT.glass, { uv: false }); }
  boxMM(3.06, FL, -10.71, 4.56, FL + 0.025, -10.69, MAT.steel);
  { const p = P(4.25, -11.3); p.cyl(0.13, 0.13, 0.01, 0, 2.25, 0, MAT.chrome, 32); p.cyl(0.01, 0.01, 0.5, 0, 2.5, -0.55, MAT.chrome, 8); p.box(0.02, 0.02, 0.6, 0, 2.27, -0.3, MAT.chrome); }
}
