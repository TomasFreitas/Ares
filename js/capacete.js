// Capacete em 3D: 35 mil pontos tirados da logo, em WebGL puro.
// Arquivo capacete.bin, 10 bytes por ponto: posição (3 int16), cor (3 uint8) e sorteio (1 uint8).
(async () => {
  const tela = $('#capacete'), hero = $('.hero');
  const semDesenho = () => { tela.hidden = true; $('.reserva').hidden = false; };
  const gl = tela.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true });
  if (!gl) return semDesenho();
  let dados;
  try {
    const r = await fetch('assets/capacete.bin');
    if (!r.ok) throw new Error(r.status);
    dados = await r.arrayBuffer();
  } catch { return semDesenho(); }

  const VERT = `
    attribute vec3 p; attribute vec3 c; attribute float r;
    uniform float t, junta, rola, dpr, alt; uniform vec2 giro, prop, mouse, centro; uniform float escala;
    varying vec4 cor;
    float h(float n){ return fract(sin(n * 91.7) * 4375.5); }
    void main(){
      vec3 q = p * 1.2;
      vec3 longe = normalize(vec3(h(r + p.x) - .5, h(r + p.y + 3.) - .5, h(p.x + p.y + 7.) - .5) + 1e-4);
      float k = clamp(junta * 1.7 - r * .7, 0., 1.); k = 1. - pow(1. - k, 3.);
      q = mix(longe * (1.4 + r * 1.8), q, k);
      q += longe * rola * rola * 1.7;
      q += .006 * sin(t * 1.3 + vec3(r * 40., r * 31., r * 23.));
      float a = giro.x, b = giro.y;
      q.xz = mat2(cos(a), sin(a), -sin(a), cos(a)) * q.xz;
      q.yz = mat2(cos(b), -sin(b), sin(b), cos(b)) * q.yz;
      vec2 d = q.xy - mouse; float perto = smoothstep(.42, 0., length(d));
      q.xy += normalize(d + 1e-4) * perto * (.05 + .13 * r);
      q.z += perto * .35 * r;
      float w = 3.4 - q.z;
      gl_Position = vec4((q.xy * 3.4 / w * escala + centro) * prop, -q.z * .2, 1.);
      gl_PointSize = max(1., dpr * alt * escala * .0052 * 3.4 / w);
      float luz = smoothstep(1.3, 0., length(q.xy - mouse));
      vec3 base = c * 1.12 + c * c * .35;
      cor = vec4(base * (.72 + .75 * luz) + vec3(.5, .02, .05) * perto, (1. - rola) * mix(.25, 1., k));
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
  [['p', 3, gl.SHORT, 0], ['c', 3, gl.UNSIGNED_BYTE, 6], ['r', 1, gl.UNSIGNED_BYTE, 9]].forEach(([n, tam, tipo, ini]) => {
    const l = gl.getAttribLocation(prog, n);
    gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, tam, tipo, true, 10, ini);
  });
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const u = Object.fromEntries(['t', 'junta', 'rola', 'dpr', 'alt', 'giro', 'prop', 'mouse', 'centro', 'escala'].map(n => [n, gl.getUniformLocation(prog, n)]));
  const total = dados.byteLength / 10;

  let larg = 1, alt = 1, dpr = 1, cx = 0, cy = 0, escala = .7;
  let mx = 9, my = 9, amx = 9, amy = 9, gx = -.35, gy = 0, inicio = 0, visivel = true, toque = -Infinity;
  function ajusta() {
    larg = tela.clientWidth; alt = tela.clientHeight; dpr = Math.min(devicePixelRatio, 2);
    tela.width = larg * dpr; tela.height = alt * dpr;
    gl.viewport(0, 0, tela.width, tela.height);
    // no computador fica à direita do nome; no celular, centrado na faixa de cima
    const largo = innerWidth > 920;
    cx = largo ? Math.min(.44 * larg, 500) / alt * .98 : 0; cy = largo ? .03 : 0;
    escala = largo ? .78 : Math.min(.86, larg / alt * .92);
    if (calmo) quadro(0);
  }
  // cursor em coordenadas do capacete
  const aponta = e => {
    const r = tela.getBoundingClientRect();
    mx = (((e.clientX - r.left) / r.width * 2 - 1) * larg / alt - cx) / escala;
    my = ((1 - (e.clientY - r.top) / r.height * 2) - cy) / escala;
    if (e.pointerType !== 'mouse') toque = performance.now();
  };
  function quadro(agora) {
    inicio ||= agora;
    const s = (agora - inicio) / 1000, parado = agora - toque > 2500 && (matchMedia('(hover: none)').matches || mx === 9);
    // sem mouse, a luz passeia sozinha
    const ax = parado ? .7 * Math.sin(s * .7) : mx, ay = parado ? .5 * Math.sin(s * .9) : my;
    if (amx === 9) { amx = ax; amy = ay; }
    amx += (ax - amx) * .1; amy += (ay - amy) * .1;
    const alvo = Math.max(-1.6, Math.min(1.6, ax));
    gx += (alvo * .3 + Math.sin(s * .5) * .12 - gx) * .05;
    gy += (Math.max(-1, Math.min(1, ay)) * -.16 - gy) * .05;
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(u.t, s); gl.uniform1f(u.junta, calmo ? 1 : Math.min(1, s / 2.4));
    gl.uniform1f(u.rola, calmo ? 0 : Math.min(1, Math.max(0, scrollY / (hero.offsetHeight * .85))));
    gl.uniform1f(u.dpr, dpr); gl.uniform1f(u.alt, alt); gl.uniform1f(u.escala, escala);
    gl.uniform2f(u.giro, calmo ? .2 : gx, calmo ? 0 : gy); gl.uniform2f(u.prop, alt / larg, 1);
    gl.uniform2f(u.mouse, calmo ? .4 : amx, calmo ? .4 : amy); gl.uniform2f(u.centro, cx, cy);
    gl.drawArrays(gl.POINTS, 0, total);
  }
  new ResizeObserver(ajusta).observe(tela); ajusta();
  if (calmo) return;
  hero.addEventListener('pointermove', aponta);
  hero.addEventListener('pointerdown', aponta);
  // clicar no capacete desmonta e monta de novo
  tela.addEventListener('click', () => { if (Math.hypot(mx, my) < 1) inicio = performance.now() - 500; });
  aoVer(hero, v => { visivel = v; }, 0);
  (function roda(agora) { requestAnimationFrame(roda); if (visivel && agora) quadro(agora); })(0);
})();
