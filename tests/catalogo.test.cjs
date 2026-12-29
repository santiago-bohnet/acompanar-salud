const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { servicios } = require('../src/app/content.json');

const sql = readFileSync('database/esquema-inicial.sql', 'utf8');
const tabla = sql.match(/CREATE TABLE IF NOT EXISTS servicios \(([\s\S]*?)\) ENGINE/)[1];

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
