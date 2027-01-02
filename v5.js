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

// ---------- Ajustes como la imagen ----------
(() => {
const svg = d => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#dfe6f3" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`)}")`;
const I = {
  engrane: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
  paleta: '<path d="M12 3a9 9 0 100 18c2 0 1-3 3-3h3c2 0 3-2 3-4 0-6-4-11-9-11z"/><path d="M7 11h.1M10 7h.1M15 7h.1"/>',
  medidor: '<path d="M3 18a9 9 0 1118 0M12 17l4-5"/>',
  capas: '<path d="M12 3l9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5"/>',
  sonido: '<path d="M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 010 6M18.500 6a8 8 0 010 12"/>',
  nota: '<path d="M9 18V5l10-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="16" cy="16" r="3"/>',
  listo: '<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>',
  abajo: '<path d="M6 9l6 6 6-6"/>'
};
const fila = id => `#ajustes label:has(#${id})`;
const icono = (sel, n, t = 26) => `${sel}::before{content:"";width:${t}px;height:${t}px;flex:none;background:${svg(I[n])} center/contain no-repeat;filter:drop-shadow(0 0 4px #4da3ff99)}`;
const css = document.createElement('style');
css.textContent = `
#ajustes h3{display:flex;align-items:center;justify-content:center;gap:14px;margin:0 0 12px;padding:10px 44px 14px 0;font-size:34px;font-weight:800;color:#eef2fa;text-shadow:0 2px 0 #7b8496,0 0 14px #ffffff55;
background:linear-gradient(90deg,#0000,#1e90ff,#fff,#ff2d55,#0000) bottom/100% 2px no-repeat}
${icono('#ajustes h3', 'engrane', 46)}
#ajustes .cerrarX{width:46px!important;height:46px;padding:0!important;border-radius:50%!important;font-size:20px;border:2px solid transparent!important;color:#fff!important;
background:linear-gradient(#101624,#101624) padding-box,linear-gradient(90deg,#1e90ff,#ff2d55) border-box!important}
#ajustes section{align-self:stretch;width:100%;box-sizing:border-box;flex:none;background:linear-gradient(160deg,#1b2233,#0e121d);box-shadow:inset 0 1px 0 #ffffff26,0 4px 12px #0008}
#ajustes h4 .ico{width:30px;height:30px;color:#dfe6f3}
${icono(fila('madera'), 'paleta')}${icono(fila('velocidad'), 'medidor')}${icono(fila('tipoFicha'), 'capas')}
${icono('#ajustes section:nth-of-type(2) label', 'sonido', 30)}
#ajustes section:nth-of-type(2) label{font-size:18px;font-weight:700}
#muestraMadera,#muestraFicha{margin-left:0}
#muestraMadera+select,#muestraFicha+select{margin-left:auto}
#ajustes select{-webkit-appearance:none;appearance:none;width:140px;border-radius:99px;border:1px solid #ffffff55;color:#fff;font-size:14px;padding:11px 28px 11px 13px;
background:${svg(I.abajo)} right 9px center/16px no-repeat,linear-gradient(180deg,#2b3449,#141a28)}
#ajustes section button,#cerrar{display:flex!important;align-items:center;justify-content:center;gap:12px;min-height:48px;font-size:16px;box-shadow:-3px 0 10px #1e90ff44,3px 0 10px #ff2d5544!important}
${icono('#ajustes section button:not(:has(svg))', 'nota', 22)}
#ajustes section button:not(:has(svg))::after{content:"›";font-size:24px}
#cerrar{width:70%!important;margin:12px auto 0!important}
${icono('#cerrar', 'listo', 24)}
#ajustes section small{display:flex;align-items:center;gap:10px}
#ajustes section small::before,#ajustes section small::after{content:"";flex:1;height:1px;background:#ffffff44}`;
document.head.append(css);
})();

// ---------- Compacto, y opciones de partida solo en el tablero ----------
(() => {
const panel = $('ajustes').querySelector('.panel');
const version = panel.querySelector('section small');
const dePartida = [...panel.querySelectorAll('section')].slice(2);
$('cerrar').before(version); // la versión se ve siempre
const revisar = () => {
  const jugando = !$('juego').classList.contains('oculto');
  dePartida.forEach(s => s.style.display = jugando ? '' : 'none');
};
new MutationObserver(revisar).observe($('ajustes'), { attributes: true, attributeFilter: ['class'] });
new MutationObserver(revisar).observe($('juego'), { attributes: true, attributeFilter: ['class'] });
revisar();
const css = document.createElement('style');
css.textContent = `
#ajustes .panel{width:min(86vw,340px);max-height:84vh;padding:10px;border-radius:22px}
#ajustes h3{font-size:24px;gap:9px;margin:0 0 4px;padding:4px 36px 8px 0}
#ajustes h3::before{width:30px;height:30px}
#ajustes .cerrarX{width:34px!important;height:34px;font-size:15px}
#ajustes section{padding:6px 10px;margin:6px 0;border-radius:15px}
#ajustes h4{font-size:14px;margin:0 0 3px}#ajustes h4 .ico{width:21px;height:21px}
#ajustes label{font-size:12.5px;margin:4px 0;gap:6px}
#ajustes label::before{width:19px!important;height:19px!important}
#ajustes section:nth-of-type(2) label{font-size:14px}
#ajustes select{width:124px;font-size:12px;padding:6px 24px 6px 10px}
#muestraMadera{width:23px;height:23px}#muestraFicha{zoom:.42}
#ajustes section button,#cerrar{min-height:34px;margin:5px 0;padding:6px 12px;font-size:13px}
#cerrar{width:60%!important;margin:6px auto 0!important}
#ajustes>.panel>small{display:block;text-align:center;font-size:11px;opacity:.6;margin:4px 0}
#accionesPartida{margin:4px 0;gap:6px;flex-wrap:nowrap}#accionesPartida button{padding:7px 10px!important;font-size:12px!important;min-height:34px;margin:0}
#ajustes .panel{gap:0!important}`;
document.head.append(css);
})();
