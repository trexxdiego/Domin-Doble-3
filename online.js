// Doble Tres Beta 14 — salas persistentes y sincronización online
(async () => {
'use strict';
const URL_FB = 'https://www.gstatic.com/firebasejs/13.5.1/';
const panel = document.querySelector('#salaOnline .panel');
const boton = $('online');
let db, F, codigo = '', enLinea = false, soyAnfitrion = false;
let miSeq = '', vistoSeq = '', ronda = 0, rondaVista = 0;
let ultima = null, aviso = '', textoCartel = '', gente = [], desconectado = false;
let hostId = '', hayJuego = false, sinHost = 0, previo = null, claveVista = '', unsubConexion = null, unsubSala = null, presenceRef = null, publicarPendiente = false;
let miId;
try { miId = localStorage.getItem('dt-id'); } catch (e) {}
if (!miId) miId = Math.random().toString(36).slice(2, 12);
try { localStorage.setItem('dt-id', miId); } catch (e) {}

panel.innerHTML = `<h3>Jugar online</h3>
  <div id="entrada">
    <div class="fila-jug"><input type="text" id="miNombre" maxlength="12" placeholder="Tu nombre"><input type="color" id="miColor" value="#1c7ed6"></div>
    <p><button id="crear">Crear sala</button></p>
    <div class="fila-jug"><input type="text" id="codigo" maxlength="5" placeholder="Código"><button id="entrar">Entrar</button></div>
    <small>Si sales de una partida, la IA juega por ti hasta que vuelvas.</small>
  </div>
  <div id="espera" class="oculto"><p>Código de la sala</p><h2 id="verCodigo"></h2><p id="lista"></p><p id="estadoSala"></p><button id="comenzar">Empezar partida</button><button id="reconectar" class="oculto">Reconectar</button></div>
  <p id="error" role="status"></p><button id="cerrarOnline">Volver</button>`;
const error = t => $('error').textContent = t;
const safeName = () => $('miNombre').value.replace(/[<>&"']/g, '').trim().slice(0,12) || 'Jugador';
const yo = () => ({ id: miId, n: safeName(), c: $('miColor').value, av: localStorage.getItem('dt-av') || '0,1,0,0', online: true, visto: Date.now(), f: window.DT_FOTO?.(localStorage.getItem('dt-foto')) || '' });

async function conectar() {
  if (db) return;
  const app = await import(URL_FB + 'firebase-app.js');
  F = await import(URL_FB + 'firebase-database.js');
  const apps = app.getApps();
  const fb = apps.find(x => x.name === 'doble-tres-beta14') || app.initializeApp({
    apiKey: 'AIzaSyAPmx7ZCSIBxQTPzz_ckuQF_gKcxI1INHo',
    projectId: 'doble-3-78032', appId: '1:527676053617:web:813c525a4000f927ac23d0',
    databaseURL: 'https://doble-3-78032-default-rtdb.firebaseio.com'
  }, 'doble-tres-beta14');
  db = F.getDatabase(fb);
}
const sala = () => F.ref(db, 'salas/' + codigo);
const jugadoresSala = () => F.ref(db, 'salas/' + codigo + '/j');
const onlineRef = () => F.ref(db, 'salas/' + codigo + '/presencia/' + miId);
const miLugar = () => gente.findIndex(p => p.id === miId);

function actualizarPanel(d) {
  gente = Array.isArray(d.j) ? d.j : Object.values(d.j || {});
  const pres = d.presencia || {};
  gente = gente.map(p => ({ ...p, online: pres[p.id] ? pres[p.id].online !== false : p.online !== false }));
  const conectados = gente.filter(p => p.online !== false);
  hostId = d.host; hayJuego = !!d.s;
  soyAnfitrion = d.host === miId || (!d.host && gente[0]?.id === miId);
  sincronizarJugadores(d);
  $('lista').textContent = gente.map(p => `${p.n}${p.online === false ? ' (desconectado)' : ' (en línea)'}`).join(' · ');
  $('estadoSala').textContent = `${conectados.length} conectado(s) · ${gente.length}/4 puestos ocupados`;
  $('comenzar').classList.toggle('oculto', !soyAnfitrion || !!d.s);
  $('opcSala').style.display = soyAnfitrion && !d.s ? 'flex' : 'none';
  $('reconectar').classList.toggle('oculto', miLugar() < 0 || !desconectado);
}

async function marcarPresencia() {
  presenceRef = onlineRef();
  await F.onDisconnect(presenceRef).update({ online:false, visto:F.serverTimestamp() });
  await F.set(presenceRef, { online:true, visto:F.serverTimestamp() });
  await F.runTransaction(jugadoresSala(), arr => {
    if (!Array.isArray(arr)) return arr;
    const i = arr.findIndex(p => p.id === miId);
    if (i >= 0) arr[i] = { ...arr[i], online:true, visto:Date.now() };
    return arr;
  });
}

// Si un puesto cambia de dueño (persona <-> IA), se actualiza en plena partida
function sincronizarJugadores(d) {
  if (!d.s || !vistoSeq || jugadores.length !== gente.length) return;
  let cambio = false;
  gente.forEach((p, i) => {
    const j = jugadores[i];
    if (j.nombre === p.n && !j.ia === !p.ia) return;
    Object.assign(j, { nombre: p.n, color: p.c, av: p.av, ia: p.ia || 0, foto: window.DT_FOTO?.(p.f) || '' });
    cambio = true;
  });
  if (cambio) { claveVista = ''; pintar(); }
}

// En la sala de espera se quita el puesto; en plena partida lo toma la IA
async function quitarPuesto(id) {
  const jugando = hayJuego;
  await F.runTransaction(jugadoresSala(), arr => {
    if (!Array.isArray(arr)) return arr;
    const i = arr.findIndex(p => p.id === id);
    if (i < 0) return arr;
    if (!jugando) arr.splice(i, 1);
    else arr[i] = { id: 'ia-' + id, n: window.DT_NOMBRE_IA?.(i + 4) || 'Compu ' + (i + 1), c: arr[i].c, av: arr[i].av || '0,3,3,0,2,2,2', ia: 2, online: true };
    return arr;
  });
  await F.remove(F.ref(db, 'salas/' + codigo + '/presencia/' + id));
}
window.DT_EXPULSAR = async id => {
  if (!enLinea || !soyAnfitrion || id === miId) return;
  try {
    await F.set(F.ref(db, 'salas/' + codigo + '/fuera/' + id), true);
    await quitarPuesto(id);
  } catch (e) { console.warn(e); cartel('No se pudo expulsar. Revisa las reglas de Firebase.'); }
};

function escuchar() {
  enLinea = true; window.DT14_ONLINE = true; desconectado = false;
  $('entrada').classList.add('oculto'); $('espera').classList.remove('oculto');
  $('verCodigo').textContent = codigo;
  if (unsubSala) unsubSala();
  if (unsubConexion) unsubConexion();
  // Al volver la señal, marcarse de nuevo como conectado
  unsubConexion = F.onValue(F.ref(db, '.info/connected'), s => { if (s.val() && !desconectado) marcarPresencia().catch(e => console.warn(e)); });
  window.DT_SALA = { F, db, codigo, miId, nombre: () => gente.find(p => p.id === miId)?.n || safeName(), color: () => $('miColor').value };
  document.dispatchEvent(new Event('dt-sala'));
  unsubSala = F.onValue(sala(), snap => {
    const d = snap.val();
    if (!d) { error('Esta sala ya no existe.'); return; }
    if (d.fuera?.[miId]) { salirLocal('El creador de la sala te sacó.'); $('salaOnline').classList.remove('oculto'); return; }
    actualizarPanel(d);
    // Me quitaron por estar desconectado: volver a entrar
    if (!desconectado && miLugar() < 0) { salirLocal(''); $('salaOnline').classList.remove('oculto'); $('codigo').value = codigo; $('entrar').click(); return; }
    if (d.s) {
      try { recibir(typeof d.s === 'string' ? JSON.parse(d.s) : d.s); }
      catch (e) { error('No se pudo leer el estado de la partida.'); }
    }
  }, () => error('Sin permiso. Revisa las reglas de Firebase.'));
}

async function intentar(hacer) {
  error('Conectando...');
  try { await conectar(); await hacer(); }
  catch (e) { console.error('Doble Tres online:', e); error('No se pudo conectar. Comprueba internet y las reglas de Firebase.'); }
}

$('crear').onclick = () => intentar(async () => {
  const letras = 'ABCDEFGHJKMNPQRSTUVWXYZ';
  let creado = false;
  for (let intento=0; intento<8 && !creado; intento++) {
    codigo = [...Array(5)].map(() => letras[azar(letras.length)]).join('');
    const r = await F.runTransaction(sala(), d => d || { j:[yo()], host:miId, creado:Date.now(), s:null });
    creado = r.committed && r.snapshot.val()?.host === miId;
  }
  if (!creado) throw new Error('No se pudo reservar un código de sala.');
  await marcarPresencia(); error(''); escuchar();
});

$('entrar').onclick = () => intentar(async () => {
  codigo = $('codigo').value.toUpperCase().replace(/[^A-Z]/g, '').slice(0,5);
  if (codigo.length !== 5) { error('Escribe un código de cinco letras.'); return; }
  if ((await F.get(F.ref(db, 'salas/' + codigo + '/fuera/' + miId))).val()) { error('Te sacaron de esa sala.'); return; }
  const r = await F.runTransaction(sala(), d => {
    // Firebase llama primero con null (aún no leyó la sala): no cancelar ahí
    if (!d) return d;
    d.j = Array.isArray(d.j) ? d.j : Object.values(d.j || {});
    const i = d.j.findIndex(p => p.id === miId);
    if (i >= 0) { d.j[i] = { ...d.j[i], ...yo() }; return d; }
    // Recuperar el puesto que la IA estaba jugando por mí
    const k = d.j.findIndex(p => p.id === 'ia-' + miId);
    if (k >= 0) { d.j[k] = yo(); return d; }
    if (d.s || d.j.length >= 4) return;
    d.j.push(yo()); return d;
  });
  if (!r.committed || !r.snapshot.exists()) { codigo=''; error('La sala no existe, está llena o la partida ya comenzó.'); return; }
  if (!r.snapshot.val().j.some(p => p.id === miId)) { codigo=''; error('No hay un puesto disponible en esta sala.'); return; }
  await marcarPresencia(); error(''); escuchar();
});

function publicar() {
  if (!enLinea || desconectado || !codigo || publicarPendiente) return;
  publicarPendiente = true;
  const s = { seq: miId + '-' + Date.now() + '-' + Math.random().toString(36).slice(2,6), ronda, mesa, ramas, puntas, turno, pases, fin, ultima, aviso, textoCartel, meta: META, reloj: RELOJ,
    jug: jugadores.map(p => ({ mano:p.mano, puntos:p.puntos, rondas:p.rondas })) };
  // La transacción evita que dos teléfonos sustituyan una versión más nueva por otra antigua.
  F.runTransaction(F.ref(db, 'salas/' + codigo + '/s'), actual => {
    const anterior = actual && (typeof actual === 'string' ? (()=>{try{return JSON.parse(actual)}catch(e){return null}})() : actual);
    if (anterior && anterior.seq && anterior.seq !== vistoSeq && anterior.seq !== miSeq) return;
    return JSON.stringify(s);
  }).then(r => { if (r.committed) { miSeq = s.seq; vistoSeq = s.seq; rondaVista = ronda; } else cartel('La partida cambió en otro dispositivo. Sincronizando…'); })
    .catch(() => { cartel('Sin conexión: reintentando la jugada…'); setTimeout(publicar, 2500); })
    .finally(() => { publicarPendiente = false; });
}

function recibir(s) {
  if (!s || !Array.isArray(s.jug)) return;
  const nuevo = s.seq !== vistoSeq, primera = !vistoSeq;
  if (!nuevo) { vista(); return; }
  vistoSeq = s.seq;
  if (s.seq !== miSeq && trampa(s)) setTimeout(() => cartel('⚠️ Jugada sospechosa: las fichas o los puntos no cuadran.'), 600);
  previo = s;
  $('salaOnline').classList.add('oculto'); $('inicio').classList.add('oculto'); $('juego').classList.remove('oculto');
  if (s.seq !== miSeq) {
    ({ mesa, ramas, puntas, turno, pases, fin, ronda, aviso } = s);
    META = s.meta || 100; RELOJ = !!s.reloj;
    jugadores = gente.map((p, i) => ({ nombre:p.n, color:p.c, av:p.av, ia:p.ia||0, foto:window.DT_FOTO?.(p.f)||'', ...(s.jug[i] || {mano:[],puntos:0,rondas:[]}) }));
    const repartio = ronda !== rondaVista; rondaVista = ronda;
    nueva = !primera && !repartio && s.ultima ? { ...s.ultima } : null;
    ultima = s.ultima;
    if (nueva) sonido(+$('velocidad').value * 0.9);
    quitarCartel(); pintar(); if (repartio) animarReparto();
    if (s.textoCartel) cartelLocal(s.textoCartel);
  }
  vista();
}

// Detecta (no impide) estados imposibles: fichas repetidas, fichas nuevas en una mano o puntos cambiados
function trampa(s) {
  const id = t => [t[0], t[1]].sort().join('-');
  const manos = s.jug.map(j => (j.mano || []).map(id));
  const todas = [...(s.mesa || []).map(id), ...manos.flat()];
  if (new Set(todas).size !== todas.length) return true;
  if (!previo || previo.ronda !== s.ronda) return false;
  return s.jug.some((j, i) => { const a = previo.jug[i]; return a && (manos[i].some(t => !(a.mano || []).map(id).includes(t)) || (!s.fin && j.puntos !== a.puntos)); });
}

function vista() {
  const i = miLugar();
  if (i < 0 || !jugadores[i]) return;
  const meToca = i === turno && !fin && !desconectado;
  // No redibujar si nada cambió (un mensaje no debe borrar "¿Dónde la tiras?")
  const clave = JSON.stringify([codigo, vistoSeq, turno, fin, jugadores[i].mano, desconectado, soyAnfitrion]);
  if (clave === claveVista && $('mano').children.length) return;
  claveVista = clave;
  $('mano').innerHTML = ''; $('ver').classList.add('oculto');
  $('reiniciar').classList.toggle('oculto', !soyAnfitrion);
  $('seguir').classList.toggle('oculto', !fin || !soyAnfitrion);
  $('seguir').textContent = jugadores.some(p => p.puntos >= META) ? 'Nueva partida' : 'Siguiente ronda';
  $('pasar').classList.toggle('oculto', !meToca || jugadores[i].mano.some(sePuede));
  $('aviso').textContent = fin ? aviso : meToca ? 'Te toca' : 'Turno de ' + (jugadores[turno]?.nombre || 'otro jugador');
  jugadores[i].mano.forEach((f,k) => { const b = dibujar(f,'button'); b.disabled = !meToca || !sePuede(f); b.onclick = () => elegir(k); $('mano').append(b); });
}

const taparLocal=tapar, repartirLocal=repartir, jugarLocal=jugar, pintarLocal=pintar, cartelLocal=cartel;
const pasarLocal=$('pasar').onclick, seguirLocal=$('seguir').onclick, verLocal=$('ver').onclick;
const reiniciarLocal=$('reiniciar').onclick;
tapar = () => enLinea ? pintar() : taparLocal();
pintar = () => { if (nueva) ultima={quien:nueva.quien,vista:nueva.vista}; pintarLocal(); };
cartel = t => { textoCartel=t; cartelLocal(t); };
repartir = () => { if (enLinea) { ronda++; ultima=null; } repartirLocal(); };
$('ver').onclick = () => { if (!enLinea) verLocal(); };
function mover(hacer) { if (!enLinea) return hacer(); if (desconectado) return; textoCartel=''; hacer(); if (fin) aviso=$('aviso').textContent; publicar(); vista(); }
jugar = (i,k) => mover(() => jugarLocal(i,k));
$('pasar').onclick = () => mover(pasarLocal);
$('seguir').onclick = () => mover(seguirLocal);
$('reiniciar').onclick = () => enLinea ? preguntar('¿Reiniciar la partida? Los puntos vuelven a 0.', () => mover(() => { jugadores.forEach(p=>{p.puntos=0;p.rondas=[];}); repartir(); })) : reiniciarLocal();

async function salirSala() {
  if (!enLinea || !codigo) { $('juego').classList.add('oculto'); $('inicio').classList.remove('oculto'); $('salaOnline').classList.add('oculto'); return; }
  desconectado = true;
  if (unsubConexion) { unsubConexion(); unsubConexion = null; }
  try {
    await F.onDisconnect(onlineRef()).cancel();
    if (soyAnfitrion) await F.set(F.ref(db,'salas/'+codigo+'/host'), gente.find(p=>p.id!==miId && !p.ia && p.online!==false)?.id || miId);
    // Dejar de escuchar antes de quitarme, para no intentar volver a entrar
    if (unsubSala) { unsubSala(); unsubSala=null; }
    await quitarPuesto(miId);
  } catch(e) { console.warn(e); }
  salirLocal('Has salido de la sala.');
}
function salirLocal(mensaje) {
  desconectado = true;
  if (unsubConexion) { unsubConexion(); unsubConexion = null; }
  if (presenceRef) F.onDisconnect(presenceRef).cancel().catch(() => {});
  if (unsubSala) { unsubSala(); unsubSala=null; }
  vistoSeq=''; miSeq=''; rondaVista=0; ronda=0; claveVista=''; // para volver a ver la partida al reentrar
  window.DT_SALA = null; document.dispatchEvent(new Event('dt-fuera'));
  $('entrada').classList.remove('oculto'); $('espera').classList.add('oculto'); $('codigo').value = codigo; // para volver sin recargar
  $('reiniciar').classList.remove('oculto'); $('seguir').classList.add('oculto');
  enLinea=false; window.DT14_ONLINE = false; $('juego').classList.add('oculto'); $('inicio').classList.remove('oculto'); $('salaOnline').classList.add('oculto');
  error(mensaje);
  if (mensaje) cartel(mensaje);
}
$('salir').onclick = () => preguntar('¿Salir de la sala? La IA jugará tu puesto; puedes volver con el mismo código.', salirSala);
$('cerrarOnline').onclick = () => { if (enLinea) salirSala(); else $('salaOnline').classList.add('oculto'); };
$('reconectar').onclick = () => intentar(async()=>{ await marcarPresencia(); desconectado=false; error('Reconectado.'); escuchar(); });

$('comenzar').onclick = async () => {
  if (!soyAnfitrion) return;
  const humanos = gente.filter(p=>!p.ia), n = Math.min(+$('iaSala').value, 4 - humanos.length);
  if (humanos.filter(p=>p.online!==false).length + n < 2) return error('Hacen falta 2 jugadores: invita a alguien o añade IA.');
  const bots = Array.from({length:n}, (_, i) => ({ id:'ia'+i, n:window.DT_NOMBRE_IA?.(i) || 'Compu '+(i+1), c:['#f08c00','#9c36b5'][i], av:['0,3,3,0,2,2,2','1,4,3,6,4,4,3'][i], ia:2, online:true }));
  gente = [...humanos, ...bots];
  try { await F.set(jugadoresSala(), gente); } catch (e) { return error('No se pudo añadir la IA.'); }
  META = +$('metaSala').value; RELOJ = $('relojSala').checked;
  jugadores = gente.map(p=>({nombre:p.n,color:p.c,av:p.av,ia:p.ia||0,foto:window.DT_FOTO?.(p.f)||'',puntos:0,rondas:[],mano:[]}));
  $('salaOnline').classList.add('oculto'); $('inicio').classList.add('oculto'); $('juego').classList.remove('oculto');
  mover(repartir); vista();
};
// La IA la mueve el teléfono del anfitrión; con reloj, también el turno de quien se desconectó
let ausente = 0;
const sinSenal = {};
window.DT_GENTE = () => enLinea ? { gente, anfitrion: soyAnfitrion, jugando: hayJuego } : null;
// Si quien creó la sala pierde la señal, pasa al siguiente conectado
setInterval(() => {
  if (!enLinea || desconectado || !codigo) return;
  if (soyAnfitrion) gente.forEach(p => {
    sinSenal[p.id] = !p.ia && p.id !== miId && p.online === false ? (sinSenal[p.id] || 0) + 1 : 0;
    if (sinSenal[p.id] === 20) { sinSenal[p.id] = 0; quitarPuesto(p.id).catch(e => console.warn(e)); }
  });
  const h = gente.find(p => p.id === hostId);
  sinHost = h && h.online === false ? sinHost + 1 : 0;
  if (sinHost >= 3 && gente.find(p => !p.ia && p.online !== false)?.id === miId) { sinHost = 0; F.set(F.ref(db, 'salas/' + codigo + '/host'), miId).catch(() => {}); }
}, 3000);
window.DT_ID_TURNO = () => gente[turno]?.id;
window.DT_MI_TURNO = () => !desconectado && turno === miLugar();
setInterval(() => {
  const p = jugadores[turno];
  if (!enLinea || desconectado || !soyAnfitrion || fin || !p || publicarPendiente || $('reparto')) return;
  const fuera = RELOJ && gente[turno]?.online === false;
  ausente = fuera ? ausente + 1 : 0;
  if (p.ia || ausente > 6) { ausente = 0; window.DT_AUTO(); }
}, 1600);
boton.onclick = () => $('salaOnline').classList.remove('oculto');
})();
