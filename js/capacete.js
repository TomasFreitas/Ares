// Capacete espartano em WebGL2 puro: casco oco, olhos e boca vazados, crista com cortes em cunha. O
// acabamento é o da logo: placas chapadas, traço preto fino e sombra suave. Sai de ferramentas/capacete.py.
(async () => {
  const tela = $('#capacete'), hero = $('.hero');
  const semDesenho = () => { tela.hidden = true; $('.reserva').hidden = false; };
  const gl = tela.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) return semDesenho();
  let malha;
  const placas = new Image(), cortes = new Image();
  try {
    placas.src = 'assets/placas.webp?v=16'; cortes.src = 'assets/crista.webp?v=16';
    const [r] = await Promise.all([fetch('assets/capacete.bin?v=16'), placas.decode(), cortes.decode()]);
    if (!r.ok) throw new Error(r.status);
    malha = await r.arrayBuffer();
  } catch { return semDesenho(); }

  const CENA = `#version 300 es
    precision highp float;
    uniform vec2 giro, prop, centro; uniform float escala;
    vec3 vira(vec3 q){
      float a = giro.x, b = giro.y;
      q.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * q.xz;
      q.yz = mat2(cos(b), sin(b), -sin(b), cos(b)) * q.yz;
      return q;
    }
    vec4 projeta(vec3 q){ return vec4((q.xy * 6. / (6. - q.z) * escala + centro) * prop, -q.z * .3, 1.); }`;
  const VERT = CENA + `
    layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in float u; layout(location=3) in vec2 af;
    uniform float espelho, traco;
    out vec3 o, no, q; out vec2 ch, luz; out float face;
    void main(){
      o = p * 1.3; luz = af; face = n.x; ch = vec2(u * 1.6 / 1.5707963, (.60 - o.y) / 1.68);
      vec3 lado = vec3(espelho, 1., 1.);
      no = vira(n * lado); q = vira((o + n * traco) * lado); gl_Position = projeta(q);
    }`;
  const TINTA = `#version 300 es
    precision highp float;
    uniform sampler2D arte; uniform float some, traco;
    in vec3 o, no, q; in vec2 ch, luz; in float face; out vec4 saida;
    const vec3 PRETO = vec3(.022, .022, .026), LUZ = vec3(-.52, .55, .65);
    // degrau de um tom para o outro, com a borda alisada em um pixel
    float corte(float v, float onde){ float f = fwidth(v) * .7 + .001; return smoothstep(onde - f, onde + f, v); }
    // traço fino na borda de uma forma: t vale .5 na linha, e a largura é medida em pixels
    float linha(float t, float larg){ float w = clamp(fwidth(t), .01, .14) * larg; return 1. - smoothstep(w * .5, w, abs(t - .5)); }
    // sombra natural: clareia aos poucos para o lado da luz e escurece nos cantos fechados
    float sombra(vec3 N){ return mix(.34, 1.10, smoothstep(-.65, .85, dot(N, normalize(LUZ)))) * mix(.50, 1., smoothstep(.15, .85, luz.x)); }`;
  const CASCO = TINTA + `
    void main(){
      vec3 N = normalize(no), t = texture(arte, ch).rgb;
      float s = sombra(N);
      vec3 fora = mix(vec3(.105, .108, .122), vec3(.385, .395, .420), corte(t.g, .5));
      fora = mix(fora, vec3(.690, .702, .728), corte(t.r, .5));
      fora = mix(fora, vec3(.930, .938, .952), corte(t.b, .5)) * s;
      fora = mix(fora, PRETO, linha(t.g, 2.4));
      vec3 dentro = vec3(.250, .258, .285) * s;       // por dentro: ferro escuro, para o vão aparecer como vão
      saida = vec4(traco > 0. ? PRETO : mix(dentro, fora, corte(luz.y, .5)), 1.) * some;
    }`;
  const CRISTA = TINTA + `
    void main(){
      vec3 N = normalize(no), t = texture(arte, vec2((o.z + .92) / 1.72, (1.04 - o.y) / 1.90)).rgb;
      const vec3 VIVO = vec3(.860, .020, .130), FUNDO = vec3(.560, .010, .075);
      vec3 lado = mix(FUNDO, VIVO, corte(t.r, .5));
      // frente e dorso: fundo escuro com riscos pretos que afinam
      float alto = length(o.yz - vec2(.05, 0.)), fio = abs(abs(o.x) / .12 - .42) - .10 * smoothstep(1.12, .62, alto);
      vec3 borda = mix(PRETO, FUNDO, corte(fio, 0.));
      vec3 cor = mix(borda, lado, corte(face, .5)) * mix(1., sombra(N), .75);
      cor = mix(PRETO, cor, corte(t.g, .5));
      saida = vec4(traco > 0. ? PRETO : cor, 1.) * some;
    }`;
  function programa(vert, frag, nomes) {
    const prog = gl.createProgram();
    for (const [tipo, fonte] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]]) {
      const s = gl.createShader(tipo);
      gl.shaderSource(s, fonte); gl.compileShader(s); gl.attachShader(prog, s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(prog)); return null; }
    return { prog, u: Object.fromEntries(nomes.map(n => [n, gl.getUniformLocation(prog, n)])) };
  }
  const nomes = ['giro', 'prop', 'centro', 'escala', 'some', 'traco', 'espelho'];
  const casco = programa(VERT, CASCO, nomes), crista = programa(VERT, CRISTA, nomes);
  if (!casco || !crista) return semDesenho();

  const guarda = (alvo, dados) => { gl.bindBuffer(alvo, gl.createBuffer()); gl.bufferData(alvo, dados, gl.STATIC_DRAW); };
  const campo = (l, tam, tipo, passo, ini) => {
    gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, tam, tipo, true, passo, ini);
  };
  const fina = gl.getExtension('EXT_texture_filter_anisotropic');
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  let ini = 0;
  for (const [peca, arte] of [[casco, placas], [crista, cortes]]) {
    const [vertices, indices] = new Uint32Array(malha, ini, 2);
    peca.vao = gl.createVertexArray(); gl.bindVertexArray(peca.vao); peca.indices = indices;
    guarda(gl.ARRAY_BUFFER, new Uint8Array(malha, ini + 8, vertices * 16));
    guarda(gl.ELEMENT_ARRAY_BUFFER, new Uint8Array(malha, ini + 8 + vertices * 16, indices * 2));
    campo(0, 3, gl.SHORT, 16, 0); campo(1, 3, gl.SHORT, 16, 6); campo(2, 1, gl.SHORT, 16, 12); campo(3, 2, gl.UNSIGNED_BYTE, 16, 14);
    ini += 8 + vertices * 16 + Math.ceil(indices / 2) * 4;
    peca.arte = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, peca.arte);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, arte); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    if (fina) gl.texParameterf(gl.TEXTURE_2D, fina.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  }
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);

  let larg = 1, alt = 1, cy = 0, escala = .7, inicio = 0, visivel = true;
  const POSE = -Math.PI / 3, VOLTA = Math.PI * 2; // a pose da logo
  let gx = calmo ? POSE : POSE - 1.3, gy = 0, vx = 0, vy = 0, alvoX = POSE, alvoY = 0, dentro = false, pega = null;
  function ajusta() {
    larg = tela.clientWidth; alt = tela.clientHeight;
    const dpr = Math.min(devicePixelRatio, 2), largo = larg > 760;
    tela.width = larg * dpr; tela.height = alt * dpr;
    gl.viewport(0, 0, tela.width, tela.height);
    escala = Math.min(largo ? .72 : .66, larg / alt * (largo ? .8 : 1.12)); cy = largo ? -.03 : -.08;
    if (calmo) quadro(0);
  }
  const limita = (v, m) => m * Math.tanh(v / m); // endurece perto do limite, sem batente seco
  // passar o cursor vira o capacete; segurar e arrastar dá a volta inteira, e soltar devolve com mola
  hero.addEventListener('pointermove', e => {
    if (pega) {
      alvoX = pega.gx + (e.clientX - pega.x) * .009;
      alvoY = limita(pega.gy + (e.clientY - pega.y) * .004, .4);
    } else if (e.pointerType === 'mouse') {
      dentro = true;
      alvoX = POSE + (e.clientX / innerWidth * 2 - 1) * .8;
      alvoY = ((e.clientY - tela.getBoundingClientRect().top) / alt * 2 - 1) * .25;
    }
    if (calmo) { gx = alvoX; gy = alvoY; quadro(0); }
  });
  hero.addEventListener('pointerleave', () => { if (!pega) dentro = false; });
  tela.addEventListener('pointerdown', e => {
    pega = { x: e.clientX, y: e.clientY, gx, gy };
    try { tela.setPointerCapture(e.pointerId); } catch {}
  });
  // volta pelo caminho mais curto
  const solta = () => { pega = null; dentro = false; gx -= Math.round((gx - POSE) / VOLTA) * VOLTA; };
  tela.addEventListener('pointerup', solta); tela.addEventListener('pointercancel', solta);

  function quadro(agora) {
    inicio ||= agora;
    const s = (agora - inicio) / 1000;
    if (!calmo) {
      // sem ninguém mexendo, balança devagar
      const ax = pega || dentro ? alvoX : POSE + Math.sin(s * .7) * .3, ay = pega || dentro ? alvoY : Math.sin(s * .5) * .06;
      const forca = pega ? .16 : .035, freio = pega ? .6 : .86;
      vx = (vx + (ax - gx) * forca) * freio; vy = (vy + (ay - gy) * forca) * freio;
      gx += vx; gy += vy;
    }
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    for (const { prog, u, vao, arte, indices } of [casco, crista]) {
      gl.useProgram(prog); gl.bindVertexArray(vao); gl.bindTexture(gl.TEXTURE_2D, arte);
      gl.uniform1f(u.escala, escala); gl.uniform1f(u.some, calmo ? 1 : Math.min(1, s / .5));
      gl.uniform2f(u.giro, gx, gy); gl.uniform2f(u.prop, alt / larg, 1); gl.uniform2f(u.centro, 0, cy);
      // cada metade é desenhada duas vezes: o contorno preto, um fio maior e do avesso, e a peça em si
      for (const espelho of [1, -1]) for (const traco of [.009, 0]) {
        gl.uniform1f(u.espelho, espelho); gl.uniform1f(u.traco, traco);
        gl.frontFace((espelho > 0) === (traco > 0) ? gl.CW : gl.CCW);
        gl.drawElements(gl.TRIANGLES, indices, gl.UNSIGNED_SHORT, 0);
      }
    }
  }
  new ResizeObserver(ajusta).observe(tela); ajusta();
  if (calmo) return;
  aoVer(hero, v => { visivel = v; }, 0);
  (function roda(agora) { requestAnimationFrame(roda); if (visivel && agora) quadro(agora); })(0);
})();
