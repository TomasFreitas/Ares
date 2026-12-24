// Hall da Fama, modo Integrantes: todos lado a lado. Quem é escolhido abre espaço e conta a própria história.
(() => {
  const mural = $('.mural'), ultimo = ANOS.at(-1).ano;
  const temporadas = id => ANOS.filter(a => [...a.equipe, ...(a.atras || [])].includes(id));
  const titulos = anos => TITULOS.filter(t => anos.some(a => a.ano === t[0])).length;
  const periodo = anos => {
    const [de, ate] = [anos[0].ano, anos.at(-1).ano];
    return ate === ultimo ? `Desde ${de}` : anos.length === 2 ? `${de} e ${ate}` : `${de} a ${ate}`;
  };

  const paineis = ORDEM.map((id, i) => {
    const p = PESSOAS[id], anos = temporadas(id), primeiro = p.nome.split(' ')[0], n = titulos(anos);
    const capa = cria('button', { type: 'button', className: 'cartaz', ariaLabel: `Conheça ${p.nome}` },
      cria('b', { textContent: primeiro }), cria('span', { textContent: periodo(anos) }), cria('i', { textContent: primeiro }));
    const perfil = cria('div', { className: 'perfil' },
      cria('h3', { textContent: p.nome, tabIndex: -1 }),
      cria('p', { className: 'funcao', textContent: `${p.papel} · ${periodo(anos)}` }),
      ...[['antes', 'Antes'], ['ares', 'Na Ares'], ['hoje', 'Hoje']].flatMap(([parte, rotulo]) => [p[parte] || []].flat()
        .map((t, k) => cria('p', {}, ...(k ? [] : [cria('b', { textContent: rotulo }), ' ']), t))));
    if (p.fala) perfil.append(cria('blockquote', { textContent: `“${p.fala}”` }));
    const linha = cria('div', { className: 'temporadas' }, cria('span', { textContent: `${n} títulos com a equipe` }));
    anos.forEach(a => {
      const b = cria('button', { type: 'button', textContent: a.ano, ariaLabel: `Ver a equipe de ${a.ano} no Hall da Fama` });
      b.addEventListener('click', () => document.dispatchEvent(new CustomEvent('temporada', { detail: a.ano })));
      linha.append(b);
    });
    perfil.append(linha);
    const fecha = cria('button', { type: 'button', className: 'fecha', textContent: '← Todos os integrantes' });
    fecha.addEventListener('click', () => { abre(null); capa.focus({ preventScroll: true }); });
    const el = cria('li', { className: 'integrante' }, cria('em', { textContent: primeiro, ariaHidden: 'true' }), capa);
    el.style.setProperty('--i', i);
    if (p.foto) el.append(cria('img', { src: p.foto, alt: '', width: 668, height: 740, draggable: false }));
    else el.insertAdjacentHTML('beforeend', SILHUETA);
    el.append(perfil, fecha);
    capa.addEventListener('click', () => { abre(id); $('h3', perfil).focus({ preventScroll: true }); });
    el.dataset.id = id;
    mural.append(el);
    return el;
  });

  function abre(id) {
    mural.classList.toggle('aberto', !!id);
    paineis.forEach(el => {
      const eu = el.dataset.id === id;
      el.classList.toggle('escolhido', eu);
      $('.cartaz', el).setAttribute('aria-expanded', eu);
    });
  }
  abre(null);

  mural.addEventListener('keydown', e => {
    const aberto = $('.escolhido', mural);
    if (e.key === 'Escape' && aberto) $('.fecha', aberto).click();
  });
  // a foto do ano e a Equipe também levam até aqui
  document.addEventListener('conhecer', e => abre(e.detail));
  document.addEventListener('parede', () => abre(null));

  // o nome atrás da foto usa o maior tamanho que cabe no espaço livre do painel aberto
  function ajusta() {
    paineis.forEach(el => {
      const nome = $('em', el);
      nome.style.fontSize = '100px';
      nome.style.fontSize = Math.min(33 * innerWidth / nome.offsetWidth, mural.clientHeight * .58) + 'px';
    });
  }
  new ResizeObserver(ajusta).observe(mural);
  document.fonts.ready.then(ajusta);
  document.fonts.addEventListener('loadingdone', ajusta);
})();
