"""Secciones interactivas de las páginas internas. demos.js les da el movimiento."""

# ---------- Reparaciones: equipo abierto por partes ----------
# Contorno de cada pieza en porcentaje de img/despiece.webp (salen del estudio de fotos: window.estudio.siluetas).
SILUETAS = {
    'pantalla': ['12.7 8.4 13.0 7.3 13.8 6.7 14.6 6.4 58.8 2.7 60.0 2.7 60.9 3.1 61.4 3.8 63.6 25.7 63.5 26.6 63.0 27.3 62.0 27.7 59.3 28.1 22.5 33.0 19.5 33.3 18.6 33.4 17.6 33.2 16.8 32.6 16.4 31.7'],
    'bateria': ['32.4 70.7 45.7 67.8 58.8 65.1 70.7 62.8 77.6 66.1 38.9 74.8'],
    'placa': ['22.9 55.6 63.8 48.4 72.9 51.5 75.3 52.6 76.9 53.3 75.1 54.2 31.3 62.4 29.0 61.2 27.6 60.4 24.0 57.7'],
    'carcasa': ['17.6 40.7 18.4 40.2 19.3 40.0 60.6 34.0 61.4 33.9 62.5 33.9 63.5 34.1 81.8 40.6 82.6 41.1 82.0 41.9 37.4 49.4 36.4 49.5 35.5 49.6 34.7 49.5 33.7 49.3 18.1 41.4', '20.2 80.3 21.0 79.6 59.7 71.0 60.8 70.9 61.8 70.9 62.7 71.2 79.3 80.2 79.9 80.8 79.9 82.0 76.8 86.6 58.1 91.8 38.7 95.2 35.7 94.2 20.3 82.0']}
def despiece():
    recorte = lambda p: ','.join('% '.join(q) + '%' for q in zip(*[iter(p.split())] * 2))
    piezas = ''.join(f'<i class="pieza" data-pieza="{n}" style="clip-path:polygon({recorte(p)})"></i>' for n, ps in SILUETAS.items() for p in ps)
    return f'<div class="despiece" aria-hidden="true"><img src="/img/despiece.webp" alt="" width="900" height="1300" loading="lazy">{piezas}</div>'

PARTES = [
    ('pantalla', 'Pantalla', 'la pantalla', ['Está rota o rayada', 'No da imagen', 'No responde al tacto', 'Tiene manchas o líneas']),
    ('bateria', 'Batería o carga', 'la batería o la carga', ['Se descarga muy rápido', 'No carga', 'Se apaga aunque tenga carga', 'Está inflada']),
    ('placa', 'No funciona bien por dentro', 'algo interno', ['No enciende', 'Se reinicia o se queda pegado', 'Se calienta mucho', 'Se mojó']),
    ('carcasa', 'Golpes, botones o conectores', 'la carcasa, un botón o un conector', ['Tiene un golpe', 'Un botón no funciona', 'Un conector está flojo', 'No suena o no graba audio']),
]
def falla():
    op = ''.join(f'''<div class="opcion"><label><input type="radio" name="parte" value="{v}" data-nombre="{n}"{' checked' if i == 0 else ''}>{t}</label>
<div class="sintomas">{''.join(f'<label><input type="checkbox" name="sintoma" value="{s}">{s}</label>' for s in ss)}</div></div>''' for i, (v, t, n, ss) in enumerate(PARTES))
    return f'''
<section class="oscuro"><form class="ancho seccion falla" data-falla>
{despiece()}
<div><h2>¿Qué parte falla?</h2><p>Marca lo que notas y lo pasamos a tu solicitud. También puedes tocar la foto.</p>
<fieldset><legend class="oculto">Parte que falla</legend>{op}
<div class="opcion"><label><input type="radio" name="parte" value="nose">No estoy seguro</label></div></fieldset>
<button class="principal">Pasar a mi solicitud</button></div>
</form></section>'''

# ---------- Páginas web: vista previa ----------
TIPOS = [('presentacion', 'Página de presentación', 'Quién eres, qué ofreces y cómo contactarte.'),
         ('catalogo', 'Catálogo con pedidos por WhatsApp', 'Tus clientes ven productos y precios, y te envían el pedido listo.'),
         ('tienda', 'Tienda con pagos en línea', 'Carrito, pagos, inventario y un panel para administrar los pedidos.')]
