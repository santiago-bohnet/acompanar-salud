# Solicitudes y catálogo domiciliario

## Estado (27/10/2026)
- La ruta `/solicitar-atencion` prepara un mensaje de WhatsApp con nombre de contacto, localidad, modalidad y servicio.
- La información del formulario **no se guarda** ni se envía a un servidor de Acompañar Salud. El usuario decide si envía el mensaje por WhatsApp.
- No se solicitan diagnósticos, recetas, DNI ni otra información clínica en el formulario público.
- El catálogo vive en `src/app/content.json`. El esquema inicial conserva el ID del catálogo en `servicios.id_publico` y usa el ID numérico interno para vincular consultas. Un mismo nombre y categoría pueden ofrecerse en ambas modalidades.
- Ejecutá `node --test tests/catalogo.test.cjs` con Node 24 para comparar el catálogo con el esquema. La prueba de consultas usa SQLite en memoria y la clave foránea extraída del SQL. Con datos ficticios verifica que se rechace un servicio inexistente y que al borrar un servicio solo quede en NULL la referencia afectada. La prueba cubre las columnas involucradas y no requiere MySQL.
- Para probar las claves únicas en una instancia local descartable de MySQL 8.0.16 o posterior, abrí el cliente `mysql` desde la raíz del repo y ejecutá `SOURCE database/esquema-inicial.sql` y luego `SOURCE tests/servicios.mysql.sql`. Verificá que no haya errores y que los tres casos devuelvan `correcto = 1`. Los registros ficticios solo se insertan en tablas temporales.
- En la misma instancia descartable, con ambas tablas vacías, ejecutá SOURCE tests/consultas.mysql.sql en modo por lotes sin --force. Las cuatro comprobaciones deben devolver correcto = 1. La prueba usa las tablas InnoDB reales del esquema, verifica el rechazo de referencias inexistentes y el borrado selectivo de la referencia, y revierte los datos ficticios con ROLLBACK. Los contadores AUTO_INCREMENT pueden avanzar.
- El archivo `database/esquema-inicial.sql` es solo la base de diseño para MySQL: **no está desplegado ni conectado**.

## Para habilitar solicitudes almacenadas
1. Confirmar con el responsable qué servicios están disponibles y el alcance geográfico.
2. Acordar política de privacidad, consentimiento informado, retención y permisos de acceso.
3. Implementar backend HTTPS privado con autenticación administrativa, validación, controles antispam y auditoría.
4. Configurar MySQL mediante variables de entorno **solo en el servidor**; jamás colocar usuario/contraseña de MySQL en Angular.
5. Validar y probar el flujo completo antes de solicitar o almacenar datos personales. La información médica necesita medidas adicionales y no corresponde a este formulario inicial.

## Revisión
El diseño de páginas se ha editado en GitHub. Quedan pendientes una compilación CI y una prueba manual en dispositivos.
