// Portada 3D: un portátil que se transforma con el scroll. Cada <article> de .escena es un capítulo.
// Si algo falla o la persona pidió menos movimiento, la página queda en su versión ilustrada.
import * as T from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const escena = document.querySelector('.escena'), fondo = escena.querySelector('.fondo');
const lienzo = fondo.querySelector('canvas'), rotulos = fondo.querySelector('.rotulos');
const capitulos = [...escena.querySelectorAll('article')];
const NEGRO = '#07090d', AZUL = '#1a7bff', BLANCO = '#ffffff';
const W = 3.3, D = 2.25;

/* ---------- Capítulos: cámara, tapa, despiece y color ---------- */
const TOMAS = [
  { az: -.62, el: .32, dist: 9.1, y: .66, tapa: 1.92, abre: 0, pant: 0, gira: 0, fondo: [26, 123, 255] },   // portada
  { az: -.2, el: .12, dist: 6.0, y: .86, tapa: 1.80, abre: 0, pant: 1, gira: 0, fondo: [7, 9, 13] },          // páginas web
  { az: .34, el: .16, dist: 8, y: .8, tapa: 1.84, abre: 0, pant: 2, gira: 0, fondo: [7, 9, 13] },          // servicios
  { az: -.66, el: .5, dist: 14, y: .78, tapa: 1.75, abre: 1, pant: 2, gira: 0, fondo: [222, 229, 238] },    // reparaciones
  { az: -.5, el: .6, dist: 8.4, y: 0, tapa: 0, abre: 0, pant: 2, gira: .25, fondo: [26, 123, 255] }          // productos
];

const suave = x => { x = Math.min(1, Math.max(0, x)); return x * x * x * (x * (x * 6 - 15) + 10); };
const mezcla = (a, b, k) => a + (b - a) * k;

/* ---------- Render ---------- */
const render = new T.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: 'high-performance' });
render.toneMapping = T.ACESFilmicToneMapping;
render.toneMappingExposure = 1.12;
const mundo = new T.Scene(), camara = new T.PerspectiveCamera(30, 1, .1, 60);
const pmrem = new T.PMREMGenerator(render);
mundo.environment = pmrem.fromScene(new RoomEnvironment(), .03).texture;
mundo.environmentIntensity = .8;
const sol = new T.DirectionalLight(0xffffff, 2.4); sol.position.set(-3, 6, 4); mundo.add(sol);
const contra = new T.DirectionalLight(0xcfe0ff, .5); contra.position.set(5, 2, -5); mundo.add(contra);

const mat = (color, metalness = 0, roughness = .6, mas = {}) => new T.MeshStandardMaterial({ color, metalness, roughness, ...mas });
const M = {
  aluminio: mat('#cdd3dc', .92, .34), canto: mat('#aab2bf', .95, .28), negro: mat('#07080b', 0, .8, { envMapIntensity: .3 }), tecla: mat('#0e1015', 0, .7, { envMapIntensity: .4 }),
  cobre: mat('#d9824a', 1, .28), oro: mat('#e2b65a', 1, .3), chip: mat('#101218', 0, .55, { envMapIntensity: .5 }), acero: mat('#c5cbd4', 1, .25), azul: mat(AZUL, .1, .4), blanco: mat('#f4f6f9', 0, .5)
};

