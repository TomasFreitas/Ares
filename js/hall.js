// Hall da Fama, modo Equipes: a formação de cada ano. Quem continua na equipe caminha até o novo lugar.
// O modo Integrantes, no mesmo palco, está em integrantes.js.
(() => {
  const secao = $('#hall'), palco = $('.formacao'), pessoas = $('.pessoas'), nomes = $('.nomes'), anos = $('.anos'), fundo = $('.ano-fundo');
  const pausa = palco.appendChild(cria('p', { className: 'pausa' }));
  const frase = $('#hall .frase'), lista = $('#hall .feitos');

  ANOS.forEach(a => {
    const b = cria('button', { type: 'button', textContent: a.ano });
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => mostra(a));
    anos.append(b);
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
  let atual, aceso = null;
  const conhece = id => document.dispatchEvent(new CustomEvent('conhecer', { detail: id }));

  function acende(id) {
    aceso = id;
    palco.classList.toggle('foco', !!id);
    for (const k in todas) todas[k].classList.toggle('aceso', k === id);
    $$('li', nomes).forEach(li => li.classList.toggle('aceso', li.dataset.id === id));
    nomes.classList.toggle('foco', !!id);
  }

  const todos = a => [...a.equipe, ...(a.atras || [])];
  const papel = (id, a) => id !== a.capitao ? PESSOAS[id].papel : PESSOAS[id].papel === 'Integrante' ? 'Capitão' : 'Capitão e ' + PESSOAS[id].papel.toLowerCase();

  // fila da frente lado a lado, com o capitão por cima; quem está atrás aparece nos vãos
  function posiciona() {
    const W = palco.clientWidth, H = palco.clientHeight, n = atual.equipe.length, atras = atual.atras || [];
    const alto = H * (atras.length ? .74 : .86), larg = alto * 668 / 740;
    const vao = n > 1 ? Math.min(larg * (atras.length ? .9 : .84), (W - larg) / (n - 1)) : 0;
    const poe = (id, x, y, e, z, i) => {
      todas[id].style.cssText = `--x:${x}px;--y:${y}px;--e:${e};height:${alto}px;width:${larg}px;z-index:${z};--atraso:${i * 60}ms`;
      todas[id].classList.toggle('tras', z < 5);
      const li = $$('li', nomes).find(l => l.dataset.id === id);
      if (li) li.style.setProperty('--x', x + 'px'), li.style.setProperty('--w', (atras.length > 1 ? vao / 2 : vao) - 8 + 'px');
    };
    atual.equipe.forEach((id, i) => poe(id, W / 2 + (i - (n - 1) / 2) * vao, 0, 1, id === atual.capitao ? 9 : 7, i));
    atras.forEach((id, i) => poe(id, W / 2 + (i - .5) * vao, -H * .2, .9, 3, n + i));
    nomes.classList.toggle('solto', W < 700);
  }

  function destaca(ul, a) {
    const n = TITULOS.filter(t => t[0] === a.ano).length;
    ul.replaceChildren(...a.feitos.map(f => cria('li', { textContent: f })));
    // primeiro os títulos, com quais foram; depois as outras colocações
    if (n) ul.prepend(cria('li', {}, cria('strong', { textContent: `${n} ${n > 1 ? 'títulos' : 'título'}` }), a.campea));
  }

  function mostra(a) {
    if (a === atual) return;
    atual = a;
    $$('button', anos).forEach(b => b.setAttribute('aria-pressed', +b.textContent === a.ano));
    fundo.textContent = a.ano;
    pausa.textContent = a.pausa || '';
    palco.classList.toggle('parado', !!a.pausa);
    if (!calmo) fundo.animate([{ transform: 'translateY(35%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 600, easing: 'cubic-bezier(.2,.8,.2,1)' });
    nomes.replaceChildren(...todos(a).map(id => {
      const p = PESSOAS[id], botao = cria('button', { type: 'button' }, cria('strong', { textContent: p.nome }), cria('span', { textContent: papel(id, a) })), li = cria('li', {}, botao);
      botao.addEventListener('click', () => conhece(id));
      li.dataset.id = id;
      li.addEventListener('pointerenter', () => acende(id));
      li.addEventListener('pointerleave', () => acende(null));
      return li;
    }));
    // quem entra agora nasce já no lugar certo; quem fica desliza
    const novos = todos(a).filter(id => !todas[id].classList.contains('presente'));
    novos.forEach(id => todas[id].classList.add('direto'));
    posiciona();
    void pessoas.offsetWidth;
    novos.forEach(id => todas[id].classList.remove('direto'));
    for (const id in todas) {
      todas[id].classList.toggle('presente', todos(a).includes(id));
      todas[id].setAttribute('aria-hidden', !todos(a).includes(id));
    }
    acende(null);
    revela(frase, a.frase);
    destaca(lista, a);
  }

  palco.addEventListener('pointerleave', () => acende(null));
  // abre na temporada atual
  mostra(ANOS.at(-1));

  // só um modo aparece por vez
  function modo(gente) {
    secao.classList.toggle('gente', gente);
    $$('.modos button').forEach((b, i) => b.setAttribute('aria-pressed', !!i === gente));
  }
  $$('.modos button').forEach((b, i) => b.addEventListener('click', () => {
    // tocar de novo em Integrantes, com alguém aberto, volta para a parede
    document.dispatchEvent(new CustomEvent('parede'));
    modo(!!i);
  }));
  modo(false);
  document.addEventListener('temporada', e => { mostra(ANOS.find(a => a.ano === e.detail)); modo(false); });
  document.addEventListener('conhecer', () => { modo(true); secao.scrollIntoView(); });
  new ResizeObserver(posiciona).observe(palco);
  reserva(frase, ANOS.map(a => a.frase));
  reserva(lista, ANOS, destaca);
})();
