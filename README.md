# PoPMusic Web Download

Landing page oscura para presentar y distribuir **PoP Music para Android y Windows**. No requiere dependencias ni build: abre `index.html` o sirve la carpeta con cualquier servidor estático.

## Qué incluye

- **Portada** con la app de Windows y la de Android juntas. El botón principal es el del sistema de quien visita.
- **Letras**: demostración palabra por palabra que se puede pausar o tocar línea a línea.
- **En tu celular**: 13 capturas reales, con flechas, arrastre o deslizando.
- **En tu PC**: cuatro capturas reales con pestañas.
- **Funciones** y **descarga** con los pasos de instalación de cada sistema.
- **Descarga siempre actualizada**: `/api/download` (APK) y `/api/download?platform=windows` (instalador) redirigen a lo último publicado. `/api/version` da el número y el tamaño que se muestran en la página.
- Respeta `prefers-reduced-motion` y está probada de 320 a 1920 px.

## Estructura

```
index.html, styles.css, script.js
api/download.js        Redirige al último archivo publicado
api/version.js         Número y tamaño de la última versión
assets/icons.svg       Iconos (Phosphor, MIT) y la forma ondulada
assets/logo.webp       Logo recortado
assets/compartir.jpg   Imagen al compartir el enlace
assets/screenshots/    Capturas en WebP
downloads/             Copia de respaldo del APK (se renueva sola)
```

## Ejecutar en local

```bash
python -m http.server 8099
# abre http://localhost:8099
```

También funciona abriendo `index.html` directamente en el navegador.

## Publicado

- **Web (Vercel):** https://popmusic-webdescarga.vercel.app
- **Repositorio:** https://github.com/4lexzx/PoPMusic_webDescarga

Para volver a desplegar tras un cambio:

```bash
git add . && git commit -m "cambios" && git push
npx vercel --prod --yes
```

La carpeta ya está vinculada al proyecto de Vercel (`prj_ZJuNOoikfAGf8ZT7tr5RGOI8u9oJ`). La APK se sirve de forma dinámica mediante la función `api/download.js`; `downloads/PoPMusic-v0.1.0.apk` queda solo como respaldo (verificado: responde 200 con 18 922 529 bytes).

## Actualizar la APK

**No hace falta tocar esta web.** Publica la nueva APK como asset en un release de https://github.com/4lexzx/PoPMusic/releases:

- `/api/download` detecta automáticamente el primer `.apk` del release `latest` y redirige allí (inmediato).
- `.github/workflows/sync-apk.yml` comprueba cada 30 min (y en cada push a `main`) la SHA-256 de ese asset contra la copia `downloads/PoPMusic-v0.1.0.apk`. Si cambió, reemplaza el archivo y hace commit; como Vercel está conectado a `main`, ese push dispara el deploy automáticamente. El job se salta sus propios commits (`github.actor != github-actions[bot]`) para no entrar en bucle.

El texto de la web ya no muestra versión ni tamaño fijos, así que no se queda desactualizado.

## Enlaces del proyecto

- Repo: https://github.com/4lexzx/PoPMusic
- Web del proyecto: https://4lexzx.github.io/PoPMusic/
- Privacidad y términos: páginas publicadas en esa misma web
- Contacto: solisumboalexander@hotmail.com
