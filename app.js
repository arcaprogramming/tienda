import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
import { CONFIG } from './config.js';
const db = createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_KEY);
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const cop = n => '$' + Number(n).toLocaleString('es-CO');
const say = t => $('#msg').textContent = t;
const ok = ({ data, error }) => { if (error) { say(error.message); throw error; } return data; };
let user, admin = false, view = 'producto';
let cart = JSON.parse(localStorage.getItem('cart') || '{}');
const save = () => { localStorage.setItem('cart', JSON.stringify(cart)); nav(); };

function nav() {
  const n = Object.values(cart).reduce((a, b) => a + b, 0);
  const tabs = { producto: 'Productos', servicio: 'Servicios', reparacion: 'Reparaciones', web: 'Páginas web', carrito: `Carrito (${n})`, cuenta: user ? 'Mi cuenta' : 'Ingresar' };
  if (admin) tabs.admin = 'Administrar';
  $('#nav').innerHTML = Object.entries(tabs).map(([k, t]) => `<button data-go="${k}" class="${k === view ? 'p' : ''}">${t}</button>`).join('');
}

const views = {
  async catalogo() {
    const items = ok(await db.from('items').select().eq('tipo', view).eq('activo', true).order('nombre'));
    const quote = view === 'reparacion' || view === 'web';
    return '<div class="grid">' + (items.map(i => `<article class="card">${i.imagen_url ? `<img src="${esc(i.imagen_url)}" alt="">` : ''}
      <div><h2>${esc(i.nombre)}</h2>${esc(i.descripcion)}</div><b>${quote ? 'Desde ' : ''}${cop(i.precio)}</b>
      ${quote ? '' : i.stock === 0 ? 'Agotado' : `<button data-add="${i.id}">Agregar al carrito</button>`}</article>`).join('') || '<p>Aún no hay nada publicado aquí.</p>') + '</div>'
      + (quote ? `<h2>Pide tu cotización</h2><form id="cotizar"><textarea name="detalle" required minlength="10" maxlength="2000" rows="4" placeholder="Cuéntanos qué necesitas"></textarea><input name="contacto" required placeholder="Tu WhatsApp o correo"><button class="p">Enviar solicitud</button></form>` : '');
  },
  async carrito() {
    const ids = Object.keys(cart);
    if (!ids.length) return '<p>Tu carrito está vacío. Agrega productos o servicios.</p>';
    const items = ok(await db.from('items').select().in('id', ids));
    const total = items.reduce((s, i) => s + i.precio * cart[i.id], 0);
    return items.map(i => `<div class="row"><span>${esc(i.nombre)} × ${cart[i.id]}</span><b>${cop(i.precio * cart[i.id])}</b><button data-del="${i.id}">Quitar</button></div>`).join('')
      + `<h2>Total ${cop(total)}</h2><button class="p" data-pay="">Pagar con Wompi</button>`;
  },
  async cuenta() {
    if (!user) return `<form id="login"><input name="email" type="email" required placeholder="Correo"><input name="password" type="password" required minlength="8" placeholder="Contraseña"><button class="p" value="in">Ingresar</button><button value="up">Crear cuenta</button></form>`;
    const o = ok(await db.from('orders').select().eq('user_id', user.id).order('creado', { ascending: false }));
    const q = ok(await db.from('quotes').select().eq('user_id', user.id).order('creado', { ascending: false }));
    return `<button data-out>Cerrar sesión</button><h2>Mis pedidos</h2>` + o.map(p => `<div class="row"><span>${p.creado.slice(0, 10)}</span><b>${cop(p.total)}</b>${p.estado}${p.estado === 'pendiente' ? `<button data-pay="${p.id}">Pagar</button>` : ''}</div>`).join('')
      + '<h2>Mis cotizaciones</h2>' + q.map(c => `<div class="row"><span>${esc(c.detalle)}</span>${c.precio != null ? cop(c.precio) : c.estado}</div>`).join('');
  },
  async admin() {
    const items = ok(await db.from('items').select().order('tipo'));
    const q = ok(await db.from('quotes').select().order('creado', { ascending: false }));
    const o = ok(await db.from('orders').select().order('creado', { ascending: false }));
    return `<h2>Crear o editar</h2><form id="item"><input type="hidden" name="id"><select name="tipo"><option>producto</option><option>servicio</option><option>reparacion</option><option>web</option></select>
      <input name="nombre" required placeholder="Nombre"><textarea name="descripcion" placeholder="Descripción"></textarea><input name="precio" type="number" min="0" required placeholder="Precio en pesos"><input name="stock" type="number" min="0" placeholder="Inventario (opcional)"><input name="imagen_url" type="url" placeholder="Enlace de la imagen"><label><input type="checkbox" name="activo" checked> Visible</label><button class="p">Guardar</button></form>`
      + items.map(i => `<div class="row"><span>${esc(i.nombre)} (${i.tipo}${i.activo ? '' : ', oculto'})</span>${cop(i.precio)}<button data-edit='${esc(JSON.stringify(i))}'>Editar</button></div>`).join('')
      + '<h2>Cotizaciones</h2>' + q.map(c => `<div class="row"><span>${c.tipo}: ${esc(c.detalle)} (${esc(c.contacto)})</span>${c.precio != null ? cop(c.precio) : ''}<button data-quote="${c.id}">Poner precio</button></div>`).join('')
      + '<h2>Pedidos</h2>' + o.map(p => `<div class="row"><span>${p.creado.slice(0, 10)} ${p.id.slice(0, 8)}</span>${cop(p.total)} ${p.estado}${p.estado === 'pagado' ? `<button data-done="${p.id}">Marcar entregado</button>` : ''}</div>`).join('');
  }
};

