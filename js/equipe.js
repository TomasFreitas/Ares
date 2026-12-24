// Nossa equipe: três faixas na diagonal, com o capitão no meio. A faixa sob o cursor abre espaço.
(() => {
  const trio = $('.trio');
  const faixas = EQUIPE.map(({ id, papel, texto }, i) => {
    const { nome, foto } = PESSOAS[id];
    const faixa = cria('div', { className: 'faixa' },
      cria('b', { textContent: nome.split(' ')[0], ariaHidden: 'true' }),
      cria('img', { src: foto, alt: '', width: 668, height: 740, draggable: false }));
    const ficha = cria('li', {}, cria('h3', { textContent: nome }), cria('b', { textContent: papel }), cria('p', { textContent: texto }));
    ficha.addEventListener('pointerenter', () => abre(i));
    ficha.addEventListener('pointerleave', () => abre(-1));
    trio.append(faixa);
    $('.titulares').append(ficha);
    return faixa;
  });

  function abre(i) {
    faixas.forEach((f, k) => { f.classList.toggle('perto', k === i); trio.classList.toggle('t' + k, k === i); });
  }
  trio.addEventListener('pointermove', e => {
    const r = trio.getBoundingClientRect(), x = (e.clientX - r.left) / r.width + ((e.clientY - r.top) / r.height - .5) * .068;
    abre(x < .31 ? 0 : x < .69 ? 1 : 2);
  });
  trio.addEventListener('pointerleave', () => abre(-1));

  // cada nome ocupa a largura da sua faixa
  function ajusta() {
    faixas.forEach(f => {
      const nome = $('b', f), cabe = parseFloat(getComputedStyle(f).getPropertyValue('--cabe')) / 100 * innerWidth;
      nome.style.fontSize = '100px';
      nome.style.fontSize = Math.min(100 * cabe / nome.offsetWidth, trio.clientHeight * .33) + 'px';
    });
  }
  new ResizeObserver(ajusta).observe(trio);
  document.fonts.ready.then(ajusta);
  document.fonts.addEventListener('loadingdone', ajusta);

  // na primeira vez em que aparece, uma faixa corta a outra
  if (calmo) return;
  trio.classList.add('espera');
  aoVer(trio, v => v && trio.classList.remove('espera'), .35);
})();
