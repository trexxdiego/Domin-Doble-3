// Doble Tres — motor 3D propio para el avatar. No descarga nada de internet.
// Solo tiene lo que usa avatar.js (mismos nombres que Three.js).
(() => {
'use strict';
const TAU = Math.PI * 2;
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);

// ---------- Objetos ----------
class Vec { constructor(x = 0, y = 0, z = 0) { this.set(x, y, z); } set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; } }
class Obj {
  constructor() { this.position = new Vec(); this.rotation = new Vec(); this.scale = new Vec(1, 1, 1); this.children = []; this.userData = {}; }
  add(o) { this.children.push(o); return this; }
  remove(o) { this.children = this.children.filter(x => x !== o); }
  traverse(f) { f(this); this.children.forEach(c => c.traverse(f)); }
}
class Group extends Obj {}
class Scene extends Obj {}
class Mesh extends Obj { constructor(geometry, material) { super(); this.geometry = geometry; this.material = material; } }
class MeshStandardMaterial { constructor({ color, roughness = .65 }) { this.color = rgb(color); this.roughness = roughness; } dispose() {} }
class HemisphereLight extends Obj { constructor(cielo, suelo, f) { super(); this.cielo = rgb(cielo).map(v => v * f); this.suelo = rgb(suelo).map(v => v * f); } }
class DirectionalLight extends Obj { constructor(color, f) { super(); this.color = rgb(color).map(v => v * f); } }
class PerspectiveCamera extends Obj {
  constructor(fov, aspecto, cerca, lejos) { super(); Object.assign(this, { fov, aspecto, cerca, lejos, meta: [0, 0, 0] }); }
  lookAt(x, y, z) { this.meta = [x, y, z]; }
}

// ---------- Formas ----------
class Geo {
  constructor() { this.p = []; this.n = []; this.i = []; this.buffers = new Map(); }
  rejilla(nu, nv, punto) {
    const base = this.p.length / 3;
    for (let b = 0; b <= nv; b++) for (let a = 0; a <= nu; a++) { const [p, n] = punto(a / nu, b / nv); this.p.push(...p); this.n.push(...n); }
    for (let b = 0; b < nv; b++) for (let a = 0; a < nu; a++) {
      const k = base + b * (nu + 1) + a, s = k + nu + 1;
      this.i.push(k, s, k + 1, k + 1, s, s + 1);
    }
  }
  dispose() { this.buffers.forEach((b, gl) => b.forEach(x => gl.deleteBuffer(x))); this.buffers.clear(); }
}
class SphereGeometry extends Geo {
  constructor(r, w = 32, h = 24, f0 = 0, f = TAU, t0 = 0, t = Math.PI) {
    super();
    this.rejilla(w, h, (u, v) => {
      const a = f0 + u * f, b = t0 + v * t, n = [-Math.cos(a) * Math.sin(b), Math.cos(b), Math.sin(a) * Math.sin(b)];
      return [n.map(x => x * r), n];
    });
  }
}
class CylinderGeometry extends Geo {
  constructor(arriba, abajo, alto, seg = 24) {
    super();
    const pend = (abajo - arriba) / alto;
    this.rejilla(seg, 1, (u, v) => {
      const s = Math.sin(u * TAU), c = Math.cos(u * TAU), r = arriba + (abajo - arriba) * v, l = Math.hypot(1, pend);
      return [[r * s, alto / 2 - v * alto, r * c], [s / l, pend / l, c / l]];
    });
    [[arriba, alto / 2, 1], [abajo, -alto / 2, -1]].forEach(([r, y, d]) => this.rejilla(seg, 1, (u, v) =>
      [[r * v * Math.sin(u * TAU), y, r * v * Math.cos(u * TAU)], [0, d, 0]]));
  }
}
class ConeGeometry extends CylinderGeometry { constructor(r, alto, seg) { super(0, r, alto, seg); } }
class BoxGeometry extends Geo {
  constructor(w, h, d) {
    super();
    const m = [w / 2, h / 2, d / 2];
    for (let eje = 0; eje < 3; eje++) [-1, 1].forEach(l => this.rejilla(1, 1, (u, v) => {
      const p = [0, 0, 0], n = [0, 0, 0];
      p[eje] = l * m[eje]; n[eje] = l;
      p[(eje + 1) % 3] = (u * 2 - 1) * m[(eje + 1) % 3];
      p[(eje + 2) % 3] = (v * 2 - 1) * m[(eje + 2) % 3];
      return [p, n];
    }));
  }
}
class TorusGeometry extends Geo {
  constructor(R, r, lados = 8, seg = 32, arco = TAU) {
    super();
    this.rejilla(seg, lados, (u, v) => {
      const a = u * arco, b = v * TAU, q = R + r * Math.cos(b);
      return [[q * Math.cos(a), q * Math.sin(a), r * Math.sin(b)], [Math.cos(b) * Math.cos(a), Math.cos(b) * Math.sin(a), Math.sin(b)]];
    });
  }
}

