// The palette catalog and the generator behind it. A palette is a seed (hues and chromas for the brand, the accent and
// the neutrals, plus a mood), and generateTheme turns a seed into all 76 colors of light and dark, choosing lightness
// by contrast: buttons, text and links reach WCAG AA against what they sit on. The seeds are data of this package,
// versioned with it; nothing is fetched. The state colors are the framework's functional defaults, the same in every
// palette, and applying a palette keeps the person's own state colors unless they ask otherwise.
import { bestOn, contrast, hexToOklch, mix, oklchToHex, reachContrast } from './color.mjs';
import { themeTokens } from './contract.mjs';

export const catalogVersion = 1;

/** @typedef {'neutral' | 'blue' | 'green' | 'purple' | 'warm' | 'pastel' | 'dark' | 'vibrant'} PaletteCategory */
/** @typedef {'default' | 'pastel' | 'dark' | 'vibrant' | 'minimal'} PaletteMood */
/** @typedef {{ h: number, c: number }} Hue */
/** @typedef {{ brand: Hue & { l?: number }, accent: Hue, neutral: Hue, mood: PaletteMood, chart?: number[] }} PaletteSeed */
/** @typedef {{ id: string, name: string, category: PaletteCategory, tags: string[], seed: PaletteSeed }} Palette */
/** @typedef {Record<string, string>} ThemeValues   '--color-…' → '#rrggbb' */

export const categories = /** @type {const} */ (['neutral', 'blue', 'green', 'purple', 'warm', 'pastel', 'dark', 'vibrant']);

// Functional colors: success, warning, danger and info, readable in both themes.
export const functionalDefaults = Object.freeze({
  light: {
    success: '#15803d', successBackground: '#dcfce7', successText: '#166534', successBorder: '#86efac',
    warning: '#b45309', warningBackground: '#fef3c7', warningText: '#92400e', warningBorder: '#fcd34d',
    danger: '#b91c1c', dangerBackground: '#fee2e2', dangerText: '#991b1b', dangerBorder: '#fca5a5',
    info: '#1d4ed8', infoBackground: '#dbeafe', infoText: '#1e40af', infoBorder: '#93c5fd'
  },
  dark: {
    success: '#86efac', successBackground: '#163b27', successText: '#bbf7d0', successBorder: '#15803d',
    warning: '#fcd34d', warningBackground: '#45320b', warningText: '#fde68a', warningBorder: '#b45309',
    danger: '#fca5a5', dangerBackground: '#450a0a', dangerText: '#fecaca', dangerBorder: '#b91c1c',
    info: '#93c5fd', infoBackground: '#172554', infoText: '#bfdbfe', infoBorder: '#1d4ed8'
  }
});

const seed = (brandH, brandC, accentH, accentC, neutralH, neutralC, mood = 'default', chart) =>
  ({ brand: { h: brandH, c: brandC }, accent: { h: accentH, c: accentC }, neutral: { h: neutralH, c: neutralC }, mood, ...(chart ? { chart } : {}) });

