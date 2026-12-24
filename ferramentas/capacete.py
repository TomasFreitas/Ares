"""Modela o capacete espartano e grava assets/capacete.bin.

Uso: python ferramentas/capacete.py [previa.png]   (precisa de numpy; a prévia, de pillow)

O capacete é uma função de distância: negativa dentro do metal, positiva fora.
Eixos: x para o lado, y para cima, z para a frente do rosto.
Cada ponto ocupa 10 bytes: posição (3 int16), normal (3 int8) e material (1 uint8).
Material: 0 a 127 é metal, 128 a 255 é crista; dentro de cada faixa, quanto maior, mais claro.
"""
import sys
import numpy as np

TOTAL = 64000
rng = np.random.default_rng(7)
passo = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
curva = lambda v, xs, ys: np.interp(v, xs, ys)


def suave(v, xs, ys):
    """interpolação sem quinas"""
    d = .035
    return sum(curva(v + k * d, xs, ys) for k in (-2, -1, 0, 1, 2)) / 5


def abertura(x, y):
    """olhos e fenda do rosto, vistos de frente: negativo dentro do vão"""
    ax = np.abs(x)
    # olho amendoado, com o canto de fora mais alto
    u, v = ax - .235, y - .045 - (ax - .235) * .28
    olho = (np.sqrt((u / .175) ** 2 + (v / .088) ** 2) - 1) * .088
    fenda = np.maximum(ax - suave(y, [-1, -.45, -.1, .05], [.085, .06, .125, .13]), y - .06)
    vao = np.minimum(olho, fenda)
    nasal = np.maximum(ax - suave(y, [-.42, -.3, 0, .2], [.03, .066, .05, .06]), -.4 - y)
    return np.maximum(vao, -nasal)


def casco(p):
    x, y, z = p.T
    alt_c = [.35, .5, .6, .68, .74, .78, .81]  # cúpula arredondada
    a = suave(y, [-1, -.8, -.45, -.1, .2] + alt_c, [.40, .42, .47, .53, .56, .535, .47, .39, .30, .20, .11, .02])
    bf = suave(y, [-1, -.8, -.45, -.1, .2] + alt_c, [.70, .70, .66, .63, .62, .59, .52, .44, .34, .23, .13, .02])
    bt = suave(y, [-1, -.75, -.5, -.2, .2] + alt_c, [.80, .76, .64, .62, .66, .63, .56, .47, .36, .24, .13, .02])
    b = np.where(z > 0, bf, bt)
    k = np.sqrt((x / a) ** 2 + (z / b) ** 2 + 1e-9)
    f = (k - 1) * np.minimum(a, b)
    # quina no meio do rosto: o metal avança como uma quilha
    frente = passo(.1, .5, z)
    f -= .075 * frente * np.exp(-(x / .15) ** 2) * passo(.62, .2, y)
    vao = abertura(x, y)
    # friso em volta do vão, sobrancelha e filete da testa
    f -= .022 * frente * passo(.062, .04, vao)
    sobr = y - (.2 + .28 * np.abs(x) - .22 * np.abs(x) ** 2)
    f -= .038 * passo(.05, .022, np.abs(sobr)) * passo(-.25, .1, z)
    filete = y - (.36 + .10 * np.abs(x))
    f -= .018 * passo(.03, .014, np.abs(filete)) * passo(-.45, -.2, z)
    ang = np.arctan2(np.abs(x) / a, z / b)  # 0 na frente, pi atrás
    borda = suave(ang, [0, .35, .8, 1.25, 1.7, 2.2, 3.15], [-.98, -.93, -.74, -.36, -.30, -.50, -.62])
    f -= .02 * passo(.075, .05, y - borda)
    casca = np.maximum(f, -(f + .05))
    casca = np.maximum(casca, np.maximum(borda - y, y - .8))
    return np.where(z > 0, np.maximum(casca, -vao), casca), f, sobr, filete, vao, y - borda


def crista(p):
    """pluma em leque, da testa até a nuca, presa por uma base de metal"""
    x, y, z = p.T
    zc, yc = z + .02, y - .12
    r, fi = np.hypot(zc, yc), np.degrees(np.arctan2(yc, zc)) % 360
    fi = np.where(fi > 300, fi - 360, fi)
    dentro = suave(fi / 60, np.array([20, 60, 90, 120, 160, 200, 225, 246]) / 60, [.66, .69, .70, .715, .73, .78, .92, 1.10])
    alto = suave(fi / 60, np.array([25, 50, 90, 130, 170, 205, 246]) / 60, [.30, .37, .39, .37, .32, .26, .05])
    fio = .004 * np.sin(np.radians(fi) * 74) + .003 * np.sin(np.radians(fi) * 131 + 1)
    lados = np.maximum(34 - fi, fi - 245) * np.pi / 180 * r
    h = np.clip((r - dentro) / alto, 0, 1)
    larg = .055 + .10 * h - .075 * passo(.72, 1, h) - .04 * passo(190, 245, fi)  # topo arredondado
    pluma = np.maximum.reduce([dentro - r, r - dentro - alto - fio, np.abs(x) - larg - fio * .8, lados])
    base = np.maximum.reduce([dentro - .16 - r, r - dentro - .012, np.abs(x) - .05, np.maximum(30 - fi, fi - 196) * np.pi / 180 * r])
    return pluma, base, fi, (r - dentro) / alto


def campo(p):
    pluma, base, *_ = crista(p)
    return np.minimum(np.minimum(casco(p)[0], pluma), base)


