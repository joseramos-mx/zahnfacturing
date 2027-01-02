/* Corona de la portada. Toda la pieza se ve pintada con grano azul de aerógrafo y donde
   pasa el cursor se descubre la cerámica. Parte de la idea del Dither Veil de React
   Bits, pero sobre el modelo 3D en vez de una foto. */

import { programa } from "./gl";

export type Punto = [number, number, number];
/** Zona descubierta: dónde está en la corona y qué tanto, de 0 a 1 */
export type Huella = [...Punto, number];

const MAX = 48;
const AZUL = "vec3(0.0, 0.459, 0.957)";

const VERTICE = `
attribute vec4 a_pos; attribute vec3 a_normal;
uniform mat3 u_vista; uniform float u_escala;
varying vec3 v_normal, v_pos, v_q; varying float v_luz;
void main() {
  v_pos = a_pos.xyz * 32.767;
  v_normal = u_vista * a_normal;
  v_luz = a_pos.w;
  v_q = u_vista * v_pos;
  gl_Position = vec4(v_q.xy * u_escala, -v_q.z / 20.0, 1.0 - v_q.z / 60.0);
}`;

const COMUN = `
precision highp float;
uniform float u_celda;
varying vec3 v_normal, v_pos, v_q; varying float v_luz;
float grano(vec2 a) { vec3 p = fract(vec3(a.xyx) * 0.1031); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
`;

const LUZ = `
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
vec3 ceramica() {
  vec3 n = normalize(v_normal);
  vec3 ojo = normalize(vec3(0.0, 0.0, 60.0) - v_q);
  vec3 r = reflect(-ojo, n);
  float d = dot(n, normalize(vec3(-0.55, 0.65, 0.55)));
  // Media lambert: la sombra nunca llega a negro, como en la porcelana
  float difusa = pow(0.5 + 0.5 * d, 1.7);
  float hueco = mix(0.42, 1.0, v_luz);
  vec3 sombra = vec3(0.40, 0.45, 0.52), clara = vec3(0.965, 0.972, 0.98);
  vec3 color = mix(sombra, clara, difusa * hueco) * mix(0.8, 1.0, v_luz);
  float fresnel = 0.05 + 0.5 * pow(1.0 - max(0.0, dot(n, ojo)), 4.0);
  float luces = ventana(r, vec3(-0.7, 0.75, 0.6), vec3(0.0, 0.0, 1.0), vec2(0.32, 0.55), 0.13)
              + 0.45 * ventana(r, vec3(0.9, 0.25, 0.5), vec3(0.0, 1.0, 0.0), vec2(0.8, 0.12), 0.08);
  color += luces * v_luz * (0.16 + fresnel);
  return min(mix(color, vec3(0.93, 0.95, 0.97), 0.35 * fresnel), 1.0);
}
`;

// 1. Un pixel por celda: qué tan clara es la corona y qué tan descubierta está
const MUESTRA = `${COMUN}${LUZ}
uniform vec4 u_huella[${MAX}];
void main() {
  float claro = smoothstep(0.42, 0.98, ceramica().g);
  // El contorno se oscurece un poco para que la silueta no se pierda en el fondo
  float orilla = pow(1.0 - max(0.0, normalize(v_normal).z), 2.5);
  float visto = 0.0;
  for (int i = 0; i < ${MAX}; i++) {
    vec4 h = u_huella[i];
    if (h.w > 0.0) visto = max(visto, h.w * (1.0 - smoothstep(0.1, 1.3, distance(v_pos, h.xyz))));
  }
  gl_FragColor = vec4(clamp(claro * 0.94 - orilla * 0.45, 0.04, 1.0), visto, 0.0, 1.0);
}`;

// 2. Aerógrafo azul: los tonos medios se deshacen en puntos y los extremos quedan limpios
const TRAMA = `${COMUN}
uniform sampler2D u_muestra; uniform float u_celdas;
void main() {
  vec2 c = floor(gl_FragCoord.xy / u_celda);
  vec4 m = texture2D(u_muestra, (c + 0.5) / u_celdas);
  if (m.a < 0.5) discard;
  float b = grano(c);
  // Donde se descubre la cerámica los puntos se abren hacia el blanco
  float t = smoothstep(0.22, 0.78, max(m.r, m.g) + (b - 0.5) * 0.75);
  // Entre punto y punto va blanco para que la frase de atrás no se vea a través
  gl_FragColor = vec4(mix(${AZUL}, vec3(0.965, 0.975, 0.985), t), 1.0);
}`;

