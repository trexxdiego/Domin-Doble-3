// Doble Tres Beta 16 — tema Liquid Glass (solo interfaz).
(() => {
'use strict';
const svg = d => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = {
  amigos: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 5a3.5 3.5 0 0 1 0 6.5M18 14.5a6 6 0 0 1 3.5 5.5"/>',
  pc: '<rect x="4" y="5" width="16" height="11" rx="1.5"/><path d="M2 19.5h20"/>',
  mundo: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.1"/>',
  barras: '<path d="M4 20v-6h3v6zM10.5 20V9h3v11zM17 20V4h3v16z"/>',
  nuevo: '<path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z"/>',
  engrane: '<circle cx="12" cy="12" r="3"/><path d="M10 3h4l.5 2.5 2 1.2L19 6l2 3.500-2 1.700v1.600l2 1.700-2 3.500-2.500-.700-2 1.200L14 21h-4l-.5-2.500-2-1.200L5 18l-2-3.500 2-1.700v-1.600L3 9.500 5 6l2.500.700 2-1.200z"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  mezclar: '<path d="M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3"/>',
  fichas: '<rect x="4" y="3" width="8" height="15" rx="2"/><path d="M4 10.500h8M15 6h3a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-6"/>',
  chat: '<path d="M4 5h16v11H9l-5 4zM8 10.500h.1M12 10.500h.1M16 10.500h.1"/>',
  paso: '<path d="M7 4l13 8-13 8z"/>'
};
const css = document.createElement('style');
css.textContent = `
body{background:radial-gradient(90% 40% at 0 0,#8a0f1e66,transparent 70%),radial-gradient(90% 45% at 100% 8%,#0b4a9a55,transparent 70%),radial-gradient(80% 40% at 100% 100%,#8a0f1e55,transparent 70%),radial-gradient(80% 40% at 0 90%,#0b4a9a55,transparent 70%),#05060a!important;font-family:-apple-system,BlinkMacSystemFont,system-ui,sans-serif;padding-top:max(8px,env(safe-area-inset-top))}
.ic{width:24px;height:24px;flex:none;vertical-align:middle}
body #inicio{background:none!important;border:0!important;box-shadow:none!important;backdrop-filter:none;-webkit-backdrop-filter:none}
body button:not(.ficha),#juego .marca,#tabla,#bandeja{background:linear-gradient(180deg,#ffffff1f,#ffffff08 50%,#0004)!important;border:1px solid transparent!important;border-image:none;box-shadow:inset 1.5px 0 0 #4db2ffaa,inset -1.5px 0 0 #ff3b4eaa,inset 0 1px 0 #fff5,0 8px 20px #0009!important;backdrop-filter:blur(18px) saturate(170%);-webkit-backdrop-filter:blur(18px) saturate(170%);color:#f5f7ff}
body button:not(.ficha){border-radius:999px;transition:transform .18s cubic-bezier(.3,1.6,.5,1)}
body button:not(.ficha):active{transform:scale(.95)}
#engrane{width:46px;height:46px;padding:0!important;top:max(8px,env(safe-area-inset-top))}
.logo{margin:8px auto 14px}.logo svg{width:220px;height:130px}
.logo b{display:block;font:italic 900 44px/1 -apple-system,system-ui,sans-serif;color:#e6e9f2;text-shadow:0 2px 0 #7b8294,0 6px 14px #000}
.logo b span,#juego .marca b span{color:#ff2f43;-webkit-text-fill-color:#ff2f43}
.logo small{display:block;margin-top:10px;font-size:10px;letter-spacing:4px;color:#8b90a0}
.opciones{max-width:380px}
.opciones button{display:flex;align-items:center;gap:16px;min-height:60px;padding:0 22px!important;border-radius:999px!important;text-align:left;font-size:17px}
.opciones button span{flex:1;border-left:1px solid #fff4;padding-left:16px}
#juego .marca b{background:none;color:#e6e9f2;font-style:italic;font-weight:900}
#juego .marca{gap:8px;border-radius:999px}
#juego #tabla{border-radius:999px;gap:0;padding:2px;margin:6px 0}
#juego .pt{background:none;border:0;border-radius:0;backdrop-filter:none;-webkit-backdrop-filter:none}
#juego .pt+.pt{border-left:1px solid #fff3}
#juego .pt span{border-bottom-width:3px!important}
body #mesa{border:9px solid #ffffff1c!important;box-shadow:inset 0 0 30px #000c,-3px 0 18px #3fa9ff99,3px 0 18px #ff2f4399,inset 0 0 0 1px #fff4!important}
body:not([data-madera=verde]) #mesa{background:radial-gradient(ellipse,#ffffff10,#000a),repeating-linear-gradient(90deg,transparent 0 68px,#0007 68px 70px),var(--madera)!important}
body[data-madera=nogal]{--madera:#4a2a1a}
#marco,.esquina{display:none}
body .ficha,body #lienzo .ficha,body #mano .ficha,body button.ficha{background:#fbfbfd!important;border-radius:7px;box-shadow:0 1px 4px #0007!important}
body .mitad i.p{box-shadow:none}
body #mano .ficha:not(:disabled){box-shadow:0 0 0 2px #56b6ff,0 0 14px #56b6ff!important}
body #mano .ficha:active:not(:disabled),body #mano .ficha.elegida{transform:translateY(-12px) scale(1.1);box-shadow:0 0 0 3px #ffd43b,0 0 18px #ffd43b!important}
.jug .foto{background-image:radial-gradient(circle at 35% 25%,#fff9,transparent 45%);box-shadow:inset 0 -8px 14px #0007,0 0 12px #0008}
.jug.turno .foto{box-shadow:0 0 0 3px #fff,0 0 20px 6px #56b6ff!important}
.minis i{box-shadow:none}
#bandeja{border-radius:30px;padding:8px 6px;margin:8px 0}
#bandeja #aviso{margin:2px 0!important;min-height:20px}
#bandeja #mano{gap:8px;min-height:66px;margin:10px 0 4px}
#barraAcc{display:flex;justify-content:space-between;align-items:center;gap:6px;padding-bottom:env(safe-area-inset-bottom)}
#barraAcc button{width:52px;height:52px;padding:0!important;display:flex;align-items:center;justify-content:center;gap:6px}
body #barraAcc #pasar{width:130px}
body #barraAcc #pasar.oculto{display:flex!important;opacity:.35;pointer-events:none}
body #barraAcc button:disabled{opacity:.35}
#botonesChat{bottom:84px!important}
#botonesChat #abrirChat{opacity:0;width:0;height:0;overflow:hidden;border:0!important}
body.enSala{padding-bottom:0}
.panel{background:#121521e6!important;box-shadow:inset 1.5px 0 0 #4db2ff,inset -1.5px 0 0 #ff3b4e,0 20px 50px #000}
#mesa{height:clamp(380px,calc(100dvh - 360px),760px)}`;
document.head.append(css);

// Inicio
const tile = (x, rot, pips) => `<g transform="translate(${x} 36) rotate(${rot})"><rect width="54" height="90" rx="11" fill="#eef0f6" stroke="#9aa1b5" stroke-width="3"/><path d="M10 45h34" stroke="#15171f" stroke-width="3"/>${pips.map(([a, b]) => `<circle cx="${a}" cy="${b}" r="6" fill="#15171f"/>`).join('')}</g>`;
const titulo = document.querySelector('#inicio .marca');
titulo.className = 'marca logo';
titulo.style.cssText = 'display:block;background:none;border:0;box-shadow:none;backdrop-filter:none;-webkit-backdrop-filter:none';
titulo.innerHTML = `<svg viewBox="0 0 220 140"><ellipse cx="110" cy="98" rx="100" ry="24" fill="none" stroke="#ff2f43" stroke-width="2.500"/>
${tile(58, -12, [[16, 16], [38, 16], [27, 27], [38, 72]])}${tile(116, 12, [[38, 16], [16, 62], [38, 62], [16, 76], [38, 76]])}
<path d="M82 34L76 6l17 13 13-18 13 18 17-13-6 28z" fill="#cdd3e0" stroke="#fff" stroke-width="2"/><path d="M10 98a100 24 0 0 0 200 0" fill="none" stroke="#56b6ff" stroke-width="2.500"/></svg>
<b style="background:none">DOBLE <span>TRES</span></b><small>DOMINÓ • EN LÍNEA • Y MÁS</small>`;
const opciones = document.querySelector('.opciones');
const novedades = document.createElement('button');
novedades.type = 'button';
opciones.append(novedades);
const claves = ['amigos', 'pc', 'mundo', 'info', 'barras', 'nuevo'];
const textos = ['Jugar con amigos', 'Contra la computadora', 'Jugar online', 'Cómo jugar', 'Estadísticas', 'Novedades'];
[...opciones.children].forEach((b, i) => b.innerHTML = svg(I[claves[i]]) + `<span>${textos[i]}</span>›`);
document.body.insertAdjacentHTML('beforeend', `<div id="cambios" class="modal oculto"><div class="panel"><h3>Novedades · Beta 16</h3>
<ul style="text-align:left"><li>Nueva pantalla de inicio y mesa de cristal.</li><li>Fichas más sencillas y separadas.</li><li>Barra de acciones: menú, mezclar, pasar, fichas jugadas y chat.</li><li>Mejoras al chat de voz.</li><li>Online: ya no se borra la elección de lado y tu conexión se recupera sola.</li></ul><button data-x>Entendido</button></div></div>
<div id="jugadas" class="modal oculto"><div class="panel"><h3>Fichas en la mesa</h3><div id="listaJugadas" style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center"></div><button data-x>Cerrar</button></div></div>`);
novedades.onclick = () => $('cambios').classList.remove('oculto');
document.querySelectorAll('[data-x]').forEach(b => b.onclick = () => b.closest('.modal').classList.add('oculto'));

// Partida
$('engrane').innerHTML = svg(I.engrane);
document.querySelector('#juego .marca small').textContent = 'Beta 16';
document.querySelector('#juego .marca b').innerHTML = 'DOBLE <span>TRES</span>';
const bandeja = document.createElement('div');
bandeja.id = 'bandeja';
$('aviso').before(bandeja);
bandeja.append($('aviso'), $('ver'), $('mano'), $('seguir'));
const barra = document.createElement('div');
barra.id = 'barraAcc';
const accion = (icono, nombre, hacer) => {
  const b = document.createElement('button');
  b.type = 'button'; b.innerHTML = svg(I[icono]); b.setAttribute('aria-label', nombre); b.onclick = hacer;
  return b;
};
const chat = accion('chat', 'Chat (solo online)', () => $('abrirChat').click());
chat.disabled = true;
document.addEventListener('dt-sala', () => chat.disabled = false);
document.addEventListener('dt-fuera', () => chat.disabled = true);
$('pasar').innerHTML = svg(I.paso) + 'Pasar';
barra.append(
  accion('menu', 'Menú', () => $('engrane').click()),
  // Solo cambia el orden en que ves tus fichas
  accion('mezclar', 'Mezclar mi mano', () => [...$('mano').children].sort(() => Math.random() - .5).forEach(f => $('mano').append(f))),
  $('pasar'),
  accion('fichas', 'Fichas jugadas', () => {
    $('listaJugadas').replaceChildren(...[...mesa].sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(f => dibujar(f)));
    $('jugadas').classList.remove('oculto');
  }),
  chat
);
bandeja.after(barra);
$('mano').addEventListener('click', e => {
  const f = e.target.closest('.ficha');
  [...$('mano').children].forEach(x => x.classList.toggle('elegida', x === f));
}, true);
})();
