// Fondo de circuitos, cursor y movimiento del logo
(() => {
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (quieto) return;
  const c = document.querySelector('#fondo'), g = c.getContext('2d');
  const punto = document.querySelector('#punto'), aro = document.querySelector('#aro'), logo = document.querySelector('.sym');
  let x = innerWidth / 2, y = innerHeight / 2, ax = x, ay = y, nodos = [];
  const medir = () => {
    c.width = innerWidth; c.height = innerHeight;
    nodos = Array.from({ length: Math.min(60, innerWidth / 22 | 0) }, () => ({ x: Math.random() * c.width, y: Math.random() * c.height, vx: Math.random() * .4 - .2, vy: Math.random() * .4 - .2 }));
  };
  addEventListener('resize', medir); medir();

  if (matchMedia('(pointer: fine)').matches) document.documentElement.classList.add('con-cursor');
  addEventListener('pointermove', e => {
    x = e.clientX; y = e.clientY;
    punto.style.transform = `translate(${x}px,${y}px)`;
    aro.classList.toggle('activo', !!e.target.closest('a,button,label,.card'));
    logo.style.transform = `perspective(600px) rotateY(${(x / innerWidth - .5) * 35}deg) rotateX(${(.5 - y / innerHeight) * 20}deg)`;
    const card = e.target.closest('.card');
    if (card) { const r = card.getBoundingClientRect(); card.style.setProperty('--x', `${x - r.left}px`); card.style.setProperty('--y', `${y - r.top}px`); }
  });
  addEventListener('pointerdown', () => aro.classList.add('clic'));
  addEventListener('pointerup', () => aro.classList.remove('clic'));

  (function dibujar() {
    ax += (x - ax) * .15; ay += (y - ay) * .15;
    aro.style.transform = `translate(${ax}px,${ay}px)`;
    g.clearRect(0, 0, c.width, c.height);
    for (const n of nodos) {
      n.x = (n.x + n.vx + c.width) % c.width; n.y = (n.y + n.vy + c.height) % c.height;
      g.fillStyle = '#1a7bff99'; g.fillRect(n.x, n.y, 2, 2);
      const d = Math.hypot(n.x - x, n.y - y);
      if (d < 160) { g.strokeStyle = `rgba(26,123,255,${1 - d / 160})`; g.beginPath(); g.moveTo(n.x, n.y); g.lineTo(x, n.y); g.lineTo(x, y); g.stroke(); }
    }
    requestAnimationFrame(dibujar);
  })();
})();
