"""Modela o capacete espartano da Ares em 3D, oco, com as formas da logo.

Uso: python ferramentas/capacete.py   (precisa de numpy, pillow, scipy e scikit-image)

O casco é uma casca com espessura. Olhos, boca, bochechas e nuca são recortes na chapa planificada:
u é a volta em torno do eixo vertical (0 na frente, pi/2 atrás) e y é a altura. As placas são polígonos
medidos na logo (1063 x 1400 px) e levados para a chapa. A crista é um bloco sólido com cortes em cunha.

Gera em assets/:
  capacete.bin  metade (x >= 0) do casco e da crista. Para cada peça: vértices e índices em uint32; por
                vértice, posição (3 int16, /32767*1.3), normal (3 int16), u (int16, /32767*1.6), oclusão e
                face externa (uint8); índices em uint16, completados até múltiplo de 4 bytes.
  placas.webp   casco. Distância até a borda, positiva dentro: R tom claro, G placa, B lasca de luz.
  crista.webp   lado da crista. R vermelho vivo, G fora dos cortes pretos.
"""
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from skimage.measure import marching_cubes

CELULA, CHAPA = .0104, .050

def curva_suave(t, p):
    """Interpolação cúbica monotônica (Fritsch-Carlson): passa pelos pontos sem ondular."""
    t, p = np.asarray(t, float), np.asarray(p, float).reshape(len(t), -1)
    h = np.diff(t)[:, None]; d = np.diff(p, axis=0) / h
    w1, w2 = 2 * h[1:] + h[:-1], h[1:] + 2 * h[:-1]
    igual = d[:-1] * d[1:] > 0
    a, b = np.where(igual, d[:-1], 1), np.where(igual, d[1:], 1)
    m = np.vstack([d[:1], np.where(igual, (w1 + w2) / (w1 / a + w2 / b), 0), d[-1:]])
    def em(x):
        x = np.asarray(x, float); i = np.clip(np.searchsorted(t, x.ravel(), 'right') - 1, 0, len(t) - 2)
        k = h[i]; f = (x.ravel()[:, None] - t[i][:, None]) / k
        y = (1 + 2 * f) * (1 - f) ** 2 * p[i] + f * (1 - f) ** 2 * k * m[i] + f * f * (3 - 2 * f) * p[i + 1] + f * f * (f - 1) * k * m[i + 1]
        return y.reshape(x.shape + ((-1,) if p.shape[1] > 1 else ()))
    return em

# ---------- chapa planificada ----------
LU, TOPO, BASE, LARG = np.pi / 2, .60, -1.08, 1536
PX = LARG / LU
ALT = int((TOPO - BASE) * PX)

# ---------- volume ----------
Y = [-1.3, -1.05, -.80, -.55, -.32, -.10, .10, .6]
def perfil(*v):   # tabela fina e suavizada: o reflexo não quebra entre um trecho e outro
    t = np.linspace(-1.3, .6, 400)
    f = nd.gaussian_filter1d(curva_suave(Y, v)(t), 22, mode='nearest')
    return curva_suave(t, f)
MEIA = perfil(.20, .275, .355, .405, .430, .442, .445, .445)
FRENTE = perfil(.74, .725, .695, .655, .615, .590, .575, .575)
TRAS = perfil(.62, .60, .56, .485, .455, .470, .485, .485)
MEIO, CUME = .06, .565

def raio(x, y, z):
    c = np.clip(y, -1.3, .6)
    a, bf, bt = MEIA(c), FRENTE(c), TRAS(c)
    bf = bf + (.045 + .035 * np.exp(-((y + .38) / .18) ** 2)) * np.exp(-np.abs(x) / .085)      # quina viva da testa e do nariz
    b = bt + (bf - bt) * (.5 + .5 * np.tanh(z / .16))
    e = 2.15
    r = (np.abs(x / a) ** e + np.abs(z / b) ** e + 1e-9) ** (1 / e)
    t = np.maximum(y - MEIO, 0) / (CUME - MEIO)
    return (r ** 2.15 + t ** 2.15) ** (1 / 2.15), .5 * np.arctan2(np.abs(x) / a, z / b)

def casca(x, y, z, h=2e-3):
    r, u = raio(x, y, z)
    g = np.sqrt(sum(((raio(x + h * i, y + h * j, z + h * k)[0] - raio(x - h * i, y - h * j, z - h * k)[0]) / (2 * h)) ** 2 for i, j, k in np.eye(3)))
    return (r - 1) / np.maximum(g, .8), u
def smax(a, b, k):
    return np.maximum(a, b) + np.maximum(k - np.abs(a - b), 0) ** 2 / (4 * k)

