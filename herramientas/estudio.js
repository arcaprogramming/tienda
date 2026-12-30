// Estudio de fotos: traza con rayos el portátil de modelo.js y guarda cada imagen en img/.
// Usa three-gpu-pathtracer y oidn-webgpu (MIT, github.com/gkjohnson/three-gpu-pathtracer y github.com/pissang/oidn-web). Nada de esto se carga en el sitio.
// Con `node herramientas/estudio.mjs` andando, abre en Chrome:
//   /herramientas/estudio.html?foto=web&w=2400&h=1000&n=120&guardar=paginas-web
// Fotos: cajas→productos, software→servicios, desmontado→reparaciones, web→paginas-web, placa→placa, despiece→despiece (w=900, h=1300), portada→portada (w=1300, h=1000),
// muestras→muestras (w=1200, h=352), estante→estante (w=1000, h=700). Sin `guardar` solo la muestra.
import * as T from 'three/webgpu';
import { WebGPUPathTracer, OIDNDenoiser } from 'three-gpu-pathtracer/webgpu';
import { initUNetFromURL } from 'oidn-webgpu';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import * as X from '/modelo.js';
const { NEGRO, AZUL, BLANCO, W, D, mat, M, dibujo, textura, caja, letra, logo, pan, rect, lamina, bloque, calcomania, cielo, envio, piezas, equipo, tornillos } = X;

const q = new URLSearchParams(location.search), foto = q.get('foto') ?? 'web';
const w = +(q.get('w') ?? 1000), h = +(q.get('h') ?? 460), muestras = +(q.get('n') ?? 40);
let luz = 1; // exposición de cada foto; las pantallas se compensan para que no se quemen ni se apaguen
const escena = new T.Scene(), camara = new T.PerspectiveCamera(28, w / h, .05, 200);

