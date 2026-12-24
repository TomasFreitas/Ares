// História: uma parada por vez, todas no mesmo formato. A rolagem ou a barra de baixo trocam a parada e o mapa viaja junto.
(() => {
  const secao = $('#historia'), lista = $('.capitulos'), barra = $('.paradas'), tela = $('#mapa'), g = tela.getContext('2d');
  secao.style.setProperty('--paradas', HISTORIA.length);
  lista.append(...HISTORIA.map(c => {
    const li = cria('li', {}, cria('b', { className: 'quando', textContent: c.ano }), cria('h3', { textContent: c.feito }), cria('strong', { textContent: c.prova }), cria('p', { textContent: c.texto }));
    if (c.chamada) li.append(cria('a', { href: '#contato', textContent: c.chamada }));
    return li;
  }));
  barra.append(...HISTORIA.map((c, i) => {
    const b = cria('button', { type: 'button' }, cria('span', { textContent: c.ano }), cria('b', { textContent: c.parada }));
    b.addEventListener('click', () => scrollTo({ top: inicioDaSecao() + (i + .5) * curso() / HISTORIA.length, behavior: calmo ? 'instant' : 'smooth' }));
    return b;
  }));
  const botoes = [...barra.children];
  const itens = [...lista.children];

  const PARAIBA = '25', SANGUE = '#c8101e', PRETO = '#0a0a0b', TERRA = '#fff', BORDA = '#b4b9c2';
  const ponto = (lon, lat) => [(lon + 180) / 360 * 1e5, (.5 - Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360)) / (2 * Math.PI)) * 1e5];
  const lugar = Object.fromEntries(Object.entries(LUGARES).map(([id, [nome, lon, lat]]) => [id, { nome, p: ponto(lon, lat) }]));
  let regioes = [], L = 0, A = 0, dpr = 1, atual = 0, cam, de, inicio = 0, rodando = false, visivel = false;

  // enquadra o capítulo no espaço disponível, com folga para os nomes
  function quadro(i) {
    const [o, s, l, n] = HISTORIA[i].quadro, [x0, y1] = ponto(o, s), [x1, y0] = ponto(l, n);
    return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, e: Math.min(L / (x1 - x0), A / (y1 - y0)) };
  }
  // a escala muda em passos iguais e um ponto da cena fica parado, como uma câmera que se afasta
  function entre(a, b, t) {
    const e = a.e * (b.e / a.e) ** t, k = Math.abs(a.e - b.e) < 1e-6 ? t : (1 / e - 1 / a.e) / (1 / b.e - 1 / a.e);
    return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, e };
  }
  const naTela = p => [(p[0] - cam.x) * cam.e + L / 2, (p[1] - cam.y) * cam.e + A / 2];

  function linha(a, b, parte, cor, larg, tracejada) {
    const [x0, y0] = naTela(a), [x1, y1] = naTela(b), cx = (x0 + x1) / 2 + (y1 - y0) * .16, cy = (y0 + y1) / 2 - Math.abs(x1 - x0) * .16;
    g.beginPath(); g.moveTo(x0, y0);
    const n = 40;
    for (let i = 1; i <= n * parte; i++) {
      const t = i / n, u = 1 - t;
      g.lineTo(u * u * x0 + 2 * u * t * cx + t * t * x1, u * u * y0 + 2 * u * t * cy + t * t * y1);
    }
    g.setLineDash(tracejada ? [9, 7] : []);
    g.strokeStyle = cor; g.lineWidth = larg; g.stroke(); g.setLineDash([]);
  }

  function desenha(agora) {
    const c = HISTORIA[atual], fim = quadro(atual), t = calmo ? 1 : Math.min(1, (agora - inicio) / 1300), s = t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
    cam = de ? entre(de, fim, s) : fim;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, L, A);
    g.setTransform(dpr * cam.e, 0, 0, dpr * cam.e, dpr * (L / 2 - cam.x * cam.e), dpr * (A / 2 - cam.y * cam.e));
    g.lineJoin = 'round'; g.lineWidth = 1 / cam.e; g.strokeStyle = BORDA;
    for (const [id, forma] of regioes) {
      g.fillStyle = id === PARAIBA ? SANGUE : c.destaque.includes(id) ? PRETO : TERRA;
      g.fill(forma); g.stroke(forma);
    }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);

    // viagens antigas ficam finas; a da temporada é traçada na hora
    for (let i = 0; i < atual; i++) HISTORIA[i].rota.slice(1).forEach((id, k) => linha(lugar[HISTORIA[i].rota[k]].p, lugar[id].p, 1, '#0a0a0b59', 1.5));
    const trechos = c.rota.length - 1, tr = calmo ? 1 : Math.max(0, Math.min(1, (agora - inicio - 700) / (700 * Math.max(1, trechos))));
    for (let k = 0; k < trechos; k++) {
      const parte = Math.max(0, Math.min(1, tr * trechos - k)), a = lugar[c.rota[k]].p, b = lugar[c.rota[k + 1]].p;
      if (parte) { linha(a, b, parte, '#fff', 7, false); linha(a, b, parte, c.falta ? SANGUE : PRETO, 3.5, c.falta); }
    }
    // os pontos entram antes dos nomes, para nenhum nome cobrir outro lugar
    const usados = c.rota.map(id => { const [x, y] = naTela(lugar[id].p); return [x - 9, y - 9, 18, 18]; });
    c.rota.forEach((id, k) => { if (k <= tr * trechos + .02) etiqueta(id, k, c.rota, usados); });
    rodando = t < 1 || tr < 1;
    if (rodando && visivel) requestAnimationFrame(desenha); else rodando = false;
  }

  // o nome fica no lado livre mais distante das linhas que saem do ponto
  function etiqueta(id, k, rota, usados) {
    const [x, y] = naTela(lugar[id].p), corpo = L < 500 ? 14 : 18;
    g.beginPath(); g.arc(x, y, 6, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 3.5; g.strokeStyle = PRETO; g.stroke();
    g.font = `800 ${corpo}px Archivo, sans-serif`;
    const w = g.measureText(lugar[id].nome).width + 16, h = corpo + 12;
    const livre = ([a, b]) => a > 6 && b > 6 && a + w < L - 6 && b + h < A - 6 && !usados.some(u => a < u[0] + u[2] && u[0] < a + w && b < u[1] + u[3] && u[1] < b + h);
    const saidas = [rota[k - 1], rota[k + 1]].filter(Boolean).map(v => { const [vx, vy] = naTela(lugar[v].p), d = Math.hypot(vx - x, vy - y) || 1; return [(vx - x) / d, (vy - y) / d]; });
    const lados = [[1, 0], [-1, 0], [0, -1], [0, 1], [.7, -.7], [-.7, -.7], [.7, .7], [-.7, .7]]
      .map(([i, j]) => ({ nota: Math.max(-1, ...saidas.map(([u, v]) => u * i + v * j)), caixa: [x - w / 2 + i * (w / 2 + 15) * (j && i ? 1.2 : 1), y - h / 2 + j * (h / 2 + 15) * (j && i ? 1.2 : 1)] }))
      .sort((m, n) => m.nota - n.nota).map(l => l.caixa);
    let [a, b] = lados.find(livre) || lados[0];
    a = Math.max(6, Math.min(L - w - 6, a)); b = Math.max(6, Math.min(A - h - 6, b));
    usados.push([a, b, w, h]);
    g.fillStyle = k === 0 ? SANGUE : PRETO; g.fillRect(a, b, w, h);
    g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.fillText(lugar[id].nome, a + 8, b + h / 2 + 1);
  }

  const pede = () => { if (!rodando && L) { rodando = true; requestAnimationFrame(desenha); } };
  function vai(i) {
    itens.forEach((li, k) => li.classList.toggle('agora', k === i));
    botoes.forEach((b, k) => b.setAttribute('aria-pressed', k === i));
    tela.setAttribute('aria-label', `Mapa de ${HISTORIA[i].ano}: ${HISTORIA[i].rota.map(id => lugar[id].nome).join(', ')}`);
    if (i === atual && cam) return;
    de = cam; atual = i; inicio = performance.now();
    pede();
  }

  // a posição da rolagem dentro da seção diz qual é a parada
  const inicioDaSecao = () => secao.getBoundingClientRect().top + scrollY - 56;
  const curso = () => secao.offsetHeight - $('.viagem').offsetHeight;
  const observa = () => vai(Math.max(0, Math.min(HISTORIA.length - 1, Math.floor((scrollY - inicioDaSecao()) / curso() * HISTORIA.length))));
  addEventListener('scroll', observa, { passive: true });

  new ResizeObserver(() => {
    dpr = Math.min(2, devicePixelRatio || 1); L = tela.clientWidth; A = tela.clientHeight;
    tela.width = L * dpr; tela.height = A * dpr;
    de = null; pede();
  }).observe(tela);
  aoVer(tela, v => { visivel = v; if (v) { if (!cam) inicio = performance.now(); pede(); } }, .05);
  document.fonts.ready.then(pede);
  fetch('assets/mapa.json').then(r => r.json()).then(mapa => {
    regioes = Object.entries(mapa).map(([id, aneis]) => {
      const forma = new Path2D();
      for (const a of aneis) {
        forma.moveTo(a[0], a[1]);
        for (let i = 2; i < a.length; i += 2) forma.lineTo(a[i], a[i + 1]);
        forma.closePath();
      }
      return [id, forma];
    });
    pede();
  }).catch(() => {});
  observa();
})();
