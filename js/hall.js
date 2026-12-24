// Hall da Fama: a formação de cada ano. Quem continua na equipe caminha até o novo lugar.
(() => {
  const palco = $('.formacao'), pessoas = $('.pessoas'), nomes = $('.nomes'), anos = $('.anos'), fundo = $('.ano-fundo');
  const pausa = palco.appendChild(cria('p', { className: 'pausa' }));
  const frase = $('#hall .frase'), lista = $('#hall .feitos');
  const SILHUETA = `<svg viewBox="0 0 668 1058" aria-hidden="true"><path d="M334 62c-86 0-134 62-132 156 1 88 34 152 60 178v62C200 486 96 510 50 566 14 612 0 700 0 800v258h668V800c0-100-14-188-50-234-46-56-150-80-212-108v-62c26-26 59-90 60-178 2-94-46-156-132-156z"/></svg>`;

  ANOS.forEach(a => {
    const b = cria('button', { type: 'button', textContent: a.ano });
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => mostra(a));
    anos.append(b);
  });
  const todas = {};
  for (const [id, p] of Object.entries(PESSOAS)) {
    const el = cria('div', { className: 'pessoa' });
    if (p.foto) el.append(cria('img', { src: p.foto, alt: p.nome, width: 668, height: 1058, draggable: false }));
    else el.innerHTML = SILHUETA;
    el.addEventListener('pointerenter', () => acende(id));
    el.addEventListener('click', () => acende(id));
    pessoas.append(el);
    todas[id] = el;
  }
  let atual, aceso = null;

  function acende(id) {
    aceso = id;
    palco.classList.toggle('foco', !!id);
    for (const k in todas) todas[k].classList.toggle('aceso', k === id);
    $$('li', nomes).forEach(li => li.classList.toggle('aceso', li.dataset.id === id));
    nomes.classList.toggle('foco', !!id);
  }

  function posiciona() {
    const n = atual.equipe.length, W = palco.clientWidth, H = palco.clientHeight, estreito = W < 700;
    // no celular a equipe vira foto de duas fileiras, com o treinador atrás
    const duas = estreito && n > 2, tras = duas ? Math.floor(n / 2) : 0;
    const ordem = duas ? ['alex', ...atual.equipe.filter(id => id !== 'alex')] : atual.equipe;
    ordem.forEach((id, i) => {
      const fila = duas ? (i < tras ? 0 : 1) : 1, naFila = duas ? (fila ? n - tras : tras) : n, pos = duas && fila ? i - tras : i;
      const alto = H * (duas ? (fila ? .74 : .72) : n > 4 ? .8 : n > 3 ? .9 : 1), larg = alto * 668 / 1058;
      const vao = naFila > 1 ? Math.min(larg * .84, (W - larg) / (naFila - 1)) : 0;
      const meio = Math.abs(pos - (naFila - 1) / 2);
      const el = todas[id], x = W / 2 + (pos - (naFila - 1) / 2) * vao;
      el.style.cssText = `--x:${x}px;--y:${duas && !fila ? -H * .27 : 0}px;--e:${(1 - meio * .035).toFixed(3)};height:${alto}px;width:${larg}px;z-index:${fila * 10 + 9 - Math.round(meio * 2)};--atraso:${i * 60}ms`;
      const li = nomes.children[atual.equipe.indexOf(id)];
      if (li) li.style.setProperty('--x', x + 'px'), li.style.setProperty('--w', vao - 8 + 'px');
    });
    nomes.classList.toggle('solto', estreito);
  }

  function mostra(a) {
    if (a === atual) return;
    atual = a;
    $$('button', anos).forEach(b => b.setAttribute('aria-pressed', +b.textContent === a.ano));
    fundo.textContent = a.ano;
    pausa.textContent = a.pausa || '';
    palco.classList.toggle('parado', !!a.pausa);
    if (!calmo) fundo.animate([{ transform: 'translateY(35%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 600, easing: 'cubic-bezier(.2,.8,.2,1)' });
    nomes.replaceChildren(...a.equipe.map(id => {
      const p = PESSOAS[id], li = cria('li', {}, cria('strong', { textContent: p.nome }), cria('span', { textContent: p.papel }));
      li.dataset.id = id;
      li.addEventListener('pointerenter', () => acende(id));
      li.addEventListener('pointerleave', () => acende(null));
      return li;
    }));
    // quem entra agora nasce já no lugar certo; quem fica desliza
    const novos = a.equipe.filter(id => !todas[id].classList.contains('presente'));
    novos.forEach(id => todas[id].classList.add('direto'));
    posiciona();
    void pessoas.offsetWidth;
    novos.forEach(id => todas[id].classList.remove('direto'));
    for (const id in todas) {
      todas[id].classList.toggle('presente', a.equipe.includes(id));
      todas[id].setAttribute('aria-hidden', !a.equipe.includes(id));
    }
    acende(null);
    revela(frase, a.frase);
    const n = TITULOS.filter(t => t[0] === a.ano).length;
    lista.replaceChildren(...[n && `${n} ${n > 1 ? 'títulos' : 'título'} no ano`, ...a.feitos].filter(Boolean).map(f => cria('li', { textContent: f })));
  }

  palco.addEventListener('pointerleave', () => acende(null));
  // abre no último ano com resultados; a temporada nova fica a um clique
  mostra(ANOS.findLast(a => a.feitos.length));
  new ResizeObserver(posiciona).observe(palco);
  reserva(frase, ANOS.map(a => a.frase));
})();
