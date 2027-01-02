// Doble Tres 1.8: pantalla encendida, revancha, tutorial, ranking, reacciones y vibración.
(() => {
const enJuego = () => !$('juego').classList.contains('oculto');
const nuevo = (html, clase = 'modal') => {
  const d = document.createElement('div');
  d.className = clase; d.innerHTML = html; document.body.append(d); return d;
};

// ---------- Pantalla encendida y vibración de turno ----------
let bloqueo = null, pidiendo = false, eraMiTurno = false;
setInterval(async () => {
  const mio = enJuego() && window.DT14_ONLINE === true && !fin && !!window.DT_MI_TURNO?.();
  if (mio && !eraMiTurno) navigator.vibrate?.([120, 60, 120]);
  eraMiTurno = mio;
  if (!enJuego()) { bloqueo?.release(); bloqueo = null; return; }
  if (pidiendo || (bloqueo && !bloqueo.released) || document.hidden || !navigator.wakeLock) return;
  pidiendo = true;
  try { bloqueo = await navigator.wakeLock.request('screen'); } catch (e) {}
  pidiendo = false;
}, 800);

// ---------- Revancha ----------
new MutationObserver(() => {
  const v = $('ventana');
  if (!v || v.querySelector('.revancha') || !fin || !jugadores.some(p => p.puntos >= META) || $('seguir').classList.contains('oculto')) return;
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'revancha'; b.textContent = '⚡ Revancha';
  b.onclick = () => { v.remove(); $('seguir').click(); };
  v.querySelector('.panel').append(b);
}).observe(document.body, { childList: true });

// ---------- Ranking entre amigos ----------
const leerR = () => { try { return JSON.parse(localStorage.getItem('dt-ranking')) || { t: {}, ultima: '' }; } catch (e) { return { t: {}, ultima: '' }; } };
const pintarAntes = pintar;
pintar = () => {
  pintarAntes();
  if (!fin || !jugadores.some(p => p.puntos >= META)) return;
  const d = leerR(), firma = jugadores.map(p => p.nombre + p.puntos + ':' + p.rondas.join('.')).join('|');
  if (d.ultima === firma) return;
  d.ultima = firma;
  jugadores.filter(p => !p.ia).forEach(p => {
    const r = d.t[p.nombre] || { g: 0, r: 0, m: 0 };
    if (p.puntos >= META) r.r = 0;
    else { r.g++; r.r++; r.m = Math.max(r.m, r.r); }
    d.t[p.nombre] = r;
  });
  try { localStorage.setItem('dt-ranking', JSON.stringify(d)); } catch (e) {}
};
const ranking = nuevo('<div class="panel"><h3>🏆 Ranking</h3><div></div><button type="button">Cerrar</button></div>', 'modal oculto');
ranking.querySelector('button').onclick = () => ranking.classList.add('oculto');
const verRanking = () => {
  const filas = Object.entries(leerR().t).sort((a, b) => b[1].g - a[1].g || b[1].m - a[1].m);
  const caja = ranking.querySelector('h3 + div');
  caja.innerHTML = filas.length ? '<table class="resultado"><tr><th>Nombre</th><th>Victorias</th><th>Racha</th><th>Mejor</th></tr></table>' : '<p>Termina una partida para empezar el ranking.</p>';
  filas.forEach(([n, r]) => {
    const tr = caja.querySelector('table').insertRow();
    [n, r.g, r.r >= 2 ? '🔥 ' + r.r : r.r, r.m].forEach(x => tr.insertCell().textContent = x);
  });
  ranking.classList.remove('oculto');
};

// ---------- Tutorial jugable ----------
const PASOS = [
  ['Siempre se sale con el doble 3. Tócalo.', [[6, 4], [3, 3]], 1, [3, 3]],
  ['Ahora va una ficha que tenga un 3.', [[3, 5], [6, 2]], 0, [3, 5]],
  ['La punta es 5. El doble 5 es la llave: va primero.', [[5, 2], [5, 5]], 1, [5, 5]],
  ['Con la llave puesta, ya puedes seguir por el 5.', [[5, 2], [4, 1]], 0, [5, 2]],
  ['Del doble 3 salen cuatro caminos. Abre otro con un 3.', [[3, 1], [6, 6]], 0, [3, 1]]
];
const tutorial = nuevo('<div class="panel"><h3>Tutorial</h3><p></p><div class="mesaT"></div><hr><div class="manoT"></div><button type="button">Cerrar</button></div>', 'modal oculto');
tutorial.querySelector('button').onclick = () => tutorial.classList.add('oculto');
const [texto, mesaT, manoT] = ['p', '.mesaT', '.manoT'].map(s => tutorial.querySelector(s));
const paso = n => {
  if (!PASOS[n]) { texto.textContent = '¡Listo! Ya sabes jugar Doble Tres.'; manoT.replaceChildren(); return; }
  const [t, mano, buena, puesta] = PASOS[n];
  texto.textContent = t;
  manoT.replaceChildren(...mano.map((f, i) => {
    const b = dibujar(f);
    b.onclick = () => {
      if (i !== buena) { texto.textContent = 'Esa no va. ' + t; navigator.vibrate?.(80); return; }
      mesaT.append(dibujar(puesta)); paso(n + 1);
    };
    return b;
  }));
};

// ---------- Botones en el inicio ----------
[['🏆 Ranking entre amigos', verRanking], ['🎓 Tutorial jugable', () => { mesaT.replaceChildren(); paso(0); tutorial.classList.remove('oculto'); }]]
  .forEach(([t, hacer]) => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = t; b.onclick = hacer;
    document.querySelector('.opciones').append(b);
  });

// ---------- Reacciones rápidas (solo en línea) ----------
const barra = nuevo('', 'oculto');
barra.id = 'reacciones';
['👏', '😂', '😮', '😡', '🔥'].forEach(r => {
  const b = document.createElement('button');
  b.type = 'button'; b.textContent = r;
  let ultima = 0;
  b.onclick = () => {
    const S = window.DT_SALA;
    if (!S || Date.now() - ultima < 2000) return;
    ultima = Date.now();
    S.F.set(S.F.push(S.F.ref(S.db, 'salas/' + S.codigo + '/chat')), { de: S.miId, n: S.nombre(), c: S.color(), t: r, h: Date.now() }).catch(() => {});
  };
  barra.append(b);
});
setInterval(() => barra.classList.toggle('oculto', !enJuego() || !window.DT_SALA || !!document.querySelector('.modal:not(.oculto)')), 600);
document.addEventListener('dt-mensaje', e => {
  if (!['👏', '😂', '😮', '😡', '🔥'].includes(e.detail?.t) || !enJuego()) return;
  const m = e.detail;
  let i = jugadores.findIndex(p => p.nombre === m.n && p.color === m.c);
  if (i < 0) i = jugadores.findIndex(p => p.nombre === m.n);
  $('globo' + i)?.remove(); // sin el globo de mensaje, solo el emoji
  const foto = document.querySelectorAll('#marcador .jug .foto')[i];
  if (!foto) return;
  const r = foto.getBoundingClientRect(), d = nuevo('', 'globoR');
  d.textContent = m.t;
  d.style.left = (r.right - 22) + 'px';
  d.style.top = (r.top - 16) + 'px';
  d.animate([{ transform: 'scale(.3)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], 300);
  setTimeout(() => d.remove(), 2000);
});

const css = document.createElement('style');
css.textContent = `#reacciones{position:fixed;left:8px;bottom:calc(env(safe-area-inset-bottom,0px) + 10px);display:flex;gap:6px;z-index:5}
#reacciones.oculto{display:none}#reacciones button{width:42px;height:42px;padding:0;margin:0;font-size:20px;border-radius:50%}
.globoR{position:fixed;z-index:9;font-size:34px;line-height:1;background:none;border:0;box-shadow:none;pointer-events:none}
.mesaT,.manoT{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;min-height:70px}`;
document.head.append(css);

$('cambios').querySelector('.texto15 ul').insertAdjacentHTML('beforeend',
  ['Pantalla siempre encendida al jugar.', 'Revancha con un toque.', 'Tutorial jugable.', 'Ranking con victorias y rachas.', 'Reacciones rápidas y vibración en tu turno (en Android).']
    .map(t => `<li>${t}</li>`).join(''));
})();
