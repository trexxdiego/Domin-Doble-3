// Doble Tres 1.8: pantalla encendida, vibración, sonidos, ranking, reacciones, práctica y ajustes
(() => {
const q = id => document.getElementById(id);
const leer = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
const poner = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

// Pantalla encendida durante la partida
let candado;
async function despierto() {
  if (document.hidden || q('juego').classList.contains('oculto') || (candado && !candado.released)) return;
  try { candado = await navigator.wakeLock?.request('screen'); } catch (e) {}
}
document.addEventListener('pointerdown', despierto);
document.addEventListener('visibilitychange', despierto);

// Vibración cuando aparece tu mano (Android; iPhone no lo permite)
let habia = false;
new MutationObserver(() => {
  const hay = q('mano').children.length > 0;
  if (hay && !habia) navigator.vibrate?.(60);
  habia = hay;
}).observe(q('mano'), { childList: true });

// Sonidos y melodías creados aquí mismo
const originales = {};
function crear(segundos, muestra) {
  const b = ctx.createBuffer(1, Math.floor(ctx.sampleRate * segundos), ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = muestra(i / ctx.sampleRate);
  return b;
}
const melodia = (notas, paso, vol) => crear(notas.length * paso, t => {
  const i = Math.floor(t / paso), x = t - i * paso, f = notas[i % notas.length];
  return (Math.sin(6.283 * f * x) + .3 * Math.sin(12.566 * f * x)) * Math.min(1, x * 60) * Math.exp(-3 * x / paso) * vol;
});
const MUSICA = {
  calma: () => melodia([262, 330, 392, 494, 440, 392, 330, 294, 220, 262, 330, 392, 349, 330, 294, 247], .45, .5),
  fiesta: () => melodia([392, 392, 523, 440, 392, 330, 392, 440, 349, 349, 440, 392, 349, 294, 330, 349], .22, .45),
  noche: () => melodia([220, 262, 330, 262, 196, 247, 294, 247, 175, 220, 262, 220, 165, 208, 247, 330], .38, .55)
};
const GOLPE = {
  madera: () => crear(.12, t => (Math.sin(1100 * t) * .7 + (Math.random() - .5)) * Math.exp(-t * 55)),
  cristal: () => crear(.35, t => (Math.sin(11000 * t) + Math.sin(16600 * t)) * .35 * Math.exp(-t * 14)),
  arcade: () => crear(.14, t => Math.sign(Math.sin(6.283 * (300 + 2500 * t) * t)) * .3 * Math.exp(-t * 18))
};
function aplicar(pista, tipos, clave) {
  if (!ctx) return;
  const e = leer(clave, 'original');
  if (e !== 'original' && tipos[e]) {
    if (pistas[pista] && !originales[pista]) originales[pista] = pistas[pista];
    pistas[pista] = tipos[e]();
  } else if (originales[pista]) pistas[pista] = originales[pista];
  if (pista === 'fondo') { if (fondo) { fondo.stop(); fondo = null; } musica(); }
}
const sonidos = () => { aplicar('ficha', GOLPE, 'dt-golpe'); aplicar('fondo', MUSICA, 'dt-melodia'); };
setTimeout(sonidos, 2500); // después de cargar los mp3

// Ajustes
const panel = q('ajustes').querySelector('.panel');
function selector(texto, clave, opciones) {
  const l = document.createElement('label'), s = document.createElement('select');
  l.textContent = texto + ' ';
  for (const [v, t] of opciones) s.add(new Option(t, v));
  s.value = leer(clave, 'original');
  s.onchange = () => { poner(clave, s.value); sonidos(); };
  l.append(s);
  return l;
}
const titulo = t => { const h = document.createElement('h4'); h.textContent = t; return h; };
const acciones = q('accionesPartida');
acciones.before(titulo('🎵 Sonido'),
  selector('Melodía', 'dt-melodia', [['original', 'Original'], ['calma', 'Calma'], ['fiesta', 'Fiesta'], ['noche', 'Noche']]),
  selector('Golpe de ficha', 'dt-golpe', [['original', 'Original'], ['madera', 'Madera'], ['cristal', 'Cristal'], ['arcade', 'Arcade']]));
q('madera').closest('label').before(titulo('🎨 Mesa y fichas'));
acciones.before(titulo('🎮 Partida'));
document.head.insertAdjacentHTML('beforeend', `<style>
#ajustes .panel{max-height:85vh;overflow:auto;text-align:left}#ajustes h3{text-align:center}
#ajustes h4{margin:16px 0 6px;padding-bottom:4px;border-bottom:1px solid #ffffff22}
#ajustes label{display:flex;justify-content:space-between;align-items:center;gap:12px;margin:8px 0}
#ajustes select{min-width:140px}#ajustes .barra{flex-wrap:wrap;justify-content:center}#ajustes #cerrar{width:100%;margin-top:10px}
.extra-m{position:fixed;inset:0;z-index:99;background:#000c;display:flex;align-items:center;justify-content:center;padding:16px}
.extra-m>div{background:#121724;color:#fff;border-radius:18px;padding:18px;max-width:340px;width:100%;text-align:center}
.extra-m button{margin:4px}</style>`);

// Ventanas, ranking y práctica
function ventana(titular) {
  const m = document.createElement('div'), c = document.createElement('div');
  m.className = 'extra-m'; m.append(c); c.append(titulo(titular)); document.body.append(m);
  const b = document.createElement('button'); b.textContent = 'Cerrar'; b.onclick = () => m.remove(); c.append(b);
  return t => { b.before(t); return t; };
}
const parrafo = t => { const p = document.createElement('p'); p.textContent = t; return p; };
const boton = (t, f) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = f; return b; };
function ranking() {
  const add = ventana('🏆 Ranking en este teléfono');
  const lista = Object.entries(leer('dt-rank', {})).sort((a, b) => b[1].g - a[1].g);
  if (!lista.length) add(parrafo('Termina una partida para empezar.'));
  lista.forEach(([n, r], i) => add(parrafo(`${i + 1}. ${n}: ${r.g} ganadas · racha ${r.r} · mejor ${r.m}`)));
}
let contada = false;
new MutationObserver(() => {
  const termino = !q('seguir').classList.contains('oculto') && jugadores.some(p => p.puntos >= META);
  if (termino && !contada) {
    const t = leer('dt-rank', {});
    for (const p of jugadores) {
      const r = Object.hasOwn(t, p.nombre) ? t[p.nombre] : { g: 0, r: 0, m: 0 };
      if (p.puntos < META) { r.g++; r.r++; r.m = Math.max(r.m, r.r); } else r.r = 0;
      t[p.nombre] = r;
    }
    poner('dt-rank', t);
    q('seguir').textContent = 'Revancha';
  }
  contada = termino;
}).observe(q('seguir'), { attributes: true, childList: true });

const PASOS = [
  ['¿Con qué ficha se sale?', [[6, 6], [3, 3], [0, 0]], 1],
  ['Un camino termina en 3. ¿Cuál puedes poner?', [[5, 6], [1, 4], [3, 5]], 2],
  ['¿Cuántos caminos nacen del doble 3? Toca la ficha que suma esa cantidad.', [[2, 2], [1, 1], [6, 2]], 0]
];
function practica(n = 0) {
  const add = ventana(`🎓 Práctica ${n + 1} de ${PASOS.length}`), m = document.querySelector('.extra-m:last-child');
  const [texto, fichas, buena] = PASOS[n], aviso = parrafo('');
  add(parrafo(texto));
  const fila = add(document.createElement('div'));
  fichas.forEach((f, i) => fila.append(boton('', () => {
    if (i !== buena) return void (aviso.textContent = 'Casi, prueba otra.');
    m.remove();
    if (n + 1 < PASOS.length) practica(n + 1); else ventana('🎉 ¡Ya sabes lo básico!');
  })));
  [...fila.children].forEach((b, i) => b.append(dibujar(fichas[i])));
  add(aviso);
}
const barra = document.createElement('div');
barra.className = 'barra';
barra.append(boton('🏆 Ranking', ranking), boton('🎓 Práctica', () => practica()));
// Reacciones rápidas: se envían por el chat de la sala
const caritas = document.createElement('div');
caritas.className = 'barra';
for (const r of ['👏', '😂', '😮', '🔥', '😤']) caritas.append(boton(r, () => {
  q('texto').value = r; q('formChat').requestSubmit(); q('ajustes').classList.add('oculto');
}));
acciones.before(barra, titulo('😄 Reacciones (en línea)'), caritas);
})();
