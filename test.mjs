import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { join } from 'node:path';
import {
  hasErrors, legacyAliases, migrateLegacyTheme, parseTheme, readPalette, renderTheme, themeGroups, themeTokenCount, themeTokens, validateTheme
} from './contract.mjs';
import { contrast, deltaE, hexToOklch, oklchToHex } from './color.mjs';
import { categories, contrastReport, functionalDefaults, generateTheme, paletteTheme, palettes } from './palettes.mjs';
import { ThemeSession } from './session.mjs';
import { harmonize, rankPalettes, themeFromColors } from './suggest.mjs';
import { officialPalette, officialTemplate } from './template.mjs';
import { previewMarkup, previewVariables } from './preview.mjs';
import { dictionaries, translator } from './i18n.mjs';

const palette = readPalette(officialPalette);
// The contract and the starter theme live in the Core repository: ALIENS_CORE_REPOSITORY names its folder, else the sibling clone is used.
const repository = [process.env.ALIENS_CORE_REPOSITORY, join(import.meta.dirname, '..', 'aliens-syndicate-framework-core'), join(import.meta.dirname, '..', 'aliens-syndicate-framework')]
  .find(folder => folder && existsSync(join(folder, 'tools', 'theme-contract.mjs'))) ?? join(import.meta.dirname, 'no-core-repository');
const inRepository = existsSync(join(repository, 'tools', 'theme-contract.mjs'));
const codes = source => validateTheme(source, { palette }).diagnostics.filter(entry => entry.severity === 'error').map(entry => entry.code);
const replaceLine = (source, search, replacement) => {
  assert.ok(source.includes(search), `fixture lacks ${search}`);
  return source.replace(search, replacement);
};

// The reference file of the specification, written in the grammar of theme.style.
const specValues = {
  light: ['#ffffff', '#f8f9fa', '#f1f3f5', '#ffffff', '#f5f5f5', '#ffffff', '#00000080', '#181818', '#525252', '#737373', '#888888', '#a3a3a3', '#999999', '#ffffff', '#2563eb',
    '#6750a4', '#8068b3', '#e8def8', '#58418e', '#493578', '#6750a4', '#ffffff', '#ffffff', '#261447', '#dddddd', '#e5e5e5', '#eeeeee', '#999999', '#6750a4', '#e5e5e5', '#b3261e',
    '#15803d', '#dcfce7', '#166534', '#86efac', '#b45309', '#fef3c7', '#92400e', '#fcd34d', '#b91c1c', '#fee2e2', '#991b1b', '#fca5a5', '#1d4ed8', '#dbeafe', '#1e40af', '#93c5fd',
    '#f3f4f6', '#e5e7eb', '#ede9fe', '#f5f5f5', '#6750a4', '#ffffff', '#181818', '#999999', '#d4d4d4', '#6750a4', '#f5f5f5', '#b3261e', '#ffffff', '#f8f9fa', '#262626', '#6750a4', '#f3f0fa', '#e5e5e5',
    '#6750a4', '#2563eb', '#16a34a', '#d97706', '#db2777', '#0891b2', '#7c3aed', '#64748b', '#e5e7eb', '#737373', '#525252'],
  dark: ['#121212', '#181818', '#242424', '#101010', '#1e1e1e', '#292929', '#000000b3', '#ffffff', '#d4d4d4', '#a3a3a3', '#888888', '#666666', '#858585', '#181818', '#93c5fd',
    '#b69df8', '#d0bcff', '#493578', '#c9b5ff', '#dfd1ff', '#d0bcff', '#251047', '#261447', '#e8def8', '#404040', '#333333', '#292929', '#737373', '#d0bcff', '#333333', '#f2b8b5',
    '#86efac', '#163b27', '#bbf7d0', '#15803d', '#fcd34d', '#45320b', '#fde68a', '#b45309', '#fca5a5', '#450a0a', '#fecaca', '#b91c1c', '#93c5fd', '#172554', '#bfdbfe', '#1d4ed8',
    '#292929', '#383838', '#493578', '#262626', '#d0bcff', '#242424', '#ffffff', '#858585', '#525252', '#d0bcff', '#292929', '#f2b8b5', '#181818', '#242424', '#e5e5e5', '#d0bcff', '#383044', '#404040',
    '#b69df8', '#93c5fd', '#86efac', '#fcd34d', '#f9a8d4', '#67e8f9', '#c4b5fd', '#94a3b8', '#404040', '#a3a3a3', '#d4d4d4']
};
const specTheme = renderTheme(Object.fromEntries(Object.entries(specValues).map(([theme, list]) =>
  [theme, Object.fromEntries(themeTokens.map((token, index) => [token.property, list[index]]))])));

