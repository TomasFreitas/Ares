// Capacete da logo modelado em 3D, em WebGL puro. A pintura é a arte da logo, projetada na pose em que ela
// foi desenhada; o outro lado é o espelho. Malha e arte saem de ferramentas/capacete.py.
(async () => {
  const tela = $('#capacete'), hero = $('.hero');
  const semDesenho = () => { tela.hidden = true; $('.reserva').hidden = false; };
  const gl = tela.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) return semDesenho();
  let malha;
  const arte = new Image();
  try {
    arte.src = 'assets/capacete.webp?v=9';
    const [r] = await Promise.all([fetch('assets/capacete.bin?v=9'), arte.decode()]);
    if (!r.ok) throw new Error(r.status);
    malha = await r.arrayBuffer();
  } catch { return semDesenho(); }

  const VERT = `
    attribute vec3 p, n; attribute float vis, mat;
    uniform vec2 giro, prop, centro; uniform float escala, espelho; uniform mediump float traco;
    varying vec3 o, v, i; varying float ve, ma;
    vec3 vira(vec3 q){
      float a = giro.x, b = giro.y;
      q.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * q.xz;
      q.yz = mat2(cos(b), sin(b), -sin(b), cos(b)) * q.yz;
      return q;
    }
    void main(){
      vec3 lado = vec3(espelho, 1., 1.), m = normalize(n) * lado;
      o = p * 1.3; v = vira(m); i = n; ve = vis; ma = mat;
      vec3 q = vira(o * lado + m * traco);
      float w = 6. - q.z;
      gl_Position = vec4((q.xy * 6. / w * escala + centro) * prop, -q.z * .3, 1.);
    }`;
  const FRAG = `
    precision highp float;
    uniform sampler2D arte; uniform mediump float traco; uniform float some;
    varying vec3 o, v, i; varying float ve, ma;
    void main(){
      vec3 preto = vec3(.022, .02, .02);
      // onde este ponto cai na logo (mesmos números de ferramentas/capacete.py)
      vec2 t = vec2(530. + 650. * (.5 * o.x - .8660254 * o.z), 690. - 650. * o.y) / vec2(1063., 1400.);
      vec3 pintura = texture2D(arte, t).rgb;
      // o que a logo não mostra: pluma vermelha com fios escuros, metal liso
      float fi = atan(o.y - .1, o.z), fios = sin(fi * 41.) * .5 + sin(fi * 97. + 1.) * .5;
      vec3 resto = ma > .75 ? mix(vec3(.66, .01, .08), vec3(.81, .01, .11), smoothstep(-.5, 0., fios)) : vec3(.34);
      if (ma > .75) resto = mix(resto, preto, smoothstep(.1, .5, -i.y));  // por baixo da pluma
      // a crista vermelha que passa por trás não mancha o casco, nem o metal mancha a crista
      float sangue = smoothstep(.02, .06, pintura.r - pintura.g), claro = smoothstep(.12, .25, pintura.g);
      pintura = ma > .75 ? mix(pintura, resto, claro) : mix(pintura, preto, sangue);
      vec3 cor = mix(resto, pintura, smoothstep(.35, .65, ve));
      cor = mix(preto, cor, smoothstep(.2, .4, ma));
      vec3 n = normalize(v);
      float d = max(dot(n, normalize(vec3(-.12, .4, .9))), 0.), brilho = pow(max(dot(n, normalize(vec3(-.25, .4, 1.))), 0.), 22.);
      cor *= .6 + .5 * d + .2 * brilho;
      if (traco > 0.) cor = preto;
      gl_FragColor = vec4(cor, 1.) * some;
    }`;
  const prog = gl.createProgram();
  for (const [tipo, fonte] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const s = gl.createShader(tipo);
    gl.shaderSource(s, fonte); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(s)); return semDesenho(); }
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(prog)); return semDesenho(); }
  gl.useProgram(prog);

  const [vertices, indices] = new Uint32Array(malha, 0, 2), fim = 8 + vertices * 12;
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(malha, 8, vertices * 12), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint8Array(malha, fim), gl.STATIC_DRAW);
  [['p', 3, gl.SHORT, 0], ['n', 3, gl.BYTE, 6], ['vis', 1, gl.UNSIGNED_BYTE, 9], ['mat', 1, gl.UNSIGNED_BYTE, 10]].forEach(([n, tam, tipo, ini]) => {
    const l = gl.getAttribLocation(prog, n);
    gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, tam, tipo, true, 12, ini);
  });
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, arte);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);
  const u = Object.fromEntries(['giro', 'prop', 'centro', 'escala', 'espelho', 'traco', 'some'].map(n => [n, gl.getUniformLocation(prog, n)]));

  let larg = 1, alt = 1, cy = 0, escala = .7, inicio = 0, visivel = true;
  const POSE = -Math.PI / 3, VOLTA = Math.PI * 2; // a pose da logo
  let gx = calmo ? POSE : POSE - 1.3, gy = 0, vx = 0, vy = 0, alvoX = POSE, alvoY = 0, dentro = false, pega = null;
  function ajusta() {
    larg = tela.clientWidth; alt = tela.clientHeight;
    const dpr = Math.min(devicePixelRatio, 2), largo = larg > 760;
    tela.width = larg * dpr; tela.height = alt * dpr;
    gl.viewport(0, 0, tela.width, tela.height);
    escala = Math.min(largo ? .84 : .7, larg / alt * (largo ? .8 : 1.12)); cy = largo ? -.04 : -.08;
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
    gl.uniform1f(u.escala, escala); gl.uniform1f(u.some, calmo ? 1 : Math.min(1, s / .5));
    gl.uniform2f(u.giro, gx, gy); gl.uniform2f(u.prop, alt / larg, 1); gl.uniform2f(u.centro, 0, cy);
    // cada metade é desenhada duas vezes: o contorno preto, um pouco maior e do avesso, e a peça
    for (const espelho of [1, -1]) for (const traco of [.02, 0]) {
      gl.uniform1f(u.espelho, espelho); gl.uniform1f(u.traco, traco);
      gl.frontFace((espelho > 0) === (traco > 0) ? gl.CW : gl.CCW);
      gl.drawElements(gl.TRIANGLES, indices, gl.UNSIGNED_SHORT, 0);
    }
  }
  new ResizeObserver(ajusta).observe(tela); ajusta();
  if (calmo) return;
  aoVer(hero, v => { visivel = v; }, 0);
  (function roda(agora) { requestAnimationFrame(roda); if (visivel && agora) quadro(agora); })(0);
})();
