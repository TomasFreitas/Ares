// Capacete da logo esculpido em 3D, em WebGL2 puro: casco oco, chapas com altura, sulcos fundos e sombra
// projetada. A pintura é chapada, nas cores do site: cada chapa tem um tom na luz e outro na sombra, com corte seco. Malha e altura saem de ferramentas/capacete.py.
(async () => {
  const tela = $('#capacete'), hero = $('.hero');
  const semDesenho = () => { tela.hidden = true; $('.reserva').hidden = false; };
  const gl = tela.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) return semDesenho();
  let malha;
  const placas = new Image(), cortes = new Image();
  try {
    placas.src = 'assets/placas.webp?v=20'; cortes.src = 'assets/crista.webp?v=20';
    const [r] = await Promise.all([fetch('assets/capacete.bin?v=20'), placas.decode(), cortes.decode()]);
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
  const LUZ = `
    const vec3 SOL = vec3(-.500, .600, .625);
    // posição vista pela luz, para o mapa de sombra
    vec3 daLuz(vec3 q){
      vec3 z = normalize(SOL), x = normalize(cross(vec3(0., 1., 0.), z)), y = cross(z, x);
      return vec3(dot(q, x), dot(q, y), -dot(q, z)) / 1.55;
    }`;
  const VERT = CENA + LUZ + `
    layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in float u; layout(location=3) in vec2 af;
    uniform float espelho, traco, passe;
    out vec3 o, no, q, nm; out vec2 ch, luz;
    void main(){
      o = p * 1.4; luz = af; ch = vec2(u * 1.6 / 1.5707963, (.60 - o.y) / 1.68);
      vec3 lado = vec3(espelho, 1., 1.);
      nm = n; no = vira(n * lado); q = vira((o + n * traco) * lado);
      gl_Position = passe > .5 ? vec4(daLuz(q), 1.) : projeta(q);
    }`;
  const BASE = `#version 300 es
    precision highp float; precision highp sampler2DShadow;
    uniform sampler2D arte; uniform sampler2DShadow mapa; uniform float some, traco, espelho; uniform vec2 giro;
    in vec3 o, no, q, nm; in vec2 ch, luz; out vec4 saida;` + LUZ + `
    vec3 vira(vec3 q){
      float a = giro.x, b = giro.y;
      q.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * q.xz;
      q.yz = mat2(cos(b), sin(b), -sin(b), cos(b)) * q.yz;
      return q;
    }
    float corte(float v){ float f = clamp(fwidth(v), .004, .2) * .7; return smoothstep(.5 - f, .5 + f, v); }
    float projetada(vec3 N){
      vec3 s = daLuz(q + N * .022) * .5 + .5; float t = 0.;
      for (int i = 0; i < 9; i++) t += texture(mapa, vec3(s.xy + (vec2(i % 3, i / 3) - 1.) * 1.7 / 1024., s.z - .003));
      return t / 9.;
    }
    // relevo: anda pela altura na direção do olhar, para o sulco ter fundo de verdade
    float nivel; vec2 tam;
    float alt(vec2 c){ return textureLod(arte, c, nivel).g; }
    vec2 fundo(vec2 c, vec3 vt, vec2 esc, float prof){
      vec2 passo = -vt.xy / max(vt.z, .30) * prof * esc / 14.; float z = 1., a = alt(c), za = 1., aa = a;
      for (int i = 0; i < 14 && a < z; i++) { za = z; aa = a; z -= 1. / 14.; c += passo; a = alt(c); }
      float k = (za - aa) / max((za - aa) + (a - z), 1e-4);
      return z < 1. ? c - passo * (1. - clamp(k, 0., 1.)) : c;
    }
    float sulco(vec2 c, vec3 lt, vec2 esc, float prof){      // sombra que uma chapa faz na outra
      float h = alt(c), s = 1.; vec2 passo = lt.xy / max(lt.z, .25) * prof * esc;
      for (int i = 1; i <= 8; i++) { float k = float(i) / 8.; s = min(s, 1. - clamp((alt(c + passo * k * (1. - h)) - h - k * (1. - h)) * 3.5, 0., 1.)); }
      return s;
    }
    // divide luz e sombra num corte seco, sem serrilhado
    float chapa(float v, float m){ float f = clamp(fwidth(v), .002, .1) * .8; return smoothstep(m - f, m + f, v); }
    const vec3 PRETO = vec3(.039, .039, .043);
    void prepara(vec2 c){ tam = vec2(textureSize(arte, 0)); vec2 a = dFdx(c) * tam, b = dFdy(c) * tam; nivel = max(0., .5 * log2(max(dot(a, a), dot(b, b)))); }`;
  const CASCO = BASE + `
    void main(){
      if (traco > 0.) { saida = vec4(PRETO, 1.) * some; return; }
      const vec2 ESC = vec2(1. / 1.5707963, -1. / 1.68); const float PROF = .044;
      vec3 N = normalize(no), V = normalize(vec3(0., 0., 6.) - q), L = normalize(SOL);
      vec3 T = normalize(vec3(nm.z, 0., -nm.x) + 1e-5), B = cross(normalize(nm), T), lado = vec3(espelho, 1., 1.);
      T = vira(T * lado); B = vira(B * lado);
      prepara(ch);
      float fora = smoothstep(.80, .97, luz.y), corteFace = smoothstep(.15, .45, luz.y);
      vec2 c = fundo(ch, vec3(dot(V, T), dot(V, B), dot(V, N)), ESC, PROF * fora);
      vec3 t = texture(arte, c).rgb;
      float s = projetada(N) * mix(1., sulco(c, vec3(dot(L, T), dot(L, B), dot(L, N)), ESC, PROF), fora);
      float luzes = chapa(dot(N, L) * .5 + .5, .60) * chapa(s, .5);
      vec3 clara = mix(vec3(.667, .690, .729), vec3(1.), luzes), media = mix(vec3(.333, .349, .384), vec3(.549, .569, .612), luzes);
      vec3 cor = mix(mix(PRETO, media, corte(t.b)), clara, corte(t.r));
      // espessura da chapa, trilho da crista e lado de dentro: preto
      saida = vec4(mix(PRETO, cor, step(.5, fora) * step(.5, corteFace)), 1.) * some;
    }`;
  const CRISTA = BASE + `
    void main(){
      if (traco > 0.) { saida = vec4(PRETO, 1.) * some; return; }
      const vec2 ESC = vec2(1. / 2.20, -1. / 2.30); const float PROF = .050;
      vec2 c = vec2((o.z + 1.15) / 2.20, (1.25 - o.y) / 2.30);
      vec3 N = normalize(no), V = normalize(vec3(0., 0., 6.) - q), L = normalize(SOL), lado = vec3(espelho, 1., 1.);
      vec3 T = vira(vec3(0., 0., 1.)), B = vira(vec3(0., 1., 0.)), F = vira(vec3(espelho, 0., 0.));
      prepara(c);
      float plana = smoothstep(.45, .75, nm.x);
      c = fundo(c, vec3(dot(V, T), dot(V, B), dot(V, F)), ESC, PROF * plana);
      vec3 t = texture(arte, c).rgb;
      // frente e dorso: fendas no sentido dos fios
      float x = abs(o.x) * 34., fenda = smoothstep(.35, 1., .5 - .5 * sin(x)) * (1. - plana);
      float s = projetada(N) * mix(1., sulco(c, vec3(dot(L, T), dot(L, B), dot(L, F)), ESC, PROF), plana);
      float luzes = chapa(dot(N, L) * .5 + .5, .42) * chapa(s, .5);
      vec3 cor = mix(vec3(.50, .035, .070), vec3(.784, .063, .118), max(corte(t.r) * plana, 1. - plana) * luzes);
      saida = vec4(mix(PRETO, cor, max(corte(t.b), 1. - plana) * (1. - step(.55, fenda))), 1.) * some;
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
  const nomes = ['giro', 'prop', 'centro', 'escala', 'some', 'traco', 'espelho', 'passe', 'arte', 'mapa'];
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
  // mapa de sombra
  const LADO = 1024, mapa = gl.createTexture(), alvoLuz = gl.createFramebuffer();
  gl.bindTexture(gl.TEXTURE_2D, mapa);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, LADO, LADO);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.bindFramebuffer(gl.FRAMEBUFFER, alvoLuz);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, mapa, 0);
  gl.drawBuffers([gl.NONE]); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);

  let larg = 1, alt = 1, cy = 0, escala = .7, inicio = 0, visivel = true;
  const POSE = -Math.PI / 3, VOLTA = Math.PI * 2; // a pose da logo
  let gx = calmo ? POSE : POSE - 1.3, gy = 0, vx = 0, vy = 0, alvoX = POSE, alvoY = 0, dentro = false, pega = null;
  function ajusta() {
    larg = tela.clientWidth; alt = tela.clientHeight;
    const largo = larg > 760, dpr = largo ? 2 : Math.min(devicePixelRatio, 2); // no computador, sempre em dobro: corte limpo
    tela.width = larg * dpr; tela.height = alt * dpr;
    gl.viewport(0, 0, tela.width, tela.height);
    escala = Math.min(largo ? .74 : .60, larg / alt * (largo ? .8 : 1.0)); cy = largo ? -.05 : -.10;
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
    gl.clearColor(0, 0, 0, 0);
    // primeiro a cena vista pela luz, para saber o que faz sombra em quê; depois a cena de fato
    for (const passe of [1, 0]) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, passe ? alvoLuz : null);
      gl.viewport(0, 0, passe ? LADO : tela.width, passe ? LADO : tela.height);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, passe ? null : mapa); gl.activeTexture(gl.TEXTURE0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      for (const { prog, u, vao, arte, indices } of [casco, crista]) {
        gl.useProgram(prog); gl.bindVertexArray(vao); gl.bindTexture(gl.TEXTURE_2D, arte);
        gl.uniform1i(u.arte, 0); gl.uniform1i(u.mapa, 1); gl.uniform1f(u.passe, passe);
        gl.uniform1f(u.escala, escala); gl.uniform1f(u.some, calmo ? 1 : Math.min(1, s / .5));
        gl.uniform2f(u.giro, gx, gy); gl.uniform2f(u.prop, alt / larg, 1); gl.uniform2f(u.centro, 0, cy);
        // na cena, cada metade ganha antes o contorno: um fio maior e do avesso
        for (const espelho of [1, -1]) for (const traco of passe ? [0] : [.012, 0]) {
          gl.uniform1f(u.espelho, espelho); gl.uniform1f(u.traco, traco);
          gl.frontFace((espelho > 0) === (traco > 0) ? gl.CW : gl.CCW);
          gl.drawElements(gl.TRIANGLES, indices, gl.UNSIGNED_SHORT, 0);
        }
      }
    }
  }
  new ResizeObserver(ajusta).observe(tela); ajusta();
  if (calmo) return;
  aoVer(hero, v => { visivel = v; }, 0);
  (function roda(agora) { requestAnimationFrame(roda); if (visivel && agora) quadro(agora); })(0);
})();
