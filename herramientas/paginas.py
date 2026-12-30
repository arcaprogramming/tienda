import pathlib,sys,json
sys.path.insert(0,str(pathlib.Path(__file__).parent))
from secciones import falla,armar,casos
DOMINIO='https://arca-lovat-six.vercel.app'  # si compras un dominio, cámbialo aquí y vuelve a generar
DEMOS='<script type="module" src="/demos.js"></script>\n'
raiz=pathlib.Path(sys.argv[1])
SIM='<svg class="{c}" viewBox="0 0 104 90" aria-hidden="true"><path fill="{f}" d="M52 0 104 90H80L52 40 24 90H0Z"/><path fill="#1a7bff" d="M52 62 68 90H36Z"/></svg>'
PAL='<svg class="palabra" viewBox="0 0 360 60" role="img" aria-label="ARCA"><path pathLength="1" d="M4 56 34 6 64 56"/><path pathLength="1" d="M108 56V8h34a14 14 0 0 1 0 28h-34m30 0 18 20"/><path pathLength="1" d="M250 8h-28a24 24 0 0 0 0 48h28"/><path pathLength="1" d="M292 56 322 6l30 50"/><path class="b" d="m322 36 12 20h-24Z"/></svg>'
MENU=[('/productos/','Productos'),('/servicios/','Servicios'),('/reparaciones/','Reparaciones'),('/paginas-web/','Páginas web')]
LLAMA='<section class="llama"><a class="ancho" data-wa="Hola, quiero hacer una consulta."><span>¿Tienes una pregunta? Escríbenos por WhatsApp</span><b>300 781 8744</b></a></section>\n'
def pag(ruta,titulo,desc,cuerpo,datos='',index=True,extra=''):
    tarjeta=f'compartir-{ruta.strip("/")}' if ruta in dict(MENU) else 'compartir'
    act=lambda h:' aria-current="page"' if h==ruta else ''
    menu=''.join(f'<a href="{h}"{act(h)}>{t}</a>' for h,t in MENU)
    robots='' if index else '<meta name="robots" content="noindex">\n'
    og='' if not index else f'''<meta property="og:type" content="website">
<meta property="og:site_name" content="ARCA">
<meta property="og:locale" content="es_CO">
<meta property="og:title" content="{titulo}">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="{DOMINIO}/img/{tarjeta}.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{dict(MENU).get(ruta,"Tecnología por dentro y por fuera")} | ARCA">
<meta name="twitter:card" content="summary_large_image">
'''+('' if ruta=='/producto/' else f'''<link rel="canonical" href="{DOMINIO}{ruta}">
<meta property="og:url" content="{DOMINIO}{ruta}">
''')
    html=f'''<!doctype html>
<html lang="es-CO">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{titulo}</title>
<meta name="description" content="{desc}">
{robots}{og}<meta name="theme-color" content="#07090d">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/img/icono-180.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,400..800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/estilos.css">
<link rel="modulepreload" href="/config.js">
{extra}<script type="module" src="/app.js"></script>
</head>
<body {datos}>
<a class="saltar" href="#contenido">Ir al contenido</a>
<header class="cabecera"><div class="ancho">
<a class="marca" href="/" aria-label="ARCA, inicio">{SIM.format(c='simbolo',f='#fff')}{PAL.replace(' role="img" aria-label="ARCA"',' aria-hidden="true"')}</a>
<nav class="menu" aria-label="Secciones">{menu}</nav>
<nav class="accesos" aria-label="Tu compra"><a href="/cuenta/"{act('/cuenta/')} data-cuenta>Ingresar</a><a href="/carrito/"{act('/carrito/')} data-carrito>Carrito</a></nav>
</div></header>
<main id="contenido">
{cuerpo.strip()}
</main>
{LLAMA if index else ""}<footer class="pie"><div class="ancho columnas">
<p>Productos, servicios, reparaciones y páginas web en Colombia.</p>
<ul>{''.join(f'<li><a href="{h}">{t}</a></li>' for h,t in MENU)}</ul>
<ul><li><a data-wa="Hola, quiero hacer una consulta.">Escribir por WhatsApp</a></li><li><a href="https://www.instagram.com/arcaprogramming/" rel="noopener">Instagram</a></li></ul>
</div><div class="ancho firma">{PAL}</div></footer>
<p id="msg" role="status"></p>
</body>
</html>
'''
    d=raiz/(ruta.strip('/') if not ruta.endswith('.html') else '')
    d.mkdir(exist_ok=True)
    (d/'index.html' if not ruta.endswith('.html') else raiz/ruta.strip('/')).write_text(html)
