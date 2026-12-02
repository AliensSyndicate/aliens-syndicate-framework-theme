# Changelog

Todas as mudanças relevantes de `@aliens-syndicate/theme`. O formato segue [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e as versões seguem [SemVer](https://semver.org/lang/pt-BR/).

## [Não publicado]

### Adicionado

- `docs/api.md`: referência da API pública gerada do código.
- `examples/smoke.mjs`: exemplo validado na CI que falha se `docs/api.md` ficar desatualizado.

## [0.1.1] — 2026-12-02

### Alterado

- `contract.mjs` volta a ser cópia byte a byte de `tools/theme-contract.mjs` do Core (estava atrás dos diagnósticos SPC-41xx).
- O teste de paridade com o Core procura o repositório do Core ao lado deste (`ALIENS_CORE_REPOSITORY`) em vez de assumir o monorepo.
- O código passa a viver neste repositório próprio (`aliens-syndicate-framework-theme`), separado do repositório do Core, com o histórico do pacote preservado.
- `repository`, `homepage` e `bugs` do `package.json` apontam para este repositório.
- README com cabeçalho de instalação, compatibilidade e links.

Sem mudanças incompatíveis. Nenhuma migração necessária; a versão anterior publicada é a 0.1.0.
