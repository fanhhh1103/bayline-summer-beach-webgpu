// Adapted for the B80 WebGPU scene from B22 render/toonMaterial.js.
import * as THREE from 'three';
let cachedBoardwalkTex=null;
function seededRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function getBoardwalkPlankTexture() {
  if (cachedBoardwalkTex) return cachedBoardwalkTex;
  const size = 1024;
  const c = document.createElement('canvas');
  c.width = size*2;
  c.height = size*2;
  const ctx = c.getContext('2d');
  ctx.scale(2,2);
  const rand = seededRand(22047);

  ctx.fillStyle = '#f5cb86';
  ctx.fillRect(0, 0, size, size);

  const plankCount = 14;
  const plankH = size / plankCount;
  const plankTones = [
    '#f9d696', '#f0be72', '#f7cf8b', '#e9b366',
    '#fbdba0', '#f2c47a', '#f6cd87', '#edba6d',
  ];

  for (let i = 0; i < plankCount; i++) {
    const y0 = i * plankH;
    const baseHex = plankTones[i % plankTones.length];
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, y0, size, plankH + 1);

    // Subtle lengthwise tonal variation along each plank (warm sunlit golden core, coastal salt-warmed ends)
    const plankPatina = ctx.createLinearGradient(0, y0, size, y0);
    plankPatina.addColorStop(0.0, 'rgba(190, 122, 58, 0.22)');
    plankPatina.addColorStop(0.14, 'rgba(232, 168, 92, 0.08)');
    plankPatina.addColorStop(0.34, 'rgba(255, 248, 224, 0.20)');
    plankPatina.addColorStop(0.50, 'rgba(255, 252, 236, 0.30)');
    plankPatina.addColorStop(0.66, 'rgba(255, 248, 224, 0.20)');
    plankPatina.addColorStop(0.86, 'rgba(232, 168, 92, 0.08)');
    plankPatina.addColorStop(1.0, 'rgba(190, 122, 58, 0.22)');
    ctx.fillStyle = plankPatina;
    ctx.fillRect(0, y0, size, plankH);

    // Subtle vertical cross-plank curvature shading (gives each plank tactile beveled pillow volume!)
    const bevelGrad = ctx.createLinearGradient(0, y0, 0, y0 + plankH);
    bevelGrad.addColorStop(0.0, 'rgba(255, 252, 236, 0.44)');
    bevelGrad.addColorStop(0.14, 'rgba(255, 248, 225, 0.14)');
    bevelGrad.addColorStop(0.62, 'rgba(218, 154, 82, 0.00)');
    bevelGrad.addColorStop(0.88, 'rgba(148, 84, 36, 0.16)');
    bevelGrad.addColorStop(1.0, 'rgba(110, 58, 26, 0.34)');
    ctx.fillStyle = bevelGrad;
    ctx.fillRect(0, y0, size, plankH);

    // Organic wavy honey-oak wood grain streaks (alternating warm caramel & pale sunlit highlights)
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, y0 + 2, size, plankH - 4);
    ctx.clip();

    const grainCount = 6;
    for (let g = 0; g < grainCount; g++) {
      const gy = y0 + 8 + ((g + 0.4) / grainCount) * (plankH - 14);
      const amp = 2.0 + rand() * 3.8;
      const freq = 0.007 + rand() * 0.009;
      const phase = rand() * Math.PI * 2;
      const isHighlight = g % 3 === 1;

      ctx.strokeStyle = isHighlight
        ? 'rgba(255, 246, 214, 0.24)'
        : `rgba(156, 88, 36, ${(0.09 + rand() * 0.09).toFixed(3)})`;
      ctx.lineWidth = isHighlight ? 2.0 : 1.6 + rand() * 1.8;
      ctx.beginPath();
      for (let x = 0; x <= size; x += 32) {
        const wy = gy + Math.sin(x * freq + phase) * amp + Math.cos(x * freq * 2.1 - phase) * (amp * 0.35);
        if (x === 0) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.stroke();
    }

    // Occasional subtle hand-painted honey-oak wood knot with concentric rings
    if (i % 2 === 0 || i % 5 === 1) {
      const kx = 140 + rand() * (size - 280);
      const ky = y0 + plankH * (0.34 + rand() * 0.32);
      const krx = 16 + rand() * 14;
      const kry = 5.5 + rand() * 3.5;
      ctx.strokeStyle = 'rgba(136, 72, 30, 0.22)';
      ctx.lineWidth = 1.6;
      for (let ring = 1; ring <= 2; ring++) {
        ctx.beginPath();
        ctx.ellipse(kx, ky, krx * (ring * 0.65), kry * (ring * 0.65), 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(126, 66, 28, 0.24)';
      ctx.beginPath();
      ctx.ellipse(kx, ky, krx * 0.28, kry * 0.30, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Staggered plank butt-joint with subtle tonal step across the joint
    const splitX = Math.round(((i * 317 + 185) % 620) + 202);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 244, 210, 0.11)' : 'rgba(166, 98, 42, 0.09)';
    ctx.fillRect(splitX, y0 + 2, size - splitX, plankH - 4);

    // Crisp comic ink butt-joint seam + tiny warm bevel catchlight beside it
    ctx.fillStyle = 'rgba(54, 32, 48, 0.42)';
    ctx.fillRect(splitX - 1.5, y0, 3.0, plankH);
    ctx.fillStyle = 'rgba(255, 250, 232, 0.36)';
    ctx.fillRect(splitX + 1.5, y0 + 2, 2.0, plankH - 4);

    // Detailed brass nail heads along outer edges and flanking each staggered butt-joint
    const nailXs = [58, size - 58, splitX - 16, splitX + 16];
    const nailYs = [y0 + plankH * 0.30, y0 + plankH * 0.70];
    for (const nx of nailXs) {
      for (const ny of nailYs) {
        // Dark ink recessed ring
        ctx.fillStyle = 'rgba(52, 30, 44, 0.56)';
        ctx.beginPath();
        ctx.arc(nx, ny, 4.4, 0, Math.PI * 2);
        ctx.fill();
        // Warm antique brass head
        ctx.fillStyle = '#c88c42';
        ctx.beginPath();
        ctx.arc(nx, ny, 3.0, 0, Math.PI * 2);
        ctx.fill();
        // Crisp sunlit brass catchlight dot
        ctx.fillStyle = '#fff5cf';
        ctx.beginPath();
        ctx.arc(nx - 0.9, ny - 0.9, 1.15, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Crisp dark plum-brown comic ink horizontal plank groove + sunlit top lip catchlight
    ctx.fillStyle = 'rgba(50, 28, 44, 0.54)';
    ctx.fillRect(0, y0, size, 3.4);
    ctx.fillStyle = 'rgba(255, 252, 236, 0.62)';
    ctx.fillRect(0, y0 + 3.4, size, 2.2);
  }

  // Painted nautical coastal edge trim stripes (clean cream-white + whisper of aqua guide line + ink pinlines)
  for (const edgeX of [14, size - 34]) {
    ctx.fillStyle = 'rgba(255, 252, 242, 0.72)';
    ctx.fillRect(edgeX, 0, 20, size);
    ctx.fillStyle = 'rgba(52, 30, 46, 0.28)';
    ctx.fillRect(edgeX - 1.5, 0, 1.5, size);
    ctx.fillRect(edgeX + 20, 0, 1.5, size);
  }
  ctx.fillStyle = 'rgba(62, 212, 208, 0.34)';
  ctx.fillRect(39, 0, 4, size);
  ctx.fillRect(size - 43, 0, 4, size);

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  cachedBoardwalkTex = tex;
  return tex;
}
