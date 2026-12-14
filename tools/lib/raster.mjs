// A small software renderer for the car previews: RGB images, a z-buffered triangle rasteriser with colors blended
// across each triangle, lines, filled rectangles and a 5x7 bitmap font. Colors are [r, g, b] in 0-255.

export function makeImage(w, h, col = [255, 255, 255]) {
  const img = { w, h, data: new Uint8ClampedArray(w * h * 3) };
  fillRect(img, 0, 0, w, h, col);
  return img;
}

export function fillRect(img, x, y, w, h, col, alpha = 1) {
  const x0 = Math.max(0, Math.round(x)), y0 = Math.max(0, Math.round(y)), x1 = Math.min(img.w, Math.round(x + w)), y1 = Math.min(img.h, Math.round(y + h));
  for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) put(img, i, j, col, alpha);
}

// A vertical gradient from col0 at the top to col1 at the bottom
export function gradient(img, x, y, w, h, col0, col1) {
  for (let j = 0; j < h; j++) { const t = h > 1 ? j / (h - 1) : 0; fillRect(img, x, y + j, w, 1, col0.map((c, k) => c + (col1[k] - c) * t)); }
}

function put(img, x, y, col, a = 1) {
  if (x < 0 || y < 0 || x >= img.w || y >= img.h) return;
  const o = (y * img.w + x) * 3, d = img.data;
  if (a >= 1) { d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; return; }
  d[o] += (col[0] - d[o]) * a; d[o + 1] += (col[1] - d[o + 1]) * a; d[o + 2] += (col[2] - d[o + 2]) * a;
}

// A line, w pixels thick, blended at alpha
export function line(img, x0, y0, x1, y1, col, alpha = 1, w = 1) {
  const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) + 1, h = (w - 1) / 2;
  if (n > 20000) return;
  for (let k = 0; k <= n; k++) {
    const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n;
    if (w <= 1) put(img, Math.round(x), Math.round(y), col, alpha);
    else for (let j = Math.round(y - h); j <= Math.round(y + h); j++) for (let i = Math.round(x - h); i <= Math.round(x + h); i++) put(img, i, j, col, alpha);
  }
}

export function blit(dst, src, dx, dy) {
  for (let y = 0; y < src.h; y++) {
    const ty = y + dy;
    if (ty < 0 || ty >= dst.h) continue;
    for (let x = 0; x < src.w; x++) {
      const tx = x + dx;
      if (tx < 0 || tx >= dst.w) continue;
      const s = (y * src.w + x) * 3, d = (ty * dst.w + tx) * 3;
      dst.data[d] = src.data[s]; dst.data[d + 1] = src.data[s + 1]; dst.data[d + 2] = src.data[s + 2];
    }
  }
}

// Averages k x k blocks (the previews are drawn at twice their size for smooth edges)
export function downsample(src, k) {
  const w = Math.floor(src.w / k), h = Math.floor(src.h / k), out = { w, h, data: new Uint8ClampedArray(w * h * 3) }, n = k * k;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let r = 0, g = 0, b = 0;
    for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) { const o = ((y * k + j) * src.w + x * k + i) * 3; r += src.data[o]; g += src.data[o + 1]; b += src.data[o + 2]; }
    const o = (y * w + x) * 3;
    out.data[o] = r / n; out.data[o + 1] = g / n; out.data[o + 2] = b / n;
  }
  return out;
}

// A z-buffered image. Each triangle vertex: screen x, y, a depth key (larger is nearer) and a color.
export class Raster {
  constructor(w, h, bg = [255, 255, 255]) {
    this.img = makeImage(w, h, bg); this.w = w; this.h = h;
    this.z = new Float32Array(w * h).fill(-Infinity);
  }
  // noDepth: paint without testing or writing depth (the ground's grid and shadow, under everything)
  tri(x0, y0, k0, c0, x1, y1, k1, c1, x2, y2, k2, c2, noDepth = false) {
    const area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
    if (!(Math.abs(area) > 1e-9)) return;
    const minX = Math.max(0, Math.floor(Math.min(x0, x1, x2))), maxX = Math.min(this.w - 1, Math.ceil(Math.max(x0, x1, x2)));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1, y2))), maxY = Math.min(this.h - 1, Math.ceil(Math.max(y0, y1, y2)));
    if (minX > maxX || minY > maxY) return;
    const ia = 1 / area, Z = this.z, D = this.img.data, W = this.w;
    // barycentric weights as linear functions of the pixel center: w = A x + B y + C
    const A0 = (y1 - y2) * ia, B0 = (x2 - x1) * ia, C0 = (x1 * y2 - x2 * y1) * ia;
    const A1 = (y2 - y0) * ia, B1 = (x0 - x2) * ia, C1 = (x2 * y0 - x0 * y2) * ia;
    const e = -1e-7;
    for (let y = minY; y <= maxY; y++) {
      const py = y + 0.5;
      let w0 = A0 * (minX + 0.5) + B0 * py + C0, w1 = A1 * (minX + 0.5) + B1 * py + C1;
      for (let x = minX; x <= maxX; x++, w0 += A0, w1 += A1) {
        const w2 = 1 - w0 - w1;
        if (w0 < e || w1 < e || w2 < e) continue;
        const i = y * W + x;
        if (!noDepth) { const k = w0 * k0 + w1 * k1 + w2 * k2; if (k <= Z[i]) continue; Z[i] = k; }
        const o = i * 3;
        D[o] = w0 * c0[0] + w1 * c1[0] + w2 * c2[0]; D[o + 1] = w0 * c0[1] + w1 * c1[1] + w2 * c2[1]; D[o + 2] = w0 * c0[2] + w1 * c1[2] + w2 * c2[2];
      }
    }
  }
}

