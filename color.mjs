// The color engine of the Theme editor: hex in and out, OKLab and OKLCH for perceptual work (distances, tones and
// mixing), WCAG contrast for readability. Pure functions over strings like "#3e6b23" and "#000000b3".

/** @typedef {{ r: number, g: number, b: number, a: number }} Rgb   sRGB channels from 0 to 1 */
/** @typedef {{ l: number, a: number, b: number }} Lab               OKLab */
/** @typedef {{ l: number, c: number, h: number }} Lch               OKLCH, h in degrees */

const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));

/** @param {string} hex @returns {Rgb | null} */
export function parseHex(hex) {
  const match = /^#([0-9a-f]{6})([0-9a-f]{2})?$/i.exec(String(hex).trim());
  if (!match) return null;
  const channel = index => parseInt(match[1].slice(index, index + 2), 16) / 255;
  return { r: channel(0), g: channel(2), b: channel(4), a: match[2] ? parseInt(match[2], 16) / 255 : 1 };
}

/** @param {Rgb} rgb @returns {string} */
export function toHex({ r, g, b, a = 1 }) {
  const byte = value => Math.round(clamp(value) * 255).toString(16).padStart(2, '0');
  return `#${byte(r)}${byte(g)}${byte(b)}${a < 1 ? byte(a) : ''}`;
}

const toLinear = value => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
const fromLinear = value => value <= 0.0031308 ? value * 12.92 : 1.055 * value ** (1 / 2.4) - 0.055;

/** @param {Rgb} rgb @returns {Lab} */
export function rgbToOklab({ r, g, b }) {
  const [lr, lg, lb] = [r, g, b].map(toLinear);
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  return {
    l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    a: 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    b: 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  };
}

/** @param {Lab} lab @returns {{ r: number, g: number, b: number }} linear-free sRGB, possibly out of gamut */
function oklabToRgbRaw({ l, a, b }) {
  const l1 = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m1 = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s1 = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return {
    r: fromLinear(4.0767416621 * l1 - 3.3077115913 * m1 + 0.2309699292 * s1),
    g: fromLinear(-1.2684380046 * l1 + 2.6097574011 * m1 - 0.3413193965 * s1),
    b: fromLinear(-0.0041960863 * l1 - 0.7034186147 * m1 + 1.707614701 * s1)
  };
}
const inGamut = ({ r, g, b }) => [r, g, b].every(value => value >= -0.0005 && value <= 1.0005);

/** @param {Lab} lab @returns {Lch} */
export const labToLch = ({ l, a, b }) => ({ l, c: Math.hypot(a, b), h: ((Math.atan2(b, a) * 180 / Math.PI) + 360) % 360 });
/** @param {Lch} lch @returns {Lab} */
export const lchToLab = ({ l, c, h }) => ({ l, a: c * Math.cos(h * Math.PI / 180), b: c * Math.sin(h * Math.PI / 180) });

/** @param {string} hex @returns {Lch | null} */
export function hexToOklch(hex) {
  const rgb = parseHex(hex);
  return rgb ? labToLch(rgbToOklab(rgb)) : null;
}
/** @param {string} hex @returns {Lab | null} */
export function hexToOklab(hex) {
  const rgb = parseHex(hex);
  return rgb ? rgbToOklab(rgb) : null;
}

// OKLCH to hex. Colors outside sRGB keep their lightness and hue and lose chroma until they fit.
/** @param {Lch} lch @param {number} [alpha] @returns {string} */
export function oklchToHex({ l, c, h }, alpha = 1) {
  const lightness = clamp(l);
  let chroma = Math.max(0, c);
  let rgb = oklabToRgbRaw(lchToLab({ l: lightness, c: chroma, h }));
  if (!inGamut(rgb)) {
    let low = 0;
    let high = chroma;
    for (let step = 0; step < 24; step++) {
      chroma = (low + high) / 2;
      if (inGamut(oklabToRgbRaw(lchToLab({ l: lightness, c: chroma, h })))) low = chroma; else high = chroma;
    }
    rgb = oklabToRgbRaw(lchToLab({ l: lightness, c: low, h }));
  }
  return toHex({ ...rgb, a: alpha });
}

// WCAG 2 relative luminance and contrast. A translucent color is first laid over the background it sits on.
/** @param {string} hex */
export function luminance(hex) {
  const rgb = parseHex(hex);
  if (!rgb) return 0;
  const [r, g, b] = [rgb.r, rgb.g, rgb.b].map(toLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
/** @param {string} top @param {string} bottom */
export function composite(top, bottom) {
  const a = parseHex(top);
  const b = parseHex(bottom);
  if (!a || !b) return top;
  return toHex({ r: a.r * a.a + b.r * (1 - a.a), g: a.g * a.a + b.g * (1 - a.a), b: a.b * a.a + b.b * (1 - a.a) });
}
/** @param {string} foreground @param {string} background */
export function contrast(foreground, background) {
  const base = parseHex(background)?.a === 1 ? background : composite(background, '#ffffff');
  const front = composite(foreground, base);
  const [high, low] = [luminance(front), luminance(base)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
}

// The perceptual distance in OKLab, scaled so 1 is about one just noticeable difference.
/** @param {string} a @param {string} b */
export function deltaE(a, b) {
  const x = hexToOklab(a);
  const y = hexToOklab(b);
  if (!x || !y) return Infinity;
  return Math.hypot(x.l - y.l, x.a - y.a, x.b - y.b) * 100;
}
/** @param {number} a @param {number} b degrees */
export const hueDistance = (a, b) => {
  const difference = Math.abs(a - b) % 360;
  return difference > 180 ? 360 - difference : difference;
};

/** Mixes in OKLab. @param {string} a @param {string} b @param {number} amount 0 keeps a, 1 gives b */
export function mix(a, b, amount) {
  const x = hexToOklab(a);
  const y = hexToOklab(b);
  if (!x || !y) return a;
  const lab = { l: x.l + (y.l - x.l) * amount, a: x.a + (y.a - x.a) * amount, b: x.b + (y.b - x.b) * amount };
  return oklchToHex(labToLch(lab));
}

// Moves the lightness of a color, darker or lighter, until it reaches the contrast against a background.
/** @param {Lch} lch @param {string} background @param {number} target @param {'darker' | 'lighter'} direction */
export function reachContrast(lch, background, target, direction) {
  let lightness = lch.l;
  for (let step = 0; step < 120; step++) {
    const hex = oklchToHex({ ...lch, l: lightness });
    if (contrast(hex, background) >= target) return hex;
    lightness += direction === 'darker' ? -0.01 : 0.01;
    if (lightness <= 0 || lightness >= 1) break;
  }
  return oklchToHex({ ...lch, l: clamp(lightness) });
}

/** The text color, among the candidates, that reads best on a background. @param {string} background @param {string[]} candidates */
export function bestOn(background, candidates) {
  return candidates.reduce((best, candidate) => contrast(candidate, background) > contrast(best, background) ? candidate : best);
}
