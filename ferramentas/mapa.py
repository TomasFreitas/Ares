"""Gera assets/mapa.json, o mapa da seção História.

Uso: python ferramentas/mapa.py paises.geojson estados.geojson
  paises.geojson   Natural Earth, ne_50m_admin_0_countries (domínio público)
  estados.geojson  IBGE, malha do Brasil por UF, qualidade mínima (API de malhas v3)

Saída: { código: [[x, y, x, y, ...], ...] }, em Mercator, com o mundo em 0..100000.
Estados usam o código do IBGE (25 é a Paraíba); países, a sigla de três letras. O Brasil sai dos estados.
"""
import json
import math
import sys


def ponto(lon, lat):
    y = math.log(math.tan(math.pi / 4 + math.radians(lat) / 2))
    return (lon + 180) / 360 * 1e5, (.5 - y / (2 * math.pi)) * 1e5


def simplifica(p, tol):
    """Douglas-Peucker sem recursão."""
    fica = {0, len(p) - 1}
    pilha = [(0, len(p) - 1)]
    while pilha:
        a, b = pilha.pop()
        (ax, ay), (bx, by) = p[a], p[b]
        dx, dy = bx - ax, by - ay
        comp = math.hypot(dx, dy)
        pior, onde = tol, None
        for i in range(a + 1, b):
            x, y = p[i][0] - ax, p[i][1] - ay
            d = abs(x * dy - y * dx) / comp if comp else math.hypot(x, y)
            if d > pior:
                pior, onde = d, i
        if onde:
            fica.add(onde)
            pilha += [(a, onde), (onde, b)]
    return [p[i] for i in sorted(fica)]


def aneis(geo, tol, menor):
    poligonos = geo['coordinates'] if geo['type'] == 'MultiPolygon' else [geo['coordinates']]
    saida = []
    for pol in poligonos:
        p = [ponto(lon, max(-84, min(84, lat))) for lon, lat, *_ in pol[0]]
        if max(max(q[0] for q in p) - min(q[0] for q in p), max(q[1] for q in p) - min(q[1] for q in p)) < menor:
            continue
        p = simplifica(p, tol)
        if len(p) > 3:
            saida.append([round(v) for q in p for v in q])
    return saida


mapa = {}
for f in json.load(open(sys.argv[1], encoding='utf8'))['features']:
    sigla = f['properties']['ADM0_A3']
    if sigla in ('BRA', 'ATA'):
        continue
    perto = f['properties']['CONTINENT'] == 'South America' or sigla == 'GRC'
    mapa[sigla] = aneis(f['geometry'], 12 if perto else 40, 30 if perto else 150)
for f in json.load(open(sys.argv[2], encoding='utf8'))['features']:
    mapa[f['properties']['codarea']] = aneis(f['geometry'], 3, 20)
mapa = {k: v for k, v in mapa.items() if v}
json.dump(mapa, open('assets/mapa.json', 'w', encoding='utf8'), separators=(',', ':'))
print(len(mapa), 'regiões,', sum(len(a) // 2 for v in mapa.values() for a in v), 'pontos')