/* ---------- Dibujos para pantallas y placas ---------- */
function dibujo(w, h, pintar) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  pintar(c.getContext('2d'), w, h); return c;
}
function textura(c, color = true) {
  const t = new T.CanvasTexture(c); t.anisotropy = Math.min(8, render.capabilities.getMaxAnisotropy());
  t.colorSpace = color ? T.SRGBColorSpace : T.NoColorSpace; return t;
}
const caja = (g, x, y, w, h, f, r = 0) => { g.fillStyle = f; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const letra = (g, t, x, y, s, f, peso = 700, ancho = 'expanded') => { g.font = `${peso} ${s}px Archivo, Arial, sans-serif`; g.fontStretch = ancho; g.fillStyle = f; g.fillText(t, x, y); };
function logo(g, x, y, s, a = BLANCO, b = AZUL) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = a; g.fill(new Path2D('M52 0 104 90H80L52 40 24 90H0Z')); g.fillStyle = b; g.fill(new Path2D('M52 62 68 90H36Z')); g.restore();
}
function pan(g, x, y, s) {
  g.save(); g.translate(x, y); g.rotate(-.31); g.scale(s, s);
  g.fillStyle = '#8a4414'; g.beginPath(); g.ellipse(0, 0, 136, 60, 0, 0, 7); g.fill();
  g.fillStyle = '#c9732a'; g.beginPath(); g.ellipse(0, -9, 132, 55, 0, 0, 7); g.fill();
  g.strokeStyle = '#ffe3b0'; g.lineWidth = 13; g.lineCap = 'round'; g.stroke(new Path2D('M-82-42q24 26 12 66M-32-56q24 32 10 88M22-58q24 32 8 88M72-46q20 26 6 68')); g.restore();
}
const pantallaArca = () => dibujo(1600, 1000, (g, w, h) => { caja(g, 0, 0, w, h, NEGRO); logo(g, 540, 235, 5); });
const pantallaWeb = () => dibujo(1600, 2200, (g, w, h) => {
  caja(g, 0, 0, w, h, BLANCO); letra(g, 'Tu negocio', 80, 112, 44, NEGRO);
  ['Menú', 'Horario', 'Dónde estamos'].forEach((t, i) => letra(g, t, 800 + [0, 140, 310][i], 108, 28, NEGRO, 600, 'normal'));
  caja(g, 1340, 62, 180, 72, NEGRO, 8); letra(g, 'Pedir', 1392, 109, 30, BLANCO, 700, 'normal');
  caja(g, 960, 190, 640, 700, '#ffb62e'); pan(g, 1280, 540, 1.9);
  letra(g, 'Hoy hay', 80, 400, 118, NEGRO, 800); letra(g, 'pan recién', 80, 520, 118, NEGRO, 800); letra(g, 'hecho', 80, 640, 118, NEGRO, 800);
  caja(g, 80, 730, 300, 96, AZUL, 8); letra(g, 'Ver el menú', 128, 790, 34, BLANCO, 700, 'normal');
  letra(g, 'Lo que sale del horno', 80, 1060, 72, NEGRO, 800);
  [['Pan de la casa', '#ffe3b0'], ['Tortas', '#f6d5c3'], ['Desayunos', '#dfe5ee']].forEach(([t, c], i) => { const x = 80 + i * 490; caja(g, x, 1130, 460, 480, c); pan(g, x + 230, 1350, 1.15); letra(g, t, x, 1680, 42, NEGRO); });
  caja(g, 0, 1800, w, 400, NEGRO); letra(g, 'Pide por WhatsApp', 80, 2030, 110, BLANCO, 800);
});
const pantallaSoftware = () => dibujo(1600, 1000, (g, w, h) => {
  caja(g, 0, 0, w, h, '#0e131c'); caja(g, 0, 0, 280, h, '#090c12'); logo(g, 48, 48, .62);
  ['Hoy', 'Pedidos', 'Clientes', 'Inventario', 'Reglas'].forEach((t, i) => { if (!i) caja(g, 28, 162, 224, 66, '#1b2433', 8); letra(g, t, 52, 206 + i * 82, 30, i ? '#8d9ab0' : BLANCO, 600, 'normal'); });
  letra(g, 'Pedidos de la semana', 340, 116, 46, BLANCO);
  caja(g, 340, 170, 740, 460, '#151c28', 12);
  [150, 210, 180, 270, 240, 330, 380].forEach((a, i) => { caja(g, 392 + i * 94, 580 - a, 58, a, i === 6 ? AZUL : '#34445e', 6); letra(g, 'LMMJVSD'[i], 410 + i * 94, 614, 22, '#8d9ab0', 600, 'normal'); });
  caja(g, 1120, 170, 420, 460, '#151c28', 12); letra(g, 'Avisos', 1156, 232, 34, BLANCO);
  [['Nuevo pedido', AZUL], ['Queda poco inventario', '#ffb62e'], ['Factura enviada', '#3ecf8e'], ['Cita confirmada', '#3ecf8e']].forEach(([t, c], i) => { caja(g, 1156, 278 + i * 84, 16, 44, c, 4); letra(g, t, 1192, 310 + i * 84, 27, '#dbe3ef', 500, 'normal'); });
  caja(g, 340, 670, 1200, 270, '#151c28', 12);
  g.strokeStyle = '#5fa3ff'; g.lineWidth = 6; g.stroke(new Path2D('M600 805H740M960 805H1100M1320 805H1340'));
  ['Llega un pedido', 'Se revisa solo', 'Te avisa'].forEach((t, i) => { const x = 384 + i * 370; caja(g, x, 755, 330, 100, i === 1 ? AZUL : '#26334a', 10); letra(g, t, x + 32, 816, 32, BLANCO, 650, 'normal'); });
});

