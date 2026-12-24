// Imprensa: a matéria mais recente abre, uma fala ganha destaque e as outras vêm em lista
(() => {
  const link = (m, classe, ...filhos) => cria('a', { className: classe, href: m.url, target: '_blank', rel: 'noopener' }, ...filhos);
  const fonte = m => cria('p', { className: 'fonte' }, cria('b', { textContent: m.veiculo }), cria('time', { textContent: m.data }));
  const [abertura, ...resto] = IMPRENSA, fala = resto.find(m => m.fala);

  $('.capa').append(link(abertura, 'abertura', fonte(abertura), cria('h3', { textContent: abertura.manchete }), cria('p', { textContent: abertura.trecho })));
  if (fala) $('.capa').append(link(fala, 'fala', cria('blockquote', { textContent: `“${fala.trecho}”` }), cria('p', { className: 'quem', textContent: fala.quem }), fonte(fala)));
  $('.materias').append(...resto.filter(m => m !== fala).map(m => cria('li', {}, link(m, '', fonte(m), cria('h3', { textContent: m.manchete })))));
})();