def enc(h,p,c='oscuro',i='',t=''):
    foto=f'<picture><source media="(max-width:860px)" srcset="/img/{i}-celular.webp" width="1120" height="800"><img src="/img/{i}.webp" alt="" width="2400" height="1000" fetchpriority="high"></picture>' if i else ''
    return f'<div class="titular {c}{" con-foto" if i else ""}"{f" style=--t:{t}" if t else ""}>{foto}<div class="ancho"><div><h1>{h}</h1><p>{p}</p></div></div></div>'
COT=lambda tipo,ph:f'''
<section class="blanca" id="cotizar"><div class="ancho seccion dos">
<div><h2>Pide tu cotización</h2><p>Mientras más detalles nos des, más preciso será el precio. Pedirla no te compromete a nada.</p><p>Si envías la solicitud con tu cuenta, el precio queda guardado en <a href="/cuenta/">Mi cuenta</a>. Por WhatsApp no necesitas cuenta.</p></div>
<form data-form="cotizar" data-tipo="{tipo}">
<label class="campo">Qué necesitas<textarea name="detalle" required minlength="10" maxlength="2000" rows="6" placeholder="{ph}"></textarea></label>
<label class="campo">Dónde te respondemos<input name="contacto" required maxlength="120" placeholder="Tu número de WhatsApp o correo"></label>
<div class="acciones"><button class="principal" value="cuenta">Enviar solicitud</button><button value="wa">Enviar por WhatsApp</button></div>
</form></div></section>'''
ld=lambda d:'<script type="application/ld+json">'+json.dumps({'@context':'https://schema.org',**d},ensure_ascii=False,separators=(',',':'))+'</script>\n'
org=ld({'@graph':[
 {'@type':'Organization','@id':f'{DOMINIO}/#arca','name':'ARCA','url':f'{DOMINIO}/','logo':f'{DOMINIO}/img/icono-512.png','description':'Venta de productos, servicios de software, reparaciones y páginas web en Colombia.','telephone':'+573007818744','areaServed':{'@type':'Country','name':'Colombia'},'sameAs':['https://www.instagram.com/arcaprogramming/']},
 {'@type':'WebSite','url':f'{DOMINIO}/','name':'ARCA','inLanguage':'es-CO','publisher':{'@id':f'{DOMINIO}/#arca'}}]})
def servicio(ruta,nombre,desc):
    return ld({'@graph':[{'@type':'Service','name':nombre,'description':desc,'url':DOMINIO+ruta,'areaServed':{'@type':'Country','name':'Colombia'},'provider':{'@type':'Organization','@id':f'{DOMINIO}/#arca','name':'ARCA','url':f'{DOMINIO}/'}},
     {'@type':'BreadcrumbList','itemListElement':[{'@type':'ListItem','position':1,'name':'Inicio','item':f'{DOMINIO}/'},{'@type':'ListItem','position':2,'name':nombre,'item':DOMINIO+ruta}]}]})
