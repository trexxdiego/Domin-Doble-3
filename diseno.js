// Doble Tres — diseño de madera y metal, cierre de ventanas y fichas reveladas.
(() => {
'use strict';
// Veta de madera dibujada con código (no hacen falta imágenes)
const veta = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="500" height="900"><filter id="v"><feTurbulence type="fractalNoise" baseFrequency="0.035 0.0025" numOctaves="4" seed="8"/><feColorMatrix values="0 0 0 0 0.12  0 0 0 0 0.05  0 0 0 0 0  2.4 0 0 0 -0.9"/></filter><rect width="500" height="900" filter="url(#v)"/></svg>')}")`;
const tablas = 'repeating-linear-gradient(90deg,transparent 0 68px,#0005 68px 70px,#fff2 70px 71px)';
const metal = 'linear-gradient(135deg,#f8fafc 0%,#8d99a8 22%,#e9eef5 40%,#4b5563 62%,#cfd8e3 80%,#6b7686 100%)';

const estilo = document.createElement('style');
estilo.textContent = `
body{--madera:#7a4a26;background:linear-gradient(#000b,#0009),${veta},var(--madera)!important;background-attachment:fixed!important}
body[data-madera=roble]{--madera:#a9743f}
body[data-madera=ebano]{--madera:#3d2a22}
body[data-madera=verde]{--madera:#1b6b45}

/* Mesa */
#mesa{background:radial-gradient(ellipse at center,#ffffff24,transparent 55%,#0008),${veta},${tablas},var(--madera)!important;border:10px solid transparent!important;border-radius:20px;
  box-shadow:inset 0 0 0 2px #0009,inset 0 0 34px #000a,0 0 0 2px #b9c4d2,0 14px 28px #000b!important}
#mesa::before{content:"";position:absolute;inset:0;border-radius:10px;box-shadow:inset 0 0 0 1px #ffffff55;pointer-events:none}
body[data-madera=verde] #mesa{background:radial-gradient(ellipse at center,#ffffff26,transparent 60%,#0007),#198754!important}
#marco{position:absolute;inset:0;border-radius:20px;border:10px solid #3a2112;pointer-events:none;z-index:1;box-shadow:inset 0 0 0 1px #e9c79a88}
.esquina{position:absolute;width:52px;height:52px;pointer-events:none;z-index:3;background:${metal};
  clip-path:polygon(0 0,100% 0,100% 7px,86% 13px,13px 13px,13px 86%,7px 100%,0 100%);filter:drop-shadow(0 0 5px #4fd8ff)}
.esquina::after{content:"";position:absolute;left:4px;top:4px;width:5px;height:5px;border-radius:50%;background:#7ce7ff;box-shadow:0 0 8px 2px #4fd8ff}
.esquina.e1{left:-2px;top:-2px}.esquina.e2{right:-2px;top:-2px;transform:rotate(90deg)}
.esquina.e3{right:-2px;bottom:-2px;transform:rotate(180deg)}.esquina.e4{left:-2px;bottom:-2px;transform:rotate(270deg)}

/* Pantalla principal */
#inicio{background:linear-gradient(160deg,#ffffff1c,#0006)!important;border:2px solid #aeb9c8!important;box-shadow:0 0 0 1px #000,0 0 22px #4fd8ff55,0 18px 40px #000a}

/* Botones metálicos */
body button:not(.ficha){background:linear-gradient(180deg,#55606f,#2a313c 48%,#171c24 52%,#2e3745);color:#f4f8ff;border:1px solid #c5d0de;
  box-shadow:inset 0 1px 0 #fff8,inset 0 -3px 0 #4fd8ff66,0 4px 0 #0b0e13,0 7px 14px #000a;text-shadow:0 1px 2px #000;transition:transform .08s,box-shadow .08s,filter .15s}
body button:not(.ficha):hover{filter:brightness(1.18)}
body button:not(.ficha):active{transform:translateY(3px);box-shadow:inset 0 1px 0 #fff8,inset 0 -3px 0 #4fd8ff,0 1px 0 #0b0e13,0 0 16px #4fd8ffaa}
body #botonesChat button.activo{background:linear-gradient(180deg,#37b24d,#1b6b2c)}
.opciones button{letter-spacing:.3px;border-radius:14px}
.opciones{gap:14px}

/* Tabla de puntos compacta */
#juego #tabla{gap:4px;margin:2px 0}
#juego .pt{display:flex;align-items:center;justify-content:center;gap:5px;padding:2px 4px;border-radius:9px}
#juego .pt span{min-width:0}
#juego .pt b{display:inline;font-size:14px}
#juego .pt small{display:none}

/* Botón para cerrar ventanas */
.cerrarX{position:sticky;top:0;align-self:flex-end;flex:none;width:38px;height:38px;padding:0!important;border-radius:50%!important;z-index:2;margin-bottom:-24px}
#chat .cerrarX{display:block;margin:0 0 4px auto;width:32px;height:32px}

/* Fichas reveladas al terminar la ronda */
#revelar{position:absolute;inset:14px;z-index:5;display:flex;flex-direction:column;justify-content:safe center;gap:6px;overflow:auto;padding:8px;border-radius:14px;background:#000c;border:1px solid #aeb9c8;box-shadow:0 0 18px #4fd8ff66}
#revelar h4{margin:0;font-size:14px}
#revelar .fila{display:flex;flex-wrap:wrap;justify-content:center;gap:3px;zoom:.62;min-height:66px}
#revelar .fila .reverso{background:${metal}!important}
#revelar .fila .reverso>*{visibility:hidden}
#revelar p{margin:0;color:#ffd43b;font-weight:700}
#revelar small{opacity:.7}`;
document.head.append(estilo);

// ---------- Color de la madera ----------
const elegirMadera = v => { document.body.dataset.madera = v; $('madera').value = v; try { localStorage.setItem('dt-madera', v); } catch (e) {} };
let guardada; try { guardada = localStorage.getItem('dt-madera'); } catch (e) {}
elegirMadera(guardada || 'nogal');
$('madera').onchange = e => elegirMadera(e.target.value);

// ---------- Marco y esquinas metálicas ----------
$('tablero').insertAdjacentHTML('beforeend', '<div id="marco"></div>' + [1, 2, 3, 4].map(i => `<i class="esquina e${i}"></i>`).join(''));

// ---------- Botón ✕ en todas las ventanas ----------
function ponerX(panel, cerrar) {
  if (!panel || panel.querySelector('.cerrarX')) return;
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'cerrarX'; b.textContent = '✕';
  b.setAttribute('aria-label', 'Cerrar');
  b.onclick = cerrar;
  panel.prepend(b);
}
const ocultar = id => () => $(id).classList.add('oculto');
['ajustes', 'contraIA', 'reglas'].forEach(id => ponerX($(id).querySelector('.panel'), ocultar(id)));
ponerX($('salaOnline').querySelector('.panel'), () => $('cerrarOnline').click());
ponerX($('chat'), ocultar('chat'));
// La ventana de resultados y estadísticas se crea cada vez
new MutationObserver(() => {
  const v = $('ventana');
  if (v) ponerX(v.querySelector('.panel'), () => v.remove());
}).observe(document.body, { childList: true });
// Tocar fuera de la ventana también la cierra
document.addEventListener('click', e => {
  if (e.target.classList?.contains('modal') && e.target.id !== 'confirmar') e.target.querySelector('.cerrarX')?.click();
});

// ---------- Mostrar las fichas al terminar la ronda ----------
let relojes = [], revelado = false;
function quitarRevelado() {
  relojes.splice(0).forEach(clearTimeout);
  $('revelar')?.remove();
  revelado = false;
}
const despues = (ms, hacer) => relojes.push(setTimeout(hacer, ms));
function revelar() {
  revelado = true;
  quitarCartel();
  const capa = document.createElement('div');
  capa.id = 'revelar';
  const titulo = document.createElement('h4');
  titulo.textContent = jugadores.some(p => !p.mano.length) ? 'Fichas que quedaron' : 'Trancado: se cuentan las fichas';
  capa.append(titulo);
  let total = 0;
  const conFichas = jugadores.filter(p => p.mano.length);
  conFichas.forEach((p, i) => {
    const nombre = document.createElement('h4'), fila = document.createElement('div');
    const suma = p.mano.reduce((s, f) => s + f[0] + f[1], 0);
    total += suma;
    nombre.textContent = p.nombre;
    fila.className = 'fila';
    const fichas = p.mano.map(f => { const el = dibujar(f); el.classList.add('reverso'); fila.append(el); return el; });
    capa.append(nombre, fila);
    despues(700 + i * 650, () => {
      sonido(0);
      nombre.textContent = p.nombre + ': ' + suma + (suma === 1 ? ' punto' : ' puntos');
      fichas.forEach(el => {
        if (el.animate) el.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 360 });
        despues(180, () => el.classList.remove('reverso'));
      });
    });
  });
  const fin_ = document.createElement('p'), nota = document.createElement('small');
  nota.textContent = 'Toca aquí para ver la mesa';
  capa.append(fin_, nota);
  despues(900 + conFichas.length * 650, () => {
    const manos = jugadores.map(p => p.mano.reduce((s, f) => s + f[0] + f[1], 0));
    const peores = jugadores.filter((p, i) => manos[i] === Math.max(...manos));
    fin_.textContent = peores.length > 1 ? 'Empate: ' + peores.map(p => p.nombre).join(' y ') + ' suman ' + Math.ceil(total / peores.length) + ' cada uno' : peores[0].nombre + ' suma ' + total + ' puntos';
    fin_.scrollIntoView({ block: 'nearest' });
  });
  capa.onclick = () => capa.classList.add('oculto');
  $('tablero').append(capa);
}
const pintarAntes = pintar;
pintar = () => {
  window.DT_ESPERA_RESULTADO = 2300 + jugadores.length * 650; // primero se ven las fichas
  const nuevoFin = fin && !revelado;
  if (nuevoFin) revelado = true;
  pintarAntes();
  if (!fin) quitarRevelado();
  else if (nuevoFin) revelar();
};
})();
