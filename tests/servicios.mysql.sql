-- Ejecutar después de esquema-inicial.sql en una instancia local descartable.
USE acompanar_salud;
CREATE TEMPORARY TABLE servicios_prueba LIKE servicios;
CREATE TEMPORARY TABLE resultados (
  caso VARCHAR(80),
  correcto INT NOT NULL CHECK (correcto = 1)
);

INSERT INTO servicios_prueba (id_publico, nombre, categoria, modalidad) VALUES
  ('uno', 'Ejemplo', 'Prueba', 'Domicilio'),
  ('dos', 'Ejemplo', 'Prueba', 'Consultorio');
INSERT INTO resultados SELECT 'Dos modalidades', COUNT(*) = 2 FROM servicios_prueba;

-- Un duplicado sin cambios devuelve cero filas afectadas en el cliente mysql.
INSERT INTO servicios_prueba (id_publico, nombre, categoria, modalidad)
VALUES ('uno', 'Otro', 'Prueba', 'Domicilio')
ON DUPLICATE KEY UPDATE id = id;
INSERT INTO resultados VALUES ('ID publico repetido', ROW_COUNT() = 0);

INSERT INTO servicios_prueba (id_publico, nombre, categoria, modalidad)
VALUES ('tres', 'Ejemplo', 'Prueba', 'Domicilio')
ON DUPLICATE KEY UPDATE id = id;
INSERT INTO resultados VALUES ('Nombre, categoria y modalidad repetidos', ROW_COUNT() = 0);

SELECT * FROM resultados;
DROP TEMPORARY TABLE resultados, servicios_prueba;
