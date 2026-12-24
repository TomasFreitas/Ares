// Imprensa: cada linha é uma matéria; o trecho aparece ao lado quando ela é escolhida
$('.manchetes').append(...IMPRENSA.map(m => {
  const a = cria('a', { href: m.url, target: '_blank', rel: 'noopener' },
    cria('span', { className: 'fonte' }, cria('b', { textContent: m.veiculo }), cria('time', { textContent: m.data })),
    cria('strong', { textContent: m.manchete }));
  if (m.trecho) a.append(cria('q', {}, m.trecho, cria('cite', { textContent: m.quem || '' })));
  return cria('li', {}, a);
}));