# ---------- formas da logo ----------
SEN, COS = np.sin(np.pi / 3), .5          # a logo mostra o capacete virado 60 graus
def fecha(pts, passo=12, aberto=False):
    """Subdivide as arestas do polígono, para a reta da logo acompanhar a curva da chapa."""
    p = np.array(pts if aberto else pts + pts[:1], float)
    return np.concatenate([a + (b - a) * np.linspace(0, 1, max(2, int(np.hypot(*(b - a)) / passo)), endpoint=False)[:, None] for a, b in zip(p[:-1], p[1:])])
def chapa_de(pts, aberto=False):
    """Pixels da logo para (u, y): segue a linha de visão até o casco. X = None é a linha do meio."""
    pts = [(-1, Y) if X is None else (X, Y) for X, Y in pts]
    q = fecha(pts, aberto=aberto); X, Y = q.T
    lado, y = (X - 530) / 650, (690 - Y) / 650
    s = np.linspace(1.1, -.3, 300)[:, None]
    x, z = lado * COS + s * SEN, -lado * SEN + s * COS
    rr, uu = raio(x, np.broadcast_to(y, x.shape), z)
    i = np.where((rr < 1).any(0), (rr < 1).argmax(0), rr.argmin(0))
    u = uu[i, np.arange(len(X))] * np.sign(x[i, np.arange(len(X))])
    return [(-.12 if a < 100 else b, c) for a, b, c in zip(X, u, y)]
def area(pts, larg=LARG, alt=ALT, para=None, margem=300, em=PX):
    m = Image.new('1', (larg + 2 * margem, alt + 2 * margem))
    para = para or (lambda a, b: (a * PX, (TOPO - b) * PX))
    ImageDraw.Draw(m).polygon([(a + margem, b + margem) for a, b in (para(*q) for q in pts)], fill=1)
    m = np.asarray(m)
    d = (nd.distance_transform_edt(~m) - nd.distance_transform_edt(m)) / em    # negativa dentro
    return nd.gaussian_filter(d, .8)[margem:-margem, margem:-margem].astype(np.float32)
placa = lambda pts: area(chapa_de(pts))
une = lambda *v: np.minimum.reduce(v)
tira = lambda a, *v: np.maximum.reduce([a] + [-k for k in v])

abertura = placa([(None, 1004), (156, 1004), (204, 935), (213, 852), (300, 818), (400, 796), (474, 789), (497, 838), (490, 880), (430, 930), (332, 990), (300, 978), (240, 1345), (240, 1500), (None, 1500)])
corpo = area([(-.6, 1.2), (-.6, -1.04)] + chapa_de([(232, 1348), (640, 1078), (606, 942), (660, 888), (674, 892), (690, 1026), (768, 1070)], True) + [(1.10, -.595), (1.36, -.64), (1.5708, -.76), (2.2, -.76), (2.2, 1.2)])

mascara = placa([(None, 488), (216, 490), (262, 540), (345, 612), (470, 680), (540, 708), (558, 780), (516, 900), (505, 1032), (550, 940), (594, 1032), (574, 920), (582, 852), (622, 832), (584, 788), (650, 838), (736, 874), (716, 880), (730, 960), (766, 1068), (690, 1024), (672, 896), (660, 890), (606, 942), (640, 1076), (236, 1342), (100, 1400), (None, 1400)])
testa = placa([(None, 488), (216, 490), (262, 540), (345, 612), (380, 632), (378, 658), (318, 788), (214, 816), (None, 816)])
olho_escuro = placa([(206, 726), (216, 792), (300, 768), (416, 760), (320, 782), (212, 814)])
bochecha = placa([(238, 1340), (300, 1130), (352, 990), (382, 1178), (420, 1044), (428, 1166), (536, 1106), (430, 1195)])
risco = placa([(488, 800), (522, 850), (508, 872), (494, 838)])
luz_borda = une(placa([(238, 1342), (640, 1076), (604, 940), (592, 958), (610, 1066), (440, 1180)]), placa([(395, 640), (540, 708), (558, 780), (544, 812), (545, 770), (526, 722)]),
                placa([(604, 944), (660, 888), (636, 898), (596, 938)]), placa([(674, 896), (690, 1026), (766, 1068), (700, 1012)]), area([(-.1, .04), (0, .04), (.016, -.28), (.024, -.42), (0, -.50), (-.1, -.50)]))