test('the contract has 76 colors in nine groups, the same in every theme', () => {
  assert.equal(themeTokenCount, 76);
  assert.deepEqual(themeGroups.map(entry => [entry.group, entry.tokens.length]),
    [['background', 7], ['text', 8], ['brand', 9], ['border', 7], ['state', 16], ['interaction', 5], ['input', 7], ['navigation', 6], ['chart', 11]]);
  assert.equal(new Set(themeTokens.map(token => token.property)).size, 76);
  assert.equal(themeTokens.find(token => token.path === 'brand.onPrimary').property, '--color-brand-on-primary');
  assert.equal(themeTokens.find(token => token.path === 'chart.color1').property, '--color-chart-1');
  for (const token of themeTokens) assert.match(token.property, /^--color-[a-z0-9-]+$/);
  for (const current of Object.values(legacyAliases)) assert.ok(themeTokens.some(token => token.property === current));
});

test('the official template and the specification file are valid, with 152 colors', () => {
  for (const source of [officialTemplate, specTheme]) {
    const result = validateTheme(source, { palette });
    assert.equal(result.format, 'contract');
    assert.deepEqual(result.diagnostics, []);
    assert.equal(result.tokens.length, 152);
    assert.equal(result.tokens.filter(token => token.theme === 'light').length, 76);
    assert.equal(result.tokens.filter(token => token.theme === 'dark').length, 76);
  }
  const overlay = validateTheme(specTheme).tokens.find(token => token.id === 'theme.dark.background.overlay');
  assert.equal(overlay.value, '#000000b3');
});

test('the structure is fixed: unknown, renamed, removed, duplicated and non-color properties are errors with a position', () => {
  assert.deepEqual(codes(replaceLine(specTheme, '      --color-brand-primary: #6750a4\n', '      --color-brand-primry: #6750a4\n')), ['missing', 'unknown-token']);
  const unknown = validateTheme(replaceLine(specTheme, '--color-brand-primary: #6750a4', '--color-brand-primry: #6750a4'));
  const typo = unknown.diagnostics.find(entry => entry.code === 'unknown-token');
  assert.equal(typo.suggestion, '--color-brand-primary');
  assert.equal(typo.column, 7);
  assert.ok(typo.line > 1);
  assert.deepEqual(codes(replaceLine(specTheme, '      --color-brand-primary: #6750a4\n', '      --color-brand-primary: #6750a4\n      --color-brand-primary: #6750a4\n')), ['duplicate']);
  assert.deepEqual(codes(replaceLine(specTheme, '      --color-brand-primary: #6750a4\n', '')), ['missing']);
  assert.deepEqual(codes(replaceLine(specTheme, '      --color-brand-primary: #6750a4\n', '      --color-brand-primary: #6750a4\n      --shadow-sm: 0 1px 2px #0008\n')), ['non-color']);
  assert.deepEqual(codes(replaceLine(specTheme, '      --color-brand-primary: #6750a4\n', '      --color-brand-primary: #6750a4\n      --color-brand: #6750a4\n')), ['legacy-token']);
  assert.deepEqual(codes(replaceLine(specTheme, '      --color-brand-primary: #6750a4\n', '      --color-brand-primary: #6750a4\n      --color-extra-thing: #6750a4\n')), ['unknown-token']);
  assert.deepEqual(codes(replaceLine(specTheme, '      --color-brand-primary: #6750a4\n', '         --color-brand-primary: #6750a4\n')), ['missing', 'structure']);
  assert.deepEqual(codes(replaceLine(specTheme, '      color-scheme: light\n', '')), ['color-scheme']);
});

