// Doble Tres — menú principal, modo contra la computadora y cómo jugar.
(() => {
'use strict';
const estilo = document.createElement('style');
estilo.textContent = `
.opciones{display:flex;flex-direction:column;gap:10px;max-width:320px;margin:14px auto}
.opciones button{padding:14px;font-size:16px}
.reglas{text-align:left;font-size:14px;line-height:1.45}
.reglas h4{margin:12px 0 4px;color:#ffd43b}
.reglas ul,.reglas p{margin:4px 0}
.reglas ul{padding-left:20px}`;
document.head.append(estilo);

// ---------- Menú principal ----------
const inicio = $('inicio'), botonOnline = $('online'); // antes de mover nada
const boton = (texto, hacer) => {
  const b = document.createElement('button');
  b.type = 'button'; b.textContent = texto; b.onclick = hacer;
  return b;
};
const menu = document.createElement('div');
menu.className = 'opciones';
const armar = document.createElement('div'); // preparación de "con amigos"
armar.className = 'oculto';
const barra = $('empezar').parentElement;
const estadisticas = [...barra.children].find(b => b.textContent.includes('Estad'));
[...inicio.children].filter(e => !e.classList.contains('marca')).forEach(e => armar.append(e));
const ver = seccion => [menu, armar].forEach(x => x.classList.toggle('oculto', x !== seccion));
menu.append(
  boton('👥 Jugar con amigos', () => ver(armar)),
  boton('🤖 Contra la computadora', () => abrir('contraIA')),
  botonOnline,
  boton('ℹ️ Cómo jugar', () => abrir('reglas'))
);
if (estadisticas) menu.append(estadisticas);
barra.append(boton('⬅️ Volver', () => ver(menu)));
inicio.append(menu, armar);

// ---------- Ventanas ----------
document.body.insertAdjacentHTML('beforeend', `
<div id="contraIA" class="modal oculto"><div class="panel">
  <h3>Contra la computadora</h3>
  <input type="text" id="nombreSolo" maxlength="12" placeholder="Tu nombre">
  <label>Rivales <select id="rivales"><option value="1">1</option><option value="2">2</option><option value="3" selected>3</option></select></label>
  <label>Dificultad <select id="nivel"><option value="1">Fácil</option><option value="2" selected>Normal</option><option value="3">Difícil</option></select></label>
  <div class="barra"><button id="jugarSolo">▶️ Jugar</button><button data-cerrar>Volver</button></div>
</div></div>
<div id="reglas" class="modal oculto"><div class="panel">
  <h3>Cómo jugar Doble Tres</h3>
  <div class="reglas">
    <h4>Objetivo</h4>
    <p>Quedarte sin fichas, o con los menos puntos posibles. Quien llegue a 100 puntos pierde la partida.</p>
    <h4>El reparto</h4>
    <ul><li>2 jugadores: 14 fichas cada uno.</li><li>3 jugadores: 9 cada uno (se quita el doble 0).</li><li>4 jugadores: 7 cada uno.</li></ul>
    <h4>La salida</h4>
    <p>Siempre sale quien tiene el <b>doble 3</b>. De él salen cuatro caminos.</p>
    <h4>Cómo tirar</h4>
    <ul>
      <li>Tu ficha debe coincidir con el número de la punta de un camino.</li>
      <li>Para seguir por un número, su <b>doble</b> ya tiene que estar en la mesa. Si no, en esa punta solo puedes tirar ese doble.</li>
      <li>Con 3 jugadores no está el doble 0, así que por el 0 se tira normalmente.</li>
      <li>Las fichas que puedes jugar se ven resaltadas.</li>
      <li>Si no llevas, tu turno se salta.</li>
    </ul>
    <h4>Fin de la ronda</h4>
    <p>Termina cuando alguien se queda sin fichas o cuando nadie puede tirar (trancado).</p>
    <h4>Puntos</h4>
    <p>Se suman los puntos de las fichas que les quedan a <b>todos</b>, y ese total se lo anota quien tenga más puntos en la mano. Si hay empate, se reparte en partes iguales entre los empatados. El 🧍 marca a quien va con más puntos en la partida.</p>
  </div>
  <button data-cerrar>Entendido</button>
</div></div>`);
const abrir = id => $(id).classList.remove('oculto');
document.querySelectorAll('[data-cerrar]').forEach(b => b.onclick = () => b.closest('.modal').classList.add('oculto'));
try { $('nombreSolo').value = localStorage.getItem('dt-solo') || ''; } catch (e) {}

// ---------- Contra la computadora ----------
$('jugarSolo').onclick = () => {
  const nombre = $('nombreSolo').value.replace(/[<>&"']/g, '').trim() || 'Tú';
  try { localStorage.setItem('dt-solo', nombre); } catch (e) {}
  const colores = ['#e03131', '#1c7ed6', '#f08c00', '#9c36b5'];
  const rivales = +$('rivales').value, nivel = +$('nivel').value;
  jugadores = Array.from({ length: rivales + 1 }, (_, i) => ({
    nombre: i ? 'Compu ' + i : nombre, color: colores[i], foto: '', ia: i ? nivel : 0,
    puntos: 0, rondas: [], mano: []
  }));
  $('contraIA').classList.add('oculto');
  inicio.classList.add('oculto');
  $('juego').classList.remove('oculto');
  repartir();
};

// Jugando solo: tus fichas se quedan a la vista y no se pide pasar el teléfono
function acomodarSolo() {
  if (window.DT14_ONLINE === true || fin || $('juego').classList.contains('oculto')) return;
  const personas = jugadores.filter(j => !j.ia);
  if (personas.length !== 1 || jugadores.length === 1) return;
  const yo = personas[0];
  if (jugadores[turno] === yo) { $('aviso').textContent = yo.nombre + ', te toca'; return; }
  $('mano').innerHTML = '';
  $('ver').classList.add('oculto');
  yo.mano.forEach(f => { const b = dibujar(f, 'button'); b.disabled = true; $('mano').append(b); });
  $('aviso').textContent = jugadores[turno].nombre + ' está pensando…';
}
const taparAntes = tapar, repartirAntes = repartir, verAntes = $('ver').onclick;
tapar = () => { taparAntes(); setTimeout(acomodarSolo, 0); };
repartir = () => { repartirAntes(); setTimeout(acomodarSolo, 0); };
// Nunca mostrar las fichas de la computadora
$('ver').onclick = () => { if (window.DT14_ONLINE !== true && jugadores[turno]?.ia) return; verAntes(); };
const empezarAntes = $('empezar').onclick;
$('empezar').onclick = () => { empezarAntes(); setTimeout(acomodarSolo, 0); };
$('seguir').addEventListener('click', () => setTimeout(acomodarSolo, 0));
// Al volver a inicio se muestra el menú
new MutationObserver(() => { if (!inicio.classList.contains('oculto')) ver(menu); })
  .observe($('juego'), { attributes: true, attributeFilter: ['class'] });
})();
