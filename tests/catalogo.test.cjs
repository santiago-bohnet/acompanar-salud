const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { servicios } = require('../src/app/content.json');

const sql = readFileSync('database/esquema-inicial.sql', 'utf8');
const tabla = sql.match(/CREATE TABLE IF NOT EXISTS servicios \(([\s\S]*?)\) ENGINE/)[1];

test('una consulta rechaza servicios inexistentes y sobrevive a la baja del servicio', t => {
  const { DatabaseSync } = require('node:sqlite');
  const db = new DatabaseSync(':memory:', { enableForeignKeyConstraints: true });
  t.after(() => db.close());

  // SQLite ejecuta la restricción del esquema sobre las columnas involucradas.
  const consultas = sql.match(/CREATE TABLE IF NOT EXISTS consultas_administrativas \(([\s\S]*?)\) ENGINE/)[1];
  const columna = consultas.match(/^\s*servicio_id [^,]+/m)[0];
  const clave = consultas.match(/CONSTRAINT fk_consultas_servicio [^,]+/)[0];
  assert.match(tabla, /PRIMARY KEY \(id\)/);
  db.exec(`
    CREATE TABLE servicios (id INTEGER PRIMARY KEY);
    CREATE TABLE consultas_administrativas (id INTEGER PRIMARY KEY, ${columna}, ${clave});
    INSERT INTO servicios VALUES (1), (2);
  `);
  const insertar = db.prepare('INSERT INTO consultas_administrativas (id, servicio_id) VALUES (?, ?)');
  assert.throws(() => insertar.run(3, 99), /FOREIGN KEY constraint failed/);
  insertar.run(1, 1);
  insertar.run(2, 2);
  const referencias = () => db.prepare('SELECT servicio_id FROM consultas_administrativas ORDER BY id')
    .all().map(fila => fila.servicio_id);
  assert.deepEqual(referencias(), [1, 2]);
  db.exec('DELETE FROM servicios WHERE id = 1');
  assert.deepEqual(referencias(), [null, 2]);
});

test('el catálogo cabe en las columnas de servicios', () => {
  assert.match(tabla, /modalidad ENUM\('Domicilio','Consultorio'\) NOT NULL/);
  assert.match(tabla, /descripcion TEXT/);
  assert.match(tabla, /activo BOOLEAN NOT NULL DEFAULT TRUE/);
  assert.match(tabla, /destacado BOOLEAN NOT NULL DEFAULT FALSE/);
  assert.ok(servicios.length);
  for (const servicio of servicios) {
    for (const campo of ['id_publico', 'nombre', 'categoria']) {
      const valor = servicio[campo === 'id_publico' ? 'id' : campo];
      const limite = tabla.match(new RegExp(campo + ' VARCHAR\\((\\d+)\\) NOT NULL'))[1];
      assert.ok(typeof valor === 'string' && valor.trim() && [...valor].length <= Number(limite), campo);
    }
    assert.ok(['Domicilio', 'Consultorio'].includes(servicio.modalidad));
    assert.ok(Buffer.byteLength(servicio.descripcion) <= 65535);
    assert.equal(typeof servicio.activo, 'boolean');
    assert.equal(typeof servicio.destacado, 'boolean');
  }
});

test('las claves únicas distinguen modalidades y conservan el ID público', () => {
  const ejemplo = { nombre: 'Ejemplo', categoria: 'Prueba', modalidad: 'Domicilio', id_publico: 'uno' };
  const otro = { ...ejemplo, modalidad: 'Consultorio', id_publico: 'dos' };
  const claves = [...tabla.matchAll(/UNIQUE KEY \w+ \(([^)]+)\)/g)].map(m => m[1].split(/,\s*/));
  assert.deepEqual(claves, [['id_publico'], ['nombre', 'categoria', 'modalidad']]);
  for (const campos of claves) {
    const clave = fila => JSON.stringify(campos.map(c => fila[c]));
    assert.notEqual(clave(ejemplo), clave(otro));
    const ids = servicios.map(s => clave({ ...s, id_publico: s.id }));
    assert.equal(new Set(ids).size, servicios.length);
  }
});
