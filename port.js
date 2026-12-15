// Adapted for the B80 WebGPU scene from B59 port.js.
import * as T from 'three';
import {Block,random,canvasMap,mesh} from './blocks.js'
import {bloom} from './gardens.js'
import {shopWindows} from './market.js'
const bud = new T.IcosahedronGeometry(1);
const milk = 0xfff6e0,
  stone = 0xf1bb86,
  ink = 0x143a51,
  terra = 0xc85334;
const shopNames = ['大肥鱼米店', '花屿', '云朵面包', '海风邮局', '潮汐咖啡', '海滨冷饮'];
function signboard(parent, name, c, y) {
  const tex = canvasMap(512, 112, (g, w, h) => {
    g.fillStyle = c;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#fff2cb';
    g.lineWidth = 3;
    g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = '#fff4d2';
    g.font = 'bold 74px "PingFang SC",sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(name, w * 0.5, h * 0.52);
    for (let x of [43, w - 43]) {
      g.save();
      g.translate(x, 56);
      g.rotate(0.785);
      g.fillRect(-9, -9, 18, 18);
      g.restore();
    }
  });
  mesh(parent, new T.PlaneGeometry(4.43, 0.92), new T.MeshLambertMaterial({ map: tex }), 0, y, 0.207);
}
export function buildShop(id, near=true) {
  const b = new Block(),
    r = random(506 + id),
    base = new T.Group();
  const wall = [0xfff3d8, 0xffcc88, 0xfff7eb, 0xffb897, 0xffffed, 0xffe0a3][id];

  const accent = [0x147282, 0x1464a0, 0x128a87, 0xb2442c, 0x2b7e5f, 0x217ca8][id];
  const awning = [0xd84132, 0x267fb5, 0xeda12c, 0xda4e2d, 0x1f927d, 0x73bcce][id];
  const n = id % 3 === 1 ? 3 : 2,
    top = 4.87 + (n - 1) * 2.43;
  b.box(wall, 0, (top - 2) / 2, -2.7, 6.39, top + 2, 5.4);
  b.box(0xc08961, 0, -0.49, 0.05, 6.38, 2.02, 0.23);
  b.box(0xe6be89, 0, 0.58, 0.07, 6.39, 0.15, 0.24);
  b.box(stone, 0, top - 0.18, -2.72, 6.77, 0.31, 5.82);
  for (const a of [-1, 1]) {
    b.box(id % 3 ? 0xdc6135 : 0xdb4b25, 0, top + 0.54, -2.7 + a * 1.5, 6.96, 0.22, 3.32, a * 0.419);
    if (near)
      for (let j = 0; j < 21; j++)
        b.box(0xef7942, j * 0.33 - 3.25, top + 0.66, -2.7 + a * 1.5, 0.06, 0.083, 3.33, a * 0.419);
    b.box(milk, 3.05 * a, top * 0.49, 0.055, 0.21, top, 0.14);
  }
  b.box(terra, 0, top + 1.33, -2.7, 7, 0.26, 0.26);
  b.box(wall, -2, top + 1, -2.53, 0.65, 2.45, 0.57);
  b.box(terra, -2, top + 2.24, -2.53, 0.85, 0.25, 0.76);
  for (let j = 0; j < 3; j++) {
    const x = (j - 1) * 1.94;
    b.box(accent, x, 1.68, 0.075, 1.6, 2.78, 0.26);
    b.box(ink, x, 1.88, 0.22, 1.34, 2.08, 0.086);
    for (let f = 0; f < 3; f++) b.box(0x428898, x - 0.428 + f * 0.43, 2.02, 0.28, 0.388, 1.68, 0.054);
    b.box(milk, x, 2.48, 0.309, 1.43, 0.07, 0.067);
    b.box(0xebb95e, x, 1.12, 0.31, 1.52, 0.064, 0.06);
    b.box(0xfff4cd, x, 0.39, 0.28, 1.68, 0.19, 0.42);
    for (let i = 0; i < n - 1; i++) {
      const y = 5.48 + i * 2.45;
      b.box(0xf2c797, x, y, 0.08, 1.19, 1.83, 0.19);
      b.box(ink, x, y, 0.187, 1.04, 1.63, 0.11);
      b.box(0x4e8b9c, x, y + 0.03, 0.258, 0.88, 1.41, 0.06);
      b.box(milk, x, y, 0.299, 0.045, 1.54, 0.078);
      b.box(milk, x, y + 0.33, 0.299, 0.93, 0.046, 0.078);
      for (let side of [-1, 1]) {
        const xx = x + side * 0.742;
        b.box(accent, xx, y, 0.221, 0.378, 1.64, 0.188, 0, side * 0.32);
        if (near)
          for (let a = 0; a < 6; a++)
            b.box(0x1a5361, xx, y + 0.59 - a * 0.231, 0.319, 0.286, 0.048, 0.066, 0, side * 0.32);
      }
      b.box(milk, x, y - 0.88, 0.18, 1.47, 0.163, 0.55);
      if (i === 0 && near) {
        b.box(terra, x, y - 0.8, 0.52, 1.18, 0.23, 0.29);
        bloom(b, r, x, y - 0.68, 0.59, 1.22, id % 3, 15);
      }
    }
  }
  for (let k = 0; k < 15; k++) {
    const x = (k - 7) * 0.4,
      c = k % 2 ? milk : awning;
    b.box(c, x, 3.26, 0.77, 0.407, 0.072, 1.58, 0.266);
    b.box(c, x, 2.936, 1.51, 0.405, 0.256, 0.07);
    b.cyl(c, x, 2.83, 1.52, 0.198, 0.065, Math.PI / 2);
  }
  b.box(accent, 0, 3.953, 0.079, 4.65, 1.01, 0.19);
  if (!near) {
    b.box(accent, 0, 3.96, 0.212, 3.21, 0.53, 0.043);
    for (const side of [-1, 1])
      for (let i = 0; i < n; i++) {
        for (const z of [-1.69, -3.67]) b.box(accent, 3.23 * side, 1.86 + 2.76 * i, z, 0.12, 1.55, 0.98);
        b.box(accent, side * 1.37, 1.86 + 2.76 * i, -5.49, 1.11, 1.6, 0.09);
      }
    b.box(0x468239, 2.8, top - 1.4, 0.21, 0.64, 3.8, 0.61);
    b.finish(base, false);
    return base;
  }
  shopWindows(base, b, id, accent);
  signboard(base, shopNames[id], ['#126376', '#246392', '#1e8a79', '#9e3728', '#28745b', '#246aa2'][id], 3.95);
  const col = id % 2 === 0 ? 0 : 1;
  for (let i = 0; i < 6; i++) bloom(b, r, 2.93 - 0.224 * Math.cos(i), top - 0.95 * i, 0.42, 0.99, col, 19);
  for (let i = 0; i < 3; i++) bloom(b, r, 1.91 - i * 1.18, top + 0.2 * r(), 0.68, 1.52, col, 25);
  for (const side of [-1, 1]) {
    for (let i = 0; i < n; i++) {
      const y = 1.87 + i * 2.76;
      for (let a = 0; a < 2; a++) {
        b.box(0xd99c6a, 3.22 * side, y, -1.67 - a * 2, 0.086, 1.84, 1.07);
        b.box(accent, 3.27 * side, y, -1.67 - a * 2, 0.07, 1.64, 0.89);
        const zz = -1.67 - a * 2;
        b.box(ink, 3.32 * side, y, zz, 0.046, 1.36, 0.755);
        b.box(0x4f90a0, 3.35 * side, y, zz, 0.03, 1.21, 0.662);
        b.box(milk, 3.38 * side, y, zz, 0.055, 1.27, 0.04);
        b.box(milk, 3.38 * side, y + 0.196, zz, 0.055, 0.045, 0.667);
        b.box(milk, 3.31 * side, y - 0.88, zz, 0.34, 0.16, 1.28);
        for (const dir of [-1, 1]) {
          b.box(accent, 3.317 * side, y, zz + dir * 0.693, 0.098, 1.544, 0.36);
          for (let h = 0; h < 4; h++)
            b.box(0x164f66, 3.372 * side, y - 0.41 + h * 0.273, zz + dir * 0.693, 0.05, 0.037, 0.254);
        }
        b.box(0xcd6433, 3.46 * side, y - 0.749, zz, 0.31, 0.212, 1.02);
        for (let h = 0; h < 6; h++) {
          b.add(bud, h % 2 ? 0x52a434 : 0x2f7039, 3.49 * side, y - 0.62, zz - 0.45 + h * 0.18, 0.17, 0.135, 0.18);
          b.add(
            bud,
            h % 2 ? 0xff677c : 0xffad24,
            3.59 * side,
            y - 0.532,
            zz - 0.38 + h * 0.161,
            0.085,
            0.074,
            0.072
          );
        }
      }
      b.box(ink, 1.37 * side, y, -5.42, 1.23, 1.6, 0.094);
      b.box(accent, 1.37 * side, y, -5.47, 1.05, 1.42, 0.07);
      b.box(milk, 1.37 * side, y - 0.77, -5.56, 1.38, 0.18, 0.39);
    }
  }
  for (const side of [-1, 1])
    for (let j = 0; j < 6; j++)
      b.box(wall, side * 3.14, top + 0.097 * j, -2.7, 0.135, 0.206 * j + 0.31, 5.39 - j * 0.84);

  b.finish(base,false);
  return base;
}
