// The Theme editor in the browser: three tabs (Editor, Palettes, Suggestions) over one editing session, and a live
// preview they share. mountThemeStudio draws it inside any element; the Aliens site mounts it on its Theme page and
// bin/aliens-theme.mjs serves it on its own. It reads and writes nothing but the text in its code box: the person
// pastes a theme.style in, edits, and copies the result back by hand.
import { hasErrors, isFunctionalToken, isHexColor, maxThemeSource, migrateLegacyTheme, readPalette, themeGroups, tokenOfProperty } from './contract.mjs';
import { categories, contrastReport, paletteSwatches, paletteTheme, palettes } from './palettes.mjs';
import { escapeHtml as esc, previewCss, previewMarkup, previewVariables } from './preview.mjs';
import { ThemeSession } from './session.mjs';
import { harmonize, rankPalettes, themeFromColors, toneScale } from './suggest.mjs';
import { translator } from './i18n.mjs';
import { officialPalette, officialTemplate } from './template.mjs';

const css = `
.ts { --ts-page: var(--page, #ffffff); --ts-ink: var(--ink, #151515); --ts-muted: var(--muted, #595959); --ts-line: var(--line, #e5e5e5); --ts-line-strong: var(--line-strong, #cecece);
  --ts-hover: var(--hover, #f5f5f5); --ts-accent: var(--accent, #3e6b23); --ts-accent-soft: var(--accent-soft, #eef4e9); --ts-primary: var(--primary, #234217); --ts-on-primary: var(--primary-ink, #ffffff);
  --ts-danger: #b3261e; --ts-mono: var(--mono, ui-monospace, "SFMono-Regular", Consolas, monospace);
  display: grid; gap: 16px; color: var(--ts-ink); font-size: 0.875rem; min-width: 0; container: ts / inline-size; }
.ts *, .ts *::before, .ts *::after { box-sizing: border-box; }
.ts button, .ts input, .ts textarea, .ts select { font: inherit; color: inherit; }
.ts :focus-visible { outline: 2px solid var(--ts-accent); outline-offset: 2px; }
.ts-bar { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; justify-content: space-between; padding-bottom: 12px; border-bottom: 1px solid var(--ts-line); }
.ts-bar:has(> .ts-actions:only-child) { justify-content: flex-end; }
.ts-sidebar-tabs { display: grid; gap: 1px; }
.ts-tabs { display: inline-flex; gap: 2px; padding: 3px; border: 1px solid var(--ts-line); border-radius: 10px; background: var(--ts-hover); }
.ts-tab { border: 0; background: transparent; padding: 6px 14px; border-radius: 7px; cursor: pointer; color: var(--ts-muted); font-weight: 600; }
.ts-tab[aria-selected="true"] { background: var(--ts-page); color: var(--ts-ink); box-shadow: 0 1px 2px #0000001f; }
.ts-actions { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
.ts-status { font-size: 0.8rem; color: var(--ts-muted); padding: 0 6px; }
.ts-status[data-dirty="true"] { color: var(--ts-accent); font-weight: 600; }
.ts-button { display: inline-flex; gap: 6px; align-items: center; border: 1px solid var(--ts-line-strong); background: var(--ts-page); border-radius: 8px; padding: 6px 11px; cursor: pointer; white-space: nowrap; }
.ts-button:hover:not(:disabled) { background: var(--ts-hover); }
.ts-button:disabled { opacity: 0.45; cursor: not-allowed; }
.ts-button[data-kind="primary"] { background: var(--ts-primary); border-color: var(--ts-primary); color: var(--ts-on-primary); }
.ts-button[data-kind="primary"]:hover:not(:disabled) { filter: brightness(1.12); background: var(--ts-primary); }
.ts-button[data-confirm="true"] { border-color: var(--ts-danger); color: var(--ts-danger); }
.ts-icon { border: 1px solid transparent; background: transparent; border-radius: 6px; padding: 4px; cursor: pointer; color: var(--ts-muted); display: inline-grid; place-items: center; }
.ts-icon:hover:not(:disabled) { background: var(--ts-hover); color: var(--ts-ink); }
.ts-icon:disabled { opacity: 0.3; cursor: not-allowed; }
.ts-icon svg { width: 15px; height: 15px; }
.ts-panel[hidden] { display: none; }
.ts-banner { display: grid; gap: 8px; padding: 12px 14px; border: 1px solid var(--ts-line-strong); border-left: 3px solid var(--ts-accent); border-radius: 8px; background: var(--ts-accent-soft); }
.ts-banner strong { font-size: 0.9rem; }
.ts-banner p { margin: 0; color: var(--ts-ink); }
.ts-columns { display: grid; gap: 16px; grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr); align-items: start; }
@container ts (max-width: 900px) { .ts-columns { grid-template-columns: minmax(0, 1fr); } }
.ts-card { border: 1px solid var(--ts-line); border-radius: 10px; background: var(--ts-page); min-width: 0; }
.ts-card-head { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; justify-content: space-between; padding: 10px 12px; border-bottom: 1px solid var(--ts-line); }
.ts-card-head h3 { margin: 0; font-size: 0.85rem; font-family: var(--ts-mono); }
.ts-hint { margin: 0; padding: 8px 12px; color: var(--ts-muted); font-size: 0.78rem; border-bottom: 1px solid var(--ts-line); }
.ts .ts-code { display: block; width: 100%; min-height: 30rem; field-sizing: content; resize: none; border: 0; padding: 12px; font: 12.5px/1.55 var(--ts-mono); background: transparent; white-space: pre; overflow-x: auto; overflow-y: hidden; tab-size: 3; }
.ts-code:focus-visible { outline-offset: -2px; }
.ts-diagnostics { border-top: 1px solid var(--ts-line); }
.ts-diagnostics p { margin: 0; padding: 8px 12px; font-size: 0.8rem; color: var(--ts-muted); }
.ts-diagnostics p[data-ok="true"] { color: var(--ts-accent); font-weight: 600; }
.ts-diagnostics ul { list-style: none; margin: 0; padding: 0 0 6px; }
.ts-diagnostics button { display: grid; gap: 2px; width: 100%; text-align: left; border: 0; background: transparent; padding: 6px 12px; cursor: pointer; }
.ts-diagnostics button:hover { background: var(--ts-hover); }
.ts-diagnostics small { color: var(--ts-muted); font-family: var(--ts-mono); font-size: 0.72rem; }
.ts-diagnostics span { color: var(--ts-danger); }
.ts-diagnostics li[data-severity="warning"] span { color: #8a5a00; }
.ts-filters { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.ts-search { flex: 1 1 10rem; min-width: 0; border: 1px solid var(--ts-line-strong); border-radius: 8px; padding: 6px 10px; background: var(--ts-page); }
.ts-segment { display: inline-flex; border: 1px solid var(--ts-line-strong); border-radius: 8px; overflow: hidden; }
.ts-segment button { border: 0; background: var(--ts-page); padding: 5px 10px; cursor: pointer; color: var(--ts-muted); }
.ts-segment button + button { border-left: 1px solid var(--ts-line-strong); }
.ts-segment button[aria-pressed="true"] { background: var(--ts-ink); color: var(--ts-page); }
.ts-tokens { overflow: visible; }
.ts-group { border-bottom: 1px solid var(--ts-line); }
.ts-group summary { cursor: pointer; padding: 8px 12px; font-weight: 600; font-family: var(--ts-mono); font-size: 0.8rem; display: flex; justify-content: space-between; }
.ts-group summary small { color: var(--ts-muted); font-weight: 400; }
.ts-group ul { list-style: none; margin: 0; padding: 0 0 6px; }
.ts-token { display: grid; grid-template-columns: 22px minmax(0, 1fr) 30px minmax(5.5rem, 8.5rem) auto; gap: 8px; align-items: center; padding: 5px 12px; }
.ts-token:hover { background: var(--ts-hover); }
.ts-token[data-changed="true"] { box-shadow: inset 3px 0 0 var(--ts-accent); }
.ts-swatch { width: 22px; height: 22px; border-radius: 6px; border: 1px solid var(--ts-line-strong); background-image: linear-gradient(45deg, #ccc 25%, transparent 25%, transparent 75%, #ccc 75%), linear-gradient(45deg, #ccc 25%, transparent 25%, transparent 75%, #ccc 75%); background-size: 8px 8px; background-position: 0 0, 4px 4px; position: relative; overflow: hidden; }
.ts-swatch i { position: absolute; inset: 0; }
.ts-name { display: grid; min-width: 0; }
.ts-name code { font-family: var(--ts-mono); font-size: 0.76rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ts-name small { color: var(--ts-muted); font-size: 0.7rem; font-family: var(--ts-mono); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ts-name em { font-style: normal; color: var(--ts-accent); font-size: 0.68rem; font-weight: 600; }
.ts-picker { width: 30px; height: 26px; padding: 0; border: 1px solid var(--ts-line-strong); border-radius: 6px; background: var(--ts-page); cursor: pointer; }
.ts .ts-value { width: 100%; min-width: 0; border: 1px solid var(--ts-line-strong); border-radius: 6px; padding: 4px 7px; font: 12px var(--ts-mono); background: var(--ts-page); }
.ts-value[aria-invalid="true"] { border-color: var(--ts-danger); }
.ts-row-actions { display: inline-flex; }
.ts-empty { padding: 16px 12px; color: var(--ts-muted); margin: 0; }
.ts-preview { display: grid; gap: 12px; }
.ts-preview-head { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; justify-content: space-between; }
.ts-preview-head h3 { margin: 0; font-size: 0.95rem; }
.ts-preview-layout { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr) 15.5rem; align-items: start; }
@container ts (max-width: 900px) { .ts-preview-layout { grid-template-columns: minmax(0, 1fr); } }
.ts-contrast { list-style: none; margin: 0; padding: 0; display: grid; gap: 4px; font-size: 0.74rem; }
.ts-contrast li { display: grid; grid-template-columns: 1fr auto; gap: 6px; padding: 5px 8px; border-radius: 6px; background: var(--ts-hover); }
.ts-contrast code { font-family: var(--ts-mono); font-size: 0.68rem; overflow-wrap: anywhere; }
.ts-contrast b { font-variant-numeric: tabular-nums; }
.ts-contrast li[data-pass="false"] { background: color-mix(in srgb, var(--ts-danger) 12%, transparent); }
.ts-contrast li[data-pass="false"] b { color: var(--ts-danger); }
.ts-gallery { display: grid; gap: 10px; grid-template-columns: repeat(auto-fill, minmax(12.5rem, 1fr)); }
.ts-palette { display: grid; gap: 8px; text-align: left; padding: 10px; border: 1px solid var(--ts-line); border-radius: 10px; background: var(--ts-page); cursor: pointer; }
.ts-palette:hover { border-color: var(--ts-line-strong); }
.ts-palette[aria-pressed="true"] { border-color: var(--ts-accent); box-shadow: 0 0 0 2px color-mix(in srgb, var(--ts-accent) 30%, transparent); }
.ts-palette strong { font-size: 0.85rem; }
.ts-palette small { color: var(--ts-muted); font-size: 0.72rem; }
.ts-strip { display: grid; grid-template-columns: repeat(7, 1fr); height: 16px; border-radius: 5px; overflow: hidden; border: 1px solid var(--ts-line); }
.ts-chips { display: flex; flex-wrap: wrap; gap: 6px; }
.ts-chip { border: 1px solid var(--ts-line-strong); background: var(--ts-page); border-radius: 999px; padding: 3px 10px; cursor: pointer; font-size: 0.78rem; }
.ts-chip[aria-pressed="true"] { background: var(--ts-ink); color: var(--ts-page); border-color: var(--ts-ink); }
.ts-selection { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; justify-content: space-between; padding: 10px 12px; border: 1px solid var(--ts-line); border-radius: 10px; background: var(--ts-hover); }
.ts-selection label { display: inline-flex; gap: 6px; align-items: center; font-size: 0.8rem; }
.ts-muted { color: var(--ts-muted); margin: 0; font-size: 0.8rem; }
.ts-section { display: grid; gap: 10px; }
.ts-section h3 { margin: 0; font-size: 0.95rem; }
.ts-suggestions { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
.ts-suggestion { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 10px; align-items: center; padding: 10px 12px; border: 1px solid var(--ts-line); border-radius: 10px; }
.ts-suggestion[data-selected="true"] { border-color: var(--ts-accent); }
.ts-suggestion header { display: flex; gap: 8px; align-items: baseline; flex-wrap: wrap; }
.ts-compare { display: grid; grid-template-columns: auto 1fr; gap: 4px 8px; align-items: center; font-size: 0.7rem; color: var(--ts-muted); margin-top: 6px; }
.ts-reasons { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 6px; }
.ts-reasons span { font-size: 0.7rem; padding: 2px 7px; border-radius: 999px; background: var(--ts-hover); color: var(--ts-ink); }
.ts-reasons span[data-warn="true"] { background: color-mix(in srgb, var(--ts-danger) 14%, transparent); }
.ts-generator { display: flex; flex-wrap: wrap; gap: 12px; align-items: end; }
.ts-generator label { display: grid; gap: 4px; font-size: 0.78rem; color: var(--ts-muted); }
.ts-generator input[type="color"] { width: 3.2rem; height: 2rem; border: 1px solid var(--ts-line-strong); border-radius: 6px; padding: 0; background: var(--ts-page); }
.ts-tones { display: grid; grid-template-columns: repeat(11, 1fr); height: 22px; border-radius: 6px; overflow: hidden; border: 1px solid var(--ts-line); }
.ts-migration { display: grid; gap: 10px; grid-template-columns: repeat(2, minmax(0, 1fr)); }
@container ts (max-width: 900px) { .ts-migration { grid-template-columns: minmax(0, 1fr); } }
.ts-migration pre { margin: 0; overflow-x: auto; padding: 10px; font: 11.5px/1.5 var(--ts-mono); border: 1px solid var(--ts-line); border-radius: 8px; background: var(--ts-page); }
.ts-live { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
.ts-toast { min-height: 1.2em; font-size: 0.8rem; color: var(--ts-accent); font-weight: 600; }
${previewCss}`;

