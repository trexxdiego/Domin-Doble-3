// Doble Tres 1.4 — nombres para la IA, jugadores en línea, invitaciones y "Acerca de".
(() => {
'use strict';
const leer = k => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } };
const poner = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };

// ---------- Nombres para la IA ----------
const NOMBRES = ['Carlos', 'Sofía', 'Andrés', 'Lucía', 'Mateo', 'Camila', 'Javier', 'Valeria', 'Luis', 'Paola', 'Diana', 'Marcos', 'Elena', 'Kevin', 'Rosa', 'Héctor']
  .sort(() => Math.random() - .5);
window.DT_NOMBRE_IA = i => NOMBRES[i % NOMBRES.length] + ' IA';
const repartirV3 = repartir;
repartir = () => {
  jugadores.forEach((p, i) => { if (p.ia && /^Compu/.test(p.nombre)) p.nombre = DT_NOMBRE_IA(i); });
  repartirV3();
};

// ---------- Fichas animadas en el inicio ----------
const css = document.createElement('style');
css.textContent = `#inicio .logo{position:relative;cursor:pointer;perspective:600px}
.orbita{position:absolute;left:50%;top:45%;width:0;height:0;pointer-events:none}
.orbita .ficha{position:absolute;margin:-22px 0 0 -13px;box-shadow:0 0 14px #56b6ff!important;animation:orbitar 7s linear infinite}
.orbita .ficha:nth-child(2){animation-delay:-2.33s;box-shadow:0 0 14px #ff3b4e!important}.orbita .ficha:nth-child(3){animation-delay:-4.66s}
@keyframes orbitar{0%{transform:translate(165px,0) rotate(0) scale(.8)}25%{transform:translate(0,62px) rotate(90deg) scale(1.05)}50%{transform:translate(-165px,0) rotate(180deg) scale(.8)}75%{transform:translate(0,-62px) rotate(270deg) scale(.55)}100%{transform:translate(165px,0) rotate(360deg) scale(.8)}}
#enLinea{width:100%;border-top:1px solid #fff3;padding-top:8px;text-align:center}
#enLinea .fila{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:5px 0}`;
document.head.append(css);
const logo = document.querySelector('#inicio .logo');
const orbita = document.createElement('div');
orbita.className = 'orbita';
orbita.append(...[0, 1, 2].map(() => dibujar([3, 3])));
const decorar = () => { if (!orbita.isConnected) logo.append(orbita); };
new MutationObserver(decorar).observe(logo, { childList: true });
decorar();
logo.addEventListener('click', () => logo.querySelector('img, svg')?.animate([{ transform: 'rotateY(0)' }, { transform: 'rotateY(360deg) scale(1.12)' }, { transform: 'rotateY(720deg)' }], { duration: 1100, easing: 'ease-in-out' }));

// ---------- Acerca de ----------
const ACERCA = ['Doble Tres es un juego de dominó inventado entre amigos.', 'Aquí puedes jugar en el mismo teléfono, contra la IA u online, con chat, voz y tu propio avatar.'];
document.body.insertAdjacentHTML('beforeend', `<div id="acerca" class="modal oculto"><div class="panel"><h3>Acerca de</h3>${ACERCA.map(t => `<p>${t}</p>`).join('')}<small>Versión 1.4</small><button type="button">Cerrar</button></div></div>`);
$('acerca').querySelector('button').onclick = () => $('acerca').classList.add('oculto');
const acerca = document.createElement('button');
acerca.type = 'button';
acerca.innerHTML = document.querySelector('.opciones button:nth-child(4)').innerHTML;
acerca.querySelector('span').textContent = 'Acerca de';
acerca.onclick = () => $('acerca').classList.remove('oculto');
document.querySelector('.opciones').append(acerca);

