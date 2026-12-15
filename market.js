// Adapted for the B80 WebGPU scene from B59 market.js.
import * as T from 'three';
import { mesh, group, TAU, V, random, canvasMap } from './blocks.js';

// Each shop has a deep display behind the sash and separate sunlit glass.
function counter(id, side) {
  return canvasMap(320, 414, (c, w, h) => {
    const r = random(360 + id + side),
      pick = (colors) => colors[Math.floor(r() * colors.length)];
    const rect = (x, y, w, h, color, round = 0) => {
      c.fillStyle = color;
      c.beginPath();
      c.roundRect(x, y, w, h, round);
      c.fill();
    };
    const oval = (x, y, rx, ry, color, rot = 0) => {
      c.fillStyle = color;
      c.beginPath();
      c.ellipse(x, y, rx, ry, rot, 0, TAU);
      c.fill();
    };
    const room = c.createLinearGradient(0, 0, 0, h);
    room.addColorStop(0, '#132c38');
    room.addColorStop(0.54, '#775138');
    room.addColorStop(1, '#c97c48');
    rect(0, 0, w, h, room);
    for (let i = 0; i < 12; i++) rect(28 * i, 0, 2, 416, '#1d182732');
    for (const x of [39, 150, 258]) {
      const y = 55 + r() * 44;
      rect(x - 1, 0, 3, y, '#392c22');
      const g = c.createRadialGradient(x, y, 0, x, y, 101);
      g.addColorStop(0, '#ffe88beb');
      g.addColorStop(1, '#f6a44100');
      oval(x, y, 108, 106, g);
      oval(x, y + 8, 10, 16, '#fff5b4');
      oval(x, y, 28, 9, '#85472c');
      oval(x, y + 4, 26, 3, '#f7d282');
    }
    const goods = ['#efe5be', '#f4b451', '#9eb754', '#c74937', '#197676', '#9ddae0', '#fff3d1'];
    for (let shelf = 0; shelf < 3; shelf++) {
      const y = 207 + shelf * 87;
      for (let i = 0; i < 7; i++) {
        const x = i * 47 + 22 + r() * 3;
        if (id === 1) {
          for (let j = 0; j < 8; j++) {
            const a = x + r() * 39 - 19,
              b = y - 34 - 32 * r();
            rect(a, b, 2, y - b, '#5c872d');
            oval(a, b, 7, 5, pick(['#ffd670', '#ff6481', '#ffe3c4', '#f49553']));
          }
          rect(x - 13, y - 25, 27, 25, pick(goods), 4);
        } else if (id === 2 || id === 0) {
          rect(x - 20, y - 14, 43, 14, '#93462a', 5);
          for (let n = 0; n < 4; n++) {
            const a = x + n * 9 - 13,
              b = y - 15;
            oval(a, b, 7, 13 + r() * 14, id === 0 ? '#fff4d4' : pick(['#d89440', '#f5bd76', '#ec9431']), 0.28);
            oval(a - 1, b - 6, 5, 1.5, '#fcdb93', -0.2);
          }
        } else {
          const k = 31 + 24 * r(),
            a = pick(goods);
          rect(x - 13, y - k, 25, k, a, 7);
          rect(x - 9, y - k - 8, 17, 10, a);
          rect(x - 11, y - k - 10, 21, 6, '#ffd18f');
          rect(x - 11, y - k * 0.77, 22, k * 0.56, '#ffebbb');
          rect(x - 8, y - k * 0.6, 14, 3, '#9a5134');
          rect(x - 11, y - k + 4, 3, k - 12, '#ffffff5b');
        }
      }
      rect(0, y, w, 18, '#412b29');
      rect(0, y, w, 9, '#d29753');
      rect(0, y, w, 3, '#ffcb85');
    }
    const shade = c.createLinearGradient(0, 0, w, 0);
    shade.addColorStop(0, '#081e30a6');
    shade.addColorStop(0.42, '#11243917');
    shade.addColorStop(1, '#0e1e3288');
    rect(0, 0, w, h, shade);
    if (side === 1) {
      c.beginPath();
      c.moveTo(65, 260);
      c.lineTo(160, 113);
      c.lineTo(255, 260);
      c.strokeStyle = '#d7bc83';
      c.lineWidth = 4;
      c.stroke();
      rect(51, 215, 218, 78, '#6f3927', 11);
      rect(56, 221, 207, 64, '#ffeba9', 8);
      rect(60, 225, 199, 56, '#184957', 7);
      c.fillStyle = '#fff1c6';
      c.font = 'bold 35px "Songti SC",serif';
      c.textAlign = 'center';
      c.fillText('营业中', 160, 264);
    }
  });
}
export function storefront(id) {
  const panels = [0, 1, 2].map((i) => counter(id, i));
  const map = canvasMap(1320, 414, (c) => {
    panels.forEach((m, i) => {
      c.drawImage(m.image, Math.round(i * 500), 0);
      m.dispose();
    });
  });
  const material = new T.MeshBasicMaterial({ map, alphaTest: 0.5 });
  return material;
}
export function shopWindows(base, b, id, accent) {
  mesh(base, new T.PlaneGeometry(5.12, 1.67), storefront(id), 0, 1.99, 0.316);
  const wood = 0x975330,
    gold = 0xfdb85a,
    dark = 0x163d42;
  for (const x of [-1.94, 0, 1.94]) {
    for (const s of [-1, 1]) {
      b.box(dark, x + s * 0.63, 2, 0.347, 0.06, 1.74, 0.086);
      b.box(0xffefc4, x + s * 0.212, 2, 0.345, 0.035, 1.69, 0.053);
      b.box(accent, x + s * 0.739, 0.742, 0.28, 0.052, 0.78, 0.09);
    }
    b.box(0xfff0ce, x, 2.4, 0.356, 1.33, 0.056, 0.113);
    for (const y of [0.52, 1.07, 2.89]) b.box(wood, x, y, 0.324, 1.49, 0.078, 0.144);
    b.box(gold, x, 1.129, 0.371, 1.55, 0.038, 0.12);
    b.box(accent, x, 0.777, 0.249, 1.31, 0.463, 0.085);
    if (x !== 0) {
      b.box(0xd99452, x, 1.07, 0.516, 1.75, 0.11, 0.57);
      for (let j = 0; j < 5; j++) {
        const z = 0.6,
          p = x - 0.61 + j * 0.303;
        b.cyl(wood, p, 1.205, z, 0.12, 0.16);
        b.cyl(0xffcf7c, p, 1.28, z, 0.135, 0.03);
        b.ball([0xf29931, 0xf2ba32, 0xf05a32, 0xa7bd48, 0xe27a2d][(id + j) % 5], p, 1.32, z, 0.105, 0.095, 0.108);
        b.ball(0x589b3a, p + 0.045, 1.41, z, 0.069, 0.021, 0.03, 0, 0, 0.45);
      }
    } else b.ball(gold, 0.505, 1.23, 0.416, 0.077);
  }
  for (const s of [-1, 1]) {
    const x = s * 2.89;
    b.beam(0x855e43, V(x, 2.25, 0.07), V(x, 3.01, 1.49), 0.059);
    b.box(0xc39759, x, 3.25, 0.75, 0.057, 0.092, 1.61, 0.266);
  }
  // Projecting enamel sign. The icon reads from both directions along the street.
  const x = id % 2 === 0 ? 2.49 : -2.52;
  b.box(dark, x, 3.64, 1.24, 0.075, 0.098, 2.59);
  b.beam(dark, V(x, 4.3, 0.15), V(x, 3.652, 1.57), 0.049);
  b.ball(gold, x, 3.64, 2.58, 0.075);
  b.cyl(dark, x, 3.37, 2.21, 0.032, 0.52);
  b.cyl(wood, x, 2.8, 2.21, 0.468, 0.136, 0, 0, Math.PI / 2);
  b.cyl(gold, x, 2.8, 2.21, 0.432, 0.145, 0, 0, Math.PI / 2);
  b.cyl(accent, x, 2.8, 2.21, 0.396, 0.154, 0, 0, Math.PI / 2);
  const icon = group(base, x, 2.8, 2.21);
  const logo = canvasMap(256, 256, (c) => {
    c.fillStyle = '#fff2c3';
    c.strokeStyle = '#fff2c3';
    c.lineWidth = 9;
    c.lineCap = 'round';
    c.beginPath();
    if (id === 3) {
      c.strokeRect(40, 71, 176, 114);
      c.moveTo(40, 72);
      c.lineTo(128, 147);
      c.lineTo(216, 72);
      c.stroke();
    } else if (id === 1) {
      for (let i = 0; i < 7; i++) {
        const a = (i * TAU) / 7;
        c.beginPath();
        c.ellipse(128 + 57 * Math.cos(a), 128 + 57 * Math.sin(a), 33, 21, a, 0, TAU);
        c.fill();
      }
      c.beginPath();
      c.arc(128, 128, 22, 0, TAU);
      c.fill();
    } else if (id === 5) {
      c.moveTo(91, 112);
      c.lineTo(165, 112);
      c.lineTo(128, 227);
      c.fill();
      c.beginPath();
      c.arc(128, 89, 52, 0, TAU);
      c.fill();
    } else if (id === 2) {
      c.ellipse(128, 128, 107, 47, -0.52, 0, TAU);
      c.fill();
      for (let d = -1; d <= 1; d++) {
        c.globalCompositeOperation = 'destination-out';
        c.beginPath();
        c.moveTo(98 + d * 36, 100 - d * 21);
        c.lineTo(129 + d * 36, 135 - d * 21);
        c.stroke();
      }
    } else {
      c.arc(120, 121, 68, 0, Math.PI);
      c.closePath();
      c.fill();
      c.beginPath();
      c.moveTo(52, 194);
      c.lineTo(195, 194);
      c.stroke();
      if (id === 4) {
        c.beginPath();
        c.arc(189, 143, 22, -Math.PI / 2, Math.PI / 2);
        c.stroke();
      }
      for (let k = 0; k < 3; k++) {
        c.beginPath();
        const u = 86 + k * 33;
        c.moveTo(u, 102);
        c.bezierCurveTo(u - 21, 80, u + 20, 77, u + 4, 49);
        c.stroke();
      }
    }
  });
  const enamel = new T.MeshBasicMaterial({ map: logo, alphaTest: 0.36 });
  for (const s of [-1, 1])
    mesh(icon, new T.PlaneGeometry(0.73, 0.73), enamel, s * 0.081).rotation.y = (s * Math.PI) / 2;
}
