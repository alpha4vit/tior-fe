import sharp from "sharp";

/**
 * TS port of scripts/migrate_images.py — Dark Monolith product cutout.
 * Removes border-connected near-white studio background via flood fill and
 * composites the product onto the signature radial gradient
 * (#222226 center → #111113 edge, exponent 1.4) on an 800×800 canvas.
 */

const SIZE = 800;
const CENTER: [number, number, number] = [34, 34, 38]; // #222226
const EDGE: [number, number, number] = [17, 17, 19]; // #111113
const GRADIENT_EXPONENT = 1.4;
const PRODUCT_RATIO = 0.78;
const WHITE_MIN_CHANNEL = 242;

function gradientPixel(t: number): [number, number, number] {
  const k = Math.pow(t, GRADIENT_EXPONENT);
  return [
    Math.round(CENTER[0] + (EDGE[0] - CENTER[0]) * k),
    Math.round(CENTER[1] + (EDGE[1] - CENTER[1]) * k),
    Math.round(CENTER[2] + (EDGE[2] - CENTER[2]) * k),
  ];
}

/**
 * Returns a WEBP buffer: product cut out from a white studio background and
 * placed on the dark gradient. Falls back to a contained paste on the
 * gradient when no confident white background is detected.
 */
export async function darkenImageBuffer(input: Buffer): Promise<Buffer> {
  const { data, info } = await sharp(input)
    .rotate()
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const w = info.width;
  const h = info.height;
  const ch = info.channels;

  const isWhite = new Uint8Array(w * h);
  let whiteCount = 0;
  for (let i = 0; i < w * h; i++) {
    const o = i * ch;
    const m = Math.min(data[o], data[o + 1], data[o + 2]);
    if (m >= WHITE_MIN_CHANNEL) {
      isWhite[i] = 1;
      whiteCount++;
    }
  }

  // Border-connected flood fill (4-connectivity)
  const bg = new Uint8Array(w * h);
  const stack: number[] = [];
  const pushIfWhite = (x: number, y: number) => {
    const idx = y * w + x;
    if (isWhite[idx] && !bg[idx]) {
      bg[idx] = 1;
      stack.push(idx);
    }
  };
  for (let x = 0; x < w; x++) {
    pushIfWhite(x, 0);
    pushIfWhite(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    pushIfWhite(0, y);
    pushIfWhite(w - 1, y);
  }
  while (stack.length) {
    const idx = stack.pop()!;
    const x = idx % w;
    const y = (idx / w) | 0;
    if (x > 0) pushIfWhite(x - 1, y);
    if (x < w - 1) pushIfWhite(x + 1, y);
    if (y > 0) pushIfWhite(x, y - 1);
    if (y < h - 1) pushIfWhite(x, y + 1);
  }

  // Gate: confident studio background?
  const corner = (x: number, y: number) => isWhite[y * w + x] === 1;
  const cornersWhite =
    corner(2, 2) && corner(w - 3, 2) && corner(2, h - 3) && corner(w - 3, h - 3);
  let borderTotal = 0;
  let borderWhite = 0;
  for (let x = 0; x < w; x++) {
    borderTotal += 2;
    borderWhite += bg[x] + bg[(h - 1) * w + x];
  }
  for (let y = 1; y < h - 1; y++) {
    borderTotal += 2;
    borderWhite += bg[y * w] + bg[y * w + w - 1];
  }
  const whiteFrac = whiteCount / (w * h);
  const confident =
    cornersWhite &&
    borderWhite / borderTotal >= 0.6 &&
    whiteFrac >= 0.1;

  // Alpha: confident → cut out bg; otherwise keep whole image.
  const alpha = new Float32Array(w * h);
  if (confident) {
    for (let i = 0; i < w * h; i++) alpha[i] = bg[i] ? 0 : 1;
    // 1px feather on alpha edges
    const feathered = new Float32Array(w * h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let sum = 0;
        let n = 0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const xx = x + dx;
            const yy = y + dy;
            if (xx >= 0 && xx < w && yy >= 0 && yy < h) {
              sum += alpha[yy * w + xx];
              n++;
            }
          }
        }
        feathered[y * w + x] = sum / n;
      }
    }
    alpha.set(feathered);
  } else {
    alpha.fill(1);
  }

  // Product placement: fit inside PRODUCT_RATIO of the canvas, centered.
  const scale = Math.min(
    (SIZE * PRODUCT_RATIO) / w,
    (SIZE * PRODUCT_RATIO) / h
  );
  const pw = Math.max(1, Math.round(w * scale));
  const ph = Math.max(1, Math.round(h * scale));
  const px = Math.round((SIZE - pw) / 2);
  const py = Math.round((SIZE - ph) / 2);

  // Resize source once to placed size.
  const placed = await sharp(input)
    .rotate()
    .resize(pw, ph, { fit: "fill" })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const pch = placed.info.channels;

  // Composite onto gradient canvas.
  const out = Buffer.alloc(SIZE * SIZE * 3);
  const maxDist = Math.hypot(SIZE / 2, SIZE / 2);
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const gi = (y * SIZE + x) * 3;
      const t = Math.hypot(x - SIZE / 2, y - SIZE / 2) / maxDist;
      const [gr, gg, gb] = gradientPixel(t);

      const sx = x - px;
      const sy = y - py;
      if (sx >= 0 && sx < pw && sy >= 0 && sy < ph) {
        // alpha sampled from the ORIGINAL-resolution mask, mapped to placed px
        const mx = Math.min(w - 1, Math.floor((sx / pw) * w));
        const my = Math.min(h - 1, Math.floor((sy / ph) * h));
        const a = alpha[my * w + mx];
        if (a > 0) {
          const po = (sy * pw + sx) * pch;
          const ia = 1 - a;
          out[gi] = Math.round(placed.data[po] * a + gr * ia);
          out[gi + 1] = Math.round(placed.data[po + 1] * a + gg * ia);
          out[gi + 2] = Math.round(placed.data[po + 2] * a + gb * ia);
          continue;
        }
      }
      out[gi] = gr;
      out[gi + 1] = gg;
      out[gi + 2] = gb;
    }
  }

  return sharp(out, { raw: { width: SIZE, height: SIZE, channels: 3 } })
    .webp({ quality: 85 })
    .toBuffer();
}

/**
 * True when the image already sits on the Dark Monolith gradient
 * (corners ≈ #111113) — used to avoid double-processing uploads.
 */
export async function isDarkMonolithImage(input: Buffer): Promise<boolean> {
  try {
    const { data, info } = await sharp(input)
      .resize(64, 64, { fit: "fill" })
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const ch = info.channels;
    // 4 corner pixels of the 64×64 thumb
    const idx = [0, (64 - 1) * ch, (63 * 64) * ch, (64 * 64 - 1) * ch];
    let sum = 0;
    for (const i of idx) sum += data[i] + data[i + 1] + data[i + 2];
    return sum / (4 * 3) < 80;
  } catch {
    return false;
  }
}
