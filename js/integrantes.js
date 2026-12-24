// Quem faz a Ares: todos lado a lado, por ordem de chegada. Quem é escolhido abre espaço e conta a própria história.
(() => {
  const secao = $('#integrantes'), mural = $('.mural'), ultimo = ANOS.at(-1).ano;
  const temporadas = id => ANOS.filter(a => [...a.equipe, ...(a.atras || [])].includes(id));
  const titulos = anos => TITULOS.filter(t => anos.some(a => a.ano === t[0])).length;
  const periodo = anos => {
    const [de, ate] = [anos[0].ano, anos.at(-1).ano];
    return ate === ultimo ? `Desde ${de}` : anos.length === 2 ? `${de} e ${ate}` : `${de} a ${ate}`;
  };

  const paineis = Object.entries(PESSOAS)
    .map(([id, p]) => ({ id, p, anos: temporadas(id) }))
    .sort((a, b) => a.anos[0].ano - b.anos[0].ano)
    .map(({ id, p, anos }) => {
      const primeiro = p.nome.split(' ')[0], n = titulos(anos);
      const capa = cria('button', { type: 'button', className: 'cartaz', ariaLabel: `Conheça ${p.nome}` },
        cria('b', { textContent: primeiro }), cria('span', { textContent: periodo(anos) }), cria('i', { textContent: primeiro }));
      const perfil = cria('div', { className: 'perfil' },
        cria('h3', { textContent: p.nome, tabIndex: -1 }),
        cria('p', { className: 'funcao', textContent: `${p.papel} · ${periodo(anos)}` }),
        ...p.historia.map(t => cria('p', { textContent: t })));
      if (p.fala) perfil.append(cria('blockquote', { textContent: `“${p.fala}”` }));
      const linha = cria('div', { className: 'temporadas' }, cria('span', { textContent: `${n} títulos com a equipe` }));
      anos.forEach(a => {
        const b = cria('button', { type: 'button', textContent: a.ano, ariaLabel: `Ver a equipe de ${a.ano} no Hall da Fama` });
        b.addEventListener('click', () => document.dispatchEvent(new CustomEvent('temporada', { detail: a.ano })));
        linha.append(b);
      });
      perfil.append(linha);
      const fecha = cria('button', { type: 'button', className: 'fecha', textContent: 'Fechar' });
      fecha.addEventListener('click', () => { abre(null); capa.focus({ preventScroll: true }); });
      const el = cria('li', { className: 'integrante' }, capa);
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

  secao.addEventListener('keydown', e => {
    const aberto = $('.escolhido', mural);
    if (e.key === 'Escape' && aberto) $('.fecha', aberto).click();
  });
  // o Hall da Fama e a Equipe também levam até aqui
  document.addEventListener('conhecer', e => { abre(e.detail); secao.scrollIntoView(); });
})();
