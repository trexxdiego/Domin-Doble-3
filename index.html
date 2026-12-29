// Doble Tres - Beta 13. Se carga después de online.js
(() => {
const leer = () => { try { return JSON.parse(localStorage.getItem('dt13')) || {}; } catch (e) { return {}; } };
const datos = { stats: {}, historial: [], perfiles: [], sonido: true, ...leer() };
const guardar = () => { try { localStorage.setItem('dt13', JSON.stringify(datos)); } catch (e) {} };
const limpio = t => String(t).replace(/[<>&"]/g, '');

const estilo = document.createElement('style');
estilo.textContent = `
body{max-width:760px;margin:0 auto;min-height:100vh}
#inicio,#tabla .pt{animation:entra .35s ease-out}
#inicio{background:#ffffff14;border:1px solid #ffffff38;border-radius:26px;padding:12px;backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px)}
#mesa{background-image:radial-gradient(ellipse at center,#ffffff26,transparent 60%,#0007)!important;border:10px solid #6b3f1d;box-shadow:inset 0 0 0 2px #d9a066,inset 0 0 40px #000a,0 14px 28px #0009}
#lienzo .ficha{box-shadow:inset 0 0 0 1px #fff,0 2px 0 #d8d2c0,0 4px 0 #b7b09d,0 10px 12px #0009}
#mano .ficha{transition:transform .15s}
#mano .ficha:not(:disabled){animation:brilla 1.4s ease-in-out infinite}
#mano .ficha:not(:disabled):active{transform:translateY(-10px) scale(1.1)}
.jug.turno .foto{animation:pulso 1.1s ease-in-out infinite}
.fila-jug{flex-wrap:wrap}.fila-jug select{font-size:13px;padding:6px}
.resultado{width:100%;border-collapse:collapse;font-size:14px}.resultado td,.resultado th{padding:5px;border-bottom:1px solid #fff3}
.panel{max-width:460px;max-height:86vh;overflow:auto;animation:entra .3s ease-out}
@media(min-width:700px){#mesa{height:560px}}
@keyframes entra{from{opacity:0;transform:translateY(12px)}}
@keyframes pulso{50%{transform:scale(1.14)}}
@keyframes brilla{50%{filter:drop-shadow(0 0 9px #ffd43b)}}
@media(prefers-reduced-motion:reduce){*{animation:none!important}}`;
document.head.append(estilo);
document.querySelector('#juego .marca small').textContent = 'Beta 13';

// Ventana para resultados y estadísticas
function ventana(html) {
  const v = document.createElement('div');
  v.className = 'modal';
  v.id = 'ventana';
  v.innerHTML = `<div class="panel">${html}<button>Continuar</button></div>`;
  if ($('ventana')) $('ventana').remove();
  v.querySelector('button').onclick = () => v.remove();
  document.body.append(v);
}

// Sonido configurable
const sonidoLocal = sonido;
sonido = espera => { if (datos.sonido) sonidoLocal(espera); };
const caja = document.createElement('label');
caja.innerHTML = 'Sonido <input type="checkbox">';
caja.firstElementChild.checked = datos.sonido;
caja.firstElementChild.onchange = e => { datos.sonido = e.target.checked; guardar(); };
$('cerrar').before(caja);

// Perfiles guardados y selector de IA
function preparar() {
  document.querySelectorAll('.fila-jug').forEach((f, i) => {
    const [foto, nombre, color] = f.querySelectorAll('input');
    const circulo = f.querySelector('.foto'), p = datos.perfiles[i] || {};
    if (p.nombre) nombre.value = p.nombre;
    if (p.color) { color.value = p.color; circulo.style.borderColor = p.color; }
    if (p.avatar) circulo.style.backgroundImage = `url(${p.avatar})`;
    const s = document.createElement('select');
    s.innerHTML = '<option value="">Persona</option><option value="1">IA fácil</option><option value="2">IA media</option><option value="3">IA difícil</option>';
    f.append(s);
    const alElegir = foto.onchange;
    foto.onchange = e => {
      alElegir(e);
      if (!e.target.files[0]) return;
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas'), lado = Math.min(img.width, img.height);
        c.width = c.height = 96;
        c.getContext('2d').drawImage(img, (img.width - lado) / 2, (img.height - lado) / 2, lado, lado, 0, 0, 96, 96);
        datos.perfiles[i] = { ...datos.perfiles[i], avatar: c.toDataURL('image/jpeg', .8) };
        guardar();
      };
      img.src = URL.createObjectURL(e.target.files[0]);
    };
  });
}
$('cuantos').onchange = () => { formulario(); preparar(); };
preparar();

const empezarLocal = $('empezar').onclick;
$('empezar').onclick = () => {
  const filas = [...document.querySelectorAll('.fila-jug')];
  empezarLocal();
  filas.forEach((f, i) => {
    const p = jugadores[i];
    p.ia = +f.querySelector('select').value;
    datos.perfiles[i] = { ...datos.perfiles[i], nombre: f.querySelector('[type=text]').value, color: p.color };
    if (!p.foto) p.foto = datos.perfiles[i].avatar || '';
  });
  guardar();
  turnoNuevo();
};

// Inteligencia artificial
let reloj = null;
function turnoNuevo() {
  clearTimeout(reloj);
  const p = jugadores[turno];
  if (fin || !p || p.ia === undefined) return; // en línea no se usa
  const personas = jugadores.filter(j => !j.ia).length;
  if (p.ia) {
    $('mano').innerHTML = '';
    $('ver').classList.add('oculto');
    $('pasar').classList.add('oculto');
    $('aviso').textContent = p.nombre + ' está pensando...';
    reloj = setTimeout(jugarIA, 1300);
  } else if (personas === 1) {
    $('mano').innerHTML = '';
    $('ver').classList.add('oculto');
    verLocal();
  }
}
function jugarIA() {
  if ($('juego').classList.contains('oculto') || fin || !jugadores[turno].ia) return;
  if ($('reparto') || $('ventana') || !$('confirmar').classList.contains('oculto')) {
    reloj = setTimeout(jugarIA, 700);
    return;
  }
  const p = jugadores[turno], opciones = [];
  p.mano.forEach((f, i) => lados(f).forEach(k => opciones.push({ f, i, k })));
  if (!opciones.length) return $('pasar').onclick();
  const nota = ({ f, i, k }) => {
    if (p.ia === 1) return Math.random();
    const doble = f[0] === f[1], suma = f[0] + f[1] + (doble ? 6 : 0);
    if (p.ia === 2 || k < 0) return suma;
    const punta = f[0] === puntas[k] ? f[1] : f[0];
    const mias = p.mano.filter((g, x) => x !== i && g.includes(punta)).length;
    const vistas = mesa.filter(g => g.includes(punta)).length;
    const rivales = hayDoble(punta) || doble ? Math.max(0, 7 - vistas - mias) : 0;
    return suma + mias * 4 - rivales * 1.5;
  };
  const mejor = opciones.map(o => ({ ...o, n: nota(o) })).sort((a, b) => b.n - a.n)[0];
  jugar(mejor.i, mejor.k);
}
const verLocal = $('ver').onclick;
$('ver').onclick = () => { if (!jugadores[turno].ia) verLocal(); };
const taparLocal = tapar;
tapar = () => { taparLocal(); setTimeout(turnoNuevo, 0); };

// Resultados de la ronda, estadísticas e historial
let mostrado = false;
const pintarLocal = pintar;
pintar = () => {
  pintarLocal();
  if (!fin) { mostrado = false; return; }
  if (mostrado) return;
  mostrado = true;
  const perdedor = jugadores.find(p => p.puntos >= 100);
  const filas = jugadores.map(p => `<tr><td>${limpio(p.nombre)}</td><td>${p.mano.reduce((s, f) => s + f[0] + f[1], 0)}</td><td>+${p.rondas[p.rondas.length - 1]}</td><td><b>${p.puntos}</b></td></tr>`).join('');
  if (perdedor) anotar(perdedor);
  setTimeout(() => ventana(`<h3>${perdedor ? limpio(perdedor.nombre) + ' pierde la partida' : 'Fin de la ronda'}</h3>
    <table class="resultado"><tr><th>Jugador</th><th>En mano</th><th>Suma</th><th>Total</th></tr>${filas}</table>`), 900);
};
function anotar(perdedor) {
  const marcador = jugadores.map(p => `${limpio(p.nombre)} ${p.puntos}`).join(', ');
  if (datos.historial[0] && datos.historial[0].marcador === marcador) return;
  jugadores.filter(p => !p.ia).forEach(p => {
    const e = datos.stats[limpio(p.nombre)] || { partidas: 0, ganadas: 0, perdidas: 0 };
    e.partidas++;
    p === perdedor ? e.perdidas++ : e.ganadas++;
    datos.stats[limpio(p.nombre)] = e;
  });
  datos.historial.unshift({ fecha: new Date().toLocaleDateString('es'), perdio: limpio(perdedor.nombre), marcador });
  datos.historial.length = Math.min(datos.historial.length, 20);
  guardar();
}
const ver = document.createElement('button');
ver.textContent = '📊 Estadísticas';
ver.onclick = () => ventana(`<h3>Estadísticas</h3><table class="resultado"><tr><th>Nombre</th><th>Partidas</th><th>Victorias</th><th>Derrotas</th></tr>
  ${Object.entries(datos.stats).map(([n, e]) => `<tr><td>${n}</td><td>${e.partidas}</td><td>${e.ganadas}</td><td>${e.perdidas}</td></tr>`).join('')}</table>
  <h3>Historial</h3>${datos.historial.map(h => `<p>${h.fecha}: perdió ${h.perdio}<br><small>${h.marcador}</small></p>`).join('') || '<p>Termina una partida para verla aquí.</p>'}`);
$('empezar').parentElement.append(ver);

// Volver a la última sala online
if ($('verCodigo')) {
  new MutationObserver(() => { datos.sala = $('verCodigo').textContent; guardar(); })
    .observe($('verCodigo'), { childList: true });
  if (datos.sala) {
    const volver = document.createElement('button');
    volver.textContent = '↩️ Volver a la sala ' + datos.sala;
    volver.onclick = () => { $('online').onclick(); $('codigo').value = datos.sala; $('entrar').onclick(); };
    $('empezar').parentElement.append(volver);
  }
}
})();