/* ---------- Geometría ---------- */
function rect(w, d, r, x = 0, y = 0, Clase = T.Shape) {
  const s = new Clase(), a = x - w / 2, b = y - d / 2;
  s.moveTo(a + r, b); s.lineTo(a + w - r, b); s.quadraticCurveTo(a + w, b, a + w, b + r); s.lineTo(a + w, b + d - r); s.quadraticCurveTo(a + w, b + d, a + w - r, b + d);
  s.lineTo(a + r, b + d); s.quadraticCurveTo(a, b + d, a, b + d - r); s.lineTo(a, b + r); s.quadraticCurveTo(a, b, a + r, b); return s;
}
// Lámina horizontal: "arriba" es la altura de su cara superior.
function lamina(forma, alto, material, arriba = 0, bisel = .008) {
  const g = new T.ExtrudeGeometry(forma, { depth: alto - 2 * bisel, bevelEnabled: bisel > 0, bevelSize: bisel, bevelThickness: bisel, bevelSegments: 3, curveSegments: 10 });
  g.rotateX(-Math.PI / 2); const m = new T.Mesh(g, material); m.position.y = arriba - alto + bisel; return m;
}
const bloque = (w, h, d, material, x, y, z, r = .012) => { const m = new T.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, h / 2.01)), material); m.position.set(x, y, z); return m; };
function calcomania(w, d, c, y, z = 0, x = 0) {
  const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshStandardMaterial({ map: textura(c), transparent: true, roughness: .55, polygonOffset: true, polygonOffsetFactor: -2 }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); return m;
}

const equipo = new T.Group(); mundo.add(equipo);
const piezas = {}; for (const n of ['tapa', 'teclado', 'placa', 'bateria', 'base']) equipo.add(piezas[n] = new T.Group());

function construirBase() {
  const aro = rect(W, D, .16); aro.holes.push(rect(W - .1, D - .1, .12, 0, 0, T.Path));
  piezas.base.add(lamina(aro, .1, M.aluminio, -.045), lamina(rect(W - .02, D - .02, .15), .025, M.canto, -.125));
  for (const [x, z] of [[-1.4, -.9], [1.4, -.9], [-1.4, .9], [1.4, .9], [0, .9], [0, -.9]]) { const p = new T.Mesh(new T.CylinderGeometry(.045, .045, .035, 20), M.canto); p.position.set(x, -.1, z); piezas.base.add(p); }
}
const tornillos = [];
function construirTornillos() {
  const cabeza = new T.CylinderGeometry(.045, .04, .03, 20), cuerpo = new T.CylinderGeometry(.018, .018, .12, 10);
  for (const [x, z] of [[-1.4, -.9], [1.4, -.9], [-1.4, .9], [1.4, .9], [0, .9]]) {
    const t = new T.Group(), a = new T.Mesh(cabeza, M.acero), b = new T.Mesh(cuerpo, M.acero); b.position.y = .07; t.add(a, b); t.position.set(x, -.14, z); tornillos.push(t); equipo.add(t);
  }
}

