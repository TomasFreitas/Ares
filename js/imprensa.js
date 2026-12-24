// Imprensa: a manchete escolhida vira o destaque; clicar abre a matéria original
(() => {
  const lista = $('.manchetes'), fala = $('.destaque blockquote'), autor = $('.destaque .autor'), ler = $('.destaque .ler');
  const corpo = m => m.quem ? `“${m.trecho}”` : m.trecho || m.manchete;
  const assina = m => m.quem ? `${m.quem}, em ${m.veiculo}` : `${m.veiculo}, ${m.data}`;
  const itens = IMPRENSA.map(m => {
    const a = cria('a', { href: m.url, target: '_blank', rel: 'noopener' },
      cria('span', { className: 'veiculo', textContent: m.veiculo }), cria('time', { textContent: m.data }), cria('strong', { textContent: m.manchete }));
    ['pointerenter', 'focus'].forEach(ev => a.addEventListener(ev, () => mostra(m, a)));
    lista.append(cria('li', {}, a));
    return a;
  });
  let atual;
  function mostra(m, a) {
    if (m === atual) return;
    atual = m;
    itens.forEach(o => o.classList.toggle('ativa', o === a));
    revela(fala, corpo(m));
    autor.textContent = assina(m);
    ler.href = m.url;
  }
  mostra(IMPRENSA[0], itens[0]);
})();
