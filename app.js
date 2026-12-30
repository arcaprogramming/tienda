import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.121.0/+esm';
import { CONFIG } from './config.js';

const db = createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_KEY);
const pagina = document.body.dataset.pagina;
const params = new URLSearchParams(location.search);
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const cop = n => '$' + Number(n).toLocaleString('es-CO');
const fecha = f => new Date(f).toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' });
const wa = texto => `https://wa.me/${CONFIG.WHATSAPP}?text=${encodeURIComponent(texto)}`;
const SIMBOLO = '<svg viewBox="0 0 104 90" aria-hidden="true"><path d="M52 0 104 90H80L52 40 24 90H0ZM52 62 68 90H36Z"/></svg>';
const seCotiza = tipo => tipo === 'reparacion' || tipo === 'web';

/* ---------- Avisos y errores ---------- */
let reloj;
function say(texto, enlace = '') {
  clearTimeout(reloj);
  $('#msg').innerHTML = esc(texto) + enlace;
  reloj = setTimeout(() => $('#msg').textContent = '', 7000);
}
const ERRORES = [
  [/invalid login/i, 'El correo o la contraseña no coinciden.'],
  [/already registered/i, 'Ese correo ya tiene una cuenta. Ingresa con tu contraseña.'],
  [/email not confirmed/i, 'Falta confirmar tu correo. Abre el enlace que te enviamos.'],
  [/rate limit/i, 'Hubo demasiados intentos. Espera unos minutos y vuelve a probar.'],
  [/failed to fetch|network/i, 'No hay conexión. Revisa tu internet y vuelve a intentar.']
];
const explicar = e => ERRORES.find(([r]) => r.test(e?.message))?.[1] || e?.message || 'Algo falló. Vuelve a intentar.';
const ok = ({ data, error }) => { if (error) throw error; return data; };

/* ---------- Carrito ---------- */
const leer = (k, vacio) => { try { return JSON.parse(localStorage.getItem(k)) || vacio; } catch { return vacio; } };
let cart = leer('cart', {});
function guardarCarrito() { localStorage.setItem('cart', JSON.stringify(cart)); cabecera(); }
const maximo = i => Math.min(i.stock ?? 100, 100);

/* ---------- Sesión ---------- */
let user = null, admin = false;
let avisarSesion;
const sesionLista = new Promise(r => avisarSesion = r);

function cabecera() {
  const n = Object.values(cart).reduce((a, b) => a + b, 0);
  $('[data-carrito]').textContent = n ? `Carrito (${n})` : 'Carrito';
  $('[data-cuenta]').textContent = user ? 'Mi cuenta' : 'Ingresar';
}

/* ---------- Piezas ---------- */
const foto = i => `<div class="foto">${i.imagen_url ? `<img src="${esc(i.imagen_url)}" alt="${esc(i.nombre)}" loading="lazy">` : SIMBOLO}</div>`;
const disponible = i => i.stock === 0 ? '<span class="nota">Agotado</span>'
  : i.stock != null && i.stock <= 3 ? `<span class="pocas">${i.stock === 1 ? 'Queda 1 unidad' : `Quedan ${i.stock} unidades`}</span>` : '';
const comprar = i => i.stock === 0
  ? `<a class="boton" href="${wa(`Hola, ¿cuándo vuelven a tener ${i.nombre}?`)}">Preguntar cuándo llega</a>`
  : `<button class="principal" data-add="${i.id}" data-max="${maximo(i)}">Agregar al carrito</button>`;

function tarjeta(i) {
  if (seCotiza(i.tipo)) return `<article class="articulo">${i.imagen_url ? foto(i) : ''}<h3>${esc(i.nombre)}</h3><p>${esc(i.descripcion)}</p>
    <span class="precio">Desde ${cop(i.precio)}</span><div class="acciones"><button data-cotizar="${esc(i.nombre)}">Cotizar</button></div></article>`;
  return `<article class="articulo"><a href="/producto/?id=${i.id}">${foto(i)}<h3>${esc(i.nombre)}</h3></a><p>${esc(i.descripcion)}</p>
    <span class="precio">${cop(i.precio)}</span>${disponible(i)}<div class="acciones">${comprar(i)}</div></article>`;
}

