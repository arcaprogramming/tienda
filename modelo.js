// El portátil de ARCA, pieza por pieza. Lo usan la portada (escena.js) y el estudio de fotos (herramientas/estudio.js).
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const NEGRO = '#07090d', AZUL = '#1a7bff', BLANCO = '#ffffff';
const W = 3.3, D = 2.25;
const mezcla = (a, b, k) => a + (b - a) * k;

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
  const t = new T.CanvasTexture(c); t.anisotropy = 8;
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

const equipo = new T.Group();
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

function construirTapa(materialPantalla) {
  const g = piezas.tapa; g.position.set(0, .006, -D / 2 + .02);
  const cuerpo = new T.Group(); cuerpo.position.z = D / 2 - .02; g.add(cuerpo);
  cuerpo.add(lamina(rect(W, D, .16), .055, M.aluminio, .06), lamina(rect(W - .03, D - .03, .15), .006, M.negro, .007, 0));
  const a = new T.Shape([[52, 0], [104, 90], [80, 90], [52, 40], [24, 90], [0, 90]].map(([x, y]) => new T.Vector2((x - 52) * .0068, (45 - y) * .0068)));
  const b = new T.Shape([[52, 62], [68, 90], [36, 90]].map(([x, y]) => new T.Vector2((x - 52) * .0068, (45 - y) * .0068)));
  for (const [s, m] of [[a, new T.MeshBasicMaterial({ color: NEGRO, toneMapped: false })], [b, new T.MeshBasicMaterial({ color: AZUL, toneMapped: false })]]) { const l = new T.Mesh(new T.ShapeGeometry(s), m); l.rotation.x = -Math.PI / 2; l.position.y = .0615; cuerpo.add(l); }
  const bisagra = new T.Mesh(new T.CylinderGeometry(.03, .03, W - .7, 20), M.negro); bisagra.rotation.z = Math.PI / 2; g.add(bisagra);

  const pantalla = new T.Mesh(new T.PlaneGeometry(W - .13, D - .16), materialPantalla);
  pantalla.rotation.x = Math.PI / 2; pantalla.position.y = -.0015; pantalla.position.z = .01; cuerpo.add(pantalla);
}

const pegar = (g, c, an, al, x, y, z, ry = 0, rx = 0, rugoso = .6) => { const m = new T.Mesh(new T.PlaneGeometry(an, al), new T.MeshStandardMaterial({ map: textura(c), transparent: true, roughness: rugoso })); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); g.add(m); return m; };
function envio(a, b, c, color, tinta, cinta, etiqueta) {
  const g = new T.Group(), m = mat(color, 0, .72), t = mat(cinta, 0, .32);
  g.add(bloque(a, b, c, m, 0, b / 2, 0, .018));
  const e = .0025, an = Math.min(.26, c * .2);
  g.add(bloque(a + e * 2, e, an, t, 0, b + e / 2, 0, .001)); for (const s of [-1, 1]) g.add(bloque(e, b * .3, an, t, s * (a / 2 + e / 2), b * .85, 0, .001));
  const marca = dibujo(1280, 300, x => { logo(x, 20, 40, 2.3, tinta, color === AZUL ? BLANCO : AZUL); letra(x, 'ARCA', 300, 238, 250, tinta, 800); }), am = Math.min(a * .62, 1.45);
  pegar(g, marca, am, am * 300 / 1280, -a / 2 + am / 2 + a * .07, etiqueta ? b * .5 : b * .42, c / 2 + e);
  if (etiqueta) pegar(g, dibujo(700, 460, x => { caja(x, 0, 0, 700, 460, '#fff', 12); logo(x, 36, 36, .7, NEGRO); letra(x, 'Pedido', 130, 92, 46, NEGRO); let k = 36; for (let i = 0; i < 46; i++) { const l = [5, 9, 5, 13, 7][(i * 7) % 5]; caja(x, k, 150, l, 170, NEGRO); k += l + [6, 9, 5][i % 3]; } caja(x, 36, 356, 420, 18, '#5b6472'); caja(x, 36, 392, 300, 18, '#a9b1bd'); }), .62, .407, a * .32, b * .5, c / 2 + e * 1.5, 0, 0, .4);
  return g;
}

// Luz de estudio: un cielo oscuro con paneles difusores que se reflejan en el metal.
function cielo(base, paneles, a = 1024, b = 512) { // paneles: [azimut, altura, ancho, alto, intensidad, borde] en grados
  const d = new Float32Array(a * b * 4), s = (x, l, t) => Math.min(1, Math.max(0, (l - Math.abs(x)) / t + .5));
  for (let y = 0; y < b; y++) for (let x = 0; x < a; x++) {
    const az = x / a * 360 - 180, el = y / b * 180 - 90; let v = base * (.55 + .45 * Math.sin((el + 90) / 180 * Math.PI / 2));
    for (const [pa, pe, pw, ph, i, t = 8] of paneles) { const da = ((az - pa + 540) % 360 - 180) * Math.cos(el * Math.PI / 180); v += i * s(da, pw / 2, t) * s(el - pe, ph / 2, t); }
    d.set([v, v, v * 1.02, 1], (y * a + x) * 4);
  }
  const t = new T.DataTexture(d, a, b, T.RGBAFormat, T.FloatType); t.mapping = T.EquirectangularReflectionMapping; t.minFilter = t.magFilter = T.LinearFilter; t.wrapS = T.RepeatWrapping; t.needsUpdate = true;
  return t;
}

function construir(materialPantalla) {
  construirBase(); construirTornillos(); construirTeclado(); construirPlaca(); construirBateria(); construirTapa(materialPantalla);
}
// Las letras de las teclas y las pantallas usan la fuente del sitio: hay que esperarla antes de construir.
async function fuentes() {
  try { await Promise.all(['500', '700', '800'].map(p => document.fonts.load(`${p} 40px Archivo`))); } catch { /* se dibuja con la fuente de respaldo */ }
}

export { NEGRO, AZUL, BLANCO, W, D, mat, M, dibujo, textura, caja, letra, logo, pan, pantallaArca, pantallaWeb, pantallaSoftware, rect, lamina, bloque, calcomania, cielo, envio, equipo, piezas, tornillos, ventiladores, construir, fuentes };