// 3. La cerámica, solo en las celdas descubiertas
const CERAMICA = `${COMUN}${LUZ}
uniform sampler2D u_muestra; uniform float u_celdas;
void main() {
  vec2 c = floor(gl_FragCoord.xy / u_celda);
  if (texture2D(u_muestra, (c + 0.5) / u_celdas).g <= grano(c)) discard;
  vec3 color = ceramica();
  // El mismo grano, apenas, en la sombra de la cerámica
  float sombra = 1.0 - smoothstep(0.5, 0.95, color.g);
  gl_FragColor = vec4(mix(color, ${AZUL}, 0.4 * step(grano(c + 71.0), sombra * 0.5)), 1.0);
}`;

const PLANO = `attribute vec4 a_pos; varying vec3 v_normal, v_pos, v_q; varying float v_luz;
void main() { v_normal = v_pos = v_q = vec3(0.0); v_luz = 0.0; gl_Position = vec4(a_pos.xy, 0.0, 1.0); }`;

/** Celdas a lo ancho. La imagen fija va más chica para que cargue rápido. */
const CELDAS = 720;

export async function crearCorona(canvas: HTMLCanvasElement, url: string) {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: true });
  if (!gl) throw new Error("sin WebGL");
  const respuesta = await fetch(url);
  if (!respuesta.ok) throw new Error("no cargó la corona");
  const datos = await respuesta.arrayBuffer();
  const [nv, ni] = new Uint32Array(datos, 0, 2);
  const vertices = new Int16Array(datos, 8, nv * 6);
  const indices = new Uint16Array(datos, 8 + nv * 12, ni);

  const muestra = programa(gl, VERTICE, MUESTRA), trama = programa(gl, PLANO, TRAMA), ceramica = programa(gl, VERTICE, CERAMICA);
  const subir = (tipo: number, d: BufferSource) => {
    const b = gl.createBuffer();
    gl.bindBuffer(tipo, b);
    gl.bufferData(tipo, d, gl.STATIC_DRAW);
    return b;
  };
  const malla = subir(gl.ARRAY_BUFFER, vertices), cuadro = subir(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]));
  subir(gl.ELEMENT_ARRAY_BUFFER, indices);
  const textura = gl.createTexture(), fondo = gl.createRenderbuffer(), marco = gl.createFramebuffer();
  gl.enableVertexAttribArray(0);
  gl.clearColor(0, 0, 0, 0);
  let celda = 3, celdas = CELDAS;

  const ESCALA = 1 / 5.7;
  let vista: number[][] = [];
  const mirar = (giro: number, altura: number, ladeo: number) => {
    const [cg, sg, ca, sa, cl, sl] = [Math.cos(giro), Math.sin(giro), Math.cos(altura), Math.sin(altura), Math.cos(ladeo), Math.sin(ladeo)];
    const dx = [-sg, cg, 0], arriba = [-sa * cg, -sa * sg, ca];
    vista = [dx.map((x, k) => x * cl + arriba[k] * sl), arriba.map((x, k) => x * cl - dx[k] * sl), [ca * cg, ca * sg, sa]];
  };

  /** Primer punto de la corona que toca un rayo, en mm */
  const tocar = (o: number[], d: number[]): Punto | null => {
    let cerca = Infinity;
    const v = (i: number, k: number) => vertices[indices[i] * 6 + k] / 1000;
    for (let i = 0; i < ni; i += 3) {
      const ax = v(i, 0), ay = v(i, 1), az = v(i, 2);
      const e1 = [v(i + 1, 0) - ax, v(i + 1, 1) - ay, v(i + 1, 2) - az], e2 = [v(i + 2, 0) - ax, v(i + 2, 1) - ay, v(i + 2, 2) - az];
      const h = [d[1] * e2[2] - d[2] * e2[1], d[2] * e2[0] - d[0] * e2[2], d[0] * e2[1] - d[1] * e2[0]];
      const a = e1[0] * h[0] + e1[1] * h[1] + e1[2] * h[2];
      if (Math.abs(a) < 1e-9) continue;
      const s = [o[0] - ax, o[1] - ay, o[2] - az];
      const m = (s[0] * h[0] + s[1] * h[1] + s[2] * h[2]) / a;
      if (m < 0 || m > 1) continue;
      const q = [s[1] * e1[2] - s[2] * e1[1], s[2] * e1[0] - s[0] * e1[2], s[0] * e1[1] - s[1] * e1[0]];
      const n = (d[0] * q[0] + d[1] * q[1] + d[2] * q[2]) / a;
      if (n < 0 || m + n > 1) continue;
      const t = (e2[0] * q[0] + e2[1] * q[1] + e2[2] * q[2]) / a;
      if (t > 0 && t < cerca) cerca = t;
    }
    return cerca < Infinity ? [o[0] + d[0] * cerca, o[1] + d[1] * cerca, o[2] + d[2] * cerca] : null;
  };

  return {
    mirar,
    medir() {
      const ancho = canvas.parentElement!.clientWidth, dpr = Math.min(2, devicePixelRatio || 1);
      celda = Math.max(1, Math.round((ancho * dpr) / CELDAS));
      celdas = Math.round((ancho * dpr) / celda);
      canvas.width = canvas.height = celdas * celda;
      canvas.style.width = canvas.style.height = `${canvas.width / dpr}px`;
      gl.bindTexture(gl.TEXTURE_2D, textura);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, celdas, celdas, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]])
        gl.texParameteri(gl.TEXTURE_2D, k, v);
      gl.bindRenderbuffer(gl.RENDERBUFFER, fondo);
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, celdas, celdas);
      gl.bindFramebuffer(gl.FRAMEBUFFER, marco);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, textura, 0);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, fondo);
    },
    /** De -1 a 1 dentro del canvas, con y hacia arriba */
    bajoCursor(x: number, y: number) {
      // La cámara está a 60 mm y el plano de la corona mide 1/ESCALA de medio ancho
      const alMundo = (q: number[]) => [0, 1, 2].map((k) => vista[0][k] * q[0] + vista[1][k] * q[1] + vista[2][k] * q[2]);
      return tocar(alMundo([0, 0, 60]), alMundo([x / ESCALA, y / ESCALA, -60]));
    },
    pintar(huellas: Huella[]) {
      const h = new Float32Array(MAX * 4);
      huellas.slice(-MAX).forEach((x, i) => h.set(x, i * 4));
      const corona = ({ p, u }: typeof muestra) => {
        gl.useProgram(p);
        gl.bindBuffer(gl.ARRAY_BUFFER, malla);
        gl.enableVertexAttribArray(1);
        gl.vertexAttribPointer(0, 4, gl.SHORT, true, 12, 0);
        gl.vertexAttribPointer(1, 3, gl.BYTE, true, 12, 8);
        gl.uniformMatrix3fv(u.u_vista, false, [0, 1, 2].flatMap((k) => vista.map((f) => f[k])));
        gl.uniform1f(u.u_escala, ESCALA);
        if (u.u_huella) gl.uniform4fv(u.u_huella, h);
        if (u.u_celda) gl.uniform1f(u.u_celda, celda);
        if (u.u_celdas) gl.uniform1f(u.u_celdas, celdas);
        gl.enable(gl.DEPTH_TEST);
        gl.drawElements(gl.TRIANGLES, ni, gl.UNSIGNED_SHORT, 0);
      };
      gl.bindTexture(gl.TEXTURE_2D, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, marco);
      gl.viewport(0, 0, celdas, celdas);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      corona(muestra);

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.bindTexture(gl.TEXTURE_2D, textura);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(trama.p);
      gl.disable(gl.DEPTH_TEST);
      gl.disableVertexAttribArray(1);
      gl.bindBuffer(gl.ARRAY_BUFFER, cuadro);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.uniform1f(trama.u.u_celda, celda);
      gl.uniform1f(trama.u.u_celdas, celdas);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (huellas.length) corona(ceramica);
    },
  };
}
