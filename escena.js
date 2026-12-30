// Portada 3D: un portátil que se transforma con el scroll. Cada <article> de .escena es un capítulo.
// Si algo falla o la persona pidió menos movimiento, la página queda en su versión ilustrada.
import * as T from 'three';
import { NEGRO, AZUL, BLANCO, W, D, dibujo, textura, cielo, envio, pantallaArca, pantallaWeb, pantallaSoftware, equipo, piezas, tornillos, ventiladores, construir, fuentes } from './modelo.js';

const escena = document.querySelector('.escena'), fondo = escena.querySelector('.fondo');
const lienzo = fondo.querySelector('canvas'), rotulos = fondo.querySelector('.rotulos');
const capitulos = [...escena.querySelectorAll('article')];

/* ---------- Capítulos: cámara, tapa, despiece y color ---------- */
const TOMAS = [
  { az: -.62, el: .32, dist: 9.1, y: .66, tapa: 1.92, abre: 0, pant: 0, gira: 0, luz: 1, cajas: 0, fondo: [26, 123, 255] },    // portada
  { az: -.24, el: .13, dist: 7.1, y: .84, tapa: 1.82, abre: 0, pant: 1, gira: 0, luz: 1, cajas: 0, fondo: [26, 123, 255] },    // páginas web
  { az: .36, el: .15, dist: 7.3, y: .84, tapa: 1.88, abre: 0, pant: 2, gira: 0, luz: .34, cajas: 0, fondo: [4, 6, 10] },       // servicios
  { az: -.66, el: .5, dist: 14, y: .78, tapa: 1.75, abre: 1, pant: 2, gira: 0, luz: 1, cajas: 0, fondo: [214, 222, 233] },     // reparaciones
  { az: -.16, el: .2, dist: 20, y: -1.9, tapa: 0, abre: 0, pant: 2, gira: .3, luz: .95, cajas: 1, fondo: [244, 171, 47] }    // productos
];

const suave = x => { x = Math.min(1, Math.max(0, x)); return x * x * x * (x * (x * 6 - 15) + 10); };
const mezcla = (a, b, k) => a + (b - a) * k;

/* ---------- Render ---------- */
const render = new T.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: 'high-performance' });
render.toneMapping = T.ACESFilmicToneMapping;
render.toneMappingExposure = 1.12;
const mundo = new T.Scene(), camara = new T.PerspectiveCamera(30, 1, .1, 60);
const pmrem = new T.PMREMGenerator(render);
mundo.environment = pmrem.fromEquirectangular(cielo(.55, [[-60, 50, 70, 50, 4.5], [115, 32, 26, 80, 5], [20, 82, 110, 22, 3]], 512, 256)).texture;
const sol = new T.DirectionalLight(0xffffff, 2.2); sol.position.set(-5, 8, 4); mundo.add(sol);
const contra = new T.DirectionalLight(0xbcd4ff, .6); contra.position.set(4, 3, -6); mundo.add(contra);
// Sombras propias solo en pantallas grandes: en el celular cuestan más de lo que aportan.
render.shadowMap.enabled = innerWidth >= 860;
sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); sol.shadow.radius = 5; sol.shadow.bias = -.0004; sol.shadow.normalBias = .02;
Object.assign(sol.shadow.camera, { left: -7, right: 7, top: 6, bottom: -8, near: .5, far: 26 });

// La pantalla barre de un contenido a otro y desplaza la página web con el scroll.
await fuentes();
const pantalla = new T.ShaderMaterial({
  uniforms: { a: { value: textura(pantallaArca(), false) }, b: { value: textura(pantallaWeb(), false) }, c: { value: textura(pantallaSoftware(), false) }, paso: { value: 0 }, baja: { value: 0 }, luz: { value: 1 } },
  vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `varying vec2 v; uniform sampler2D a,b,c; uniform float paso,baja,luz;
    void main(){
      vec2 q=abs(v-.5)*vec2(1.517,1.)-vec2(.7585,.5)+.03; if(length(max(q,0.))>.03) discard;
      vec4 A=texture2D(a,v), B=texture2D(b,vec2(v.x, 1.-((1.-v.y)*.4545+baja*.5455))), C=texture2D(c,v);
      float k1=step(v.y,clamp(paso,0.,1.)*1.001), k2=step(v.y,clamp(paso-1.,0.,1.)*1.001);
      gl_FragColor=vec4(mix(mix(A,B,k1),C,k2).rgb*luz,1.);
    }`
});
mundo.add(equipo);

