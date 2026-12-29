const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { runInNewContext } = require('node:vm');

const script = readFileSync('public/admin/admin.js', 'utf8');
const validImage = runInNewContext(script + '\nvalidImage', {
  URL,
  document: { getElementById: () => ({}) },
  window: { addEventListener() {} }
});

test('acepta rutas locales y enlaces HTTPS con parámetros', () => {
  for (const path of ['cursos/demo.webp', 'foto.JPG', 'https://example.org/demo?w=200']) {
    assert.equal(validImage(path), true, path);
  }
});

test('rechaza enlaces sin host, puertos inválidos y rutas no admitidas', () => {
  for (const path of ['https://:443/foto.png', 'https://example.org:99999/demo',
    'http://example.org/demo', '../demo.png', 'demo.txt']) {
    assert.equal(validImage(path), false, path);
  }
});
