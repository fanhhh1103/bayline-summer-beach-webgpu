// Adapted for the B80 WebGPU scene from B59 forms.js.
import * as T from 'three';
export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export const TAU = 2 * Math.PI;
export const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const smooth = (a, b, x) => {
  const u = clamp((x - a) / (b - a));
  return u * u * (3 - 2 * u);
};
export function random(seed) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
}
export function group(parent, x = 0, y = 0, z = 0) {
  const o = new T.Group();
  o.position.set(x, y, z);
  parent.add(o);
  return o;
}
export function mesh(parent, geo, mat, x = 0, y = 0, z = 0) {
  const o = new T.Mesh(geo, mat);
  o.position.set(x, y, z);
  parent.add(o);
  return o;
}
export const paint = new T.MeshLambertMaterial({ vertexColors: true });
const box = new T.BoxGeometry(),
  orb = new T.SphereGeometry(1, 8, 5),
  pine = new T.ConeGeometry(1, 1, 10);
const tube = new T.CylinderGeometry(1, 1, 1, 8),
  mat4 = new T.Matrix4(),
  quat = new T.Quaternion(),
  pt = V(),
  up = V(0, 1, 0);
// Bake the local architecture into one indexed mesh per block.
export class Block {
  p = [];
  n = [];
  c = [];
  i = [];
  add(geom, color, x, y, z, w = 1, h = 1, d = 1, rx = 0, ry = 0, rz = 0) {
    if (rx?.isQuaternion) quat.copy(rx);
    else quat.setFromEuler(new T.Euler(rx, ry, rz, 'YXZ'));
    mat4.compose(V(x, y, z), quat, V(w, h, d));
    const { position, normal, pigment } = geom.attributes,
      offset = this.p.length / 3,
      rgb = new T.Color(color);
    for (let i = 0; i < position.count; i++) {
      pt.fromBufferAttribute(position, i).applyMatrix4(mat4);
      this.p.push(pt.x, pt.y, pt.z);
      pt.fromBufferAttribute(normal, i);
      pt.set(pt.x / w, pt.y / h, pt.z / d)
        .normalize()
        .applyQuaternion(quat);
      this.n.push(pt.x, pt.y, pt.z);
      const light = pigment ? pigment.getX(i) : 1;
      this.c.push(rgb.r * light, rgb.g * light, rgb.b * light);
    }
    const ix = geom.index;
    for (let i = 0; i < (ix ? ix.count : position.count); i++) this.i.push(offset + (ix ? ix.getX(i) : i));
  }
  box(c, ...p) {
    this.add(box, c, ...p);
  }
  ball(c, x, y, z, a, b = a, d = a, ...r) {
    this.add(orb, c, x, y, z, a, b, d, ...r);
  }
  cone(c, x, y, z, r, h, ...rot) {
    this.add(pine, c, x, y, z, r, h, r, ...rot);
  }
  cyl(c, x, y, z, r, h, ...rot) {
    this.add(tube, c, x, y, z, r, h, r, ...rot);
  }
  beam(c, a, b, r, deep = r) {
    const v = b.clone().sub(a),
      m = a.clone().lerp(b, 0.5);
    this.add(box, c, m.x, m.y, m.z, r, v.length(), deep, quat.setFromUnitVectors(up, v.normalize()));
  }
  finish(parent, cast = true, material = paint) {
    const g = new T.BufferGeometry();
    for (const [name, values] of [
      ['position', this.p],
      ['normal', this.n],
      ['color', this.c],
    ])
      g.setAttribute(name, new T.Float32BufferAttribute(values, 3));
    g.setIndex(this.i);
    const o = mesh(parent, g, material);
    o.castShadow = cast;
    o.receiveShadow = false;
    return o;
  }
}
export function canvasMap(w, h, fn) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  fn(canvas.getContext('2d'), w, h);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 8;
  return map;
}
