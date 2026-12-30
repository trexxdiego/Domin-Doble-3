// Doble Tres Beta 20 — avatar 3D y marcador por puntos.
(() => {
'use strict';
// Marcador: primero quien tiene más puntos
const pintarOrden = pintar;
pintar = () => {
  pintarOrden();
  const t = $('tabla');
  [...t.children].map((el, i) => [el, jugadores[i].puntos]).sort((a, b) => b[1] - a[1]).forEach(([el]) => t.append(el));
};

const PIEL = ['#ffdcc2', '#f0c29b', '#d39a6a', '#a86f45', '#70462b', '#4a2d1d'];
const PELO = ['#17120f', '#4a2b18', '#8a5a2b', '#d9b15c', '#b5432a', '#c9c9cf', '#7a3fc4', '#2674d9'];
const ROPA = ['#e63946', '#1d6fe0', '#2a9d5b', '#f4a300', '#7b4fd0', '#ec5fa0', '#eef0f4', '#22252e'];
const PEINADOS = [['Calvo', 'Corto', 'Copete', 'Afro', 'Puntas', 'Largo'], ['Largo', 'Melena', 'Cola', 'Moño', 'Afro', 'Corto']];
const PRENDAS = [['Camiseta', 'Camisa', 'Sudadera', 'Chaqueta', 'Traje'], ['Camiseta', 'Blusa', 'Sudadera', 'Chaqueta', 'Vestido']];
const ACC = [['Nada', 'Lentes', 'Gorra', 'Barba'], ['Nada', 'Lentes', 'Gorra', 'Aretes']];
const normal = c => {
  const v = String(c || '').split(',').map(x => Math.abs(parseInt(x) || 0));
  const w = v.length === 4 ? [0, v[0], v[1], v[2], 0, 0, v[3]] : v;
  const s = (w[0] || 0) % 2;
  return [s, PIEL.length, PEINADOS[s].length, PELO.length, PRENDAS[s].length, ROPA.length, ACC[s].length].map((n, i) => i ? (w[i] || 0) % n : s);
};

function armar() {
  const T = window.THREE;
  const mat = (c, r = .65) => new T.MeshStandardMaterial({ color: c, roughness: r });
  function figura(codigo) {
    const [s, piel, pe, cp, pr, cr, ac] = normal(codigo);
    const g = new T.Group(), P = mat(PIEL[piel]), H = mat(PELO[cp], .5), R = mat(ROPA[cr]), N = mat('#20232c'), B = mat('#ffffff', .3);
    const m = (geo, material, x = 0, y = 0, z = 0, padre = g) => { const o = new T.Mesh(geo, material); o.position.set(x, y, z); padre.add(o); return o; };
    const bola = (r, material, x, y, z, padre, sx = 1, sy = 1, sz = 1) => { const o = m(new T.SphereGeometry(r, 32, 24), material, x, y, z, padre); o.scale.set(sx, sy, sz); return o; };
    const tubo = (a, b, h, material, x, y, z, padre) => m(new T.CylinderGeometry(a, b, h, 24), material, x, y, z, padre);
    const ancho = s ? .86 : 1, nombre = PRENDAS[s][pr];
    // piernas y zapatos
    [-.2, .2].forEach(x => { tubo(.14, .11, 1.1, nombre === 'Vestido' ? P : N, x, -1.5, 0); bola(.15, mat('#111318', .3), x, -2.08, .07, g, 1, .6, 1.5); });
    // tronco
    tubo(.42 * ancho, .34 * ancho, .95, R, 0, -.52, 0).scale.z = .65;
    bola(.42 * ancho, R, 0, -.08, 0, g, 1.08, .45, .65);
    if (nombre === 'Vestido') tubo(.3, .66, .85, R, 0, -1.3, 0).scale.z = .75;
    if (nombre === 'Camisa' || nombre === 'Blusa') [-.25, -.45, -.65].forEach(y => bola(.03, B, 0, y, .27));
    if (nombre === 'Camisa' || nombre === 'Traje') [-1, 1].forEach(l => { m(new T.BoxGeometry(.22, .09, .04), B, l * .12, -.02, .27).rotation.z = l * .6; });
    if (nombre === 'Traje') m(new T.BoxGeometry(.08, .55, .04), mat('#b3122a'), 0, -.36, .28);
    if (nombre === 'Chaqueta') m(new T.BoxGeometry(.16, .9, .04), B, 0, -.52, .265);
    if (nombre === 'Sudadera') { m(new T.TorusGeometry(.27, .09, 12, 32), R, 0, .02, -.04).rotation.x = 1.45; [-.07, .07].forEach(x => tubo(.012, .012, .3, B, x, -.26, .28)); }
    // brazos
    const brazos = [-1, 1].map(l => {
      const b = new T.Group(); b.position.set(l * .48 * ancho, -.1, 0); g.add(b);
      const corto = nombre === 'Camiseta' || nombre === 'Vestido';
      tubo(.12, .1, .45, R, 0, -.2, 0, b); tubo(.085, .07, .5, corto ? P : R, 0, -.65, 0, b); bola(.1, P, 0, -.95, 0, b);
      b.rotation.z = l * .14; return b;
    });
    // cabeza
    tubo(.13, .15, .3, P, 0, .12, 0);
    const c = new T.Group(); c.position.y = .66; g.add(c);
    bola(.5, P, 0, 0, 0, c, .94, 1.08, .94);
    [-1, 1].forEach(l => bola(.1, P, l * .47, -.02, 0, c, .6, 1, .8));
    const ojos = [-1, 1].map(l => {
      const o = new T.Group(); o.position.set(l * .17, .04, .43); c.add(o);
      bola(.075, B, 0, 0, 0, o, 1.15, .85, .6); bola(.04, mat('#3b2417', .2), 0, 0, .045, o); bola(.012, B, .015, .015, .085, o);
      m(new T.BoxGeometry(.17, s ? .022 : .038, .03), H, l * .17, .17, .45, c).rotation.z = -l * .08;
      return o;
    });
    bola(.065, P, 0, -.09, .48, c, .85, 1.1, 1);
    m(new T.TorusGeometry(.12, s ? .03 : .02, 8, 24, Math.PI), mat(s ? '#c2405a' : '#8a3b32', .4), 0, -.18, .43, c).rotation.z = Math.PI;
    // pelo
    const estilo = PEINADOS[s][pe], casco = () => m(new T.SphereGeometry(.53, 32, 24, 0, Math.PI * 2, 0, Math.PI * .5), H, 0, .06, -.02, c).rotation.x = -.45;
    if (estilo === 'Afro') [[0, .42, -.05, .42], [-.38, .22, -.1, .3], [.38, .22, -.1, .3], [0, .1, -.35, .4]].forEach(([x, y, z, r]) => bola(r, H, x, y, z, c));
    else if (estilo !== 'Calvo') casco();
    if (estilo === 'Copete') bola(.22, H, .05, .5, .25, c, 1.4, .8, 1);
    if (estilo === 'Puntas') for (let i = -2; i < 3; i++) m(new T.ConeGeometry(.11, .34, 12), H, i * .16, .58 - Math.abs(i) * .06, .08, c).rotation.z = -i * .28;
    if (estilo === 'Largo' || estilo === 'Melena') { const largo = estilo === 'Largo' ? 1.05 : .62; bola(.5, H, 0, -largo / 3, -.22, c, 1.08, largo, .6); [-1, 1].forEach(l => bola(.14, H, l * .45, -largo / 4, -.02, c, .8, largo * 3, 1)); }
    if (estilo === 'Cola') bola(.18, H, 0, -.15, -.62, c, 1, 2.4, 1);
    if (estilo === 'Moño') bola(.22, H, 0, .56, -.2, c);
    // accesorios
    const extra = ACC[s][ac];
    if (extra === 'Lentes') { [-.17, .17].forEach(x => m(new T.TorusGeometry(.12, .016, 8, 32), N, x, .04, .52, c)); m(new T.BoxGeometry(.1, .016, .016), N, 0, .06, .53, c); }
    if (extra === 'Gorra') { m(new T.SphereGeometry(.56, 32, 16, 0, Math.PI * 2, 0, Math.PI * .42), R, 0, .12, 0, c); m(new T.BoxGeometry(.5, .05, .36), R, 0, .27, .55, c); }
    if (extra === 'Barba') m(new T.SphereGeometry(.49, 32, 16, 0, Math.PI, Math.PI * .65, Math.PI * .35), H, 0, -.02, .02, c);
    if (extra === 'Aretes') [-1, 1].forEach(l => bola(.045, mat('#ffd43b', .2), l * .49, -.14, .03, c));
    g.userData = { brazos, ojos, c };
    return g;
  }
  function estudio(ancho, alto) {
    const r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(ancho, alto);
    const e = new T.Scene(), cam = new T.PerspectiveCamera(30, ancho / alto, .1, 40);
    e.add(new T.HemisphereLight('#ffffff', '#303048', .85));
    const sol = new T.DirectionalLight('#fff1dd', .75); sol.position.set(2, 3, 4); e.add(sol);
    const borde = new T.DirectionalLight('#4db2ff', .7); borde.position.set(-4, 1, -2); e.add(borde);
    return { r, e, cam };
  }
  const limpiar = f => f.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); });

  // Retratos para la mesa
  const foto = estudio(140, 140), cache = {};
  foto.cam.position.set(0, .45, 3.4); foto.cam.lookAt(0, .42, 0);
  const retrato = codigo => {
    const k = normal(codigo).join();
    if (!cache[k]) { const f = figura(k); foto.e.add(f); foto.r.render(foto.e, foto.cam); cache[k] = foto.r.domElement.toDataURL(); foto.e.remove(f); limpiar(f); }
    return cache[k];
  };

  // Editor
  const vista = estudio(240, 280);
  vista.cam.position.set(0, -.35, 6.6); vista.cam.lookAt(0, -.55, 0);
  let mio = '0,1,1,0,0,1,0', cat = 0, figuraViva = null, giro = 0, saludo = 0;
  try { mio = normal(localStorage.getItem('dt-av') || mio).join(); } catch (e) {}
  const panel = document.querySelector('#personaje .panel');
  $('muestra').style.display = $('opcAv').style.display = 'none';
  const caja = document.createElement('div');
  caja.id = 'editor3d';
  caja.innerHTML = '<div id="sexoAv" class="barra"></div><small>Desliza para girar · toca para saludar</small><div id="catAv"></div><div id="opAv" class="barra"></div>';
  $('muestra').before(caja);
  const lienzo = vista.r.domElement;
  lienzo.style.cssText = 'display:block;margin:auto;touch-action:none';
  $('sexoAv').after(lienzo);
  let x0 = null, movido = 0;
  lienzo.onpointerdown = e => { x0 = e.clientX; movido = 0; lienzo.setPointerCapture(e.pointerId); };
  lienzo.onpointermove = e => { if (x0 === null) return; const d = e.clientX - x0; x0 = e.clientX; giro += d * .012; movido += Math.abs(d); };
  lienzo.onpointerup = () => { x0 = null; if (movido < 6) saludo = performance.now() + 1500; };
  const poner = () => { if (figuraViva) { vista.e.remove(figuraViva); limpiar(figuraViva); } figuraViva = figura(mio); vista.e.add(figuraViva); };
  const chip = (padre, texto, activo, hacer, color) => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = color ? '' : texto; b.setAttribute('aria-label', texto); b.setAttribute('aria-pressed', activo);
    if (color) b.style.cssText = `width:40px;height:40px;padding:0;background:${color}!important`;
    if (activo) b.style.outline = '3px solid #ffd43b';
    b.onclick = hacer; padre.append(b);
  };
  function menu() {
    const v = normal(mio), s = v[0];
    const elegir = (i, n) => { v[i] = n; mio = normal(v.join()).join(); try { localStorage.setItem('dt-av', mio); } catch (e) {} poner(); menu(); };
    ['sexoAv', 'catAv', 'opAv'].forEach(id => $(id).replaceChildren());
    ['Hombre', 'Mujer'].forEach((t, i) => chip($('sexoAv'), t, s === i, () => elegir(0, i)));
    const cats = [['Piel', 1, PIEL, 1], ['Peinado', 2, PEINADOS[s]], ['Color de pelo', 3, PELO, 1], ['Prenda', 4, PRENDAS[s]], ['Color de ropa', 5, ROPA, 1], ['Accesorio', 6, ACC[s]]];
    cats.forEach(([t], i) => chip($('catAv'), t, cat === i, () => { cat = i; menu(); }));
    const [t, campo, lista, esColor] = cats[cat];
    lista.forEach((o, n) => chip($('opAv'), esColor ? `${t} ${n + 1}` : o, v[campo] === n, () => elegir(campo, n), esColor && o));
  }
  function animar(ms) {
    if ($('personaje').classList.contains('oculto')) return;
    const { brazos, ojos, c } = figuraViva.userData, saluda = ms < saludo;
    figuraViva.rotation.y = giro + Math.sin(ms / 2200) * .15;
    figuraViva.position.y = Math.sin(ms / 600) * .015;
    c.rotation.z = Math.sin(ms / 1300) * .04;
    brazos[1].rotation.z = saluda ? 2.5 + Math.sin(ms / 90) * .3 : .14;
    ojos.forEach(o => o.scale.y = ms % 3600 < 130 ? .1 : 1);
    vista.r.render(vista.e, vista.cam);
    requestAnimationFrame(animar);
  }
  new MutationObserver(() => {
    if ($('personaje').classList.contains('oculto')) return;
    try { mio = normal(localStorage.getItem('dt-av') || mio).join(); } catch (e) {}
    poner(); menu(); saludo = performance.now() + 1500; requestAnimationFrame(animar);
  }).observe($('personaje'), { attributes: true, attributeFilter: ['class'] });

  // Mesa
  const rivales = ['1,2,0,4,1,1,0', '0,3,3,0,2,2,2', '1,4,3,6,4,4,3'];
  const pintar3d = pintar;
  const vestir = () => document.querySelectorAll('#marcador .jug').forEach((d, i) => {
    const p = jugadores[i], c = d.querySelector('.foto');
    const av = p.av || (window.DT14_ONLINE ? '' : p.ia ? rivales[(i + 2) % 3] : i === 0 ? mio : '');
    if (!av || p.foto) return;
    if (!p.ia && !window.DT14_ONLINE) try { c.style.backgroundImage = `url(${retrato(localStorage.getItem('dt-av') || mio)})`; } catch (e) {}
    else c.style.backgroundImage = `url(${retrato(av)})`;
    c.textContent = '';
    c.onclick = () => c.animate([{ transform: 'none' }, { transform: 'translateY(-12px) rotate(-10deg) scale(1.25)' }, { transform: 'rotate(10deg)' }, { transform: 'none' }], 700);
  });
  pintar = () => { pintar3d(); vestir(); };
}
const css = document.createElement('style');
css.textContent = '#editor3d{width:100%;text-align:center}#catAv{display:flex;gap:6px;overflow-x:auto;padding:6px 3px}#catAv button{flex:none}#editor3d button{font-size:14px;padding:8px 12px}';
document.head.append(css);
const lib = document.createElement('script');
lib.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
// Si no carga, quedan los personajes dibujados de antes
lib.onload = () => { try { armar(); } catch (e) { console.warn('avatar 3D', e); } };
document.head.append(lib);
})();
