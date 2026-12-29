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

test('el formulario de cursos conserva los datos hasta corregir la URL de imagen', () => {
  const alerts = [];
  let closed = false;
  const elements = {
    'edit-form': {},
    editor: { close() { closed = true; } },
    status: { classList: { toggle() {} } }
  };
  const state = runInNewContext(script + `
    section = 'cursos';
    data = { cursos: [], servicios: [], novedades: [] };
    base = serialize(data);
    render = () => {};
    ({ dirty, courses: () => data.cursos });
  `, {
    URL, structuredClone, FormData: Map,
    document: { getElementById: id => elements[id] ?? {} },
    window: { addEventListener() {} },
    alert: message => alerts.push(message)
  });

  const fields = new Map(Object.entries({
    titulo: 'Curso demo', descripcion: 'Ejemplo', imagen: 'https://example.org:99999/demo',
    duracion: 'Un mes', modalidad: 'Virtual', certificado: 'No', cargaHoraria: '4 h',
    precio: 'Gratis', horarios: 'Lunes', lugar: 'En línea', salidaLaboral: 'Ejemplo',
    plan: 'Introducción', modulos: 'Inicio', activo: 'on'
  }));
  const submit = () => elements['edit-form'].onsubmit({
    currentTarget: fields, preventDefault() {}
  });

  submit();
  assert.equal(alerts.length, 1);
  assert.match(alerts[0], /imagen.*URL HTTPS/);
  assert.equal(closed, false);
  assert.equal(state.courses().length, 0);
  assert.equal(state.dirty(), false);

  fields.set('imagen', 'https://example.org/demo.webp');
  submit();
  assert.equal(alerts.length, 1);
  assert.equal(closed, true);
  assert.equal(state.courses().length, 1);
  assert.equal(state.courses()[0].imagen, fields.get('imagen'));
  assert.equal(state.dirty(), true);
});
