// Títulos: uma lança por conquista. As lanças se erguem perto do cursor.
(() => {
  const campo = $('.lancas'), nome = $('.titulo-atual h3'), onde = $('.titulo-atual p'), total = $('#total');
  const lancas = [];
  for (const ano of [...new Set(TITULOS.map(t => t[0]))]) {
    const grupo = cria('div', { className: 'grupo' }), fila = cria('div', { className: 'fila' });
    const doAno = TITULOS.filter(t => t[0] === ano);
    grupo.style.flexGrow = doAno.length;
    doAno.forEach(t => {
      const b = cria('button', { type: 'button' }, cria('i'));
      b.setAttribute('aria-label', [t[1], t[2], t[3], t[0]].filter(Boolean).join(', '));
      b.titulo = t; fila.append(b); lancas.push(b);
    });
    grupo.append(fila, cria('span', { textContent: ano ?? 'Sertão' }));
    campo.append(grupo);
  }
  const texto = t => [t[2], t[3], t[0]].filter(Boolean).join(' · ');
  let ativa = -1, mexeu = false, visivel = false;

  function mostra(i) {
    if (i === ativa || !lancas[i]) return;
    lancas[ativa]?.classList.remove('ativa');
    ativa = i;
    lancas[i].classList.add('ativa');
    revela(nome, lancas[i].titulo[1]);
    onde.textContent = texto(lancas[i].titulo);
    if (!mexeu) onda(i);
  }
  // centro pode ser quebrado: a onda acompanha o cursor entre uma lança e outra
  const onda = centro => lancas.forEach((b, i) => b.style.setProperty('--p', Math.exp(-((i - centro) ** 2) / 5).toFixed(3)));
  function segue(e) {
    mexeu = true;
    let melhor = 0, menor = Infinity, passo = 1;
    lancas.forEach((b, i) => {
      const r = b.getBoundingClientRect(), d = e.clientX - (r.left + r.width / 2);
      if (Math.abs(d) < Math.abs(menor)) { menor = d; melhor = i; passo = r.width; }
    });
    onda(melhor + Math.max(-.5, Math.min(.5, menor / passo)));
    mostra(melhor);
  }
  campo.addEventListener('pointermove', segue);
  campo.addEventListener('pointerdown', segue);
  lancas.forEach((b, i) => {
    b.addEventListener('focus', () => { if (b.matches(':focus-visible')) { mexeu = true; mostra(i); onda(i); } });
    b.addEventListener('keydown', e => {
      const para = { ArrowRight: i + 1, ArrowLeft: i - 1 }[e.key];
      if (para !== undefined) { e.preventDefault(); lancas[para]?.focus(); }
    });
  });
  campo.addEventListener('pointerleave', () => { onda(ativa); mexeu = false; });

  // as lanças se apresentam sozinhas até alguém mexer
  total.textContent = TITULOS.length;
  aoVer(campo, v => { visivel = v; if (v) campo.classList.add('visto'); });
  setInterval(() => { if (visivel && !mexeu && !calmo && !campo.contains(document.activeElement)) mostra((ativa + 1) % lancas.length); }, 2600);
  reserva(nome, TITULOS.map(t => t[1]));
  reserva(onde, TITULOS.map(texto));
  mostra(lancas.length - 2);
})();
