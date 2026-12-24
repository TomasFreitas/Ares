// Utilidades usadas por todas as seções
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, raiz = document) => raiz.querySelector(s);
const $$ = (s, raiz = document) => [...raiz.querySelectorAll(s)];
const cria = (tag, props = {}, ...filhos) => {
  const el = Object.assign(document.createElement(tag), props);
  el.append(...filhos);
  return el;
};

// no lugar de quem ainda não tem foto
const SILHUETA = `<svg viewBox="0 0 668 740" aria-hidden="true"><path d="M334 62c-86 0-134 62-132 156 1 88 34 152 60 178v62C200 486 96 510 50 566 14 612 0 700 0 800v258h668V800c0-100-14-188-50-234-46-56-150-80-212-108v-62c26-26 59-90 60-178 2-94-46-156-132-156z"/></svg>`;

// o texto novo sobe de trás de uma linha
function revela(alvo, frase) {
  alvo.textContent = frase;
  if (!calmo) alvo.animate([{ transform: 'translateY(.5em)', clipPath: 'inset(0 0 100% 0)' }, { transform: 'none', clipPath: 'inset(-10% 0 -15% 0)' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
}

// guarda a altura do texto mais longo, para a página não pular a cada troca
function reserva(alvo, frases, escreve = (c, f) => { c.textContent = f; }) {
  let largura = 0;
  const mede = () => {
    if (alvo.clientWidth === largura) return;
    largura = alvo.clientWidth;
    const c = alvo.cloneNode();
    c.removeAttribute('id'); c.setAttribute('aria-hidden', 'true');
    c.style.cssText = `position:absolute;visibility:hidden;pointer-events:none;min-height:0;width:${largura}px`;
    alvo.after(c);
    alvo.style.minHeight = Math.max(...frases.map(f => (escreve(c, f), c.offsetHeight))) + 'px';
    c.remove();
  };
  new ResizeObserver(mede).observe(alvo);
  document.fonts.ready.then(() => { largura = 0; mede(); });
}

// avisa quando o elemento entra e sai da tela
const aoVer = (el, fn, threshold = .25) => new IntersectionObserver(es => fn(es.at(-1).isIntersecting), { threshold }).observe(el);
