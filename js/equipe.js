// Nossa equipe: três faixas na diagonal, com o capitão no meio. A faixa sob o cursor abre espaço.
(() => {
  const secao = $('#equipe'), trio = $('.trio');
  const faixas = EQUIPE.map(({ id, papel, texto }, i) => {
    const { nome, foto } = PESSOAS[id];
    const faixa = cria('div', { className: 'faixa' },
      cria('b', { textContent: nome.split(' ')[0], ariaHidden: 'true' }),
      cria('img', { src: foto, alt: '', width: 668, height: 740, draggable: false }));
    const ficha = cria('li', {}, cria('h3', { textContent: nome }), cria('b', { textContent: papel }), cria('p', { textContent: texto }));
    ficha.addEventListener('pointerenter', () => abre(i));
    ficha.addEventListener('pointerleave', () => abre(-1));
    for (const el of [faixa, ficha]) el.addEventListener('click', () => document.dispatchEvent(new CustomEvent('conhecer', { detail: id })));
    trio.append(faixa);
    $('.titulares').append(ficha);
    return faixa;
  });

  function abre(i) {
    faixas.forEach((f, k) => { f.classList.toggle('perto', k === i); secao.classList.toggle('t' + k, k === i); });
  }
  trio.addEventListener('pointermove', e => {
    const r = trio.getBoundingClientRect(), x = (e.clientX - r.left) / r.width + ((e.clientY - r.top) / r.height - .5) * .068;
    abre(x < .333 ? 0 : x < .667 ? 1 : 2);
  });
  trio.addEventListener('pointerleave', () => abre(-1));

  // os três nomes têm o mesmo tamanho: o maior em que o mais comprido cabe na faixa
  function ajusta() {
    trio.style.setProperty('--corpo', '100px');
    const largo = Math.max(...faixas.map(f => $('b', f).offsetWidth));
    trio.style.setProperty('--corpo', Math.min(24 * innerWidth / largo, trio.clientHeight * .33) + 'px');
  }
  new ResizeObserver(ajusta).observe(trio);
  document.fonts.ready.then(ajusta);
  document.fonts.addEventListener('loadingdone', ajusta);

  // na primeira vez em que aparece, uma faixa corta a outra
  if (calmo) return;
  secao.classList.add('espera');
  aoVer(trio, v => v && secao.classList.remove('espera'), .35);
})();
