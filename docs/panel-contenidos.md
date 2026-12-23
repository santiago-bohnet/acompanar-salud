# Panel de contenidos de Acompañar Salud

El panel está disponible en `/acompanar-salud/admin/` tras desplegar la rama master. No requiere instalar software.

## Primera vez
1. El administrador técnico debe invitar a la persona encargada a colaborar en este repositorio con permiso de escritura.
2. Esa persona crea su propio token granular desde GitHub → Settings → Developer settings → Personal access tokens → Fine-grained tokens. Seleccionar únicamente este repositorio y Contents: Read and write; usar caducidad. No compartir la clave ni ingresar tokens de otras cuentas.
3. Ingresar al panel, pegar la clave y pulsar Ingresar. La clave queda en memoria y se descarta al cerrar la página o sesión.

## Uso diario
Elegir Novedades, Cursos o Servicios. Crear o editar mediante formularios; ocultar permite conservar registros sin mostrarlos. Guardar cada formulario y después pulsar Publicar cambios. GitHub conserva el historial y el workflow existente compila y publica el sitio. Revisar el sitio y la pestaña Actions si demora. No incluir información de pacientes ni datos privados: el repositorio y sus contenidos son públicos.

Un cambio concurrente devuelve un conflicto en vez de sobrescribirlo. Si sucede, guardar anotaciones aparte, descartar y recargar, volver a editar.

Las imágenes de cursos pueden referenciar imágenes existentes del sitio o URLs HTTPS. No hay carga directa de imágenes en esta versión. El panel se apoya en el permiso de escritura de GitHub, no en contraseñas inventadas ni en una base de datos local. Para ofrecer acceso sin permisos de repositorio a operadores no técnicos se recomienda migrar a autenticación y una base de datos con permisos por rol cuando se reactive el backend.

Los datos se guardan en src/app/content.json; las páginas Inicio, Novedades, Capacitaciones, Detalle, Servicios y Solicitar atención comparten ese catálogo. Los registros ocultos no aparecen en la web, pero siguen disponibles en el repositorio público. Para retirar un dato público hay que considerar también el historial de Git.