// ---------- Enlace de invitación ----------
const panel = $('salaOnline').querySelector('.panel');
const enlazar = document.createElement('button');
enlazar.type = 'button'; enlazar.textContent = 'Invitar con un enlace'; enlazar.className = 'oculto';
$('asientos').after(enlazar);
enlazar.onclick = async () => {
  const url = location.origin + location.pathname + '?sala=' + window.DT_SALA.codigo;
  try {
    if (navigator.share) await navigator.share({ title: 'Doble Tres', text: 'Juega Doble Tres conmigo', url });
    else { await navigator.clipboard.writeText(url); cartel('Enlace copiado.'); }
  } catch (e) { if (e.name !== 'AbortError') cartel(url); }
};
const nombre = () => (leer('dt-solo') || $('miNombre').value || '').replace(/[<>&"']/g, '').trim().slice(0, 12);
const entrar = codigo => {
  $('salaOnline').classList.remove('oculto');
  $('codigo').value = codigo;
  if (nombre()) { $('miNombre').value = nombre(); $('entrar').click(); }
  else { $('miNombre').focus(); cartel('Escribe tu nombre y toca "Entrar".'); }
};
const invitado = new URLSearchParams(location.search).get('sala');
if (/^[A-Z]{5}$/.test(invitado || '')) { history.replaceState(null, '', location.pathname); setTimeout(() => entrar(invitado), 800); }

// ---------- Jugadores en línea ----------
// Se guarda dentro de "salas" para no tener que cambiar las reglas de Firebase
panel.insertAdjacentHTML('beforeend', '<div id="enLinea"><b>Jugadores en línea</b><div id="listaLinea"><small>Conectando…</small></div></div>');
let yo = leer('dt-id');
if (!yo) { yo = Math.random().toString(36).slice(2, 10); poner('dt-id', yo); }
(async () => {
  const URL_FB = 'https://www.gstatic.com/firebasejs/13.5.1/';
  const [app, F] = await Promise.all(['app', 'database'].map(m => import(URL_FB + 'firebase-' + m + '.js')));
  const fb = app.getApps().find(x => x.name === 'doble-tres-beta14') || app.initializeApp({
    apiKey: 'AIzaSyAPmx7ZCSIBxQTPzz_ckuQF_gKcxI1INHo', projectId: 'doble-3-78032', appId: '1:527676053617:web:813c525a4000f927ac23d0',
    databaseURL: 'https://doble-3-78032-default-rtdb.firebaseio.com'
  }, 'doble-tres-beta14');
  const db = F.getDatabase(fb), ref = p => F.ref(db, 'salas/' + p);
  const aqui = ref('_enlinea/lista/' + yo);
  const anunciar = () => {
    if (!nombre() || document.hidden) return F.remove(aqui);
    F.onDisconnect(aqui).remove();
    return F.set(aqui, { n: nombre(), t: Date.now() });
  };
  let gente = {};
  const mostrar = () => {
    const otros = Object.entries(gente).filter(([id, p]) => id !== yo && p?.n && Date.now() - p.t < 90000);
    $('listaLinea').replaceChildren(...otros.map(([id, p]) => {
      const fila = document.createElement('div'), t = document.createElement('span'), b = document.createElement('button');
      fila.className = 'fila'; t.textContent = '🟢 ' + String(p.n).slice(0, 12);
      b.type = 'button'; b.textContent = 'Invitar';
      b.onclick = async () => {
        if (!nombre()) return cartel('Primero escribe tu nombre.');
        if (!window.DT_SALA) { $('miNombre').value = nombre(); $('crear').click(); }
        for (let i = 0; i < 40 && !window.DT_SALA; i++) await new Promise(r => setTimeout(r, 200));
        if (!window.DT_SALA) return cartel('No se pudo crear la sala.');
        await F.set(ref('_inv/de/' + id), { n: nombre(), sala: window.DT_SALA.codigo, t: Date.now() });
        b.textContent = 'Enviada'; b.disabled = true;
      };
      fila.append(t, b);
      return fila;
    }));
    if (!otros.length) $('listaLinea').innerHTML = `<small>${nombre() ? 'No hay nadie más conectado ahora.' : 'Pon tu nombre en Mi perfil para aparecer aquí.'}</small>`;
  };
  F.onValue(ref('_enlinea/lista'), s => { gente = s.val() || {}; mostrar(); });
  F.onValue(F.ref(db, '.info/connected'), s => { if (s.val()) anunciar(); });
  F.onValue(ref('_inv/de/' + yo), s => {
    const m = s.val();
    if (!m || !/^[A-Z]{5}$/.test(m.sala)) return;
    F.remove(ref('_inv/de/' + yo));
    if (Date.now() - m.t > 120000 || window.DT14_ONLINE === true) return;
    const d = document.createElement('div');
    d.className = 'modal';
    d.innerHTML = '<div class="panel"><h3></h3><button type="button">Aceptar</button><button type="button">Ahora no</button></div>';
    d.querySelector('h3').textContent = String(m.n).slice(0, 12) + ' te invita a jugar';
    const [si, no] = d.querySelectorAll('button');
    si.onclick = () => { d.remove(); entrar(m.sala); };
    no.onclick = () => d.remove();
    document.body.append(d);
    sonido(0);
  });
  anunciar();
  setInterval(() => { anunciar(); mostrar(); }, 30000);
  document.addEventListener('visibilitychange', anunciar);
})().catch(e => { console.warn(e); $('listaLinea').innerHTML = '<small>Sin conexión.</small>'; });
setInterval(() => enlazar.classList.toggle('oculto', !window.DT_SALA || $('salaOnline').classList.contains('oculto')), 700);
})();
