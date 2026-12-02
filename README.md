# @aliens-syndicate/theme

> **Pacote opcional do [Aliens Framework](https://github.com/AliensSyndicate/aliens-syndicate-framework-core).** Editor de tema opcional: edita as 76 cores de `theme.style` por tema, compara 32 paletas e sugere cores localmente. Projetos nunca precisam dele para compilar.

| | |
|---|---|
| **Pacote npm** | [`@aliens-syndicate/theme`](https://www.npmjs.com/package/@aliens-syndicate/theme) |
| **Repositório** | [`aliens-syndicate-framework-theme`](https://github.com/AliensSyndicate/aliens-syndicate-framework-theme) |
| **Versão** | 0.1.1 |
| **Licença** | MIT (arquivo [LICENSE](LICENSE)) |
| **Requer** | Node.js >=22.13 e um projeto Aliens |
| **Depende de** | nenhum outro pacote do escopo |
| **Compatível com o Core** | `@aliens-syndicate/core` >=0.2.0 (a faixa é revisada a cada release) |

## Instalação opcional

O Core **não** instala este pacote. Num projeto Aliens, use o CLI (que escreve a linha no `.config` e instala):

```sh
aliens add theme
```

Ou instale sozinho (o executável `aliens-theme` vem com o pacote):

```sh
npm install @aliens-syndicate/theme
```

Sobre este repositório: [CONTRIBUTING.md](CONTRIBUTING.md) · [SECURITY.md](SECURITY.md) · [CHANGELOG.md](CHANGELOG.md). A documentação pública navegável fica no site oficial do Framework (repositório [`aliens-syndicate-framework-site`](https://github.com/AliensSyndicate/aliens-syndicate-framework-site)).

Referência da API pública (gerada do código): [docs/api.md](docs/api.md) · exemplo validado na CI: [examples/smoke.mjs](examples/smoke.mjs).

> O restante deste README é a documentação técnica do pacote, mantida junto do código. A tradução para o inglês e a divisão em `docs/` estão previstas e ainda não foram feitas.

---

An optional editor for the colors of `styles/settings/theme.style` in Aliens projects. Paste your file, edit each color, compare 32 palettes, get suggestions that follow your theme, then copy the whole file (or one color) back into your project. It reads and writes no project file, calls no service and needs no AI. Projects build and switch themes without it. MIT licensed, ES modules, no dependencies.

## Install and open

```sh
npm install --save-dev @aliens-syndicate/theme
npx aliens-theme            # http://localhost:5252, --port <number> to change it
```

`aliens add theme` declares it in `.config` under `devDependencies:`. The same editor runs on the Theme page of the Aliens site.

## The color contract

`theme.style` keeps the Space style grammar and declares, in every theme block, `color-scheme` and the same 76 colors in nine groups:

| Group | Colors |
| --- | --- |
| background | primary, secondary, tertiary, canvas, surface, elevated, overlay |
| text | primary, secondary, tertiary, muted, disabled, placeholder, inverse, link |
| brand | primary, secondary, accent, hover, active, focus, on-primary, on-secondary, on-accent |
| border | primary, secondary, subtle, strong, focus, disabled, error |
| state | success, warning, danger, info, each with -background, -text and -border |
| interaction | hover, pressed, selected, disabled, focus-visible |
| input | background, text, placeholder, border, border-focus, disabled, error |
| navigation | background, surface, text, active, hover, border |
| chart | 1 to 8, grid, axis, label |

Each one is `--color-<group>-<name>` (chart colors are `--color-chart-<n>`); its id in the editor is `theme.<theme>.<group>.<name>`, like `theme.light.brand.onPrimary`.

```text
Style Theme
   :root, :root[data-theme="light"]
      color-scheme: light
      --color-background-primary: #ffffff
      --color-brand-primary: var(--palette-green-700)
      …
   :root[data-theme="dark"]
      color-scheme: dark
      …
```

A value is `#RRGGBB`, `#RRGGBBAA`, `var(--palette-<name>)` or `var(--color-<name>)` of the same theme (cycles are errors). Shadows, sizes and fonts belong to other files of `styles/settings`. The build (`tools/build.mjs`) and the VS Code extension read the same rules from `tools/theme-contract.mjs`, which this package carries unchanged as `contract.mjs`: a missing, extra, renamed or duplicated color, a bad value or a missing light or dark theme is an error with its line and column.

The names before the contract (`--color-brand`, `--color-canvas`, `--color-success-bg` and the rest) still work: the build defines each from its new color. A `theme.style` written before the contract still builds, with a warning; the editor shows the original and the migrated file side by side and replaces nothing until you accept.

## Editor, Palettes, Suggestions

- **Editor**: the code on the left, the colors on the right by theme and group, each with a swatch, a picker, its value, copy and reset. Editing a color replaces only the characters of its value, so comments, spacing and order stay. Code typed with a mistake is kept as typed; the list and the preview keep the last valid version. Pasting over the whole code imports a file: *Reset file* returns to it byte for byte, *reset* on a color returns that color only.
- **Palettes**: 32 complete palettes (light and dark, all 76 colors), 4 in each of 8 categories, with search and filters. Pick one to see it before and after on your theme, then apply it to the same file.
- **Suggestions**: the catalog ranked for your theme by the hue of your brand, your neutrals, the depth of your dark theme and your chart colors (OKLab/OKLCH distances, weights in `defaultWeights`), plus your own brand rebalanced. Or start from one or two colors.

Palettes and suggestions keep your `state` colors (success, warning, danger, info) unless you tick the option to replace them. Every palette and generated theme reaches WCAG AA on the critical pairs listed in `criticalPairs`; the preview shows those ratios for what you are looking at.

## API

```js
import { ThemeSession, validateTheme, rankPalettes, themeFromColors } from '@aliens-syndicate/theme';

const session = new ThemeSession(source);          // the snapshot the resets return to
session.setToken('theme.light.brand.primary', '#6750a4');
session.resetToken('theme.light.brand.primary');
session.applyValues(themeFromColors('#0ea5e9'));   // state colors kept
const file = session.copyAll();
```

`./studio` exports `mountThemeStudio(element, { language, source })` for the browser.

## Maintenance

- `contract.mjs` must stay identical to `tools/theme-contract.mjs` and `template.mjs` to the starter files; `npm test` checks both inside the framework repository.
- New palettes go in `palettes.mjs` as seeds; the tests require complete, valid, readable themes.
- `npm test` runs the unit tests (contract, patching, resets, ranking, contrast, catalog, server).