/* ---------- Luz ---------- */
function difusor(x, y, z, an, al, i, tx = 0, ty = 0, tz = 0, color = 0xffffff) {
  const l = new T.RectAreaLight(color, i, an, al); l.position.set(x, y, z); l.lookAt(tx, ty, tz); l.visibleToCameraRays = false; escena.add(l); return l;
}
// Fondo infinito: piso y pared unidos por una curva.
function ciclorama(color, fondo = -7, rugoso = .9, brilla = .15) {
  const p = [[30, 0]]; const r = 5; for (let i = 0; i <= 24; i++) { const k = i / 24 * Math.PI / 2; p.push([fondo - Math.sin(k) * r, r - Math.cos(k) * r]); } p.push([fondo - r, 40]);
  const v = [], n = []; p.forEach(([z, y], i) => { v.push(-60, y, z, 60, y, z); if (i) { const c = i * 2; n.push(c - 2, c - 1, c, c - 1, c + 1, c); } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(v.flatMap((_, i) => i % 3 ? [] : [0, 0]), 2)); g.setIndex(n); g.computeVertexNormals();
  const m = new T.Mesh(g, new T.MeshPhysicalMaterial({ color, roughness: rugoso, specularIntensity: brilla, side: T.DoubleSide })); escena.add(m); return m;
}
const mirar = (x, y, z, tx, ty, tz, fov = 28) => { camara.fov = fov; camara.position.set(x, y, z); camara.lookAt(tx, ty, tz); };
const correr = (x, y) => camara.setViewOffset(w, h, x * w, y * h, w, h);
const poner = (g, x, y, z, giro = 0) => { const s = new T.Group(); s.add(g); s.position.set(x, y, z); s.rotation.y = giro; escena.add(s); return s; };
const brillo = (c, fuerza = 1.1, reflejo = .3) => new T.MeshPhysicalMaterial({ color: 0x000000, roughness: .12, specularIntensity: reflejo, emissive: 0xffffff, emissiveMap: textura(c), emissiveIntensity: fuerza / luz });
function portatil(pantalla, tapa = 1.86, fuerza = 1.1, reflejo = .3) {
  X.construir(brillo(pantalla, fuerza, reflejo)); piezas.tapa.rotation.x = -tapa; piezas.placa.visible = piezas.bateria.visible = false; for (const t of tornillos) t.visible = false;
}

/* ---------- Otros objetos ---------- */
const pantallaCelular = () => dibujo(820, 1700, (g, a, b) => {
  caja(g, 0, 0, a, b, BLANCO); letra(g, 'Tu negocio', 60, 190, 46, NEGRO); caja(g, 640, 140, 120, 70, NEGRO, 10); letra(g, 'Pedir', 660, 186, 34, BLANCO, 700, 'normal');
  caja(g, 0, 260, a, 520, '#ffb62e'); pan(g, 410, 530, 1.9);
  letra(g, 'Hoy hay', 60, 920, 104, NEGRO, 800); letra(g, 'pan recién', 60, 1025, 104, NEGRO, 800); letra(g, 'hecho', 60, 1130, 104, NEGRO, 800);
  caja(g, 60, 1210, 700, 120, AZUL, 14); letra(g, 'Pedir por WhatsApp', 180, 1284, 42, BLANCO, 700, 'normal');
  caja(g, 60, 1380, 335, 320, '#ffe3b0'); caja(g, 425, 1380, 335, 320, '#f6d5c3'); pan(g, 228, 1530, .9); pan(g, 592, 1530, .9);
  caja(g, 300, 44, 220, 56, NEGRO, 28);
});
function celular() {
  const g = new T.Group(), a = .92, b = 1.9, f = (x, y, r) => rect(x, y, r);
  g.add(lamina(f(a, b, .14), .1, M.canto, 0, .02), lamina(f(a - .02, b - .02, .13), .012, M.negro, .006, .004));
  const s = f(a - .07, b - .07, .1), geo = new T.ShapeGeometry(s, 16), p = geo.attributes.position, u = geo.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / (a - .07) + .5, p.getY(i) / (b - .07) + .5);
  const m = new T.Mesh(geo, brillo(pantallaCelular(), 1.1)); m.rotation.x = -Math.PI / 2; m.position.y = .0075; g.add(m); return g;
}
function destornillador() {
  const g = new T.Group(), acero = M.acero, az = mat(AZUL, 0, .35), n = mat('#0c0e13', 0, .55), eje = (r1, r2, l, x, m, s = 40) => { const c = new T.Mesh(new T.CylinderGeometry(r1, r2, l, s), m); c.rotation.z = Math.PI / 2; c.position.set(x, .13, 0); g.add(c); };
  eje(.1, .1, .82, 0, n, 12); eje(.13, .13, .2, -.5, az); eje(.075, .1, .1, .46, az); eje(.03, .03, 1.1, 1.05, acero); eje(.008, .03, .1, 1.65, acero); eje(.13, .11, .03, -.615, acero); return g;
}
function detallarPlaca() { // componentes diminutos para los primeros planos
  const n = 420, g = new RoundedBoxGeometry(1, 1, 1, 1, .12), m = new T.Matrix4(), colores = [M.chip, M.oro, mat('#8d7350', 0, .5), mat('#c9c2b2', 0, .5)]; let s = 7; const azar = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const im = colores.map(c => { const i = new T.InstancedMesh(g, c, n / 4); piezas.placa.add(i); return i; });
  for (let i = 0; i < n; i++) { let x, z; do { x = (azar() - .5) * 1.8; z = -.95 + azar() * .9; } while (Math.abs(x) < .32 && Math.abs(z + .52) < .32 || Math.abs(Math.abs(x) - .44) < .13 && Math.abs(z + .44) < .34); const r = azar() > .5, l = .02 + azar() * .03, a = l * .55; m.makeScale(r ? l : a, .014 + azar() * .012, r ? a : l).setPosition(x, -.076, z); im[i % 4].setMatrixAt(i / 4 | 0, m); }
}

