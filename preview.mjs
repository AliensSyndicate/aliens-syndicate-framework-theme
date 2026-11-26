// The preview adapter: demo components drawn only with the 76 contract colors, so every token shows somewhere.
// previewVariables turns resolved values into the custom properties of one preview box; the box sets them inline, so
// the page around it keeps its own theme. The markup is fixed HTML with translated, escaped words: nothing pasted by
// the person is ever rendered as HTML here, only as color values that were validated as hex first.
import { isHexColor, legacyAliases, themeTokens } from './contract.mjs';

export const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);

/** @param {Record<string, string>} values property → hex @returns {string} inline style declarations */
export function previewVariables(values) {
  const declarations = themeTokens.filter(token => isHexColor(values[token.property] ?? '')).map(token => `${token.property}:${values[token.property]}`);
  for (const [legacy, current] of Object.entries(legacyAliases)) if (isHexColor(values[current] ?? '')) declarations.push(`${legacy}:${values[current]}`);
  return declarations.join(';');
}

export const previewCss = `
.tsp { container-type: inline-size; display: grid; gap: 14px; padding: 16px; border-radius: 12px; background: var(--color-background-canvas); color: var(--color-text-primary); font: 13px/1.45 system-ui, -apple-system, "Segoe UI", sans-serif; border: 1px solid var(--color-border-subtle); }
.tsp * { box-sizing: border-box; }
.tsp-row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.tsp-grid { display: grid; gap: 12px; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); }
.tsp-surfaces { display: grid; grid-template-columns: repeat(auto-fit, minmax(90px, 1fr)); gap: 6px; }
.tsp-surface { min-height: 54px; padding: 8px; border-radius: 8px; border: 1px solid var(--color-border-subtle); font-size: 11px; color: var(--color-text-secondary); display: flex; align-items: flex-end; }
.tsp h4 { margin: 0; font-size: 15px; color: var(--color-text-primary); }
.tsp p { margin: 0; }
.tsp-t2 { color: var(--color-text-secondary); } .tsp-t3 { color: var(--color-text-tertiary); } .tsp-tm { color: var(--color-text-muted); } .tsp-td { color: var(--color-text-disabled); }
.tsp-link { color: var(--color-text-link); text-decoration: underline; text-underline-offset: 2px; }
.tsp-btn { font: inherit; font-weight: 600; padding: 7px 12px; border-radius: 8px; border: 1px solid transparent; cursor: default; }
.tsp-primary { background: var(--color-brand-primary); color: var(--color-brand-on-primary); }
.tsp-primary.is-hover { background: var(--color-brand-hover); } .tsp-primary.is-active { background: var(--color-brand-active); }
.tsp-primary.is-focus { outline: 2px solid var(--color-interaction-focus-visible); outline-offset: 2px; }
.tsp-secondary { background: var(--color-brand-secondary); color: var(--color-brand-on-secondary); }
.tsp-ghost { background: var(--color-background-primary); color: var(--color-text-primary); border-color: var(--color-border-primary); }
.tsp-ghost.is-hover { background: var(--color-interaction-hover); } .tsp-ghost.is-active { background: var(--color-interaction-pressed); }
.tsp-btn:disabled { background: var(--color-interaction-disabled); color: var(--color-text-disabled); border-color: var(--color-border-disabled); }
.tsp-accent { display: inline-block; padding: 2px 8px; border-radius: 999px; background: var(--color-brand-accent); color: var(--color-brand-on-accent); font-size: 12px; font-weight: 600; }
.tsp-card { padding: 12px; border-radius: 10px; background: var(--color-background-elevated); border: 1px solid var(--color-border-secondary); display: grid; gap: 8px; }
.tsp-field { display: grid; gap: 4px; }
.tsp-field label { font-weight: 600; color: var(--color-text-primary); }
.tsp-input { font: inherit; padding: 7px 10px; border-radius: 8px; background: var(--color-input-background); color: var(--color-input-text); border: 1px solid var(--color-input-border); width: 100%; }
.tsp-input::placeholder { color: var(--color-input-placeholder); opacity: 1; }
.tsp-input.is-focus { border-color: var(--color-input-border-focus); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-input-border-focus) 25%, transparent); outline: none; }
.tsp-input.is-error { border-color: var(--color-input-error); } .tsp-input:disabled { background: var(--color-input-disabled); color: var(--color-text-disabled); }
.tsp-error { color: var(--color-input-error); font-size: 12px; }
.tsp-check { display: inline-flex; gap: 6px; align-items: center; } .tsp-box { width: 16px; height: 16px; border-radius: 4px; background: var(--color-brand-primary); color: var(--color-brand-on-primary); display: grid; place-items: center; font-size: 11px; }
.tsp-switch { width: 30px; height: 18px; border-radius: 999px; background: var(--color-brand-primary); position: relative; } .tsp-switch::after { content: ""; position: absolute; top: 3px; right: 3px; width: 12px; height: 12px; border-radius: 50%; background: var(--color-brand-on-primary); }
.tsp-nav { display: flex; gap: 2px; padding: 4px; border-radius: 10px; background: var(--color-navigation-background); border: 1px solid var(--color-navigation-border); }
.tsp-nav span { padding: 5px 10px; border-radius: 7px; color: var(--color-navigation-text); } .tsp-nav .is-hover { background: var(--color-navigation-hover); } .tsp-nav .is-active { background: var(--color-navigation-surface); color: var(--color-navigation-active); font-weight: 600; box-shadow: inset 0 -2px 0 var(--color-navigation-active); }
.tsp-tabs { display: flex; gap: 14px; border-bottom: 1px solid var(--color-border-primary); } .tsp-tabs span { padding: 6px 0; color: var(--color-text-secondary); } .tsp-tabs .is-active { color: var(--color-text-primary); box-shadow: inset 0 -2px 0 var(--color-brand-primary); font-weight: 600; }
.tsp-table { width: 100%; border-collapse: collapse; font-size: 12px; } .tsp-table th { text-align: left; color: var(--color-text-secondary); background: var(--color-background-secondary); font-weight: 600; }
.tsp-table th, .tsp-table td { padding: 6px 8px; border-bottom: 1px solid var(--color-border-subtle); } .tsp-table tr.is-selected td { background: var(--color-interaction-selected); }
.tsp-pages { display: flex; gap: 4px; } .tsp-pages span { min-width: 28px; padding: 4px 8px; text-align: center; border-radius: 6px; border: 1px solid var(--color-border-primary); color: var(--color-text-primary); } .tsp-pages .is-active { background: var(--color-brand-primary); border-color: var(--color-brand-primary); color: var(--color-brand-on-primary); }
.tsp-alert { padding: 8px 10px; border-radius: 8px; border: 1px solid; font-size: 12px; display: flex; gap: 8px; align-items: center; } .tsp-alert b { width: 8px; height: 8px; border-radius: 50%; flex: none; }
.tsp-alert.success { background: var(--color-state-success-background); color: var(--color-state-success-text); border-color: var(--color-state-success-border); } .tsp-alert.success b { background: var(--color-state-success); }
.tsp-alert.warning { background: var(--color-state-warning-background); color: var(--color-state-warning-text); border-color: var(--color-state-warning-border); } .tsp-alert.warning b { background: var(--color-state-warning); }
.tsp-alert.danger { background: var(--color-state-danger-background); color: var(--color-state-danger-text); border-color: var(--color-state-danger-border); } .tsp-alert.danger b { background: var(--color-state-danger); }
.tsp-alert.info { background: var(--color-state-info-background); color: var(--color-state-info-text); border-color: var(--color-state-info-border); } .tsp-alert.info b { background: var(--color-state-info); }
.tsp-chart { display: grid; gap: 6px; padding: 10px; border-radius: 10px; background: var(--color-background-surface); border: 1px solid var(--color-border-subtle); }
.tsp-bars { position: relative; display: flex; align-items: flex-end; gap: 6px; height: 90px; padding: 0 0 0 4px; border-left: 1px solid var(--color-chart-axis); border-bottom: 1px solid var(--color-chart-axis);
  background-image: linear-gradient(var(--color-chart-grid) 1px, transparent 1px); background-size: 100% 22.5px; background-position: 0 -1px; }
.tsp-bars i { flex: 1; border-radius: 3px 3px 0 0; } .tsp-axis { display: flex; justify-content: space-between; font-size: 10px; color: var(--color-chart-label); }
.tsp-overlay { position: relative; height: 70px; border-radius: 10px; overflow: hidden; background: var(--color-background-tertiary); } .tsp-overlay::before { content: ""; position: absolute; inset: 0; background: var(--color-background-overlay); }
.tsp-overlay span { position: absolute; inset: 14px 30px; border-radius: 8px; background: var(--color-background-elevated); color: var(--color-text-primary); display: grid; place-items: center; font-weight: 600; }
.tsp-focus-ring { width: 26px; height: 26px; border-radius: 6px; border: 2px solid var(--color-border-focus); } .tsp-strong { width: 26px; height: 26px; border-radius: 6px; border: 2px solid var(--color-border-strong); } .tsp-err { width: 26px; height: 26px; border-radius: 6px; border: 2px solid var(--color-border-error); }
.tsp-inverse { padding: 3px 8px; border-radius: 6px; background: var(--color-text-primary); color: var(--color-text-inverse); font-size: 12px; }
`;

