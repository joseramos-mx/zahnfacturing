/* Dibuja el caso en 3D con WebGL, sin librerías. Luz de estudio con sombras y azul
   solo para lo que cambia en cada paso. */

import { programa } from "./gl";

type Vista = [giro: number, altura: number, medioAncho: number, medioAlto: number, x: number, y: number, z: number];

// Cámara en cada momento. El origen es el centro de la corona ya colocada.
const CAMARA: [number, Vista][] = [
  [-1, [0.55, 1.15, 25.5, 11.8, -1.5, -4, -2]],
  [0.95, [0.1, 0.98, 25.5, 11.8, -1.5, -4, -2]],
  [1.35, [0.3, 0.72, 11, 10.5, 0, 0, 0]],
  [2, [0.05, 0.85, 11, 10.5, 0, 0, 0.5]],
  [2.3, [-0.35, 0.8, 19, 17.6, 0, 0, -1]],
  [2.92, [-1, 0.9, 17, 15.2, 0, 0, -0.5]],
  [3.06, [-1.04, 0.9, 16.6, 14.8, 0, 0, -0.4]],
  [3.36, [-1.25, 0.6, 5.2, 4.15, 0, 0, 0]],
  [4, [-3.6, 0.72, 5.2, 4.15, 0, 0, 0]],
];

const POZO = 6.8; // radio en mm de lo que se fresa alrededor de la corona
const DISCO = 17;
const TECHO = 4.9;
const FONDO = -4.6;
const VUELTAS = 8;
const PASADA = 1.3; // mm que baja la fresa en cada vuelta
const FRESA = 0.9; // radio de la punta
const INICIO = 2.34, FIN = 2.9; // tramo en el que se fresa
const CLAVE = [-0.62, 0.62, 0.48]; // de dónde viene la luz, vista desde la cámara
const MAPA = matchMedia("(pointer: fine)").matches ? 2048 : 1024; // lado del mapa de sombras