/** @type {readonly Palette[]} 32 palettes, 4 per category. */
export const palettes = Object.freeze([
  { id: 'graphite', name: 'Graphite', category: 'neutral', tags: ['minimal', 'mono', 'cool'], seed: seed(262, 0.03, 262, 0.02, 262, 0.006, 'minimal') },
  { id: 'paper', name: 'Paper', category: 'neutral', tags: ['minimal', 'warm', 'editorial'], seed: seed(255, 0.1, 75, 0.04, 80, 0.01, 'minimal') },
  { id: 'stone', name: 'Stone', category: 'neutral', tags: ['minimal', 'earthy'], seed: seed(40, 0.06, 60, 0.03, 60, 0.012, 'minimal') },
  { id: 'slate', name: 'Slate', category: 'neutral', tags: ['minimal', 'cool', 'product'], seed: seed(250, 0.12, 250, 0.04, 255, 0.015, 'minimal') },
  { id: 'harbor', name: 'Harbor', category: 'blue', tags: ['professional', 'saas'], seed: seed(255, 0.17, 230, 0.06, 250, 0.01) },
  { id: 'navy', name: 'Navy', category: 'blue', tags: ['professional', 'finance', 'serious'], seed: seed(265, 0.14, 250, 0.05, 260, 0.014) },
  { id: 'azure', name: 'Azure', category: 'blue', tags: ['bright', 'friendly'], seed: seed(237, 0.15, 200, 0.07, 235, 0.008) },
  { id: 'steel', name: 'Steel', category: 'blue', tags: ['industrial', 'cool'], seed: seed(240, 0.08, 225, 0.04, 240, 0.018) },
  { id: 'forest', name: 'Forest', category: 'green', tags: ['natural', 'calm'], seed: seed(150, 0.13, 130, 0.06, 140, 0.012) },
  { id: 'sage', name: 'Sage', category: 'green', tags: ['natural', 'soft', 'wellness'], seed: seed(140, 0.06, 110, 0.04, 130, 0.014) },
  { id: 'moss', name: 'Moss', category: 'green', tags: ['natural', 'earthy'], seed: seed(125, 0.12, 95, 0.07, 120, 0.016) },
  { id: 'lagoon', name: 'Lagoon', category: 'green', tags: ['fresh', 'teal'], seed: seed(178, 0.1, 160, 0.06, 185, 0.01) },
  { id: 'iris', name: 'Iris', category: 'purple', tags: ['creative', 'product'], seed: seed(290, 0.16, 300, 0.06, 290, 0.01) },
  { id: 'orchid', name: 'Orchid', category: 'purple', tags: ['creative', 'bold'], seed: seed(325, 0.15, 340, 0.06, 320, 0.01) },
  { id: 'amethyst', name: 'Amethyst', category: 'purple', tags: ['creative', 'deep'], seed: seed(302, 0.13, 285, 0.05, 300, 0.014) },
  { id: 'lavender', name: 'Lavender', category: 'purple', tags: ['creative', 'soft'], seed: seed(285, 0.1, 270, 0.05, 285, 0.016) },
  { id: 'ember', name: 'Ember', category: 'warm', tags: ['energetic', 'food'], seed: seed(35, 0.17, 55, 0.07, 45, 0.012) },
  { id: 'sunset', name: 'Sunset', category: 'warm', tags: ['energetic', 'travel'], seed: seed(48, 0.16, 20, 0.07, 50, 0.012) },
  { id: 'coral', name: 'Coral', category: 'warm', tags: ['friendly', 'social'], seed: seed(25, 0.14, 15, 0.06, 30, 0.01) },
  { id: 'saffron', name: 'Saffron', category: 'warm', tags: ['energetic', 'sunny'], seed: seed(75, 0.15, 60, 0.07, 75, 0.014) },
  { id: 'blossom', name: 'Blossom', category: 'pastel', tags: ['soft', 'pink'], seed: seed(350, 0.09, 330, 0.05, 350, 0.018, 'pastel') },
  { id: 'mint-cream', name: 'Mint Cream', category: 'pastel', tags: ['soft', 'fresh'], seed: seed(165, 0.08, 185, 0.05, 165, 0.018, 'pastel') },
  { id: 'sky', name: 'Sky', category: 'pastel', tags: ['soft', 'airy'], seed: seed(228, 0.08, 205, 0.05, 228, 0.018, 'pastel') },
  { id: 'peach', name: 'Peach', category: 'pastel', tags: ['soft', 'warm'], seed: seed(52, 0.09, 30, 0.05, 55, 0.02, 'pastel') },
  { id: 'obsidian', name: 'Obsidian', category: 'dark', tags: ['sophisticated', 'luxury'], seed: seed(275, 0.08, 280, 0.04, 275, 0.012, 'dark') },
  { id: 'midnight', name: 'Midnight', category: 'dark', tags: ['sophisticated', 'tech'], seed: seed(255, 0.12, 225, 0.05, 260, 0.02, 'dark') },
  { id: 'espresso', name: 'Espresso', category: 'dark', tags: ['sophisticated', 'warm'], seed: seed(55, 0.07, 70, 0.04, 50, 0.016, 'dark') },
  { id: 'velvet', name: 'Velvet', category: 'dark', tags: ['sophisticated', 'bold'], seed: seed(335, 0.12, 15, 0.05, 330, 0.014, 'dark') },
  { id: 'neon', name: 'Neon', category: 'vibrant', tags: ['expressive', 'gaming'], seed: seed(330, 0.24, 200, 0.1, 300, 0.012, 'vibrant') },
  { id: 'electric', name: 'Electric', category: 'vibrant', tags: ['expressive', 'tech'], seed: seed(268, 0.22, 190, 0.09, 265, 0.012, 'vibrant') },
  { id: 'tropic', name: 'Tropic', category: 'vibrant', tags: ['expressive', 'fresh'], seed: seed(192, 0.16, 35, 0.1, 190, 0.012, 'vibrant') },
  { id: 'volt', name: 'Volt', category: 'vibrant', tags: ['expressive', 'sport'], seed: seed(132, 0.22, 95, 0.12, 130, 0.014, 'vibrant') }
]);