tempora = placa([(364, 506), (430, 490), (500, 488), (570, 502), (640, 522), (704, 575), (729, 650), (722, 740), (692, 820), (620, 782), (578, 730), (588, 698), (500, 656), (450, 630), (400, 570)])
tempora_clara = placa([(364, 506), (430, 490), (500, 488), (570, 502), (625, 532), (676, 580), (697, 640), (676, 686), (600, 662), (500, 656), (450, 630), (400, 570)])
furos = une(placa([(410, 538), (438, 518), (462, 530), (440, 550)]), placa([(474, 534), (505, 514), (568, 529), (520, 548)]))
arco1 = placa([(405, 466), (500, 448), (600, 468), (690, 533), (750, 618), (771, 710), (762, 790), (736, 850), (750, 760), (750, 680), (720, 600), (670, 536), (600, 490), (500, 465)])
arco2 = placa([(356, 370), (430, 356), (520, 351), (620, 371), (710, 430), (768, 508), (798, 600), (802, 710), (780, 630), (738, 530), (680, 460), (600, 425), (500, 415), (420, 428), (366, 445)])
# a nuca não aparece na logo: lascas no mesmo desenho
nuca = area([(1.20, .30), (1.30, .44), (1.60, .46), (1.60, -.71), (1.5, -.66), (1.40, -.44), (1.31, -.585), (1.22, -.36), (1.29, -.08)])
nuca_clara = area([(1.33, .40), (1.60, .42), (1.60, -.30), (1.52, -.05), (1.49, -.42), (1.42, .02), (1.38, -.20)])

folga = np.maximum(-abertura, corpo) + .004
tudo = np.maximum(tira(une(mascara, tempora, arco1, arco2, nuca), olho_escuro, furos, risco), folga)
claro = np.maximum(une(testa, bochecha, tempora_clara, arco1, arco2, nuca_clara), tudo)
lasca = np.maximum(luz_borda, tudo)
byte = lambda v: np.clip(np.round(127.5 - v * 5000), 0, 255).astype(np.uint8)
Image.fromarray(np.dstack([byte(claro), byte(tudo), byte(lasca)])).save('assets/placas.webp', lossless=True)

# crista: contorno, cortes e labaredas no plano do lado
ESC = 640
CL, CA = int(1.72 * ESC), int(1.90 * ESC)            # z de -.92 a .80, y de -.86 a 1.04
lado_px = lambda X, Y: (((.055 - (X - 530) / 650) / SEN + .92) * ESC, (1.04 - (690 - Y) / 650) * ESC)
plano = lambda pts: area(pts, CL, CA, lado_px, em=ESC)
contorno = plano([(196, 88), (325, 68), (470, 66), (560, 82), (640, 108), (707, 146), (790, 215), (850, 288), (886, 350), (916, 440), (933, 540), (933, 620), (920, 700), (902, 780), (892, 880), (902, 990), (942, 1090), (1004, 1198), (930, 1138), (868, 1062), (832, 980), (806, 900), (800, 830), (790, 640), (740, 470), (640, 380), (500, 340), (330, 345), (322, 318)])
cortes = une(*[plano(q) for q in ([(316, 40), (343, 134), (334, 40)], [(459, 40), (471, 158), (485, 40)], [(712, 110), (668, 208), (740, 134)], [(900, 330), (838, 376), (910, 350)], [(312, 142), (380, 288), (388, 345), (350, 345)], [(426, 130), (436, 345), (466, 345)], [(700, 222), (628, 345), (660, 350), (668, 300)], [(824, 314), (700, 392), (742, 404)], [(884, 458), (780, 474), (790, 498)], [(892, 514), (800, 509), (804, 532)], [(908, 716), (838, 632), (820, 650), (838, 666), (870, 680)], [(848, 880), (838, 930), (880, 1060), (938, 1134), (896, 1050), (862, 970)])])
chamas = plano([(355, 316), (375, 285), (386, 212), (400, 275), (418, 290), (431, 215), (437, 305), (462, 302), (477, 220), (487, 292), (505, 232), (518, 285), (545, 215), (540, 285), (570, 244), (572, 300), (588, 310), (618, 262), (610, 322), (650, 330), (724, 266), (712, 312), (742, 318), (722, 350), (790, 330), (742, 396), (796, 392), (772, 410), (840, 441), (800, 440), (824, 466), (803, 494), (850, 468), (888, 513), (820, 528), (860, 545), (920, 602), (845, 572), (884, 630), (840, 640), (838, 660), (865, 690), (880, 760), (874, 880), (890, 1000), (940, 1105), (1004, 1198), (870, 1080), (760, 920), (700, 600), (500, 420)])
Image.fromarray(np.dstack([byte(tira(contorno, cortes, chamas)), byte(-cortes), byte(contorno)])).save('assets/crista.webp', lossless=True)

def chapa(mapa, u, y):
    return nd.map_coordinates(mapa, [((TOPO - y) * PX - .5).ravel(), (u * PX - .5).ravel()], order=1, mode='nearest').reshape(u.shape)