// Objetos de yeso blanco: en la página se multiplican por el color de marca que elija la persona.
const yeso = new T.MeshPhysicalMaterial({ color: '#f1f1f1', roughness: .62, specularIntensity: .5 });
const torno = (p, s = 96) => new T.Mesh(new T.LatheGeometry(p.map(q => new T.Vector2(...q)), s), new T.MeshPhysicalMaterial({ color: '#f1f1f1', roughness: .55, specularIntensity: .5, side: T.DoubleSide }));
const tubo = (p, r) => new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(q => new T.Vector3(...q))), 60, r, 16), yeso);
const OBJETOS = {
  taza() { const g = new T.Group(); g.add(torno([[0, 0], [.4, 0], [.46, .04], [.5, .2], [.52, .95], [.5, .98], [.47, .95], [.45, .2], [.38, .1], [0, .1]]), tubo([[.49, .78, 0], [.72, .82, 0], [.86, .56, 0], [.74, .28, 0], [.47, .2, 0]], .055)); return g; },
  frasco() { const g = new T.Group(); g.add(torno([[0, 0], [.4, 0], [.46, .05], [.46, .86], [.4, 1.0], [.3, 1.06], [.3, 1.12], [0, 1.12]]), torno([[0, 1.1], [.34, 1.1], [.36, 1.13], [.36, 1.36], [.33, 1.4], [0, 1.4]])); return g; },
  bolsa() { const g = new T.Group(); g.add(bloque(1.02, 1.12, .46, yeso, 0, .56, 0, .015)); for (const z of [-.15, .15]) g.add(tubo([[-.24, 1.08, z], [-.22, 1.34, z], [0, 1.48, z], [.22, 1.34, z], [.24, 1.08, z]], .022)); return g; },
  matera() { const g = new T.Group(); g.add(torno([[0, 0], [.32, 0], [.36, .04], [.46, .6], [.42, .6], [.38, .5], [0, .5]])); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28, l = .7 + (i % 3) * .22, h = new T.Mesh(new T.SphereGeometry(1, 24, 16), yeso); h.scale.set(.11, l / 2, .025); h.position.set(Math.cos(a) * .2, .5 + l * .42, Math.sin(a) * .2); h.rotation.set(Math.sin(a) * .5, -a, -Math.cos(a) * .5); g.add(h); } return g; }
};

