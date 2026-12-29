const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { runInNewContext } = require('node:vm');

function setup(status, headers = {}) {
  const elements = {};
  const document = {
    getElementById(id) {
      return elements[id] ??= { classList: { toggle() {} } };
    }
  };
  let requests = 0;
  const context = {
    document,
    window: { addEventListener() {} },
    fetch: async () => { requests++; return { ok: false, status, headers: { get: name => headers[name] ?? null } }; }
  };
  runInNewContext(readFileSync('public/admin/admin.js', 'utf8'), context);
  return { elements, document, context, requestCount: () => requests };
}

test('un 403 sin cuota indica esperar sin sugerir cambios de permisos', async () => {
  const { elements, document, context } = setup(403, { 'x-ratelimit-remaining': '0' });
  document.getElementById('token').value = 'github_pat_ficticio';
  await elements['login-form'].onsubmit({ preventDefault() {} });

  assert.match(elements.status.textContent, /limitando solicitudes.*más tarde/);
  assert.ok(!elements['token-help']?.open);
  assert.equal(runInNewContext('token', context), '');
  assert.equal(elements.connect.disabled, false);
  assert.equal(elements.token.disabled, false);
});

test('bloquea la clave durante el ingreso y permite reemplazarla tras un rechazo', async () => {
  const { elements, document, requestCount } = setup(401);
  const input = document.getElementById('token');
  for (const value of ['github_pat_ficticio', 'github_pat_reemplazo']) {
    input.value = value;
    const pending = elements['login-form'].onsubmit({ preventDefault() {} });
    assert.equal(input.disabled, true);
    assert.equal(input.value, '');
    await pending;
    assert.equal(input.disabled, false);
  }
  assert.equal(requestCount(), 2);
});

for (const [status, message] of [[403, /Contents: Read and write/], [404, /archivo.*permiso/]]) {
  test(`un ${status} al ingresar muestra la guía de permisos y permite reintentar`, async () => {
    const { elements, document, context, requestCount } = setup(status);
    document.getElementById('token').value = 'github_pat_ficticio';
    await elements['login-form'].onsubmit({ preventDefault() {} });
    assert.equal(requestCount(), 1);
    assert.equal(elements['token-help'].open, true);
    assert.match(elements.status.textContent, message);
    assert.equal(elements.token.value, '');
    assert.equal(runInNewContext('token', context), '');
    assert.equal(elements.connect.disabled, false);
  });
}

for (const value of [' github_pat_ ', 'github_pat_fic ticio']) {
  test(`la clave incompleta o con espacios "${value}" abre la ayuda sin hacer solicitudes`, async () => {
    const { elements, document, context, requestCount } = setup(401);
    document.getElementById('token').value = value;
    await elements['login-form'].onsubmit({ preventDefault() {} });
    assert.equal(requestCount(), 0);
    assert.equal(elements.token.value, '');
    assert.equal(runInNewContext('token', context), '');
    assert.equal(elements['token-help'].open, true);
  });
}

test('un 401 al ingresar permite reintentar y explica cómo reemplazar la clave', async () => {
  const { elements, document, context, requestCount } = setup(401);
  document.getElementById('token').value = 'formato_ficticio';
  await elements['login-form'].onsubmit({ preventDefault() {} });
  assert.equal(requestCount(), 0);
  assert.equal(elements.token.value, '');
  assert.equal(elements['token-help'].open, true);

  elements['token-help'].open = false;
  elements.token.value = 'github_pat_ficticio';
  await elements['login-form'].onsubmit({ preventDefault() {} });

  assert.equal(elements.token.value, '');
  assert.equal(requestCount(), 1);
  assert.equal(elements['token-help'].open, true);
  assert.equal(runInNewContext('token', context), '');
  assert.equal(elements.connect.disabled, false);
  assert.match(elements.status.textContent, /creá otro.*¿Cómo obtengo mi clave\?/);
  assert.doesNotMatch(elements.status.textContent, /cerrá sesión|github_pat_ficticio/i);

  runInNewContext('data = { cursos: [] }', context);
  await assert.rejects(runInNewContext('request(FILE)', context), /Copiá tus cambios pendientes antes de cerrar sesión/);
});
