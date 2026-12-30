import pathlib,random
AZ,NE,BL='#1a7bff','#07090d','#fff'
def P(x,y,z=0): return ((x-y)*.866,(x+y)*.5-z)
def pol(pts,f,ex=''): return f'<path fill="{f}" {ex}d="M'+' '.join(f'{a:.1f} {b:.1f}' for a,b in pts)+'Z"/>'
TON={'b':('#fff','#c4cfdf','#93a4bd'),'n':('#151a23','#05070b','#0b0e14'),'a':('#1a7bff','#0a4fb8','#0b62dc'),'g':('#dfe5ee','#aab6c8','#8292aa'),'m':('#0b2a5c','#04122b','#071d42'),'c':('#3a4352','#171c25','#232a36')}
def caja(x,y,z,w,d,h,t='b',top=''):
    a,l,r=TON[t]; q=lambda i,j,k:P(x+i,y+j,z+k)
    s=pol([q(0,d,h),q(w,d,h),q(w,d,0),q(0,d,0)],l)+pol([q(w,0,h),q(w,d,h),q(w,d,0),q(w,0,0)],r)+pol([q(0,0,h),q(w,0,h),q(w,d,h),q(0,d,h)],a)
    if top: o=q(0,0,h); s+=f'<g transform="matrix(.866 .5 -.866 .5 {o[0]:.1f} {o[1]:.1f})">{top}</g>'
    return s
R=lambda x,y,w,h,f,rx=0,e='':f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{f}"'+(f' rx="{rx}"' if rx else '')+f' {e}/>'
def tri(x,y,s,f=NE,g=AZ): return f'<g transform="translate({x} {y}) scale({s})"><path fill="{f}" d="M52 0 104 90H80L52 40 24 90H0Z"/><path fill="{g}" d="M52 62 68 90H36Z"/></g>'
L=lambda d,c,w=2,e='':f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" {e}/>'
W,D=430,300
web=R(0,0,W,30,'#dfe5ee')+''.join(R(12+i*16,10,10,10,c,5) for i,c in enumerate([NE,'#8292aa','#8292aa']))+R(80,8,220,14,BL,2)+tri(20,44,.22)+''.join(R(250+i*56,50,40,7,'#8292aa') for i in range(3))+R(20,84,190,20,NE)+R(20,112,150,20,NE)+R(20,146,170,6,'#a9b5c6')+R(20,158,140,6,'#a9b5c6')+R(20,178,84,24,AZ,2)+R(232,80,178,126,AZ)+f'<path fill="{NE}" d="M232 206 300 116 352 206Z"/><path fill="#fff" d="M320 206 366 146 410 206Z"/><circle cx="380" cy="106" r="13" fill="#fff"/>'+''.join(R(20+i*134,222,122,62,c) for i,c in enumerate(['#dfe5ee','#dfe5ee','#dfe5ee']))+''.join(R(30+i*134,234,60,8,NE)+R(30+i*134,250,90,5,'#8292aa')+R(30+i*134,262,70,5,'#8292aa') for i in range(3))
random.seed(4)
def codigo(x,y,n,anc=170):
    s=''
    for i in range(n):
        xx=x+[0,14,28,28,14,28,42,14,0][i%9]
        for k in range(random.choice([2,3,3])):
            w=random.randint(16,48)
            if xx+w>x+anc: break
            s+=R(xx,y+i*13,w,6,random.choice([BL,'#7d8ca3','#7d8ca3',AZ,'#5fa3ff']));xx+=w+7
    return s