/* ---------- Fotos ---------- */
const FOTOS = {
  web() {
    luz = .6; ciclorama('#008aff', -4, .9, .06); escena.environment = cielo(.3, [[-60, 50, 60, 40, 4], [120, 30, 24, 80, 5], [20, 80, 100, 20, 3]]);
    difusor(-5, 6.5, 2.5, 2.2, 2.2, 34); difusor(6, 4, 2, 2, 5, 3);
    portatil(X.pantallaWeb().height ? recorte(X.pantallaWeb(), 1600, 1000) : 0); poner(equipo, 0, .135, 0, -.32);
    const c = celular(); c.rotation.x = 1.25; const p = poner(c, 1.95, .93, 1.25, -.5);
    mirar(-.8, 2.1, 9.2, .35, 1.08, 0, 22); correr(-.2, .02);
  },
  desmontado() {
    luz = .8; ciclorama('#d3dbe6', -30, .9); escena.environment = cielo(.22, [[-90, 45, 70, 40, 2.6], [90, 40, 24, 50, 2.4]]);
    difusor(-8, 7.5, -6, 1.8, 1.8, 95, 1.5); difusor(5, 9, 5, 6, 4, 1.2);
    X.construir(mat('#050608', 0, .1)); detallarPlaca();
    const e = -.14, z = (g, x, y, k) => poner(g, x, y, k);
    const mesa = new T.Group(); mesa.rotation.y = e; escena.add(mesa);
    const a = (g, x, y, k, r = 0) => { const s = poner(g, x, y, k, r); mesa.add(s); return s; };
    a(piezas.tapa, -.1, .006, -2.7); piezas.tapa.position.z = -D / 2 + .02; a(piezas.teclado, 3.6, .05, -2.7); a(piezas.placa, -.1, .13, .15); a(piezas.bateria, -.1, .105, .42); a(piezas.base, 3.6, .15, -.05);
    tornillos.forEach((t, i) => { t.position.set(0, 0, 0); t.rotation.z = Math.PI / 2 + .02; t.scale.setScalar(1.25); a(t, -1.45 + i * .24, .05, 1.75, i * .5 + .3); });
    a(destornillador(), .75, 0, 1.75, .06);
    const esp = lamina(rect(1.5, .17, .08), .04, mat(AZUL, 0, .4), .04, .012); a(esp, 3.5, 0, 1.62, -.05);
    mirar(1.5, 10.6, 3.6, 1.72, 0, -.62, 27.5); correr(-.205, .045);
  },
  software() {
    ciclorama('#0b0f17', -5, .4, .6); escena.environment = cielo(.05, [[-112, 34, 12, 60, 7], [128, 40, 16, 60, 2.4], [0, 85, 60, 12, 1.5]]);
    difusor(-2.4, 5.5, -4.4, 1.2, 4, 18, .2, .3, 0, 0xbcd4ff); difusor(5, 6, 1, 3, 3, 2.4);
    portatil(X.pantallaSoftware(), 1.9, 1.5, .8); poner(equipo, 0, .135, 0, .42);
    mirar(1.2, 1.75, 7.1, 0, .98, 0, 26); correr(-.2, .02);
  },
  cajas() {
    luz = .86; ciclorama('#ffbe00', -4.5, .9, .04); escena.environment = cielo(.3, [[-70, 50, 60, 40, 3.4], [110, 35, 26, 70, 3]]);
    difusor(-5.5, 6.5, 3, 1.9, 1.9, 60, .5, 1); difusor(6, 4, 1, 2, 4, 2);
    poner(envio(2.5, 1.3, 1.8, BLANCO, NEGRO, AZUL, true), 0, 0, 0, -.42); poner(envio(1.8, .85, 1.35, AZUL, NEGRO, NEGRO), -.15, 1.304, -.05, -.2);
    poner(envio(1.35, .95, 1.1, '#12151c', BLANCO, AZUL), 2.35, 0, .55, -.75); poner(envio(.95, .5, .8, BLANCO, NEGRO, NEGRO), 2.3, .954, .5, -.3);
    X.construir(mat('#050608', 0, .1)); piezas.tapa.rotation.x = 0; equipo.scale.setScalar(.52); piezas.placa.visible = piezas.bateria.visible = false; poner(equipo, -.1, 2.235, 0, .3);
    mirar(-1.3, 3.5, 11, .95, 1.17, 0, 18.5); correr(-.22, .01);
  },
  portada() { // el mismo primer plano de la portada 3D, para quien la ve sin 3D
    luz = .6; ciclorama('#008aff', -5, .9, .06); escena.environment = cielo(.3, [[-60, 50, 60, 40, 4], [120, 30, 24, 80, 5], [20, 80, 100, 20, 3]]);
    difusor(-5, 6.5, 2.5, 2.2, 2.2, 34); difusor(6, 4, 2, 2, 5, 3);
    portatil(X.pantallaArca(), 1.92, 1.2, .6); poner(equipo, 0, .135, 0, .62); mirar(0, 3.4, 11, 0, .95, 0, 23);
  },
  muestras() { // tres cuadros iguales: taza, frasco y bolsa
    luz = .8; ciclorama('#ffffff', -6, .9, .05); escena.environment = cielo(.5, [[-60, 50, 70, 50, 3]]); difusor(-7, 9, 5, 2.2, 2.2, 58); 
    poner(OBJETOS.taza(), -3, 0, 0, -.5).scale.setScalar(1.5); poner(OBJETOS.frasco(), 0, 0, 0).scale.setScalar(1.15); poner(OBJETOS.bolsa(), 3, 0, 0, -.45).scale.setScalar(1.1);
    const c = new T.OrthographicCamera(-4.5, 4.5, 1.32, -1.32, .1, 60); c.position.set(0, 5, 14); c.lookAt(0, .74, 0); Object.assign(camara, { orto: c });
  },
  estante() {
    luz = .8; ciclorama('#ffffff', -3, .9, .05); escena.environment = cielo(.45, [[-60, 50, 70, 50, 3]]); difusor(-7, 8, 6, 2.2, 2.2, 60);
    escena.add(bloque(9, .14, 1.6, yeso, 0, 1.95, -1.2, .02), bloque(9, .9, 2, yeso, 0, -.45, .2, .03));
    const p = (n, x, y, z, r = 0, e = 1) => poner(OBJETOS[n](), x, y, z, r).scale.setScalar(e);
    p('frasco', -2.7, 2.02, -1.1); p('frasco', -1.7, 2.02, -1.15, 0, .85); p('matera', 0, 2.02, -1.1, .4, 1.1); p('taza', 1.4, 2.02, -1.1, -.4); p('taza', 2.6, 2.02, -1.1, -.9);
    p('bolsa', -2.1, 0, .1, .35, 1.1); p('taza', -.5, 0, .5, -.6, 1.05); p('matera', 1.1, 0, -.2, 0, 1.25); p('bolsa', 2.7, 0, .1, -.35, .95); mirar(-1.2, 2.6, 11, 0, 1.6, 0, 22);
  },
  despiece() { // vertical, sobre el mismo negro del sitio; las siluetas de cada pieza quedan en window.estudio.siluetas
    escena.environment = cielo(.09, [[-80, 40, 40, 60, 5], [95, 30, 18, 70, 7], [10, 78, 90, 16, 1.7]]); escena.background = new T.Color().setRGB(.0183, .0189, .0202); // tras el revelado queda #07090d
    difusor(-6, 7, 3, 3, 3, 5.5, 0, 1); difusor(5, 5, -4, 2, 4, 14, 0, -.5, 0, 0xbcd4ff); difusor(2, 1, 8, 5, 3, 1.6);
    X.M.negro.roughness = .5; X.construir(brillo(dibujo(1600, 1000, (g, a, b) => {
      g.drawImage(X.pantallaSoftware(), 0, 0); g.fillStyle = 'rgba(4,6,10,.35)'; g.fillRect(0, 0, a, b); let s = 11; const azar = () => (s = (s * 16807) % 2147483647) / 2147483647, cx = 1130, cy = 330;
      g.lineCap = 'round'; for (let i = 0; i < 17; i++) { let x = cx, y = cy, an = i / 17 * 6.283 + azar() * .3; const l = 260 + azar() * 900; g.strokeStyle = `rgba(235,243,255,${.55 + azar() * .4})`; g.lineWidth = 1.5 + azar() * 3.5; g.beginPath(); g.moveTo(x, y); for (let r = 0; r < l; r += 70) { an += (azar() - .5) * .34; x += Math.cos(an) * 70; y += Math.sin(an) * 70; g.lineTo(x, y); } g.stroke(); }
      for (const r of [38, 92, 170]) { g.lineWidth = 2; g.strokeStyle = 'rgba(235,243,255,.55)'; g.beginPath(); for (let i = 0; i <= 17; i++) { const an = i / 17 * 6.283, q = r * (.75 + azar() * .5); g.lineTo(cx + Math.cos(an) * q, cy + Math.sin(an) * q); } g.stroke(); }
    }), 1.5, .5)); detallarPlaca();
    piezas.tapa.rotation.x = -1.72; piezas.tapa.position.set(0, 2.45, -D / 2 + .1); piezas.teclado.position.y = 1.75; piezas.placa.position.set(0, .42, .25); piezas.bateria.position.set(0, -.62, .1); piezas.base.position.y = -2.25;
    tornillos.forEach((t, i) => t.position.y = -2.72 - (i % 2) * .12); poner(equipo, 0, 0, 0, .55); mirar(0, 8.35, 17, 0, .87, 0, 27);
  },
  placa() {
    escena.environment = cielo(.06, [[-70, 35, 30, 60, 7], [100, 25, 14, 60, 9], [0, 75, 80, 14, 2]]); difusor(-3, 3, -3, 2, 2, 12, 0, 0, -.4, 0xcfe0ff); difusor(3, 3, 1, 1, 3, 6, 0, 0, -.4);
    ciclorama('#07090d', -10, .5, .5); X.construir(mat('#000', 0, .1)); detallarPlaca(); piezas.tapa.visible = piezas.teclado.visible = false; for (const t of tornillos) t.visible = false; poner(equipo, 0, .15, 0, .5);
    mirar(-1.1, 1.35, 1.75, .05, .05, -.42, 31); correr(-.17, -.03);
  }
};
function recorte(c, a, b) { return dibujo(a, b, g => g.drawImage(c, 0, 0)); }

