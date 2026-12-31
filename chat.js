// Doble Tres — chat de texto y voz para las salas online.
(() => {
'use strict';
const estilo = document.createElement('style');
estilo.textContent = `
#botonesChat{position:fixed;right:8px;bottom:8px;z-index:6;display:flex;gap:8px}
#botonesChat button{width:48px;height:48px;padding:0;border-radius:50%;font-size:20px;position:relative}
#botonesChat button.activo{background:#2b8a3e}
#globo{position:absolute;top:-4px;right:-4px;background:#e03131;border-radius:999px;font-size:11px;min-width:18px;line-height:18px}
body.enSala{padding-bottom:70px}
#chat{position:fixed;inset:0;z-index:9;display:flex;flex-direction:column;gap:8px;padding:max(10px,env(safe-area-inset-top)) 10px max(10px,env(safe-area-inset-bottom));background:radial-gradient(120% 60% at 100% 45%,#10306a88,transparent),radial-gradient(90% 50% at 90% 100%,#3a1a5a77,transparent),#060b18}
#chat.oculto{display:none}
#chat>*{width:100%;max-width:480px;margin:0 auto}
.cabeza{display:flex;align-items:center;gap:10px}
.cabeza b{flex:1;text-align:left;font-size:17px}
body #chat button:not(.ficha){flex:none;margin:0;padding:0;width:42px;height:42px;border-radius:50%!important;display:flex;align-items:center;justify-content:center;background:#16213a!important;border:1px solid #ffffff22!important;box-shadow:none!important;color:#fff;font-size:18px}
body #chat button.cerrarX{position:static;margin:0}
body #chat button#grabar{width:48px;height:48px;background:#2f6bf0!important;box-shadow:0 0 16px #2f6bf0aa!important}
body #chat button#grabar.grabando{background:#e03131!important;box-shadow:0 0 18px #e03131!important}
#mensajes{flex:1;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:10px;font-size:15px;text-align:left}
.bienvenida{display:flex;align-items:center;gap:12px;padding:12px 16px;border-radius:18px;background:#121b30;border:1px solid #ffffff1f}
.bienvenida svg{width:34px;height:34px;flex:none;fill:none;stroke:#dbe4ff;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
.bienvenida b{display:block}.bienvenida span{opacity:.7;font-size:13px}
.msg{display:flex;align-items:flex-end;gap:8px;align-self:flex-start;max-width:86%}
.msg.mio{align-self:flex-end;flex-direction:row-reverse}
.cara{width:40px;height:40px;flex:none;border-radius:50%;background:#1c2942 center/cover;border:2px solid #51cf66;display:flex;align-items:center;justify-content:center;font-weight:800}
.mio .cara{border-color:#4dabf7;box-shadow:0 0 10px #4dabf7aa}
.burbuja{min-width:0;padding:8px 14px 6px;border-radius:18px 18px 18px 4px;background:#121b30;border:1px solid #ffffff22;overflow-wrap:anywhere}
.mio .burbuja{background:#132a55;border-color:#4dabf755;border-radius:18px 18px 4px 18px}
.burbuja b{display:block;font-size:13px;color:#69db7c}.mio .burbuja b{color:#4dc4ff}
.burbuja time{display:block;text-align:right;font-size:11px;opacity:.6;margin-top:2px}
.nota{display:flex;align-items:center;gap:10px;padding:4px 0}
body #chat .nota button:not(.ficha){background:#37b27a!important}
body #chat .mio .nota button:not(.ficha){background:#2f6bf0!important}
.ondas{display:flex;align-items:center;gap:2px;height:30px}
.ondas i{width:3px;border-radius:2px;background:#ffffff66}
.ondas i.ya{background:#fff}
.nota small{opacity:.8}
.nuevos{display:flex;align-items:center;gap:8px;font-size:12px;opacity:.8}
.nuevos::before,.nuevos::after{content:'';flex:1;height:1px;background:#ffffff33}
#rapidos{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}
#rapidos.oculto{display:none}
body #chat #rapidos button:not(.ficha){width:auto;min-width:42px;padding:0 14px;border-radius:999px!important;font-size:15px}
#estadoChat{text-align:center;font-size:12px;min-height:15px;color:#ffd43b}
#formChat{display:flex;align-items:center;gap:6px;padding:6px;border-radius:999px;background:#0f172b;border:1px solid #ffffff1f}
#formChat input{flex:1;min-width:0;height:44px;border-radius:999px;font-size:16px;text-align:left;padding:0 16px}`;
document.head.append(estilo);
document.body.insertAdjacentHTML('beforeend', `
<div id="botonesChat" class="oculto">
  <button id="colgar" class="oculto" aria-label="Salir de la voz">📵</button>
  <button id="micro" aria-label="Hablar en vivo">🎤</button>
  <button id="abrirChat" aria-label="Mensajes">💬<span id="globo" class="oculto"></span></button>
</div>
<div id="chat" class="oculto">
  <div class="cabeza"><b>Chat de la sala</b><button type="button" class="cerrarX" aria-label="Cerrar">✕</button></div>
  <div id="mensajes"></div>
  <div id="estadoChat" role="status"></div>
  <div id="rapidos" class="oculto"></div>
  <form id="formChat">
    <button type="button" id="masChat" aria-label="Frases rápidas">＋</button>
    <input type="text" id="texto" maxlength="120" placeholder="Escribe un mensaje..." autocomplete="off">
    <button type="button" id="caritas" aria-label="Emojis">☺</button>
    <button type="button" id="grabar" aria-label="Grabar nota de voz"></button>
  </form>
</div>`);
const dibujoMicro = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/></svg>';
const dibujoEnviar = '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M3 20l19-8L3 4v6l12 2-12 2z"/></svg>';

let S = null, apagar = [], sinLeer = 0;
const ref = ruta => S.F.ref(S.db, 'salas/' + S.codigo + '/' + ruta);

// ---------- Mensajes ----------
function globo() { $('globo').textContent = sinLeer; $('globo').classList.toggle('oculto', !sinLeer); }
const hora = h => new Date(h || Date.now()).toLocaleTimeString('es', { hour: 'numeric', minute: '2-digit' });
const audioOk = a => typeof a === 'string' && a.length < 700000 && /^data:audio\/(mp4|webm|ogg)[^,]*;base64,[A-Za-z0-9+/=]+$/.test(a);
const estadoChat = t => $('estadoChat').textContent = t;
let sonando = null, separador = false;
function bienvenida() {
  $('mensajes').innerHTML = '<div class="bienvenida"><svg viewBox="0 0 24 24"><path d="M3 10v4h4l10 5V5L7 10zM7 14l2 6h3l-2-5M20 9l2-1M20 12h2M20 15l2 1"/></svg><div><b>Bienvenido a Doble Tres</b><span>¡Que empiece la partida!</span></div></div>';
  separador = false;
}
function cara(m) {
  const d = document.createElement('div'), p = window.DT_GENTE?.()?.gente.find(x => x.id === m.de);
  d.className = 'cara';
  const img = p && (window.DT_FOTO?.(p.f) || window.DT_CARA?.(p.av || '0,3,3,0,2,2,2'));
  if (img) d.style.backgroundImage = `url(${img})`; else d.textContent = String(m.n || '?')[0].toUpperCase();
  return d;
}
function reproductor(m) {
  const caja = document.createElement('div'), b = document.createElement('button'), ondas = document.createElement('span'), dur = document.createElement('small');
  caja.className = 'nota'; ondas.className = 'ondas';
  b.type = 'button'; b.textContent = '▶'; b.setAttribute('aria-label', 'Escuchar nota de voz');
  const barras = [...Array(22)].map((_, i) => { const x = document.createElement('i'); x.style.height = 6 + (m.a.charCodeAt(m.a.length - 8 - i * 37 & 1023) % 22) + 'px'; return x; });
  ondas.append(...barras);
  const s = Math.min(30, Math.max(1, Math.round(+m.d) || 1));
  dur.textContent = '0:' + String(s).padStart(2, '0');
  const audio = new Audio(m.a);
  const parar = () => { b.textContent = '▶'; barras.forEach(x => x.classList.remove('ya')); };
  audio.onended = audio.onpause = parar;
  audio.ontimeupdate = () => { const n = Math.ceil(audio.currentTime / s * barras.length); barras.forEach((x, i) => x.classList.toggle('ya', i < n)); };
  b.onclick = () => {
    if (!audio.paused) return audio.pause();
    sonando?.pause(); sonando = audio; audio.currentTime = 0; b.textContent = '❚❚';
    audio.play().catch(() => { parar(); estadoChat('Este teléfono no puede reproducir esa nota.'); });
  };
  caja.append(b, ondas, dur);
  return caja;
}
function mostrar(m, nuevo) {
  if (!m || typeof m.t !== 'string') return;
  const mio = m.de === S.miId;
  if (nuevo && !mio && !separador) {
    separador = true;
    $('mensajes').insertAdjacentHTML('beforeend', '<div class="nuevos">Nuevo mensaje</div>');
  }
  const fila = document.createElement('div'), g = document.createElement('div'), b = document.createElement('b'), t = document.createElement('time');
  fila.className = 'msg' + (mio ? ' mio' : ''); g.className = 'burbuja';
  b.textContent = String(m.n).slice(0, 15);
  t.textContent = hora(m.h);
  g.append(b, audioOk(m.a) ? reproductor(m) : m.t.slice(0, 120), t);
  fila.append(cara(m), g);
  $('mensajes').append(fila);
  $('mensajes').scrollTop = $('mensajes').scrollHeight;
  if (nuevo && !mio && $('chat').classList.contains('oculto')) { sinLeer++; globo(); }
  if (nuevo) document.dispatchEvent(new CustomEvent('dt-mensaje', { detail: m }));
}
function enviar(texto, nota) {
  const t = texto.trim().slice(0, 120);
  if (!S || !t) return;
  S.F.set(S.F.push(ref('chat')), { de: S.miId, n: S.nombre(), c: S.color(), t, h: Date.now(), ...nota })
    .then(() => estadoChat(''))
    .catch(() => estadoChat('No se envió el mensaje.'));
}

// ---------- Notas de voz (máximo 30 segundos) ----------
let grabador = null, pidiendo = false;
const boton = () => {
  const escribiendo = !grabador && $('texto').value.trim();
  $('grabar').innerHTML = escribiendo || grabador ? dibujoEnviar : dibujoMicro;
  $('grabar').classList.toggle('grabando', !!grabador);
  $('grabar').setAttribute('aria-label', escribiendo ? 'Enviar mensaje' : grabador ? 'Enviar nota de voz' : 'Grabar nota de voz');
};
async function grabar() {
  if (!navigator.mediaDevices || !window.MediaRecorder) return estadoChat('Este navegador no permite notas de voz.');
  const sala = S;
  let pista;
  try { pista = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
  catch (e) { return estadoChat('Debes permitir el micrófono.'); }
  const soltar = () => pista.getTracks().forEach(t => t.stop());
  if (S !== sala || $('chat').classList.contains('oculto')) return soltar();
  const tipo = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].find(x => MediaRecorder.isTypeSupported(x));
  const r = new MediaRecorder(pista, { ...(tipo && { mimeType: tipo }), audioBitsPerSecond: 24000 });
  const trozos = [], inicio = Date.now();
  const reloj = setInterval(() => {
    const s = Math.floor((Date.now() - inicio) / 1000);
    estadoChat(`Grabando 0:${String(s).padStart(2, '0')} · toca el botón rojo para enviar`);
    if (s >= 30) r.stop();
  }, 250);
  r.ondataavailable = e => trozos.push(e.data);
  r.onstop = () => {
    clearInterval(reloj); soltar(); grabador = null; boton(); estadoChat('');
    const dur = Math.round((Date.now() - inicio) / 1000);
    if (r.cancelada || S !== sala || dur < 1) return;
    const lector = new FileReader();
    lector.onload = () => audioOk(lector.result) && S === sala ? (estadoChat('Enviando…'), enviar('Nota de voz', { a: lector.result, d: Math.min(dur, 30) })) : estadoChat('No se pudo preparar la nota.');
    lector.readAsDataURL(new Blob(trozos, { type: (r.mimeType || tipo).split(';')[0] }));
  };
  grabador = r; r.start(); boton();
}
const cancelarNota = () => { if (grabador) { grabador.cancelada = true; grabador.stop(); } };
$('grabar').onclick = async () => {
  if (grabador) return grabador.stop();
  if ($('texto').value.trim()) return $('formChat').requestSubmit();
  if (pidiendo || !S) return;
  pidiendo = true;
  try { await grabar(); } finally { pidiendo = false; }
};
$('texto').oninput = boton;
$('formChat').onsubmit = e => { e.preventDefault(); enviar($('texto').value); $('texto').value = ''; boton(); };
boton();

// ---------- Frases rápidas y emojis ----------
function panelRapido(lista, alTocar, nombre) {
  const caja = $('rapidos'), abierto = !caja.classList.contains('oculto') && caja.dataset.tipo === nombre;
  caja.dataset.tipo = nombre;
  caja.replaceChildren(...lista.map(t => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = t; b.onclick = () => { alTocar(t); caja.classList.add('oculto'); };
    return b;
  }));
  caja.classList.toggle('oculto', abierto);
}
$('masChat').onclick = () => panelRapido(['¡Buena!', 'Apúrate', 'Paso', 'Te toca', '¡Otra partida!'], enviar, 'frases');
$('caritas').onclick = () => panelRapido(['👍', '😂', '😮', '💪', '🔥', '😎', '😢', '👏'], t => { $('texto').value = ($('texto').value + t).slice(0, 120); boton(); }, 'emojis');

const cerrarChat = () => { cancelarNota(); sonando?.pause(); $('chat').classList.add('oculto'); $('rapidos').classList.add('oculto'); };
$('chat').querySelector('.cerrarX').onclick = cerrarChat;
$('abrirChat').onclick = () => { $('chat').classList.remove('oculto'); sinLeer = 0; globo(); $('mensajes').scrollTop = $('mensajes').scrollHeight; };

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
  cerrarChat(); bienvenida(); estadoChat('');
  $('botonesChat').classList.add('oculto');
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
