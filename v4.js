// Doble Tres 1.5 — Acerca de, Novedades, Cómo jugar ilustrado, iconos trazados y fichas oscuras.
(() => {
'use strict';
const leer = k => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } };
const poner = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
const trazo = d => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;

const css = document.createElement('style');
css.textContent = `
.ico{width:1.15em;height:1.15em;vertical-align:-.2em;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
#acerca,#cambios,#reglas{overflow:auto}
#acerca .panel,#cambios .panel,#reglas .panel{max-height:86vh;overflow-y:auto;width:min(94vw,420px)}
.texto15{text-align:left;font-size:14px;line-height:1.45;width:100%}
.texto15 h4{margin:14px 0 4px;color:#ffd43b}
.texto15 ul,.texto15 ol{padding-left:20px;margin:4px 0}
.contacto{display:flex;align-items:center;gap:10px;margin:8px 0;padding:11px 14px;border-radius:16px;border:1px solid #fff4;color:#fff;text-decoration:none;word-break:break-all}
.contacto .ico{width:24px;height:24px;flex:none}
.contacto img{width:26px;height:26px;flex:none}
.contacto.wa{background:#128c4a66;border-color:#3ddc84}
.dibujo{display:flex;flex-direction:column;align-items:center;gap:4px;margin:8px 0;padding:10px;border-radius:14px;background:#0005;border:1px solid #fff2}
.dibujo .linea{display:flex;align-items:center;justify-content:center;gap:4px;flex-wrap:wrap}
.dibujo .ficha{zoom:.8}
.dibujo small{text-align:center;opacity:.85}
.si{color:#69db7c;font-weight:700}.no{color:#ff8787;font-weight:700}

body.oscura .ficha,body.oscura #lienzo .ficha,body.oscura #mano .ficha,body.oscura button.ficha{background:linear-gradient(145deg,#2b2f38,#0b0d11 60%,#000)!important}
body.oscura #lienzo .ficha{box-shadow:0 0 0 1px #6b7280,0 3px 8px #000c!important}
body.oscura #mano .ficha:not(:disabled){box-shadow:0 0 0 2px #56b6ff,0 0 14px #56b6ff!important}
body.oscura .mitad+.mitad{border-top-color:#8b93a1}
body.oscura .ficha.acostada .mitad+.mitad{border-left-color:#8b93a1}
body.oscura .mitad i.p{background:#f8f9fa!important;box-shadow:none!important}`;
document.head.append(css);

// ---------- Fichas oscuras (la elección queda guardada) ----------
const tipo = $('tipoFicha');
tipo.insertAdjacentHTML('beforeend', '<option value="oscura">Oscura</option>');
const aplicar = v => ['clasica', 'oscura'].forEach(c => document.body.classList.toggle(c, v === c));
tipo.onchange = () => { poner('dt-ficha', tipo.value); aplicar(tipo.value); };
if (leer('dt-ficha')) { tipo.value = leer('dt-ficha'); aplicar(tipo.value); }

// ---------- Acerca de ----------
const CORREO = 'trexx04diego@gmail.com', NUMERO = '5359137845';
const sobre = trazo('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M4 7l8 6 8-6"/>');
const globo = trazo('<path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M8 9h8M8 12h5"/>');
$('acerca').querySelector('.panel').innerHTML = `<h3>Acerca de</h3><div class="texto15">
<p><b>Doble Tres</b> es un juego de dominó inventado entre amigos. La salida es siempre el doble 3 y de él nacen cuatro caminos.</p>
<p>Se puede jugar en el mismo teléfono, contra la IA o en línea, con chat, voz y avatar propio.</p>
<h4>Cómo se creó, paso a paso</h4>
<ol>
<li>La idea y las reglas propias: salir con el doble 3 y abrir cuatro caminos.</li>
<li>El juego base: reparto, turnos y puntos en el mismo teléfono.</li>
<li>Partidas en línea con salas y código.</li>
<li>Rivales de IA, perfiles, sonidos y estadísticas.</li>
<li>Cuenta para guardar los datos y avatar en 3D.</li>
<li>Diseño de cristal y pantalla de inicio nueva.</li>
<li>Opciones de partida, reloj, foto propia e invitaciones.</li>
<li>Juego guardado en el teléfono y fichas oscuras.</li>
</ol>
<h4>Contacto</h4>
<a class="contacto" href="mailto:${CORREO}">${sobre}<span>${CORREO}</span></a>
<a class="contacto wa" href="https://wa.me/${NUMERO}" target="_blank" rel="noopener">${globo}<span>WhatsApp: +53 5913 7845</span></a>
</div><small>Versión 1.7</small><button type="button">Cerrar</button>`;
$('acerca').querySelector('button').onclick = () => $('acerca').classList.add('oculto');
// Si subes un archivo whatsapp.png (icono oficial), se usa en el botón
const icono = new Image();
icono.alt = '';
icono.onload = () => $('acerca').querySelector('.wa .ico')?.replaceWith(icono);
icono.src = 'whatsapp.png';