const chartOffsets = [0, 150, 60, 210, 300, 100, 255, 30];
const property = path => themeTokens.find(token => token.path === path).property;

/**
 * Every color of light and dark from a seed.
 * @param {PaletteSeed} source
 * @returns {{ light: ThemeValues, dark: ThemeValues }}
 */
export function generateTheme(source) {
  const { brand, accent, neutral, mood = 'default' } = source;
  const tint = mood === 'pastel' ? 1.6 : mood === 'minimal' ? 0.7 : 1;
  const brandChroma = mood === 'pastel' ? Math.min(brand.c, 0.11) : brand.c;
  const chartHues = source.chart ?? chartOffsets.map(offset => (brand.h + offset) % 360);
  const result = {};
  for (const scheme of /** @type {const} */ (['light', 'dark'])) {
    const dark = scheme === 'dark';
    const deep = mood === 'dark';
    const N = (l, scale = 1) => oklchToHex({ l, c: neutral.c * tint * scale, h: neutral.h });
    const B = (l, c = brandChroma) => oklchToHex({ l, c, h: brand.h });
    const A = (l, c = accent.c) => oklchToHex({ l, c, h: accent.h });
    const v = {};
    const set = (path, value) => { v[property(path)] = value; };
    const bg = dark ? {
      primary: N(deep ? 0.15 : 0.18), secondary: N(deep ? 0.18 : 0.21), tertiary: N(deep ? 0.23 : 0.26), canvas: N(deep ? 0.12 : 0.16),
      surface: N(deep ? 0.19 : 0.22), elevated: N(deep ? 0.24 : 0.27)
    } : {
      primary: N(mood === 'pastel' ? 0.99 : 1, 0.2), secondary: N(0.975), tertiary: N(0.955), canvas: N(mood === 'pastel' ? 0.985 : 1, 0.2),
      surface: N(deep ? 0.96 : 0.968), elevated: N(1, 0)
    };
    for (const [name, value] of Object.entries(bg)) set(`background.${name}`, value);
    set('background.overlay', dark ? '#000000b3' : '#00000080');
    const base = bg.primary;
    const text = dark
      ? { primary: N(0.97, 0.4), secondary: N(0.86), tertiary: N(0.75), muted: N(0.68), disabled: N(0.5), placeholder: N(0.62), inverse: N(0.2) }
      : { primary: N(deep ? 0.18 : 0.22, 1.4), secondary: N(0.42), tertiary: N(0.5), muted: N(0.58), disabled: N(0.72), placeholder: N(0.6), inverse: N(0.99, 0.2) };
    for (const [name, value] of Object.entries(text)) set(`text.${name}`, value);
    set('text.link', reachContrast({ l: dark ? 0.78 : 0.5, c: Math.min(Math.max(brandChroma, 0.1), 0.18), h: brand.h }, base, 4.5, dark ? 'lighter' : 'darker'));

    // The brand: the button color reaches 4.5:1 with its text; hover and active step away from it.
    const onDark = B(0.2, Math.min(brandChroma, 0.05));
    const primary = dark
      ? reachContrast({ l: mood === 'vibrant' ? 0.72 : 0.76, c: brandChroma, h: brand.h }, onDark, 4.5, 'lighter')
      : reachContrast({ l: brand.l ?? (mood === 'vibrant' ? 0.56 : 0.52), c: brandChroma, h: brand.h }, '#ffffff', 4.5, 'darker');
    const primaryL = hexToOklch(primary).l;
    const onPrimary = dark ? bestOn(primary, [onDark, '#ffffff', '#000000']) : bestOn(primary, ['#ffffff', B(0.18, 0.04)]);
    const secondary = dark ? B(Math.min(0.9, primaryL + 0.07), brandChroma * 0.75) : B(Math.min(0.62, primaryL + 0.08), brandChroma * 0.8);
    const accentBg = dark ? A(deep ? 0.27 : 0.32, Math.min(accent.c, 0.07)) : A(mood === 'pastel' ? 0.92 : 0.94, Math.min(accent.c, mood === 'pastel' ? 0.07 : 0.05));
    set('brand.primary', primary);
    set('brand.secondary', secondary);
    set('brand.accent', accentBg);
    set('brand.hover', B(dark ? Math.min(0.95, primaryL + 0.05) : primaryL - 0.06));
    set('brand.active', B(dark ? Math.min(0.97, primaryL + 0.1) : primaryL - 0.12));
    set('brand.focus', dark ? secondary : primary);
    set('brand.onPrimary', onPrimary);
    set('brand.onSecondary', bestOn(secondary, [onPrimary, '#ffffff', B(0.18, 0.04), '#000000']));
    set('brand.onAccent', reachContrast({ l: dark ? 0.9 : 0.3, c: Math.min(accent.c, 0.08), h: accent.h }, accentBg, 4.5, dark ? 'lighter' : 'darker'));

    const border = dark
      ? { primary: N(0.36), secondary: N(0.31), subtle: N(0.27), strong: N(0.56), disabled: N(0.31) }
      : { primary: N(0.88), secondary: N(0.91), subtle: N(0.94), strong: N(0.66), disabled: N(0.91) };
    for (const [name, value] of Object.entries(border)) set(`border.${name}`, value);
    set('border.focus', v[property('brand.focus')]);
    const functional = functionalDefaults[scheme];
    for (const [name, value] of Object.entries(functional)) set(`state.${name}`, value);
    set('border.error', functional.danger);

    set('interaction.hover', dark ? N(0.27) : N(0.955));
    set('interaction.pressed', dark ? N(0.32) : N(0.92));
    set('interaction.selected', dark ? B(0.32, Math.min(brandChroma, 0.07)) : B(0.94, Math.min(brandChroma, 0.04)));
    set('interaction.disabled', dark ? N(0.24) : N(0.965));
    set('interaction.focusVisible', v[property('brand.focus')]);

    set('input.background', dark ? N(0.24) : bg.elevated);
    set('input.text', text.primary);
    set('input.placeholder', text.placeholder);
    set('input.border', dark ? N(0.45) : N(0.78));
    set('input.borderFocus', v[property('brand.focus')]);
    set('input.disabled', dark ? N(0.27) : N(0.965));
    set('input.error', functional.danger);

    set('navigation.background', dark ? N(deep ? 0.17 : 0.19) : bg.primary);
    set('navigation.surface', dark ? N(0.24) : bg.secondary);
    set('navigation.text', dark ? N(0.92) : N(0.26));
    set('navigation.active', dark ? secondary : primary);
    set('navigation.hover', dark ? B(0.28, Math.min(brandChroma, 0.04)) : B(0.955, Math.min(brandChroma, 0.03)));
    set('navigation.border', border.secondary);

    const chartL = dark ? 0.78 : (mood === 'pastel' ? 0.68 : 0.6);
    const chartC = mood === 'vibrant' ? 0.2 : mood === 'pastel' ? 0.1 : mood === 'minimal' ? 0.1 : 0.14;
    chartHues.forEach((hue, index) => set(`chart.color${index + 1}`, index === 7 ? N(dark ? 0.72 : 0.55, 3) : oklchToHex({ l: chartL, c: chartC, h: hue })));
    set('chart.grid', dark ? N(0.36) : N(0.91));
    set('chart.axis', dark ? N(0.7) : N(0.52));
    set('chart.label', dark ? N(0.85) : N(0.42));
    result[scheme] = v;
  }
  return result;
}

