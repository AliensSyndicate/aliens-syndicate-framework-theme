// The color contract of styles/settings/theme.style, shared by the build (tools/build.mjs), the editor diagnostics
// (tools/vscode-space) and the Theme editor (@aliens-syndicate/theme, which carries a byte-for-byte copy of this file).
//
// theme.style stays a Space style: "Style Theme", then one block per theme, ":root, :root[data-theme="light"]" for the
// default light theme, ":root[data-theme="dark"]" and any ":root[data-theme="<name>"]" the project adds. Every block
// declares color-scheme and the same 76 colors, each as a CSS custom property --color-<group>-<name>. The structure is
// fixed: a project changes values only. Nothing but colors lives here; shadows, sizes and fonts have their own files.
//
// A value is #RRGGBB, #RRGGBBAA, var(--palette-<name>) (a color of settings/color-tokens.style) or var(--color-…) (another
// color of the same theme). The module is plain ESM with no imports, so it runs in Node, in VS Code and in the browser.

export const themeContractVersion = 1;
export const themeHeader = 'Style Theme';
export const themeIndent = '   ';
export const maxThemeSource = 200_000;

const kebab = name => name.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`);

// The groups in the order the file lists them. chart.color<N> is --color-chart-<N>, the name the chart package reads.
const groupNames = {
  background: ['primary', 'secondary', 'tertiary', 'canvas', 'surface', 'elevated', 'overlay'],
  text: ['primary', 'secondary', 'tertiary', 'muted', 'disabled', 'placeholder', 'inverse', 'link'],
  brand: ['primary', 'secondary', 'accent', 'hover', 'active', 'focus', 'onPrimary', 'onSecondary', 'onAccent'],
  border: ['primary', 'secondary', 'subtle', 'strong', 'focus', 'disabled', 'error'],
  state: ['success', 'successBackground', 'successText', 'successBorder', 'warning', 'warningBackground', 'warningText', 'warningBorder',
    'danger', 'dangerBackground', 'dangerText', 'dangerBorder', 'info', 'infoBackground', 'infoText', 'infoBorder'],
  interaction: ['hover', 'pressed', 'selected', 'disabled', 'focusVisible'],
  input: ['background', 'text', 'placeholder', 'border', 'borderFocus', 'disabled', 'error'],
  navigation: ['background', 'surface', 'text', 'active', 'hover', 'border'],
  chart: ['color1', 'color2', 'color3', 'color4', 'color5', 'color6', 'color7', 'color8', 'grid', 'axis', 'label']
};

export const themeGroups = Object.freeze(Object.entries(groupNames).map(([group, names]) => Object.freeze({
  group,
  tokens: Object.freeze(names.map(name => Object.freeze({
    group, name, path: `${group}.${name}`,
    property: group === 'chart' && /^color\d$/.test(name) ? `--color-chart-${name.slice(5)}` : `--color-${group}-${kebab(name)}`
  })))
})));
export const themeTokens = Object.freeze(themeGroups.flatMap(entry => entry.tokens));
export const themeTokenCount = themeTokens.length;
const tokenByProperty = new Map(themeTokens.map(token => [token.property, token]));
export const tokenOfProperty = property => tokenByProperty.get(property) ?? null;
export const tokenId = (theme, token) => `theme.${theme}.${token.path}`;
// The state colors are functional: palettes and suggestions keep them unless the person changes them on purpose.
export const isFunctionalToken = token => token.group === 'state';

// The names before the contract. The build still defines them, each pointing at its new color, so packages and styles
// written for them keep working.
export const legacyAliases = Object.freeze({
  '--color-canvas': '--color-background-canvas',
  '--color-surface': '--color-background-surface',
  '--color-text': '--color-text-primary',
  '--color-muted': '--color-text-secondary',
  '--color-outline': '--color-border-primary',
  '--color-outline-strong': '--color-border-strong',
  '--color-brand': '--color-brand-primary',
  '--color-brand-hover': '--color-brand-hover',
  '--color-on-brand': '--color-brand-on-primary',
  '--color-focus': '--color-brand-focus',
  '--color-accent': '--color-brand-accent',
  '--color-on-accent': '--color-brand-on-accent',
  '--color-success': '--color-state-success',
  '--color-success-bg': '--color-state-success-background',
  '--color-warning': '--color-state-warning',
  '--color-warning-bg': '--color-state-warning-background',
  '--color-danger': '--color-state-danger',
  '--color-danger-bg': '--color-state-danger-background',
  '--color-info': '--color-state-info',
  '--color-info-bg': '--color-state-info-background'
});
export function legacyAliasCss() {
  return `:root {\n${Object.entries(legacyAliases).map(([legacy, current]) => `  ${legacy}: var(${current});`).join('\n')}\n}`;
}

export const lightSelector = ':root, :root[data-theme="light"]';
export const themeSelector = name => name === 'light' ? lightSelector : `:root[data-theme="${name}"]`;
const selectorPattern = /^(?::root, )?:root\[data-theme="([a-z][a-z0-9-]*)"\]$/;

// The palette of the starter (settings/color-tokens.style), used to show var(--palette-…) when no other is given.
export const frameworkPalette = Object.freeze({
  white: '#ffffff', black: '#000000',
  'neutral-50': '#f6f8f3', 'neutral-100': '#f2f7ef', 'neutral-200': '#d5ddd1', 'neutral-300': '#b8c4b3', 'neutral-450': '#8c9b84',
  'neutral-500': '#71816a', 'neutral-650': '#52604e', 'neutral-750': '#394434', 'neutral-900': '#182015', 'neutral-950': '#141a12',
  'green-100': '#e7f4d3', 'green-150': '#e0ffba', 'green-200': '#dcff9c', 'green-250': '#c5fa78', 'green-600': '#3e6b23',
  'green-700': '#315724', 'green-800': '#26461b', 'green-850': '#25411c', 'green-900': '#23341b', 'green-950': '#17210d',
  'mint-50': '#e5f6ed', 'mint-250': '#8ae4ae', 'mint-750': '#17643d', 'mint-950': '#10271c',
  'amber-50': '#fff3d2', 'amber-250': '#ffd484', 'amber-750': '#795000', 'amber-950': '#33260f',
  'rose-50': '#fcebef', 'rose-250': '#ff9aaa', 'rose-750': '#a5243a', 'rose-950': '#361820',
  'blue-50': '#eaf2fc', 'blue-250': '#9ccfff', 'blue-750': '#1d5686', 'blue-950': '#14283b'
});

// --palette-<name>: <hex> lines of any style source, so a project's own palette resolves its references.
export function readPalette(source) {
  const palette = {};
  for (const match of String(source).matchAll(/^\s*--palette-([a-z0-9-]+):\s*(#[0-9a-fA-F]{6}(?:[0-9a-fA-F]{2})?)\s*$/gm)) palette[match[1]] = match[2].toLowerCase();
  return palette;
}

const hexPattern = /^#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;
const referencePattern = /^var\((--(?:palette|color)-[a-z0-9-]+)\)$/;
export const isHexColor = value => hexPattern.test(value);
export const referenceOf = value => referencePattern.exec(value)?.[1] ?? null;
export const isThemeValue = value => isHexColor(value) || referenceOf(value) !== null;

function distance(a, b) {
  const row = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i++) {
    let previous = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const saved = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, previous + (a[i - 1] === b[j - 1] ? 0 : 1));
      previous = saved;
    }
  }
  return row[b.length];
}
function closestProperty(property) {
  let best = null;
  for (const token of themeTokens) {
    const score = distance(property, token.property);
    if (!best || score < best.score) best = { score, property: token.property };
  }
  return best && best.score <= Math.max(3, Math.round(property.length / 4)) ? best.property : null;
}

// Reads theme.style into blocks and declarations with their positions. Lines are 1-based, columns 1-based, and
// start/end are offsets of the value in the source, so an edit replaces exactly that slice and nothing around it.
export function parseTheme(source) {
  const text = String(source);
  const diagnostics = [];
  // space, params and variant name the official diagnostic of tools/diagnostics (SPC-41xx), so the build and the
  // editor show it with its code, in the language of the tools; code keeps the slug the contract always reported.
  const report = (line, column, length, code, message, suggestion = null, official = {}, severity = 'error') =>
    diagnostics.push({ line, column, endColumn: column + Math.max(1, length), code, message, suggestion, severity, ...official });
  const blocks = [];
  let header = null;
  let block = null;
  let offset = 0;
  const lines = text.split('\n');
  lines.forEach((raw, index) => {
    const lineStart = offset;
    offset += raw.length + 1;
    const line = raw.endsWith('\r') ? raw.slice(0, -1) : raw;
    const number = index + 1;
    const value = line.trim();
    if (!value) return;
    const indent = line.length - line.trimStart().length;
    if (line !== line.trimEnd()) report(number, line.trimEnd().length + 1, line.length - line.trimEnd().length, 'trailing-space', 'Remove the trailing whitespace.', null, { space: 'SPC-4101', params: {} });
    if (/^#(?:\s|$|(?:AGENT|AI|TODO|FIXME|NOTE|WARN|DEPRECATED|NOTEST)\b)/.test(value)) return;
    if (/\t/.test(line.slice(0, indent)) || indent % themeIndent.length) {
      report(number, 1, indent, 'indent', 'Space indents with three spaces per level and no tabs.', null, { space: 'SPC-4102', params: {} });
      return;
    }
    const level = indent / themeIndent.length;
    if (level === 0) {
      if (header) report(number, 1, value.length, 'structure', `theme.style holds one declaration; "${value}" is outside "${themeHeader}".`, null, { space: 'SPC-4103', params: { value, header: themeHeader } });
      else if (value !== themeHeader) report(number, 1, value.length, 'header', `theme.style starts with "${themeHeader}".`, themeHeader, { space: 'SPC-4104', params: { header: themeHeader } });
      header ??= { line: number };
      return;
    }
    if (!header) {
      report(number, indent + 1, value.length, 'header', `theme.style starts with "${themeHeader}".`, themeHeader, { space: 'SPC-4104', params: { header: themeHeader } });
      header = { line: number };
    }
    if (level === 1) {
      const match = selectorPattern.exec(value);
      const name = match?.[1];
      const valid = match && (value.startsWith(':root, ') ? name === 'light' : name !== 'light');
      if (!valid) {
        const suggestion = name === 'light' ? lightSelector : name ? themeSelector(name) : null;
        report(number, indent + 1, value.length, 'selector', `A theme block is ${lightSelector} or :root[data-theme="<name>"], not "${value}".`, suggestion, { space: 'SPC-4105', params: { light: lightSelector, value } });
        block = { theme: null, selector: value, line: number, declarations: [], colorScheme: null };
        return;
      }
      block = { theme: name, selector: value, line: number, column: indent + 1, declarations: [], colorScheme: null };
      blocks.push(block);
      return;
    }
    if (level > 2 || !block) {
      report(number, indent + 1, value.length, 'structure', level > 2 ? 'theme.style has two levels under the header: the theme block and its colors.' : 'A color belongs to a theme block.', null,
        { space: level > 2 ? 'SPC-4106' : 'SPC-4107', params: {} });
      return;
    }
    const declaration = /^(--[A-Za-z0-9-]+|[a-z][a-z-]*):(\s+)(.+)$/.exec(value);
    if (!declaration) {
      report(number, indent + 1, value.length, 'syntax', `Write a color as --color-<group>-<name>: <value>; "${value}" is not one.`, null, { space: 'SPC-4108', params: { value } });
      return;
    }
    const [, property, gap, colorValue] = declaration;
    const valueColumn = indent + property.length + 1 + gap.length + 1;
    const entry = { property, value: colorValue, line: number, column: indent + 1, valueColumn, start: lineStart + valueColumn - 1, end: lineStart + valueColumn - 1 + colorValue.length };
    if (property === 'color-scheme') {
      if (block.colorScheme) report(number, indent + 1, property.length, 'duplicate', 'color-scheme is already declared in this theme.', null, { space: 'SPC-4109', params: {} });
      else if (!['light', 'dark'].includes(colorValue)) report(number, valueColumn, colorValue.length, 'color-scheme', 'color-scheme is light or dark.', 'light', { space: 'SPC-4110', params: {} });
      block.colorScheme ??= entry;
      return;
    }
    block.declarations.push(entry);
  });
  return { blocks, header, diagnostics };
}

// Checks the file against the contract. format is "contract" for a file that follows it (even with errors), "legacy"
// for one written before it (no contract colors, only the old names), "invalid" when no theme block can be read.
export function validateTheme(source, { palette = frameworkPalette } = {}) {
  const text = String(source);
  if (text.length > maxThemeSource) {
    return { format: 'invalid', diagnostics: [{ line: 1, column: 1, endColumn: 2, code: 'too-large', message: `theme.style is limited to ${maxThemeSource} characters.`, suggestion: null, severity: 'error',
      space: 'SPC-4111', params: { limit: maxThemeSource } }], themes: [], tokens: [] };
  }
  const parsed = parseTheme(text);
  const { blocks, diagnostics } = parsed;
  const report = (entry, code, message, suggestion = null, { column = entry.column, length = entry.property?.length ?? 1, severity = 'error' } = {}, official = {}) =>
    diagnostics.push({ line: entry.line, column, endColumn: column + Math.max(1, length), code, message, suggestion, severity, ...official });
  if (!parsed.header) diagnostics.push({ line: 1, column: 1, endColumn: 2, code: 'header', message: `theme.style starts with "${themeHeader}".`, suggestion: themeHeader, severity: 'error', space: 'SPC-4104', params: { header: themeHeader } });

  const declared = blocks.flatMap(block => block.declarations.map(entry => entry.property));
  // The chart colors kept their names, so a file is legacy when it uses old names and no other contract color.
  const legacy = declared.some(property => property in legacyAliases) &&
    !declared.some(property => tokenByProperty.has(property) && !(property in legacyAliases) && tokenByProperty.get(property).group !== 'chart');
  const themes = [];
  const seen = new Map();
  for (const block of blocks) {
    if (seen.has(block.theme)) {
      report({ line: block.line, column: block.column }, 'duplicate-theme', `The ${block.theme} theme is already declared on line ${seen.get(block.theme)}.`, null, { length: block.selector.length },
        { space: 'SPC-4112', params: { theme: block.theme, line: seen.get(block.theme) } });
      continue;
    }
    seen.set(block.theme, block.line);
    const values = new Map();
    for (const entry of block.declarations) {
      const token = tokenByProperty.get(entry.property);
      if (!token) {
        if (legacy) continue;
        if (entry.property in legacyAliases) report(entry, 'legacy-token', `${entry.property} is now ${legacyAliases[entry.property]}.`, legacyAliases[entry.property], undefined,
          { space: 'SPC-4113', params: { property: entry.property, replacement: legacyAliases[entry.property] } });
        else if (!entry.property.startsWith('--color-')) report(entry, 'non-color', `theme.style holds colors only; move ${entry.property} to another file of styles/settings (shadows go to elevation-tokens.style).`, null, undefined,
          { space: 'SPC-4114', params: { property: entry.property } });
        else {
          const suggestion = closestProperty(entry.property);
          report(entry, 'unknown-token', `${entry.property} is not a color of the theme contract${suggestion ? `; did you mean ${suggestion}?` : '.'}`, suggestion, undefined,
            { space: 'SPC-4115', params: { property: entry.property, suggestion: suggestion ?? '' }, variant: suggestion ? 'suggestion' : null });
        }
        continue;
      }
      if (values.has(entry.property)) {
        report(entry, 'duplicate', `${entry.property} is already declared in this theme on line ${values.get(entry.property).line}.`, null, undefined,
          { space: 'SPC-4116', params: { property: entry.property, line: values.get(entry.property).line } });
        continue;
      }
      values.set(entry.property, entry);
      if (!isThemeValue(entry.value)) {
        report(entry, 'invalid-color', `${entry.property} takes #RRGGBB, #RRGGBBAA, var(--palette-<name>) or var(--color-<name>), not "${entry.value}".`, null, { column: entry.valueColumn, length: entry.value.length },
          { space: 'SPC-4117', params: { property: entry.property, value: entry.value } });
      }
    }
    if (!legacy) {
      if (!block.colorScheme) report({ line: block.line, column: block.column }, 'color-scheme', `The ${block.theme} theme declares color-scheme: light or dark.`, null, { length: block.selector.length },
        { space: 'SPC-4118', params: { theme: block.theme } });
      const missing = themeTokens.filter(token => !values.has(token.property));
      if (missing.length) {
        report({ line: block.line, column: block.column }, 'missing', `The ${block.theme} theme lacks ${missing.length} of the ${themeTokenCount} colors: ${missing.map(token => token.property).join(', ')}.`,
          missing.map(token => token.property).join(', '), { length: block.selector.length },
          { space: 'SPC-4119', params: { theme: block.theme, count: missing.length, total: themeTokenCount, list: missing.map(token => token.property).join(', ') } });
      }
    }
    themes.push({ name: block.theme, selector: block.selector, line: block.line, colorScheme: block.colorScheme?.value ?? null, values, block });
  }
  if (!legacy && blocks.length) {
    for (const name of ['light', 'dark']) {
      if (!seen.has(name)) diagnostics.push({ line: parsed.header?.line ?? 1, column: 1, endColumn: themeHeader.length + 1, code: 'missing-theme', message: `theme.style declares the ${name} theme (${themeSelector(name)}).`, suggestion: themeSelector(name), severity: 'error',
        space: 'SPC-4120', params: { theme: name, selector: themeSelector(name) } });
    }
  }
  // References: a --color-… one points at a contract color of the same theme, without cycles; a --palette-… one at a
  // color of the palette.
  if (!legacy) {
    for (const theme of themes) {
      for (const entry of theme.values.values()) {
        const reference = referenceOf(entry.value);
        if (!reference) continue;
        const where = { column: entry.valueColumn, length: entry.value.length };
        if (reference.startsWith('--palette-')) {
          if (palette && !(reference.slice('--palette-'.length) in palette)) report(entry, 'unknown-reference', `${reference} is not in the palette (settings/color-tokens.style).`, null, where, { space: 'SPC-4121', params: { reference } });
          continue;
        }
        if (!tokenByProperty.has(reference)) {
          report(entry, 'unknown-reference', `${reference} is not a color of the theme contract.`, closestProperty(reference), where, { space: 'SPC-4122', params: { reference } });
          continue;
        }
        const path = [entry.property];
        let current = reference;
        while (current && tokenByProperty.has(current)) {
          if (path.includes(current)) {
            report(entry, 'cycle', `${entry.property} refers to itself through ${[...path, current].join(' → ')}.`, null, where, { space: 'SPC-4123', params: { property: entry.property, path: [...path, current].join(' → ') } });
            break;
          }
          path.push(current);
          current = referenceOf(theme.values.get(current)?.value ?? '');
          if (current?.startsWith('--palette-')) break;
        }
      }
    }
  }
  const format = blocks.length === 0 ? 'invalid' : legacy ? 'legacy' : 'contract';
  if (format === 'invalid' && !diagnostics.some(entry => entry.severity === 'error')) {
    diagnostics.push({ line: 1, column: 1, endColumn: 2, code: 'missing-theme', message: `theme.style declares the light theme (${lightSelector}) and the dark theme.`, suggestion: null, severity: 'error',
      space: 'SPC-4120', params: { theme: 'light', selector: lightSelector }, variant: 'both' });
  }
  diagnostics.sort((a, b) => a.line - b.line || a.column - b.column);
  const tokens = format === 'contract' ? themes.flatMap(theme => themeTokens.filter(token => theme.values.has(token.property)).map(token => {
    const entry = theme.values.get(token.property);
    return { id: tokenId(theme.name, token), theme: theme.name, group: token.group, name: token.name, property: token.property, value: entry.value, line: entry.line, start: entry.start, end: entry.end };
  })) : [];
  return { format, diagnostics, themes, tokens, legacy: format === 'legacy' };
}