VIVA='''<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.188.0/build/three.module.min.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.188.0/examples/jsm/"}}</script>
<script>
// La portada 3D solo se activa si el equipo puede con ella y la persona no pidió menos movimiento.
(() => {
  const raiz = document.documentElement, gl = document.createElement('canvas').getContext('webgl2');
  if (!gl || navigator.connection?.saveData || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  raiz.classList.add('viva');
  addEventListener('DOMContentLoaded', () => Promise.all([import('/escena.js'), import('/modelo.js')]).catch(e => { console.error(e); raiz.classList.remove('viva'); }));
})();
</script>
'''
pag('/','ARCA | Productos, reparaciones y páginas web en Colombia','Compra productos, pide una reparación o cotiza tu página web y software a la medida. Precios en pesos y atención directa por WhatsApp.',f'''
<section class="escena" aria-label="Lo que hacemos">
<div class="fondo" aria-hidden="true"><canvas></canvas><div class="rotulos"></div></div>
<article class="portada"><div class="ancho">
<div class="dicho"><h1>Tecnología por dentro y por fuera</h1>
<p>Vendemos productos, reparamos equipos y creamos páginas web y software para negocios en Colombia.</p>
<div class="acciones"><a class="boton negro" href="/productos/">Ver productos</a><a class="boton" href="#cotizar">Pedir cotización</a></div></div>
<img class="retrato" src="/img/portada.webp" alt="" width="1300" height="1000" loading="lazy">
</div></article>
<article class="azul ancho7"><a class="panel" href="/paginas-web/"><div><h2>Páginas web</h2><p>Para mostrar tu negocio, recibir clientes o vender en línea.</p><span class="ir">Cotizar página web</span></div><img src="/img/paginas-web-celular.webp" alt="" width="1120" height="800" loading="lazy"></a></article>
<article class="oscuro ancho5"><a class="panel" href="/servicios/"><div><h2>Servicios</h2><p>Software a la medida, inteligencia artificial, automatización y sistemas.</p><span class="ir">Ver servicios</span></div><img src="/img/servicios-celular.webp" alt="" width="1120" height="800" loading="lazy"></a></article>
<article class="gris ancho5"><a class="panel" href="/reparaciones/"><div><h2>Reparaciones</h2><p>Cuéntanos qué le pasa a tu equipo y te decimos cuánto cuesta arreglarlo.</p><span class="ir">Cotizar reparación</span></div><img src="/img/reparaciones-celular.webp" alt="" width="1120" height="800" loading="lazy"></a></article>
<article class="amarillo ancho7"><a class="panel" href="/productos/"><div><h2>Productos</h2><p>Precio y disponibilidad a la vista. Paga en línea o haz el pedido por WhatsApp.</p><span class="ir">Ver productos</span></div><img src="/img/productos-celular.webp" alt="" width="1120" height="800" loading="lazy"></a></article>
</section>
<section class="ancho seccion" data-destacados hidden></section>
<section class="proceso" id="cotizar">
<picture><source media="(max-width:860px)" srcset="/img/placa-celular.webp" width="1120" height="800"><img src="/img/placa.webp" alt="" width="2400" height="1000" loading="lazy"></picture>
<div class="ancho"><h2 class="grande">Primero el precio. Después empezamos.</h2>
<ol class="ruta">
<li><h3>Nos cuentas qué necesitas</h3><p>Llenas un formulario corto o nos escribes por WhatsApp.</p></li>
<li><h3>Revisamos y te damos el precio</h3><p>Si usaste tu cuenta, lo ves en Mi cuenta. Si no, te respondemos por WhatsApp.</p></li>
<li><h3>Tú decides</h3><p>Empezamos cuando aceptas el precio.</p></li>
</ol>
<div class="acciones"><a class="boton principal" href="/reparaciones/#cotizar">Cotizar reparación</a><a class="boton" href="/paginas-web/#cotizar">Cotizar página web</a></div>
</div></section>
<section class="blanca"><div class="ancho seccion dos">
<h2 class="grande">Antes de comprar</h2>
<div class="preguntas">
<details open><summary>¿Cómo pago?</summary><p>Los productos y servicios con precio fijo se pagan en línea, en la página segura de Wompi. También puedes enviarnos el carrito por WhatsApp.</p></details>
<details><summary>¿Necesito una cuenta?</summary><p>Solo para pagar en línea y guardar tus pedidos y cotizaciones. Para pedir por WhatsApp no hace falta.</p></details>
<details><summary>¿Los precios están en pesos?</summary><p>Sí, todos están en pesos colombianos. Cuando dice “Desde”, el valor final depende de lo que necesites.</p></details>
</div></div></section>''','data-pagina="inicio"',extra=org+VIVA)
FIL='''<div class="ancho" style="padding-block:3.5rem 4.5rem"><div data-lista="{t}"><p class="nota">Cargando…</p></div></div>'''
pag('/productos/','Productos con precio y disponibilidad | ARCA','Mira los productos de ARCA con precio en pesos y unidades disponibles. Paga en línea con Wompi o haz tu pedido por WhatsApp.',enc('Productos','Agrega lo que necesites al carrito. Puedes pagar en línea o enviarnos el pedido por WhatsApp.','amarillo','productos')+FIL.format(t='producto'),'data-pagina="lista"')
pag('/servicios/','Software a la medida, IA y automatización | ARCA','Software a la medida, inteligencia artificial, automatización y sistemas para negocios en Colombia. Contrata en línea o cuéntanos tu caso.',enc('Software, inteligencia artificial y automatización','Desarrollamos herramientas para que tu negocio dedique menos tiempo a tareas repetidas.','oscuro','servicios','min(3.35vw,3.8rem)')+casos()+FIL.format(t='servicio')+'''
<section class="oscuro"><div class="ancho seccion dos"><h2 class="grande">¿No sabes cuál necesitas?</h2><div><p>Cuéntanos qué tarea te quita más tiempo. La revisamos contigo y te decimos qué se puede hacer y cuánto cuesta.</p><p><a class="boton principal" data-wa="Hola, quiero hablar sobre un servicio para mi negocio. La tarea que más tiempo me quita es: ">Contar mi caso por WhatsApp</a></p></div></div></section>''','data-pagina="lista"',extra=DEMOS+servicio('/servicios/','Software, inteligencia artificial y automatización','Software a la medida, inteligencia artificial, automatización y sistemas para negocios.'))
pag('/reparaciones/','Reparación de equipos: pide tu cotización | ARCA','Cuéntanos qué equipo tienes y qué le pasa. Te damos el precio de la reparación antes de empezar. Cotiza en línea o por WhatsApp.',enc('Reparación de equipos','Describe la falla y te damos un precio. No empezamos hasta que lo aceptes.','gris','reparaciones')+falla()+FIL.format(t='reparacion')+'''
<section class="ancho seccion dos"><div><h2>Qué contarnos sobre la falla</h2><p>Con estos datos podemos responderte sin tantas preguntas de ida y vuelta.</p></div>
<ul class="lista"><li>Qué equipo es, con marca y modelo si los sabes.</li><li>Qué le pasa y desde cuándo.</li><li>Si se cayó, se mojó o alguien ya intentó arreglarlo.</li><li>Si guarda información que no quieres perder.</li></ul></section>'''+COT('reparacion','Ejemplo: no enciende desde ayer. Antes se apagaba solo.'),'data-pagina="lista"',extra=DEMOS+servicio('/reparaciones/','Reparación de equipos','Reparación de equipos con cotización antes de empezar.'))
pag('/paginas-web/','Diseño de páginas web para negocios en Colombia | ARCA','Páginas web para presentar tu negocio, recibir clientes por WhatsApp o vender en línea con pagos en pesos. Pide tu cotización.',enc('Páginas web para tu negocio','Que tus clientes te encuentren, entiendan qué ofreces y sepan cómo comprarte.','azul','paginas-web')+armar()+FIL.format(t='web')+COT('web','Ejemplo: tengo una panadería y quiero mostrar el menú y recibir pedidos por WhatsApp.'),'data-pagina="lista"',extra=DEMOS+servicio('/paginas-web/','Diseño de páginas web','Páginas de presentación, catálogos con pedidos por WhatsApp y tiendas con pagos en línea.'))
APP='<div class="titular corto oscuro"><div class="ancho"><h1>{h}</h1></div></div><div class="ancho" style="padding-block:3rem 5rem"><div id="app" class="angosto"><p class="nota">Cargando…</p></div></div>'
pag('/producto/','Producto | ARCA','Precio, descripción y disponibilidad.','<div class="ancho" id="app"><p class="nota" style="padding:3rem 0">Cargando…</p></div>','data-pagina="detalle"')
pag('/carrito/','Tu carrito | ARCA','Revisa tu pedido antes de pagar.',APP.format(h='Tu carrito'),'data-pagina="carrito"',False)
pag('/cuenta/','Mi cuenta | ARCA','Tus pedidos y cotizaciones.',APP.format(h='Mi cuenta'),'data-pagina="cuenta"',False)
pag('/admin/','Administrar | ARCA','Panel de administración.',APP.format(h='Administrar'),'data-pagina="admin"',False)
pag('/404.html','Página no encontrada | ARCA','Esta dirección no existe.',enc('Esta página no existe','Puede que el enlace esté mal escrito o que la página se haya movido.')+'<div class="ancho acciones" style="padding-block:3rem 5rem"><a class="boton principal" href="/productos/">Ver productos</a><a class="boton" href="/">Ir al inicio</a></div>','data-pagina="404"',False)
(raiz/'favicon.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><path fill="#07090d" d="M0 0h128v128H0z"/><g transform="translate(20 24) scale(.846)"><path fill="#fff" d="M52 0 104 90H80L52 40 24 90H0Z"/><path fill="#1a7bff" d="M52 62 68 90H36Z"/></g></svg>\n')
(raiz/'robots.txt').write_text(f'User-agent: *\nAllow: /\n\nSitemap: {DOMINIO}/sitemap.xml\n')
(raiz/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f'  <url><loc>{DOMINIO}{h}</loc></url>\n' for h in ['/']+[h for h,_ in MENU])+'</urlset>\n')
# Cabeceras de Vercel. Los dos scripts que van dentro del inicio se autorizan por su huella: si cambian, hay que volver a generar.
import re,hashlib,base64
base=re.search(r"SUPABASE_URL:\s*'([^']+)'",(pathlib.Path(__file__).parent.parent/'config.js').read_text())[1].rstrip('/')
huellas=' '.join("'sha256-"+base64.b64encode(hashlib.sha256(t.encode()).digest()).decode()+"'" for t in re.findall(r'<script(?: type="importmap")?>(.*?)</script>',VIVA,re.S))
csp='; '.join(["default-src 'self'",f"script-src 'self' https://cdn.jsdelivr.net {huellas}","style-src 'self' 'unsafe-inline' https://fonts.googleapis.com","font-src https://fonts.gstatic.com","img-src 'self' data: blob: https:",f"connect-src 'self' {base} {base.replace('https','wss')} https://cdn.jsdelivr.net","object-src 'none'","base-uri 'self'","form-action 'self'","frame-ancestors 'none'"])
cab=lambda **k:[{'key':a.replace('_','-'),'value':v} for a,v in k.items()]
(raiz/'vercel.json').write_text(json.dumps({'$schema':'https://openapi.vercel.sh/vercel.json','headers':[
 {'source':'/(.*)','headers':cab(Content_Security_Policy=csp,X_Content_Type_Options='nosniff',X_Frame_Options='DENY',Referrer_Policy='strict-origin-when-cross-origin',Permissions_Policy='camera=(), microphone=(), geolocation=()')},
 {'source':'/img/(.*)','headers':cab(Cache_Control='public, max-age=86400, stale-while-revalidate=604800')}]},indent=2)+'\n')
