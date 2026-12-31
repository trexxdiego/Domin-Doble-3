// Doble Tres Beta 14 — IA, perfiles, sonido, estadísticas e historial.
// Se carga después de index.html y online.js.
(() => {
'use strict';
const leer=()=>{try{return JSON.parse(localStorage.getItem('dt14'))||{}}catch(e){return {}}};
const datos={stats:{},historial:[],perfiles:[],sonido:true,...leer()};
const guardar=()=>{try{localStorage.setItem('dt14',JSON.stringify(datos))}catch(e){}};
const limpio=t=>String(t??'').replace(/[<>&"']/g,'').slice(0,40);
const estilo=document.createElement('style');
estilo.textContent=`
body{max-width:760px;margin:0 auto;min-height:100vh}
#inicio,#tabla .pt{animation:dt14entra .3s ease-out}
#inicio{background:#ffffff14;border:1px solid #ffffff38;border-radius:26px;padding:12px;backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px)}
#mesa{background-image:radial-gradient(ellipse at center,#ffffff26,transparent 60%,#0007)!important;border:10px solid #6b3f1d;box-shadow:inset 0 0 0 2px #d9a066,inset 0 0 40px #000a,0 14px 28px #0009}
#lienzo .ficha{box-shadow:inset 0 0 0 1px #fff,0 2px 0 #d8d2c0,0 4px 0 #b7b09d,0 10px 12px #0009}
#mano .ficha{transition:transform .15s}
#mano .ficha:not(:disabled):active{transform:translateY(-8px) scale(1.08)}
.jug.turno .foto{animation:dt14pulso 1.1s ease-in-out infinite}
.fila-jug{flex-wrap:wrap}.fila-jug select{font-size:12px;padding:7px;max-width:115px}
.resultado{width:100%;border-collapse:collapse;font-size:13px}.resultado td,.resultado th{padding:6px;border-bottom:1px solid #fff3}
.panel{max-width:460px;max-height:86vh;overflow:auto;animation:dt14entra .25s ease-out}
#inicio .fila-jug{margin:9px 0}
@keyframes dt14entra{from{opacity:0;transform:translateY(9px)}}
@keyframes dt14pulso{50%{transform:scale(1.1)}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}`;
document.head.append(estilo);
const marca=document.querySelector('#juego .marca small');if(marca)marca.textContent='Beta 15';

function ventana(html){const vieja=$('ventana');if(vieja)vieja.remove();const v=document.createElement('div');v.className='modal';v.id='ventana';v.innerHTML=`<div class="panel">${html}<button type="button">Continuar</button></div>`;v.querySelector('button').onclick=()=>v.remove();document.body.append(v)}

// Sonido configurable
const sonidoBase=sonido;sonido=espera=>{if(datos.sonido)sonidoBase(espera)};
const ajuste=document.createElement('label');ajuste.style.cssText='display:block;margin:10px auto';ajuste.innerHTML='Sonido <input type="checkbox">';
const check=ajuste.querySelector('input');check.checked=!!datos.sonido;check.onchange=()=>{datos.sonido=check.checked;guardar()};
$('cerrar').before(ajuste);

// Perfiles y selección de rivales IA
function preparar(){
 document.querySelectorAll('#nombres .fila-jug').forEach((f,i)=>{
  const foto=f.querySelector('[type=file]'),nombre=f.querySelector('[type=text]'),color=f.querySelector('[type=color]'),circulo=f.querySelector('.foto');
  const p=datos.perfiles[i]||{};if(p.nombre)nombre.value=p.nombre;if(p.color){color.value=p.color;circulo.style.borderColor=p.color}if(p.avatar)circulo.style.backgroundImage=`url(${p.avatar})`;
  let sel=f.querySelector('select[data-ia]');if(!sel){sel=document.createElement('select');sel.dataset.ia='1';sel.setAttribute('aria-label','Tipo de jugador');sel.innerHTML='<option value="0">Persona</option><option value="1">IA fácil</option><option value="2">IA media</option><option value="3">IA difícil</option>';f.append(sel)}
  sel.value=String(p.ia||0);
  const old=foto.onchange;foto.onchange=e=>{if(old)old(e);const file=e.target.files?.[0];if(!file)return;const url=URL.createObjectURL(file),img=new Image();img.onload=()=>{const c=document.createElement('canvas'),side=Math.min(img.width,img.height);c.width=c.height=96;c.getContext('2d').drawImage(img,(img.width-side)/2,(img.height-side)/2,side,side,0,0,96,96);datos.perfiles[i]={...datos.perfiles[i],avatar:c.toDataURL('image/jpeg',.78)};guardar();URL.revokeObjectURL(url)};img.src=url;circulo.style.backgroundImage=`url(${url})`;circulo.querySelector('svg')?.remove()};
  nombre.onchange=()=>{datos.perfiles[i]={...datos.perfiles[i],nombre:nombre.value};guardar()};
  color.oninput=()=>{circulo.style.borderColor=color.value;datos.perfiles[i]={...datos.perfiles[i],color:color.value};guardar()};
 });
}
const formularioBase=formulario;
formulario=()=>{formularioBase();preparar()};
// Reaplica los selectores después de cada cambio de cantidad.
$('cuantos').addEventListener('change',()=>setTimeout(preparar,0));
preparar();

const empezarBase=$('empezar').onclick;
$('empezar').onclick=()=>{
 const filas=[...document.querySelectorAll('#nombres .fila-jug')];
 empezarBase();
 filas.forEach((f,i)=>{const p=jugadores[i];if(!p)return;const sel=f.querySelector('select[data-ia]');p.ia=+(sel?.value||0);const nombre=f.querySelector('[type=text]').value;p.nombre=nombre||p.nombre;datos.perfiles[i]={...datos.perfiles[i],nombre:p.nombre,color:p.color,ia:p.ia};if(!p.foto)p.foto=datos.perfiles[i].avatar||''});
 guardar();mostrado=false;turnoNuevo();
};

// IA con tres niveles. El nivel difícil pondera salidas, dobles y control de puntas.
let reloj=null;
function turnoNuevo(){
 clearTimeout(reloj);if(window.DT14_ONLINE===true)return;
 const p=jugadores[turno];if(fin||!p||p.ia===undefined)return;
 const personas=jugadores.filter(j=>!j.ia).length;
 if(p.ia){$('mano').innerHTML='';$('ver').classList.add('oculto');$('pasar').classList.add('oculto');$('aviso').textContent=p.nombre+' está pensando…';reloj=setTimeout(jugarIA,p.ia===1?850:1100)}
 else if(personas===1){$('mano').innerHTML='';$('ver').classList.add('oculto');verBase()}
}
function jugarIA(){
 if($('juego').classList.contains('oculto')||fin||!jugadores[turno]?.ia)return;
 if($('reparto')||$('ventana')||!$('confirmar').classList.contains('oculto')){reloj=setTimeout(jugarIA,450);return}
 const p=jugadores[turno],opciones=[];
 p.mano.forEach((f,i)=>lados(f).forEach(k=>opciones.push({f,i,k})));
 if(!opciones.length){$('pasar').onclick();return}
 const nota=o=>{
  const [a,b]=o.f,doble=a===b,suma=a+b+(doble?6:0);
  if(p.ia===1)return Math.random();
  if(p.ia===2)return suma+(doble?2:0)+Math.random()*.4;
  const punta=o.k<0?3:(a===puntas[o.k]?b:a);
  const restantes=p.mano.filter((g,x)=>x!==o.i);
  const control=restantes.filter(g=>g.includes(punta)).length;
  const dobles=restantes.filter(g=>g[0]===g[1]).length;
  const rivalPresion=jugadores.filter((j,x)=>x!==turno).reduce((n,j)=>n+(j.mano?.length||0),0);
  return suma+control*4+(dobles?1:0)+(doble?3:0)-rivalPresion*.03+Math.random()*.2;
 };
 const mejor=opciones.map(o=>({...o,n:nota(o)})).sort((a,b)=>b.n-a.n)[0];
 jugar(mejor.i,mejor.k);
}
const verBase=$('ver').onclick;
$('ver').onclick=()=>{if(window.DT14_ONLINE===true)return;verBase()};
const taparBase=tapar;
tapar=()=>{taparBase();if(!(window.DT14_ONLINE===true))setTimeout(turnoNuevo,0)};

// Resultados, historial y estadísticas (solo partidas locales).
let mostrado=false;
const pintarBase=pintar;
pintar=()=>{
 pintarBase();if(window.DT14_ONLINE===true)return;
 if(!fin){mostrado=false;return}if(mostrado)return;mostrado=true;
 const fuera=jugadores.filter(p=>p.puntos>=META),perdedor=fuera[0];
 const filas=jugadores.map(p=>`<tr><td>${limpio(p.nombre)}</td><td>${p.mano.reduce((s,f)=>s+f[0]+f[1],0)}</td><td>+${p.rondas[p.rondas.length-1]||0}</td><td><b>${p.puntos}</b></td></tr>`).join('');
 if(perdedor)anotar(perdedor);
 setTimeout(()=>{if($('juego').classList.contains('oculto'))return;ventana(`<h3>${perdedor?fuera.map(p=>limpio(p.nombre)).join(' y ')+' pierde la partida':'Fin de la ronda'}</h3><table class="resultado"><tr><th>Jugador</th><th>En mano</th><th>Suma</th><th>Total</th></tr>${filas}</table>`)},window.DT_ESPERA_RESULTADO||650);
};
function anotar(perdedor){
 const marcador=jugadores.map(p=>`${limpio(p.nombre)} ${p.puntos}`).join(', ');
 if(datos.historial[0]?.marcador===marcador)return;
 jugadores.filter(p=>!p.ia).forEach(p=>{const key=limpio(p.nombre),e=datos.stats[key]||{partidas:0,ganadas:0,perdidas:0};e.partidas++;p.puntos>=META?e.perdidas++:e.ganadas++;datos.stats[key]=e});
 datos.historial.unshift({fecha:new Date().toLocaleDateString('es'),perdio:jugadores.filter(p=>p.puntos>=META).map(p=>limpio(p.nombre)).join(' y '),marcador});datos.historial.length=Math.min(20,datos.historial.length);guardar();
}
const estad=document.createElement('button');estad.textContent='📊 Estadísticas';estad.onclick=()=>ventana(`<h3>Estadísticas</h3><table class="resultado"><tr><th>Nombre</th><th>Partidas</th><th>Victorias</th><th>Derrotas</th></tr>${Object.entries(datos.stats).map(([n,e])=>`<tr><td>${limpio(n)}</td><td>${e.partidas}</td><td>${e.ganadas}</td><td>${e.perdidas}</td></tr>`).join('')}</table><h3>Historial</h3>${datos.historial.map(h=>`<p>${h.fecha}: perdió ${limpio(h.perdio)}<br><small>${limpio(h.marcador)}</small></p>`).join('')||'<p>Termina una partida para verla aquí.</p>'}`);
$('empezar').parentElement.append(estad);

// Si se continúa una ronda local, reactivar la IA tras el reparto.
const repartirBase=repartir;
repartir=()=>{repartirBase();if(!(window.DT14_ONLINE===true))setTimeout(turnoNuevo,0)};
const seguirBase=$('seguir').onclick;
$('seguir').addEventListener('click',()=>{if(!(window.DT14_ONLINE===true))setTimeout(()=>{mostrado=false;turnoNuevo()},0)});
})();
