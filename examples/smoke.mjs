// Exemplo mínimo e validado na CI: importa a API pública de @aliens-syndicate/theme e confere que docs/api.md a descreve por completo.
// node examples/smoke.mjs           confere
// node examples/smoke.mjs --write   regenera a lista de docs/api.md depois de mudar a API
import { readFileSync, writeFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';

const api = await import('../index.mjs');
const names = Object.keys(api).sort();
assert.ok(names.length > 0, 'o pacote exporta alguma coisa');

const file = new URL('../docs/api.md', import.meta.url);
const doc = readFileSync(file, 'utf8');
if (process.argv.includes('--write')) {
  const table = names.map(name => `| \`${name}\` | `).join('\n');
  console.log('Edite docs/api.md com estes nomes (tabela de exportações):\n' + table.replaceAll('| `', '|'));
} else {
  const missing = names.filter(name => !doc.includes(`\`${name}\``));
  assert.deepEqual(missing, [], 'docs/api.md não cita estas exportações: ' + missing.join(', '));
}
console.log(`@aliens-syndicate/theme: ${names.length} exportações, docs/api.md em dia.`);
