import * as THREE from "three";

// Semua teks 3D digambar ke canvas → CanvasTexture. Ini menghindari fetch font
// eksternal (troika/drei Text memuat font dari CDN) sehingga museum tetap
// berfungsi offline dan hemat request.

const SERIF = '"Cormorant Garamond", Georgia, "Times New Roman", serif';
const SANS = '"Manrope", "Segoe UI", system-ui, sans-serif';
const MONO = '"IBM Plex Mono", Consolas, monospace';

function familyOf(font?: "serif" | "sans" | "mono"): string {
  if (font === "sans") return SANS;
  if (font === "mono") return MONO;
  return SERIF;
}

export interface TextLine {
  text: string;
  size: number;
  color?: string;
  font?: "serif" | "sans" | "mono";
  weight?: string;
  letterSpacing?: number;
  marginTop?: number;
}

function drawLetterSpaced(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  y: number,
  spacing: number
) {
  if (spacing <= 0) {
    ctx.fillText(text, cx, y);
    return;
  }
  const widths = [...text].map((ch) => ctx.measureText(ch).width + spacing);
  const total = widths.reduce((a, b) => a + b, -spacing);
  let x = cx - total / 2;
  [...text].forEach((ch, i) => {
    const w = ctx.measureText(ch).width;
    ctx.fillText(ch, x + w / 2, y);
    x += widths[i];
  });
}

/** Panel teks multi-baris di atas latar (atau transparan). */
export function makeTextTexture(opts: {
  width: number;
  height: number;
  lines: TextLine[];
  background?: string | null;
  border?: string | null;
  padding?: number;
  align?: "center" | "left";
}): THREE.CanvasTexture {
  const { width, height, lines, background = null, border = null, padding = 24 } = opts;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;

  if (background) {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, width, height);
  }
  if (border) {
    ctx.strokeStyle = border;
    ctx.lineWidth = 3;
    ctx.strokeRect(6, 6, width - 12, height - 12);
  }

  const align = opts.align ?? "center";
  ctx.textAlign = "center";
  ctx.textBaseline = "top";

  const totalH = lines.reduce((h, l) => h + l.size * 1.35 + (l.marginTop ?? 0), 0);
  let y = Math.max(padding, (height - totalH) / 2);

  for (const line of lines) {
    y += line.marginTop ?? 0;
    ctx.font = `${line.weight ?? "600"} ${line.size}px ${familyOf(line.font)}`;
    ctx.fillStyle = line.color ?? "#e8ddc0";
    if (align === "left") {
      ctx.textAlign = "left";
      ctx.fillText(line.text, padding, y);
      ctx.textAlign = "center";
    } else {
      drawLetterSpaced(ctx, line.text, width / 2, y, line.letterSpacing ?? 0);
    }
    y += line.size * 1.35;
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 4;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** Panel teks dengan word-wrap untuk paragraf (mis. milestone / timeline). */
export function makeParagraphTexture(opts: {
  width: number;
  height: number;
  title: string;
  titleColor?: string;
  body: string[];
  bodyColor?: string;
  background?: string;
}): THREE.CanvasTexture {
  const {
    width,
    height,
    title,
    body,
    titleColor = "#a9803e",
    bodyColor = "#d8d0bc",
    background = "rgba(12,10,8,0.92)",
  } = opts;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = background;
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = "rgba(232,221,192,0.22)";
  ctx.lineWidth = 2;
  ctx.strokeRect(5, 5, width - 10, height - 10);

  const pad = 28;
  ctx.textBaseline = "top";
  ctx.textAlign = "left";

  ctx.font = `700 30px ${SERIF}`;
  ctx.fillStyle = titleColor;
  ctx.fillText(title, pad, pad);

  ctx.font = `400 21px ${SANS}`;
  ctx.fillStyle = bodyColor;
  let y = pad + 52;
  const maxWidth = width - pad * 2;
  for (const item of body) {
    const words = item.split(" ");
    let line = "";
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && line) {
        ctx.fillText(line, pad, y);
        y += 28;
        line = word;
      } else {
        line = test;
      }
    }
    if (line) {
      ctx.fillText(line, pad, y);
      y += 36;
    }
    if (y > height - pad) break;
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 4;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** Potret placeholder yang digambar prosedural (tanpa foto eksternal). */
export function makePortraitTexture(name: string, accent: string): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  const gradient = ctx.createLinearGradient(0, 0, size, size);
  gradient.addColorStop(0, "#171310");
  gradient.addColorStop(1, "#0c0a07");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);

  // Lingkar cahaya di belakang siluet
  const glow = ctx.createRadialGradient(size / 2, size / 2.3, 40, size / 2, size / 2.3, 250);
  glow.addColorStop(0, `${accent}44`);
  glow.addColorStop(1, "transparent");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, size, size);

  // Siluet netral (bukan wajah orang sungguhan)
  ctx.fillStyle = "#2e2820";
  ctx.beginPath();
  ctx.arc(size / 2, size / 2.45, 92, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(size / 2 - 160, size + 10);
  ctx.quadraticCurveTo(size / 2, size / 1.75, size / 2 + 160, size + 10);
  ctx.fill();

  // Inisial
  const initials = name
    .replace(/\[.*?\]\s*/g, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
  ctx.font = `700 64px ${SERIF}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = accent;
  ctx.fillText(initials || "•", size / 2, size / 2.45);

  // Label placeholder — menegaskan ini bukan foto orang sungguhan
  ctx.font = `500 22px ${MONO}`;
  ctx.fillStyle = "rgba(230,220,190,0.45)";
  ctx.fillText("PORTRAIT PLACEHOLDER", size / 2, size - 40);

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 4;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** Pola ornamen halus (motif geometris terinspirasi arsitektur Hindu). */
export function makeOrnamentTexture(accent = "#d4af37"): THREE.CanvasTexture {
  const w = 512;
  const h = 128;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, w, h);
  ctx.strokeStyle = accent;
  ctx.globalAlpha = 0.8;
  ctx.lineWidth = 2.5;

  const step = 64;
  for (let x = step / 2; x < w; x += step) {
    // Motif "gunungan" / meru bertingkat sederhana
    ctx.beginPath();
    ctx.moveTo(x - 22, h - 22);
    ctx.lineTo(x - 22, h - 44);
    ctx.lineTo(x - 11, h - 44);
    ctx.lineTo(x - 11, h - 66);
    ctx.lineTo(x, h - 66);
    ctx.lineTo(x, h - 88);
    ctx.lineTo(x + 11, h - 66);
    ctx.lineTo(x + 22, h - 66);
    ctx.lineTo(x + 22, h - 44);
    ctx.lineTo(x + 11, h - 44);
    ctx.lineTo(x + 11, h - 22);
    ctx.closePath();
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, h - 12);
  ctx.lineTo(w, h - 12);
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.anisotropy = 4;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
