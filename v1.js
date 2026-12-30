// Doble Tres 1.0 — opciones de partida, reloj de 10 s, IA online y nueva mezcla.
(() => {
'use strict';
const leer = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const poner = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
const online = () => window.DT14_ONLINE === true;

// Sala online: IA, puntos y reloj (decide quien creó la sala)
$('comenzar').insertAdjacentHTML('beforebegin', `<div id="opcSala" style="display:flex;flex-direction:column;gap:8px">
<label>Jugadores IA <select id="iaSala"><option value="0">Ninguno</option><option value="1">1</option><option value="2">2</option></select></label>
<label>Se pierde al llegar a <b id="verMeta">100</b><input type="range" id="metaSala" min="20" max="150" step="5" value="100" style="width:100%"></label>
<label><input type="checkbox" id="relojSala"> 10 segundos por turno</label></div>`);
$('metaSala').oninput = () => $('verMeta').textContent = $('metaSala').value;
// Partida local: el reloj se activa en Ajustes
$('cerrar').insertAdjacentHTML('beforebegin', '<label><input type="checkbox" id="relojLocal"> 10 segundos por turno</label>');
$('relojLocal').checked = leer('dt-reloj') === 'si';
$('relojLocal').onchange = () => poner('dt-reloj', $('relojLocal').checked ? 'si' : 'no');

const repartirV = repartir;
repartir = () => { if (!online()) { META = 100; RELOJ = false; } repartirV(); };

// Reloj: si se acaba el tiempo, se juega una ficha válida (o se pasa)
const marca = document.createElement('div');
marca.style.cssText = 'text-align:center;font-weight:800;color:#ffd43b';
$('aviso').after(marca);
let clave = '', limite = 0;
setInterval(() => {
  const p = jugadores[turno], usa = online() ? RELOJ : $('relojLocal').checked;
  const libre = usa && p && !p.ia && !fin && !$('juego').classList.contains('oculto') && !$('reparto') && !$('ventana') &&
    !document.querySelector('.modal:not(.oculto)') && (online() ? window.DT_MI_TURNO?.() : $('mano').children.length);
  if (!libre) { clave = ''; marca.textContent = ''; return; }
  const k = [turno, mesa.length, p.mano.length, ronda_()].join();
  if (k !== clave) { clave = k; limite = Date.now() + 10000; }
  const s = Math.ceil((limite - Date.now()) / 1000);
  marca.textContent = '⏱ ' + Math.max(s, 0);
  if (s > 0) return;
  clave = '';
  jugarSolo_();
}, 400);
const ronda_ = () => jugadores.reduce((s, p) => s + p.rondas.length, 0);
function jugarSolo_() {
  const op = [];
  jugadores[turno].mano.forEach((f, i) => lados(f).forEach(k => op.push([i, k])));
  if (op.length) { const [i, k] = op[azar(op.length)]; jugar(i, k); } else $('pasar').onclick();
}
window.DT_AUTO = jugarSolo_;

// Mezcla nueva: dos anillos que giran, se cruzan y salen hacia cada jugador
const mezclaV = animarReparto;
animarReparto = () => {
  mezclaV();
  const capa = $('reparto');
  if (!capa) return;
  const fichas = [...capa.children], ms = +$('velocidad').value, giro = ms * 2.4, paso = ms / 9;
  const ancho = capa.clientWidth / 2 - 45, alto = capa.clientHeight / 2 - 45, R = Math.min(ancho, 110);
  fichas.forEach((t, i) => {
    t.getAnimations().forEach(a => a.cancel());
    t.style.boxShadow = `0 0 12px ${i % 2 ? '#4db2ff' : '#ff3b4e'}`;
    const lado = i % 2 ? 1 : -1, a = i / fichas.length * 360;
    const en = (g, r, gira = 0, e = 1) => `rotate(${g}deg) translateY(${-r}px) rotate(${gira}deg) scale(${e})`;
    const q = i % jugadores.length;
    const fin_ = `translate(${q === 1 || q === 2 ? ancho : -ancho}px,${q >= 2 ? alto : -alto}px) rotate(720deg) scale(.55)`;
    t.animate([{ transform: en(a, 0, 0, .2) }, { transform: en(a, R, 90) }, { transform: en(a + lado * 270, R * .35, 360, 1.2) },
      { transform: en(a + lado * 540, R * 1.15, 540) }, { transform: en(a + lado * 720, 8, 720) }], { duration: giro, easing: 'ease-in-out', fill: 'forwards' });
    t.animate([{ transform: en(a, 8), opacity: 1 }, { transform: fin_, opacity: 1, offset: .85 }, { transform: fin_, opacity: 0 }],
      { duration: ms, delay: giro + i * paso, easing: 'cubic-bezier(.3,.8,.3,1)', fill: 'forwards' });
  });
};

// Agitar a quien se tarda (una vez cada 5 segundos)
const agitar = document.createElement('button');
agitar.type = 'button'; agitar.textContent = 'Agitar'; agitar.className = 'oculto';
agitar.style.cssText = 'display:block;margin:4px auto;padding:6px 16px';
$('aviso').after(agitar);
let espera = 0, dejar = null;
setInterval(() => {
  const p = jugadores[turno];
  agitar.classList.toggle('oculto', !(online() && window.DT_SALA && !fin && p && !p.ia && !window.DT_MI_TURNO()));
  agitar.disabled = Date.now() < espera;
}, 500);
agitar.onclick = () => {
  const S = window.DT_SALA;
  if (!S || Date.now() < espera) return;
  espera = Date.now() + 5000; agitar.disabled = true;
  S.F.set(S.F.ref(S.db, `salas/${S.codigo}/sacudir`), { para: window.DT_ID_TURNO(), n: S.nombre(), c: S.color(), t: Date.now() })
    .catch(() => cartel('No se pudo agitar.'));
};
document.addEventListener('dt-sala', () => {
  const S = window.DT_SALA;
  let primero = true;
  dejar?.();
  dejar = S.F.onValue(S.F.ref(S.db, `salas/${S.codigo}/sacudir`), snap => {
    const m = snap.val(), viejo = primero;
    primero = false;
    if (viejo || !m) return;
    document.dispatchEvent(new CustomEvent('dt-mensaje', { detail: { n: m.n, c: m.c, t: '👋 ¡Te toca!' } }));
    if (m.para !== S.miId) return;
    navigator.vibrate?.([200, 80, 200]);
    sonido(0);
    $('juego').animate([0, -14, 14, -12, 12, -8, 8, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 700 });
  });
});
document.addEventListener('dt-fuera', () => { dejar?.(); dejar = null; });

// Los mensajes salen encima de la foto de quien los envía
document.addEventListener('dt-mensaje', () => jugadores.forEach((p, i) => {
  const g = $('globo' + i), foto = document.querySelectorAll('#marcador .jug .foto')[i];
  if (!g || !foto) return;
  const f = foto.getBoundingClientRect(), t = $('tablero').getBoundingClientRect(), derecha = i === 1 || i === 2;
  g.style.cssText = `top:${f.top - t.top + 8}px;${derecha ? 'right:' + (t.right - f.right) : 'left:' + (f.left - t.left)}px`;
}));
})();
