// Herramientas de las páginas internas: diagnóstico de reparaciones, vista previa de páginas web y ejemplos de servicios.
// Sin este archivo las páginas siguen completas: solo se pierde la interacción.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lista = a => a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} y ${a.at(-1)}`;

// Pasa lo elegido al formulario sin borrar lo que la persona ya escribió.
let puesto = '';
function pasarASolicitud(texto) {
  const t = $('[name=detalle]');
  t.value = puesto && t.value.startsWith(puesto) ? texto + t.value.slice(puesto.length) : texto + (t.value ? `\n${t.value}` : '');
  puesto = texto;
  $('#cotizar').scrollIntoView({ behavior: quieto ? 'auto' : 'smooth' });
  t.focus({ preventScroll: true }); t.setSelectionRange(t.value.length, t.value.length);
}

/* ---------- Reparaciones: ¿qué parte falla? ---------- */
const falla = $('[data-falla]');
if (falla) {
  const dibujo = $('.despiece', falla);
  const pintar = () => {
    const p = $('[name=parte]:checked', falla)?.value ?? '';
    dibujo.dataset.sel = p;
    for (const g of $$('.pieza', dibujo)) g.classList.toggle('sel', g.dataset.pieza === p);
  };
  falla.addEventListener('change', pintar);
  dibujo.addEventListener('click', e => {
    const g = e.target.closest('.pieza'); if (!g) return;
    $(`[name=parte][value=${g.dataset.pieza}]`, falla).checked = true; pintar();
  });
  falla.addEventListener('submit', e => {
    e.preventDefault();
    const p = $('[name=parte]:checked', falla), grupo = p?.closest('.opcion');
    const s = grupo ? $$('[name=sintoma]:checked', grupo).map(x => x.value.toLowerCase()) : [];
    const donde = p && p.value !== 'nose' ? `Parte que falla: ${p.dataset.nombre}. ` : '';
    const que = s.length ? `Lo que pasa: ${lista(s)}. ` : '';
    pasarASolicitud(`${donde}${que}\nEquipo, marca y modelo: `.trimStart());
  });
  pintar();
}

/* ---------- Páginas web: vista previa ---------- */
const armar = $('[data-armar]');
if (armar) {
  const vista = $('.vista', armar), hoja = $('.v-hoja', vista), campo = $('[name=nombre]', armar);
  const TIPOS = { presentacion: ['una página de presentación', 'Escríbenos'], catalogo: ['un catálogo con pedidos por WhatsApp', 'Pedir por WhatsApp'], tienda: ['una tienda con pagos en línea', 'Comprar ahora'] };
  const dominio = n => n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '') || 'tunegocio';
  const datos = () => ({
    nombre: campo.value.trim(), tipo: $('[name=tipo]:checked', armar).value,
    extras: $$('[name=extra]:checked', armar).map(x => x.value), color: $('[name=color]:checked', armar)
  });
  const pintar = () => {
    const d = datos(), n = d.nombre || 'Tu negocio';
    for (const x of $$('[data-v=nombre]', vista)) x.textContent = n;
    $('[data-v=url]', vista).textContent = `${dominio(n)}.com`;
    $('[data-v=boton]', vista).textContent = TIPOS[d.tipo][1];
    vista.style.setProperty('--marca', d.color.value); vista.style.setProperty('--sobre', d.color.dataset.sobre);
    const activos = new Set([...d.extras, d.tipo, ...(d.tipo === 'presentacion' ? [] : ['productos'])]);
    for (const b of $$('[data-si]', vista)) b.classList.toggle('si', activos.has(b.dataset.si));
  };
  // Lleva la vista al bloque que acaba de cambiar.
  const mostrar = bloque => setTimeout(() => hoja.scrollTo({ top: bloque ? bloque.offsetTop - 60 : 0, behavior: quieto ? 'auto' : 'smooth' }), quieto ? 0 : 260);
  armar.addEventListener('input', e => {
    pintar();
    const c = e.target;
    if (c.name === 'extra' && c.checked && c.value !== 'idiomas') mostrar($(`.v-bloque[data-si=${c.value}]`, vista));
    else if (c.name === 'tipo' && c.value !== 'presentacion') mostrar($('.v-bloque[data-si=productos]', vista));
    else mostrar();
  });
  armar.addEventListener('submit', e => {
    e.preventDefault();
    const d = datos(), nombres = $$('[name=extra]:checked', armar).map(x => x.dataset.nombre);
    pasarASolicitud(`Quiero ${TIPOS[d.tipo][0]}${d.nombre ? ` para ${d.nombre}` : ''}.${nombres.length ? ` Que tenga ${lista(nombres)}.` : ''} Color principal: ${d.color.dataset.nombre}.\nA qué se dedica mi negocio: `);
  });
  pintar();
}

/* ---------- Servicios: ejemplos ---------- */
const casos = $('[data-casos]');
if (casos) {
  const botones = $$('[role=tab]', casos), paneles = $$('[role=tabpanel]', casos);
  const ver = i => {
    botones.forEach((b, j) => { b.setAttribute('aria-selected', i === j); b.tabIndex = i === j ? 0 : -1; });
    paneles.forEach((p, j) => p.hidden = i !== j);
  };
  botones.forEach((b, i) => {
    b.addEventListener('click', () => ver(i));
    b.addEventListener('keydown', e => {
      const n = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: botones.length - 1 }[e.key];
      if (n == null) return;
      e.preventDefault(); const k = (n + botones.length) % botones.length; ver(k); botones[k].focus();
    });
  });
  const buscar = $('[data-inventario]', casos), filas = $$('.d-fila', casos), nada = $('.d-nada', casos);
  const plano = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  buscar.addEventListener('input', () => {
    let n = 0;
    for (const f of filas) { f.hidden = !plano(f.textContent).includes(plano(buscar.value.trim())); n += !f.hidden; }
    nada.hidden = n > 0;
  });
  ver(0);
}