EXTRAS = [('fotos', 'Galería de fotos', 'galería de fotos'), ('citas', 'Reserva de citas', 'reserva de citas'), ('mapa', 'Mapa y horarios', 'mapa con horarios'), ('idiomas', 'Versión en inglés', 'versión en inglés')]
COLORES = [('#1a7bff', '#07090d', 'azul'), ('#c8102e', '#ffffff', 'rojo'), ('#0b7a4b', '#ffffff', 'verde'), ('#ffb62e', '#07090d', 'amarillo'), ('#07090d', '#ffffff', 'negro')]
def armar():
    tipos = ''.join(f'<label class="tipo"><input type="radio" name="tipo" value="{v}"{" checked" if v == "catalogo" else ""}><span><b>{t}</b><small>{d}</small></span></label>' for v, t, d in TIPOS)
    extras = ''.join(f'<label><input type="checkbox" name="extra" value="{v}" data-nombre="{n}">{t}</label>' for v, t, n in EXTRAS)
    colores = ''.join(f'<label title="{n.capitalize()}"><input type="radio" name="color" value="{c}" data-sobre="{s}" data-nombre="{n}" aria-label="{n.capitalize()}" style="--c:{c}"{" checked" if i == 0 else ""}></label>' for i, (c, s, n) in enumerate(COLORES))
    prod = ''.join(f'<div><i></i><b>Producto {i}</b><span>$ {p}</span></div>' for i, p in [(1, '25.000'), (2, '40.000'), (3, '18.000')])
    dias = ''.join(f'<span{" class=on" if i == 2 else ""}>{d}</span>' for i, d in enumerate(['Lun', 'Mar', 'Mié', 'Jue', 'Vie']))
    horas = ''.join(f'<span{" class=on" if i == 1 else ""}>{h}</span>' for i, h in enumerate(['9:00', '10:30', '2:00', '4:30']))
    return f'''
<section><form class="ancho seccion armar" data-armar>
<div class="controles"><h2>Arma tu página</h2><p>Elige lo que necesitas y mira cómo cambia. Después nos envías esa idea y te damos el precio.</p>
<label class="campo">Nombre de tu negocio<input name="nombre" maxlength="28" autocomplete="organization" placeholder="Tu negocio"></label>
<fieldset><legend>Qué debe hacer</legend>{tipos}</fieldset>
<fieldset><legend>Qué más quieres incluir</legend><div class="extras">{extras}</div></fieldset>
<fieldset><legend>Color principal</legend><div class="colores">{colores}</div></fieldset>
<button class="principal">Pedir precio para esta página</button></div>
<div class="muestra"><div class="vista" aria-hidden="true" style="--marca:#1a7bff;--sobre:#07090d">
<div class="v-barra"><i></i><i></i><i></i><span data-v="url">tunegocio.com</span></div>
<div class="v-hoja" tabindex="-1">
<div class="v-cab"><b data-v="nombre">Tu negocio</b><span class="v-idioma" data-si="idiomas">ES / EN</span><span class="v-carro" data-si="tienda">Carrito (2)</span></div>
<div class="v-portada"><strong data-v="nombre">Tu negocio</strong><p>Aquí cuentas en una frase qué haces y para quién.</p><span class="v-boton" data-v="boton">Pedir por WhatsApp</span></div>
<div class="v-bloque si" data-si="productos"><div><h4>Productos</h4><div class="v-prod">{prod}</div></div></div>
<div class="v-bloque" data-si="fotos"><div><h4>Fotos</h4><div class="v-fotos"><i></i><i></i><i></i><i></i></div></div></div>
<div class="v-bloque" data-si="citas"><div><h4>Reserva tu cita</h4><div class="v-chips">{dias}</div><div class="v-chips">{horas}</div></div></div>
<div class="v-bloque" data-si="mapa"><div><h4>Dónde estamos</h4><div class="v-mapa"><svg viewBox="0 0 520 170" preserveAspectRatio="xMidYMid slice"><path fill="#dfe5ee" d="M0 0h520v170H0z"/><path stroke="#fff" stroke-width="13" fill="none" d="M-10 40 540 92M90-10 62 180M236-10 214 180M392-10 420 180M-10 138 540 150"/><path class="v-pin" d="M300 34a26 26 0 0 1 26 26c0 20-26 46-26 46s-26-26-26-46a26 26 0 0 1 26-26Z"/><circle cx="300" cy="60" r="9" fill="#fff"/></svg><p><b>Horario</b>Lunes a viernes, 8:00 a 18:00<br>Sábados, 9:00 a 13:00</p></div></div></div>
<div class="v-pie"><b data-v="nombre">Tu negocio</b></div>
</div></div><p class="nota">Vista de ejemplo. Tu página se diseña con tus textos y tus fotos.</p></div>
</form></section>'''