soft=R(0,0,W,300,'#151a23')+R(14,14,58,272,'#0b0e14')+''.join(R(24,28+i*26,38,8,AZ if i==1 else '#3a4352') for i in range(9))+codigo(92,30,19)+R(290,14,126,126,'#0b0e14')+''.join(R(304+i*20,126-h,12,h,AZ if i==4 else '#5b6a82') for i,h in enumerate([30,48,42,68,92]))+R(290,154,126,132,'#0b0e14')+L('M312 180H352V220H392M352 220V262H312','#5fa3ff',3)+''.join(f'<circle cx="{a}" cy="{b}" r="9" fill="{c}"/>' for a,b,c in [(312,180,BL),(392,220,AZ),(312,262,BL),(352,220,'#5fa3ff')])
pistas=''.join(L(d,'#3f8dff',2.5) for d in ['M20 40H90L120 70H170','M20 56H84L112 84H170','M20 72H78L104 98H170','M240 150V210L270 240H410','M225 150V216L262 254H410','M210 150V222L254 268H410','M260 80H300L330 50H410','M260 96H306L336 66H410','M60 280V220L110 170H170','M80 280V228L122 186H180','M100 280V236L134 202H196'])+''.join(f'<circle cx="{x}" cy="{y}" r="5" fill="#0b2a5c" stroke="#9cc5ff" stroke-width="2.5"/>' for x,y in [(20,40),(20,56),(20,72),(410,240),(410,254),(410,268),(410,50),(410,66),(60,280),(80,280),(100,280)])
def placa(z,x=0,y=0):
    s=caja(x,y,z,W,D,9,'m',pistas); z+=9
    s+=caja(x+290,y+92,z,110,14,30,'n')+caja(x+290,y+114,z,110,14,30,'n')
    s+=caja(x+168,y+58,z,96,96,13,'g',R(12,12,72,72,'#fff')+tri(27,27,.4))
    for i in range(4): s+=caja(x+24+i*30,y+118,z,18,18,20,'b')
    s+=caja(x+24,y+160,z,52,34,10,'n')+caja(x+150,y+216,z,86,46,10,'n',''.join(R(10,10+i*10,[60,44,52][i],4,'#8292aa') for i in range(3)))
    s+=caja(x+330,y+168,z,60,40,10,'a')
    return s
def base(z):
    t=R(14,14,402,150,'#c4cfdf')+''.join(R(20+c*28.3,20+r*28,24,24,NE if (r,c)!=(2,13) else AZ,3) for r in range(5) for c in range(14))+R(140,182,150,100,'#c4cfdf',4)+R(18,182,104,100,'#151a23')+R(308,182,104,100,'#151a23')+tri(48,208,.42,BL)
    return caja(0,0,z,W,D,20,'g',t)
def heroe():
    Z=[0,130,260,390]; n=[('productos','Productos',base),('reparaciones','Reparaciones',placa),('servicios','Servicios',lambda z:caja(0,0,z,W,D,11,'n',soft)),('paginas-web','Páginas web',lambda z:caja(0,0,z,W,D,8,'b',web))]
    s=''
    for i,(u,t,f) in enumerate(n):
        if i:
            g=''.join(L(f'M{a:.1f} {b:.1f}V{b+130:.1f}',NE,2,'stroke-dasharray="3 7"') for a,b in [P(0,D,Z[i]),P(W,D,Z[i]),P(W,0,Z[i])])
            s+=f'<g class="guia">{g}</g>'
        a,b=P(W,0,Z[i]+8)
        s+=f'<a href="/{u}/" class="capa c{i}"><g>{f(Z[i])}</g>{L(f"M{a:.1f} {b:.1f}H{a+44:.1f}",NE,2.5)}<text x="{a+52:.1f}" y="{b+8:.1f}">{t}</text></a>'
    return f'<svg class="maquina" viewBox="-268 -405 865 780" role="group" aria-label="Un computador abierto en capas: página web, software, circuitos y equipo">{s}</svg>'
def svg(vb,c): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}">{c}</svg>\n'
def paquete(x,y,z,w,d,h,t):
    c={'b':('#dfe5ee',NE),'a':('#0b62dc',BL),'g':('#c4cfdf',NE),'n':('#232a36',BL)}[t]
    return caja(x,y,z,w,d,h,t,R(w*.42,0,w*.16,d,c[0])+tri(w*.08,d*.62,min(w,d)/420,c[1],AZ if t!='a' else NE))
