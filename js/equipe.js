// Nossa equipe: o capitão na frente, dentro do lambda, o símbolo dos escudos de Esparta
(() => {
  const trio = $('.trio');
  EQUIPE.forEach(({ id, papel, texto }, i) => {
    const { nome, foto } = PESSOAS[id], [primeiro, ...resto] = nome.split(' ');
    const img = cria('img', { src: foto, alt: '', width: 668, height: 1058, draggable: false });
    const quadro = cria('div', { className: i === 1 ? 'lambda' : 'lado' }, img);
    const li = cria('li', {}, cria('h3', {}, primeiro, cria('span', { textContent: ' ' + resto.join(' ') })), cria('b', { textContent: papel }), cria('p', { textContent: texto }));
    trio.append(quadro);
    $('.titulares').append(li);
    for (const el of [quadro, li]) {
      el.addEventListener('pointerenter', () => { quadro.classList.add('perto'); li.classList.add('perto'); });
      el.addEventListener('pointerleave', () => { quadro.classList.remove('perto'); li.classList.remove('perto'); });
    }
  });
  if (calmo) return;
  // na primeira vez em que a seção aparece, o lambda sobe e a equipe entra
  trio.classList.add('espera');
  aoVer(trio, v => v && trio.classList.remove('espera'), .3);
})();