const cache = new Map();
/** @param {Palette} palette */
export function paletteTheme(palette) {
  if (!cache.has(palette.id)) cache.set(palette.id, generateTheme(palette.seed));
  return cache.get(palette.id);
}

/** The swatches a card shows: brand, accent, surface, text and three chart colors. @param {Palette} palette */
export function paletteSwatches(palette) {
  const theme = paletteTheme(palette);
  const pick = scheme => ['--color-brand-primary', '--color-brand-accent', '--color-background-surface', '--color-text-primary', '--color-chart-2', '--color-chart-3', '--color-chart-4']
    .map(name => theme[scheme][name]);
  return { light: pick('light'), dark: pick('dark') };
}

// From one or two colors chosen by hand: the first leads the brand, the second (or a neighbor of the first) the accent.
/** @param {string} first @param {string} [second] @returns {PaletteSeed} */
export function seedFromColors(first, second) {
  const brand = hexToOklch(first);
  if (!brand) throw new Error(`${first} is not a #RRGGBB color.`);
  const other = second ? hexToOklch(second) : null;
  if (second && !other) throw new Error(`${second} is not a #RRGGBB color.`);
  const brandHue = brand.c < 0.02 ? 260 : brand.h;
  const accent = other ? { h: other.c < 0.02 ? brandHue : other.h, c: Math.max(0.03, Math.min(other.c, 0.12)) } : { h: (brandHue + 25) % 360, c: Math.min(Math.max(brand.c * 0.5, 0.03), 0.08) };
  const mood = brand.c > 0.2 ? 'vibrant' : brand.c < 0.05 ? 'minimal' : brand.l > 0.75 && brand.c < 0.12 ? 'pastel' : 'default';
  return {
    brand: { h: brandHue, c: Math.max(0.02, Math.min(brand.c, 0.24)), l: Math.min(0.6, Math.max(0.3, brand.l)) },
    accent, neutral: { h: brandHue, c: Math.min(0.012, Math.max(0.004, brand.c * 0.08)) }, mood
  };
}

