# IDECOL Ferretería

Abre esta carpeta en Visual Studio Code y pulsa **Ctrl + Shift + B** para ver la tienda en http://127.0.0.1:5500/index.html. La vista previa usa Python y se actualiza al guardar.

| Para cambiar | Abre |
| --- | --- |
| Portada, menú y estructura de la página | [index.html](index.html) |
| Colores, distribución y diseño móvil | [estilo.css](recursos/css/estilo.css) |
| Productos, medidas, carrito y WhatsApp | [tienda.js](recursos/js/tienda.js) |
| Logo, portada y fotos de productos | [Imágenes](recursos/imagenes/) |
| Tipografía y licencia | [Fuentes](recursos/fuentes/) |

## Archivos de apoyo

- [Diseño](diseno/) guarda las capturas de escritorio y celular, la imagen del catálogo anterior y las instrucciones de generación de imágenes.
- [Vista previa](scripts/vista.py) sirve la página y sus recursos en este equipo. La tarea de VS Code se configura en [.vscode/tasks.json](.vscode/tasks.json).
- [Pruebas](pruebas/prueba.py) revisa el catálogo, el carrito y el enlace de WhatsApp sin enviar mensajes. Ejecuta `python pruebas/prueba.py` con Playwright y Edge instalados para actualizar las capturas.

Para copiar la tienda estática, conserva juntos **index.html** y **recursos/**.