const icons = {
  copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  reset: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>'
};
const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
const categoryKey = category => `category${category[0].toUpperCase()}${category.slice(1)}`;
const reasonKey = key => `reason${key[0].toUpperCase()}${key.slice(1)}`;

async function writeClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = Object.assign(document.createElement('textarea'), { value: text });
    area.setAttribute('readonly', '');
    area.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
    document.body.append(area);
    area.select();
    let done = false;
    try { done = document.execCommand('copy'); } catch { done = false; }
    area.remove();
    return done;
  }
}

/**
 * Draws the Theme editor inside root.
 * @param {HTMLElement} container
 * @param {{ language?: string, source?: string, palette?: Record<string, string>, session?: ThemeSession, tab?: string, tabsContainer?: HTMLElement | null }} [options] session reuses a session, to redraw in another language
 */
export function mountThemeStudio(container, options = {}) {
  // A fresh element each time, so drawing again (another language) never stacks listeners on the old one.
  const root = document.createElement('div');
  container.replaceChildren(root);
  const t = translator(options.language ?? document.documentElement.lang ?? 'en');
  const palette = options.palette ?? readPalette(officialPalette);
  const session = options.session ?? new ThemeSession(options.source ?? officialTemplate, { palette });
  const tabs = ['editor', 'palettes', 'suggestions'];
  const state = {
    tab: tabs.includes(options.tab) ? options.tab : 'editor', scheme: document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light', view: 'after', listTheme: 'light', filter: '',
    category: 'all', search: '', selectedPalette: null, candidate: null, includeFunctional: false, showAll: false, first: '#6750a4', second: '#e8def8', useSecond: false,
    migration: null, migratedFrom: null
  };
  const prefix = `ts${Math.random().toString(36).slice(2, 8)}`;
  if (!document.getElementById('aliens-theme-studio-css')) document.head.insertAdjacentHTML('beforeend', `<style id="aliens-theme-studio-css">${css}</style>`);

  const tabsHost = options.tabsContainer ? document.createElement('div') : null;
  if (tabsHost) {
    tabsHost.className = 'ts-sidebar-tabs';
    tabsHost.setAttribute('role', 'tablist');
    tabsHost.setAttribute('aria-label', t('tabs'));
    tabsHost.innerHTML = tabs.map(tab => `<button class="theme-docs-nav-link" type="button" role="tab" id="${prefix}-tab-${tab}" aria-controls="${prefix}-panel-${tab}" data-tab="${tab}">${esc(t(tab))}</button>`).join('');
    options.tabsContainer.replaceChildren(tabsHost);
  }
  const inlineTabs = tabsHost ? '' : `<div class="ts-tabs" role="tablist" aria-label="${esc(t('tabs'))}">
      ${tabs.map(tab => `<button class="ts-tab" role="tab" id="${prefix}-tab-${tab}" aria-controls="${prefix}-panel-${tab}" data-tab="${tab}">${esc(t(tab))}</button>`).join('')}
    </div>`;
  root.innerHTML = `<div class="ts">
  <div class="ts-bar">
    ${inlineTabs}
    <div class="ts-actions">
      <span class="ts-status" data-status></span>
      <button class="ts-button" type="button" data-ts-action="undo">${esc(t('undo'))}</button>
      <button class="ts-button" type="button" data-ts-action="template">${esc(t('template'))}</button>
      <button class="ts-button" type="button" data-ts-action="reset-all">${icon('reset')}<span>${esc(t('resetAll'))}</span></button>
      <button class="ts-button" type="button" data-kind="primary" data-ts-action="copy-all">${icon('copy')}<span>${esc(t('copyAll'))}</span></button>
    </div>
  </div>
  <div class="ts-toast" data-toast role="status" aria-live="polite"></div>
  <div data-banner></div>
  <section class="ts-panel" role="tabpanel" id="${prefix}-panel-editor" aria-labelledby="${prefix}-tab-editor" data-panel="editor">
    <div class="ts-columns">
      <div class="ts-card">
        <div class="ts-card-head"><h3><label for="${prefix}-code">${esc(t('code'))}</label></h3></div>
        <p class="ts-hint" id="${prefix}-hint">${esc(t('codeHint'))}</p>
        <textarea class="ts-code" id="${prefix}-code" spellcheck="false" autocomplete="off" autocapitalize="off" wrap="off" aria-describedby="${prefix}-hint" data-code></textarea>
        <div class="ts-diagnostics" data-diagnostics aria-live="polite"></div>
      </div>
      <div class="ts-card">
        <div class="ts-card-head">
          <h3>${esc(t('tokens'))}</h3>
          <div class="ts-filters">
            <input class="ts-search" type="search" placeholder="${esc(t('filter'))}" aria-label="${esc(t('filter'))}" data-ts-filter>
            <div class="ts-segment" role="group" aria-label="${esc(t('theme'))}" data-list-themes></div>
          </div>
        </div>
        <div class="ts-tokens" data-tokens></div>
      </div>
    </div>
  </section>
  <section class="ts-panel" role="tabpanel" id="${prefix}-panel-palettes" aria-labelledby="${prefix}-tab-palettes" data-panel="palettes" hidden>
    <div class="ts-section">
      <div class="ts-filters">
        <input class="ts-search" type="search" placeholder="${esc(t('search'))}" aria-label="${esc(t('search'))}" data-palette-search>
        <span class="ts-muted" data-palette-count></span>
      </div>
      <div class="ts-chips" role="group" aria-label="${esc(t('palettes'))}" data-categories></div>
      <div class="ts-gallery" data-gallery></div>
    </div>
  </section>
  <section class="ts-panel" role="tabpanel" id="${prefix}-panel-suggestions" aria-labelledby="${prefix}-tab-suggestions" data-panel="suggestions" hidden>
    <div class="ts-columns">
      <div class="ts-section">
        <h3>${esc(t('fromTheme'))}</h3>
        <p class="ts-muted">${esc(t('fromThemeLead'))}</p>
        <ul class="ts-suggestions" data-suggestions></ul>
        <div><button class="ts-button" type="button" data-ts-action="toggle-all"></button></div>
      </div>
      <div class="ts-section">
        <h3>${esc(t('fromColors'))}</h3>
        <p class="ts-muted">${esc(t('fromColorsBody'))}</p>
        <div class="ts-generator">
          <label>${esc(t('firstColor'))}<input type="color" data-first value="${state.first}"></label>
          <label>${esc(t('secondColor'))}<input type="color" data-second value="${state.second}" disabled></label>
          <label style="display:inline-flex;gap:6px;align-items:center;flex-direction:row"><input type="checkbox" data-use-second>${esc(t('useSecond'))}</label>
          <button class="ts-button" type="button" data-ts-action="generate">${esc(t('generate'))}</button>
        </div>
        <p class="ts-muted">${esc(t('tones'))}</p>
        <div class="ts-tones" data-tones aria-hidden="true"></div>
        <ul class="ts-suggestions" data-generated></ul>
      </div>
    </div>
  </section>
  <div class="ts-selection" data-selection hidden></div>
  <section class="ts-card ts-preview" style="padding:12px" aria-label="${esc(t('preview'))}">
    <div class="ts-preview-head">
      <h3>${esc(t('preview'))}</h3>
      <div class="ts-filters">
        <div class="ts-segment" role="group" aria-label="${esc(t('theme'))}" data-scheme>
          <button type="button" data-value="light">${esc(t('light'))}</button><button type="button" data-value="dark">${esc(t('dark'))}</button>
        </div>
        <div class="ts-segment" role="group" aria-label="${esc(t('before'))} / ${esc(t('after'))}" data-ts-view>
          <button type="button" data-value="before">${esc(t('before'))}</button><button type="button" data-value="after">${esc(t('after'))}</button>
        </div>
      </div>
    </div>
    <div class="ts-preview-layout">
      <div class="tsp" data-preview>${previewMarkup(t)}</div>
      <div class="ts-section"><strong>${esc(t('contrast'))}</strong><ul class="ts-contrast" data-contrast></ul></div>
    </div>
  </section>
</div>`;

  const $ = selector => root.querySelector(selector);
  const code = /** @type {HTMLTextAreaElement} */ ($('[data-code]'));
  const toast = $('[data-toast]');
  let toastTimer = 0;
  const say = message => {
    toast.textContent = message;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.textContent = ''; }, 3500);
  };

  // ---- Values for the preview and the suggestions.
  const both = which => ({ light: session.values('light', which), dark: session.values('dark', which) });
  const merged = (scheme, values) => {
    const current = session.values(scheme);
    const result = { ...current };
    for (const [property, value] of Object.entries(values[scheme] ?? {})) {
      if (!state.includeFunctional && isFunctionalToken(tokenOfProperty(property) ?? { group: '' })) continue;
      result[property] = value;
    }
    return result;
  };
  const shown = () => {
    if (state.candidate) return state.view === 'before' ? session.values(state.scheme) : merged(state.scheme, state.candidate.values);
    if (state.view === 'before' && session.originalResult.format === 'contract') return session.values(state.scheme, 'original');
    return session.values(state.scheme);
  };

  // ---- Drawing.
  function renderStatus() {
    const count = session.changes().length;
    const status = $('[data-status]');
    status.dataset.dirty = String(session.dirty);
    status.textContent = !session.dirty ? t('noChanges') : count === 1 ? t('changeOne') : count ? t('changes', { count }) : t('changes', { count: '±' });
    $('[data-ts-action="reset-all"]').disabled = !session.dirty;
    $('[data-ts-action="undo"]').disabled = !session.history.length;
  }

  function renderDiagnostics() {
    const box = $('[data-diagnostics]');
    const list = session.diagnostics;
    if (session.format === 'legacy') { box.innerHTML = ''; return; }
    if (!list.length) { box.innerHTML = `<p data-ok="true">${esc(t('noProblems'))}</p>`; return; }
    const errors = list.filter(entry => entry.severity === 'error').length;
    box.innerHTML = `<p>${esc(errors === 1 ? t('problemOne') : t('problems', { count: errors }))}${session.lastValid ? ` · ${esc(t('lastValid'))}` : ''}</p><ul>${list.slice(0, 60).map(entry =>
      `<li data-severity="${esc(entry.severity)}"><button type="button" data-line="${entry.line}" data-column="${entry.column}"><small>${esc(t('line', { line: entry.line, column: entry.column }))}</small><span>${esc(entry.message)}</span></button></li>`).join('')}</ul>`;
  }

  function renderBanner() {
    const banner = $('[data-banner]');
    if (state.migration) {
      banner.innerHTML = `<div class="ts-banner"><strong>${esc(t('migrate'))}</strong>
        <div class="ts-migration"><div><p class="ts-muted">${esc(t('original'))}</p><pre>${esc(session.text)}</pre></div><div><p class="ts-muted">${esc(t('migrated'))}</p><pre>${esc(state.migration.source)}</pre></div></div>
        ${state.migration.notes.length ? `<p class="ts-muted">${esc(t('migrateNotes'))}: ${esc(state.migration.notes.join(' · '))}</p>` : ''}
        <div class="ts-actions"><button class="ts-button" data-kind="primary" type="button" data-ts-action="migrate-apply">${esc(t('migrateApply'))}</button><button class="ts-button" type="button" data-ts-action="migrate-cancel">${esc(t('migrateCancel'))}</button></div></div>`;
    } else if (session.format === 'legacy') {
      banner.innerHTML = `<div class="ts-banner"><strong>${esc(t('legacyTitle'))}</strong><p>${esc(t('legacyBody'))}</p><div><button class="ts-button" type="button" data-ts-action="migrate">${esc(t('migrate'))}</button></div></div>`;
    } else banner.innerHTML = '';
  }

  function renderListThemes() {
    const themes = session.themes();
    if (!themes.includes(state.listTheme)) state.listTheme = themes[0] ?? 'light';
    $('[data-list-themes]').innerHTML = themes.map(name => `<button type="button" data-value="${esc(name)}" aria-pressed="${name === state.listTheme}">${esc(name)}</button>`).join('');
  }

  function rowHtml(token) {
    const name = `theme.${token.theme}.${token.group}.${token.name}`;
    const picker = token.resolved ? token.resolved.slice(0, 7) : '#000000';
    return `<li class="ts-token" data-id="${esc(token.id)}" data-changed="${token.changed}">
      <span class="ts-swatch" aria-hidden="true"><i style="background:${token.resolved ?? 'transparent'}"></i></span>
      <span class="ts-name"><code title="${esc(name)}">${esc(name)}</code><small>${esc(token.property)}</small><em data-changed-label ${token.changed ? '' : 'hidden'}>${esc(t('changed'))}</em></span>
      <input class="ts-picker" type="color" value="${picker}" aria-label="${esc(t('picker', { name }))}" data-picker>
      <input class="ts-value" type="text" value="${esc(token.value)}" aria-label="${esc(t('value', { name }))}" spellcheck="false" autocomplete="off" data-value>
      <span class="ts-row-actions">
        <button class="ts-icon" type="button" data-ts-action="copy-item" aria-label="${esc(t('copyItem', { name }))}" title="${esc(t('copyItem', { name }))}">${icon('copy')}</button>
        <button class="ts-icon" type="button" data-ts-action="reset-item" aria-label="${esc(t('resetItem', { name }))}" title="${esc(t('resetItem', { name }))}" ${token.changed && token.original !== undefined ? '' : 'disabled'}>${icon('reset')}</button>
      </span></li>`;
  }

  function renderTokens() {
    const box = $('[data-tokens]');
    const query = state.filter.trim().toLowerCase();
    const tokens = session.tokens().filter(token => token.theme === state.listTheme &&
      (!query || token.id.toLowerCase().includes(query) || token.property.includes(query) || token.value.toLowerCase().includes(query)));
    if (!tokens.length) { box.innerHTML = `<p class="ts-empty">${esc(session.lastValid ? t('empty') : t('fixFirst'))}</p>`; return; }
    const open = new Set([...box.querySelectorAll('details')].filter(element => !element.open).map(element => element.dataset.group));
    box.innerHTML = themeGroups.map(({ group }) => {
      const rows = tokens.filter(token => token.group === group);
      if (!rows.length) return '';
      return `<details class="ts-group" data-group="${group}" ${open.has(group) ? '' : 'open'}><summary>${group}<small>${rows.length}</small></summary><ul>${rows.map(rowHtml).join('')}</ul></details>`;
    }).join('');
  }

  // Updates the rows in place, so a field being typed in keeps its focus and caret.
  function updateTokens() {
    const rows = new Map([...root.querySelectorAll('.ts-token')].map(row => [row.dataset.id, row]));
    const tokens = session.tokens().filter(token => token.theme === state.listTheme);
    if (tokens.length !== rows.size && !state.filter) return renderTokens();
    for (const token of tokens) {
      const row = rows.get(token.id);
      if (!row) continue;
      row.dataset.changed = String(token.changed);
      row.querySelector('.ts-swatch i').style.background = token.resolved ?? 'transparent';
      row.querySelector('[data-changed-label]').hidden = !token.changed;
      row.querySelector('[data-ts-action="reset-item"]').disabled = !(token.changed && token.original !== undefined);
      const field = row.querySelector('[data-value]');
      if (document.activeElement !== field) { field.value = token.value; field.removeAttribute('aria-invalid'); }
      const picker = row.querySelector('[data-picker]');
      if (document.activeElement !== picker && token.resolved) picker.value = token.resolved.slice(0, 7);
    }
  }

  function renderPreview() {
    const values = shown();
    $('[data-preview]').setAttribute('style', previewVariables(values));
    for (const button of root.querySelectorAll('[data-scheme] button')) button.setAttribute('aria-pressed', String(button.dataset.value === state.scheme));
    for (const button of root.querySelectorAll('[data-ts-view] button')) button.setAttribute('aria-pressed', String(button.dataset.value === state.view));
    $('[data-contrast]').innerHTML = contrastReport(values).map(entry => `<li data-pass="${entry.passes}" title="${esc(entry.passes ? t('passes') : t('fails', { required: entry.required }))}">
      <code>${esc(entry.foreground.replace('--color-', ''))} / ${esc(entry.background.replace('--color-', ''))}</code><b>${entry.ratio.toFixed(2)}${entry.passes ? '' : ' ✕'}</b></li>`).join('');
  }

  function renderSelection() {
    const box = $('[data-selection]');
    if (!state.candidate || state.tab === 'editor') { box.hidden = true; return; }
    box.hidden = false;
    box.innerHTML = `<strong>${esc(state.candidate.label)}</strong>
      <label><input type="checkbox" data-include-functional ${state.includeFunctional ? 'checked' : ''}>${esc(t('includeFunctional'))}</label>
      <button class="ts-button" data-kind="primary" type="button" data-ts-action="apply" ${session.valid ? '' : 'disabled'}>${esc(t('apply'))}</button>`;
  }

  const strip = colors => `<span class="ts-strip" aria-hidden="true">${colors.map(color => `<i style="background:${color}"></i>`).join('')}</span>`;

  function renderPalettes() {
    $('[data-categories]').innerHTML = ['all', ...categories].map(category =>
      `<button class="ts-chip" type="button" data-category="${category}" aria-pressed="${state.category === category}">${esc(category === 'all' ? t('all') : t(categoryKey(category)))}</button>`).join('');
    const query = state.search.trim().toLowerCase();
    const list = palettes.filter(entry => (state.category === 'all' || entry.category === state.category) &&
      (!query || entry.name.toLowerCase().includes(query) || entry.tags.some(tag => tag.includes(query)) || t(categoryKey(entry.category)).toLowerCase().includes(query)));
    $('[data-palette-count]').textContent = t('showing', { count: list.length, total: palettes.length });
    $('[data-gallery]').innerHTML = list.length ? list.map(entry => {
      const swatches = paletteSwatches(entry);
      return `<button class="ts-palette" type="button" data-palette="${esc(entry.id)}" aria-pressed="${state.selectedPalette === entry.id}">
        <strong>${esc(entry.name)}</strong><small>${esc(t(categoryKey(entry.category)))} · ${esc(entry.tags.join(', '))}</small>
        ${strip(swatches.light)}${strip(swatches.dark)}</button>`;
    }).join('') : `<p class="ts-empty">${esc(t('empty'))}</p>`;
  }

  const suggestionHtml = (id, label, values, reasons, current) => {
    const keys = ['--color-brand-primary', '--color-brand-accent', '--color-background-surface', '--color-text-primary', '--color-chart-2', '--color-chart-3', '--color-chart-4'];
    return `<li class="ts-suggestion" data-selected="${state.candidate?.id === id}">
      <div><header><strong>${esc(label)}</strong></header>
        <div class="ts-compare"><span>${esc(t('before'))}</span>${strip(keys.map(key => current.light[key] ?? 'transparent'))}<span>${esc(t('after'))}</span>${strip(keys.map(key => values.light[key]))}<span></span>${strip(keys.map(key => values.dark[key]))}</div>
        <div class="ts-reasons">${reasons.map(reason => `<span data-warn="${reason.key === 'contrastWarn'}">${esc(t(reasonKey(reason.key), reason.values))}</span>`).join('')}</div></div>
      <button class="ts-button" type="button" data-suggestion="${esc(id)}">${esc(t('compare'))}</button></li>`;
  };

  let suggestionCache = new Map();
  function renderSuggestions() {
    const list = $('[data-suggestions]');
    const current = both('current');
    const toggle = $('[data-ts-action="toggle-all"]');
    suggestionCache = new Map();
    if (!current.light['--color-brand-primary'] || !current.dark['--color-brand-primary']) {
      list.innerHTML = `<li class="ts-empty">${esc(t('fixFirst'))}</li>`;
      toggle.hidden = true;
    } else {
      const ranked = rankPalettes(current);
      const own = harmonize(current);
      suggestionCache.set('harmonize', { label: t('harmonize'), values: own });
      for (const entry of ranked) suggestionCache.set(entry.palette.id, { label: entry.palette.name, values: entry.values });
      const shownList = state.showAll ? ranked : ranked.slice(0, 5);
      list.innerHTML = suggestionHtml('harmonize', t('harmonize'), own, [{ key: 'brandHue', values: { degrees: 0 } }, { key: 'contrastAA', values: {} }], current) +
        shownList.map(entry => suggestionHtml(entry.palette.id, entry.palette.name, entry.values, entry.reasons, current)).join('');
      toggle.hidden = ranked.length <= 5;
      toggle.textContent = state.showAll ? t('showTop') : t('showAll', { count: ranked.length });
    }
    const first = state.first;
    $('[data-tones]').innerHTML = toneScale(first).map(step => `<i style="background:${step.hex}"></i>`).join('');
    const generated = state.generated;
    $('[data-generated]').innerHTML = generated ? suggestionHtml('generated', generated.label, generated.values, [{ key: 'contrastAA', values: {} }], current) : '';
  }

  function renderTabs() {
    const tabScope = tabsHost ?? root;
    for (const button of tabScope.querySelectorAll('[data-tab]')) {
      const selected = button.dataset.tab === state.tab;
      button.setAttribute('aria-selected', String(selected));
      button.tabIndex = selected ? 0 : -1;
    }
    for (const panel of root.querySelectorAll('[data-panel]')) panel.hidden = panel.dataset.panel !== state.tab;
    if (state.tab === 'palettes') renderPalettes();
    if (state.tab === 'suggestions') renderSuggestions();
    renderSelection();
  }

  function resizeCode() {
    code.style.height = 'auto';
    if (code.scrollHeight) code.style.height = `${code.scrollHeight}px`;
  }

  function syncCode() {
    if (code.value === session.text) { resizeCode(); return; }
    const { selectionStart, selectionEnd, scrollTop, scrollLeft } = code;
    code.value = session.text;
    resizeCode();
    if (document.activeElement === code) code.setSelectionRange(Math.min(selectionStart, code.value.length), Math.min(selectionEnd, code.value.length));
    code.scrollTop = scrollTop;
    code.scrollLeft = scrollLeft;
  }

  function refresh({ tokens = 'update' } = {}) {
    syncCode();
    renderStatus();
    renderDiagnostics();
    renderBanner();
    if (tokens === 'full') { renderListThemes(); renderTokens(); } else updateTokens();
    renderPreview();
    if (state.tab !== 'editor') renderTabs();
  }

  // ---- Events.
  root.addEventListener('click', async event => {
    const target = /** @type {HTMLElement} */ (event.target).closest('button');
    if (!target || !root.contains(target)) return;
    if (target.dataset.tab) {
      state.tab = target.dataset.tab;
      if (state.tab === 'editor') state.candidate = null;
      renderTabs();
      renderPreview();
      return;
    }
    if (target.closest('[data-scheme]')) { state.scheme = target.dataset.value; renderPreview(); return; }
    if (target.closest('[data-ts-view]')) { state.view = target.dataset.value; renderPreview(); return; }
    if (target.closest('[data-list-themes]')) { state.listTheme = target.dataset.value; renderListThemes(); renderTokens(); return; }
    if (target.dataset.category) { state.category = target.dataset.category; renderPalettes(); return; }
    if (target.dataset.palette) {
      const entry = palettes.find(item => item.id === target.dataset.palette);
      state.selectedPalette = entry.id;
      state.candidate = { id: entry.id, label: entry.name, values: paletteTheme(entry) };
      state.view = 'after';
      renderPalettes();
      renderSelection();
      renderPreview();
      return;
    }
    if (target.dataset.suggestion) {
      const id = target.dataset.suggestion;
      const found = id === 'generated' ? state.generated : suggestionCache.get(id);
      if (!found) return;
      state.candidate = { id, label: found.label, values: found.values };
      state.view = 'after';
      renderSuggestions();
      renderSelection();
      renderPreview();
      return;
    }
    if (target.dataset.line) {
      const line = Number(target.dataset.line);
      const column = Number(target.dataset.column);
      const offset = code.value.split('\n').slice(0, line - 1).reduce((sum, text) => sum + text.length + 1, 0) + column - 1;
      code.focus();
      code.setSelectionRange(offset, offset);
      code.scrollTop = Math.max(0, (line - 4) * 19.4);
      return;
    }
    const row = target.closest('.ts-token');
    switch (target.dataset.tsAction) {
      case 'copy-all': {
        const ok = await writeClipboard(session.copyAll());
        say(ok ? t('copied') : t('copyFailed'));
        renderStatus();
        break;
      }
      case 'copy-item': {
        const result = session.copyItem(row.dataset.id);
        if (!result.ok) { say(result.error); break; }
        const ok = await writeClipboard(result.text);
        say(ok ? `${t('copied')}${result.dependsOn.length ? ` · ${t('depends', { list: result.dependsOn.join(', ') })}` : ''}` : t('copyFailed'));
        break;
      }
      case 'reset-item': {
        const result = session.resetToken(row.dataset.id);
        if (!result.ok) say(result.error);
        refresh();
        break;
      }
      case 'reset-all': {
        if (session.uncopied && target.dataset.confirm !== 'true') {
          target.dataset.confirm = 'true';
          target.querySelector('span').textContent = t('confirmReset');
          setTimeout(() => { target.dataset.confirm = 'false'; target.querySelector('span').textContent = t('resetAll'); }, 5000);
          break;
        }
        target.dataset.confirm = 'false';
        target.querySelector('span').textContent = t('resetAll');
        session.resetAll();
        state.candidate = null;
        refresh({ tokens: 'full' });
        break;
      }
      case 'undo':
        session.undo();
        refresh({ tokens: 'full' });
        break;
      case 'template': {
        if (session.dirty && session.uncopied && target.dataset.confirm !== 'true') {
          target.dataset.confirm = 'true';
          target.textContent = t('templateConfirm');
          setTimeout(() => { target.dataset.confirm = 'false'; target.textContent = t('template'); }, 5000);
          break;
        }
        target.dataset.confirm = 'false';
        target.textContent = t('template');
        session.import(officialTemplate);
        state.candidate = null;
        state.migration = null;
        refresh({ tokens: 'full' });
        break;
      }
      case 'migrate':
        try {
          state.migration = migrateLegacyTheme(session.text, { palette });
        } catch (error) { say(error.message); }
        renderBanner();
        break;
      case 'migrate-apply':
        state.migratedFrom = session.text;
        session.import(state.migration.source);
        state.migration = null;
        refresh({ tokens: 'full' });
        break;
      case 'migrate-cancel':
        state.migration = null;
        renderBanner();
        break;
      case 'toggle-all':
        state.showAll = !state.showAll;
        renderSuggestions();
        break;
      case 'generate':
        try {
          const values = themeFromColors(state.first, state.useSecond ? state.second : undefined);
          state.generated = { label: `${t('generate')}: ${state.first}${state.useSecond ? ` + ${state.second}` : ''}`, values };
          state.candidate = { id: 'generated', label: state.generated.label, values };
          state.view = 'after';
        } catch (error) { say(error.message); }
        renderSuggestions();
        renderSelection();
        renderPreview();
        break;
      case 'apply': {
        if (!state.candidate) break;
        const result = session.applyValues(state.candidate.values, { includeFunctional: state.includeFunctional });
        if (!result.ok) { say(result.error); break; }
        say(result.changed ? t('applied', { count: result.changed }) : t('nothingApplied'));
        state.candidate = null;
        state.selectedPalette = null;
        state.view = 'after';
        refresh({ tokens: 'full' });
        renderTabs();
        break;
      }
    }
  });

  function selectTab(nextTab, { scroll = false } = {}) {
    state.tab = nextTab;
    if (state.tab === 'editor') state.candidate = null;
    renderTabs();
    renderPreview();
    if (scroll) {
      const rect = container.getBoundingClientRect();
      if (rect.top < 0 || rect.top > window.innerHeight * 0.65) {
        (container.closest('section') ?? container).scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }

  function onTabKeydown(event) {
    const tab = /** @type {HTMLElement} */ (event.target).closest?.('[role="tab"]');
    if (!tab || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const index = tabs.indexOf(tab.dataset.tab);
    const delta = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : -1;
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (index + delta + tabs.length) % tabs.length;
    selectTab(tabs[next], { scroll: Boolean(tabsHost) });
    (tabsHost ?? root).querySelector(`[data-tab="${state.tab}"]`)?.focus();
  }

  if (tabsHost) {
    tabsHost.addEventListener('click', event => {
      const target = /** @type {HTMLElement} */ (event.target).closest?.('button[data-tab]');
      if (!target || !tabsHost.contains(target)) return;
      selectTab(target.dataset.tab, { scroll: true });
    });
    tabsHost.addEventListener('keydown', onTabKeydown);
  }

  root.addEventListener('keydown', onTabKeydown);

  // Pasting over the whole text imports a file: it becomes the snapshot the resets go back to.
  code.addEventListener('paste', event => {
    const pasted = event.clipboardData?.getData('text/plain');
    if (pasted === undefined) return;
    const whole = code.selectionStart === 0 && code.selectionEnd === code.value.length;
    if (!whole && code.value.trim()) return;
    event.preventDefault();
    if (pasted.length > maxThemeSource) { say(t('tooLarge', { size: maxThemeSource })); return; }
    session.import(pasted);
    state.candidate = null;
    state.migration = null;
    state.migratedFrom = null;
    code.value = session.text;
    refresh({ tokens: 'full' });
  });
  let typing = 0;
  code.addEventListener('input', () => {
    resizeCode();
    clearTimeout(typing);
    typing = setTimeout(() => {
      const result = session.setText(code.value);
      if (!result.ok) { say(result.error); return; }
      refresh({ tokens: session.themes().join('') === $('[data-list-themes]').textContent ? 'update' : 'full' });
    }, 120);
  });

  root.addEventListener('input', event => {
    const target = /** @type {HTMLInputElement} */ (event.target);
    if (target.matches('[data-ts-filter]')) { state.filter = target.value; renderTokens(); return; }
    if (target.matches('[data-palette-search]')) { state.search = target.value; renderPalettes(); return; }
    if (target.matches('[data-first]')) { state.first = target.value; $('[data-tones]').innerHTML = toneScale(state.first).map(step => `<i style="background:${step.hex}"></i>`).join(''); return; }
    if (target.matches('[data-second]')) { state.second = target.value; return; }
    const row = target.closest('.ts-token');
    if (!row) return;
    if (target.matches('[data-picker]')) {
      const current = session.tokens().find(token => token.id === row.dataset.id);
      const alpha = current && isHexColor(current.value) && current.value.length === 9 ? current.value.slice(7) : '';
      const result = session.setToken(row.dataset.id, `${target.value}${alpha}`);
      if (!result.ok) say(result.error);
      refresh();
      return;
    }
    if (target.matches('[data-value]')) {
      const result = session.setToken(row.dataset.id, target.value);
      target.setAttribute('aria-invalid', String(!result.ok));
      target.title = result.ok ? '' : t('invalidValue');
      if (result.ok) refresh();
    }
  });
  root.addEventListener('change', event => {
    const target = /** @type {HTMLInputElement} */ (event.target);
    if (target.matches('[data-include-functional]')) { state.includeFunctional = target.checked; renderPreview(); return; }
    if (target.matches('[data-use-second]')) { state.useSecond = target.checked; $('[data-second]').disabled = !target.checked; return; }
    if (target.matches('[data-value]')) updateTokens();
  });

  code.value = session.text;
  renderTabs();
  refresh({ tokens: 'full' });
  return {
    session,
    /** Imports a file, as a paste over the whole code would. @param {string} source */
    load(source) { session.import(source); state.candidate = null; refresh({ tokens: 'full' }); },
    get tab() { return state.tab; },
    get text() { return session.text; }
  };
}

export { hasErrors };