export const hasErrors = result => result.diagnostics.some(entry => entry.severity === 'error');

// The color a value shows in a theme: hex as written, references followed through the theme and the palette.
export function resolveThemeValue(value, values, palette = frameworkPalette, depth = 0) {
  if (isHexColor(value)) return value.toLowerCase();
  const reference = referenceOf(value);
  if (!reference || depth > themeTokenCount) return null;
  if (reference.startsWith('--palette-')) {
    const color = palette?.[reference.slice('--palette-'.length)];
    return color && isHexColor(color) ? color.toLowerCase() : null;
  }
  const next = values instanceof Map ? values.get(reference) : values?.[reference];
  return next === undefined ? null : resolveThemeValue(typeof next === 'string' ? next : next.value, values, palette, depth + 1);
}

// ---- Writing a file from values. values is { light: { '--color-…': value }, dark: {…}, … } with light and dark first.
export function renderTheme(values, { comment = true } = {}) {
  const names = [...new Set(['light', 'dark', ...Object.keys(values)])].filter(name => values[name]);
  const lines = [themeHeader];
  if (comment) {
    lines.push('   # The colors of the project, one block per theme. The structure is fixed by the Aliens theme contract:',
      '   # change the values only. Add a :root[data-theme="<name>"] block with all the colors to offer another theme.');
  }
  for (const name of names) {
    const scheme = values[name]['color-scheme'] ?? (name === 'dark' ? 'dark' : 'light');
    lines.push(`   ${themeSelector(name)}`, `      color-scheme: ${scheme}`);
    for (const token of themeTokens) lines.push(`      ${token.property}: ${values[name][token.property]}`);
  }
  return lines.join('\n') + '\n';
}