const FILAS = [
  { alto: .55, t: ['esc', 'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12', ''], a: Array(14).fill(14.5 / 14) },
  { alto: 1, t: ['º', ...'1234567890', "'", '¡', '⌫'], a: [...Array(13).fill(1), 1.5] },
  { alto: 1, t: ['tab', ...'QWERTYUIOP', '`', '+', 'ç'], a: [1.5, ...Array(12).fill(1), 1] },
  { alto: 1, t: ['mayús', ...'ASDFGHJKLÑ', '´', 'enter'], a: [1.75, ...Array(11).fill(1), 1.75] },
  { alto: 1, t: ['shift', '<', ...'ZXCVBNM', ',', '.', '-', 'shift'], a: [1.25, ...Array(11).fill(1), 2.25] },
  { alto: 1, t: ['fn', 'ctrl', 'alt', 'cmd', '', 'cmd', 'alt', '◀', '▼', '▶'], a: [1, 1, 1, 1.25, 5.5, 1.25, 1, 2.5 / 3, 2.5 / 3, 2.5 / 3] }
];
function construirTeclado() {
  const kw = 2.86, kd = 1.08, kz = -.36, paso = kw / 14.5, fila = kd / 5.55;
  const plato = rect(W, D, .16); plato.holes.push(rect(kw + .05, kd + .05, .05, 0, -kz, T.Path));
  piezas.teclado.add(lamina(plato, .045, M.aluminio, 0), lamina(rect(kw + .09, kd + .09, .05, 0, -kz), .008, M.negro, -.034, 0));
  const total = FILAS.reduce((n, f) => n + f.t.length, 0), teclas = new T.InstancedMesh(new RoundedBoxGeometry(1, .024, 1, 2, .011), M.tecla, total);
  const m = new T.Matrix4(); let n = 0, z = kz - kd / 2;
  const px = 700, leyenda = dibujo(Math.round(kw * px), Math.round(kd * px), g => {
    g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const f of FILAS) {
      let x = -kw / 2; const alto = fila * f.alto;
      f.t.forEach((t, i) => {
        const a = f.a[i] * paso, cx = x + a / 2, cz = z + alto / 2;
        m.makeScale(a - .026, 1, alto - .026).setPosition(cx, -.017, cz); teclas.setMatrixAt(n++, m);
        letra(g, t, (cx + kw / 2) * px, (cz - kz + kd / 2) * px, t.length > 1 ? 24 : 40, '#dfe6f0', 500, 'normal'); x += a;
      });
      z += alto;
    }
  });
  piezas.teclado.add(teclas, calcomania(kw, kd, leyenda, -.0035, kz));
  const panel = lamina(rect(1.32, .72, .05, 0, -.66), .01, mat('#c3cad4', .85, .24), .0035, .002); piezas.teclado.add(panel);
}

