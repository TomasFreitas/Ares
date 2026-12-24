// Nossa equipe: quem é a Ares hoje
(() => {
  $('.titulares').append(...EQUIPE.map(({ id, texto }) => {
    const p = PESSOAS[id], [nome, ...resto] = p.nome.split(' ');
    return cria('li', {},
      cria('h3', {}, nome, cria('span', { textContent: ' ' + resto.join(' ') })),
      cria('img', { src: p.foto, alt: '', width: 668, height: 1058, draggable: false }),
      cria('div', { className: 'ficha' }, cria('b', { textContent: p.papel }), cria('p', { textContent: texto })));
  }));
  const ano = ANOS.at(-1).ano;
  $('#titulos-hoje').textContent = TITULOS.filter(t => t[0] === ano).length;
})();
