// Adapted for the B80 WebGPU scene from B59 foliage.js, gardens.js and hill.js.
import * as T from 'three';
import { V, random, TAU } from './blocks.js';

function shaped(draw) {
  const pt = [],
    tone = [];
  const tri = (a, b, c, l, h = l, k = h) => {
    pt.push(...a.toArray(), ...b.toArray(), ...c.toArray());
    tone.push(l, h, k);
  };
  draw(tri);
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pt, 3));
  geo.setAttribute('pigment', new T.Float32BufferAttribute(tone, 1));
  geo.computeVertexNormals();
  return geo;
}
export const blossom = shaped((tri) => {
  const axis = V(0, 0, 0.31);
  const at = (a, d, z) => V(Math.cos(a) * d, Math.sin(a) * d, z);
  for (let i = 0; i < 6; i++) {
    const a = (TAU * i) / 6;
    const p = at(a - 0.51, 0.68, 0.15),
      q = at(a - 0.27, 1, 0.35),
      k = at(a + 0.26, 0.98, 0.33),
      u = at(a + 0.51, 0.68, 0.14);
    const core = at(a, 0.33, -0.04);
    tri(core, p, q, 0.57, 0.83, 1.21);
    tri(core, q, k, 0.62, 1.21, 1.13);
    tri(core, k, u, 0.57, 1.13, 0.96);
    tri(at(a - 0.64, 0.36, 0.055), at(a + 0.64, 0.36, 0.055), axis, 0.64, 0.71, 1.61);
  }
});
export const crown = shaped((tri) => {
  const r = random(542);
  const base = new T.IcosahedronGeometry(0.895, 0).attributes.position;
  for (let i = 0; i < base.count; i += 3) {
    const m = [0, 1, 2].map((k) => V().fromBufferAttribute(base, i + k));
    tri(...m, ...m.map((p) => 0.78 + 0.32 * p.y));
  }
  for (let i = 0; i < 34; i++) {
    const a = i * 2.4,
      y = -0.94 + (1.92 * i) / 34,
      d = Math.sqrt(1 - y * y);
    const n = V(d * Math.cos(a), y, d * Math.sin(a));
    const right = V(-Math.sin(a), 0, Math.cos(a)).multiplyScalar(0.17 + 0.18 * r());
    const up = V()
      .crossVectors(right, n)
      .normalize()
      .multiplyScalar(0.33 + 0.13 * r());
    const mid = n.clone().multiplyScalar(0.7 + 0.14 * r());
    const p = mid.clone().sub(right),
      q = mid.clone().add(right);
    const tip = n
      .clone()
      .multiplyScalar(0.91 + 0.23 * r())
      .add(up);
    const root = n.clone().multiplyScalar(0.72).sub(up);
    const shade = 0.76 + 0.37 * y + r() * 0.39;
    tri(p, tip, q, shade * 0.81, shade * 1.38, shade);
    tri(p, q, root, shade * 0.84, shade, shade * 0.7);
  }
});
const leaf = new T.IcosahedronGeometry(0.94, 0);