const ventiladores = [];
function construirPlaca() {
  const g = piezas.placa, y = -.085;
  const forma = new T.Shape([[-.82, .98], [.82, .98], [.82, .62], [.98, .5], [.98, .02], [-.98, .02], [-.98, .5], [-.82, .62]].map(p => new T.Vector2(...p)));
  g.add(lamina(forma, .022, mat('#0a2f73', 0, .55, { envMapIntensity: .5 }), y));
  const pistas = dibujo(1024, 512, (c, w, h) => {
    c.strokeStyle = '#4f97ff'; c.lineWidth = 3.5; c.fillStyle = '#ffcf70';
    for (let i = 0; i < 22; i++) {
      const izq = i % 2, x = izq ? 40 + i * 8 : w - 40 - i * 8, y0 = 40 + i * 19, fin = izq ? 400 : 624;
      c.beginPath(); c.moveTo(x, y0); c.lineTo(mezcla(x, fin, .45), y0); c.lineTo(mezcla(x, fin, .6), mezcla(y0, 250, .5)); c.lineTo(fin, mezcla(y0, 250, .5)); c.stroke();
      c.beginPath(); c.arc(x, y0, 7, 0, 7); c.fill();
    }
  });
  g.add(calcomania(1.9, .92, pistas, y + .003, -.5));
  // Procesador, memoria y componentes
  g.add(bloque(.5, .02, .5, M.blanco, 0, y + .012, -.52), bloque(.36, .035, .36, M.acero, 0, y + .035, -.52));
  g.add(calcomania(.26, .26, dibujo(256, 256, c => logo(c, 50, 60, 1.5, NEGRO)), y + .055, -.52));
  for (const s of [-1, 1]) {
    g.add(bloque(.2, .04, .62, M.chip, s * .44, y + .02, -.44)); for (let i = 0; i < 4; i++) g.add(bloque(.14, .014, .1, M.negro, s * .44, y + .046, -.67 + i * .15));
    for (let i = 0; i < 6; i++) g.add(bloque(.06, .05, .06, i % 3 ? M.chip : M.oro, s * (.62 + (i % 2) * .1), y + .025, -.8 + i * .11));
  }
  g.add(bloque(.5, .02, .16, M.azul, -.55, y + .016, -.1), bloque(.34, .02, .16, M.chip, .55, y + .016, -.1));
  for (let i = 0; i < 9; i++) g.add(bloque(.025, .02, .05, M.oro, -.16 + i * .04, y + .012, -.06, .004));
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) g.add(bloque(.16, .06, .2, M.acero, s * 1.55, y + .02, -.02 + i * .26));
  // Disipación: tubos de cobre y ventiladores
  for (const s of [-1, 1]) for (const k of [0, 1]) {
    const c = new T.CatmullRomCurve3([[s * .1, .05, -.47 - k * .1], [s * .5, .05, -.62 - k * .08], [s * .85, .05, -.86 - k * .055], [s * 1.5, .05, -.9 - k * .055]].map(p => new T.Vector3(p[0], y + p[1], p[2])));
    const t = new T.Mesh(new T.TubeGeometry(c, 40, .024, 10), M.cobre); g.add(t);
  }
  for (const s of [-1, 1]) {
    const f = new T.Group(); f.position.set(s * 1.25, y, -.47);
    const marco = rect(.62, .62, .1); marco.holes.push(new T.Path().absarc(0, 0, .265, 0, Math.PI * 2, true)); f.add(lamina(marco, .06, M.chip, .035), lamina(rect(.6, .6, .1), .008, M.negro, -.026, 0));
    const aspas = new T.Group(), hoja = new RoundedBoxGeometry(.018, .035, .17, 1, .004); f.add(aspas); ventiladores.push(aspas);
    for (let i = 0; i < 25; i++) { const h = new T.Mesh(hoja, M.tecla), p = new T.Group(); h.position.z = .165; h.rotation.y = .45; p.rotation.y = i / 25 * Math.PI * 2; p.add(h); aspas.add(p); }
    const eje = new T.Mesh(new T.CylinderGeometry(.09, .09, .045, 28), M.azul); aspas.add(eje); g.add(f);
  }
}
function construirBateria() {
  const y = -.075;
  for (const [x, w] of [[-.98, .86], [0, .98], [.98, .86]]) piezas.bateria.add(bloque(w, .055, .78, M.negro, x, y, .56, .025));
  piezas.bateria.add(calcomania(.7, .5, dibujo(700, 500, g => { logo(g, 40, 60, .9); letra(g, 'Batería', 40, 260, 76, BLANCO); caja(g, 40, 300, 380, 12, '#6d7a90'); caja(g, 40, 332, 300, 12, '#6d7a90'); caja(g, 40, 364, 340, 12, '#6d7a90'); caja(g, 560, 60, 80, 80, '#ffb62e', 10); }), y + .03, .56));
}