test('themes: light and dark are required, each once, with the selectors of the grammar', () => {
  const darkStart = specTheme.indexOf('   :root[data-theme="dark"]');
  assert.deepEqual(codes(specTheme.slice(0, darkStart)), ['missing-theme']);
  assert.deepEqual(codes(specTheme + specTheme.slice(darkStart)), ['duplicate-theme']);
  assert.deepEqual(codes(replaceLine(specTheme, '   :root, :root[data-theme="light"]', '   :root[data-theme="light"]')), ['missing-theme', 'selector']);
  const ocean = specTheme + specTheme.slice(darkStart).replace(':root[data-theme="dark"]', ':root[data-theme="ocean"]');
  assert.equal(validateTheme(ocean).format, 'contract');
  assert.deepEqual(codes(ocean), []);
  assert.deepEqual(codes(replaceLine(specTheme, 'Style Theme', 'Style Colors')), ['header']);
});

test('values are hex with optional alpha or references; references resolve, unknown ones and cycles are errors', () => {
  assert.deepEqual(codes(replaceLine(specTheme, '--color-text-link: #2563eb', '--color-text-link: blue')), ['invalid-color']);
  assert.deepEqual(codes(replaceLine(specTheme, '--color-text-link: #2563eb', '--color-text-link: #25e')), ['invalid-color']);
  assert.deepEqual(codes(replaceLine(specTheme, '--color-text-link: #2563eb', '--color-text-link: var(--color-brand-primary)')), []);
  assert.deepEqual(codes(replaceLine(specTheme, '--color-text-link: #2563eb', '--color-text-link: var(--palette-green-700)')), []);
  assert.deepEqual(codes(replaceLine(specTheme, '--color-text-link: #2563eb', '--color-text-link: var(--palette-nope)')), ['unknown-reference']);
  let cycle = replaceLine(specTheme, '--color-text-link: #2563eb', '--color-text-link: var(--color-brand-focus)');
  cycle = replaceLine(cycle, '--color-brand-focus: #6750a4', '--color-brand-focus: var(--color-text-link)');
  assert.deepEqual(codes(cycle).filter(code => code === 'cycle').length, 2);
});

test('comments are not colors and a file is limited in size', () => {
  const commented = replaceLine(specTheme, '      --color-brand-primary: #6750a4\n', '      # --color-brand-secondary: #000000\n      --color-brand-primary: #6750a4\n');
  assert.deepEqual(codes(commented), []);
  assert.equal(validateTheme('x'.repeat(200_001)).diagnostics[0].code, 'too-large');
});

test('a file from before the contract is legacy and migrates to a valid file that keeps its references', () => {
  const legacy = `Style Theme
   :root, :root[data-theme="light"]
      color-scheme: light
${['canvas: var(--palette-white)', 'surface: var(--palette-neutral-50)', 'text: var(--palette-neutral-900)', 'muted: var(--palette-neutral-650)', 'outline: var(--palette-neutral-200)',
  'outline-strong: var(--palette-neutral-500)', 'brand: var(--palette-green-700)', 'brand-hover: var(--palette-green-800)', 'on-brand: var(--palette-white)', 'focus: var(--palette-green-600)',
  'accent: var(--palette-green-100)', 'on-accent: var(--palette-green-850)', 'success: #17643d', 'success-bg: #e5f6ed', 'warning: #795000', 'warning-bg: #fff3d2', 'danger: #a5243a',
  'danger-bg: #fcebef', 'info: #1d5686', 'info-bg: #eaf2fc'].map(line => `      --color-${line}`).join('\n')}
      --shadow-sm: var(--shadow-light-sm)
   :root[data-theme="dark"]
      color-scheme: dark
${['canvas: #000000', 'surface: #141a12', 'text: #f2f7ef', 'muted: #b8c4b3', 'outline: #394434', 'outline-strong: #8c9b84', 'brand: #c5fa78', 'brand-hover: #dcff9c', 'on-brand: #17210d',
  'focus: #c5fa78', 'accent: #23341b', 'on-accent: #e0ffba', 'success: #8ae4ae', 'success-bg: #10271c', 'warning: #ffd484', 'warning-bg: #33260f', 'danger: #ff9aaa', 'danger-bg: #361820',
  'info: #9ccfff', 'info-bg: #14283b'].map(line => `      --color-${line}`).join('\n')}
`;
  assert.equal(validateTheme(legacy).format, 'legacy');
  assert.equal(hasErrors(validateTheme(legacy)), false);
  const { source, notes } = migrateLegacyTheme(legacy, { palette });
  const result = validateTheme(source, { palette });
  assert.equal(result.format, 'contract');
  assert.deepEqual(result.diagnostics, []);
  assert.equal(result.tokens.find(token => token.id === 'theme.light.brand.primary').value, 'var(--palette-green-700)');
  assert.equal(result.tokens.find(token => token.id === 'theme.dark.brand.primary').value, '#c5fa78');
  assert.ok(notes.some(note => note.includes('--shadow-sm')));
  assert.ok(!source.includes('--shadow'));
});

