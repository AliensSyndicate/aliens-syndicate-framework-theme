// @aliens-syndicate/theme: an optional authoring tool for the colors of styles/settings/theme.style. It edits, compares
// and suggests; projects never need it to build or to switch themes. This entry has no DOM: the browser editor is
// ./studio (mountThemeStudio) and the local page is the aliens-theme command.
export {
  themeContractVersion, themeGroups, themeTokens, themeTokenCount, legacyAliases, frameworkPalette, parseTheme, validateTheme, hasErrors,
  resolveThemeValue, renderTheme, migrateLegacyTheme, readPalette, isThemeValue, tokenOfProperty, tokenId, isFunctionalToken
} from './contract.mjs';
export { ThemeSession, createThemeSession } from './session.mjs';
export { parseHex, toHex, hexToOklch, oklchToHex, contrast, deltaE, mix, hueDistance } from './color.mjs';
export { palettes, categories, catalogVersion, generateTheme, paletteTheme, paletteSwatches, seedFromColors, functionalDefaults, criticalPairs, contrastReport } from './palettes.mjs';
export { defaultWeights, analyzeTheme, scoreCandidate, rankPalettes, harmonize, themeFromColors, toneScale } from './suggest.mjs';
export { officialTemplate, officialPalette } from './template.mjs';
