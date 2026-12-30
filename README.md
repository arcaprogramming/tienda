# Tienda, servicios y cotizaciones

## 1. Supabase
1. Crea un proyecto en supabase.com.
2. SQL Editor: pega y ejecuta `supabase/schema.sql` (una sola vez).
3. En los ajustes de API copia la URL y la clave anon/publishable a `config.js`, junto con tu WhatsApp y redes.
4. Authentication > URL Configuration: pon la dirección de tu página como Site URL.

## 2. Hazte admin
Crea tu cuenta en la página y ejecuta en SQL Editor:

    update profiles set role = 'admin' where nombre = 'TU_CORREO';

Recarga y aparecerá "Administrar".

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
