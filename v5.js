// Doble Tres 1.8: IA en línea más pensativa, nuevo panel de Ajustes y Novedades.
(() => {
// ---------- IA en línea ----------
const auto = window.DT_AUTO;
let clave = '', hora = 0;
window.DT_AUTO = () => {
  const p = jugadores[turno];
  if (!p?.ia) return auto();
  const k = [turno, mesa.length, p.mano.length, jugadores.reduce((s, j) => s + j.rondas.length, 0)].join();
  if (k !== clave) { // turno nuevo: piensa entre 3 y 5 segundos
    clave = k; hora = Date.now() + 3000 + Math.random() * 2000;
    $('aviso').textContent = p.nombre + ' está pensando…';
    return;
  }
  if (Date.now() < hora) return;
  clave = '';
  let mejor = null;
  p.mano.forEach((f, i) => lados(f).forEach(k => {
    const [a, b] = f, doble = a === b, punta = k < 0 ? 3 : (a === puntas[k] ? b : a);
    const resto = p.mano.filter((g, x) => x !== i);
    // suelta puntos, cuida sus dobles (llaves) y deja puntas que pueda seguir
    const n = a + b + (doble ? 5 : 0) + resto.filter(g => g.includes(punta)).length * 4 +
      (resto.some(g => g[0] === punta && g[1] === punta) ? 3 : 0) + Math.random() * .3;
    if (!mejor || n > mejor.n) mejor = { i, k, n };
  }));
  mejor ? jugar(mejor.i, mejor.k) : $('pasar').onclick();
};

// ---------- Panel de Ajustes ----------
const panel = $('ajustes').querySelector('.panel');
const ico = d => `<svg class="ico" viewBox="0 0 24 24">${d}</svg>`;
const tarjeta = (icono, titulo, ...cosas) => {
  const s = document.createElement('section');
  if (titulo) s.innerHTML = `<h4>${ico(icono)} ${titulo}</h4>`;
  s.append(...cosas.filter(Boolean));
  return s;
};
const fila = id => $(id).closest('label');
const musica = [...panel.querySelectorAll('button')].find(b => b.textContent.startsWith('Melodía'));
const extra = [...panel.querySelectorAll('.barra')].find(b => b.id !== 'accionesPartida');
const sonido = [...panel.querySelectorAll('label')].find(l => l.textContent.trim() === 'Sonido');
sonido.removeAttribute('style');
const version = [...panel.querySelectorAll('small')].find(s => /versión/i.test(s.textContent));
version.textContent = 'Doble Tres · versión 1.8';
$('cerrar').before(
  tarjeta('<circle cx="12" cy="12" r="9"/><path d="M8 9h.1M12 7h.1M16 9h.1M8 14h.1"/>', 'Personalización', fila('madera'), fila('velocidad'), fila('tipoFicha')),
  tarjeta('', '', sonido),
  tarjeta('<path d="M3 7h4l10 10h4M3 17h4L17 7h4"/>', 'Opciones adicionales', extra, musica),
  tarjeta('<circle cx="12" cy="13" r="8"/><path d="M12 13V9M10 2h4"/>', 'Auto cierre', fila('relojLocal'), version),
  $('accionesPartida'));

// Muestras: color del tablero y tipo de ficha, al lado del nombre
const madera = document.createElement('i');
madera.id = 'muestraMadera';
$('madera').before(madera);
const colores = { nogal: '#6b4226', roble: '#a9743f', ebano: '#3d2a22', verde: '#198754' };
const pintaMadera = () => madera.style.backgroundColor = colores[$('madera').value];
$('madera').addEventListener('change', pintaMadera);
pintaMadera();
const ficha = dibujar([6, 3]); // cambia sola con el tipo elegido
ficha.id = 'muestraFicha';
$('tipoFicha').before(ficha);

const css = document.createElement('style');
css.textContent = `
#ajustes .panel{width:min(94vw,400px);max-height:90vh;overflow:auto;box-sizing:border-box;background:#0b0f18;border:2px solid transparent;border-radius:28px;
background:linear-gradient(#0b0f18,#0b0f18) padding-box,linear-gradient(90deg,#1e90ff,#ff2d55) border-box;box-shadow:-6px 0 22px #1e90ff55,6px 0 22px #ff2d5555;padding:14px}
#ajustes section{background:#ffffff0d;border:1px solid #ffffff2b;border-radius:20px;padding:10px 12px;margin:10px 0}
#ajustes h4{display:flex;align-items:center;gap:8px;margin:2px 0 8px;font-size:17px;border:0}
#ajustes label{display:flex;align-items:center;gap:8px;margin:8px 0;text-align:left;font-size:14px}
#ajustes select{margin-left:auto;min-width:0;width:140px;flex:none;padding:9px}
#muestraMadera{margin-left:auto;width:30px;height:30px;flex:none;border-radius:8px;border:2px solid #fff6;background-image:repeating-linear-gradient(95deg,#0000 0 5px,#0003 5px 7px)}
#muestraFicha{margin-left:auto;zoom:.55;flex:none;pointer-events:none}
#muestraMadera+select,#muestraFicha+select{margin-left:0}
#ajustes input[type=checkbox]{margin-left:auto;width:24px;height:24px;accent-color:#1e90ff}
#ajustes section:nth-of-type(2) input{appearance:none;-webkit-appearance:none;width:52px;height:30px;border-radius:99px;background:radial-gradient(circle 12px at 15px 50%,#fff 95%,#0000) #555}
#ajustes section:nth-of-type(2) input:checked{background:radial-gradient(circle 12px at 37px 50%,#fff 95%,#0000) #1e78ff}
#ajustes section .barra{display:contents}
#ajustes section button,#cerrar{display:block;width:100%;margin:8px 0;border-radius:99px!important;border:2px solid transparent!important;
background:linear-gradient(#141b29,#141b29) padding-box,linear-gradient(90deg,#1e90ff,#ff2d55) border-box!important;color:#fff!important}
#ajustes section small{display:block;text-align:center;opacity:.6;margin-top:6px}`;
document.head.append(css);

// ---------- Novedades ----------
$('cambios').querySelector('.texto15').insertAdjacentHTML('afterbegin', '<h4>Versión 1.8</h4><ul>' +
  ['La IA en línea piensa antes de tirar y elige mejor su jugada.', 'Panel de Ajustes nuevo.',
   'Muestra del color del tablero y del tipo de ficha.', 'Sonidos del juego al tirar, revolver, pasar, ganar y perder.']
    .map(t => `<li>${t}</li>`).join('') + '</ul>');
const acerca = $('acerca').querySelector('small');
if (acerca) acerca.textContent = 'Versión 1.8';
})();