// The font: 5 x 7 cells, a row a number (bit 4 the left column). Lower case is drawn as upper case.
const F = {
  '0': [14, 17, 19, 21, 25, 17, 14], '1': [4, 12, 4, 4, 4, 4, 14], '2': [14, 17, 1, 2, 4, 8, 31], '3': [31, 2, 4, 2, 1, 17, 14],
  '4': [2, 6, 10, 18, 31, 2, 2], '5': [31, 16, 30, 1, 1, 17, 14], '6': [6, 8, 16, 30, 17, 17, 14], '7': [31, 1, 2, 4, 8, 8, 8],
  '8': [14, 17, 17, 14, 17, 17, 14], '9': [14, 17, 17, 15, 1, 2, 12],
  A: [14, 17, 17, 17, 31, 17, 17], B: [30, 17, 17, 30, 17, 17, 30], C: [14, 17, 16, 16, 16, 17, 14], D: [28, 18, 17, 17, 17, 18, 28],
  E: [31, 16, 16, 30, 16, 16, 31], F: [31, 16, 16, 30, 16, 16, 16], G: [14, 17, 16, 23, 17, 17, 15], H: [17, 17, 17, 31, 17, 17, 17],
  I: [14, 4, 4, 4, 4, 4, 14], J: [7, 2, 2, 2, 2, 18, 12], K: [17, 18, 20, 24, 20, 18, 17], L: [16, 16, 16, 16, 16, 16, 31],
  M: [17, 27, 21, 21, 17, 17, 17], N: [17, 17, 25, 21, 19, 17, 17], O: [14, 17, 17, 17, 17, 17, 14], P: [30, 17, 17, 30, 16, 16, 16],
  Q: [14, 17, 17, 17, 21, 18, 13], R: [30, 17, 17, 30, 20, 18, 17], S: [15, 16, 16, 14, 1, 1, 30], T: [31, 4, 4, 4, 4, 4, 4],
  U: [17, 17, 17, 17, 17, 17, 14], V: [17, 17, 17, 17, 17, 10, 4], W: [17, 17, 17, 21, 21, 21, 10], X: [17, 17, 10, 4, 10, 17, 17],
  Y: [17, 17, 17, 10, 4, 4, 4], Z: [31, 1, 2, 4, 8, 16, 31],
  ' ': [0, 0, 0, 0, 0, 0, 0], '.': [0, 0, 0, 0, 0, 12, 12], ',': [0, 0, 0, 0, 12, 4, 8], ':': [0, 12, 12, 0, 12, 12, 0],
  ';': [0, 12, 12, 0, 12, 4, 8], '-': [0, 0, 0, 31, 0, 0, 0], '+': [0, 4, 4, 31, 4, 4, 0], '/': [0, 1, 2, 4, 8, 16, 0],
  '(': [2, 4, 8, 8, 8, 4, 2], ')': [8, 4, 2, 2, 2, 4, 8], '%': [24, 25, 2, 4, 8, 19, 3], '=': [0, 0, 31, 0, 31, 0, 0],
  '#': [10, 10, 31, 10, 31, 10, 10], "'": [12, 4, 8, 0, 0, 0, 0], '"': [10, 10, 10, 0, 0, 0, 0], '!': [4, 4, 4, 4, 0, 0, 4],
  '?': [14, 17, 1, 2, 4, 0, 4], '_': [0, 0, 0, 0, 0, 0, 31], '<': [2, 4, 8, 16, 8, 4, 2], '>': [8, 4, 2, 1, 2, 4, 8],
  '[': [14, 8, 8, 8, 8, 8, 14], ']': [14, 2, 2, 2, 2, 2, 14], '*': [0, 4, 21, 14, 21, 4, 0], '&': [12, 18, 20, 8, 21, 18, 13],
  '|': [4, 4, 4, 4, 4, 4, 4], '~': [0, 0, 8, 21, 2, 0, 0], '^': [4, 10, 17, 0, 0, 0, 0]
};
export const textWidth = (s, scale = 2) => s.length * 6 * scale - scale;
// Draws s with its top-left at x, y; returns the x after it. bg: a box behind it.
export function text(img, x, y, s, col = [20, 20, 20], scale = 2, bg = null) {
  s = String(s);
  if (bg) fillRect(img, x - scale, y - scale, textWidth(s, scale) + 2 * scale, 9 * scale, bg, bg[3] ?? 1);
  for (const ch of s) {
    const g = F[ch] || F[ch.toUpperCase()] || F['?'];
    for (let r = 0; r < 7; r++) for (let c = 0; c < 5; c++) if (g[r] >> (4 - c) & 1) fillRect(img, x + c * scale, y + r * scale, scale, scale, col);
    x += 6 * scale;
  }
  return x;
}