const tramo = (p: number, a: number, b: number) => {
  const t = Math.min(1, Math.max(0, (p - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function camara(p: number): Vista {
  let i = 0;
  while (i < CAMARA.length - 2 && p > CAMARA[i + 1][0]) i++;
  const [a, va] = CAMARA[i], [b, vb] = CAMARA[i + 1];
  const t = tramo(p, a, b);
  return va.map((x, k) => x + (vb[k] - x) * t) as Vista;
}

const VERTICE = `
attribute vec4 a_pos; attribute vec3 a_normal;
uniform mat3 u_vista; uniform vec3 u_centro, u_mover; uniform vec2 u_escala, u_limites; uniform float u_unidad, u_sube, u_giro, u_foco;
varying vec3 v_normal, v_mundo, v_pos, v_ojo; varying float v_luz;
void main() {
  float c = cos(u_giro), s = sin(u_giro);
  mat3 g = mat3(c, s, 0.0, -s, c, 0.0, 0.0, 0.0, 1.0);
  v_pos = g * (a_pos.xyz * u_unidad) + u_mover;
  v_pos.z = clamp(v_pos.z, u_limites.x, u_limites.y);
  v_mundo = g * a_normal;
  v_normal = u_vista * v_mundo;
  v_luz = a_pos.w;
  vec3 q = u_vista * (v_pos - u_centro);
  v_ojo = vec3(0.0, 0.0, 110.0) - q;
  float w = 1.0 - q.z * u_foco;
  gl_Position = vec4(q.x * u_escala.x, q.y * u_escala.y + u_sube * w, -q.z / 60.0, w);
}`;

// Lo que ve la luz: distancia en dos canales y qué tan presente está la pieza
const SOMBRA = `
precision highp float;
uniform float u_presente;
void main() {
  vec2 d = fract(gl_FragCoord.z * vec2(1.0, 255.0));
  d.x -= d.y / 255.0;
  gl_FragColor = vec4(d, u_presente, 1.0);
}`;

const FRAGMENTO = `
precision highp float;
uniform sampler2D u_mapa; uniform mat3 u_luz; uniform vec3 u_centro, u_base; uniform float u_radio;
uniform float u_frente, u_presente, u_azul, u_corte, u_angulo, u_plano, u_pulido, u_metal, u_marcas, u_grano;
varying vec3 v_normal, v_mundo, v_pos, v_ojo; varying float v_luz;
float grano(vec2 a) { vec3 p = fract(vec3(a.xyx) * 0.1031); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }

float sombra(vec3 n) {
  vec3 q = u_luz * (v_pos + n * 0.16 - u_centro);
  vec2 uv = q.xy / u_radio * 0.5 + 0.5;
  float d = 0.5 - q.z / 120.0 - 0.0006, t = 0.0;
  for (int i = 0; i < 4; i++) for (int j = 0; j < 4; j++) {
    vec4 m = texture2D(u_mapa, uv + (vec2(float(i), float(j)) - 1.5) * 0.0012);
    t += step(m.x + m.y / 255.0, d) * m.z;
  }
  return 1.0 - t / 16.0;
}
// Ventana de luz rectangular, como las de un estudio de foto
float ventana(vec3 r, vec3 centro, vec3 u, vec2 mitad, float suave) {
  vec3 c = normalize(centro);
  float f = dot(r, c);
  if (f <= 0.0) return 0.0;
  vec3 a = normalize(u - c * dot(u, c));
  vec2 p = abs(vec2(dot(r, a), dot(r, cross(c, a))) / f);
  vec2 q = 1.0 - smoothstep(mitad - suave, mitad + suave, p);
  return q.x * q.y;
}
vec3 estudio(vec3 r) {
  vec3 c = mix(vec3(0.20, 0.19, 0.18), vec3(0.26, 0.46, 0.76), smoothstep(-0.4, 0.8, r.y));
  c += 4.2 * ventana(r, vec3(-0.7, 0.75, 0.55), vec3(0.0, 0.0, 1.0), vec2(0.3, 0.52), 0.09);
  c += 2.4 * ventana(r, vec3(0.95, 0.2, 0.4), vec3(0.0, 1.0, 0.0), vec2(0.9, 0.12), 0.06);
  return c;
}
void main() {
  vec3 n = normalize(v_normal), ojo = normalize(v_ojo);
  float d = dot(n, normalize(vec3(${CLAVE.join(", ")})));
  // Rayitas de la fresa, que desaparecen cuando la pieza se pule
  float raya = u_marcas * (0.5 + 0.5 * sin(v_pos.z * 21.0));
  float s = mix(1.0, sombra(normalize(v_mundo)), smoothstep(-0.15, 0.3, d));
  float directa = pow(clamp((d + 0.3) / 1.3, 0.0, 1.0), 1.25) * s * (1.0 - 0.13 * raya);
  float ao = mix(0.3, 1.0, v_luz);
  vec3 cielo = mix(vec3(0.34, 0.33, 0.32), vec3(0.40, 0.52, 0.70), 0.5 + 0.5 * v_mundo.z) * ao;
  vec3 color = u_base * (directa * vec3(1.0, 0.95, 0.87) * mix(0.55, 1.0, v_luz) + cielo * mix(0.5, 0.8, u_pulido));
  // La luz se mete un poco en la cerámica y entibia la orilla de la sombra
  float orilla = 1.0 - min(1.0, abs(d - 0.05) * 2.2);
  color += u_pulido * u_base * vec3(0.12, 0.055, 0.02) * orilla * ao;
  float fresnel = mix(0.04, 0.13, u_pulido) + 0.5 * pow(1.0 - max(0.0, dot(n, ojo)), 4.0);
  vec3 reflejo = estudio(reflect(-ojo, n)) * v_luz * mix(0.45, 1.0, s);
  color += reflejo * fresnel * u_pulido;
  // Acero: franjas de luz a lo largo del cilindro
  color = mix(color, u_base * (0.16 + 1.5 * exp(-((n.x + 0.45) * 3.4) * ((n.x + 0.45) * 3.4)) + 0.6 * exp(-((n.x - 0.72) * 6.0) * ((n.x - 0.72) * 6.0))) * mix(0.5, 1.0, s), u_metal);
  color = pow(1.0 - exp(-1.55 * color), vec3(1.0 / 2.2));

  float azul = u_azul;
  // El escaneo avanza sobre y, de los dientes de enfrente a las muelas
  if (v_pos.y < u_frente) color = mix(color, vec3(0.92, 0.92, 0.906), 0.78);
  else azul = max(azul, 1.0 - smoothstep(0.7, 1.0, (v_pos.y - u_frente) / 1.4));
  // Lo recién fresado brilla en azul y se apaga detrás de la fresa
  float atras = fract((u_angulo - atan(v_pos.y, v_pos.x)) / 6.28319);
  float piso = clamp(u_corte + ${(PASADA / 2).toFixed(2)}, ${FONDO.toFixed(2)}, ${TECHO.toFixed(2)});
  azul = max(azul, step(-50.0, u_corte) * (1.0 - smoothstep(0.1, 0.24, abs(v_pos.z - piso))) * (1.0 - smoothstep(0.15, 0.7, atras)));

  vec3 marca = vec3(0.0, 0.459, 0.957);
  float claro = dot(color, vec3(0.3, 0.5, 0.2));
  color = mix(color, marca * (0.2 + 1.05 * claro * claro) + reflejo * fresnel * 0.5, azul);
  // Grano de aerógrafo: la sombra se llena de puntos azules y la luz de puntos blancos
  vec2 celda = floor(gl_FragCoord.xy / u_grano);
  float tono = dot(color, vec3(0.3, 0.5, 0.2));
  float sombreado = (1.0 - smoothstep(0.3, 0.92, tono)) * (1.0 - 0.75 * azul);
  color = mix(color, marca, 0.62 * step(grano(celda), sombreado * 0.62));
  float brillo = smoothstep(0.3, 0.95, tono + 0.3 * azul) * (1.0 - smoothstep(0.93, 1.0, tono));
  color = mix(color, vec3(1.0), 0.55 * step(grano(celda + 71.0), brillo * 0.3));
  color = mix(color, marca, step(0.0, u_plano));
  gl_FragColor = vec4(min(color, 1.0) * u_presente, u_presente);
}`;

// Polvo que levanta la fresa
const POLVO = 110;
const VERTICE_POLVO = `
attribute vec4 a_pos;
uniform mat3 u_vista; uniform vec3 u_centro; uniform vec2 u_escala; uniform float u_sube, u_punto;
varying float v_vida;
void main() {
  vec3 q = u_vista * (a_pos.xyz - u_centro);
  float w = 1.0 - q.z / 110.0;
  v_vida = a_pos.w;
  gl_Position = vec4(q.x * u_escala.x, q.y * u_escala.y + u_sube * w, -q.z / 60.0, w);
  gl_PointSize = u_punto * (0.5 + 0.7 * a_pos.w) / w;
}`;
const FRAGMENTO_POLVO = `
precision mediump float;
uniform float u_presente; varying float v_vida;
void main() {
  vec2 p = gl_PointCoord * 2.0 - 1.0;
  float r = dot(p, p);
  if (r > 1.0) discard;
  float a = u_presente * smoothstep(0.0, 0.35, v_vida);
  gl_FragColor = vec4(mix(vec3(0.99), vec3(0.66, 0.73, 0.83), smoothstep(-0.4, 1.0, p.y)) * a, a);
}`;

/** Malla en mm con 7 números por vértice: posición, luz y normal */
class Malla {
  v: number[] = [];
  i: number[] = [];
  /** Banda entre dos aros de puntos [x, y, z, luz], con la normal que da `normal` */
  banda(n: number, aro: (k: number) => number[][], normal: (k: number) => number[]) {
    const base = this.v.length / 7;
    for (let k = 0; k <= n; k++) for (const p of aro(k)) this.v.push(p[0], p[1], p[2], p[3] ?? 1, ...normal(k));
    for (let k = 0; k < n; k++) {
      const a = base + k * 2;
      this.i.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    return this;
  }
}
const LADOS = 96;
/** Pieza de torno. El perfil son puntos [radio, z, luz] y su cara queda a la izquierda de cómo avanza. */
function torno(perfil: number[][]) {
  const m = new Malla();
  for (let i = 1; i < perfil.length; i++) {
    const [a, b] = [perfil[i - 1], perfil[i]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), nr = (a[1] - b[1]) / l, nz = (b[0] - a[0]) / l;
    const en = (k: number) => [Math.cos((k / LADOS) * 2 * Math.PI), Math.sin((k / LADOS) * 2 * Math.PI)];
    m.banda(LADOS, (k) => { const [c, s] = en(k); return [a, b].map(([r, z, luz]) => [c * r, s * r, z, luz ?? 1]); }, (k) => { const [c, s] = en(k); return [c * nr, s * nr, nz]; });
  }
  return m;
}
/** Suelo del pozo. En el centro es plano y solo la orilla por donde pasa la fresa baja en rampa,
    así el escalón queda siempre debajo de ella. */
function rampa() {
  const m = new Malla(), aros = 24;
  const altura = (r: number, f: number) => {
    const k = Math.min(1, Math.max(0, (r - POZO + 2 * FRESA) / FRESA));
    return PASADA * (0.5 + (f - 0.5) * k * k * (3 - 2 * k));
  };
  for (let j = 0; j < aros; j++)
    m.banda(LADOS, (k) => {
      const f = k / LADOS, a = -f * 2 * Math.PI;
      return [j, j + 1].map((x) => { const r = (x / aros) * POZO; return [Math.cos(a) * r, Math.sin(a) * r, altura(r, f), x === aros ? 0.6 : 0.9]; });
    }, () => [0, 0, 1]);
  return m.banda(aros, (k) => { const r = (k / aros) * POZO; return [[r, 0, altura(r, 0), 0.7], [r, 0, altura(r, 1), 0.9]]; }, () => [0, -1, 0]);
}
const punta = Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * (Math.PI / 2); return [FRESA * Math.cos(a), FRESA * (1 - Math.sin(a))]; });
const azar = (i: number) => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

export async function crearCaso(canvas: HTMLCanvasElement, url: string) {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: true, powerPreference: "low-power" });
  if (!gl) throw new Error("sin WebGL");
  const respuesta = await fetch(url);
  if (!respuesta.ok) throw new Error("no cargó el caso");
  const datos = await respuesta.arrayBuffer();

  const escena = programa(gl, VERTICE, FRAGMENTO), sombras = programa(gl, VERTICE, SOMBRA), nube = programa(gl, VERTICE_POLVO, FRAGMENTO_POLVO);
  const mapa = gl.createTexture(), fondo = gl.createRenderbuffer(), marco = gl.createFramebuffer();
  gl.bindTexture(gl.TEXTURE_2D, mapa);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, MAPA, MAPA, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]])
    gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.bindRenderbuffer(gl.RENDERBUFFER, fondo);
  gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, MAPA, MAPA);
  gl.bindFramebuffer(gl.FRAMEBUFFER, marco);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, mapa, 0);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, fondo);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);

  const subir = (tipo: number, contenido: BufferSource) => {
    const b = gl.createBuffer();
    gl.bindBuffer(tipo, b);
    gl.bufferData(tipo, contenido, gl.STATIC_DRAW);
    return b;
  };
  type Pieza = { v: WebGLBuffer; i: WebGLBuffer; n: number; compacta: boolean };
  const pieza = (v: BufferSource, i: Uint16Array<ArrayBuffer>, compacta: boolean): Pieza =>
    ({ v: subir(gl.ARRAY_BUFFER, v), i: subir(gl.ELEMENT_ARRAY_BUFFER, i), n: i.length, compacta });
  const deMalla = (m: Malla) => pieza(new Float32Array(m.v), new Uint16Array(m.i), false);

  // Mismo orden que escribe scripts/caso.mjs
  const [nva, nia, nvc, nic, nm] = new Uint32Array(datos, 0, 5);
  let o = 20;
  const margen = new Float32Array(datos, o, nm * 3);
  o += nm * 12;
  const va = new Uint8Array(datos, o, nva * 12);
  o += nva * 12;
  const vc = new Uint8Array(datos, o, nvc * 12);
  o += nvc * 12;
  const arcada = pieza(va, new Uint16Array(datos, o, nia), true);
  const corona = pieza(vc, new Uint16Array(datos, o + nia * 2, nic), true);

  const hilo = new Malla();
  const R = 0.2;
  const en = (k: number) => { const j = (k % nm) * 3; return [margen[j], margen[j + 1], margen[j + 2]]; };
  for (let k = 0; k < nm; k++)
    for (let l = 0; l < 4; l++) {
      const lado = (q: number, j: number) => {
        const [x, y, z] = en(q), r = Math.hypot(x, y), a = (j * Math.PI) / 2 + Math.PI / 4;
        const f = 1 + (Math.cos(a) * R + 0.1) / r;
        return [x * f, y * f, z + Math.sin(a) * R];
      };
      hilo.banda(1, (q) => [lado(k + q, l), lado(k + q, l + 1)], () => [0, 0, 1]);
    }
  const linea = deMalla(hilo);

  // Disco de zirconia con la ceja de la que se sujeta en la fresadora
  const disco = deMalla(torno([
    [POZO, FONDO - PASADA, 0.25], [POZO, TECHO, 0.95], [DISCO - 0.7, TECHO], [DISCO, TECHO - 0.7], [DISCO, 0.6, 0.7],
    [DISCO + 1.3, 0.6, 0.95], [DISCO + 1.6, 0.3], [DISCO + 1.6, -1.6, 0.9], [DISCO, -1.6, 0.5], [DISCO, -6.4, 0.75], [DISCO - 0.6, -7, 0.6],
  ]));
  const suelo = deMalla(rampa());
  const vastago = deMalla(torno([[0, 26], [1.7, 26], [1.7, 11.5], [FRESA, 9], [FRESA, 5]]));
  const filo = deMalla(torno([[FRESA, 5], ...punta]));
  const granos = new Float32Array(POLVO * 4), bufferGranos = gl.createBuffer();
  let ancho = 0, alto = 0, caja = { alto: 0, centro: 0 };

  const medir = () => {
    // El canvas cubre toda la escena para que nada se corte. La pieza se acomoda en la caja.
    const { offsetTop, offsetHeight, offsetParent } = canvas.parentElement!;
    const { clientWidth: w, clientHeight: h } = offsetParent!;
    const dpr = Math.min(2, devicePixelRatio || 1);
    ancho = canvas.width = Math.round(w * dpr);
    alto = canvas.height = Math.round(h * dpr);
    caja = { alto: offsetHeight * dpr, centro: 1 - (2 * offsetTop + offsetHeight) / h };
    canvas.style.top = `${-offsetTop}px`;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
  };

  type Modo = {
    mover?: number[]; giro?: number; limites?: number[]; presente?: number; azul?: number; frente?: number; corte?: number; angulo?: number;
    plano?: number; base?: number[]; pulido?: number; metal?: number; marcas?: number; parte?: number; sinSombra?: boolean;
  };
  const YESO = [0.56, 0.63, 0.73];
  const poner = ({ u }: typeof escena, m: Pieza, { mover = [0, 0, 0], giro = 0, limites = [-99, 99], presente = 1, azul = 0, frente = -99, corte = -99, angulo = 0, plano = -1, base = YESO, pulido = 0.25, metal = 0, marcas = 0, parte = 1 }: Modo) => {
    if (presente <= 0 || parte <= 0) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, m.v);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.i);
    if (m.compacta) {
      gl.vertexAttribPointer(0, 4, gl.SHORT, true, 12, 0);
      gl.vertexAttribPointer(1, 3, gl.BYTE, true, 12, 8);
    } else {
      gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 28, 0);
      gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 28, 16);
    }
    gl.uniform1f(u.u_unidad, m.compacta ? 32.767 : 1);
    gl.uniform3fv(u.u_mover, mover);
    gl.uniform2fv(u.u_limites, limites);
    const sueltos = { u_giro: giro, u_presente: presente, u_azul: azul, u_frente: frente, u_corte: corte, u_angulo: angulo, u_plano: plano, u_pulido: pulido, u_metal: metal, u_marcas: marcas };
    for (const [k, v] of Object.entries(sueltos)) if (u[k]) gl.uniform1f(u[k], v);
    if (u.u_base) gl.uniform3fv(u.u_base, base);
    const n = Math.round((m.n * parte) / 3) * 3;
    if (presente < 1 && u.u_base) {
      // Primero solo la profundidad, para que al desvanecerse no se vea por dentro
      gl.colorMask(false, false, false, false);
      gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_SHORT, 0);
      gl.colorMask(true, true, true, true);
    }
    gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_SHORT, 0);
  };

  /** `p` va de 0 a 4, un entero por paso. Antes de 0 la sección apenas va entrando. */
  const pintar = (p: number) => {
    const [giro, altura, mw, mh, x, y, z] = camara(p);
    const [cg, sg, ca, sa] = [Math.cos(giro), Math.sin(giro), Math.cos(altura), Math.sin(altura)];
    // Se mira desde la mejilla (+x), con los dientes de enfrente a la derecha
    const dx = [-sg, cg, 0], hacia = [ca * cg, ca * sg, sa], arriba = [-sa * cg, -sa * sg, ca];
    const e = 0.92 * Math.min(ancho / mw, caja.alto / mh);
    // Si sobra alto, como en celular, la pieza sube hacia la palabra
    const sube = caja.centro + (0.65 * (caja.alto - (e * mh) / 0.92)) / alto;

    const columnas = (f: number[][]) => [0, 1, 2].flatMap((k) => f.map((x) => x[k]));

    const escaneo = Math.min(1, Math.max(0, (p + 0.45) / 1.15));
    // La fresa baja dando vueltas y va dejando la corona a la vista
    const avance = Math.min(1, Math.max(0, (p - INICIO) / (FIN - INICIO)));
    const angulo = avance * VUELTAS * 2 * Math.PI;
    const corte = TECHO - 0.02 + (FONDO - PASADA - TECHO) * avance;
    const hay = tramo(p, 2.14, 2.3) * (1 - tramo(p, 2.93, 3.07));
    const baja = [0, 0, -7 * tramo(p, 2.92, 3.08)];
    const fresaEn = (v: number, alza = 0) => {
      const a = v * VUELTAS * 2 * Math.PI;
      return [Math.cos(a) * (POZO - FRESA), Math.sin(a) * (POZO - FRESA), Math.max(FONDO, TECHO - 0.02 + (FONDO - PASADA - TECHO) * v) + alza];
    };
    const herramienta = { mover: fresaEn(avance, 16 * (1 - tramo(p, 2.2, INICIO)) + 22 * tramo(p, FIN, 3.02)), presente: tramo(p, 2.2, 2.28) * (1 - tramo(p, 2.94, 3.02)) };
    const bloque = { presente: hay, base: [0.83, 0.86, 0.89], pulido: 0.12 };
    const piezas: [Pieza, Modo][] = [
      [corona, {
        mover: [0, 0, 13.5 * (1 - tramo(p, 1.42, 1.78))],
        presente: tramo(p, 1.4, 1.5),
        azul: 1 - tramo(p, 1.82, 1.96),
        corte: avance > 0 && avance < 1 ? corte : -99,
        angulo,
        base: [0.97, 0.9, 0.79],
        pulido: 1 - 0.75 * hay,
        marcas: tramo(p, 2.2, 2.3) * (1 - tramo(p, 3.08, 3.36)),
      }],
      [arcada, { presente: 1 - tramo(p, 2, 2.16), frente: escaneo < 1 ? 24 - 50 * escaneo : -99 }],
      [linea, { presente: 1 - tramo(p, 1.75, 1.85), plano: 1, parte: Math.min(1, Math.max(0, (p - 1.2) / 0.25)), sinSombra: true }],
      [filo, { ...herramienta, azul: 1, pulido: 1 }],
      [vastago, { ...herramienta, base: [0.8, 0.85, 0.92], metal: 1 }],
      [disco, { ...bloque, mover: baja }],
      [suelo, { ...bloque, giro: angulo, mover: [0, 0, corte + baja[2]], limites: [FONDO + baja[2], TECHO + baja[2] - 0.01] }],
    ];
    // Lo sólido va primero y lo que se está desvaneciendo se mezcla encima
    piezas.sort((x, y) => +((x[1].presente ?? 1) < 1) - +((y[1].presente ?? 1) < 1));

    // La luz va pegada a la cámara. Primero se dibuja lo que ella alcanza a ver.
    const largo = Math.hypot(...CLAVE);
    const luz = [0, 1, 2].map((k) => (dx[k] * CLAVE[0] + arriba[k] * CLAVE[1] + hacia[k] * CLAVE[2]) / largo);
    const h = Math.hypot(luz[0], luz[1]) || 1, lx = [-luz[1] / h, luz[0] / h, 0];
    const ly = [luz[1] * lx[2] - luz[2] * lx[1], luz[2] * lx[0] - luz[0] * lx[2], luz[0] * lx[1] - luz[1] * lx[0]];
    const mLuz = columnas([lx, ly, luz]), radio = 27 - 18 * tramo(p, 3.1, 3.36);

    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.enableVertexAttribArray(0);
    gl.enableVertexAttribArray(1);
    gl.disable(gl.BLEND);
    gl.bindTexture(gl.TEXTURE_2D, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, marco);
    gl.viewport(0, 0, MAPA, MAPA);
    gl.clearColor(1, 1, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(sombras.p);
    gl.uniformMatrix3fv(sombras.u.u_vista, false, mLuz);
    gl.uniform3f(sombras.u.u_centro, x, y, z);
    gl.uniform2f(sombras.u.u_escala, 1 / radio, 1 / radio);
    gl.uniform1f(sombras.u.u_sube, 0);
    gl.uniform1f(sombras.u.u_foco, 0);
    for (const [m, modo] of piezas) if (!modo.sinSombra) poner(sombras, m, modo);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindTexture(gl.TEXTURE_2D, mapa);
    gl.viewport(0, 0, ancho, alto);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const mVista = columnas([dx, arriba, hacia]);
    const encuadrar = ({ p: programa, u }: typeof escena) => {
      gl.useProgram(programa);
      gl.uniformMatrix3fv(u.u_vista, false, mVista);
      gl.uniform3f(u.u_centro, x, y, z);
      gl.uniform2f(u.u_escala, e / ancho, e / alto);
      gl.uniform1f(u.u_sube, sube);
    };
    encuadrar(escena);
    gl.uniform1f(escena.u.u_foco, 1 / 110);
    gl.uniform1f(escena.u.u_grano, Math.max(1, Math.round(ancho / canvas.clientWidth)));
    gl.uniformMatrix3fv(escena.u.u_luz, false, mLuz);
    gl.uniform1f(escena.u.u_radio, radio);
    for (const [m, modo] of piezas) poner(escena, m, modo);

    const polvo = tramo(avance, 0, 0.04) * (1 - tramo(avance, 0.97, 1));
    if (polvo <= 0) return;
    for (let i = 0; i < POLVO; i++) {
      // Cada grano sale de donde iba la fresa y cae. Todo depende del scroll, así también va en reversa.
      const edad = (avance * 26 + azar(i)) % 1, [fx, fy, fz] = fresaEn(Math.max(0, avance - edad / 26));
      const a = azar(i + 300) * 2 * Math.PI, v = 1 + 4.5 * azar(i + 600);
      granos.set([fx + Math.cos(a) * v * edad, fy + Math.sin(a) * v * edad, fz + 0.4 + edad * (5 + 9 * azar(i + 900)) - 9 * edad * edad, 1 - edad], i * 4);
    }
    encuadrar(nube);
    gl.uniform1f(nube.u.u_presente, polvo);
    gl.uniform1f(nube.u.u_punto, e * 0.13);
    gl.disableVertexAttribArray(1);
    gl.depthMask(false);
    gl.bindBuffer(gl.ARRAY_BUFFER, bufferGranos);
    gl.bufferData(gl.ARRAY_BUFFER, granos, gl.DYNAMIC_DRAW);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.POINTS, 0, POLVO);
    gl.depthMask(true);
  };

  return { medir, pintar };
}
