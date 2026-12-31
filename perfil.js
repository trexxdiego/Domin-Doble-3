// Doble Tres 1.3 — pantalla de perfil (mismo estilo de cristal, nueva distribución).
(() => {
'use strict';
const panel = document.querySelector('#personaje .panel');
const svg = d => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const css = document.createElement('style');
css.textContent = `#personaje .panel{width:min(96vw,420px);max-height:94dvh;overflow-y:auto;gap:8px;padding:12px}
#personaje h3{margin:0;font-size:19px}
#cabeza{display:flex;align-items:center;justify-content:space-between;width:100%}
#cabeza button{width:44px;height:44px;padding:0!important;flex:none}
#arriba{display:flex;gap:8px;width:100%;align-items:center}
#circulo{position:relative;flex:none;width:126px;height:126px;border-radius:50%;padding:3px;background:linear-gradient(135deg,#1fb6ff,#c04dff);box-shadow:0 0 18px #4d7dff88}
#circulo canvas{width:120px!important;height:120px!important;border-radius:50%;background:#0c1130}
#lapiz{position:absolute;right:-4px;bottom:-2px;width:38px;height:38px;padding:0!important}
#derecha{flex:1;min-width:0;text-align:center}
#personaje #catAv{display:flex;flex-wrap:wrap;justify-content:center;overflow:visible;gap:4px!important;padding:4px 0}
#personaje #catAv button{font-size:11.5px;padding:6px 8px}
#personaje .panel input{font-size:16px;width:100%;box-sizing:border-box;min-height:44px;border-radius:999px;border:1px solid #7a6cff;background:#ffffff14!important;color:#fff!important;padding:0 16px}
#personaje input.oculto,#miFoto~.barra{margin:0}
#personaje input.oculto,#subirFoto{display:none!important}
#cuenta button{display:inline-flex;align-items:center;gap:8px}
#personaje [data-listo]{display:none}`;
document.head.append(css);

const titulo = panel.querySelector('h3'), listo = panel.querySelector('[data-listo]');
const cabeza = document.createElement('div');
cabeza.id = 'cabeza';
const boton = (icono, nombre, hacer) => {
  const b = document.createElement('button');
  b.type = 'button'; b.innerHTML = svg(icono); b.setAttribute('aria-label', nombre); b.onclick = hacer;
  return b;
};
cabeza.append(boton('<path d="M15 5l-7 7 7 7"/>', 'Volver', () => listo.click()), titulo, boton('<path d="M5 13l4 4L19 7"/>', 'Listo', () => listo.click()));
panel.prepend(cabeza);
titulo.textContent = 'Mi avatar y perfil';

// El muñeco se crea un poco después: esperar a que exista
const acomodar = () => {
  const lienzo = panel.querySelector('#editor3d canvas');
  if (!lienzo) return setTimeout(acomodar, 200);
  const arriba = document.createElement('div');
  arriba.id = 'arriba';
  arriba.innerHTML = '<div id="circulo"></div><div id="derecha"></div>';
  cabeza.after(arriba);
  const lapiz = boton('<path d="M4 20l4-1L19 8l-3-3L5 16z"/>', 'Subir foto', () => $('archivoFoto')?.click());
  lapiz.id = 'lapiz';
  $('circulo').append(lienzo, lapiz);
  $('derecha').append($('editor3d').querySelector('small'), $('catAv'));
  arriba.after($('editor3d'));
  $('editor3d').after($('perfilNombre'), $('miFoto'), $('quitarFoto').parentElement);
};
acomodar();
[['ingresar', '<path d="M14 4h5v16h-5M4 12h10M10 8l4 4-4 4"/>'], ['registrar', '<circle cx="10" cy="8" r="4"/><path d="M3 20c0-8 14-8 14 0M19 8v6M16 11h6"/>'],
  ['olvide', '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3"/>']].forEach(([id, icono]) => $(id)?.insertAdjacentHTML('afterbegin', svg(icono)));
})();
