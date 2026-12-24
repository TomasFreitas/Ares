# Team Ares

Site do Team Ares, equipe de robótica do Sertão da Paraíba, 27 vezes campeã e classificada para o mundial na Grécia.

## O que tem

- **Início:** o capacete da logo em 3D, oco e esculpido. Vira com o cursor; arrastando, dá a volta inteira e volta com mola.
- **História:** sete capítulos, de 2019 ao mundial. O mapa se afasta e traça as viagens de cada temporada.
- **Nossa equipe:** quem é a Ares hoje, com o papel de cada pessoa.
- **Títulos:** o total e um placar por prova, que abre para mostrar cada conquista.
- **Hall da Fama:** a formação de cada ano, de 2019 até hoje, com a frase e os destaques da temporada.
- **Na imprensa:** a matéria mais recente em destaque, uma fala da equipe e as demais matérias, com link para a fonte.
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
| Integrantes, fotos, história e fala de cada um | `PESSOAS` |
| Equipe atual | `EQUIPE` |
| Paradas da história (nacionais e internacionais) e lugares do mapa | `HISTORIA` e `LUGARES` |
| Equipe, capitão, frase e destaques de cada ano | `ANOS` |
| Ordem das pessoas na foto de todos e na barra de nomes | `TODOS` |
| Títulos | `TITULOS` |
| Matérias | `IMPRENSA` |

O total do placar acompanha a lista de títulos. O número também aparece no texto de abertura e nas descrições do `index.html`.

Fotos novas entram em `assets/equipe`, em WebP com fundo transparente, 668 x 1058 px. Sem foto, o site desenha uma silhueta.

O capacete é modelado por `python ferramentas/capacete.py`, com as formas medidas na logo (numpy, pillow, scipy e scikit-image).

O mapa da História sai de `python ferramentas/mapa.py`, com os contornos do Natural Earth e do IBGE.

## Fluxo de trabalho

Cada mudança nasce em uma branch e entra na `main` por pull request.
