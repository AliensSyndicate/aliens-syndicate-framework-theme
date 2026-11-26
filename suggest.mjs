// Suggestions: reads the colors of the theme being edited and ranks the catalog by how close each palette stays to
// them, role by role, in OKLab and OKLCH rather than by hex. It is deterministic, local and needs no model or network:
// the same theme always gives the same order. The weights are data, so they can be tuned and tested.
import { contrast, deltaE, hexToOklch, hueDistance, oklchToHex } from './color.mjs';
import { contrastReport, generateTheme, paletteTheme, palettes, seedFromColors } from './palettes.mjs';

/** @typedef {import('./palettes.mjs').Palette} Palette */
/** @typedef {import('./palettes.mjs').ThemeValues} ThemeValues */
/** @typedef {{ brand: number, accent: number, neutral: number, chart: number, depth: number }} Weights */
/** @typedef {{ key: string, values: Record<string, string | number> }} Reason */

/** @type {Readonly<Weights>} */
export const defaultWeights = Object.freeze({ brand: 0.42, accent: 0.14, neutral: 0.22, chart: 0.1, depth: 0.12 });

const roles = {
  brand: '--color-brand-primary', accent: '--color-brand-accent', surface: '--color-background-surface',
  canvas: '--color-background-canvas', text: '--color-text-primary', border: '--color-border-primary'
};

/**
 * The traits of a theme: its brand, accent and neutral colors, how dark its dark canvas is and its chart hues.
 * @param {{ light: ThemeValues, dark: ThemeValues }} theme resolved values
 */
export function analyzeTheme(theme) {
  const describe = values => {
    const brand = hexToOklch(values[roles.brand] ?? '#000000');
    const neutrals = [roles.surface, roles.text, roles.border].map(name => hexToOklch(values[name] ?? '#808080'));
    return {
      brand, accent: hexToOklch(values[roles.accent] ?? '#808080'),
      neutralChroma: neutrals.reduce((sum, entry) => sum + entry.c, 0) / neutrals.length,
      neutralHue: neutrals.find(entry => entry.c > 0.004)?.h ?? null,
      canvas: hexToOklch(values[roles.canvas] ?? '#ffffff').l,
      chart: Array.from({ length: 8 }, (_, index) => hexToOklch(values[`--color-chart-${index + 1}`] ?? '#808080')).filter(entry => entry.c > 0.03).map(entry => entry.h)
    };
  };
  return { light: describe(theme.light), dark: describe(theme.dark) };
}

const roleDistance = (current, candidate, role) => deltaE(current[role], candidate[role]);
const chartDistance = (current, candidate) => {
  const hues = analyzeTheme({ light: candidate, dark: candidate }).light.chart;
  if (!current.length || !hues.length) return 0;
  return current.reduce((sum, hue) => sum + Math.min(...hues.map(other => hueDistance(hue, other))), 0) / current.length / 180;
};

/**
 * How far a palette is from the theme, from 0 (the same) upward, with the reasons a person can read.
 * @param {{ light: ThemeValues, dark: ThemeValues }} theme @param {{ light: ThemeValues, dark: ThemeValues }} candidate @param {Weights} [weights]
 */
export function scoreCandidate(theme, candidate, weights = defaultWeights) {
  const traits = analyzeTheme(theme);
  const parts = { brand: 0, accent: 0, neutral: 0, chart: 0, depth: 0 };
  for (const scheme of /** @type {const} */ (['light', 'dark'])) {
    const now = theme[scheme];
    const next = candidate[scheme];
    // The brand counts its hue more than its lightness: a darker shade of the same blue is still that blue.
    const a = hexToOklch(now[roles.brand]);
    const b = hexToOklch(next[roles.brand]);
    const hueWeight = Math.min(1, Math.min(a.c, b.c) / 0.06);
    parts.brand += (hueWeight * hueDistance(a.h, b.h) / 180) * 0.7 + Math.min(1, roleDistance(now, next, roles.brand) / 40) * 0.3;
    parts.accent += Math.min(1, roleDistance(now, next, roles.accent) / 40);
    parts.neutral += Math.min(1, (roleDistance(now, next, roles.surface) + roleDistance(now, next, roles.text)) / 30);
    parts.chart += chartDistance(traits[scheme].chart, next);
    parts.depth += Math.min(1, Math.abs(traits[scheme].canvas - hexToOklch(next[roles.canvas]).l) * 4);
  }
  for (const key of Object.keys(parts)) parts[key] /= 2;
  const score = Object.entries(parts).reduce((sum, [key, value]) => sum + value * weights[key], 0);

  const reasons = [];
  const brandNow = traits.light.brand;
  const brandNext = hexToOklch(candidate.light[roles.brand]);
  const hueGap = Math.round(hueDistance(brandNow.h, brandNext.h));
  if (brandNow.c < 0.04) reasons.push({ key: 'neutralBrand', values: {} });
  else if (hueGap <= 20) reasons.push({ key: 'brandHue', values: { degrees: hueGap } });
  else reasons.push({ key: 'brandShift', values: { degrees: hueGap } });
  if (parts.neutral < 0.25) reasons.push({ key: 'neutralClose', values: {} });
  if (parts.depth < 0.15) reasons.push({ key: 'darkDepth', values: {} });
  const report = [...contrastReport(candidate.light), ...contrastReport(candidate.dark)];
  const failing = report.filter(entry => !entry.passes).length;
  reasons.push(failing ? { key: 'contrastWarn', values: { count: failing } } : { key: 'contrastAA', values: {} });
  return { score: Math.round(score * 1000) / 1000, parts, reasons, readable: failing === 0 };
}

/**
 * The catalog ranked for a theme, closest first. Palettes that would break readability are left out.
 * @param {{ light: ThemeValues, dark: ThemeValues }} theme
 * @param {{ weights?: Weights, catalog?: readonly Palette[] }} [options]
 */
export function rankPalettes(theme, { weights = defaultWeights, catalog = palettes } = {}) {
  return catalog.map(palette => ({ palette, values: paletteTheme(palette), ...scoreCandidate(theme, paletteTheme(palette), weights) }))
    .filter(entry => entry.readable)
    .sort((a, b) => a.score - b.score || a.palette.id.localeCompare(b.palette.id));
}

/**
 * A palette built from the person's own brand and accent, so a suggestion can keep their identity exactly.
 * @param {{ light: ThemeValues, dark: ThemeValues }} theme
 */
export function harmonize(theme) {
  return generateTheme(seedFromColors(theme.light[roles.brand].slice(0, 7), theme.light[roles.accent]?.slice(0, 7)));
}

/** A whole theme from one or two colors picked by hand. @param {string} first @param {string} [second] */
export function themeFromColors(first, second) {
  return generateTheme(seedFromColors(first, second));
}

/** The tone steps of one color, light to dark, for a picker. @param {string} hex @param {number} [steps] */
export function toneScale(hex, steps = 11) {
  const base = hexToOklch(hex);
  if (!base) return [];
  return Array.from({ length: steps }, (_, index) => {
    const l = 0.97 - (index * 0.85) / (steps - 1);
    const c = base.c * (1 - Math.abs(l - 0.6) * 0.9);
    return { l, hex: oklchToHex({ l, c: Math.max(0, c), h: base.h }) };
  });
}

export { contrast };