// ---------- Novedades ----------
const HISTORIA = [
  ['1.7', ['Pantalla de acceso al abrir el juego, con tu cuenta sugerida.']],
  ['1.6', ['Chat nuevo con bienvenida y notas de voz.', 'El creador puede expulsar jugadores.', 'Quien sale o pierde la señal deja la sala; en partida la IA toma su puesto.']],
  ['1.5', ['Nombres para la IA en línea.', 'Contacto e historia del proyecto en Acerca de.', 'Cómo jugar con ejemplos ilustrados.', 'Iconos trazados y fichas oscuras.', 'El juego se guarda en el teléfono.']],
  ['1.4', ['Nombres para la IA.', 'Jugadores en línea e invitaciones por enlace.', 'Fichas animadas en el inicio y apartado Acerca de.']],
  ['1.3', ['Regla de empate y nueva pantalla de perfil.']],
  ['1.2', ['Sala online nueva, foto propia, regreso automático a tu partida y aviso de trampas.']],
  ['1.1', ['Nueva pantalla de inicio y mesa de cristal.', 'Mesa más grande, personajes, mensajes junto al jugador y persona de pie animada.', 'Fichas más sencillas y separadas.', 'Barra de acciones y mejoras del chat de voz.', 'La conexión en línea se recupera sola.']],
  ['1.0', ['Opciones de partida, límite de puntos y reloj de 10 segundos.', 'IA en línea y mezcla nueva.']],
  ['Beta 21', ['Avatar 3D y marcador ordenado por puntos.']],
  ['Beta 20', ['Tema de cristal.']],
  ['Beta 18', ['Nombre guardado y cuenta con correo y contraseña.']],
  ['Beta 14', ['Salas en línea, IA, perfiles, sonido, estadísticas e historial.']],
  ['0', ['El juego base: dominó Doble Tres en el mismo teléfono, con sus cuatro caminos.']]
];
$('cambios').querySelector('.panel').innerHTML = '<h3>Novedades</h3><div class="texto15">' +
  HISTORIA.map(([v, l]) => `<h4>Versión ${v}</h4><ul>${l.map(t => `<li>${t}</li>`).join('')}</ul>`).join('') +
  '</div><button type="button">Entendido</button>';
$('cambios').querySelector('button').onclick = () => $('cambios').classList.add('oculto');
document.querySelectorAll('#ajustes small').forEach(s => { if (/versión/i.test(s.textContent)) s.textContent = 'Doble Tres · versión 1.7'; });

// ---------- Cómo jugar con ejemplos ----------
const f = (a, b, acostada) => { const x = dibujar([a, b]); if (acostada) x.classList.add('acostada'); return x.outerHTML; };
const linea = (...x) => `<div class="linea">${x.join('')}</div>`;
const dibujo = (pie, ...filas) => `<div class="dibujo">${filas.join('')}<small>${pie}</small></div>`;
const si = '<span class="si">✓ Vale</span>', no = '<span class="no">✗ No vale</span>';
$('reglas').querySelector('.reglas').className = 'reglas texto15';
$('reglas').querySelector('.reglas').innerHTML = `
<h4>Objetivo</h4><p>Quedarte sin fichas, o con los menos puntos posibles. Quien llegue al límite de puntos (normalmente 100) pierde la partida.</p>
<h4>1. El reparto</h4><ul><li>2 jugadores: 14 fichas cada uno.</li><li>3 jugadores: 9 cada uno (se quita el doble 0).</li><li>4 jugadores: 7 cada uno.</li></ul>
<h4>2. La salida</h4><p>Sale quien tiene el doble 3. De él nacen cuatro caminos.</p>
${dibujo('Las cuatro puntas están en 3', f(3, 1), linea(f(5, 3, 1), f(3, 3), f(3, 2, 1)), f(3, 6))}
<h4>3. Cómo tirar</h4><p>Tu ficha debe coincidir con el número de la punta del camino.</p>
${dibujo(`La punta es 3: la 3-5 coincide ${si}`, linea(f(3, 3), '→', f(3, 5, 1)))}
${dibujo(`La punta es 3: la 2-4 no tiene 3 ${no}`, linea(f(3, 3), '✗', f(2, 4, 1)))}
<h4>4. La regla del doble</h4><p>Para seguir por un número, su doble ya tiene que estar en la mesa.</p>
${dibujo(`La punta es 5 y el doble 5 no ha salido: la 5-1 ${no}`, linea(f(3, 3), f(3, 5, 1), '✗', f(5, 1, 1)))}
${dibujo(`Primero se pone el doble 5 ${si}`, linea(f(3, 3), f(3, 5, 1), f(5, 5)))}
${dibujo(`Ahora sí entra la 5-1 ${si}`, linea(f(3, 3), f(3, 5, 1), f(5, 5), f(5, 1, 1)))}
<p>Con 3 jugadores no está el doble 0, así que por el 0 se tira normalmente.</p>
<h4>5. Si no llevas</h4><p>Las fichas que puedes jugar se ven resaltadas. Si no tienes ninguna, tu turno se salta.</p>
<h4>6. Fin de la ronda y puntos</h4><p>Termina cuando alguien se queda sin fichas o cuando nadie puede tirar (trancado). Se suman las fichas que les quedan a todos y ese total se lo anota quien tenga más puntos en la mano.</p>
${dibujo('Ana se quedó sin fichas. A Luis le quedan 9 puntos y a Rosa 4. Luis tiene más, así que se anota los 13.', linea('<b>Luis:</b>', f(6, 2, 1), f(1, 0, 1)), linea('<b>Rosa:</b>', f(3, 1, 1)))}
<p>Si hay empate en quién tiene más, el total se reparte en partes iguales.</p>`;

