// Hall da Fama: a formação de cada ano e, no mesmo palco, a história de cada integrante.
// Quem continua em cena caminha até o novo lugar.
(() => {
  const secao = $('#hall'), elenco = $('.elenco'), ficha = $('#hall .ficha');
  const palco = $('.formacao'), pessoas = $('.pessoas'), nomes = $('.nomes'), anos = $('.anos'), fundo = $('.ano-fundo');
  const pausa = palco.appendChild(cria('p', { className: 'pausa' }));
  const frase = $('#hall .frase'), lista = $('#hall .feitos');

  [...ANOS, TODOS].forEach(a => {
    const b = cria('button', { type: 'button', textContent: a.ano });
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => mostra(a));
    anos.append(b);
  });
  const todos = a => [...a.equipe, ...(a.atras || [])];
  const temporadas = id => ANOS.filter(a => todos(a).includes(id)).map(a => a.ano);
  const periodo = t => t.at(-1) === ANOS.at(-1).ano ? `Desde ${t[0]}` : `${t[0]} ${t.length === 2 ? 'e' : 'a'} ${t.at(-1)}`;
  TODOS.equipe.forEach(id => {
    const b = cria('button', { type: 'button', textContent: PESSOAS[id].nome });
    b.dataset.id = id;
    b.addEventListener('click', () => conhece(id));
    elenco.append(b);
  });
  const todas = {};
  for (const [id, p] of Object.entries(PESSOAS)) {
    const el = cria('div', { className: 'pessoa' });
    if (p.foto) el.append(cria('img', { src: p.foto, alt: p.nome, width: 668, height: 740, draggable: false }));
    else el.innerHTML = SILHUETA;
    el.addEventListener('pointerenter', () => acende(id));
    el.addEventListener('click', () => conhece(id));
    pessoas.append(el);
    todas[id] = el;
  }
  // `atual` é um item de ANOS ou, quando `quem` está escolhido, uma cena só com essa pessoa
  let atual, quem = null, aceso = null;

  function acende(id) {
    aceso = id;
    palco.classList.toggle('foco', !!id);
    for (const k in todas) todas[k].classList.toggle('aceso', k === id);
    $$('li', nomes).forEach(li => li.classList.toggle('aceso', li.dataset.id === id));
    nomes.classList.toggle('foco', !!id);
  }

  const papel = (id, a) => id !== a.capitao ? PESSOAS[id].papel : PESSOAS[id].papel === 'Integrante' ? 'Capitão' : 'Capitão e ' + PESSOAS[id].papel.toLowerCase();

  // o maior tamanho em que o nome cabe atrás da pessoa
  function corpo(larg, alt) {
    fundo.style.cssText = 'position:absolute;inset:auto;font-size:100px';
    const l = fundo.offsetWidth;
    return Math.min(larg * 96 / l, alt * .95);
  }

  // fila da frente lado a lado, com o capitão (ou, em Todos, quem está no centro) por cima; quem está atrás aparece nos vãos
  function posiciona() {
    const W = palco.clientWidth, H = palco.clientHeight, n = atual.equipe.length, atras = atual.atras || [];
    // sozinha, a pessoa fica no espaço livre à direita do texto
    const lado = quem && innerWidth > 860 ? ficha.getBoundingClientRect().right - palco.getBoundingClientRect().left : 0;
    fundo.style.cssText = '';
    if (quem) {
      // letra com acento precisa de espaço em cima
      const c = corpo(W - lado, H), acento = /[ÁÉÍÓÚÂÊÔÃÕ]/i.test(fundo.textContent) ? c * .15 : 0;
      fundo.style.cssText = `padding:${24 + acento}px 0 0 ${lado}px;font-size:${c}px`;
    }
    const alto = n > 3 ? Math.min(H * .7, W * .29) : H * (atras.length ? .74 : .86), larg = alto * 668 / 740;
    const vao = n > 1 ? Math.min(larg * (atras.length ? .9 : .84), (W - larg) / (n - 1)) : 0;
    const poe = (id, x, y, e, z, i) => {
      todas[id].style.cssText = `--x:${x}px;--y:${y}px;--e:${e};height:${alto}px;width:${larg}px;z-index:${z};--atraso:${i * 60}ms`;
      todas[id].classList.toggle('tras', z < 5);
      const li = $$('li', nomes).find(l => l.dataset.id === id);
      if (li) li.style.setProperty('--x', x + 'px'), li.style.setProperty('--w', (atras.length > 1 ? vao / 2 : vao) - 8 + 'px');
    };
    atual.equipe.forEach((id, i) => poe(id, (W + lado) / 2 + (i - (n - 1) / 2) * vao, 0, 1, n > 3 ? 9 - Math.abs(i - (n - 1) / 2) : id === atual.capitao ? 9 : 7, i));
    atras.forEach((id, i) => poe(id, W / 2 + (i - .5) * vao, -H * .2, .9, 3, n + i));
    nomes.classList.toggle('solto', W < 700);
  }

  function destaca(ul, a) {
    const n = TITULOS.filter(t => t[0] === a.ano).length;
    ul.replaceChildren(...[n && `${n} ${n > 1 ? 'títulos' : 'título'} no ano`, a === TODOS && `${TITULOS.length} títulos desde ${TITULOS[0][0]}`, ...a.feitos].filter(Boolean).map(f => cria('li', { textContent: f })));
  }

  function escreve(alvo, id) {
    const p = PESSOAS[id];
    alvo.replaceChildren(cria('h3', { textContent: p.nome }));
    for (const [parte, rotulo] of [['antes', 'Antes'], ['ares', 'Na Ares'], ['hoje', 'Hoje']])
      [p[parte] || []].flat().forEach((t, i) => alvo.append(cria('p', {}, ...(i ? [] : [cria('b', { textContent: rotulo }), ' ']), t)));
    if (p.fala) alvo.append(cria('blockquote', { textContent: `“${p.fala}”` }));
  }

  function mostra(a) {
    if (a === atual) return;
    entra(a, null, a.titulo || a.ano, todos(a).map(id => {
      const botao = cria('button', { type: 'button' }, cria('strong', { textContent: PESSOAS[id].nome }), cria('span', { textContent: papel(id, a) })), li = cria('li', {}, botao);
      botao.addEventListener('click', () => conhece(id));
      li.dataset.id = id;
      li.addEventListener('pointerenter', () => acende(id));
      li.addEventListener('pointerleave', () => acende(null));
      return li;
    }));
    pausa.textContent = a.pausa || '';
    revela(frase, a.frase);
    destaca(lista, a);
  }

  function conhece(id) {
    if (id === quem) return;
    const t = temporadas(id), n = TITULOS.filter(x => t.includes(x[0])).length;
    escreve(ficha, id);
    entra({ equipe: [id] }, id, PESSOAS[id].nome.split(' ')[0], [[PESSOAS[id].papel, 'Função'], [periodo(t), 'Na equipe'], [n, 'Títulos com a Ares']]
      .map(([valor, nome]) => cria('li', {}, cria('strong', { textContent: valor }), cria('span', { textContent: nome }))));
    if (!calmo) ficha.animate([{ transform: 'translateY(24px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 500, easing: 'cubic-bezier(.2,.8,.2,1)' });
  }

  // troca a cena do palco: um ano inteiro ou uma pessoa só
  function entra(cena, id, titulo, legendas) {
    atual = cena; quem = id;
    secao.classList.toggle('solo', !!id);
    $$('button', anos).forEach(b => {
      b.setAttribute('aria-pressed', b.textContent === String(cena.ano));
      b.classList.toggle('parte', !!id && temporadas(id).includes(+b.textContent));
    });
    $$('button', elenco).forEach(b => {
      b.setAttribute('aria-pressed', b.dataset.id === id);
      b.classList.toggle('parte', !id && todos(cena).includes(b.dataset.id));
    });
    fundo.textContent = titulo;
    palco.classList.toggle('parado', !!cena.pausa);
    nomes.replaceChildren(...legendas);
    // quem entra agora nasce já no lugar certo; quem fica desliza
    const novos = todos(cena).filter(k => !todas[k].classList.contains('presente'));
    novos.forEach(k => todas[k].classList.add('direto'));
    posiciona();
    void pessoas.offsetWidth;
    novos.forEach(k => todas[k].classList.remove('direto'));
    for (const k in todas) {
      todas[k].classList.toggle('presente', todos(cena).includes(k));
      todas[k].setAttribute('aria-hidden', !todos(cena).includes(k));
    }
    acende(null);
    if (!calmo) fundo.animate([{ transform: 'translateY(35%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 600, easing: 'cubic-bezier(.2,.8,.2,1)' });
  }

  palco.addEventListener('pointerleave', () => acende(null));
  // abre na temporada atual
  mostra(ANOS.at(-1));
  // a Equipe também leva até aqui
  document.addEventListener('conhecer', e => { conhece(e.detail); secao.scrollIntoView(); });
  new ResizeObserver(posiciona).observe(palco);
  reserva(frase, [...ANOS, TODOS].map(a => a.frase));
  reserva(lista, ANOS, destaca);
  reserva(ficha, Object.keys(PESSOAS), escreve);
  document.fonts.ready.then(posiciona);
})();