def cara(x,y,z,w,h,cont):  # etiqueta sobre la cara izquierda
    o=P(x,y,z+h); return f'<g transform="matrix(.866 .5 0 1 {o[0]:.1f} {o[1]:.1f})">{cont}</g>'
prod=caja(-20,-20,-14,470,390,14,'c')+paquete(0,0,0,190,170,150,'b')+paquete(210,0,0,200,150,90,'g')+paquete(225,10,90,150,120,90,'a')+paquete(0,190,0,150,150,80,'a')+paquete(170,175,0,240,170,120,'b')+cara(170,345,0,240,120,R(20,24,96,66,BL)+''.join(R(28+i*7,32,[3,5,2,4][i%4],34,NE) for i in range(11))+R(28,72,60,6,NE)+tri(160,30,.5))+paquete(200,195,120,130,110,60,'n')+cara(0,340,0,150,80,R(16,18,60,42,BL)+R(24,26,40,5,NE)+R(24,36,30,5,NE)+R(24,46,36,5,NE))
TW,TD=180,340
grieta=R(8,8,164,324,NE,10)+R(18,40,144,96,'#0b2a5c')+R(18,148,68,68,AZ)+R(94,148,68,68,'#232a36')+R(18,224,144,40,'#232a36')+L('M118 8 96 70 124 104 78 160 100 214 60 262 70 332M96 70 40 52 8 66M124 104 172 90M78 160 20 172 8 200M100 214 150 232 172 270M60 262 24 280M78 160 60 110 40 52','#dfe9f8',2.5)
def tel(z0=0):
    s=caja(0,0,0,TW,TD,14,'g',R(10,10,160,320,'#aab6c8',8)+R(16,150,96,170,NE)+R(26,164,50,8,BL)+R(26,180,70,5,'#8292aa')+R(26,190,60,5,'#8292aa')+f'<circle cx="142" cy="240" r="20" fill="none" stroke="{NE}" stroke-width="6"/>')
    s+=caja(20,20,150,140,110,6,'m',L('M10 20H50L70 40H130M10 34H46L64 54H130M20 100V70L40 50','#5fa3ff',2.5))+caja(60,40,156,46,46,9,'n')+caja(116,34,156,26,26,14,'b')+caja(120,80,156,30,38,8,'a')+caja(34,92,156,40,24,8,'g')
    s+=caja(0,0,290,TW,TD,10,'b',grieta)
    return s
