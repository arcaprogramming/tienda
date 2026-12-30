# Tienda, servicios y cotizaciones

## 1. Supabase
1. Crea un proyecto en supabase.com.
2. SQL Editor: pega y ejecuta `supabase/schema.sql` y después `supabase/migrations/20261229_reservar_inventario.sql` (una sola vez cada uno). Si la tienda ya existía, ejecuta solo el segundo.
3. En los ajustes de API copia la URL y la clave anon/publishable a `config.js`, junto con tu WhatsApp (con el 57 y sin espacios).
4. Authentication > URL Configuration: pon la dirección de tu página como Site URL y agrega `https://TU_DOMINIO/cuenta/` en Redirect URLs.

## 2. Hazte admin
Crea tu cuenta en la página y ejecuta en SQL Editor:

    update profiles set role = 'admin' where nombre = 'TU_CORREO';

Recarga y aparecerá "Administrar".

## Archivos
- Cada carpeta es una página con su propia dirección: `productos/`, `servicios/`, `reparaciones/`, `paginas-web/`, `producto/` (detalle), `carrito/`, `cuenta/` y `admin/`.
- `escena.js` es el portátil 3D del inicio (usa three.js 0.188 desde jsDelivr). La lista `TOMAS` define cámara, apertura y color de cada capítulo. Si el navegador no tiene WebGL o la persona pidió menos movimiento, se muestran las fotos.
- `modelo.js` es el modelo 3D del portátil y de las cajas. Lo usan `escena.js` y el estudio de fotos.
- `herramientas/estudio.*` genera las fotos de `img/` a partir de ese modelo. Ejecuta `node herramientas/estudio.mjs` y abre en Chrome, por ejemplo, `http://localhost:5503/herramientas/estudio.html?foto=web&w=2400&h=1000&n=120&guardar=paginas-web`. La lista de fotos y sus medidas está al principio de `estudio.js`. Necesita WebGPU e internet.
- `estilos.css` tiene el diseño y `app.js` el catálogo, el carrito, la cuenta y la administración.
- `demos.js` mueve las herramientas de las páginas internas: el diagnóstico de `reparaciones/`, la vista previa de `paginas-web/` y los ejemplos de `servicios/`.
- `herramientas/` genera todos los `index.html`, `404.html`, `robots.txt`, `sitemap.xml` y `vercel.json`. No edites esos archivos a mano: cambia `herramientas/paginas.py` o `herramientas/secciones.py` y ejecuta

      python3 herramientas/paginas.py .

- Si compras un dominio, cambia `DOMINIO` en `herramientas/paginas.py` y vuelve a generar.
- `vercel.json` define las cabeceras de seguridad. Si cambias el proyecto de Supabase en `config.js`, vuelve a generar; si no, el navegador bloqueará la conexión.

## 3. Probar en tu computador
    python -m http.server 5500
Abre http://localhost:5500 (no abras index.html con doble clic).

## 4. Pagos (Wompi, primero con llaves de prueba)
    npx supabase login
    npx supabase link --project-ref TU_REF
    npx supabase secrets set WOMPI_PUBLIC_KEY=... WOMPI_INTEGRITY_SECRET=... WOMPI_EVENTS_SECRET=...
    npx supabase functions deploy wompi --no-verify-jwt
En el panel de Wompi, URL de eventos: https://TU_REF.supabase.co/functions/v1/wompi

## 5. Repositorio y publicación
    git init && git add . && git commit -m "Primera versión"
    git branch -M main
    git remote add origin https://github.com/TU_USUARIO/tienda.git
    git push -u origin main
Luego importa el repositorio en Netlify o Vercel (sin comando de build).

Nunca subas la clave service_role ni los secretos de Wompi al repositorio.
