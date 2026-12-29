-- Solo en una instancia descartable con el esquema inicial vac?o.
USE acompanar_salud;
CREATE TEMPORARY TABLE comprobaciones (
  caso VARCHAR(80),
  correcto INT NOT NULL CHECK (correcto = 1)
);

START TRANSACTION;
INSERT INTO comprobaciones SELECT 'Tablas InnoDB vacias',
  COUNT(*) = 2 AND NOT EXISTS (SELECT 1 FROM servicios)
  AND NOT EXISTS (SELECT 1 FROM consultas_administrativas)
FROM information_schema.tables WHERE table_schema = DATABASE()
  AND table_name IN ('servicios','consultas_administrativas') AND engine = 'InnoDB';

INSERT IGNORE INTO consultas_administrativas
  (nombre_contacto, localidad, modalidad, servicio_id, consentimiento_en)
VALUES ('Invalida', 'Prueba', 'Domicilio', 999, NOW());
GET DIAGNOSTICS CONDITION 1 @error_fk = MYSQL_ERRNO;
INSERT INTO comprobaciones SELECT 'Servicio inexistente rechazado',
  @error_fk = 1452 AND COUNT(*) = 0 FROM consultas_administrativas;

INSERT INTO servicios (id, id_publico, nombre, categoria, modalidad) VALUES
  (1, 'uno', 'Ejemplo', 'Prueba', 'Domicilio'),
  (2, 'dos', 'Ejemplo', 'Prueba', 'Consultorio');
INSERT INTO consultas_administrativas
  (nombre_contacto, localidad, modalidad, servicio_id, consentimiento_en) VALUES
  ('Uno', 'Prueba', 'Domicilio', 1, NOW()),
  ('Dos', 'Prueba', 'Consultorio', 2, NOW());

DELETE FROM servicios WHERE id = 1;
INSERT INTO comprobaciones SELECT 'Solo se desvincula el servicio eliminado',
  COUNT(*) = 2 AND SUM(nombre_contacto = 'Uno' AND servicio_id IS NULL) = 1
  AND SUM(nombre_contacto = 'Dos' AND servicio_id = 2) = 1
FROM consultas_administrativas;
SELECT * FROM comprobaciones;
ROLLBACK;

INSERT INTO comprobaciones SELECT 'Sin registros tras rollback',
  NOT EXISTS (SELECT 1 FROM servicios)
  AND NOT EXISTS (SELECT 1 FROM consultas_administrativas);
SELECT * FROM comprobaciones;
DROP TEMPORARY TABLE comprobaciones;
