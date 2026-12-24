# Team Ares

Site do Team Ares, equipe de robótica do Sertão da Paraíba, 25 vezes campeã e classificada para o mundial na Grécia.

## O que tem

- **Início:** o capacete da logo em 3D, oco e com acabamento de ilustração. Vira com o cursor; arrastando, dá a volta inteira e volta com mola.
- **Hall da Fama:** a formação de cada ano, de 2019 até hoje, com a frase e os destaques da temporada.
- **Títulos:** uma lança para cada conquista. As setas do teclado também percorrem as lanças.
- **Arena:** sumô, resgate e cabo de guerra em versões jogáveis.
- **Na imprensa:** as matérias sobre a equipe, com link para a fonte.
- **Contato:** o caminho para apoiar a viagem ao mundial.

## Como rodar

HTML, CSS e JavaScript puros, sem instalação e sem build. Basta um servidor local na pasta:

```
python -m http.server 8000
```

Depois, abra `http://localhost:8000`.

## Como atualizar

Todo o conteúdo fica em [`js/dados.js`](js/dados.js):

| Para mudar | Edite |
| --- | --- |
| Integrantes e fotos | `PESSOAS` |
| Equipe, frase e destaques de cada ano | `ANOS` |
| Títulos | `TITULOS` |
| Matérias | `IMPRENSA` |

O total do placar acompanha a lista de títulos. O número também aparece no texto de abertura e nas descrições do `index.html`.

Fotos novas entram em `assets/equipe`, em WebP com fundo transparente, 668 x 1058 px. Sem foto, o site desenha uma silhueta.

O capacete é modelado por `python ferramentas/capacete.py`, com as formas medidas na logo (numpy, pillow, scipy e scikit-image).

## Fluxo de trabalho

Cada mudança nasce em uma branch e entra na `main` por pull request.
