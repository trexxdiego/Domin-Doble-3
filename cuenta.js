// Doble Tres Beta 18 — nombre guardado y cuenta (correo y contraseña).
(() => {
'use strict';
// Las recargas automáticas no repiten la presentación
const sinIntro = () => { try { sessionStorage.setItem('dt-sin-intro', '1'); } catch (e) {} };
const URL_FB = 'https://www.gstatic.com/firebasejs/13.5.1/';
const leer = k => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } };
const poner = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch (e) {} };
const local = () => { try { return JSON.parse(leer('dt14')) || {}; } catch (e) { return {}; } };

const panel = document.querySelector('#personaje .panel');
panel.querySelector('h3').textContent = 'Mi avatar y perfil';
document.querySelector('.opciones').lastElementChild.querySelector('span').textContent = 'Mi avatar y perfil';
const css = document.createElement('style');
css.textContent = '#personaje input{font-size:16px;width:100%}#cuenta{width:100%;display:flex;flex-direction:column;gap:8px;align-items:center;border-top:1px solid #fff3;padding-top:10px}';
document.head.append(css);
$('muestra').insertAdjacentHTML('beforebegin', '<input type="text" id="perfilNombre" maxlength="12" placeholder="Tu nombre">');
panel.querySelector('[data-listo]').insertAdjacentHTML('beforebegin', `<div id="cuenta"><b>Mi cuenta</b>
<div id="fuera" style="display:contents"><input type="text" inputmode="email" autocapitalize="off" autocomplete="username" id="correo" placeholder="Correo"><input type="password" autocomplete="current-password" id="clave" placeholder="Contraseña (mínimo 6)">
<div class="barra"><button id="ingresar">Entrar</button><button id="registrar">Crear cuenta</button><button id="olvide">Olvidé mi clave</button></div></div>
<div id="dentro" class="oculto"><p id="quien"></p><button id="cerrarSesion">Cerrar sesión</button></div>
<small id="estadoCuenta" role="status"></small></div>`);