// The pairs that carry text or meaning, with the ratio they need. Large text and borders need 3:1, body text 4.5:1.
export const criticalPairs = Object.freeze([
  ['--color-text-primary', '--color-background-primary', 4.5], ['--color-text-primary', '--color-background-surface', 4.5],
  ['--color-text-secondary', '--color-background-primary', 4.5], ['--color-text-link', '--color-background-primary', 4.5],
  ['--color-brand-on-primary', '--color-brand-primary', 4.5], ['--color-brand-on-secondary', '--color-brand-secondary', 3],
  ['--color-brand-on-accent', '--color-brand-accent', 4.5], ['--color-input-text', '--color-input-background', 4.5],
  ['--color-input-placeholder', '--color-input-background', 3], ['--color-navigation-text', '--color-navigation-background', 4.5],
  ['--color-state-success-text', '--color-state-success-background', 4.5], ['--color-state-warning-text', '--color-state-warning-background', 4.5],
  ['--color-state-danger-text', '--color-state-danger-background', 4.5], ['--color-state-info-text', '--color-state-info-background', 4.5],
  ['--color-border-focus', '--color-background-primary', 3]
]);

/** @param {ThemeValues} values resolved hex values @returns {{ foreground: string, background: string, ratio: number, required: number, passes: boolean }[]} */
export function contrastReport(values) {
  return criticalPairs.map(([foreground, background, required]) => {
    const ratio = values[foreground] && values[background] ? contrast(values[foreground], values[background]) : 0;
    return { foreground, background, ratio: Math.round(ratio * 100) / 100, required, passes: ratio >= required };
  });
}

/** The mix of two colors, exported for the suggestion engine. */
export { mix };