/** @param {(key: string, values?: Record<string, string | number>) => string} t */
export function previewMarkup(t) {
  const e = key => escapeHtml(t(key));
  const bars = [62, 80, 45, 92, 58, 70, 38, 52].map((height, index) => `<i style="height:${height}%;background:var(--color-chart-${index + 1})"></i>`).join('');
  return `
<div class="tsp-surfaces" aria-hidden="true">
  ${['primary', 'secondary', 'tertiary', 'canvas', 'surface', 'elevated'].map(name => `<div class="tsp-surface" style="background:var(--color-background-${name})">${name}</div>`).join('')}
</div>
<div class="tsp-grid">
  <div class="tsp-card">
    <h4>${e('heading')}</h4>
    <p>${e('body')} <span class="tsp-link">${e('link')}</span></p>
    <p class="tsp-t2">${e('secondary')}</p><p class="tsp-t3">${e('tertiary')}</p><p class="tsp-tm">${e('muted')}</p><p class="tsp-td">${e('disabledText')}</p>
    <div class="tsp-row"><span class="tsp-accent">${e('palettes')}</span><span class="tsp-inverse">inverse</span></div>
  </div>
  <div class="tsp-card">
    <div class="tsp-row">
      <button class="tsp-btn tsp-primary" type="button" tabindex="-1">${e('primaryButton')}</button>
      <button class="tsp-btn tsp-secondary" type="button" tabindex="-1">${e('secondaryButton')}</button>
      <button class="tsp-btn tsp-primary" type="button" tabindex="-1" disabled>${e('disabled')}</button>
    </div>
    <div class="tsp-row">
      <button class="tsp-btn tsp-primary is-hover" type="button" tabindex="-1">${e('hover')}</button>
      <button class="tsp-btn tsp-primary is-active" type="button" tabindex="-1">${e('active')}</button>
      <button class="tsp-btn tsp-primary is-focus" type="button" tabindex="-1">${e('focus')}</button>
    </div>
    <div class="tsp-row">
      <button class="tsp-btn tsp-ghost" type="button" tabindex="-1">${e('secondaryButton')}</button>
      <button class="tsp-btn tsp-ghost is-hover" type="button" tabindex="-1">${e('hover')}</button>
      <button class="tsp-btn tsp-ghost is-active" type="button" tabindex="-1">${e('active')}</button>
    </div>
    <div class="tsp-row" aria-hidden="true"><span class="tsp-focus-ring"></span><span class="tsp-strong"></span><span class="tsp-err"></span></div>
  </div>
  <div class="tsp-card">
    <div class="tsp-field"><label>${e('email')}</label><input class="tsp-input" tabindex="-1" readonly placeholder="${e('emailPlaceholder')}"></div>
    <div class="tsp-field"><input class="tsp-input is-focus" tabindex="-1" readonly value="${e('emailPlaceholder')}"></div>
    <div class="tsp-field"><input class="tsp-input is-error" tabindex="-1" readonly value="name@"><span class="tsp-error">${e('emailError')}</span></div>
    <input class="tsp-input" tabindex="-1" disabled value="${e('disabled')}">
    <div class="tsp-row"><span class="tsp-check"><span class="tsp-box">✓</span>${e('remember')}</span><span class="tsp-check"><span class="tsp-switch"></span>${e('notify')}</span></div>
  </div>
</div>
<div class="tsp-grid">
  <div class="tsp-card">
    <div class="tsp-nav"><span class="is-active">${e('navHome')}</span><span class="is-hover">${e('navProjects')}</span><span>${e('navSettings')}</span></div>
    <div class="tsp-tabs"><span class="is-active">${e('tabOverview')}</span><span>${e('tabActivity')}</span><span>${e('tabFiles')}</span></div>
    <table class="tsp-table"><thead><tr><th>${e('tableName')}</th><th>${e('tableStatus')}</th><th>${e('tableValue')}</th></tr></thead>
      <tbody><tr><td>Ágata</td><td>${e('active')}</td><td>24</td></tr><tr class="is-selected"><td>${e('rowSelected')}</td><td>${e('focus')}</td><td>8</td></tr><tr><td>Clara</td><td>${e('disabled')}</td><td>16</td></tr></tbody></table>
    <div class="tsp-pages"><span>${e('previous')}</span><span class="is-active">1</span><span>2</span><span>${e('next')}</span></div>
  </div>
  <div class="tsp-card">
    <div class="tsp-alert success"><b></b>${e('success')}</div><div class="tsp-alert warning"><b></b>${e('warning')}</div>
    <div class="tsp-alert danger"><b></b>${e('danger')}</div><div class="tsp-alert info"><b></b>${e('info')}</div>
    <div class="tsp-overlay"><span>${e('overlay')}</span></div>
  </div>
  <div class="tsp-chart"><strong>${e('chart')}</strong><div class="tsp-bars" aria-hidden="true">${bars}</div><div class="tsp-axis"><span>Jan</span><span>Apr</span><span>Aug</span></div></div>
</div>`;
}
