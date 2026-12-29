// Modo online de Doble Tres
(async () => {
const URL_FB = 'https://www.gstatic.com/firebasejs/13.5.1/';
const panel = document.querySelector('#salaOnline .panel');
const boton = $('online');
let db, F, codigo = '', enLinea = false, soyAnfitrion = false, miSeq = '', vistoSeq = '', ronda = 0, rondaVista = 0;
let ultima = null, aviso = '', textoCartel = '', gente = [];

let miId;
try { miId = localStorage.getItem('dt-id'); } catch (e) {}
if (!miId) miId = Math.random().toString(36).slice(2, 10);
try { localStorage.setItem('dt-id', miId); } catch (e) {}

panel.innerHTML = `<h3>Jugar online</h3>
  <div id="entrada">
    <div class="fila-jug"><input type="text" id="miNombre" maxlength="12" placeholder="Tu nombre"><input type="color" id="miColor" value="#1c7ed6"></div>
    <p><button id="crear">Crear sala</button></p>
    <div class="fila-jug"><input type="text" id="codigo" maxlength="5" placeholder="Código"><button id="entrar">Entrar</button></div>
  </div>
  <div id="espera" class="oculto"><p>Código de la sala</p><h2 id="verCodigo"></h2><p id="lista"></p><button id="comenzar">Empezar partida</button></div>
  <p id="error"></p>
  <button id="cerrarOnline">Volver</button>`;
$('cerrarOnline').onclick = () => codigo ? location.reload() : $('salaOnline').classList.add('oculto');
const error = t => $('error').textContent = t;

async function conectar() {
  if (db) return;
  const app = await import(URL_FB + 'firebase-app.js');
  F = await import(URL_FB + 'firebase-database.js');
  db = F.getDatabase(app.initializeApp({
    apiKey: 'AIzaSyAPmx7ZCSIBxQTPzz_ckuQF_gKcxI1INHo',
    projectId: 'doble-3-78032',
    appId: '1:527676053617:web:813c525a4000f927ac23d0',
    databaseURL: 'https://doble-3-78032-default-rtdb.firebaseio.com'
  }));
}
const sala = () => F.ref(db, 'salas/' + codigo);
const yo = () => ({
  id: miId,
  n: $('miNombre').value.replace(/[<>&"]/g, '').trim() || 'Jugador',
  c: $('miColor').value
});
const miLugar = () => gente.findIndex(p => p.id === miId);

function escuchar() {
  enLinea = true;
  $('entrada').classList.add('oculto');
  $('espera').classList.remove('oculto');
  $('verCodigo').textContent = codigo;
  F.onValue(sala(), foto => {
    const d = foto.val();
    if (!d) return;
    gente = d.j;
    soyAnfitrion = gente[0].id === miId;
    if (d.s) return recibir(JSON.parse(d.s));
    $('lista').textContent = gente.map(p => p.n).join(', ');
    $('comenzar').classList.toggle('oculto', !soyAnfitrion || gente.length < 2);
  }, () => error('Sin permiso. Revisa las reglas en Firebase.'));
}

async function intentar(hacer) {
  error('Conectando...');
  try { await conectar(); await hacer(); }
  catch (e) { codigo = ''; error('No se pudo conectar. Revisa internet y las reglas de Firebase.'); }
}

$('crear').onclick = () => intentar(async () => {
  const letras = 'ABCDEFGHJKMNPQRSTUVWXYZ';
  codigo = [...Array(5)].map(() => letras[azar(letras.length)]).join('');
  await F.set(sala(), { j: [yo()] });
  error('');
  escuchar();
});

$('entrar').onclick = () => intentar(async () => {
  codigo = $('codigo').value.toUpperCase().replace(/[^A-Z]/g, '');
  if (!codigo || !(await F.get(sala())).exists()) { codigo = ''; return error('Esa sala no existe.'); }
  const r = await F.runTransaction(sala(), d => {
    if (!d || d.j.some(p => p.id === miId)) return d;
    if (d.s || d.j.length >= 4) return;
    d.j.push(yo());
    return d;
  });
  if (!r.committed) { codigo = ''; return error('La sala está llena o la partida ya empezó.'); }
  error('');
  escuchar();
});

function publicar() {
  miSeq = vistoSeq = miId + Date.now();
  rondaVista = ronda;
  F.set(F.ref(db, 'salas/' + codigo + '/s'), JSON.stringify({
    seq: miSeq, ronda, mesa, ramas, puntas, turno, pases, fin, ultima, aviso, textoCartel,
    jug: jugadores.map(p => ({ mano: p.mano, puntos: p.puntos, rondas: p.rondas }))
  })).catch(() => cartel('No se envió la jugada. Revisa tu internet.'));
}

function recibir(s) {
  const nuevo = s.seq !== vistoSeq;
  const primera = !vistoSeq;
  vistoSeq = s.seq;
  $('salaOnline').classList.add('oculto');
  $('inicio').classList.add('oculto');
  $('juego').classList.remove('oculto');
  if (nuevo && s.seq !== miSeq) {
    ({ mesa, ramas, puntas, turno, pases, fin, ronda, aviso } = s);
    jugadores = gente.map((p, i) => ({ nombre: p.n, color: p.c, foto: '', ...s.jug[i] }));
    const repartio = ronda !== rondaVista;
    rondaVista = ronda;
    nueva = !primera && !repartio && s.ultima ? { ...s.ultima } : null;
    ultima = s.ultima;
    if (nueva) sonido(+$('velocidad').value * 0.9);
    quitarCartel();
    pintar();
    if (repartio) animarReparto();
    if (s.textoCartel) cartelLocal(s.textoCartel);
  }
  vista();
}

// Cada teléfono ve solo sus fichas
function vista() {
  const i = miLugar(), meToca = i === turno && !fin;
  $('mano').innerHTML = '';
  $('ver').classList.add('oculto');
  $('reiniciar').classList.toggle('oculto', !soyAnfitrion);
  $('seguir').classList.toggle('oculto', !fin || !soyAnfitrion);
  $('seguir').textContent = jugadores.some(p => p.puntos >= 100) ? 'Nueva partida' : 'Siguiente ronda';
  $('pasar').classList.toggle('oculto', !meToca || jugadores[i].mano.some(sePuede));
  $('aviso').textContent = fin ? aviso : meToca ? 'Te toca' : 'Turno de ' + jugadores[turno].nombre;
  jugadores[i].mano.forEach((f, k) => {
    const b = dibujar(f, 'button');
    b.disabled = !meToca || !sePuede(f);
    b.onclick = () => elegir(k);
    $('mano').append(b);
  });
}

// Conexión con el juego que ya existe
const taparLocal = tapar, repartirLocal = repartir, jugarLocal = jugar, pintarLocal = pintar, cartelLocal = cartel;
const pasarLocal = $('pasar').onclick, seguirLocal = $('seguir').onclick, verLocal = $('ver').onclick;
const salirLocal = $('salir').onclick, reiniciarLocal = $('reiniciar').onclick;
tapar = () => enLinea ? pintar() : taparLocal();
pintar = () => {
  if (nueva) ultima = { quien: nueva.quien, vista: nueva.vista };
  pintarLocal();
};
cartel = t => { textoCartel = t; cartelLocal(t); };
repartir = () => { if (enLinea) { ronda++; ultima = null; } repartirLocal(); };
$('ver').onclick = () => { if (!enLinea) verLocal(); };

function mover(hacer) {
  textoCartel = '';
  hacer();
  if (!enLinea) return;
  if (fin) aviso = $('aviso').textContent;
  publicar();
}
jugar = (i, k) => mover(() => jugarLocal(i, k));
$('pasar').onclick = () => mover(pasarLocal);
$('seguir').onclick = () => mover(seguirLocal);
$('reiniciar').onclick = () => enLinea
  ? preguntar('¿Reiniciar la partida? Los puntos vuelven a 0.', () => mover(() => {
      jugadores.forEach(p => { p.puntos = 0; p.rondas = []; });
      repartir();
    }))
  : reiniciarLocal();
$('salir').onclick = () => enLinea
  ? preguntar('¿Salir de la sala?', () => location.reload())
  : salirLocal();

$('comenzar').onclick = () => {
  jugadores = gente.map(p => ({ nombre: p.n, color: p.c, foto: '', puntos: 0, rondas: [], mano: [] }));
  $('salaOnline').classList.add('oculto');
  $('inicio').classList.add('oculto');
  $('juego').classList.remove('oculto');
  mover(repartir);
  vista();
};
boton.onclick = () => $('salaOnline').classList.remove('oculto');
})();