async function render() { nav(); $('#app').innerHTML = await (views[view] || views.catalogo)(); }

document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (d.go) { view = d.go; say(''); await render(); return $('#barra').scrollIntoView(); }
  if (d.add) { cart[d.add] = (cart[d.add] || 0) + 1; save(); say('Agregado al carrito'); }
  if (d.del) { delete cart[d.del]; save(); render(); }
  if ('out' in d) await db.auth.signOut();
  if ('pay' in d) {
    if (!user) { view = 'cuenta'; say('Ingresa para pagar'); return render(); }
    b.disabled = true;
    try {
      let id = d.pay;
      if (!id) {
        id = ok(await db.rpc('crear_pedido', { carrito: Object.entries(cart).map(([id, cantidad]) => ({ id: +id, cantidad })) }));
        cart = {}; save();
      }
      const { url } = ok(await db.functions.invoke('wompi', { body: { order_id: id, volver: location.href.split('?')[0] } }));
      location.href = url;
    } finally { b.disabled = false; }
  }
  if (d.edit) {
    const i = JSON.parse(d.edit), f = $('#item');
    for (const [k, v] of Object.entries(i)) if (f[k]) k === 'activo' ? f[k].checked = v : f[k].value = v ?? '';
    f.scrollIntoView();
  }
  if (d.quote) {
    const p = parseInt(prompt('Precio en pesos'), 10);
    if (p >= 0) { ok(await db.from('quotes').update({ precio: p, estado: 'cotizada' }).eq('id', d.quote)); render(); }
  }
  if (d.done) { ok(await db.from('orders').update({ estado: 'entregado' }).eq('id', d.done)); render(); }
});

document.addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target, v = Object.fromEntries(new FormData(f));
  if (f.id === 'login') {
    const data = ok(await db.auth[e.submitter.value === 'up' ? 'signUp' : 'signInWithPassword'](v));
    if (!data.session) say('Revisa tu correo para confirmar la cuenta');
  }
  if (f.id === 'cotizar') {
    if (!user) return say('Primero ingresa o crea tu cuenta');
    ok(await db.from('quotes').insert({ ...v, tipo: view })); f.reset(); say('Solicitud enviada. Te responderemos pronto.');
  }
  if (f.id === 'item') {
    const { id, ...row } = v;
    Object.assign(row, { precio: +row.precio, stock: row.stock === '' ? null : +row.stock, activo: 'activo' in v });
    ok(await (id ? db.from('items').update(row).eq('id', id) : db.from('items').insert(row))); say('Guardado'); render();
  }
});

db.auth.onAuthStateChange((_, s) => setTimeout(async () => {
  user = s?.user;
  admin = user ? (await db.from('profiles').select('role').eq('id', user.id).single()).data?.role === 'admin' : false;
  if (!admin && view === 'admin') view = 'producto';
  render();
}));

$('#wa').href = `https://wa.me/${CONFIG.WHATSAPP}?text=${encodeURIComponent('Hola, quiero información')}`;
$('#redes').innerHTML = Object.entries(CONFIG.REDES).map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join('');