// ---------- Iconos trazados en lugar de emojis ----------
const persona = '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-9 15-9 16 0"/>';
const I = {
  '👥': '<circle cx="9" cy="8" r="3.500"/><path d="M2 20c1-8 13-8 14 0M16 5a3.500 3.500 0 010 7M18 15c3 1 4 2 4 5"/>',
  '🤖': '<rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 8V4M2 13v3M22 13v3M9 13h.01M15 13h.01"/>',
  'ℹ': '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h.01"/>',
  '⬅': '<path d="M20 12H4M10 6l-6 6 6 6"/>',
  '▶': '<path d="M7 4l13 8-13 8z"/>',
  '🔄': '<path d="M20 11a8 8 0 00-14-5L4 8M4 3v5h5M4 13a8 8 0 0014 5l2-2M20 21v-5h-5"/>',
  '🏠': '<path d="M3 11l9-8 9 8M5 10v10h14V10"/>',
  '🌐': '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c4 5 4 13 0 18-4-5-4-13 0-18z"/>',
  '📊': '<path d="M5 20v-7M12 20V4M19 20v-11"/>',
  '🎲': '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.500 8.500h.01M15.500 15.500h.01M12 12h.01"/>',
  '🎤': '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/>',
  '🔇': '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3M3 3l18 18"/>',
  '📵': '<path d="M3 15c5-6 13-6 18 0l-3 3-3-2v-3H9v3l-3 2zM4 4l16 6"/>',
  '💬': '<path d="M4 5h16v11H10l-5 4v-4H4z"/>',
  '⏱': '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',
  '⚠': '<path d="M12 3l10 18H2zM12 10v5M12 18h.01"/>',
  '👋': '<path d="M18 16V9a6 6 0 00-12 0v7l-2 2h16zM10 21h4"/>',
  '🧍': persona,
  '🟢': '<circle cx="12" cy="12" r="6" fill="#40c057" stroke="#40c057"/>'
};
const patron = new RegExp(`(${Object.keys(I).join('|')})\uFE0F?`, 'u');
// No se tocan las cajas de texto ni lo que escriben los jugadores
const zonas = 'button,.foto,.jug,.fila,#cartel,#aviso,#tabla';
const cambiar = nodo => {
  if (!nodo.isConnected || nodo.parentElement?.closest('svg,select,textarea,script,style') || !nodo.parentElement?.closest(zonas)) return;
  const m = patron.exec(nodo.data);
  if (!m) return;
  const resto = nodo.splitText(m.index);
  resto.data = resto.data.slice(m[0].length);
  const caja = document.createElement('span');
  caja.innerHTML = trazo(I[m[1]]);
  resto.before(caja.firstChild);
  cambiar(resto);
};
const revisar = raiz => {
  if (raiz.nodeType === 3) return cambiar(raiz);
  const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT), nodos = [];
  while (w.nextNode()) nodos.push(w.currentNode);
  nodos.forEach(cambiar);
};
revisar(document.body);
new MutationObserver(cambios => cambios.forEach(c => c.type === 'characterData' ? cambiar(c.target) : c.addedNodes.forEach(revisar)))
  .observe(document.body, { childList: true, characterData: true, subtree: true });
})();
