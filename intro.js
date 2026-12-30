// Doble Tres — presentación al abrir: fichas de dominó cargando.
(() => {
'use strict';
try { if (sessionStorage.getItem('dt-sin-intro')) return sessionStorage.removeItem('dt-sin-intro'); } catch (e) {}
const DURA = 3200; // milisegundos
const FICHAS = [[0, 1], [1, 2], [2, 3], [3, 3], [3, 4], [4, 5], [5, 6]];
const PUNTOS = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
const media = n => '<span>' + [...Array(9)].map((_, i) => `<i class="${PUNTOS[n].includes(i) ? 'p' : ''}"></i>`).join('') + '</span>';

const estilo = document.createElement('style');
estilo.textContent = `
#intro{position:fixed;inset:0;z-index:100;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:28px;background:radial-gradient(90% 50% at 0 0,#8a0f1e88,transparent 70%),radial-gradient(90% 50% at 100% 100%,#0b4a9a88,transparent 70%),#05060a;transition:opacity .4s}
#intro.fuera{opacity:0;pointer-events:none}
#intro h2{margin:0;font:italic 900 42px/1 system-ui,sans-serif;color:#e6e9f2;text-shadow:0 6px 14px #000}
#intro h2 b{color:#ff2f43}
#intro .fila{display:flex;gap:7px;perspective:500px}
#intro .f{display:flex;flex-direction:column;padding:3px;border-radius:7px;background:linear-gradient(145deg,#fff,#dfe4ee);box-shadow:0 4px 0 #aab0bd,0 10px 16px #000a;animation:introCae .55s cubic-bezier(.3,1.5,.5,1) both,introSalta 1s ease-in-out infinite}
#intro .f span{display:grid;grid-template-columns:repeat(3,9px);grid-template-rows:repeat(3,9px)}
#intro .f span+span{border-top:2px solid #333}
#intro .f i{width:7px;height:7px;margin:1px;border-radius:50%}
#intro .f i.p{background:#15171f}
#intro .barraCarga{width:240px;height:10px;border-radius:99px;background:#ffffff22;overflow:hidden}
#intro .barraCarga i{display:block;height:100%;background:linear-gradient(90deg,#4db2ff,#ffd43b,#ff3b4e);animation:introLlena ${DURA}ms linear both}
#intro small{color:#aab0c0;letter-spacing:2px}
@keyframes introCae{from{opacity:0;transform:translateY(-80px) rotateX(90deg)}}
@keyframes introSalta{0%,60%,100%{translate:0 0}30%{translate:0 -14px}}
@keyframes introLlena{from{width:0}to{width:100%}}
@media(max-width:340px){#intro .fila{zoom:.82}}`;
document.head.append(estilo);

const capa = document.createElement('div');
capa.id = 'intro';
capa.setAttribute('role', 'status');
capa.innerHTML = `<h2>DOBLE <b>TRES</b></h2><div class="fila">${FICHAS.map(([a, b], i) =>
  `<div class="f" style="animation-delay:${i * .14}s,${.9 + i * .1}s">${media(a)}${media(b)}</div>`).join('')}</div>
<div class="barraCarga"><i></i></div><small>Cargando fichas…</small>`;
document.body.prepend(capa);

let cerrada = false;
const cerrar = () => {
  if (cerrada) return;
  cerrada = true;
  capa.classList.add('fuera');
  setTimeout(() => capa.remove(), 450);
};
setTimeout(cerrar, DURA);
capa.addEventListener('click', cerrar); // tocar para saltarla
})();