const leaves = [0x47893f, 0x276343, 0x396535, 0x68a139, 0x91c442, 0x529d3f];
const petals = [
  [0xe82064, 0xff5797, 0xfe89af, 0xffbfd1],
  [0xe05820, 0xfe8527, 0xffad17, 0xffe162],
  [0xfd9c2a, 0xffefe2, 0xffffff, 0xffe7a9],
];
export function bloom(b, r, x, y, z, w, col = 0, n = 20) {
  for (let i = 0; i < n; i++) {
    const u = (r() - 0.5) * w,
      v = (r() - 0.5) * 0.37,
      k = r() * 0.16 + 0.12,
      h = 0.17 * Math.cos((u / w) * 3.5) + r() * 0.21 - 0.11;
    b.add(leaf, leaves[i % 6], x + u, y + h, z + v, k, k * 0.66, k, r(), r());
    if (i % 3 !== 0) {
      const radius = 0.06 + r() * 0.084,
        side = i % 2 ? -1 : 1;
      const fx = x + u,
        fy = y + h + 0.15,
        fz = z + v + 0.13;
      b.add(
        blossom,
        petals[col][i % 4],
        fx,
        fy,
        fz,
        radius * 1.07,
        radius,
        radius,
        -r() * 0.76,
        side * r() * 0.68,
        i
      );
      if (i % 2) {
        b.add(
          blossom,
          petals[col][(i + 2) % 4],
          fx - 0.092,
          fy - 0.108,
          fz + 0.072,
          radius * 0.84,
          radius * 0.86,
          radius,
          -r() * 0.63,
          -r() * 0.7
        );
        b.add(leaf, 0xffc446, fx, fy + 0.007, fz + 0.032, 0.029, 0.028, 0.018);
      }
    }
  }
}
const trunk = new T.CylinderGeometry(0.014, 0.039, 0.59, 7);
export function tree(b, r, x, y, z, h, cypress = false, distant = false) {
  const volume = distant ? leaf : crown;
  b.add(trunk, 0x8c573a, x, y + 0.282 * h, z, h, h, h);
  for (let k = 0; k < 11; k++) {
    const a = k * 2.3999,
      rad = h * (cypress ? 0.042 : 0.258) * Math.sqrt(k / 11),
      w = h * (cypress ? 0.128 : 0.238) * (0.83 + r() * 0.33);
    const u = x + Math.sin(a) * rad,
      v = z + Math.cos(a) * rad,
      q = y + (0.862 - k * 0.034 + 0.064 * r()) * h;
    if (!cypress && k % 2 === 0) {
      b.beam(0x7b5739, V(x, y + h * 0.28, z), V(u, q, v), 0.041 * h);
    }
    const leafColor = k < 3 ? 0x9dc33d : k < 8 ? 0x72ad32 : 0x308856;
    b.add(volume, leafColor, u, q, v, w, w * (cypress ? 2.13 : 1.07), w, 0.07, a, 0.03);
    if (!cypress)
      b.add(
        volume,
        leaves[3 + (k % 3)],
        u + 0.27 * w,
        q + 0.46 * w,
        v + 0.48 * w,
        w * 0.69,
        w * 0.58,
        w * 0.71,
        r() * 0.28,
        a,
        r() * 0.11
      );
  }
}

const drum = new T.CylinderGeometry(0.77, 1, 1, 18);
const ivory=0xfff3d6,blue=0x16517b,red=0xe25834,gold=0xffb334;
export function beacon(b, x, y, z, k) {
  const at = (d, r, h, col) => b.cyl(col, x, y + d * k, z, r * k, h * k);
  b.add(drum, ivory, x, y + 4 * k, z, 1.7 * k, 8 * k, 1.7 * k);
  at(0.45, 1.97, 0.88, 0xe9af72);
  at(1, 1.79, 0.21, gold);
  at(3.2, 1.698, 1.23, red);
  at(6.06, 1.561, 1.2, red);
  for(let j=0;j<5;j++){
    const r=1.68-j*.075
    for(let o=0;o<5;o++){
      const a=TAU*o/5
      b.box(0x42374a,x+Math.sin(a)*r*k,y+(1.65+j*1.29)*k,z+Math.cos(a)*r*k,.19,.51,.083,0,a)
    }
  }
  at(7.7, 1.695, 0.42, blue);
  at(8.04, 1.94, 0.29, ivory);
  at(8.8, 1.06, 1.54, 0xffbd53);
  at(8.85, 1.93, 0.11, blue);
  at(9.57, 1.4, 0.2, blue);
  for (let j = 0; j < 12; j++) {
    const a = (TAU * j) / 12;
    const strut = (d, h, r, w, c) =>
      b.cyl(c, x + Math.cos(a) * r * k, y + d * k, z + Math.sin(a) * r * k, w * k, h * k);
    strut(8.5, 0.83, 1.82, 0.047, blue);
    strut(8.82, 1.55, 1.08, 0.065, blue);
  }
  b.cone(0xed4930, x, y + 10.6 * k, z, 1.63 * k, 2.23 * k);
  at(12, 0.08, 1.76, gold);
  b.ball(gold, x, y + 12.76 * k, z, 0.18 * k);
  b.box(0xf84033, x - 1.03 * k, y + 12.3 * k, z, 2.05 * k, 0.68 * k, 0.11 * k, 0, 0, 0.12);
}