// ---- Migration from the names before the contract. The colors that had a name keep their value as written (so
// var(--palette-…) stays a reference); the new ones are mixed from them, using the palette to read references.
const hexToRgb = hex => [1, 3, 5].map(index => parseInt(hex.slice(index, index + 2), 16));
const rgbToHex = rgb => `#${rgb.map(channel => Math.round(Math.min(255, Math.max(0, channel))).toString(16).padStart(2, '0')).join('')}`;
export const mixHex = (a, b, amount) => rgbToHex(hexToRgb(a).map((channel, index) => channel + (hexToRgb(b)[index] - channel) * amount));

export const defaultChart = Object.freeze({
  light: ['#a9d63c', '#17643d', '#315724', '#d9b934', '#2f9c8c', '#71816a', '#8ae4ae', '#c5fa78'],
  dark: ['#dfff88', '#8ae4ae', '#5fa84a', '#f2e27a', '#4fc1b0', '#b8c4b3', '#2f7a46', '#effccb']
});

export function migrateLegacyTheme(source, { palette = frameworkPalette } = {}) {
  const parsed = parseTheme(source);
  const blocks = parsed.blocks.filter(block => block.theme);
  if (!blocks.length) throw new Error('No theme block to migrate: the file has no :root[data-theme] block.');
  const values = {};
  const notes = [];
  for (const block of blocks) {
    const old = Object.fromEntries(block.declarations.map(entry => [entry.property, entry.value]));
    const dark = (block.colorScheme?.value ?? (block.theme === 'dark' ? 'dark' : 'light')) === 'dark';
    const raw = name => old[`--color-${name}`];
    const color = name => {
      const value = raw(name);
      const resolved = value === undefined ? null : resolveThemeValue(value, {}, palette);
      if (!resolved) throw new Error(`${block.theme}: --color-${name} ${value === undefined ? 'is missing' : `(${value}) does not resolve to a color`}; migrate needs it.`);
      return resolved.slice(0, 7);
    };
    const mix = (a, b, amount) => mixHex(color(a), color(b), amount);
    const t = {};
    const set = (path, value) => { t[themeTokens.find(token => token.path === path).property] = value; };
    set('background.primary', raw('canvas')); set('background.secondary', raw('surface')); set('background.tertiary', mix('surface', 'outline', 0.35));
    set('background.canvas', raw('canvas')); set('background.surface', raw('surface'));
    set('background.elevated', dark ? mix('surface', 'text', 0.06) : raw('canvas')); set('background.overlay', dark ? '#000000b3' : '#00000080');
    set('text.primary', raw('text')); set('text.secondary', raw('muted')); set('text.tertiary', mix('muted', 'canvas', 0.18));
    set('text.muted', mix('muted', 'canvas', 0.3)); set('text.disabled', mix('text', 'canvas', 0.6)); set('text.placeholder', mix('muted', 'canvas', 0.35));
    set('text.inverse', raw('canvas')); set('text.link', raw('brand'));
    set('brand.primary', raw('brand')); set('brand.secondary', mix('brand', 'canvas', 0.18)); set('brand.accent', raw('accent'));
    set('brand.hover', raw('brand-hover')); set('brand.active', mix('brand-hover', dark ? 'canvas' : 'text', 0.25)); set('brand.focus', raw('focus'));
    set('brand.onPrimary', raw('on-brand')); set('brand.onSecondary', raw('on-brand')); set('brand.onAccent', raw('on-accent'));
    set('border.primary', raw('outline')); set('border.secondary', mix('outline', 'canvas', 0.3)); set('border.subtle', mix('outline', 'canvas', 0.55));
    set('border.strong', raw('outline-strong')); set('border.focus', raw('focus')); set('border.disabled', mix('outline', 'canvas', 0.3)); set('border.error', raw('danger'));
    for (const kind of ['success', 'warning', 'danger', 'info']) {
      set(`state.${kind}`, raw(kind)); set(`state.${kind}Background`, raw(`${kind}-bg`));
      set(`state.${kind}Text`, mix(kind, 'text', dark ? 0.15 : 0.3)); set(`state.${kind}Border`, mix(kind, `${kind}-bg`, 0.55));
    }
    set('interaction.hover', mix('surface', 'text', 0.05)); set('interaction.pressed', mix('surface', 'text', 0.1)); set('interaction.selected', raw('accent'));
    set('interaction.disabled', raw('surface')); set('interaction.focusVisible', raw('focus'));
    set('input.background', raw('canvas')); set('input.text', raw('text')); set('input.placeholder', mix('muted', 'canvas', 0.35));
    set('input.border', raw('outline-strong')); set('input.borderFocus', raw('focus')); set('input.disabled', raw('surface')); set('input.error', raw('danger'));
    set('navigation.background', raw('canvas')); set('navigation.surface', raw('surface')); set('navigation.text', raw('text'));
    set('navigation.active', raw('brand')); set('navigation.hover', mix('accent', 'canvas', 0.4)); set('navigation.border', raw('outline'));
    const chart = defaultChart[dark ? 'dark' : 'light'];
    for (let index = 1; index <= 8; index++) set(`chart.color${index}`, raw(`chart-${index}`) ?? chart[index - 1]);
    if (!raw('chart-1')) notes.push(`${block.theme}: the chart colors came from the framework defaults.`);
    set('chart.grid', raw('outline')); set('chart.axis', raw('muted')); set('chart.label', raw('muted'));
    t['color-scheme'] = dark ? 'dark' : 'light';
    const dropped = Object.keys(old).filter(property => !property.startsWith('--color-'));
    if (dropped.length) notes.push(`${block.theme}: ${dropped.join(', ')} left theme.style (only colors stay); keep them in another settings file.`);
    values[block.theme] = t;
  }
  if (!values.light || !values.dark) throw new Error('migrate needs the light block (:root, :root[data-theme="light"]) and the dark block.');
  return { source: renderTheme(values), notes };
}
