// Doble Tres — chat de texto y voz para las salas online.
(() => {
'use strict';
const estilo = document.createElement('style');
estilo.textContent = `
#botonesChat{position:fixed;right:8px;bottom:8px;z-index:6;display:flex;gap:8px}
#botonesChat button{width:48px;height:48px;padding:0;border-radius:50%;font-size:20px;position:relative}
#botonesChat button.activo{background:#2b8a3e}
#globo{position:absolute;top:-4px;right:-4px;background:#e03131;border-radius:999px;font-size:11px;min-width:18px;line-height:18px}
#chat{position:fixed;left:8px;right:8px;bottom:64px;z-index:7;max-width:440px;margin:0 auto;background:#10291ee8;border:1px solid #ffffff40;border-radius:18px;padding:10px}
#mensajes{height:34vh;overflow-y:auto;text-align:left;font-size:14px}
#mensajes p{margin:4px 0;overflow-wrap:anywhere}
#rapidos{display:flex;gap:4px;overflow-x:auto;margin:6px 0}
#rapidos button{padding:4px 10px;font-size:13px;white-space:nowrap}
#formChat{display:flex;gap:6px}
#formChat input{flex:1;min-width:0}
body.enSala{padding-bottom:70px}`;
document.head.append(estilo);
document.body.insertAdjacentHTML('beforeend', `
<div id="botonesChat" class="oculto">
  <button id="colgar" class="oculto" aria-label="Salir de la voz">📵</button>
  <button id="micro" aria-label="Hablar">🎤</button>
  <button id="abrirChat" aria-label="Mensajes">💬<span id="globo" class="oculto"></span></button>
</div>
<div id="chat" class="oculto">
  <div id="mensajes"></div>
  <div id="rapidos"></div>
  <form id="formChat"><input type="text" id="texto" maxlength="120" placeholder="Escribe un mensaje" autocomplete="off"><button>Enviar</button></form>
</div>`);

let S = null, apagar = [], sinLeer = 0;
const ref = ruta => S.F.ref(S.db, 'salas/' + S.codigo + '/' + ruta);

// ---------- Mensajes ----------
function globo() { $('globo').textContent = sinLeer; $('globo').classList.toggle('oculto', !sinLeer); }
function mostrar(m, nuevo) {
  if (!m || typeof m.t !== 'string') return;
  const p = document.createElement('p'), b = document.createElement('b');
  b.textContent = String(m.n).slice(0, 12) + ': ';
  b.style.color = /^#[0-9a-f]{6}$/i.test(m.c) ? m.c : '#ffd43b';
  b.style.textShadow = '0 0 2px #fff';
  p.append(b, m.t.slice(0, 120));
  $('mensajes').append(p);
  $('mensajes').scrollTop = $('mensajes').scrollHeight;
  if (nuevo && m.de !== S.miId && $('chat').classList.contains('oculto')) {
    sinLeer++; globo();
  }
  if (nuevo) document.dispatchEvent(new CustomEvent('dt-mensaje', { detail: m }));
}
function enviar(texto) {
  const t = texto.trim().slice(0, 120);
  if (!S || !t) return;
  S.F.set(S.F.push(ref('chat')), { de: S.miId, n: S.nombre(), c: S.color(), t, h: Date.now() })
    .catch(() => cartel('No se envió el mensaje.'));
}
$('formChat').onsubmit = e => { e.preventDefault(); enviar($('texto').value); $('texto').value = ''; };
['👍', '😂', '😮', '¡Buena!', 'Apúrate', 'Paso'].forEach(t => {
  const b = document.createElement('button');
  b.type = 'button'; b.textContent = t; b.onclick = () => enviar(t);
  $('rapidos').append(b);
});
$('abrirChat').onclick = () => { $('chat').classList.toggle('oculto'); sinLeer = 0; globo(); };

// ---------- Voz (directa entre teléfonos; Firebase solo los presenta) ----------
let micro = null, miSesion = '', pares = {}, apagarVoz = [];
// TURN: retransmite la voz cuando los teléfonos no pueden conectarse directo (datos móviles).
// Pega aquí tus credenciales: [{ urls: 'turn:SERVIDOR:3478', username: 'USUARIO', credential: 'CLAVE' }]
const TURN = [{
  urls: ['turn:global.relay.metered.ca:80', 'turn:global.relay.metered.ca:80?transport=tcp',
    'turn:global.relay.metered.ca:443', 'turns:global.relay.metered.ca:443?transport=tcp'],
  username: 'e59f0789061e516497edf983',
  credential: 'tGC34X06FdJD6iAq'
}];
const ICE = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, ...TURN] };
// Si el teléfono bloqueó el audio, se reintenta con el siguiente toque
document.addEventListener('pointerdown', () => Object.values(pares).forEach(p => { if (p.audio.srcObject && p.audio.paused) p.audio.play().catch(() => {}); }));