# ---------- Servicios: ejemplos ----------
INVENTARIO = [('Aceite de motor 1 L', 24, ''), ('Bujía estándar', 6, 'pocas'), ('Filtro de aire', 12, ''), ('Pastillas de freno', 0, 'sin'), ('Batería 12 V', 3, 'pocas')]
def casos():
    filas = ''.join(f'<li class="d-fila"><span>{n}</span><b class="{c}">{f"{q} unidades" if q else "Agotado"}</b></li>' for n, q, c in INVENTARIO)
    c = [('software', 'Software a la medida', 'Una aplicación hecha para la forma en que trabajas, cuando los programas que ya existen no te sirven.',
          f'<label class="campo">Buscar en el inventario<input type="search" data-inventario autocomplete="off" placeholder="Por ejemplo: filtro"></label><ul class="d-lista">{filas}</ul><p class="d-nada" hidden>No hay nada con ese nombre.</p>',
          'Ejemplo: el inventario de un taller. Escribe para buscar.'),
         ('ia', 'Inteligencia artificial', 'Para responder preguntas frecuentes, clasificar información o preparar textos y documentos.',
          '<div class="d-chat"><p class="d-cliente">Buenas, ¿abren los sábados? Necesito cambiar un filtro.</p><p class="d-resp">Sí, los sábados abrimos de 9:00 a 13:00. El cambio de filtro no necesita cita.</p><p class="d-cliente">¿Y me hacen descuento si llevo dos carros?</p><p class="d-resp">Eso lo decide una persona del equipo. Ya le pasé tu mensaje.</p></div>',
          'Ejemplo: responde con la información del negocio y pasa a una persona lo que no puede decidir.'),
         ('automatizacion', 'Automatización', 'Conectamos las herramientas que usas para no copiar los mismos datos de un lado a otro.',
          '<ol class="d-pasos"><li><b>Un cliente llena el formulario</b>Escribe su nombre, su teléfono y lo que necesita.</li><li><b>Se guarda en tu hoja de cálculo</b>Nadie tiene que copiar los datos.</li><li><b>Te llega un aviso</b>Con los datos listos para responder.</li><li><b>El cliente recibe la confirmación</b>Sabe que su solicitud llegó.</li></ol>',
          'Ejemplo: lo que pasa cuando alguien llena un formulario.'),
         ('sistemas', 'Sistemas', 'Organizamos la información de tu negocio para que puedas consultarla cuando la necesites.',
          '<table class="d-tabla"><thead><tr><th scope="col">Cliente</th><th scope="col">Trabajo</th><th scope="col">Estado</th></tr></thead><tbody><tr><td>Cliente 1</td><td>Cambio de aceite</td><td>Terminado</td></tr><tr><td>Cliente 2</td><td>Revisión de frenos</td><td>En proceso</td></tr><tr><td>Cliente 3</td><td>Cambio de batería</td><td>Falta repuesto</td></tr></tbody></table>',
          'Ejemplo: los trabajos del día en una sola tabla.')]
    tabs = ''.join(f'<button type="button" role="tab" id="t-{k}" aria-controls="p-{k}">{t}</button>' for k, t, *_ in c)
    pan = ''.join(f'<div role="tabpanel" id="p-{k}" aria-labelledby="t-{k}"><h3>{t}</h3><p>{d}</p><div class="demo">{demo}</div><p class="nota">{nota}</p></div>' for k, t, d, demo, nota in c)
    return f'''
<section class="blanca"><div class="ancho seccion" data-casos><h2>Míralo con un ejemplo</h2>
<div class="casos"><div class="pestanas" role="tablist" aria-label="Servicios" aria-orientation="vertical">{tabs}</div><div>{pan}</div></div></div></section>'''