// ---------- Matemáticas (matrices por columnas) ----------
const por = (a, b) => {
  const o = new Array(16);
  for (let c = 0; c < 4; c++) for (let f = 0; f < 4; f++)
    o[c * 4 + f] = a[f] * b[c * 4] + a[4 + f] * b[c * 4 + 1] + a[8 + f] * b[c * 4 + 2] + a[12 + f] * b[c * 4 + 3];
  return o;
};
const local = ({ position: p, rotation: r, scale: s }) => {
  const a = Math.cos(r.x), b = Math.sin(r.x), c = Math.cos(r.y), d = Math.sin(r.y), e = Math.cos(r.z), f = Math.sin(r.z);
  return [c * e * s.x, (a * f + b * e * d) * s.x, (b * f - a * e * d) * s.x, 0,
    -c * f * s.y, (a * e - b * f * d) * s.y, (b * e + a * f * d) * s.y, 0,
    d * s.z, -b * c * s.z, a * c * s.z, 0, p.x, p.y, p.z, 1];
};
// Matriz para las normales (aguanta escalas distintas en cada eje)
const normales = m => {
  const x = [m[0], m[1], m[2]], y = [m[4], m[5], m[6]], z = [m[8], m[9], m[10]];
  const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  return [...cruz(y, z), ...cruz(z, x), ...cruz(x, y)];
};
const unir = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
const camara = c => {
  const o = [c.position.x, c.position.y, c.position.z];
  const z = unir(o.map((v, i) => v - c.meta[i])), x = unir([z[2], 0, -z[0]]);
  const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
  const punto = a => -(a[0] * o[0] + a[1] * o[1] + a[2] * o[2]);
  const vista = [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, punto(x), punto(y), punto(z), 1];
  const t = 1 / Math.tan(c.fov * Math.PI / 360), d = c.cerca - c.lejos;
  const lente = [t / c.aspecto, 0, 0, 0, 0, t, 0, 0, 0, 0, (c.lejos + c.cerca) / d, -1, 0, 0, 2 * c.lejos * c.cerca / d, 0];
  return por(lente, vista);
};

// ---------- Dibujo ----------
const VS = `attribute vec3 p,n;uniform mat4 M,VP;uniform mat3 N;varying vec3 vn,vp;
void main(){vec4 w=M*vec4(p,1.);vp=w.xyz;vn=N*n;gl_Position=VP*w;}`;
const FS = `precision mediump float;varying vec3 vn,vp;uniform vec3 color,cielo,suelo,ojo,dir[2],luz[2];uniform float brillo;
void main(){vec3 n=normalize(vn);if(!gl_FrontFacing)n=-n;vec3 v=normalize(ojo-vp);
vec3 t=mix(suelo,cielo,n.y*.5+.5),s=vec3(0.);
for(int i=0;i<2;i++){float d=max(dot(n,dir[i]),0.);t+=luz[i]*d;s+=luz[i]*pow(max(dot(n,normalize(dir[i]+v)),0.),28.)*step(0.001,d);}
gl_FragColor=vec4(color*t*.82+s*brillo,1.);}`;