g=lambda z,h,p:''.join(L(f'M{P(a,b,z)[0]:.1f} {P(a,b,z)[1]:.1f}v{h}',p,2,'stroke-dasharray="3 7"') for a,b in [(0,TD),(TW,TD),(TW,0)])
destor='<g transform="translate(235 -345) rotate(24)"><path fill="#1a7bff" d="M-24 0h48l-5 150h-38z"/><path fill="#0a4fb8" d="M6 0h18l-5 150H6z"/><path fill="#07090d" d="M-17 150h34v18h-34z"/><path fill="#8292aa" d="M-6 168H6v150l-6 14-6-14z"/></g>'
rep=g(285,290,NE)+tel()+destor
def nodo(x,y,h,t,c): return caja(x,y,0,96,96,h,t,c)
ico=[R(20,24,56,8,NE)+R(20,40,40,8,NE)+R(20,56,48,8,AZ),R(20,20,56,56,'none',0,f'stroke="{NE}" stroke-width="7"')+R(20,44,56,7,NE)+R(44,20,7,56,NE),f'<circle cx="48" cy="48" r="25" fill="none" stroke="{NE}" stroke-width="8"/><circle cx="48" cy="48" r="8" fill="{AZ}"/>',R(18,58,14,20,BL)+R(41,38,14,40,BL)+R(64,20,14,58,BL)]
via='M48 48V210H373V48M48 373V210M373 373V210'
ruta='<g transform="matrix(.866 .5 -.866 .5 0 0)">'+L(via,NE,20)+L(via,BL,4,'stroke-dasharray="14 12"')+'</g>'
serv=ruta+nodo(0,0,40,'b',ico[0])+nodo(325,0,46,'b',ico[1])+caja(140,140,0,140,140,54,'n',tri(20,26,.96,BL))+nodo(0,325,46,'b',ico[2])+nodo(325,325,60,'a',ico[3])
T=lambda x,y,s,t,f=NE,w=700:f'<text x="{x}" y="{y}" font-size="{s}" font-family="Arial,Helvetica,sans-serif" font-weight="{w}" fill="{f}">{t}</text>'
pagw=R(0,0,760,560,BL)+R(0,0,760,44,'#dfe5ee')+''.join(f'<circle cx="{24+i*22}" cy="22" r="7" fill="{c}"/>' for i,c in enumerate([NE,'#8292aa','#8292aa']))+R(110,11,420,22,BL,3)+T(122,27,13,'tunegocio.com','#565e6c',400)+T(36,92,22,'Tu negocio')+T(470,90,14,'Menú')+T(540,90,14,'Horario')+R(626,68,98,34,NE,3)+T(646,90,14,'Pedir',BL)+T(36,196,54,'Hoy hay pan')+T(36,254,54,'recién hecho')+T(36,300,17,'Pide antes de las 10 y recógelo caliente.','#565e6c',400)+R(36,328,170,48,AZ,3)+T(62,358,17,'Ver el menú',BL)+R(430,130,330,260,'#ffb62e')+'<g transform="translate(596 266) rotate(-18)"><ellipse rx="136" ry="60" fill="#8a4414"/><ellipse cy="-9" rx="132" ry="55" fill="#c9732a"/><path d="M-82-42q24 26 12 66M-32-56q24 32 10 88M22-58q24 32 8 88M72-46q20 26 6 68" fill="none" stroke="#ffe3b0" stroke-width="13" stroke-linecap="round"/></g>'+''.join(R(36+i*236,416,216,144,c) for i,c in enumerate(['#ffe3b0','#f6d5c3','#dfe5ee']))+''.join(T(54+i*236,452,17,t) for i,t in enumerate(['Pan de la casa','Tortas','Desayunos']))
cel='<g transform="translate(560 190)">'+R(0,0,236,460,NE,30)+R(12,12,212,436,BL,20)+R(12,60,212,150,'#ffb62e')+'<g transform="translate(118 136) rotate(-18) scale(.58)"><ellipse rx="136" ry="60" fill="#8a4414"/><ellipse cy="-9" rx="132" ry="55" fill="#c9732a"/><path d="M-82-42q24 26 12 66M-32-56q24 32 10 88M22-58q24 32 8 88M72-46q20 26 6 68" fill="none" stroke="#ffe3b0" stroke-width="13" stroke-linecap="round"/></g>'+T(28,44,16,'Tu negocio')+T(28,248,24,'Hoy hay pan')+T(28,276,24,'recién hecho')+R(28,298,180,44,AZ,3)+T(62,326,16,'Ver el menú',BL)+R(28,358,180,60,'#ffe3b0')+'</g>'
if __name__=='__main__':
    import sys; r=pathlib.Path(sys.argv[1])/'img'; r.mkdir(exist_ok=True)
    (r/'productos.svg').write_text(svg('-350 -205 740 630',prod))
    (r/'reparaciones.svg').write_text(svg('-305 -365 560 645',rep))
    (r/'servicios.svg').write_text(svg('-375 -50 750 480',serv))
    (r/'paginas-web.svg').write_text(svg('0 0 800 650',pagw+cel))
