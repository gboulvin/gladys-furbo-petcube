# Furbo / Petcube

Cámaras para mascotas (Furbo y Petcube) en Gladys: imágenes, movimiento, ladridos y golosinas.

## Instalación

En Gladys, abra **Integraciones** y la tienda de integraciones externas. Busque **Furbo / Petcube** y haga clic en **Instalar**. Espere a que arranque el contenedor.

## Configuración

Abra la pestaña **Configuración** e introduzca la marca, el correo y la contraseña de su cuenta de Furbo o Petcube y la dirección HTTPS de la pasarela en la nube. Furbo y Petcube **no publican una API pública oficial**: la integración usa un pequeño contrato REST (`/login`, `/cameras`, `/cameras/{id}/snapshot`, `/cameras/{id}/treat`) en la dirección indicada. La integración es solo en la nube y funciona en todos los países. **Probar la conexión** comprueba la cuenta.

## Dispositivos

Cada cámara aparece en la pestaña Descubrimiento con una imagen, un sensor de movimiento y, si tiene dispensador, un botón de golosina. La nube se lee en cada intervalo de actualización (5 minutos por defecto, mínimo 1 minuto).

## Escenas y paneles

**Disparadores**: movimiento detectado, ladrido detectado, cámara sin conexión (filtrables por cámara). **Acciones**: dar una golosina, actualizar las cámaras. **Widget**: _Cámaras para mascotas_ muestra el estado en línea y el movimiento de cada cámara, con un botón de actualización.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abra una incidencia en el [repositorio de GitHub](https://github.com/gboulvin/gladys-furbo-petcube/issues).