def grad(p, e=.004):
    g = np.stack([(campo(p + d) - campo(p - d)) / (2 * e) for d in np.eye(3) * e], 1)
    return g / np.maximum(np.linalg.norm(g, axis=1, keepdims=True), 1e-6), np.linalg.norm(g, axis=1)


def amostra():
    lotes, n = [], 0
    while n < TOTAL * 3:
        p = rng.uniform([-.75, -1.05, -1.25], [.75, 1.3, 1.1], (400000, 3))
        d = campo(p)
        p = p[np.abs(d) < .05]
        g, m = grad(p)
        p = p[np.abs(campo(p)) / np.maximum(m, .3) < .012]  # fatia de espessura igual: densidade igual
        for _ in range(5):
            g, m = grad(p)
            p = p - g * (campo(p) / np.maximum(m, .5))[:, None]
        p = p[np.abs(campo(p)) < .002]
        lotes.append(p); n += len(p)
    p = np.concatenate(lotes)
    # espalha por igual: fica um ponto por célula de uma grade fina, até sobrar o total
    lo, hi = .004, .06
    for _ in range(18):
        c = (lo + hi) / 2
        q = np.floor(p / c).astype(int)
        _, i = np.unique(q, axis=0, return_index=True)
        lo, hi = (c, hi) if len(i) > TOTAL else (lo, c)
    _, i = np.unique(np.floor(p / lo).astype(int), axis=0, return_index=True)
    p = p[rng.permutation(i)[:TOTAL]]
    return p, grad(p)[0]


def material(p, n):
    c, f, sobr, filete, vao, borda = casco(p)
    pluma, base, fi, alt = crista(p)
    tom = np.full(len(p), .62)
    tom = np.where((np.abs(sobr) < .035) & (p[:, 2] > -.1), .95, tom)
    tom = np.where((np.abs(filete) < .022) & (p[:, 2] > -.35), .85, tom)
    tom = np.where((p[:, 2] > .1) & (vao < .05), .9, tom)
    tom = np.where(borda < .06, .85, tom)
    for s, l, w in ((sobr, .055, .012), (filete, .034, .009)):
        tom = np.where(np.abs(np.abs(s) - l) < w, .3, tom)
    tom = np.where((np.abs(f + .05) < .012) | (f < -.03), .10, tom)  # lado de dentro
    a = np.radians(fi)
    fios = .5 + .3 * np.sin(a * 37 + 1.2 * alt) + .2 * np.sin(a * 91 + 2 * alt)
    verm = np.clip(.42 + .62 * fios + .1 * alt, 0, 1)
    e_pluma = (np.abs(pluma) < .006) & (np.abs(pluma) <= np.abs(c)) & (np.abs(pluma) <= np.abs(base) + 1e-4)
    e_base = ~e_pluma & (np.abs(base) < .006) & (np.abs(base) < np.abs(c))
    tom = np.where(e_base, .42, tom)
    return np.where(e_pluma, 128 + verm * 127, tom * 127).astype(np.uint8)


def previa(p, n, m, arq):
    from PIL import Image
    fotos = []
    for graus in (-60, -25, 0, 40, 90, 135, 180, 230):
        a = np.radians(graus); T = 460
        R = np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]])
        q, nn = p @ R.T, n @ R.T
        L = np.array([-.45, .6, .66]); L = L / np.linalg.norm(L)
        luz = .28 + .85 * np.clip(nn @ L, 0, 1) + .5 * np.clip(nn @ L, 0, 1) ** 12
        t = np.where(m > 127, (m - 128.) / 127, m / 127.)[:, None] * luz[:, None]
        cor = np.where((m > 127)[:, None], t * [255, 12, 34], t * [225, 228, 235])
        img = np.zeros((T, T, 3)); img[:] = (110, 10, 18)
        zb = np.full((T, T), -9.)
        esc = 3.4 / (3.4 - q[:, 2]) * T * .47
        u, v = q[:, 0] * esc + T / 2, T / 2 - q[:, 1] * esc
        for raio, fundo in ((6, True), (1, False)):
            for i in range(-raio, raio + 1):
                for j in range(-raio, raio + 1):
                    if i * i + j * j > raio * raio + .5: continue
                    X, Y = np.clip((u + i).astype(int), 0, T - 1), np.clip((v + j).astype(int), 0, T - 1)
                    z = q[:, 2] - (.07 if fundo else 0)
                    o = np.argsort(z); X, Y, z, c = X[o], Y[o], z[o], cor[o]
                    ok = z > zb[Y, X]
                    zb[Y[ok], X[ok]] = z[ok]; img[Y[ok], X[ok]] = 0 if fundo else c[ok]
        fotos.append(np.clip(img, 0, 255).astype(np.uint8))
    Image.fromarray(np.vstack([np.hstack(fotos[:4]), np.hstack(fotos[4:])])).save(arq)


if __name__ == '__main__':
    p, n = amostra()
    m = material(p, n)
    meio = (p.max(0) + p.min(0)) / 2; meio[0] = 0
    p = (p - meio) / np.ptp(p[:, 1]) * 2
    print(len(p), 'pontos', p.min(0).round(2), p.max(0).round(2), 'crista', (m > 127).mean().round(2))
    d = np.zeros(len(p), dtype=[('p', '<i2', 3), ('n', 'i1', 3), ('m', 'u1')])
    d['p'] = np.round(p / 1.2 * 32767); d['n'] = np.round(n * 127); d['m'] = m
    if len(sys.argv) > 1: previa(p, n, m, sys.argv[1])
    d.tofile('assets/capacete.bin')
