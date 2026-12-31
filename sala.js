// Doble Tres 1.6 — lista para que el creador de la sala pueda expulsar jugadores.
(() => {
'use strict';
const css = document.createElement('style');
css.textContent = `.expulsar{width:100%;display:flex;flex-direction:column;gap:6px}
.expulsar div{display:flex;justify-content:space-between;align-items:center;gap:8px}`;
document.head.append(css);
const cajas = ['asientos', 'accionesPartida'].map(id => {
  const c = document.createElement('div');
  c.className = 'expulsar';
  $(id).after(c);
  return c;
});
let antes = '';
setInterval(() => {
  const s = window.DT_GENTE?.();
  const otros = s?.anfitrion ? s.gente.filter(p => !p.ia && p.id !== window.DT_SALA?.miId) : [];
  const clave = JSON.stringify(otros.map(p => [p.id, p.n, p.online]));
  if (clave === antes) return;
  antes = clave;
  cajas.forEach(c => c.replaceChildren(...otros.map(p => {
    const fila = document.createElement('div'), t = document.createElement('span'), b = document.createElement('button');
    t.textContent = p.n + (p.online === false ? ' · sin señal' : '');
    b.type = 'button'; b.textContent = 'Expulsar';
    b.onclick = () => {
      $('ajustes').classList.add('oculto');
      preguntar(`¿Sacar a ${p.n} de la sala?`, () => window.DT_EXPULSAR(p.id));
    };
    fila.append(t, b);
    return fila;
  })));
}, 700);
})();
