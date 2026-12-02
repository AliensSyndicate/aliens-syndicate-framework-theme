# Contribuindo com @aliens-syndicate/theme

1. Use Node.js >=22.13.
2. Instale as dependências de desenvolvimento: `npm install`.
3. Rode os testes: `npm test`.
4. Antes de abrir um pull request, confira o conteúdo que o npm publicaria: `npm pack --dry-run`.
5. Atualize o `CHANGELOG.md` e o README quando o comportamento público mudar, e verifique que os exemplos do README ainda funcionam.

Exemplos em Space usam tipagem explícita e indentação de 3 espaços. Este pacote é opcional e **nunca** deve ser exigido pelo Core (`@aliens-syndicate/core`): não crie dependência do Core para cá.

Abra um issue antes de mudanças grandes. Vulnerabilidades não vão em issues públicos: veja [SECURITY.md](SECURITY.md).

O teste "the package carries the contract…" compara `contract.mjs` com `tools/theme-contract.mjs` do Core. Clone `aliens-syndicate-framework-core` ao lado deste repositório (ou defina `ALIENS_CORE_REPOSITORY`) para que ele rode; sem o Core ele é ignorado.