// Sin WebGL se dibuja el mismo muñeco en 2D, triángulo por triángulo
class Render2D {
  constructor() { this.domElement = document.createElement('canvas'); this.densidad = 1; this.ultimo = 0; }
  setPixelRatio(d) { this.densidad = Math.min(d, 2); }
  setSize(w, h) { const c = this.domElement; this.w = w; c.width = w * this.densidad; c.height = h * this.densidad; c.style.width = w + 'px'; c.style.height = h + 'px'; }
  render(escena, cam) {
    const c = this.domElement, x2 = c.getContext('2d'), VP = camara(cam), W = c.width, H = c.height;
    const img = x2.createImageData(W, H), px = img.data, z = new Float32Array(W * H).fill(Infinity);
    const h = escena.children.find(o => o instanceof HemisphereLight);
    const soles = escena.children.filter(o => o instanceof DirectionalLight).map(s => ({ d: unir([s.position.x, s.position.y, s.position.z]), c: s.color }));
    const mul = (m, a, b, d, w) => [0, 1, 2, 3].map(r => m[r] * a + m[r + 4] * b + m[r + 8] * d + m[r + 12] * w);
    const uno = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
    const tri = (A, B, C) => {
      const area = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]);
      if (!area) return;
      const x0 = Math.max(0, Math.floor(Math.min(A[0], B[0], C[0]))), x1 = Math.min(W - 1, Math.ceil(Math.max(A[0], B[0], C[0])));
      const y0 = Math.max(0, Math.floor(Math.min(A[1], B[1], C[1]))), y1 = Math.min(H - 1, Math.ceil(Math.max(A[1], B[1], C[1])));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const a = ((B[0] - x - .5) * (C[1] - y - .5) - (B[1] - y - .5) * (C[0] - x - .5)) / area;
        const b = ((C[0] - x - .5) * (A[1] - y - .5) - (C[1] - y - .5) * (A[0] - x - .5)) / area;
        const g = 1 - a - b;
        if (a < -.001 || b < -.001 || g < -.001) continue;
        const p = a * A[2] + b * B[2] + g * C[2], k = y * W + x;
        if (p >= z[k]) continue;
        z[k] = p;
        for (let n = 0; n < 3; n++) px[k * 4 + n] = a * A[3][n] + b * B[3][n] + g * C[3][n];
        px[k * 4 + 3] = 255;
      }
    };
    const pintar = (o, padre) => {
      const m = por(padre, local(o));
      if (o instanceof Mesh) {
        const g = o.geometry, V = [], brillo = (1 - o.material.roughness) * .45;
        for (let i = 0; i < g.p.length; i += 3) {
          const p = mul(m, g.p[i], g.p[i + 1], g.p[i + 2], 1), q = mul(VP, p[0], p[1], p[2], 1);
          const n = uno(mul(m, g.n[i], g.n[i + 1], g.n[i + 2], 0));
          const ojo = uno([cam.position.x - p[0], cam.position.y - p[1], cam.position.z - p[2]]);
          const borde = Math.pow(1 - Math.max(0, n[0] * ojo[0] + n[1] * ojo[1] + n[2] * ojo[2]), 3) * .22;
          const luces = soles.map(s => {
            const medio = uno([s.d[0] + ojo[0], s.d[1] + ojo[1], s.d[2] + ojo[2]]);
            return { c: s.c, d: Math.max(0, n[0] * s.d[0] + n[1] * s.d[1] + n[2] * s.d[2]), e: Math.pow(Math.max(0, n[0] * medio[0] + n[1] * medio[1] + n[2] * medio[2]), 30) * brillo };
          });
          const rgb = o.material.color.map((v, k) => {
            let luz = h.suelo[k] + (h.cielo[k] - h.suelo[k]) * (n[1] + 1) / 2, extra = borde;
            luces.forEach(l => { luz += l.c[k] * l.d; extra += l.c[k] * l.e; });
            return Math.min(255, (v * luz + extra) * 255);
          });
          V.push([(q[0] / q[3] + 1) * W / 2, (1 - q[1] / q[3]) * H / 2, q[2] / q[3], rgb]);
        }
        for (let i = 0; i < g.i.length; i += 3) tri(V[g.i[i]], V[g.i[i + 1]], V[g.i[i + 2]]);
      }
      o.children.forEach(k => pintar(k, m));
    };
    escena.children.forEach(o => pintar(o, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]));
    x2.putImageData(img, 0, 0);
  }
}
const HAY_GL = (() => { try { return !!document.createElement('canvas').getContext('webgl'); } catch (e) { return false; } })();
class WebGLRenderer {
  constructor(opciones = {}) {
    if (!HAY_GL) return new Render2D();
    this.domElement = document.createElement('canvas');
    const gl = this.gl = this.domElement.getContext('webgl', { antialias: opciones.antialias, alpha: opciones.alpha, preserveDrawingBuffer: opciones.preserveDrawingBuffer });
    if (!gl) throw new Error('Este teléfono no tiene WebGL activo');
    this.densidad = 1;
    this.preparar();
    // Si el teléfono libera la memoria gráfica, se vuelve a preparar
    this.domElement.addEventListener('webglcontextlost', e => e.preventDefault());
    this.domElement.addEventListener('webglcontextrestored', () => { this.generacion++; this.preparar(); });
    this.generacion = 0;
  }
  preparar() {
    const gl = this.gl, prog = gl.createProgram();
    [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(([tipo, codigo]) => {
      const s = gl.createShader(tipo);
      gl.shaderSource(s, codigo); gl.compileShader(s); gl.attachShader(prog, s);
    });
    gl.bindAttribLocation(prog, 0, 'p'); gl.bindAttribLocation(prog, 1, 'n');
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error('No se pudo preparar el 3D');
    gl.useProgram(prog);
    this.u = {};
    ['M', 'VP', 'N', 'color', 'cielo', 'suelo', 'ojo', 'dir', 'luz', 'brillo'].forEach(n => this.u[n] = gl.getUniformLocation(prog, n));
    gl.enable(gl.DEPTH_TEST); gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1);
  }
  setPixelRatio(d) { this.densidad = d; }
  setSize(w, h) {
    const c = this.domElement;
    c.width = Math.round(w * this.densidad); c.height = Math.round(h * this.densidad);
    c.style.width = w + 'px'; c.style.height = h + 'px';
    this.gl.viewport(0, 0, c.width, c.height);
  }
  render(escena, cam) {
    const gl = this.gl, u = this.u;
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const h = escena.children.find(o => o instanceof HemisphereLight);
    const soles = escena.children.filter(o => o instanceof DirectionalLight);
    gl.uniform3fv(u.cielo, h.cielo); gl.uniform3fv(u.suelo, h.suelo);
    gl.uniform3fv(u.dir, soles.flatMap(s => unir([s.position.x, s.position.y, s.position.z])));
    gl.uniform3fv(u.luz, soles.flatMap(s => s.color));
    gl.uniform3f(u.ojo, cam.position.x, cam.position.y, cam.position.z);
    gl.uniformMatrix4fv(u.VP, false, camara(cam));
    const pintar = (o, padre) => {
      const m = por(padre, local(o));
      if (o instanceof Mesh) {
        const g = o.geometry;
        let b = g.buffers.get(gl);
        if (!b || b.generacion !== this.generacion) {
          b = [[gl.ARRAY_BUFFER, new Float32Array(g.p)], [gl.ARRAY_BUFFER, new Float32Array(g.n)], [gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(g.i)]].map(([t, d]) => {
            const x = gl.createBuffer(); gl.bindBuffer(t, x); gl.bufferData(t, d, gl.STATIC_DRAW); return x;
          });
          b.generacion = this.generacion;
          g.buffers.set(gl, b);
        }
        [0, 1].forEach(a => { gl.bindBuffer(gl.ARRAY_BUFFER, b[a]); gl.vertexAttribPointer(a, 3, gl.FLOAT, false, 0, 0); });
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b[2]);
        gl.uniformMatrix4fv(u.M, false, m);
        gl.uniformMatrix3fv(u.N, false, normales(m));
        gl.uniform3fv(u.color, o.material.color);
        gl.uniform1f(u.brillo, (1 - o.material.roughness) * .45);
        gl.drawElements(gl.TRIANGLES, g.i.length, gl.UNSIGNED_SHORT, 0);
      }
      o.children.forEach(c => pintar(c, m));
    };
    escena.children.forEach(o => pintar(o, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]));
  }
}
window.THREE = { Group, Scene, Mesh, MeshStandardMaterial, HemisphereLight, DirectionalLight, PerspectiveCamera,
  SphereGeometry, CylinderGeometry, ConeGeometry, BoxGeometry, TorusGeometry, WebGLRenderer };
})();