function mancha(an, al) {
  const c = dibujo(256, 256, g => { const r = g.createRadialGradient(128, 128, 10, 128, 128, 128); r.addColorStop(0, 'rgba(0,0,0,.5)'); r.addColorStop(.45, 'rgba(0,0,0,.3)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); });
  const m = new T.Mesh(new T.PlaneGeometry(an, al), new T.MeshBasicMaterial({ map: textura(c), transparent: true, depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; return m;
}
const sombra = mancha(4.9, 3.7); mundo.add(sombra);

// En el último capítulo el portátil se cierra y queda sobre los paquetes.
const PISO = -4.31, cajas = new T.Group(), sombras = []; cajas.scale.setScalar(1.923); mundo.add(cajas);
function construirCajas() {
  for (const [c, x, y, z, giro] of [
    [envio(2.5, 1.3, 1.8, BLANCO, NEGRO, AZUL, true), 0, 0, 0, -.42], [envio(1.8, .85, 1.35, '#0052e0', NEGRO, NEGRO), -.15, 1.304, -.05, -.2],
    [envio(1.35, .95, 1.1, '#12151c', BLANCO, AZUL), 2.15, 0, .55, -.75], [envio(.95, .5, .8, BLANCO, NEGRO, NEGRO), 2.1, .954, .5, -.3]
  ]) { c.position.set(x, y, z); c.rotation.y = giro; cajas.add(c); }
  for (const [an, al, x, z] of [[4.2, 3.4, .1, .1], [2.6, 2.3, 2.2, .6]]) { const m = mancha(an, al); m.position.set(x, .01, z); cajas.add(m); sombras.push(m); }
}

/* ---------- Rótulos del despiece ---------- */
const ROTULOS = [['Pantalla', 'tapa', [W / 2, 0, 1.5]], ['Teclado', 'teclado', [W / 2, 0, .3]], ['Placa', 'placa', [1.64, -.06, .1]], ['Batería', 'bateria', [1.41, -.05, .6]], ['Carcasa', 'base', [W / 2, -.1, .4]]]
  .map(([t, p, v]) => { const el = document.createElement('span'); el.textContent = t; rotulos.append(el); return { el, p: piezas[p], v: new T.Vector3(...v) }; });

/* ---------- Estado y bucle ---------- */
let ancho = 1, alto = 1, vertical = false, meta = 0, t = 0, entrada = 0, activa = true, antes = 0, sucio = true;
const raton = { x: 0, y: 0, sx: 0, sy: 0 }, v = new T.Vector3();

// Si el equipo no dibuja fluido se baja la nitidez un escalón; si eso no ayuda, el freno es otro y se restaura.
const NITIDEZ = [2, 1.5, 1.1]; let nivel = 0, suma = 0, vistos = 0, previo = 0, vigila = true;
function vigilar(ms) {
  if (!vigila || ms > 120) return;
  suma += ms; if (++vistos < 45) return;
  const media = suma / vistos; suma = vistos = 0;
  if (previo && media > previo * .85) { nivel--; vigila = false; medir(); }
  else if (media > 22 && nivel < NITIDEZ.length - 1 && devicePixelRatio > NITIDEZ[nivel + 1]) { previo = media; nivel++; medir(); }
  else previo = 0;
}
function medir() {
  ancho = fondo.clientWidth; alto = fondo.clientHeight; vertical = ancho < 860;
  render.setPixelRatio(Math.min(devicePixelRatio, NITIDEZ[nivel])); render.setSize(ancho, alto, false);
  camara.aspect = ancho / alto; seguir();
}
function seguir() {
  const foco = innerHeight / 2, i = capitulos.findIndex(c => c.getBoundingClientRect().bottom > foco), n = i < 0 ? capitulos.length - 1 : i;
  const r = capitulos[n].getBoundingClientRect(), c = n + (foco - r.top) / r.height - .5, base = Math.floor(c);
  meta = Math.min(capitulos.length - 1, Math.max(0, base + suave((c - base - .2) / .6))); sucio = true;
}
function toma() {
  const i = Math.min(TOMAS.length - 2, Math.floor(t)), k = t - i, a = TOMAS[i], b = TOMAS[i + 1], o = {};
  for (const n in a) o[n] = n === 'fondo' ? a[n].map((x, j) => Math.round(mezcla(x, b[n][j], suave((k - .25) / .5)))) : mezcla(a[n], b[n], k);
  return o;
}
function cuadro(ahora) {
  requestAnimationFrame(cuadro);
  if (!activa) { antes = ahora; return; }
  const paso = ahora - antes, dt = Math.min(.05, paso / 1000); antes = ahora;
  const sigue = 1 - Math.exp(-dt * 9);
  t += (meta - t) * sigue; raton.sx += (raton.x - raton.sx) * sigue * .5; raton.sy += (raton.y - raton.sy) * sigue * .5;
  entrada = Math.min(1, entrada + dt / 1.5);
  const quieto = Math.abs(meta - t) < .0004 && Math.abs(raton.x - raton.sx) + Math.abs(raton.y - raton.sy) < .002 && entrada === 1;
  if (quieto && !sucio && t < 2.3) return;
  if (quieto && !sucio && t > 3.7) return;
  sucio = false; vigilar(paso);
  const o = toma(), e = o.abre, abierto = suave(entrada);

  piezas.tapa.rotation.x = -o.tapa * abierto;
  piezas.tapa.position.y = .006 + e * 1.62; piezas.tapa.position.z = -D / 2 + .02 - e * .4;
  piezas.teclado.position.y = e * 1.12; piezas.placa.position.set(0, -.022 + e * .3, e * .5); piezas.bateria.position.set(0, -.022 - e * .12, e * .22); piezas.base.position.y = -e * .95;
  piezas.placa.visible = piezas.bateria.visible = e > .004;
  tornillos.forEach((s, i) => { const k = suave(e * 1.5 - .1 - i * .08); s.position.y = -.14 - e * .95 - k * .45; s.rotation.y = k * 14; s.visible = e > .02; });
  const sube = suave((o.cajas - .35) / .55); cajas.visible = sube > 0; cajas.position.y = PISO - (1 - sube) * 6; for (const m of sombras) m.material.opacity = sube;
  mundo.environmentIntensity = .8 * o.luz; sol.intensity = 2.2 * o.luz; contra.intensity = .6 + (1 - o.luz) * 3.4;
  ventiladores.forEach((f, i) => f.rotation.y += dt * 7 * e * (i ? -1 : 1));
  // La tapa casi cerrada no debe iluminar el teclado.
  const u = pantalla.uniforms; u.paso.value = o.pant; u.luz.value = suave(o.tapa * abierto * 1.5 - .1);
  u.baja.value = suave((t - .95) / .55) * .8;
  equipo.rotation.y = o.gira + raton.sx * .16; equipo.rotation.x = raton.sy * .05;
  sombra.position.y = -.17 - e * 1.5; sombra.material.opacity = (1 - e * .45) * (1 - sube);

  const portada = 1 - Math.min(1, t);
  const d = vertical ? (o.dist * .75 + 3.6 + portada * 1.3) * Math.max(1.15, .85 / camara.aspect) : o.dist * Math.max(1, (1.92 - .3 * portada) / camara.aspect); // más lejos en ventanas angostas, para no cortar el equipo
  camara.position.set(Math.sin(o.az) * Math.cos(o.el) * d, o.y + Math.sin(o.el) * d, Math.cos(o.az) * Math.cos(o.el) * d);
  camara.lookAt(0, o.y, 0);
  // El texto ocupa la izquierda (o arriba en el celular); el equipo, el resto.
  camara.setViewOffset(ancho, alto, vertical ? ancho * (.06 * e - .04 * portada) : -ancho * .24, vertical ? -alto * (.2 + .06 * portada) : -alto * .02, ancho, alto);
  fondo.style.backgroundColor = `rgb(${o.fondo})`;
  render.render(mundo, camara);

  capitulos.forEach((c, i) => { const q = 1 - Math.min(1, Math.max(0, (Math.abs(t - i) - .1) / .28)); c.style.setProperty('--ve', q.toFixed(3)); c.classList.toggle('apagado', q < .5); });
  const ver = suave((e - .82) / .18); rotulos.style.opacity = ver;
  if (ver > 0) for (const r of ROTULOS) { r.p.updateWorldMatrix(true, false); v.copy(r.v).applyMatrix4(r.p.matrixWorld).project(camara); r.el.style.transform = `translate(${((v.x + 1) / 2 * ancho).toFixed(1)}px,${((1 - v.y) / 2 * alto).toFixed(1)}px)`; }
}

construir(pantalla); construirCajas();
// Solo las piezas grandes proyectan sombra: la de cada tecla no se nota y cuesta un dibujo más por cuadro.
if (render.shadowMap.enabled) for (const g of [equipo, cajas]) g.traverse(m => {
  if (!m.isMesh || m.material.transparent || m.material.isShaderMaterial) return;
  m.geometry.computeBoundingSphere(); m.receiveShadow = true; m.castShadow = !m.isInstancedMesh && m.geometry.boundingSphere.radius > .5;
});
medir(); t = meta; if (t > .01) entrada = 1;
addEventListener('scroll', seguir, { passive: true });
// Con el teclado, cada enlace lleva al centro de su capítulo para que se vea completo.
escena.addEventListener('focusin', e => {
  const c = e.target.closest('article'); if (!c || !e.target.matches(':focus-visible')) return;
  const r = c.getBoundingClientRect(); scrollBy(0, r.top + r.height / 2 - innerHeight / 2);
});
new ResizeObserver(medir).observe(fondo);
if (matchMedia('(pointer: fine)').matches) addEventListener('pointermove', e => { raton.x = e.clientX / innerWidth * 2 - 1; raton.y = e.clientY / innerHeight * 2 - 1; }, { passive: true });
new IntersectionObserver(([e]) => { activa = e.isIntersecting; sucio = true; }).observe(fondo);
lienzo.addEventListener('webglcontextlost', () => { activa = false; document.documentElement.classList.remove('viva'); });
requestAnimationFrame(cuadro);
fondo.classList.add('encendido');