test('an edit replaces only the slice of its value: comments, spacing and order stay', () => {
  const source = replaceLine(specTheme, '   :root[data-theme="dark"]', '   # The dark theme follows.\n\n   :root[data-theme="dark"]');
  const session = new ThemeSession(source);
  const before = session.text;
  assert.equal(session.setToken('theme.light.brand.primary', '#ff0000').ok, true);
  const token = session.tokens().find(entry => entry.id === 'theme.light.brand.primary');
  assert.equal(session.text.slice(0, token.start), before.slice(0, token.start));
  assert.equal(session.text.slice(token.end), before.slice(token.start + '#6750a4'.length));
  assert.ok(session.text.includes('   # The dark theme follows.\n\n   :root[data-theme="dark"]'));
  assert.deepEqual(session.changes(), ['theme.light.brand.primary']);
  assert.equal(session.setToken('theme.light.brand.primary', 'red').ok, false);
  assert.equal(session.setToken('theme.light.brand.unknown', '#ffffff').ok, false);
});

test('import 3 edits, reset 1, copy: exactly the other 2 remain, and reset all restores the import byte for byte', () => {
  const source = specTheme.replace('Style Theme\n', 'Style Theme\n   # my comment, kept\n');
  const session = new ThemeSession(source);
  session.setToken('theme.light.brand.primary', '#112233');
  session.setToken('theme.dark.text.link', '#445566cc');
  session.setToken('theme.light.chart.color3', '#778899');
  assert.equal(session.changes().length, 3);
  assert.equal(session.resetToken('theme.dark.text.link').ok, true);
  const copied = session.copyAll();
  assert.equal(copied, session.text);
  const reread = new ThemeSession(copied).tokens();
  const original = new ThemeSession(source).tokens();
  const differing = reread.filter((token, index) => token.value !== original[index].value).map(token => token.id);
  assert.deepEqual(differing, ['theme.light.brand.primary', 'theme.light.chart.color3']);
  assert.ok(copied.includes('# my comment, kept'));
  session.resetAll();
  assert.equal(session.text, source);
  assert.equal(session.dirty, false);
});

test('a typo in the code keeps the text and the last valid tokens; fixing it brings the list back', () => {
  const session = new ThemeSession(specTheme);
  const broken = specTheme.replace('--color-brand-primary: #6750a4', '--color-brand-primary: #6750');
  session.setText(broken);
  assert.equal(session.text, broken);
  assert.equal(session.valid, false);
  assert.equal(session.tokens().length, 152);
  assert.equal(session.setToken('theme.light.text.link', '#000000').ok, false);
  session.setText(broken.replace('#6750\n', '#675012\n'));
  assert.equal(session.valid, true);
  assert.equal(session.tokens().find(token => token.id === 'theme.light.brand.primary').value, '#675012');
});

test('copying one color gives its declaration under its theme and names what a reference depends on', () => {
  const session = new ThemeSession(specTheme.replace('--color-text-link: #2563eb', '--color-text-link: var(--color-brand-primary)'));
  assert.deepEqual(session.copyItem('theme.light.brand.primary'), { ok: true, text: ':root, :root[data-theme="light"]\n   --color-brand-primary: #6750a4', dependsOn: [] });
  const link = session.copyItem('theme.light.text.link');
  assert.equal(link.text, ':root, :root[data-theme="light"]\n   --color-text-link: var(--color-brand-primary)');
  assert.deepEqual(link.dependsOn, ['--color-brand-primary']);
});