/* ---------- Trazado y guardado ---------- */
const estado = document.title = 'cargando'; window.estudio = { listo: false, muestras: 0 };
await X.fuentes(); await document.fonts.load('600 40px Archivo');
FOTOS[foto](); const lente = camara.orto ?? camara; camara.aspect = w / h; camara.updateProjectionMatrix(); escena.updateMatrixWorld(true);
const render = new T.WebGPURenderer({ antialias: false, alpha: true }); await render.init();
render.setPixelRatio(1); render.setSize(w, h, false); render.toneMapping = T.NeutralToneMapping; render.toneMappingExposure = +(q.get('luz') ?? luz); document.body.append(render.domElement);
const trazo = new WebGPUPathTracer(render); Object.assign(trazo, { maxBounces: 7, adaptiveFrameBudget: false, frameBudget: 2.5e6, renderDelay: 0, fadeDuration: 0, dynamicLowRes: false, clampIndirect: 6, maxSamples: muestras });
const PESOS = 'https://raw.githubusercontent.com/gkjohnson/three-gpu-pathtracer/949172f5fbeef49dab7634b55f7bc875648ea345/example/src/denoise/rt_hdr_alb_nrm.tza';
const limpiar = new OIDNDenoiser({ initUNetFromURL, auxWeightsUrl: PESOS }); limpiar.addEventListener('error', e => { document.title = 'falló la limpieza'; console.error(e.error); }); trazo.setDenoiser(limpiar);
await trazo.setScene(escena, lente);
const inicio = performance.now();
for (let i = 0; !trazo.complete; i++) {
  trazo.renderSample(); await render.backend.device.queue.onSubmittedWorkDone();
  if (i % 10 === 0) { await new Promise(r => setTimeout(r)); const m = trazo._lastSampleCounts.avg; window.estudio.muestras = m; document.title = `${foto} ${Math.round(m)}/${muestras}${limpiar.running ? ' limpiando' : ''}`; }
}
trazo.renderSample();
// Silueta de cada pieza en porcentaje de la imagen, para poder resaltarla en la página.
function silueta(g) {
  const v = new T.Vector3(), p = []; g.traverse(m => { if (!m.isMesh || m.isInstancedMesh) return; const a = m.geometry.attributes.position; for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld).project(camara); p.push([(v.x + 1) * 50, (1 - v.y) * 50]); } });
  p.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cruz = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const medio = l => { const h = []; for (const q of l) { while (h.length > 1 && cruz(h.at(-2), h.at(-1), q) <= 0) h.pop(); h.push(q); } h.pop(); return h; };
  const h = [...medio(p), ...medio(p.reverse())], r = []; for (const q of h) if (!r.length || Math.hypot(q[0] - r.at(-1)[0], q[1] - r.at(-1)[1]) > .8) r.push(q); return r.map(q => q.map(n => +n.toFixed(1)));
}
const siluetas = foto === 'despiece' ? Object.fromEntries(Object.entries(piezas).map(([n, g]) => [n, silueta(g)])) : undefined;
const img = await new Promise(r => render.domElement.toBlob(r, 'image/webp', .88));
const guardar = q.get('guardar'), subir = (n, b) => fetch(`/?n=${n}`, { method: 'POST', body: b });
if (guardar) {
  await subir(`${guardar}.webp`, img);
  if (w > 2 * h && w === 2400) {
  const c = document.createElement('canvas'), foto = await createImageBitmap(img), corte = Math.round(h * 1.4); c.width = 1120; c.height = 800;
  Object.assign(c.getContext('2d'), { imageSmoothingQuality: 'high' }).drawImage(foto, w - corte, 0, corte, h, 0, 0, 1120, 800);
  await subir(`${guardar}-celular.webp`, await new Promise(r => c.toBlob(r, 'image/webp', .82)));
  }
}
window.estudio = { listo: true, siluetas, segundos: Math.round((performance.now() - inicio) / 1000), kb: Math.round(img.size / 1024) }; document.title = 'listo';
