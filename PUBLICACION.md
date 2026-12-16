# Plont Client 6.0 · web

Esta carpeta se puede usar por separado. Mantiene los recursos y las descargas en rutas relativas. El panel, el vestidor, el editor del HUD y el launcher son demostraciones interactivas que guardan los cambios durante la sesión de la página. El complemento Bedrock conserva su versión 4.0.

## Probar en tu equipo

Desde esta carpeta, con Python 3, ejecutá lo siguiente y visitá http://127.0.0.1:8080/ en el navegador.

```powershell
py -3 -m http.server 8080 --bind 127.0.0.1
```

Probá el panel con Insert, elegí Utilidades y activá un módulo. El total de activos debe cambiar. Buscá «brujula», alterná entre Personal y Clean, girá el personaje y abrí el selector de descargas. Con Ctrl+C cerrás el servidor local.

## Preparar una publicación

En Vercel o Netlify seleccioná esta carpeta como raíz, ejecutá `node publish.mjs` con Node.js 20 o posterior y usá `public` como salida. Se incluyen las configuraciones para los dos servicios. Para otro alojamiento, sustituí el dominio de ejemplo por la URL HTTPS definitiva y ejecutá estos comandos de PowerShell.

```powershell
$env:SITE_URL = "https://plont.example/"
node publish.mjs
```

El script prepara archivos locales. Subí solo el contenido generado en `public`. La URL canónica y las etiquetas para compartir la página se generan con el dominio elegido y la imagen `assets/panel-7.png`. La demo no necesita un servidor de aplicación. Los enlaces externos de Discord, Fabric y Modrinth sí necesitan conexión.

## Mantener las descargas

En el proyecto completo, actualizá primero los tres JAR de `mods` y el instalador de `launcher/dist`. Desde la raíz ejecutá `py -3 update_web.py`. Se regeneran las tarjetas, los atajos y `downloads/SHA256.txt`. Si cambiás de versión, actualizá también los nombres de archivo y los enlaces de `index.html`. Antes de publicar, verificá las huellas, comprobá el dominio y revisá los recursos de terceros. Las licencias de Geist y Lucide se encuentran en `assets`.