test('applying a palette keeps the state colors unless asked, and edits the same file in place', () => {
  const custom = specTheme.replace('--color-state-danger: #b91c1c', '--color-state-danger: #aa0000');
  const session = new ThemeSession(custom);
  const values = paletteTheme(palettes.find(entry => entry.id === 'forest'));
  const result = session.applyValues(values);
  assert.equal(result.ok, true);
  const tokens = session.tokens();
  for (const token of tokens.filter(entry => entry.group === 'state')) assert.equal(token.changed, false, token.id);
  assert.equal(tokens.find(token => token.id === 'theme.light.state.danger').value, '#aa0000');
  assert.equal(tokens.find(token => token.id === 'theme.light.brand.primary').value, values.light['--color-brand-primary']);
  session.applyValues(values, { includeFunctional: true });
  assert.equal(session.tokens().find(token => token.id === 'theme.light.state.danger').value, functionalDefaults.light.danger);
  assert.equal(validateTheme(session.text).format, 'contract');
});

test('the catalog has 32 complete palettes, 4 in each of 8 categories, all readable', () => {
  assert.equal(palettes.length, 32);
  assert.equal(new Set(palettes.map(entry => entry.id)).size, 32);
  assert.deepEqual(categories.map(category => palettes.filter(entry => entry.category === category).length), [4, 4, 4, 4, 4, 4, 4, 4]);
  for (const entry of palettes) {
    const theme = paletteTheme(entry);
    for (const scheme of ['light', 'dark']) {
      assert.equal(Object.keys(theme[scheme]).length, 76, entry.id);
      const failing = contrastReport(theme[scheme]).filter(item => !item.passes);
      assert.deepEqual(failing, [], `${entry.id} ${scheme}`);
    }
    // Each palette is a theme of its own, not one color repeated: brand and neutrals differ in both themes.
    assert.notEqual(theme.light['--color-brand-primary'], theme.light['--color-background-surface']);
    assert.equal(validateTheme(renderTheme(theme)).format, 'contract');
    assert.deepEqual(validateTheme(renderTheme(theme)).diagnostics, []);
  }
});

test('contrast, conversions and distance follow the references', () => {
  assert.equal(Math.round(contrast('#000000', '#ffffff') * 100) / 100, 21);
  assert.equal(Math.round(contrast('#767676', '#ffffff') * 100) / 100, 4.54);
  assert.equal(oklchToHex(hexToOklch('#6750a4')), '#6750a4');
  assert.equal(deltaE('#123456', '#123456'), 0);
  assert.ok(contrast('#00000080', '#ffffff') < 21);
});

test('suggestions are deterministic and follow the hue of the theme', () => {
  const values = scheme => Object.fromEntries(new ThemeSession(specTheme).tokens().filter(token => token.theme === scheme).map(token => [token.property, token.resolved]));
  const purple = { light: values('light'), dark: values('dark') };
  const first = rankPalettes(purple).map(entry => entry.palette.id);
  assert.deepEqual(rankPalettes(purple).map(entry => entry.palette.id), first);
  assert.equal(palettes.find(entry => entry.id === first[0]).category, 'purple');
  const site = new ThemeSession(officialTemplate, { palette });
  const green = rankPalettes({ light: site.values('light'), dark: site.values('dark') });
  assert.ok(['green', 'pastel', 'vibrant'].includes(green[0].palette.category), green[0].palette.id);
  assert.ok(green[0].reasons.some(reason => reason.key === 'brandHue'));
  const own = harmonize(purple);
  assert.ok(Math.abs(hexToOklch(own.light['--color-brand-primary']).h - hexToOklch('#6750a4').h) < 12);
});

