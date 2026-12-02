export type RGB = { r: number; g: number; b: number };

const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n));
const r2 = (n: number, p = 2) => Number(n.toFixed(p));

export function parseHex(hex: string): RGB {
  let h = hex.trim().replace(/^#/, "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  if (!/^[0-9a-fA-F]{6}$/.test(h)) throw new Error("Invalid HEX color");
  return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) };
}

export const toHex = ({ r, g, b }: RGB) =>
  "#" + [r, g, b].map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");

export function rgbToHsl({ r, g, b }: RGB) {
  const [R, G, B] = [r / 255, g / 255, b / 255];
  const max = Math.max(R, G, B), min = Math.min(R, G, B);
  const l = (max + min) / 2;
  const d = max - min;
  let h = 0, s = 0;
  if (d) {
    s = d / (1 - Math.abs(2 * l - 1));
    if (max === R) h = ((G - B) / d) % 6;
    else if (max === G) h = (B - R) / d + 2;
    else h = (R - G) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return { h: r2(h, 1), s: r2(s * 100, 1), l: r2(l * 100, 1) };
}

export function hslToRgb(h: number, s: number, l: number): RGB {
  const S = s / 100, L = l / 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = S * Math.min(L, 1 - L);
  const f = (n: number) => L - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return { r: Math.round(f(0) * 255), g: Math.round(f(8) * 255), b: Math.round(f(4) * 255) };
}

const toLin = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const fromLin = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

export function rgbToOklch({ r, g, b }: RGB) {
  const [lr, lg, lb] = [r, g, b].map((v) => toLin(v / 255));
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const C = Math.hypot(A, B);
  let H = (Math.atan2(B, A) * 180) / Math.PI;
  if (H < 0) H += 360;
  return { l: r2(L * 100, 2), c: r2(C, 4), h: C < 1e-4 ? 0 : r2(H, 2) };
}

export function oklchToRgb(L: number, C: number, H: number): RGB {
  const a = C * Math.cos((H * Math.PI) / 180);
  const b = C * Math.sin((H * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const lin = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  const [r, g, bl] = lin.map((v) => Math.round(clamp(fromLin(clamp(v))) * 255));
  return { r, g, b: bl };
}

export function parseColor(input: string): RGB {
  const s = input.trim();
  if (/^#?[0-9a-f]{3}$|^#?[0-9a-f]{6}$/i.test(s)) return parseHex(s);
  const nums = (s.match(/-?\d*\.?\d+/g) ?? []).map(Number);
  if (/^rgba?\(/i.test(s) && nums.length >= 3) return { r: nums[0], g: nums[1], b: nums[2] };
  if (/^hsla?\(/i.test(s) && nums.length >= 3) return hslToRgb(nums[0], nums[1], nums[2]);
  if (/^oklch\(/i.test(s) && nums.length >= 3) {
    const L = s.includes("%") ? nums[0] / 100 : nums[0];
    return oklchToRgb(L, nums[1], nums[2]);
  }
  throw new Error("Unrecognized color. Use HEX, rgb(), hsl() or oklch().");
}

export function colorFormats(input: string) {
  const rgb = parseColor(input);
  const hsl = rgbToHsl(rgb);
  const ok = rgbToOklch(rgb);
  return {
    rgb,
    hex: toHex(rgb),
    rgbStr: `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`,
    hslStr: `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`,
    oklchStr: `oklch(${ok.l}% ${ok.c} ${ok.h})`,
  };
}
