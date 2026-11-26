// The editing session of one theme.style. It keeps the text exactly as imported (the snapshot that "reset all"
// restores byte for byte) and the text being edited. Every change replaces the slice of one value and nothing else, so
// comments, spacing and order survive. An invalid text is kept as typed; the last valid reading stays available, so a
// typo in progress never loses the tokens or the preview.
import {
  frameworkPalette, hasErrors, isFunctionalToken, isThemeValue, maxThemeSource, referenceOf, resolveThemeValue, themeSelector,
  themeTokens, tokenOfProperty, validateTheme
} from './contract.mjs';

/** @typedef {import('./contract.mjs')} Contract */
/** @typedef {{ id: string, theme: string, group: string, name: string, property: string, value: string, line: number, start: number, end: number }} TokenEntry */
/** @typedef {{ ok: true, text: string } | { ok: false, error: string }} EditResult */

export class ThemeSession {
  /** @param {string} source @param {{ palette?: Record<string, string> }} [options] */
  constructor(source, { palette = frameworkPalette } = {}) {
    this.palette = palette;
    this.history = [];
    this.import(source);
  }

  /** Starts over from a new file: it becomes the snapshot that the resets go back to. @param {string} source */
  import(source) {
    const text = String(source ?? '');
    if (text.length > maxThemeSource) throw new RangeError(`theme.style is limited to ${maxThemeSource} characters; this one has ${text.length}.`);
    this.original = text;
    this.originalResult = validateTheme(text, { palette: this.palette });
    this.originalValues = new Map(this.originalResult.tokens.map(token => [token.id, token.value]));
    this.text = text;
    this.history = [];
    this.copied = text;
    this.lastValid = null;
    this.#read();
  }