// Sin productos publicados, la página recibe pedidos por encargo. Las demás listas vacías no se muestran.
const ENCARGO = `<div class="dos encargo"><div><h2>Dinos qué buscas</h2><p>Estamos preparando el catálogo. Mientras tanto, escríbenos qué producto necesitas y te decimos si lo tenemos y cuánto cuesta.</p></div>
  <form data-form="encargo"><label class="campo">Producto<input name="producto" required maxlength="160" placeholder="Nombre, marca o modelo"></label>
  <label class="campo">Cantidad<input name="cantidad" type="number" min="1" max="999" value="1" required></label>
  <div class="acciones"><button class="principal">Preguntar por WhatsApp</button></div></form></div>`;

/* ---------- Páginas ---------- */
const paginas = {
  async inicio() {
    const items = ok(await db.from('items').select().eq('activo', true).eq('tipo', 'producto').order('id', { ascending: false }).limit(4));
    const s = $('[data-destacados]');
    if (!items.length) return;
    s.innerHTML = `<div class="fila-titulo"><h2>Últimos productos</h2><a href="/productos/">Ver todos los productos</a></div><div class="catalogo">${items.map(tarjeta).join('')}</div>`;
    s.hidden = false;
  },

  async lista() {
    const caja = $('[data-lista]'), tipo = caja.dataset.lista;
    const items = ok(await db.from('items').select().eq('tipo', tipo).eq('activo', true).order('nombre'));
    if (!items.length) {
      if (tipo === 'producto') caja.innerHTML = ENCARGO; else caja.parentElement.hidden = true;
      return;
    }
    caja.innerHTML = (items.length > 4 ? `<div class="filtros"><label>Buscar<input type="search" data-buscar autocomplete="off"></label>
      <label>Ordenar por<select data-orden><option value="nombre">Nombre</option><option value="menor">Precio más bajo</option><option value="mayor">Precio más alto</option></select></label></div>` : '')
      + '<div class="catalogo" data-resultados></div>';
    const plano = t => String(t ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const pintar = () => {
      const q = plano($('[data-buscar]')?.value).trim(), orden = $('[data-orden]')?.value;
      const r = items.filter(i => plano(`${i.nombre} ${i.descripcion}`).includes(q));
      if (orden === 'menor') r.sort((a, b) => a.precio - b.precio);
      if (orden === 'mayor') r.sort((a, b) => b.precio - a.precio);
      $('[data-resultados]').innerHTML = r.map(tarjeta).join('') || '<p>No encontramos nada con esa búsqueda. Prueba con otra palabra.</p>';
    };
    caja.addEventListener('input', pintar);
    pintar();
  },

  async detalle() {
    const id = Number(params.get('id'));
    const i = id ? ok(await db.from('items').select().eq('id', id).eq('activo', true).in('tipo', ['producto', 'servicio']).maybeSingle()) : null;
    if (!i) {
      document.head.insertAdjacentHTML('beforeend', '<meta name="robots" content="noindex">');
      $('#app').innerHTML = '<div class="encabezado"><h1>Este producto ya no está disponible</h1><p>Puede que se haya agotado o que el enlace esté mal escrito.</p></div><p style="padding-bottom:4rem"><a class="boton principal" href="/productos/">Ver productos</a></p>';
      return;
    }
    const resumen = (i.descripcion || `${i.nombre} en ARCA.`).replace(/\s+/g, ' ').slice(0, 155);
    document.title = `${i.nombre} | ARCA`;
    $('meta[name=description]').content = resumen;
    $('meta[property="og:title"]').content = document.title;
    $('meta[property="og:description"]').content = resumen;
    if (i.imagen_url) $('meta[property="og:image"]').content = i.imagen_url;
    const canonica = Object.assign(document.createElement('link'), { rel: 'canonical', href: `${location.origin}/producto/?id=${i.id}` });
    document.head.append(canonica);
    const ld = document.createElement('script');
    ld.type = 'application/ld+json';
    ld.textContent = JSON.stringify({
      '@context': 'https://schema.org', '@type': i.tipo === 'producto' ? 'Product' : 'Service',
      name: i.nombre, description: i.descripcion || undefined, image: i.imagen_url || undefined,
      offers: { '@type': 'Offer', price: i.precio, priceCurrency: 'COP', url: `${location.origin}/producto/?id=${i.id}`, availability: `https://schema.org/${i.stock === 0 ? 'OutOfStock' : 'InStock'}` }
    });
    document.head.append(ld);
    const [volver, texto] = i.tipo === 'producto' ? ['/productos/', 'Productos'] : ['/servicios/', 'Servicios'];
    $('#app').innerHTML = `<p style="padding-top:1.5rem"><a href="${volver}">${texto}</a></p><article class="detalle">${foto(i)}<div class="cuerpo"><h1>${esc(i.nombre)}</h1>
      <span class="precio">${cop(i.precio)}</span>${disponible(i)}<p class="descripcion">${esc(i.descripcion)}</p>
      <div class="acciones">${comprar(i)}<a class="boton" href="${wa(`Hola, tengo una pregunta sobre ${i.nombre}.`)}">Preguntar por WhatsApp</a></div></div></article>`;
  },

  async carrito() {
    const ids = Object.keys(cart);
    const items = ids.length ? ok(await db.from('items').select().in('id', ids).eq('activo', true)) : [];
    // Lo que se retiró o se agotó sale del carrito: si se quedara, el pago fallaría siempre.
    let ajustes = 0;
    for (const id of ids) {
      const i = items.find(x => String(x.id) === id), tope = i ? maximo(i) : 0;
      if (cart[id] > tope) { ajustes++; if (tope) cart[id] = tope; else delete cart[id]; }
    }
    if (ajustes) guardarCarrito();
    const aviso = ajustes ? '<p class="alerta">Cambiamos tu carrito porque algunos artículos ya no están disponibles o quedan menos unidades.</p>' : '';
    const dentro = items.filter(i => cart[i.id]);
    if (!dentro.length) return `${aviso}<div class="vacio paquetes"><div><h2>Tu carrito está vacío</h2><p>Agrega un producto o servicio para empezar.</p><a class="boton negro" href="/productos/">Ver productos</a></div><img src="/img/productos-celular.webp" alt="" width="1120" height="800"></div>`;
    const total = dentro.reduce((s, i) => s + i.precio * cart[i.id], 0);
    const pedido = `Hola, quiero hacer este pedido:\n${dentro.map(i => `${cart[i.id]} x ${i.nombre}: ${cop(i.precio * cart[i.id])}`).join('\n')}\nTotal: ${cop(total)}`;
    return `${aviso}<div class="filas">${dentro.map(i => `<div class="fila"><span><a href="/producto/?id=${i.id}">${esc(i.nombre)}</a><small>${cop(i.precio)} cada uno</small></span>
      <span class="cantidad"><button data-menos="${i.id}" aria-label="Quitar una unidad de ${esc(i.nombre)}" ${cart[i.id] < 2 ? 'disabled' : ''}>−</button><span>${cart[i.id]}</span><button data-mas="${i.id}" aria-label="Agregar una unidad de ${esc(i.nombre)}" ${cart[i.id] >= maximo(i) ? 'disabled' : ''}>+</button></span>
      <b>${cop(i.precio * cart[i.id])}</b><button class="texto" data-del="${i.id}" aria-label="Eliminar ${esc(i.nombre)}">Eliminar</button></div>`).join('')}</div>
      <div class="total"><span>Total</span><span>${cop(total)}</span></div>
      <div class="acciones"><button class="principal" data-pay="">Pagar en línea</button><a class="boton" href="${esc(wa(pedido))}">Pedir por WhatsApp</a></div>
      <p class="nota" style="margin-top:1rem">El pago en línea se hace en la página de Wompi${user ? '' : ' y necesita una cuenta'}.</p>`;
  },

  async cuenta() {
    await sesionLista;
    if (!user) return `${params.has('pagar') ? '<p class="alerta">Ingresa o crea tu cuenta para pagar. Tu carrito sigue guardado.</p>' : ''}
      <div class="ingreso"><form data-form="login"><label class="campo">Correo<input name="email" type="email" autocomplete="email" required></label>
      <label class="campo">Contraseña<small>Mínimo 8 caracteres</small><input name="password" type="password" autocomplete="current-password" required minlength="8"></label>
      <div class="acciones"><button class="principal" value="in">Ingresar</button><button value="up">Crear cuenta</button></div>
      <div><button class="texto" type="button" data-olvido>Olvidé mi contraseña</button></div></form>
      <section><h2>Para qué sirve la cuenta</h2><ul class="lista"><li>Pagar en línea.</li><li>Ver el estado de tus pedidos.</li><li>Consultar el precio de tus cotizaciones y aceptarlas.</li></ul><p>Para pedir por WhatsApp no necesitas cuenta.</p></section></div>`;
    if (params.has('clave')) return `<form data-form="clave"><label class="campo">Nueva contraseña<small>Mínimo 8 caracteres</small><input name="password" type="password" autocomplete="new-password" required minlength="8"></label><div class="acciones"><button class="principal">Guardar contraseña</button></div></form>`;
    const o = ok(await db.from('orders').select('*, order_items(cantidad, items(nombre))').eq('user_id', user.id).order('creado', { ascending: false }));
    const q = ok(await db.from('quotes').select().eq('user_id', user.id).order('creado', { ascending: false }));
    const aviso = params.has('id') ? 'Wompi nos avisa cuando el pago queda aprobado. Si tu pedido sigue pendiente, espera un momento y vuelve a cargar esta página antes de pagar otra vez.'
      : params.has('fallo') ? 'Guardamos tu pedido, pero no pudimos abrir el pago. Usa el botón Pagar para intentarlo de nuevo.' : '';
    return `${aviso ? `<p class="alerta">${aviso}</p>` : ''}<div class="acciones"><span>${esc(user.email)}</span>${admin ? '<a class="boton" href="/admin/">Administrar</a>' : ''}<button data-out>Cerrar sesión</button></div>
      <section class="bloque"><h2>Pedidos</h2>${o.length ? `<div class="filas">${o.map(p => `<div class="fila"><span>${resumen(p)}<small>${fecha(p.creado)}</small></span><b>${cop(p.total)}</b>${estado(p.estado)}
        ${p.estado === 'pendiente' ? `<span class="acciones"><button class="principal" data-pay="${p.id}">Pagar</button><button data-anular="${p.id}">Anular</button></span>` : ''}</div>`).join('')}</div>` : '<p>Todavía no tienes pedidos. <a href="/productos/">Ver productos</a></p>'}</section>
      <section class="bloque"><h2>Cotizaciones</h2>${q.length ? `<div class="filas">${q.map(c => `<div class="fila"><span>${esc(c.detalle)}<small>${fecha(c.creado)}</small></span>${c.precio != null ? `<b>${cop(c.precio)}</b>` : ''}${estado(c.estado)}
        ${c.estado === 'cotizada' ? `<a class="boton principal" href="${esc(wa(`Hola, acepto la cotización ${c.id} por ${cop(c.precio)}.`))}">Aceptar por WhatsApp</a>` : ''}</div>`).join('')}</div>` : '<p>Todavía no has pedido cotizaciones. Puedes pedir una para <a href="/reparaciones/#cotizar">una reparación</a> o <a href="/paginas-web/#cotizar">una página web</a>.</p>'}</section>`;
  },

  async admin() {
    await sesionLista;
    if (!admin) return '<p>Esta página es solo para administradores. <a href="/cuenta/">Ir a mi cuenta</a></p>';
    const items = articulos = ok(await db.from('items').select().order('tipo').order('nombre'));
    const q = ok(await db.from('quotes').select().order('creado', { ascending: false }));
    const o = ok(await db.from('orders').select('*, profiles(nombre), order_items(cantidad, items(nombre))').order('creado', { ascending: false }));
    return `<section><h2>Pedidos</h2>${o.length ? `<div class="filas">${o.map(p => `<div class="fila"><span>${resumen(p)}<small>${fecha(p.creado)}, ${esc(p.profiles?.nombre)}, pedido ${p.id.slice(0, 8)}</small>${p.revisar && p.estado === 'pagado' ? '<small class="pocas">Pagado sin inventario suficiente. Contacta al cliente.</small>' : ''}</span><b>${cop(p.total)}</b>${estado(p.estado)}
        ${p.estado === 'pagado' ? `<button data-done="${p.id}">Marcar entregado</button>` : ''}${p.estado === 'pendiente' ? `<button data-anular="${p.id}">Anular</button>` : ''}</div>`).join('')}</div>` : '<p>Aún no hay pedidos.</p>'}</section>
      <section class="bloque"><h2>Cotizaciones</h2>${q.length ? `<div class="filas">${q.map(c => `<div class="fila"><span>${esc(c.detalle)}<small>${TIPOS[c.tipo]}, ${fecha(c.creado)}, responder a ${esc(c.contacto)}</small></span>${c.precio != null ? `<b>${cop(c.precio)}</b>` : ''}${estado(c.estado)}
        ${c.estado !== 'cerrada' ? `<span class="acciones"><button data-quote="${c.id}">${c.precio != null ? 'Cambiar precio' : 'Poner precio'}</button><button data-cerrar="${c.id}">Cerrar</button></span>` : ''}</div>`).join('')}</div>` : '<p>Aún no hay cotizaciones.</p>'}</section>
      <section class="bloque"><h2 id="titulo-item">Agregar al catálogo</h2><form data-form="item" id="item"><input type="hidden" name="id">
        <label class="campo">Tipo<select name="tipo">${Object.entries(TIPOS).map(([k, t]) => `<option value="${k}">${t}</option>`).join('')}</select></label>
        <label class="campo">Nombre<input name="nombre" required></label>
        <label class="campo">Descripción<textarea name="descripcion"></textarea></label>
        <label class="campo">Precio en pesos<small>En reparaciones y páginas web se muestra como “Desde”</small><input name="precio" type="number" min="0" step="1" required></label>
        <label class="campo">Unidades disponibles<small>Déjalo vacío si no llevas inventario</small><input name="stock" type="number" min="0" step="1"></label>
        <label class="campo">Enlace de la foto<input name="imagen_url" type="url" placeholder="https://"></label>
        <label><input type="checkbox" name="activo" checked>Visible en la tienda</label>
        <div class="acciones"><button class="principal">Guardar</button><button type="reset">Limpiar</button></div></form></section>
      <section class="bloque"><h2>Catálogo</h2>${items.length ? `<div class="filas">${items.map(i => `<div class="fila"><span>${esc(i.nombre)}<small>${TIPOS[i.tipo]}${i.stock != null ? `, ${i.stock} disponibles` : ''}${i.activo ? '' : ', oculto'}</small></span><b>${cop(i.precio)}</b><button data-edit="${i.id}">Editar</button></div>`).join('')}</div>` : '<p>El catálogo está vacío. Agrega el primer artículo con el formulario.</p>'}</section>`;
  }
};
let articulos = [];
const TIPOS = { producto: 'Producto', servicio: 'Servicio', reparacion: 'Reparación', web: 'Página web' };
const estado = e => `<span class="estado ${esc(e)}">${esc(e[0].toUpperCase() + e.slice(1))}</span>`;
const resumen = p => (p.order_items || []).map(l => `${l.cantidad} x ${esc(l.items?.nombre || 'Artículo retirado')}`).join(', ') || 'Pedido';

async function render() {
  cabecera();
  try {
    const html = await paginas[pagina]?.();
    if (html != null) $('#app').innerHTML = html;
  } catch (e) {
    console.error(e);
    const caja = $('#app') || $('[data-lista]');
    if (caja) caja.innerHTML = `<div class="vacio"><h2>No pudimos cargar esta parte</h2><p>${esc(explicar(e))}</p><button data-recargar>Volver a intentar</button></div>`;
  }
}

// La foto viaja hasta el carrito para que se vea dónde quedó el producto.
function volarAlCarrito(boton) {
  const foto = boton.closest('article')?.querySelector('.foto'), destino = $('[data-carrito]');
  if (!foto || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const a = foto.getBoundingClientRect(), z = destino.getBoundingClientRect(), copia = foto.cloneNode(true);
  copia.classList.add('volando');
  Object.assign(copia.style, { left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px` });
  document.body.append(copia);
  const x = z.left + z.width / 2 - a.left - a.width / 2, y = z.top + z.height / 2 - a.top - a.height / 2, fin = 36 / a.width;
  copia.animate([
    { transform: 'none' },
    { transform: `translate(${x * .45}px,${y * .75 - 40}px) scale(${(1 + fin) / 2.4}) rotate(-6deg)`, offset: .55 },
    { transform: `translate(${x}px,${y}px) scale(${fin})`, opacity: .4 }
  ], { duration: 620, easing: 'cubic-bezier(.4,0,.2,1)' }).finished.finally(() => {
    copia.remove(); destino.classList.remove('salto'); void destino.offsetWidth; destino.classList.add('salto');
  });
}

/* ---------- Acciones ---------- */
async function pagar(id) {
  await sesionLista;
  if (!user) return location.href = '/cuenta/?pagar';
  if (!id) {
    id = ok(await db.rpc('crear_pedido', { carrito: Object.entries(cart).map(([id, cantidad]) => ({ id: +id, cantidad })) }));
    cart = {}; guardarCarrito();
  }
  const { data, error } = await db.functions.invoke('wompi', { body: { order_id: id, volver: `${location.origin}/cuenta/` } });
  location.href = error || !data?.url ? '/cuenta/?fallo' : data.url;
}

const acciones = {
  async add(id, b) {
    const n = cart[id] || 0;
    if (n >= +b.dataset.max) return say('Ya tienes en el carrito todas las unidades disponibles.');
    cart[id] = n + 1; volarAlCarrito(b); guardarCarrito(); say('Agregado al carrito.', '<a href="/carrito/">Ver carrito</a>');
  },
  async mas(id) { cart[id]++; guardarCarrito(); await render(); },
  async menos(id) { cart[id]--; guardarCarrito(); await render(); },
  async del(id) { delete cart[id]; guardarCarrito(); await render(); },
  async pay(id) { await pagar(id); },
  async out() { ok(await db.auth.signOut()); },
  async recargar() { location.reload(); },
  async anular(id) {
    if (!confirm('¿Anular este pedido? Los artículos vuelven a quedar disponibles.')) return;
    ok(await db.rpc('anular_pedido', { pid: id })); say('Pedido anulado.'); await render();
  },
  async olvido() {
    const correo = $('[name=email]');
    if (!correo.reportValidity()) return;
    ok(await db.auth.resetPasswordForEmail(correo.value, { redirectTo: `${location.origin}/cuenta/` }));
    say('Si ese correo tiene cuenta, te llegará un enlace para cambiar la contraseña.');
  },
  async cotizar(nombre) {
    const t = $('[name=detalle]');
    if (!t.value) t.value = `Me interesa: ${nombre}. `;
    $('#cotizar').scrollIntoView(); t.focus();
  },
  async edit(id) {
    const i = articulos.find(x => String(x.id) === id), f = $('#item');
    for (const [k, v] of Object.entries(i)) if (f.elements[k]) k === 'activo' ? f.elements[k].checked = v : f.elements[k].value = v ?? '';
    $('#titulo-item').textContent = `Editar ${i.nombre}`; $('#titulo-item').scrollIntoView();
  },
  async quote(id) {
    const texto = prompt('Precio en pesos, solo números');
    if (texto === null) return;
    const p = Number(texto.replace(/[.\s$]/g, ''));
    if (!texto.trim() || !Number.isInteger(p) || p < 0) return say('Escribe el precio solo con números, por ejemplo 150000.');
    ok(await db.from('quotes').update({ precio: p, estado: 'cotizada' }).eq('id', id)); say('Precio guardado.'); await render();
  },
  async cerrar(id) { ok(await db.from('quotes').update({ estado: 'cerrada' }).eq('id', id)); say('Cotización cerrada.'); await render(); },
  async done(id) { ok(await db.from('orders').update({ estado: 'entregado' }).eq('id', id)); say('Pedido entregado.'); await render(); }
};

document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  const k = Object.keys(b.dataset).find(k => acciones[k]); if (!k) return;
  b.disabled = true;
  try { await acciones[k](b.dataset[k], b); } catch (err) { console.error(err); say(explicar(err)); } finally { b.disabled = false; }
});

const formularios = {
  async encargo(v) { location.href = wa(`Hola, estoy buscando este producto: ${v.producto}.\nCantidad: ${v.cantidad}`); },
  async login(v, f, boton) {
    const nuevo = boton === 'up';
    const data = ok(await (nuevo ? db.auth.signUp({ ...v, options: { emailRedirectTo: `${location.origin}/cuenta/` } }) : db.auth.signInWithPassword(v)));
    if (!data.session) return say('Te enviamos un correo. Abre el enlace para confirmar tu cuenta.');
    if (params.has('pagar')) location.href = '/carrito/';
  },
  async clave(v) {
    ok(await db.auth.updateUser(v));
    location.href = '/cuenta/';
  },
  async cotizar(v, f, boton) {
    const tipo = f.dataset.tipo;
    if (boton === 'wa') return location.href = wa(`Hola, quiero cotizar ${tipo === 'web' ? 'una página web' : 'una reparación'}.\n${v.detalle}\nMi contacto: ${v.contacto}`);
    await sesionLista;
    if (!user) {
      sessionStorage.setItem(`borrador-${tipo}`, JSON.stringify(v));
      return say('Para guardar la solicitud necesitas una cuenta. Lo que escribiste no se pierde.', '<a href="/cuenta/">Ingresar</a>');
    }
    ok(await db.from('quotes').insert({ ...v, tipo }));
    sessionStorage.removeItem(`borrador-${tipo}`); f.reset();
    say('Solicitud enviada. Verás el precio en tu cuenta.', '<a href="/cuenta/">Mi cuenta</a>');
  },
  async item(v) {
    const { id, ...row } = v;
    Object.assign(row, { precio: +row.precio, stock: row.stock === '' ? null : +row.stock, imagen_url: row.imagen_url || null, activo: 'activo' in v });
    ok(await (id ? db.from('items').update(row).eq('id', id) : db.from('items').insert(row)));
    say('Guardado.'); await render();
  }
};

document.addEventListener('submit', async e => {
  const f = e.target, hacer = formularios[f.dataset.form]; if (!hacer) return;
  e.preventDefault();
  const b = e.submitter, v = Object.fromEntries(new FormData(f));
  if (b) b.disabled = true;
  try { await hacer(v, f, b?.value); } catch (err) { console.error(err); say(explicar(err)); } finally { if (b) b.disabled = false; }
});
document.addEventListener('reset', e => { if (e.target.id === 'item') { e.target.elements.id.value = ''; $('#titulo-item').textContent = 'Agregar al catálogo'; } });

/* ---------- Arranque ---------- */
for (const a of document.querySelectorAll('[data-wa]')) a.href = wa(a.dataset.wa);
const cotizador = $('[data-form=cotizar]');
if (cotizador) {
  let borrador = {};
  try { borrador = JSON.parse(sessionStorage.getItem(`borrador-${cotizador.dataset.tipo}`)) || {}; } catch { /* borrador ilegible */ }
  for (const [k, v] of Object.entries(borrador)) if (cotizador.elements[k]) cotizador.elements[k].value = v;
}

// Supabase repite este aviso al volver a la pestaña o renovar la sesión.
// Solo se vuelve a dibujar si cambió la persona; así no se borra lo que alguien está escribiendo.
let primera = true;
db.auth.onAuthStateChange((evento, s) => setTimeout(async () => {
  if (evento === 'PASSWORD_RECOVERY') return location.href = '/cuenta/?clave';
  const antes = user?.id;
  user = s?.user ?? null;
  if (user?.id !== antes) admin = user ? (await db.from('profiles').select('role').eq('id', user.id).maybeSingle()).data?.role === 'admin' : false;
  avisarSesion();
  cabecera();
  if (!primera && user?.id !== antes && ['cuenta', 'admin', 'carrito'].includes(pagina)) render();
  primera = false;
}));
render();
