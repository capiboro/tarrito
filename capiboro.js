/* Capiboro firma Tarrito al abrirlo, con el encendido de la pagina. Dibujo y sonido salen de fuente/Inicio_V13/presentacion.
   Espera un toque (o Enter / espacio) para que el navegador deje sonar la musica; un segundo toque lo salta.
   Una vez por visita; no sale con un reto compartido, en el televisor ni en las fotos de prueba. Va ANTES de dibujo.js: asi los toques no llegan al juego. */
(()=>{
const q=new URLSearchParams(location.search), lee=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
let vista=false;try{vista=!!sessionStorage.getItem('capiboro')}catch{}
if(window.MODO_TV||['tv','foto','reto'].some(k=>q.has(k))||(vista&&!q.has('inicio'))) return;
const cl=v=>Math.max(0,Math.min(1,v)), seg=(t,a,b)=>cl((t-a)/(b-a)), io=p=>p*p*(3-2*p), sn=p=>Math.sin(Math.PI*p), back=p=>1+2.7*(p-1)**3+1.7*(p-1)**2;
const O='M0 150A50 50 0 1 0 100 150A50 50 0 1 0 0 150Z';
// posición, trazo, centro, borde izquierdo de la carita al pasar
const L=[[0,'M86 115.3A50 50 0 1 0 86 184.7',50,60],[120,O+'M100 150V200',50,75],[261,O+'M0 150V248',50,75],[402,'M0 100V200',0,40],[447,O+'M0 150V52',50,75],[583,O,50,75],[724,'M0 200V144Q0 100 44 100H47',25,62]];
const punto=(x,r)=>`M${x-r} 78A${r} ${r} 0 1 0 ${x+r} 78A${r} ${r} 0 1 0 ${x-r} 78Z`;
const cuerpo=(b1=0,b2=0,oi=0,od=0)=>`<g fill="#3DDC97">${[[6,oi],[70,od]].map(([x,d])=>`<rect x="${x}" y="${d-11}" width="24" height="${27-d}" rx="${Math.min(10,(27-d)/2)}"/>`).join("")}<path fill-rule="evenodd" d="M28 0H72A28 28 0 0 1 100 28V72A28 28 0 0 1 72 100H28A28 28 0 0 1 0 72V28A28 28 0 0 1 28 0ZM26 18H74A11 11 0 0 1 85 29V47A11 11 0 0 1 74 58H26A11 11 0 0 1 15 47V29A11 11 0 0 1 26 18Z${punto(38,6+3*b1)}${punto(62,6+3*b2)}"/>`;
const abre=(dx,v)=>{const h=8+14*v;return [34,66].map(x=>`<rect x="${x+dx-6}" y="${39-h/2}" width="12" height="${h}" rx="5"/>`).join('')};
const trazo=d=>`<path d="${d}" fill="none" stroke="#3DDC97" stroke-width="8" stroke-linecap="round"/>`, FELIZ=trazo('M25 44Q33 28 41 44M59 44Q67 28 75 44'), CALMA=trazo('M26 39H40M60 39H74');
const cara=(px,py,s,sx,sy,c,ojos,linea)=>`<g transform="translate(${px} ${py}) scale(${s*sx} ${s*sy}) translate(-50 -100)">${c}${ojos}</g>${linea}</g>`;
// instante en que la carita termina de pasar por cada letra
const tiempos=(ini,dur)=>L.map(([x,,c,l])=>{const o=(Math.min(x+c+l,858)-50)/809.5;let a=0,b=1;for(let i=0;i<30;i++){const m=(a+b)/2;io(m)<o?a=m:b=m}return ini+dur*a});
const TL=tiempos(3.05,.85);
const letras=(t,T)=>L.map(([x,d,c],n)=>{
  const p=seg(t,T[n],T[n]+.24); if(p<=0) return '';
  const extra=n===3?'<circle cy="57" r="18" fill="#fff"/>':n===1?'<path d="M50 214.5H100V186H50Z" fill="#fff"/>':'';
  return `<g transform="translate(${x+c} 200) scale(${Math.max(0,back(p))}) translate(${-c} -200)"><path d="${d}" fill="none" stroke="#fff" stroke-width="29" stroke-linecap="round" stroke-linejoin="round"/>${extra}</g>`}).join('');
// Desde .75 (ya cayó, apagada) hasta 5.3
const PARTE=.75;
function largo(t){
  let px=455, py=260, s=2.2, sx=1, sy=1, b=[0,0], ojos='', linea='';
  if(t>=2.55){const p=io(seg(t,2.55,2.95));s=2.2-.91*p;px=455-405*p;py=260-45.5*p}
  if(t>=3.05){px=50+809.5*io(seg(t,3.05,3.9));if(t<3.9)py-=16*Math.abs(Math.sin(4*Math.PI*seg(t,3.05,3.9)))}
  if(t>=3.98&&t<4.4) py-=44*sn(seg(t,3.98,4.4));
  if(t>=4.4&&t<4.55){const a=sn(seg(t,4.4,4.55));sx=1+.09*a;sy=1-.11*a}
  if(t>=1&&t<1.9){const k=Math.floor((t-1)/.18)%2;b[k]=sn(((t-1)/.18)%1)}
  if(t<.8);
  else if(t<1){const v=io(seg(t,.8,.95));ojos=`<rect x="${50-29*v}" y="36" width="${58*v}" height="6" rx="3"/>`}
  else if(t<2.05){const v=Math.min(5,1+Math.floor((t-1)/.18+1e-6));for(let i=0;i<5;i++)ojos+=`<rect x="${22+i*11.6}" y="29" width="9.4" height="18" rx="2.6" opacity="${i<v?1:.22}"/>`}
  else if(t<2.3) ojos=abre(0,back(seg(t,2.05,2.2)));
  else if(t<2.98) ojos=abre(-7*io(seg(t,2.3,2.4)),1);
  else if(t<3.94) ojos=abre(-7+14*io(seg(t,2.98,3.05)),1);
  else linea=t<4.75?FELIZ:CALMA;
  return letras(t,TL)+cara(px,py,s,sx,sy,cuerpo(...b),ojos,linea);
}

const FIRMA=[["M14.8 0.7Q11.3 0.7 8.8 -0.4Q6.3 -1.4 4.7 -3.4Q3 -5.3 2.2 -7.8Q1.4 -10.4 1.4 -13.4Q1.4 -16.4 2.2 -19Q3 -21.6 4.6 -23.6Q6.2 -25.6 8.7 -26.7Q11.2 -27.9 14.6 -27.9Q18.6 -27.9 21.2 -26.3Q23.7 -24.8 24.8 -22.4Q25.9 -19.9 25.7 -17.1L19.9 -16.5Q19.9 -18.5 19.2 -19.9Q18.6 -21.2 17.4 -21.9Q16.1 -22.6 14.5 -22.6Q13.2 -22.6 12 -22.1Q10.8 -21.6 9.9 -20.5Q9 -19.5 8.6 -17.8Q8.1 -16.1 8.1 -13.7Q8.1 -10.6 8.9 -8.5Q9.8 -6.4 11.3 -5.4Q12.8 -4.4 14.9 -4.4Q17.1 -4.4 18.3 -5.4Q19.6 -6.3 20.1 -7.9Q20.6 -9.5 20.4 -11.1L26.5 -10.8Q26.7 -8.4 26.1 -6.4Q25.5 -4.3 24 -2.7Q22.5 -1.1 20.2 -0.2Q17.9 0.7 14.8 0.7Z", 0, 27.5], ["M2.1 0V-13.8L2.1 -27.1H8L7.6 -15.5H8Q8.4 -19.9 9.3 -22.6Q10.2 -25.3 11.7 -26.5Q13.2 -27.8 15.2 -27.8Q16 -27.8 16.9 -27.5Q17.9 -27.3 18.7 -26.8L18.4 -19.7Q17.4 -20.2 16.4 -20.4Q15.5 -20.7 14.6 -20.7Q12.8 -20.7 11.4 -19.4Q10.1 -18.2 9.4 -15.8Q8.7 -13.4 8.7 -9.9V0Z", 27.5, 19.4], ["M14.7 0.7Q11.2 0.7 8.7 -0.4Q6.2 -1.4 4.5 -3.3Q2.9 -5.2 2.2 -7.7Q1.4 -10.2 1.4 -13.2Q1.4 -16.1 2.2 -18.8Q2.9 -21.4 4.5 -23.5Q6.1 -25.5 8.5 -26.7Q10.9 -27.9 14.3 -27.9Q17.5 -27.9 19.8 -26.8Q22.2 -25.7 23.6 -23.7Q25.1 -21.7 25.7 -19Q26.2 -16.2 25.8 -13L5.5 -12.6V-16.6L20.8 -16.8L19.8 -14.6Q20 -17 19.4 -18.8Q18.9 -20.6 17.6 -21.6Q16.4 -22.5 14.3 -22.5Q12 -22.5 10.6 -21.4Q9.2 -20.3 8.5 -18.2Q7.8 -16.2 7.8 -13.4Q7.8 -8.9 9.6 -6.6Q11.4 -4.4 14.8 -4.4Q16.5 -4.4 17.6 -4.9Q18.7 -5.3 19.3 -6.1Q20 -7 20.2 -8Q20.5 -9 20.4 -10L26.5 -9.7Q26.6 -7.7 25.9 -5.9Q25.3 -4 23.9 -2.5Q22.5 -1.1 20.2 -0.2Q18 0.7 14.7 0.7Z", 46.9, 27.6], ["M9.2 0.7Q7.1 0.7 5.2 -0.1Q3.4 -0.8 2.3 -2.4Q1.1 -4 1.1 -6.7Q1.1 -9.2 2.1 -10.7Q3 -12.2 4.6 -13.2Q6.3 -14.2 8.3 -14.7Q10.3 -15.2 12.4 -15.5Q15.2 -16 16.6 -16.3Q18 -16.7 18.5 -17.1Q18.9 -17.5 18.9 -18.3Q18.9 -20.3 17.5 -21.4Q16.1 -22.5 14 -22.5Q12.6 -22.5 11.3 -22Q10 -21.5 9.1 -20.3Q8.2 -19.1 8.2 -17L2.2 -17.6Q2.3 -20.6 3.3 -22.6Q4.4 -24.6 6.2 -25.7Q7.9 -26.9 10 -27.4Q12.1 -27.9 14.1 -27.9Q17.7 -27.9 20.2 -26.5Q22.7 -25.2 24 -22.6Q25.4 -20 25.4 -16.1V-11.1Q25.4 -9.3 25.4 -7.4Q25.4 -5.5 25.4 -3.7Q25.4 -1.9 25.4 0H19.5Q19.6 -2.1 19.7 -4.2Q19.8 -6.3 19.8 -8.6H19.5Q19.2 -6 17.8 -3.9Q16.4 -1.8 14.2 -0.5Q12 0.7 9.2 0.7ZM11.5 -4.3Q12.8 -4.3 14.1 -4.8Q15.4 -5.3 16.4 -6.4Q17.5 -7.4 18.2 -9Q18.9 -10.6 18.9 -12.8L18.9 -14L20.3 -14.3Q19.8 -13.6 18.7 -13.2Q17.6 -12.7 16.1 -12.5Q14.7 -12.2 13.3 -12Q11.8 -11.7 10.5 -11.3Q9.3 -10.8 8.5 -10Q7.7 -9.1 7.7 -7.7Q7.7 -6.1 8.8 -5.2Q9.8 -4.3 11.5 -4.3Z", 74.5, 27.2], ["M12 0.7Q9 0.7 6.7 -0.8Q4.3 -2.4 2.9 -5.6Q1.4 -8.8 1.4 -13.8Q1.4 -18.5 2.7 -21.6Q4 -24.7 6.3 -26.3Q8.7 -27.9 11.7 -27.9Q14.3 -27.9 16.2 -26.8Q18.1 -25.7 19.3 -23.4Q20.5 -21.1 21 -17.6H21.5Q21.2 -19.8 20.9 -21.6Q20.7 -23.4 20.5 -25Q20.4 -26.6 20.4 -28V-35.9H27L27 -10.7L27.1 0H21.2L21.4 -8.8H21Q20.4 -5.6 19.2 -3.5Q18 -1.4 16.2 -0.3Q14.4 0.7 12 0.7ZM14 -4.7Q15.5 -4.7 16.7 -5.4Q17.9 -6.1 18.7 -7.4Q19.5 -8.6 20 -10.2Q20.4 -11.7 20.4 -13.3V-13.7Q20.4 -14.9 20.1 -16.1Q19.9 -17.4 19.3 -18.5Q18.8 -19.6 18 -20.4Q17.3 -21.3 16.3 -21.8Q15.2 -22.2 14 -22.2Q12.2 -22.2 10.8 -21.1Q9.5 -20 8.8 -18Q8.1 -16 8.1 -13.4Q8.1 -10.9 8.8 -8.9Q9.5 -6.9 10.8 -5.8Q12.1 -4.7 14 -4.7Z", 101.7, 29.2], ["M14.6 0.7Q10.8 0.7 7.8 -0.9Q4.8 -2.4 3.1 -5.6Q1.4 -8.8 1.4 -13.6Q1.4 -18.4 3.2 -21.6Q4.9 -24.8 7.9 -26.3Q10.9 -27.9 14.6 -27.9Q18.5 -27.9 21.5 -26.3Q24.4 -24.7 26.1 -21.5Q27.8 -18.3 27.8 -13.5Q27.8 -8.6 26.1 -5.5Q24.4 -2.3 21.4 -0.8Q18.4 0.7 14.6 0.7ZM14.8 -4.4Q16.8 -4.4 18.2 -5.4Q19.6 -6.4 20.4 -8.4Q21.2 -10.4 21.2 -13.2Q21.2 -16.1 20.3 -18.2Q19.5 -20.3 18.1 -21.4Q16.6 -22.6 14.5 -22.6Q12.5 -22.6 11.1 -21.5Q9.6 -20.4 8.9 -18.4Q8.1 -16.4 8.1 -13.6Q8.1 -9.3 9.9 -6.8Q11.6 -4.4 14.8 -4.4Z", 130.9, 29.2], ["M2.1 7.5 2.1 -16.3 2.1 -27.1H8L7.7 -18.5H8.1Q8.7 -21.8 10 -23.8Q11.2 -25.9 13.1 -26.9Q14.9 -27.9 17.3 -27.9Q20.5 -27.9 22.8 -26.3Q25.1 -24.7 26.4 -21.6Q27.6 -18.4 27.6 -13.7Q27.6 -8.8 26.3 -5.6Q24.9 -2.4 22.6 -0.9Q20.3 0.7 17.4 0.7Q14.9 0.7 13 -0.4Q11.1 -1.6 9.9 -3.8Q8.7 -6 8.3 -9.2H7.8Q8.1 -7.3 8.3 -5.5Q8.5 -3.8 8.6 -2.2Q8.7 -0.6 8.7 0.8V7.5ZM15.1 -4.9Q17 -4.9 18.3 -6Q19.6 -7.1 20.3 -9Q21 -11 21 -13.5Q21 -16 20.3 -18Q19.6 -19.9 18.3 -21Q17.1 -22.2 15.1 -22.2Q13.7 -22.2 12.5 -21.5Q11.3 -20.9 10.5 -19.7Q9.6 -18.6 9.2 -17.1Q8.7 -15.6 8.7 -13.9V-13.5Q8.7 -12.2 9 -10.9Q9.3 -9.7 9.8 -8.6Q10.3 -7.5 11.1 -6.7Q11.9 -5.8 12.9 -5.3Q13.9 -4.9 15.1 -4.9Z", 170.9, 29.1], ["M14.6 0.7Q10.8 0.7 7.8 -0.9Q4.8 -2.4 3.1 -5.6Q1.4 -8.8 1.4 -13.6Q1.4 -18.4 3.2 -21.6Q4.9 -24.8 7.9 -26.3Q10.9 -27.9 14.6 -27.9Q18.5 -27.9 21.5 -26.3Q24.4 -24.7 26.1 -21.5Q27.8 -18.3 27.8 -13.5Q27.8 -8.6 26.1 -5.5Q24.4 -2.3 21.4 -0.8Q18.4 0.7 14.6 0.7ZM14.8 -4.4Q16.8 -4.4 18.2 -5.4Q19.6 -6.4 20.4 -8.4Q21.2 -10.4 21.2 -13.2Q21.2 -16.1 20.3 -18.2Q19.5 -20.3 18.1 -21.4Q16.6 -22.6 14.5 -22.6Q12.5 -22.6 11.1 -21.5Q9.6 -20.4 8.9 -18.4Q8.1 -16.4 8.1 -13.6Q8.1 -9.3 9.9 -6.8Q11.6 -4.4 14.8 -4.4Z", 200.0, 29.2], ["M2.1 0V-13.8L2.1 -27.1H8L7.6 -15.5H8Q8.4 -19.9 9.3 -22.6Q10.2 -25.3 11.7 -26.5Q13.2 -27.8 15.2 -27.8Q16 -27.8 16.9 -27.5Q17.9 -27.3 18.7 -26.8L18.4 -19.7Q17.4 -20.2 16.4 -20.4Q15.5 -20.7 14.6 -20.7Q12.8 -20.7 11.4 -19.4Q10.1 -18.2 9.4 -15.8Q8.7 -13.4 8.7 -9.9V0Z", 229.2, 19.4]];
// "creado por", sin decir que cosa, para firmar igual juegos, apps o videos. El sonido usa estos mismos tiempos
const A={y:56,oreja:4.8,sube:4.93,paso:.045,fin:6.5};
const letra=(n,y,sx,sy,color,extra='')=>{const [d,x,w]=FIRMA[n];return `<g transform="translate(${2+x+w/2} ${y}) scale(${sx} ${sy})">${extra}<path d="${d}" transform="translate(${-w/2} 0)" fill="${color}"/></g>`};
const parado=(t,oi,od,ojos,linea)=>{const a=(oi+od)/30;return letras(9,TL)+cara(859.5,214.5,1.29,1+.03*a,1-.045*a,cuerpo(0,0,oi,od),ojos,linea)};
const mirando=(t,fin)=>t<4.72?['',FELIZ]:t<fin?[abre(-7*io(seg(t,4.72,4.8)),1),'']:t<fin+.45?['',FELIZ]:['',CALMA];
// aprieta las dos orejas y, al soltarlas, la frase salta desde detras del logo, letra por letra
function presenta(t){
  if(t<4.55) return largo(t);
  const o=15*(t<A.sube?io(seg(t,A.oreja,A.sube)):1-back(seg(t,A.sube,A.sube+.22)));
  const f=FIRMA.map((_,n)=>{const i=A.sube+n*A.paso,p=seg(t,i,i+.34);if(!p)return '';const v=back(p),e=sn(seg(t,i+.2,i+.36));return letra(n,A.y+62*(1-v),1+.1*e,1-.12*e+.25*sn(p)*(p<.6),'#3DDC97')}).join('');
  return `<clipPath id="ranura"><path d="M-60 -400H960V${A.y+17}H-60Z"/></clipPath><g id="firma" clip-path="url(#ranura)">${f}</g>`+parado(t,Math.max(-4,o),Math.max(-4,o),...mirando(t,5.65));
}
const pon=(e,css,padre)=>{e.style.cssText=css;padre.append(e);return e}, div=()=>document.createElement('div');
const capa=div();capa.id='capiboro';pon(capa,'position:fixed;inset:0;z-index:50;overflow:hidden;cursor:pointer',document.body);
// dos parpados del color de Capiboro, cerrados desde el principio: al terminar se abren y ahi esta el juego
const parpados=[0,1].map(k=>pon(div(),`position:absolute;left:-15%;right:-15%;height:62%;background:#10151C;${k?'bottom:-1%;border-radius:50% 50% 0 0/18% 18% 0 0':'top:-1%;border-radius:0 0 50% 50%/0 0 18% 18%'}`,capa));
const fondo=pon(div(),'position:absolute;inset:0;background:#10151C',capa);
const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','-45 -187 1000 675');svg.setAttribute('role','button');svg.setAttribute('aria-label','Encender');
pon(svg,'position:absolute;inset:0;margin:auto;width:min(92vw,118vh);height:auto;overflow:visible',capa);
svg.innerHTML=cara(455,260,2.2,1,1,cuerpo(),'<path d="M42.3 31A12 12 0 1 0 57.7 31M50 25.5V37" fill="none" stroke="#3DDC97" stroke-width="5.5" stroke-linecap="round"/>','');
svg.querySelector('path[stroke-width="5.5"]').animate([{opacity:1},{opacity:.35},{opacity:1}],{duration:1800,iterations:Infinity,easing:'ease-in-out'});
// la musica se baja entera antes, para que parta junto con el dibujo. Ya viene cortada desde PARTE
const musica=new Audio(), v=lee('tarrito_volumen')?.sonido;if(v>=1&&v<=5) musica.volume=(v/5)**1.6;
const lista=fetch('capiboro.mp3').then(r=>r.ok?r.blob():Promise.reject()).then(b=>{musica.src=URL.createObjectURL(b)}).catch(()=>{musica.src='capiboro.mp3'});
let estado='espera';const EV=['pointerdown','pointerup','touchstart','touchend','keydown','keyup'];
async function abre_(rapido){
  if(estado==='fin') return;estado='fin';if(rapido) musica.pause();
  await svg.animate([{opacity:1},{opacity:0}],{duration:rapido?80:180,fill:'forwards'}).finished;fondo.remove();
  try{abreAudio()}catch{}      // ya hubo un toque: la musica del menu parte al abrirse
  await Promise.all(parpados.map((d,k)=>d.animate([{transform:'none'},{transform:`translateY(${k?105:-105}%)`}],{duration:rapido?260:480,easing:'cubic-bezier(.4,0,.3,1)',fill:'forwards'}).finished));
  for(const e of EV) removeEventListener(e,recibe,true);capa.remove();
}
function enciende(){
  estado='anda';try{sessionStorage.setItem('capiboro','1')}catch{}
  svg.innerHTML=presenta(PARTE);let ini;
  const paso=ms=>{if(estado==='fin')return;ini??=ms;const t=Math.min(A.fin,PARTE+(ms-ini)/1000);svg.innerHTML=presenta(t);t<A.fin?requestAnimationFrame(paso):abre_()};
  const parte=()=>requestAnimationFrame(paso);
  if(lee('tarrito_sonido')===false) return parte();
  Promise.race([musica.play().catch(()=>{}),new Promise(ok=>setTimeout(ok,500))]).then(parte);
}
function recibe(e){
  if(e.type==='keydown'&&(e.ctrlKey||e.metaKey||e.altKey||/^F\d+$/.test(e.key))) return;      // recargar y otros atajos siguen andando
  e.stopImmediatePropagation();if(e.type==='keydown'){if(e.repeat)return;if([' ','Enter'].includes(e.key))e.preventDefault()}else if(e.type!=='pointerup') return;
  estado==='espera'?enciende():abre_(true);
}
for(const e of EV) addEventListener(e,recibe,true);
window.capiboro={musica,lista};
})();
