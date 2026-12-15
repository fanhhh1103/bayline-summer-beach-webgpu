import * as T from 'three'
// B22 finish-island compass, now inlaid in the skate deck.
export function createStarCatMedallionTexture() {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 1024;
    const ctx = c.getContext('2d');
    const cx = 512;
    const cy = 512;


    const baseGrad = ctx.createRadialGradient(cx, cy, 40, cx, cy, 512);
    baseGrad.addColorStop(0, '#fffdf5');
    baseGrad.addColorStop(0.72, '#faf0dc');
    baseGrad.addColorStop(1, '#efe0c3');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, 1024, 1024);

    // Subtle radial flagstone joints
    ctx.strokeStyle = 'rgba(162, 126, 86, 0.22)';
    ctx.lineWidth = 4;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 190, cy + Math.sin(a) * 190);
      ctx.lineTo(cx + Math.cos(a) * 498, cy + Math.sin(a) * 498);
      ctx.stroke();
    }

    // Outer coral-orange & coastal turquoise nautical compass bands
    ctx.strokeStyle = '#ff6247';
    ctx.lineWidth = 34;
    ctx.beginPath();
    ctx.arc(cx, cy, 452, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#1a1530';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx, cy, 470, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, 434, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#20e0d0';
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.arc(cx, cy, 386, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#1a1530';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy, 398, 0, Math.PI * 2);
    ctx.stroke();

    // Golden compass degree ticks around the inner rim
    ctx.strokeStyle = '#e3a532';
    for (let i = 0; i < 32; i++) {
      const a = (i / 32) * Math.PI * 2;
      const major = i % 4 === 0;
      ctx.lineWidth = major ? 7 : 3.5;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * (major ? 330 : 348), cy + Math.sin(a) * (major ? 330 : 348));
      ctx.lineTo(cx + Math.cos(a) * 372, cy + Math.sin(a) * 372);
      ctx.stroke();
    }

    // Secondary diagonal compass needles (pastel cyan-gold)
    ctx.fillStyle = '#9ef5eb';
    ctx.strokeStyle = '#1a1530';
    ctx.lineWidth = 7;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const r = i % 2 === 0 ? 225 : 72;
      const a = (i / 8) * Math.PI * 2 - Math.PI / 4;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Primary golden 4-point Star-Cat compass rose
    const starGrad = ctx.createRadialGradient(cx, cy - 30, 20, cx, cy, 320);
    starGrad.addColorStop(0, '#fff7a8');
    starGrad.addColorStop(0.55, '#ffdf3b');
    starGrad.addColorStop(1, '#f4a828');
    ctx.fillStyle = starGrad;
    ctx.strokeStyle = '#1a1530';
    ctx.lineWidth = 11;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const r = i % 2 === 0 ? 318 : 108;
      const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Central Star-Cat medallion crest (minimalist cute cat silhouette in plum & pink-gold!)
    ctx.fillStyle = '#fffbf0';
    ctx.strokeStyle = '#1a1530';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(cx, cy, 78, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#8858ff';
    ctx.beginPath();
    ctx.arc(cx, cy + 8, 42, 0, Math.PI * 2);
    ctx.fill();
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + dir * 12, cy - 22);
      ctx.lineTo(cx + dir * 40, cy - 52);
      ctx.lineTo(cx + dir * 42, cy - 10);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#ffdf3b';
    ctx.beginPath();
    ctx.arc(cx, cy + 10, 12, 0, Math.PI * 2);
    ctx.fill();

    const tex = new T.CanvasTexture(c);
    tex.colorSpace = T.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
}