def pecas(x, y, z):
    f, u = casca(x, y, z)
    s = smax(f, -f - CHAPA, .024)
    s = smax(s, -chapa(abertura, u, y), .026)
    s = smax(s, chapa(corpo, u, y), .026)
    # trilho que segura a crista
    fi = np.arctan2(y - .05, z)
    fi = np.where(fi < -np.pi / 2, fi + 2 * np.pi, fi)
    pontas = np.maximum(.72 - fi, fi - 3.95) * .5
    t = smax(smax(np.abs(x) - .052, np.abs(f - .02) - .045, .02), pontas, .03)
    return s, t, f, u
def campo(x, y, z):
    s, t, _, _ = pecas(x, y, z)
    return -smax(-s, -t, .02)

def bloco(x, y, z):
    """Crista: fina na raiz, larga no alto e em ponta na cauda."""
    d = nd.map_coordinates(contorno, [((1.04 - y) * ESC - .5).ravel(), ((z + .92) * ESC - .5).ravel()], order=1, mode='nearest').reshape(x.shape)
    alto = np.clip((np.hypot(y - .05, z) - .55) / .42, 0, 1)
    t = (.052 + .070 * alto) * np.clip((y + .84) / .75, .04, 1)
    return smax(d, (np.abs(x) - t) * .95, .016)

def malha(campo, vol, eixos):
    v, tri, _, _ = marching_cubes(vol, 0)
    v = v * CELULA + [e[0] for e in eixos]
    meio = v[:, 0] < 1e-6
    def grad(p, h=2.5e-3):
        return np.stack([campo(*(p + d).T) - campo(*(p - d).T) for d in np.eye(3) * h], 1) / (2 * h)
    for _ in range(5):                                   # assenta os vértices na superfície exata
        g = grad(v); g[meio, 0] = 0
        v -= g * (campo(*v.T) / np.maximum((g ** 2).sum(1), .2))[:, None].clip(-.01, .01)
    n = grad(v); n[meio, 0] = 0
    n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)
    c = np.cross(v[tri[:, 1]] - v[tri[:, 0]], v[tri[:, 2]] - v[tri[:, 0]])
    if (c * n[tri].sum(1)).sum() < 0: tri = tri[:, ::-1]
    v[meio, 0] = 0
    return v, n, tri

eixos = [np.arange(0, .56, CELULA), np.arange(-1.12, 1.08, CELULA), np.arange(-.96, .90, CELULA)]
grade = np.meshgrid(*eixos, indexing='ij')
volumes = [campo(*grade), bloco(*grade)]
cheio = nd.gaussian_filter((np.minimum(*volumes) < 0).astype(np.float32), .5)
def oclusao(v, n):
    """Quanto do céu cada ponto enxerga."""
    k = np.arange(48) + .5
    fi, ct = np.pi * (1 + 5 ** .5) * k, 1 - 2 * k / 48
    luz, peso = np.zeros(len(v)), np.zeros(len(v))
    for d in np.stack([np.sqrt(1 - ct ** 2) * np.cos(fi), ct, np.sqrt(1 - ct ** 2) * np.sin(fi)], 1):
        w = np.clip(n @ d, 0, 1); passa = np.ones(len(v))
        for q in np.geomspace(.03, .9, 12):
            p = v + n * .02 + d * q
            passa *= 1 - .8 * np.clip(nd.map_coordinates(cheio, [np.abs(p[:, 0]) / CELULA, (p[:, 1] - eixos[1][0]) / CELULA, (p[:, 2] - eixos[2][0]) / CELULA], order=1, cval=0), 0, 1)
        luz += w * passa; peso += w
    return luz / peso

with open('assets/capacete.bin', 'wb') as arq:
    for nome, forma, vol in [('casco', campo, volumes[0]), ('crista', bloco, volumes[1])]:
        v, n, tri = malha(forma, vol, eixos)
        s, t, f, u = pecas(*v.T)
        externa = np.clip((f + .012) / .009, 0, 1) * (t > s + .01) if nome == 'casco' else np.ones(len(v))
        print(nome, len(v), 'vértices', len(tri), 'triângulos')
        assert len(v) < 65536
        d = np.zeros(len(v), dtype=[('p', '<i2', 3), ('n', '<i2', 3), ('u', '<i2'), ('ao', 'u1'), ('f', 'u1')])
        d['p'] = np.round(v / 1.3 * 32767); d['n'] = np.round(n * 32767); d['u'] = np.round(u / 1.6 * 32767)
        d['ao'] = np.round(oclusao(v, n) * 255); d['f'] = np.round(externa * 255)
        np.array([len(v), tri.size], '<u4').tofile(arq); d.tofile(arq); tri.astype('<u2').tofile(arq)
        if tri.size % 2: arq.write(bytes(2))
