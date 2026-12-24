// Capacete em 3D: 64 mil pontos sobre um modelo fechado, em WebGL puro.
// O modelo e o formato do capacete.bin estão em ferramentas/capacete.py.
(async () => {
  const tela = $('#capacete'), hero = $('.hero');
  const semDesenho = () => { tela.hidden = true; $('.reserva').hidden = false; };
  const gl = tela.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true });
  if (!gl) return semDesenho();
  let dados;
  try {
    const r = await fetch('assets/capacete.bin?v=2');
    if (!r.ok) throw new Error(r.status);
    dados = await r.arrayBuffer();
  } catch { return semDesenho(); }

  const VERT = `
    attribute vec3 p, n; attribute float m;
    uniform float junta, dpr, alt, sombra, escala; uniform vec2 giro, prop, centro;
    varying vec4 cor;
    float h(float n){ return fract(sin(n * 91.7) * 4375.5); }
    vec3 vira(vec3 q){
      float a = giro.x, b = giro.y;
      q.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * q.xz;
      q.yz = mat2(cos(b), sin(b), -sin(b), cos(b)) * q.yz;
      return q;
    }
    void main(){
      float r = h(p.x * 3. + p.y * 7. + p.z * 5.);
      vec3 longe = normalize(vec3(h(r + p.x) - .5, h(r + p.y + 3.) - .5, h(p.x + p.y + 7.) - .5) + 1e-4);
      float k = clamp(junta * 1.7 - r * .7, 0., 1.); k = 1. - pow(1. - k, 3.);
      vec3 q = vira(mix(longe * (1.4 + r * 1.8), p * 1.2, k)), v = vira(n);
      float w = 3.4 - q.z;
      // o fundo preto fica um pouco atrás: tapa os vãos entre os pontos e desenha o contorno
      gl_Position = vec4((q.xy * 3.4 / w * escala + centro) * prop, (sombra * .07 - q.z) * .3, 1.);
      gl_PointSize = max(1., dpr * alt * escala * mix(.0068, .03, sombra) * 3.4 / w);
      // a luz fica parada e o metal gira debaixo dela
      vec3 luz = normalize(vec3(-.45, .55, .7));
      float d = max(dot(v, luz), 0.), brilho = pow(max(dot(v, normalize(luz + vec3(0., 0., 1.))), 0.), 24.);
      float crista = step(.5, m), tom = mix(m * 2., m * 2. - 1., crista);
      vec3 base = mix(vec3(.88, .9, .94), vec3(1., .04, .12), crista) * tom * (.24 + .95 * d);
      base += mix(vec3(.45), vec3(.25, .05, .05), crista) * brilho * tom;
      cor = mix(vec4(base, mix(.25, 1., k)), vec4(0., 0., 0., pow(k, 8.)), sombra);
    }`;
  const FRAG = `
    precision mediump float; varying vec4 cor;
    void main(){
      float d = length(gl_PointCoord - .5);
      if (d > .5) discard;
      gl_FragColor = vec4(cor.rgb * cor.a, cor.a);
    }`;
  const prog = gl.createProgram();
  for (const [tipo, fonte] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const s = gl.createShader(tipo);
    gl.shaderSource(s, fonte); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(s)); return semDesenho(); }
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog); gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, dados, gl.STATIC_DRAW);
  [['p', 3, gl.SHORT, 0], ['n', 3, gl.BYTE, 6], ['m', 1, gl.UNSIGNED_BYTE, 9]].forEach(([n, tam, tipo, ini]) => {
    const l = gl.getAttribLocation(prog, n);
    gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, tam, tipo, true, 10, ini);
  });
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const u = Object.fromEntries(['junta', 'dpr', 'alt', 'giro', 'prop', 'centro', 'escala', 'sombra'].map(n => [n, gl.getUniformLocation(prog, n)]));
  const total = dados.byteLength / 10;

  let larg = 1, alt = 1, dpr = 1, cy = 0, escala = .7, inicio = 0, visivel = true;
  const POSE = -.62, VOLTA = Math.PI * 2; // três quartos, olhando para a esquerda
  let gx = POSE - 1.2, gy = 0, vx = 0, vy = 0, alvoX = POSE, alvoY = 0, dentro = false, pega = null;
  function ajusta() {
    larg = tela.clientWidth; alt = tela.clientHeight; dpr = Math.min(devicePixelRatio, 2);
    tela.width = larg * dpr; tela.height = alt * dpr;
    gl.viewport(0, 0, tela.width, tela.height);
    const largo = larg > 760;
    escala = Math.min(largo ? .72 : .68, larg / alt * (largo ? .8 : 1.02)); cy = largo ? .03 : -.06;
    if (calmo) quadro(0);
  }
  const limita = (v, m) => m * Math.tanh(v / m); // endurece perto do limite, sem batente seco
  // passar o cursor vira o capacete; segurar e arrastar dá a volta inteira, e soltar devolve com mola
  hero.addEventListener('pointermove', e => {
    if (pega) {
      alvoX = pega.gx + (e.clientX - pega.x) * .009;
      alvoY = limita(pega.gy + (e.clientY - pega.y) * .005, .5);
    } else if (e.pointerType === 'mouse') {
      dentro = true;
      alvoX = POSE + (e.clientX / innerWidth * 2 - 1) * .75;
      alvoY = ((e.clientY - tela.getBoundingClientRect().top) / alt * 2 - 1) * .28;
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
      const ax = pega || dentro ? alvoX : POSE + Math.sin(s * .6) * .35, ay = pega || dentro ? alvoY : Math.sin(s * .43) * .06;
      const forca = pega ? .16 : .035, freio = pega ? .6 : .86;
      vx = (vx + (ax - gx) * forca) * freio; vy = (vy + (ay - gy) * forca) * freio;
      gx += vx; gy += vy;
    }
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(u.junta, calmo ? 1 : Math.min(1, s / 1.8));
    gl.uniform1f(u.dpr, dpr); gl.uniform1f(u.alt, alt); gl.uniform1f(u.escala, escala);
    gl.uniform2f(u.giro, gx, gy); gl.uniform2f(u.prop, alt / larg, 1); gl.uniform2f(u.centro, 0, cy);
    // primeiro um fundo preto, para o nome não vazar entre os pontos; depois o capacete
    gl.depthMask(false); gl.uniform1f(u.sombra, 1); gl.drawArrays(gl.POINTS, 0, total);
    gl.depthMask(true); gl.uniform1f(u.sombra, 0); gl.drawArrays(gl.POINTS, 0, total);
  }
  if (calmo) gx = POSE;
  new ResizeObserver(ajusta).observe(tela); ajusta();
  if (calmo) return;
  aoVer(hero, v => { visivel = v; }, 0);
  (function roda(agora) { requestAnimationFrame(roda); if (visivel && agora) quadro(agora); })(0);
})();