test('a theme from one or two colors is complete and readable', () => {
  for (const colors of [['#e11d48'], ['#0ea5e9', '#f59e0b'], ['#111111'], ['#fef08a']]) {
    const theme = themeFromColors(...colors);
    for (const scheme of ['light', 'dark']) {
      assert.equal(Object.keys(theme[scheme]).length, 76);
      assert.deepEqual(contrastReport(theme[scheme]).filter(item => !item.passes), [], `${colors} ${scheme}`);
    }
  }
  assert.throws(() => themeFromColors('red'));
});

test('the preview only takes validated hex values and escapes its words', () => {
  const style = previewVariables({ '--color-brand-primary': '#123456', '--color-text-primary': 'red;background:url(x)' });
  assert.equal(style, '--color-brand-primary:#123456;--color-brand:#123456');
  const markup = previewMarkup(key => key === 'heading' ? '<img src=x onerror=alert(1)>' : key);
  assert.ok(!markup.includes('<img'));
  assert.ok(markup.includes('&lt;img'));
});

test('every language has every word', () => {
  const keys = Object.keys(dictionaries.en).sort();
  for (const [language, dictionary] of Object.entries(dictionaries)) assert.deepEqual(Object.keys(dictionary).sort(), keys, language);
  assert.equal(translator('pt-BR')('changes', { count: 3 }), '3 alterações');
  assert.equal(translator('xx')('editor'), 'Editor');
});

test('the parser reports where values start, so patches hit the right characters', () => {
  const { blocks } = parseTheme(specTheme);
  const entry = blocks[0].declarations.find(item => item.property === '--color-text-link');
  assert.equal(specTheme.slice(entry.start, entry.end), '#2563eb');
});

test('the package carries the contract and the template of the framework unchanged', { skip: !inRepository && 'the Core repository is not next to this one (set ALIENS_CORE_REPOSITORY)' }, () => {
  assert.equal(readFileSync(join(import.meta.dirname, 'contract.mjs'), 'utf8'), readFileSync(join(repository, 'tools', 'theme-contract.mjs'), 'utf8'));
  assert.equal(officialTemplate, readFileSync(join(repository, 'tools', 'starter', 'styles', 'settings', 'theme.style'), 'utf8'));
  assert.equal(officialPalette, readFileSync(join(repository, 'tools', 'starter', 'styles', 'settings', 'color-tokens.style'), 'utf8'));
});

test('the package adds no dependency (no Tailwind, nothing at runtime)', () => {
  const manifest = JSON.parse(readFileSync(join(import.meta.dirname, 'package.json'), 'utf8'));
  assert.equal(manifest.dependencies, undefined);
  assert.ok(!JSON.stringify(manifest).includes('tailwind'));
});

test('aliens-theme serves the editor files on 127.0.0.1 and nothing else', async t => {
  const port = 52000 + Math.floor(Math.random() * 1000);
  const child = spawn(process.execPath, [join(import.meta.dirname, 'bin', 'aliens-theme.mjs'), '--port', String(port)], { stdio: ['ignore', 'pipe', 'pipe'] });
  t.after(() => child.kill());
  await new Promise((resolve, reject) => {
    child.stdout.on('data', chunk => String(chunk).includes('http://localhost') && resolve());
    child.on('exit', code => reject(new Error(`exited with ${code}`)));
  });
  const page = await fetch(`http://127.0.0.1:${port}/`);
  assert.equal(page.status, 200);
  assert.match(await page.text(), /boot\.mjs/);
  assert.equal((await fetch(`http://127.0.0.1:${port}/studio.mjs`)).status, 200);
  assert.equal((await fetch(`http://127.0.0.1:${port}/package.json`)).status, 404);
  assert.equal((await fetch(`http://127.0.0.1:${port}/..%2f..%2f.config`)).status, 404);
});

test('generateTheme accepts any hue', () => {
  for (let hue = 0; hue < 360; hue += 30) {
    const theme = generateTheme({ brand: { h: hue, c: 0.15 }, accent: { h: hue, c: 0.05 }, neutral: { h: hue, c: 0.01 }, mood: 'default' });
    assert.deepEqual(contrastReport(theme.light).filter(item => !item.passes), [], `hue ${hue}`);
    assert.deepEqual(contrastReport(theme.dark).filter(item => !item.passes), [], `hue ${hue}`);
  }
});
