// Títulos: um placar por prova. A barra mede quantos títulos; abrir mostra quais foram.
(() => {
  const placar = $('.placar'), PROVAS = ['Sumô', 'Resgate', 'Cabo de Guerra', 'Campeã geral'];
  const grupos = PROVAS.map(prova => ({ prova, lista: TITULOS.filter(t => t[1].startsWith(prova)) })).filter(g => g.lista.length);
  const maior = Math.max(...grupos.map(g => g.lista.length));
  $('#total').textContent = TITULOS.length;

  // o mesmo título vencido em vários anos vira uma linha só
  const junta = lista => {
    const linhas = new Map();
    for (const [ano, prova, onde, lugar] of lista) {
      const chave = [prova, onde, lugar].join('|');
      if (!linhas.has(chave)) linhas.set(chave, { prova, onde, lugar, anos: [] });
      linhas.get(chave).anos.push(ano);
    }
    return [...linhas.values()].sort((a, b) => b.anos.length - a.anos.length || b.anos.at(-1) - a.anos.at(-1));
  };

  const blocos = grupos.map(({ prova, lista }, i) => {
    const botao = cria('button', { type: 'button', id: `prova-${i}` }, cria('span', { textContent: prova }), cria('b', { textContent: lista.length }));
    botao.setAttribute('aria-controls', `lista-${i}`);
    botao.style.setProperty('--parte', lista.length / maior);
    const ul = cria('ul', {}, ...junta(lista).map(l => cria('li', {},
      cria('strong', { textContent: l.prova }), cria('span', { textContent: `${l.onde}. ${l.lugar}` }), cria('time', { textContent: l.anos.join(' ') }))));
    const painel = cria('div', { className: 'lista', id: `lista-${i}` }, ul);
    const bloco = cria('div', { className: 'prova' }, cria('h3', {}, botao), painel);
    botao.addEventListener('click', () => abre(bloco.classList.contains('aberta') ? -1 : i));
    return bloco;
  });
  function abre(i) {
    blocos.forEach((b, k) => {
      b.classList.toggle('aberta', k === i);
      $('button', b).setAttribute('aria-expanded', k === i);
      $('.lista', b).inert = k !== i;
    });
  }
  placar.append(...blocos);
  abre(0);
  aoVer(placar, v => { if (v) placar.classList.add('visto'); });
})();