const nombrar = n => { $('perfilNombre').value = n; if (n) ['nombreSolo', 'miNombre'].forEach(id => $(id) && ($(id).value = n)); };
nombrar(leer('dt-solo'));
$('perfilNombre').oninput = () => {
  const n = $('perfilNombre').value.replace(/[<>&"']/g, '').trim();
  poner('dt-solo', n);
  ['nombreSolo', 'miNombre'].forEach(id => $(id) && ($(id).value = n));
};

let A, F, auth, db, usuario = null, lista = false;
const estado = t => { $('estadoCuenta').textContent = t; if ($('estadoAcceso')) $('estadoAcceso').textContent = t; };

// ---------- Pantalla de acceso al abrir el juego ----------
// Solo se recuerda el correo en el teléfono; la contraseña nunca la guarda el juego
css.textContent += '#acceso form{display:flex;flex-direction:column;gap:8px;width:100%}#acceso input{font-size:16px;width:100%;box-sizing:border-box;padding:12px;border-radius:12px;border:1px solid #fff5;background:#ffffff1f;color:#fff}#acceso input::placeholder{color:#fff9}#sugerida{display:flex;flex-direction:column;gap:2px;align-items:center;width:100%;word-break:break-all}';
document.head.append(css);
document.body.insertAdjacentHTML('beforeend', `<div id="acceso" class="modal oculto"><div class="panel">
<h3 id="tituloAcceso"></h3><p id="textoAcceso"></p>
<div id="sugerida"><small>Tu cuenta</small><b></b></div>
<form id="formAcceso">
<input type="email" name="email" autocapitalize="off" autocomplete="username" id="correoAcceso" placeholder="Correo" required>
<input type="password" name="password" autocomplete="current-password" id="claveAcceso" placeholder="Contraseña (mínimo 6)" minlength="6" required>
<button type="submit" id="entrarAcceso">Entrar</button>
</form>
<div class="barra"><button type="button" id="crearAcceso">Crear cuenta</button><button type="button" id="olvideAcceso">Olvidé mi clave</button></div>
<button type="button" id="otraCuenta">Usar otra cuenta</button>
<button type="button" id="luego">Ahora no</button>
<small id="estadoAcceso" role="status"></small></div></div>`);
const cerrarAcceso = () => $('acceso').classList.add('oculto');
function pintarAcceso() {
  const c = leer('dt-correo');
  $('tituloAcceso').textContent = c ? '¡Hola de nuevo!' : 'Bienvenido a Doble Tres';
  $('textoAcceso').textContent = c ? 'Escribe tu contraseña para entrar.' : 'Entra con tu correo para guardar tus estadísticas.';
  $('correoAcceso').value = c;
  $('sugerida').querySelector('b').textContent = c;
  [['sugerida', !c], ['otraCuenta', !c], ['correoAcceso', !!c], ['crearAcceso', !!c]].forEach(([id, ocultar]) => $(id).classList.toggle('oculto', ocultar));
}
function ofrecerAcceso() {
  try { if (sessionStorage.getItem('dt-luego')) return; } catch (e) {}
  // No interrumpir una partida ni la sala online
  if (!$('juego').classList.contains('oculto') || !$('salaOnline').classList.contains('oculto')) return;
  pintarAcceso(); $('acceso').classList.remove('oculto');
}
$('luego').onclick = () => { try { sessionStorage.setItem('dt-luego', '1'); } catch (e) {} cerrarAcceso(); };
$('otraCuenta').onclick = () => { poner('dt-correo', ''); $('claveAcceso').value = ''; estado(''); pintarAcceso(); };
const nube = () => F.ref(db, 'usuarios/' + usuario.uid);
async function conectar() {
  if (auth) return;
  const [app, a, f] = await Promise.all(['app', 'auth', 'database'].map(m => import(URL_FB + 'firebase-' + m + '.js')));
  A = a; F = f;
  const fb = app.getApps().find(x => x.name === 'doble-tres-beta14') || app.initializeApp({
    apiKey: 'AIzaSyAPmx7ZCSIBxQTPzz_ckuQF_gKcxI1INHo', projectId: 'doble-3-78032', appId: '1:527676053617:web:813c525a4000f927ac23d0',
    databaseURL: 'https://doble-3-78032-default-rtdb.firebaseio.com'
  }, 'doble-tres-beta14');
  db = F.getDatabase(fb);
  auth = A.getAuth(fb);
  A.onAuthStateChanged(auth, u => {
    usuario = u; lista = false;
    $('fuera').style.display = u ? 'none' : 'contents';
    $('dentro').classList.toggle('oculto', !u);
    $('quien').textContent = u ? u.email : '';
    if (u) { poner('dt-correo', u.email); cerrarAcceso(); traer(); }
    else ofrecerAcceso();
  });
}
// Junta lo de la nube con lo del teléfono
async function traer() {
  try {
    const d = (await F.get(nube())).val() || {};
    const yo = local(), stats = { ...yo.stats };
    Object.entries(d.stats || {}).forEach(([n, e]) => { if (!stats[n] || e.partidas > stats[n].partidas) stats[n] = e; });
    const historial = [...new Map([...(d.historial || []), ...(yo.historial || [])].map(h => [h.fecha + h.marcador, h])).values()].slice(0, 20);
    const antes = leer('dt14') + leer('dt-solo') + leer('dt-av');
    poner('dt14', JSON.stringify({ ...yo, stats, historial }));
    if (d.nombre) poner('dt-solo', d.nombre);
    if (d.av) poner('dt-av', d.av);
    if (window.DT_FOTO?.(d.foto)) poner('dt-foto', d.foto);
    lista = true;
    await subir();
    // El juego lee los datos al abrir: recargar una vez si cambiaron (nunca en plena partida)
    if (antes !== leer('dt14') + leer('dt-solo') + leer('dt-av') && $('juego').classList.contains('oculto')) { sinIntro(); location.reload(); }
    else estado('Datos guardados en tu cuenta.');
  } catch (e) { console.warn(e); estado('No se pudieron cargar tus datos. Revisa las reglas de Firebase.'); }
}
async function subir() {
  if (!usuario || !lista) return false;
  const d = local();
  try {
    await F.set(nube(), { nombre: leer('dt-solo'), av: leer('dt-av') || '0,1,0,0', foto: leer('dt-foto'), stats: d.stats || {}, historial: d.historial || [] });
    return true;
  } catch (e) { console.warn(e); estado('No se pudo guardar en la nube.'); return false; }
}
const errores = { 'auth/email-already-in-use': 'Ese correo ya tiene cuenta.', 'auth/invalid-email': 'El correo no es válido.',
  'auth/weak-password': 'La contraseña necesita 6 caracteres o más.', 'auth/invalid-credential': 'Correo o contraseña incorrectos.',
  'auth/operation-not-allowed': 'Falta activar correo y contraseña en Firebase.' };
const intentar = async (hacer, campoCorreo = 'correo', campoClave = 'clave') => {
  estado('Conectando…');
  try { await conectar(); await hacer($(campoCorreo).value.trim(), $(campoClave).value); }
  catch (e) { estado(errores[e.code] || 'No se pudo conectar.'); }
};
$('ingresar').onclick = () => intentar((c, k) => A.signInWithEmailAndPassword(auth, c, k));
$('registrar').onclick = () => intentar((c, k) => A.createUserWithEmailAndPassword(auth, c, k));
$('olvide').onclick = () => intentar(async c => { await A.sendPasswordResetEmail(auth, c); estado('Si la cuenta existe, te llegará un correo.'); });
const desdeAcceso = hacer => intentar(hacer, 'correoAcceso', 'claveAcceso');
$('formAcceso').onsubmit = e => { e.preventDefault(); desdeAcceso((c, k) => A.signInWithEmailAndPassword(auth, c, k)); };
$('crearAcceso').onclick = () => { if ($('formAcceso').reportValidity()) desdeAcceso((c, k) => A.createUserWithEmailAndPassword(auth, c, k)); };
$('olvideAcceso').onclick = () => desdeAcceso(async c => { await A.sendPasswordResetEmail(auth, c); estado('Si la cuenta existe, te llegará un correo.'); });
$('cerrarSesion').onclick = async () => {
  if (!await subir()) return estado('No cierro la sesión: tus datos aún no se guardaron.');
  await A.signOut(auth);
  // Para que otra persona no herede tus datos en este teléfono
  poner('dt14', JSON.stringify({ ...local(), stats: {}, historial: [], perfiles: [] }));
  poner('dt-solo', ''); poner('dt-av', ''); poner('dt-foto', '');
  sinIntro(); location.reload();
};
panel.querySelector('[data-listo]').addEventListener('click', subir);
const pintarCuenta = pintar;
pintar = () => { pintarCuenta(); if (fin) setTimeout(subir, 1500); };
conectar().catch(() => {}); // recupera la sesión guardada
})();
