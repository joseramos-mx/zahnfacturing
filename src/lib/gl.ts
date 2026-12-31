/** Compila un programa de WebGL y devuelve sus uniforms por nombre. a_pos queda en 0 y a_normal en 1. */
export function programa(gl: WebGLRenderingContext, vertice: string, fragmento: string) {
  const p = gl.createProgram();
  for (const [tipo, codigo] of [[gl.VERTEX_SHADER, vertice], [gl.FRAGMENT_SHADER, fragmento]] as const) {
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
    const nombre = gl.getActiveUniform(p, i)!.name.replace("[0]", "");
    u[nombre] = gl.getUniformLocation(p, nombre)!;
  }
  return { p, u };
}
