// Nossa equipe: um pôster. Quem está em destaque ganha cor e o nome de ponta a ponta.
(() => {
  const poster = $('.poster'), nomao = $('.nomao'), lista = $('.titulares');
  const primeiro = id => PESSOAS[id].nome.split(' ')[0];
  let atual = null;

  const gente = EQUIPE.map(({ id }, i) => {
    const img = cria('img', { src: PESSOAS[id].foto, alt: '', width: 668, height: 1058, draggable: false });
    img.style.setProperty('--i', i);
    return img;
  });
  poster.prepend(...gente);
  const fichas = EQUIPE.map(({ id, texto }) => cria('li', {},
    cria('h3', {}, cria('button', { type: 'button', textContent: PESSOAS[id].nome })),
    cria('b', { textContent: PESSOAS[id].papel }), cria('p', { textContent: texto })));
  lista.append(...fichas);

  // a fonte alarga ou estreita até o nome ocupar a largura toda, sempre com a mesma altura
  function ajusta() {
    const L = poster.clientWidth - 2 * parseFloat(getComputedStyle(nomao).left);
    if (L <= 0) return;
    const mede = (texto, eixo) => {
      nomao.textContent = texto; nomao.style.fontStretch = eixo + '%';
      return nomao.offsetWidth;
    };
    nomao.style.letterSpacing = '0px'; nomao.style.fontSize = '100px';
    const maior = Math.max(...EQUIPE.map(e => mede(primeiro(e.id), 62)));
    nomao.style.fontSize = 100 * L / maior + 'px';
    const nome = primeiro(EQUIPE[atual].id);
    let a = 62, b = 125;
    for (let i = 0; i < 9; i++) { const m = (a + b) / 2; if (mede(nome, m) > L) b = m; else a = m; }
    const sobra = L - mede(nome, a), vao = sobra / (nome.length - 1);
    nomao.style.letterSpacing = vao + 'px'; nomao.style.marginRight = -vao + 'px';
  }

  function destaca(i) {
    if (i === atual) return;
    const primeira = atual === null;
    atual = i;
    gente.forEach((g, k) => g.classList.toggle('frente', k === i));
    fichas.forEach((f, k) => { f.classList.toggle('frente', k === i); $('button', f).setAttribute('aria-pressed', k === i); });
    ajusta();
    if (!calmo && !primeira) nomao.animate([{ transform: 'translateY(40%)', clipPath: 'inset(0 0 100% 0)' }, { transform: 'none', clipPath: 'inset(-20% 0 -5% 0)' }], { duration: 480, easing: 'cubic-bezier(.2,.8,.2,1)' });
  }

  // no pôster vale o terço onde está o cursor, porque as fotos se sobrepõem
  const terco = e => { const r = poster.getBoundingClientRect(); return Math.max(0, Math.min(EQUIPE.length - 1, Math.floor((e.clientX - r.left) / r.width * EQUIPE.length))); };
  poster.addEventListener('pointermove', e => e.pointerType === 'mouse' && destaca(terco(e)));
  poster.addEventListener('click', e => destaca(terco(e)));
  fichas.forEach((f, i) => {
    f.addEventListener('pointerenter', e => e.pointerType === 'mouse' && destaca(i));
    f.addEventListener('click', () => destaca(i));
    $('button', f).addEventListener('focus', () => destaca(i));
  });

  destaca(Math.floor(EQUIPE.length / 2));
  new ResizeObserver(ajusta).observe(poster);
  document.fonts.ready.then(ajusta);
  document.fonts.addEventListener('loadingdone', ajusta);
})();