function cerrarPar(id) {
  const p = pares[id];
  if (!p) return;
  p.pc.close(); p.audio.remove(); delete pares[id];
}
function senal(id, datos) {
  if (!S || !pares[id]) return;
  S.F.set(S.F.push(ref('senal/' + id)), { de: S.miId, s: miSesion, para: pares[id].sesion, d: JSON.stringify(datos) }).catch(() => {});
}
function crearPar(id, sesion) {
  cerrarPar(id);
  const pc = new RTCPeerConnection(ICE), audio = document.createElement('audio');
  audio.autoplay = true; audio.setAttribute('playsinline', ''); document.body.append(audio);
  const p = pares[id] = { pc, audio, sesion, cola: Promise.resolve(), pendientes: [] };
  micro.getTracks().forEach(t => pc.addTrack(t, micro));
  pc.ontrack = e => { audio.srcObject = e.streams[0]; const r = audio.play(); if (r) r.catch(() => {}); };
  pc.onicecandidate = e => { if (e.candidate) senal(id, { ice: e.candidate }); };
  pc.onconnectionstatechange = () => {
    if (pc.connectionState === 'connected') cartel('Voz conectada.');
    if (pc.connectionState !== 'failed') return;
    cartel('La voz no pudo conectar' + (TURN.length ? '.' : ': falta un servidor TURN.'));
    if (S && S.miId < id && !p.reintento) {
      p.reintento = true;
      p.cola = p.cola.then(async () => { await pc.setLocalDescription(await pc.createOffer({ iceRestart: true })); senal(id, { sdp: pc.localDescription }); }).catch(e => console.warn('voz', e));
    }
  };
  return p;
}
async function recibirSenal(m) {
  if (!micro || !m || m.para !== miSesion) return;
  let p = pares[m.de];
  if (!p || p.sesion !== m.s) p = crearPar(m.de, m.s);
  // En orden, una señal detrás de otra
  p.cola = p.cola.then(async () => {
    const d = JSON.parse(m.d), pc = p.pc;
    if (d.sdp) {
      await pc.setRemoteDescription(d.sdp);
      for (const c of p.pendientes.splice(0)) await pc.addIceCandidate(c);
      if (d.sdp.type === 'offer') { await pc.setLocalDescription(await pc.createAnswer()); senal(m.de, { sdp: pc.localDescription }); }
    } else if (d.ice) {
      if (pc.remoteDescription) await pc.addIceCandidate(d.ice); else p.pendientes.push(d.ice);
    }
  }).catch(e => console.warn('voz', e));
}
function botonVoz() {
  const hablando = micro && micro.getAudioTracks()[0].enabled;
  $('micro').textContent = micro && !hablando ? '🔇' : '🎤';
  $('micro').classList.toggle('activo', !!hablando);
  $('colgar').classList.toggle('oculto', !micro);
}
let entrando = false;
async function entrarVoz() {
  const sala = S;
  if (!navigator.mediaDevices || !window.RTCPeerConnection) return cartel('Este navegador no permite voz.');
  let pista;
  try { pista = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
  catch (e) { return cartel('Debes permitir el micrófono.'); }
  if (S !== sala) return pista.getTracks().forEach(t => t.stop());
  micro = pista;
  miSesion = Math.random().toString(36).slice(2, 10);
  botonVoz();
  try {
    const { F } = S;
    await F.remove(ref('senal/' + S.miId));
    apagarVoz.push(F.onChildAdded(ref('senal/' + S.miId), snap => { recibirSenal(snap.val()); F.remove(snap.ref); }));
    const anunciar = async () => { await F.onDisconnect(ref('voz/' + S.miId)).remove(); await F.set(ref('voz/' + S.miId), miSesion); };
    await anunciar();
    // Si se cae la señal, volver a anunciarse
    apagarVoz.push(F.onValue(F.ref(S.db, '.info/connected'), s => { if (s.val() && micro) anunciar().catch(() => {}); }));
    apagarVoz.push(F.onValue(ref('voz'), snap => {
      const gente = snap.val() || {};
      Object.keys(pares).forEach(id => { if (gente[id] !== pares[id].sesion) cerrarPar(id); });
      Object.entries(gente).forEach(([id, sesion]) => {
        if (id === S.miId || pares[id]) return;
        const p = crearPar(id, sesion);
        // Solo uno de los dos hace la llamada
        if (S.miId < id) p.cola = p.cola.then(async () => { await p.pc.setLocalDescription(await p.pc.createOffer()); senal(id, { sdp: p.pc.localDescription }); });
      });
    }));
    cartel('Voz activada. Toca 🎤 para silenciarte.');
  } catch (e) { salirVoz(); cartel('No se pudo activar la voz.'); }
}
function salirVoz() {
  apagarVoz.splice(0).forEach(f => f());
  Object.keys(pares).forEach(cerrarPar);
  if (micro) {
    micro.getTracks().forEach(t => t.stop());
    if (S) S.F.remove(ref('voz/' + S.miId)).catch(() => {});
  }
  micro = null; botonVoz();
}
$('micro').onclick = async () => {
  if (!S) return;
  if (micro) { const t = micro.getAudioTracks()[0]; t.enabled = !t.enabled; return botonVoz(); }
  if (entrando) return;
  entrando = true;
  try { await entrarVoz(); } finally { entrando = false; }
};
$('colgar').onclick = salirVoz;

// ---------- Entrar y salir de la sala ----------
function salir() {
  salirVoz();
  apagar.splice(0).forEach(f => f());
  S = null; sinLeer = 0; globo();
  $('mensajes').innerHTML = '';
  $('chat').classList.add('oculto'); $('botonesChat').classList.add('oculto');
  document.body.classList.remove('enSala');
}
document.addEventListener('dt-sala', () => {
  const nueva = window.DT_SALA;
  if (S && S.codigo === nueva.codigo) return;
  salir();
  S = nueva;
  $('botonesChat').classList.remove('oculto');
  document.body.classList.add('enSala');
  const desde = Date.now();
  apagar.push(S.F.onChildAdded(S.F.query(ref('chat'), S.F.limitToLast(30)),
    snap => { const m = snap.val(); mostrar(m, m && m.h > desde); }));
});
document.addEventListener('dt-fuera', salir);
})();
