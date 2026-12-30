/* Dibuja el caso en 3D con WebGL, sin librerías. Cerámica lisa sobre negro y azul
   solo para lo que cambia en cada paso. */

type Vista = [giro: number, altura: number, medioAncho: number, medioAlto: number, x: number, y: number, z: number];

// Cámara en cada momento. El origen es el centro de la corona ya colocada.
const CAMARA: [number, Vista][] = [
  [-1, [0.55, 1.15, 25.5, 17, -1.5, -4, -2]],
  [0.95, [0.1, 0.98, 25.5, 17, -1.5, -4, -2]],
  [1.35, [0.3, 0.72, 11, 10.5, 0, 0, 0]],
  [2, [0.05, 0.85, 11, 10.5, 0, 0, 0.5]],
  [2.3, [-0.35, 0.95, 14, 13, 0, 0, 0]],
  [3, [-0.75, 0.9, 12.8, 12, 0, 0, 0]],
  [3.3, [-1.2, 0.6, 5.8, 5.4, 0, 0, 0]],
  [4, [-3.6, 0.72, 5.8, 5.4, 0, 0, 0]],
];

const POZO = 6.8; // radio en mm de lo que se fresa alrededor de la corona
const DISCO = 12.4;
const TECHO = 4.9;
const FONDO = -4.6;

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
uniform mat3 u_vista; uniform vec3 u_centro, u_mover; uniform vec2 u_escala; uniform float u_unidad;
varying vec3 v_normal, v_pos, v_ojo; varying float v_luz;
void main() {
  v_pos = a_pos.xyz * u_unidad + u_mover;
  v_normal = u_vista * a_normal;
  v_luz = a_pos.w;
  vec3 q = u_vista * (v_pos - u_centro);
  v_ojo = vec3(0.0, 0.0, 110.0) - q;
  gl_Position = vec4(q.xy * u_escala, -q.z / 60.0, 1.0 - q.z / 110.0);
}`;

const FRAGMENTO = `
precision highp float;
uniform float u_frente, u_presente, u_azul, u_corte, u_plano, u_tono, u_brillo;
varying vec3 v_normal, v_pos, v_ojo; varying float v_luz;
void main() {
  vec3 n = normalize(v_normal);
  vec3 ojo = normalize(v_ojo);
  vec3 clave = normalize(vec3(-0.5, 0.62, 0.6));
  float d = max(0.0, dot(n, clave));
  float relleno = 0.5 + 0.5 * dot(n, normalize(vec3(0.6, 0.35, 0.5)));
  float sombra = v_luz * v_luz;
  float luz = sombra * (0.72 * d + 0.16 * relleno * relleno);
  // Reflejo suave de cerámica y un filo de luz en el contorno
  float reflejo = u_brillo * v_luz * pow(max(0.0, dot(n, normalize(clave + ojo))), 48.0);
  float filo = u_brillo * 0.12 * v_luz * pow(1.0 - max(0.0, dot(n, ojo)), 3.0);

  float azul = u_azul;
  // El escaneo avanza sobre y, de los dientes de enfrente a las muelas
  if (v_pos.y < u_frente) luz *= 0.05;
  else azul = max(azul, 1.0 - smoothstep(0.7, 1.0, (v_pos.y - u_frente) / 1.4));
  azul = max(azul, 1.0 - smoothstep(0.12, 0.2, abs(v_pos.z - u_corte)));

  vec3 color = vec3(luz * u_tono + reflejo + filo);
  color = mix(color, vec3(0.0, 0.178, 0.905) * (0.35 + 1.1 * luz) + reflejo * 0.5, azul);
  color = mix(color, vec3(0.0, 0.178, 0.905), step(0.0, u_plano));
  gl_FragColor = vec4(pow(min(color, 1.0), vec3(1.0 / 2.2)) * u_presente, u_presente);
}`;

/** Malla en mm con 7 números por vértice: posición, luz y normal */
class Malla {
  v: number[] = [];
  i: number[] = [];
  /** Banda entre dos aros de puntos, con la normal que da `normal` */
  banda(n: number, aro: (k: number) => number[][], normal: (k: number) => number[], luz = 1) {
    const base = this.v.length / 7;
    for (let k = 0; k <= n; k++) for (const p of aro(k)) this.v.push(...p, luz, ...normal(k));
    for (let k = 0; k < n; k++) {
      const a = base + k * 2;
      this.i.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    return this;
  }
}
const LADOS = 64;
const circulo = (k: number) => [Math.cos((k / LADOS) * 2 * Math.PI), Math.sin((k / LADOS) * 2 * Math.PI)];
const pared = (m: Malla, r: number, z0: number, z1: number, signo: number, luz = 1) =>
  m.banda(LADOS, (k) => { const [c, s] = circulo(k); return [[c * r, s * r, z0], [c * r, s * r, z1]]; }, (k) => circulo(k).map((x) => x * signo).concat(0), luz);
const tapa = (m: Malla, r0: number, r1: number, z: number, luz = 1) =>
  m.banda(LADOS, (k) => { const [c, s] = circulo(k); return [[c * r0, s * r0, z], [c * r1, s * r1, z]]; }, () => [0, 0, 1], luz);

export async function crearCaso(canvas: HTMLCanvasElement, url: string) {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: true, powerPreference: "low-power" });
  if (!gl) throw new Error("sin WebGL");
  const respuesta = await fetch(url);
  if (!respuesta.ok) throw new Error("no cargó el caso");
  const datos = await respuesta.arrayBuffer();

  const programa = (v: string, f: string) => {
    const p = gl.createProgram();
    for (const [tipo, codigo] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]] as const) {
      const s = gl.createShader(tipo)!;
      gl.shaderSource(s, codigo);
      gl.compileShader(s);
      gl.attachShader(p, s);
    }
    gl.bindAttribLocation(p, 0, "a_pos");
    gl.bindAttribLocation(p, 1, "a_normal");
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? "shader");
    const u: Record<string, WebGLUniformLocation> = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
      const { name } = gl.getActiveUniform(p, i)!;
      u[name] = gl.getUniformLocation(p, name)!;
    }
    return { p, u };
  };
  const escena = programa(VERTICE, FRAGMENTO);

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

  const disco = deMalla(pared(tapa(new Malla(), POZO, DISCO, TECHO, 0.62), DISCO, FONDO - 1, TECHO, 1, 0.55));
  const pozo = deMalla(pared(new Malla(), POZO, FONDO, TECHO, -1, 0.4));
  const suelo = deMalla(tapa(new Malla(), 0, POZO, 0, 0.4));
  const fresa = deMalla(tapa(pared(new Malla(), 0.6, 0, 16, 1), 0, 0.6, 16));
  let ancho = 0, alto = 0;

  const medir = () => {
    const { clientWidth: w, clientHeight: h } = canvas.parentElement!;
    const dpr = Math.min(2, devicePixelRatio || 1);
    ancho = canvas.width = Math.round(w * dpr);
    alto = canvas.height = Math.round(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
  };

  type Modo = { mover?: number[]; presente?: number; azul?: number; frente?: number; corte?: number; plano?: number; tono?: number; brillo?: number; parte?: number };
  const poner = (m: Pieza, { mover = [0, 0, 0], presente = 1, azul = 0, frente = -99, corte = -99, plano = -1, tono = 0.62, brillo = 0.06, parte = 1 }: Modo) => {
    if (presente <= 0 || parte <= 0) return;
    const { u } = escena;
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
    gl.uniform1f(u.u_presente, presente);
    gl.uniform1f(u.u_azul, azul);
    gl.uniform1f(u.u_frente, frente);
    gl.uniform1f(u.u_corte, corte);
    gl.uniform1f(u.u_plano, plano);
    gl.uniform1f(u.u_tono, tono);
    gl.uniform1f(u.u_brillo, brillo);
    const n = Math.round((m.n * parte) / 3) * 3;
    if (presente < 1) {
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
    const e = 0.92 * Math.min(ancho / mw, alto / mh);

    gl.viewport(0, 0, ancho, alto);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(escena.p);
    gl.enableVertexAttribArray(0);
    gl.enableVertexAttribArray(1);
    gl.uniformMatrix3fv(escena.u.u_vista, false, [0, 1, 2].flatMap((k) => [dx[k], arriba[k], hacia[k]]));
    gl.uniform3f(escena.u.u_centro, x, y, z);
    gl.uniform2f(escena.u.u_escala, e / ancho, e / alto);

    const escaneo = Math.min(1, Math.max(0, (p + 0.45) / 1.15));
    // Al fresar, el suelo del pozo baja y va dejando la corona a la vista
    const corte = TECHO - 0.02 + (FONDO - TECHO) * Math.min(1, Math.max(0, (p - 2.32) / 0.58));
    const fresando = p > 2.32 && p < 2.92;
    const hay = tramo(p, 2.16, 2.32) * (1 - tramo(p, 2.95, 3.12));
    const a = p * 60;
    const bloque = { presente: hay, tono: 0.3, brillo: 0 };
    const piezas: [Pieza, Modo][] = [
      [corona, {
        mover: [0, 0, 11 * (1 - tramo(p, 1.42, 1.78))],
        presente: tramo(p, 1.4, 1.5),
        azul: 1 - tramo(p, 1.82, 1.96),
        corte: fresando ? corte : -99,
        tono: 1,
        brillo: 0.35,
      }],
      [arcada, { presente: 1 - tramo(p, 2, 2.16), frente: escaneo < 1 ? 24 - 50 * escaneo : -99 }],
      [linea, { presente: 1 - tramo(p, 1.75, 1.85), plano: 1, parte: Math.min(1, Math.max(0, (p - 1.2) / 0.25)) }],
      [fresa, { presente: fresando ? 1 : 0, azul: 1, mover: [Math.cos(a) * 6, Math.sin(a) * 6, corte] }],
      [disco, bloque],
      [pozo, bloque],
      [suelo, { ...bloque, mover: [0, 0, corte] }],
    ];
    // Lo sólido va primero y lo que se está desvaneciendo se mezcla encima
    piezas.sort((x, y) => +((x[1].presente ?? 1) < 1) - +((y[1].presente ?? 1) < 1));
    for (const [m, modo] of piezas) poner(m, modo);
  };

  return { medir, pintar };
}
