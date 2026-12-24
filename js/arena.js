// Arena: versões simplificadas das provas, para quem visita competir contra a Ares
(() => {
  const tela = $('#pista'), g = tela.getContext('2d'), aviso = $('#aviso'), regra = $('#regra'), comando = $('#comando');
  const dedo = matchMedia('(hover: none)').matches;
  let W = 0, H = 0, U = 1, visivel = false, prova, ultimo = 0, fala;
  const rato = { x: 0, y: 0, dentro: false, baixo: false };
  const limita = (v, a, b) => Math.max(a, Math.min(b, v));
  const volta = a => Math.atan2(Math.sin(a), Math.cos(a));

  function avisa(t, some = true) {
    clearTimeout(fala);
    aviso.textContent = t; aviso.classList.add('visto');
    if (some) fala = setTimeout(() => aviso.classList.remove('visto'), 1700);
  }

  // robô visto de cima, com rodas, chassi e rampa na frente
  function robo(x, y, ang, tom, tam = 1) {
    const s = U * 34 * tam;
    g.save(); g.translate(x, y); g.rotate(ang);
    g.shadowColor = tom === 'ares' ? 'rgba(255,40,55,.55)' : 'rgba(0,0,0,.6)'; g.shadowBlur = s * .7;
    g.fillStyle = '#050506';
    for (const l of [-1, 1]) { g.beginPath(); g.roundRect(-s * .62, l * s * .72 - s * .16, s * .9, s * .32, s * .08); g.fill(); }
    g.shadowBlur = 0;
    g.fillStyle = tom === 'ares' ? '#d3101f' : '#8b8f9b';
    g.beginPath(); g.roundRect(-s * .72, -s * .6, s * 1.25, s * 1.2, s * .16); g.fill();
    g.fillStyle = tom === 'ares' ? '#7a0a14' : '#5d616c';
    g.beginPath(); g.moveTo(s * .5, -s * .7); g.lineTo(s * .92, -s * .78); g.lineTo(s * .92, s * .78); g.lineTo(s * .5, s * .7); g.fill();
    g.fillStyle = tom === 'ares' ? '#fff' : '#d8dae0'; // lâmina
    g.beginPath(); g.moveTo(s * .32, 0); g.lineTo(-s * .1, -s * .13); g.lineTo(-s * .46, 0); g.lineTo(-s * .1, s * .13); g.fill();
    g.restore();
  }
  function dirige(r, ax, ay, vel, giro, dt) {
    const quer = Math.atan2(ay - r.y, ax - r.x), dif = volta(quer - r.a);
    r.a += limita(dif, -giro * dt, giro * dt);
    const f = Math.max(0, Math.cos(dif)) * vel;
    r.vx += (Math.cos(r.a) * f - r.vx) * Math.min(1, dt * 7);
    r.vy += (Math.sin(r.a) * f - r.vy) * Math.min(1, dt * 7);
  }

  const PROVAS = {
    sumo: {
      regra: 'Dois robôs, um dojô. Vence quem empurrar o outro para fora do círculo.',
      comando: dedo ? 'Arraste o dedo: você controla o robô cinza.' : 'Mova o mouse: você controla o robô cinza.',
      toque: 'none',
      placar: [0, 0],
      inicia() {
        const R = this.R = Math.min(W, H) * .43;
        this.a = { x: W / 2 - R * .55, y: H / 2, a: 0, vx: 0, vy: 0 };
        this.b = { x: W / 2 + R * .55, y: H / 2, a: Math.PI, vx: 0, vy: 0 };
        this.pausa = .7;
      },
      passo(dt, t) {
        const { a, b, R } = this, cx = W / 2, cy = H / 2;
        this.pausa -= dt;
        if (this.fim) { if (this.pausa < 0) { this.fim = false; this.inicia(); } }
        else if (this.pausa < 0) {
          // a Ares mira um pouco atrás do rival, do lado de dentro, para empurrar para fora
          const dx = b.x - cx, dy = b.y - cy, d = Math.hypot(dx, dy) || 1, mira = Math.min(d, U * 26);
          dirige(a, b.x - dx / d * mira * .5, b.y - dy / d * mira * .5, U * 178, 3.1, dt);
          const alvo = rato.dentro ? rato : { x: cx + Math.cos(t * .8) * R * .55, y: cy + Math.sin(t * 1.1) * R * .5 };
          const longe = Math.hypot(alvo.x - b.x, alvo.y - b.y);
          dirige(b, alvo.x, alvo.y, U * 190 * limita(longe / (U * 30), 0, 1), 4.4, dt);
        } else { a.vx = a.vy = b.vx = b.vy = 0; }
        a.x += a.vx * dt; a.y += a.vy * dt; b.x += b.vx * dt; b.y += b.vy * dt;
        // contato: quem está de frente empurra mais
        const nx = b.x - a.x, ny = b.y - a.y, d = Math.hypot(nx, ny) || 1, min = U * 58;
        if (d < min) {
          const ux = nx / d, uy = ny / d;
          const fa = .25 + Math.max(0, Math.cos(a.a) * ux + Math.sin(a.a) * uy), fb = .2 + Math.max(0, -Math.cos(b.a) * ux - Math.sin(b.a) * uy);
          const s = min - d, k = fa / (fa + fb);
          b.x += ux * s * k; b.y += uy * s * k; a.x -= ux * s * (1 - k); a.y -= uy * s * (1 - k);
        }
        if (!this.fim) for (const [r, ganha] of [[b, 0], [a, 1]]) if (Math.hypot(r.x - cx, r.y - cy) > R) {
          this.placar[ganha]++; this.fim = true; this.pausa = 1.5;
          const voce = rato.dentro ? ['Você saiu do dojô', 'Você venceu a Ares'] : ['Ponto da Ares', 'Ponto do rival'];
          avisa(voce[ganha]); break;
        }
      },
      desenha() {
        const { R } = this;
        g.fillStyle = '#0c0c10'; g.beginPath(); g.arc(W / 2, H / 2, R, 0, 7); g.fill();
        g.lineWidth = U * 9; g.strokeStyle = '#f2f3f6'; g.stroke();
        g.fillStyle = '#5a1016';
        for (const l of [-1, 1]) g.fillRect(W / 2 + l * R * .2 - U * 3, H / 2 - R * .16, U * 6, R * .32);
        robo(this.b.x, this.b.y, this.b.a, 'rival'); robo(this.a.x, this.a.y, this.a.a, 'ares');
        g.font = `800 ${U * 30}px Archivo, sans-serif`; g.textBaseline = 'top';
        g.fillStyle = '#ff3b46'; g.textAlign = 'left'; g.fillText(this.placar[0], U * 14, U * 10);
        g.fillStyle = '#a5adbd'; g.textAlign = 'right'; g.fillText(this.placar[1], W - U * 14, U * 10);
      }
    },
    resgate: {
      regra: 'O robô segue a linha sozinho, só com os sensores, até encontrar a vítima.',
      comando: dedo ? 'Desenhe um caminho com o dedo e solte.' : 'Clique e arraste para desenhar um caminho.',
      toque: 'none',
      inicia() {
        this.rota = Array.from({ length: 90 }, (_, i) => {
          const k = i / 89;
          return { x: W * (.1 + .8 * k), y: H * (.5 + .3 * Math.sin(k * 8.2) * (1 - k * .35)) };
        });
        this.larga();
      },
      larga() {
        const [p, q] = [this.rota[0], this.rota[Math.min(4, this.rota.length - 1)]];
        this.r = { x: p.x, y: p.y, a: Math.atan2(q.y - p.y, q.x - p.x), vx: 0, vy: 0 };
        this.i = 0; this.pausa = .5; this.salvou = 0;
      },
      aperta() { this.novo = [{ x: rato.x, y: rato.y }]; },
      move() {
        const u = this.novo?.at(-1);
        if (u && Math.hypot(rato.x - u.x, rato.y - u.y) > U * 7) this.novo.push({ x: limita(rato.x, 0, W), y: limita(rato.y, 0, H) });
      },
      solta() {
        if (!this.novo) return;
        if (this.novo.length > 8) {
          const n = this.novo; // alisa o traço da mão
          this.rota = n.map((p, i) => { const v = n.slice(Math.max(0, i - 2), i + 3); return { x: v.reduce((s, o) => s + o.x, 0) / v.length, y: v.reduce((s, o) => s + o.y, 0) / v.length }; });
          this.larga();
        }
        this.novo = null;
      },
      passo(dt) {
        this.pausa -= dt;
        if (this.novo || this.pausa > 0) return;
        const { r, rota } = this, fim = rota.length - 1;
        if (this.salvou) return this.larga();
        while (this.i < fim && Math.hypot(rota[this.i].x - r.x, rota[this.i].y - r.y) < U * 24) this.i++;
        const p = rota[this.i];
        dirige(r, p.x, p.y, U * 130, 7, dt);
        r.x += r.vx * dt; r.y += r.vy * dt;
        if (this.i === fim && Math.hypot(p.x - r.x, p.y - r.y) < U * 30) { this.salvou = 1; this.pausa = 2; avisa('Vítima resgatada'); }
      },
      desenha(t) {
        const rota = this.novo || this.rota, f = rota.at(-1);
        g.fillStyle = '#e9eaee'; g.beginPath(); g.roundRect(0, 0, W, H, U * 14); g.fill();
        g.strokeStyle = '#0a0a0c'; g.lineWidth = U * 9; g.lineJoin = g.lineCap = 'round';
        g.beginPath(); rota.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p.x, p.y)); g.stroke();
        if (!this.salvou) {
          g.strokeStyle = '#d3101f'; g.lineWidth = U * 2; g.globalAlpha = 1 - (t % 1.4) / 1.4;
          g.beginPath(); g.arc(f.x, f.y, U * (12 + (t % 1.4) * 16), 0, 7); g.stroke(); g.globalAlpha = 1;
        }
        const v = this.salvou ? { x: this.r.x + Math.cos(this.r.a) * U * 34, y: this.r.y + Math.sin(this.r.a) * U * 34 } : f;
        if (!this.novo) robo(this.r.x, this.r.y, this.r.a, 'ares', .82);
        const b = g.createRadialGradient(v.x - U * 4, v.y - U * 4, 1, v.x, v.y, U * 12);
        b.addColorStop(0, '#fff'); b.addColorStop(1, '#777c88');
        g.fillStyle = b; g.beginPath(); g.arc(v.x, v.y, U * 11, 0, 7); g.fill();
      }
    },
    cabo: {
      regra: 'Um cabo, dois robôs em sentidos opostos. Ganha quem arrastar o outro para o seu lado.',
      comando: dedo ? 'Toque rápido na pista para puxar.' : 'Clique rápido na pista para puxar.',
      toque: 'manipulation',
      inicia() { this.x = 0; this.v = 0; this.forca = 0; this.pausa = .6; this.jogou = false; },
      aperta() { this.forca = Math.min(1.7, this.forca + .3); this.jogou = true; },
      passo(dt, t) {
        this.pausa -= dt;
        if (this.fim) { if (this.pausa < 0) { this.fim = false; this.inicia(); } return; }
        if (this.pausa > 0) return;
        this.forca *= Math.exp(-dt * 1.5);
        const ares = .74 + .22 * Math.sin(t * 1.7), rival = this.jogou ? this.forca : .72 + .24 * Math.sin(t * 1.1 + 2);
        this.v += ((rival - ares) * 1.5 - this.v) * dt * 2.4;
        this.x += this.v * dt * .34;
        if (Math.abs(this.x) > .2) {
          this.fim = true; this.pausa = 1.6;
          avisa(this.x < 0 ? (this.jogou ? 'A Ares levou essa' : 'Ponto da Ares') : (this.jogou ? 'Você venceu a Ares' : 'Ponto do rival'));
        }
      },
      desenha(t) {
        const y = H / 2, m = W / 2 + this.x * W, treme = Math.sin(t * 50) * U * .8, d = Math.min(W * .27, U * 190);
        g.fillStyle = '#0c0c10'; g.beginPath(); g.roundRect(0, y - U * 90, W, U * 180, U * 14); g.fill();
        g.fillStyle = '#ffffff1c';
        for (let i = -6; i <= 6; i++) g.fillRect(W / 2 + i * W * .07 - U, y - U * 78, U * 2, U * 14);
        g.strokeStyle = '#f2f3f6'; g.lineWidth = U * 3;
        for (const l of [-1, 1]) { g.beginPath(); g.moveTo(W / 2 + l * W * .2, y - U * 78); g.lineTo(W / 2 + l * W * .2, y + U * 78); g.stroke(); }
        g.strokeStyle = '#c9983f'; g.lineWidth = U * 5; g.beginPath(); g.moveTo(m - d, y); g.lineTo(m + d, y); g.stroke();
        g.fillStyle = '#ff3b46'; g.beginPath(); g.moveTo(m - U * 11, y - U * 22); g.lineTo(m + U * 11, y - U * 22); g.lineTo(m, y + U * 6); g.fill();
        robo(m - d - U * 20, y + treme, Math.PI, 'ares'); robo(m + d + U * 20, y - treme, 0, 'rival');
      }
    }
  };

  function escolhe(nome) {
    prova = PROVAS[nome];
    $$('.provas button').forEach(b => b.setAttribute('aria-pressed', b.dataset.prova === nome));
    revela(regra, prova.regra); comando.textContent = prova.comando;
    tela.style.touchAction = prova.toque;
    aviso.classList.remove('visto'); rato.dentro = false;
    prova.fim = false; prova.novo = null;
    if (W) { prova.inicia(); pinta(0); }
  }
  function pinta(t) { g.clearRect(0, 0, W, H); prova.desenha(t); }
  $$('.provas button').forEach(b => b.addEventListener('click', () => escolhe(b.dataset.prova)));

  const le = e => { const r = tela.getBoundingClientRect(); rato.x = e.clientX - r.left; rato.y = e.clientY - r.top; rato.dentro = true; };
  tela.addEventListener('pointermove', e => { le(e); prova.move?.(); if (calmo) pinta(0); });
  tela.addEventListener('pointerdown', e => { le(e); try { tela.setPointerCapture(e.pointerId); } catch {} prova.aperta?.(); });
  const solta = e => { prova.solta?.(); if (e.pointerType !== 'mouse') rato.dentro = false; };
  tela.addEventListener('pointerup', solta); tela.addEventListener('pointercancel', solta);
  tela.addEventListener('pointerleave', () => { rato.dentro = false; });

  new ResizeObserver(() => {
    const w = tela.clientWidth, h = tela.clientHeight, dpr = Math.min(devicePixelRatio, 2);
    if (w === W && h === H) return;
    W = w; H = h; U = Math.min(W, H * 1.25) / 600;
    tela.width = W * dpr; tela.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    prova.inicia(); pinta(0);
  }).observe(tela);
  aoVer(tela, v => { visivel = v; });
  reserva(regra, Object.values(PROVAS).map(p => p.regra));
  escolhe('sumo');
  // com movimento reduzido, a pista só anda enquanto a pessoa está usando
  (function quadro(agora) {
    requestAnimationFrame(quadro);
    const dt = Math.min(.033, (agora - ultimo) / 1000); ultimo = agora;
    if (!visivel || !W || !agora || (calmo && !rato.dentro)) return;
    prova.passo(dt, agora / 1000); pinta(agora / 1000);
  })(0);
})();