  #read() {
    this.result = validateTheme(this.text, { palette: this.palette });
    if (this.result.format === 'contract' && !hasErrors(this.result)) this.lastValid = this.result;
  }

  get valid() { return this.result.format === 'contract' && !hasErrors(this.result); }
  get format() { return this.result.format; }
  get diagnostics() { return this.result.diagnostics; }
  get dirty() { return this.text !== this.original; }
  /** Edited since the last copy of the whole file. */
  get uncopied() { return this.text !== this.copied; }

  /** Replaces the whole text, as typed in the code editor. @param {string} text */
  setText(text) {
    const next = String(text);
    if (next.length > maxThemeSource) return { ok: false, error: `theme.style is limited to ${maxThemeSource} characters.` };
    if (next !== this.text) {
      this.history.push(this.text);
      if (this.history.length > 200) this.history.shift();
      this.text = next;
      this.#read();
    }
    return { ok: true, text: this.text };
  }

  undo() {
    if (!this.history.length) return false;
    this.text = this.history.pop();
    this.#read();
    return true;
  }

  /** The tokens as they read now (or, while the text is invalid, as they read last time it was valid). @returns {(TokenEntry & { original: string | undefined, changed: boolean, resolved: string | null })[]} */
  tokens() {
    const source = this.valid ? this.result : this.lastValid;
    if (!source) return [];
    const values = new Map(source.themes.map(theme => [theme.name, theme.values]));
    return source.tokens.map(token => ({
      ...token,
      original: this.originalValues.get(token.id),
      changed: this.originalValues.get(token.id) !== token.value,
      resolved: resolveThemeValue(token.value, values.get(token.theme), this.palette)
    }));
  }

  themes() { return (this.valid ? this.result : this.lastValid)?.themes.map(theme => theme.name) ?? []; }

  /** The resolved hex value of every color of a theme. @param {string} theme @param {'current' | 'original'} [which] */
  values(theme, which = 'current') {
    const source = which === 'original' ? this.originalResult : (this.valid ? this.result : this.lastValid);
    const entry = source?.themes.find(item => item.name === theme);
    if (!entry || source.format !== 'contract') return {};
    return Object.fromEntries(themeTokens.map(token => [token.property, resolveThemeValue(entry.values.get(token.property)?.value ?? '', entry.values, this.palette)]).filter(([, value]) => value));
  }

  #locate(id) {
    if (!this.valid) return { error: 'Fix the problems in the code before changing a color from the list.' };
    const token = this.result.tokens.find(entry => entry.id === id);
    return token ? { token } : { error: `${id} is not in this file.` };
  }

  /** Changes one value: only its slice of the text is replaced. @param {string} id theme.<theme>.<group>.<name> @param {string} value @returns {EditResult} */
  setToken(id, value) {
    const next = String(value).trim();
    if (!isThemeValue(next)) return { ok: false, error: `"${next}" is not #RRGGBB, #RRGGBBAA, var(--palette-<name>) or var(--color-<name>).` };
    const found = this.#locate(id);
    if (found.error) return { ok: false, error: found.error };
    const { token } = found;
    if (token.value === next) return { ok: true, text: this.text };
    const candidate = this.text.slice(0, token.start) + next + this.text.slice(token.end);
    const check = validateTheme(candidate, { palette: this.palette });
    if (hasErrors(check)) return { ok: false, error: check.diagnostics.find(entry => entry.severity === 'error').message };
    return this.setText(candidate);
  }

  /** Puts one color back to its value in the snapshot; the other colors stay as they are. @param {string} id @returns {EditResult} */
  resetToken(id) {
    const original = this.originalValues.get(id);
    if (original === undefined) return { ok: false, error: `${id} was not in the imported file, so it has no value to go back to.` };
    return this.setToken(id, original);
  }

  /** Restores the imported text exactly. */
  resetAll() {
    if (this.text !== this.original) this.setText(this.original);
    return { ok: true, text: this.text };
  }

  /**
   * Applies many values at once (a palette or a suggestion), in one step of the history. The state colors stay unless
   * includeFunctional is true; themes missing from values are left alone.
   * @param {Record<string, Record<string, string>>} values theme → property → value
   * @param {{ includeFunctional?: boolean }} [options]
   * @returns {EditResult & { changed?: number }}
   */
  applyValues(values, { includeFunctional = false } = {}) {
    if (!this.valid) return { ok: false, error: 'Fix the problems in the code before applying a palette.' };
    const edits = this.result.tokens.filter(token => {
      const next = values[token.theme]?.[token.property];
      if (next === undefined || next === token.value) return false;
      if (!includeFunctional && isFunctionalToken(tokenOfProperty(token.property))) return false;
      return isThemeValue(next);
    }).sort((a, b) => b.start - a.start);
    let text = this.text;
    for (const token of edits) text = text.slice(0, token.start) + values[token.theme][token.property] + text.slice(token.end);
    const result = this.setText(text);
    return { ...result, changed: edits.length };
  }

  /** @returns {string} the whole file, and marks it as copied */
  copyAll() {
    this.copied = this.text;
    return this.text;
  }

  /**
   * One declaration with its theme block above it, so it can be found and pasted in place. A value that points at
   * another color lists what it depends on.
   * @param {string} id
   * @returns {{ ok: true, text: string, dependsOn: string[] } | { ok: false, error: string }}
   */
  copyItem(id) {
    const token = this.tokens().find(entry => entry.id === id);
    if (!token) return { ok: false, error: `${id} is not in this file.` };
    const dependsOn = [];
    let reference = referenceOf(token.value);
    const values = (this.valid ? this.result : this.lastValid).themes.find(theme => theme.name === token.theme).values;
    while (reference && !dependsOn.includes(reference)) {
      dependsOn.push(reference);
      reference = reference.startsWith('--color-') ? referenceOf(values.get(reference)?.value ?? '') : null;
    }
    return { ok: true, text: `${themeSelector(token.theme)}\n   ${token.property}: ${token.value}`, dependsOn };
  }

  /** The ids whose value differs from the snapshot. */
  changes() { return this.tokens().filter(token => token.changed).map(token => token.id); }
}

/** @param {string} source @param {{ palette?: Record<string, string> }} [options] */
export const createThemeSession = (source, options) => new ThemeSession(source, options);
