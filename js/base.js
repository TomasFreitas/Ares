// Utilidades usadas por todas as seções, as abas do topo e o contato
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, raiz = document) => raiz.querySelector(s);
const $$ = (s, raiz = document) => [...raiz.querySelectorAll(s)];
const cria = (tag, props = {}, ...filhos) => {
  const el = Object.assign(document.createElement(tag), props);
  el.append(...filhos);
  return el;
};

// o texto surge palavra por palavra, saindo do desfoque
function revela(alvo, frase) {
  alvo.replaceChildren(...frase.split(' ').flatMap((p, i) => {
    const s = cria('span', { textContent: p, className: 'palavra' });
    s.style.setProperty('--i', i);
    return [s, ' '];
  }));
}

// guarda a altura do texto mais longo, para a página não pular a cada troca
function reserva(alvo, frases) {
  let largura = 0;
  const mede = () => {
    if (alvo.clientWidth === largura) return;
    largura = alvo.clientWidth;
    const c = alvo.cloneNode();
    c.removeAttribute('id'); c.setAttribute('aria-hidden', 'true');
    c.style.cssText = `position:absolute;visibility:hidden;pointer-events:none;min-height:0;width:${largura}px`;
    alvo.after(c);
    alvo.style.minHeight = Math.max(...frases.map(f => (c.textContent = f, c.offsetHeight))) + 'px';
    c.remove();
  };
  new ResizeObserver(mede).observe(alvo);
  document.fonts.ready.then(() => { largura = 0; mede(); });
}

// traço que desliza até o botão escolhido
function risco(grupo) {
  const traco = cria('span', { className: 'risco' });
  grupo.append(traco);
  const marca = () => {
    const b = $('[aria-pressed="true"]', grupo);
    if (b) traco.style.cssText = `left:${b.offsetLeft}px;width:${b.offsetWidth}px;top:${b.offsetTop + b.offsetHeight - 2}px`;
  };
  new ResizeObserver(marca).observe(grupo);
  document.fonts.ready.then(marca);
  return marca;
}

// avisa quando o elemento entra e sai da tela
const aoVer = (el, fn, threshold = .25) => new IntersectionObserver(es => fn(es.at(-1).isIntersecting), { threshold }).observe(el);

// Abas do topo
(() => {
  const abas = $('.facetas'), texto = $('#faceta'), botoes = $$('button', abas), marca = risco(abas);
  botoes.forEach(b => ['click', 'pointerenter'].forEach(ev => b.addEventListener(ev, () => {
    if (b.getAttribute('aria-pressed') === 'true') return;
    botoes.forEach(o => o.setAttribute('aria-pressed', o === b));
    revela(texto, b.dataset.texto); marca();
  })));
  reserva(texto, botoes.map(b => b.dataset.texto));
})();

// Contato: o título vira a rede escolhida e o fundo ganha a cor dela
(() => {
  const contato = $('#contato'), chamada = $('.chamada'), titulo = $('#chamada'), sub = $('#chamada-sub');
  const padrao = [titulo.textContent, sub.textContent];
  let espera;
  function mostra(t, s, cor) {
    contato.style.setProperty('--luz', cor);
    clearTimeout(espera);
    if (titulo.textContent === t) return chamada.classList.remove('troca');
    chamada.classList.add('troca');
    espera = setTimeout(() => { titulo.textContent = t; sub.textContent = s; chamada.classList.remove('troca'); }, calmo ? 0 : 200);
  }
  $$('.redes a').forEach(a => {
    const entra = () => mostra(a.dataset.titulo, a.dataset.sub, getComputedStyle(a).getPropertyValue('--tom'));
    const sai = () => mostra(...padrao, '#5c0a12');
    a.addEventListener('pointerenter', entra); a.addEventListener('focus', entra);
    a.addEventListener('pointerleave', sai); a.addEventListener('blur', sai);
  });
})();