let pantalla;
function construirTapa() {
  const g = piezas.tapa; g.position.set(0, .006, -D / 2 + .02);
  const cuerpo = new T.Group(); cuerpo.position.z = D / 2 - .02; g.add(cuerpo);
  cuerpo.add(lamina(rect(W, D, .16), .055, M.aluminio, .06), lamina(rect(W - .03, D - .03, .15), .006, M.negro, .007, 0));
  const a = new T.Shape([[52, 0], [104, 90], [80, 90], [52, 40], [24, 90], [0, 90]].map(([x, y]) => new T.Vector2((x - 52) * .0068, (45 - y) * .0068)));
  const b = new T.Shape([[52, 62], [68, 90], [36, 90]].map(([x, y]) => new T.Vector2((x - 52) * .0068, (45 - y) * .0068)));
  for (const [s, m] of [[a, new T.MeshBasicMaterial({ color: NEGRO, toneMapped: false })], [b, new T.MeshBasicMaterial({ color: AZUL, toneMapped: false })]]) { const l = new T.Mesh(new T.ShapeGeometry(s), m); l.rotation.x = -Math.PI / 2; l.position.y = .0615; cuerpo.add(l); }
  const bisagra = new T.Mesh(new T.CylinderGeometry(.03, .03, W - .7, 20), M.negro); bisagra.rotation.z = Math.PI / 2; g.add(bisagra);

  // La pantalla barre de un contenido a otro y desplaza la página web con el scroll.
  pantalla = new T.Mesh(new T.PlaneGeometry(W - .13, D - .16), new T.ShaderMaterial({
    uniforms: { a: { value: textura(pantallaArca(), false) }, b: { value: textura(pantallaWeb(), false) }, c: { value: textura(pantallaSoftware(), false) }, paso: { value: 0 }, baja: { value: 0 }, luz: { value: 1 } },
    vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 v; uniform sampler2D a,b,c; uniform float paso,baja,luz;
      void main(){
        vec2 q=abs(v-.5)*vec2(1.517,1.)-vec2(.7585,.5)+.03; if(length(max(q,0.))>.03) discard;
        vec4 A=texture2D(a,v), B=texture2D(b,vec2(v.x, 1.-((1.-v.y)*.4545+baja*.5455))), C=texture2D(c,v);
        float k1=step(v.y,clamp(paso,0.,1.)*1.001), k2=step(v.y,clamp(paso-1.,0.,1.)*1.001);
        gl_FragColor=vec4(mix(mix(A,B,k1),C,k2).rgb*luz,1.);
      }`
  }));
  pantalla.rotation.x = Math.PI / 2; pantalla.position.y = -.0015; pantalla.position.z = .01; cuerpo.add(pantalla);
}

const sombra = (() => {
  const c = dibujo(256, 256, g => { const r = g.createRadialGradient(128, 128, 10, 128, 128, 128); r.addColorStop(0, 'rgba(0,0,0,.5)'); r.addColorStop(.45, 'rgba(0,0,0,.3)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); });
  const m = new T.Mesh(new T.PlaneGeometry(4.9, 3.7), new T.MeshBasicMaterial({ map: textura(c), transparent: true, depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; mundo.add(m); return m;
})();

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
  ventiladores.forEach((f, i) => f.rotation.y += dt * 7 * e * (i ? -1 : 1));
  // La tapa casi cerrada no debe iluminar el teclado.
  const u = pantalla.material.uniforms; u.paso.value = o.pant; u.luz.value = suave(o.tapa * abierto * 1.5 - .1);
  u.baja.value = suave((t - .95) / .55) * .8;
  equipo.rotation.y = o.gira + raton.sx * .16; equipo.rotation.x = raton.sy * .05;
  sombra.position.y = -.17 - e * 1.5; sombra.material.opacity = 1 - e * .45;

  const portada = 1 - Math.min(1, t);
  const d = vertical ? (o.dist * .75 + 3.6 + portada * 1.3) * Math.max(1.15, .85 / camara.aspect) : o.dist * Math.max(1, 1.62 / camara.aspect);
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

try { await Promise.all(['500', '700', '800'].map(p => document.fonts.load(`${p} 40px Archivo`))); } catch { /* se dibuja con la fuente de respaldo */ }
construirBase(); construirTornillos(); construirTeclado(); construirPlaca(); construirBateria(); construirTapa();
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
