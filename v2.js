// Doble Tres 1.2 — sala nueva, foto propia, regreso automático y detalles.
(() => {
'use strict';
const leer = k => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } };
const poner = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch (e) {} };
const fotoOk = f => /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(f || '') ? f : '';
window.DT_FOTO = fotoOk;
const css = document.createElement('style');
css.textContent = `#juego .marca small{display:none}
#inicio .logo img{animation:flota 3s ease-in-out infinite}
@keyframes flota{0%,100%{transform:translateY(0) rotate(-1.5deg)}50%{transform:translateY(-10px) rotate(1.5deg);filter:drop-shadow(0 14px 18px #ff2f4366)}}
.espera33{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:none}
.espera33 .ficha{opacity:.4;zoom:2.2;animation:tiembla .5s ease-in-out infinite}
@keyframes tiembla{25%{transform:rotate(-7deg)}75%{transform:rotate(7deg)}}
#salaOnline .panel{width:min(94vw,400px)}
#verCodigo{letter-spacing:10px;font-size:34px;margin:4px;color:#ffd43b}
#lista{display:none}
#asientos{display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%;margin:10px 0}
#asientos button{display:flex;flex-direction:column;align-items:center;gap:4px;min-height:112px;justify-content:center;border-radius:20px!important;font-size:14px}
#asientos i{width:60px;height:60px;border-radius:50%;background:#ffffff14 center/cover;border:3px solid #fff4;font:normal 800 26px/54px system-ui}
#miFoto{width:72px;height:72px;border-radius:50%;background:center/cover;margin:auto}`;
document.head.append(css);

// Versión: solo en Ajustes y Novedades
$('cerrar').insertAdjacentHTML('beforebegin', '<small>Doble Tres · versión 1.3</small>');
document.querySelector('#cambios h3').textContent = 'Novedades · Versión 1.3';
document.querySelector('#cambios ul').insertAdjacentHTML('afterbegin', '<li>Regla de empate y nueva pantalla de perfil.</li><li>Sala online nueva, foto propia, regreso automático a tu partida y aviso de trampas.</li>');

// Foto propia (se reduce a 128 px y se guarda con la cuenta)
$('perfilNombre')?.insertAdjacentHTML('afterend', '<div id="miFoto"></div><div class="barra"><button type="button" id="subirFoto">Subir foto</button><button type="button" id="quitarFoto">Quitar foto</button></div><input type="file" accept="image/*" id="archivoFoto" class="oculto">');
const muestra = () => { const f = fotoOk(leer('dt-foto')); if ($('miFoto')) { $('miFoto').style.display = f ? 'block' : 'none'; $('miFoto').style.backgroundImage = f ? `url(${f})` : ''; } };
muestra();
new MutationObserver(muestra).observe($('personaje'), { attributes: true });
if ($('subirFoto')) {
  $('subirFoto').onclick = () => $('archivoFoto').click();
  $('quitarFoto').onclick = () => { poner('dt-foto', ''); muestra(); };
  $('archivoFoto').onchange = async () => {
    const file = $('archivoFoto').files[0];
    if (!file) return;
    const img = new Image(), url = URL.createObjectURL(file);
    img.src = url;
    try { await img.decode(); } catch (e) { return cartel('No se pudo abrir esa foto.'); }
    const c = document.createElement('canvas'), m = Math.min(img.width, img.height);
    c.width = c.height = 128;
    c.getContext('2d').drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, 128, 128);
    URL.revokeObjectURL(url);
    poner('dt-foto', c.toDataURL('image/jpeg', .8)); muestra();
  };
}

const pintarV2 = pintar;
pintar = () => {
  if (window.DT14_ONLINE !== true && jugadores[0] && !jugadores[0].ia && jugadores.slice(1).every(p => p.ia)) jugadores[0].foto = fotoOk(leer('dt-foto')) || '';
  pintarV2();
  if (!mesa.length && !fin) {
    const d = document.createElement('div');
    d.className = 'espera33'; d.setAttribute('role', 'img'); d.setAttribute('aria-label', 'Sale el doble tres');
    d.append(dibujar([3, 3]));
    $('mesa').replaceChildren(d);
  }
};

// Sala de espera con asientos
$('lista').insertAdjacentHTML('afterend', '<div id="asientos"></div>');
$('iaSala').parentElement.style.display = 'none';
$('iaSala').innerHTML = [0, 1, 2, 3].map(n => `<option>${n}</option>`).join('');
let antes = '';
setInterval(() => {
  const s = window.DT_GENTE?.();
  if (!s || $('salaOnline').classList.contains('oculto')) return;
  const humanos = s.gente.filter(p => !p.ia), ia = s.jugando ? 0 : Math.min(+$('iaSala').value, 4 - humanos.length);
  const lista = s.jugando ? s.gente : [...humanos, ...Array.from({ length: ia }, (_, i) => ({ n: window.DT_NOMBRE_IA?.(i) || 'Compu ' + (i + 1), ia: 2 }))];
  const clave = JSON.stringify([lista, s.anfitrion, !!window.DT_CARA]);
  if (clave === antes) return;
  antes = clave;
  $('asientos').replaceChildren(...[0, 1, 2, 3].map(i => {
    const p = lista[i], b = document.createElement('button'), foto = document.createElement('i'), t = document.createElement('span');
    b.type = 'button';
    const manda = s.anfitrion && !s.jugando;
    if (p) {
      const img = fotoOk(p.f) || (window.DT_CARA && window.DT_CARA(p.av || '0,3,3,0,2,2,2'));
      if (img) foto.style.backgroundImage = `url(${img})`; else foto.textContent = p.ia ? '🤖' : String(p.n)[0];
      foto.style.borderColor = p.online === false ? '#888' : '#40c057';
      t.textContent = p.n + (p.ia ? (manda ? ' · quitar' : ' · IA') : p.online === false ? ' · sin señal' : '');
    } else { foto.textContent = '+'; t.textContent = manda ? 'Añadir IA' : 'Esperando…'; }
    b.onclick = () => { if (manda && (!p || p.ia)) $('iaSala').value = ia + (p ? -1 : 1); };
    b.append(foto, t);
    return b;
  }));
}, 500);

// Volver sola a la partida al abrir el juego
document.addEventListener('dt-sala', () => { poner('dt-volver', window.DT_SALA.codigo); poner('dt-yo', JSON.stringify([window.DT_SALA.nombre(), window.DT_SALA.color()])); });
document.addEventListener('dt-fuera', () => poner('dt-volver', ''));
const codigo = leer('dt-volver');
if (/^[A-Z]{5}$/.test(codigo)) setTimeout(() => {
  try { const [n, c] = JSON.parse(leer('dt-yo')); $('miNombre').value = n; $('miColor').value = c; } catch (e) {}
  $('codigo').value = codigo;
  $('salaOnline').classList.remove('oculto');
  $('entrar').click();
}, 600);
})();
