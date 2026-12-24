"""Modela em 3D o capacete da logo.

Uso: python ferramentas/capacete.py logo.png   (precisa de numpy, pillow, scipy e scikit-image)

A logo mostra o capacete em três quartos. O modelo parte dessa pose: a crista, o casco e a abertura
do rosto são volumes próprios, recortados pelas linhas do desenho. Cada ponto do lado visível sabe onde
cai na logo, então a pintura é a própria arte; o outro lado é o espelho.

Gera assets/capacete.webp (a arte, redesenhada nítida em cores chapadas) e assets/capacete.bin (metade
da malha, x >= 0): número de vértices e de índices em uint32; por vértice, posição (3 int16, /32767*1.3),
normal (3 int8), visível na logo (uint8), material (uint8: 0 dentro, 128 metal, 255 crista) e um byte
de sobra; por fim, os índices em uint16.
"""
import sys
import numpy as np
from PIL import Image, ImageDraw
from skimage.measure import marching_cubes
from scipy import ndimage as nd

K, FINAL, CELULA = 8, 1400, .0135
logo = Image.open(sys.argv[1]).convert('RGBA')
fundo = Image.new('RGBA', logo.size, (0, 0, 0, 255)); fundo.alpha_composite(logo)
im = np.asarray(fundo.convert('RGB')).astype(float)

# separa as peças do capacete do aro vermelho e do nome
g = np.asarray(fundo.convert('RGB').resize((im.shape[1] * 2, im.shape[0] * 2), Image.LANCZOS)).astype(float)
rot, n = nd.label(g.max(2) > 45)
peca = np.zeros(g.shape[:2], bool)
for i in range(1, n + 1):
    m = rot == i
    if m.sum() < 30: continue
    cor, cy = g[m].mean(0), np.nonzero(m)[0].mean() / 2
    if not (cor[1] < 1.5 and cor[0] > 195) and cy <= 355: peca |= m
perto = nd.binary_dilation(peca, iterations=3)
perto = np.asarray(Image.fromarray(perto).resize(im.shape[1::-1])).astype(bool)
im[~perto] = 0

# cores chapadas: cada pixel ampliado fica com o tom dominante da vizinhança
rng = np.random.default_rng(3)
px = im[perto]; tons = px[rng.choice(len(px), 9, replace=False)]; tons[0] = 0
for _ in range(40):
    d = ((px[:, None] - tons) ** 2).sum(2).argmin(1)
    tons = np.array([px[d == k].mean(0) if (d == k).any() else tons[k] for k in range(len(tons))])
print(tons.astype(int).tolist())
ys, xs = np.nonzero(peca); y0, y1, x0, x1 = ys.min() // 2 - 14, ys.max() // 2 + 14, xs.min() // 2 - 14, xs.max() // 2 + 14
im = im[y0:y1, x0:x1]
grande = np.stack([nd.zoom(im[..., c], K, order=3) for c in range(3)], 2)
grande = nd.gaussian_filter(grande, (K * .38, K * .38, 0))
qual = np.concatenate([((f[:, :, None] - tons) ** 2).sum(3).argmin(2) for f in np.array_split(grande, 12)])
# tira os filetes de tom intermediário que sobram entre duas cores
qual = nd.median_filter(qual, size=K + 1)
arte = tons[qual]


f = Image.fromarray(arte.clip(0, 255).astype(np.uint8)); f = f.resize((round(f.width * FINAL / f.height), FINAL), Image.LANCZOS)
A = np.asarray(f).astype(float); H, W = A.shape[:2]
cinza = (A.max(2) - A.min(2) < 34) & (A.max(2) > 45)
verm = A[..., 0] - A[..., 1] > 50
rot, n = nd.label(cinza)
for i, c in enumerate(nd.find_objects(rot), 1):
    if c[1].stop < 200: A[nd.binary_dilation(rot == i, iterations=5)] = tons.min(0)  # pedaços do lado de lá: quem os faz é o espelho
Image.fromarray(A.astype(np.uint8)).save('assets/capacete.webp', quality=90)

# ---------- pose da logo ----------
G, SEN, COS, CX, CY, PX = np.radians(60), np.sin(np.radians(60)), np.cos(np.radians(60)), 530., 690., 650.
def na_logo(x, y, z):
    return CX + PX * (COS * x - SEN * z), CY - PX * y

def distancia(m, suaviza=3):
    d = nd.distance_transform_edt(~m) - nd.distance_transform_edt(m)
    return nd.gaussian_filter(d, suaviza) / PX   # negativa dentro
def le(mapa, X, Y):
    return nd.map_coordinates(mapa, [Y.ravel(), X.ravel()], order=1, mode='nearest').reshape(X.shape)
def poligono(pts):
    m = Image.new('1', (W, H)); ImageDraw.Draw(m).polygon(pts, fill=1); return np.asarray(m)

rosto = distancia(poligono([(236, 885), (435, 838), (470, 880), (395, 935), (330, 965), (278, 970), (214, 1345), (214, 1400), (0, 1400), (0, 1052), (172, 1052), (226, 985)]))
barra = distancia(poligono([(0, 0), (W, 0), (W, 1085), (790, 1085), (765, 1083), (682, 1036), (667, 893), (606, 942), (647, 1083), (236, 1352), (0, 1352)]))
metal = nd.gaussian_filter(np.where(cinza, 1., 0), 3)
frente = poligono([(0, 0), (212, 0), (212, 80), (338, 330), (338, 480), (0, 480)])   # testa da crista, vista de quina
lado = verm & ~frente
lado = nd.binary_closing(np.pad(lado, 60), nd.generate_binary_structure(2, 1), iterations=34)[60:-60, 60:-60]
pluma = distancia(nd.binary_dilation(lado, iterations=9) | poligono([(330, 300), (520, 285), (700, 380), (800, 540), (850, 700), (850, 900), (800, 1000), (740, 1000), (700, 700), (640, 480), (520, 360), (350, 370)]))
sulco = nd.gaussian_filter(np.where(verm, 1., 0), 3)

def suave(v, xs, ys):
    return sum(np.interp(v + k * .03, xs, ys) for k in (-2, -1, 0, 1, 2)) / 5
alt = lambda *Y: [(CY - v) / PX for v in Y]

def casco(x, y, z):
    Y = (1400, 1335, 1200, 1050, 900, 800, 620)
    a = suave(y, alt(*Y), [.24, .275, .335, .38, .415, .42, .42])
    bf = suave(y, alt(*Y), [.72, .715, .70, .668, .622, .590, .556])
    bt = suave(y, alt(*Y), [.50, .50, .50, .47, .43, .43, .44])
    e = suave(y, alt(*Y), [2.7, 2.7, 2.6, 2.5, 2.35, 2.25, 2.15])
    topo, meio = (CY - 338) / PX, (CY - 620) / PX
    t = np.clip((y - meio) / (topo - meio), 0, 1.2)
    k = np.clip(1 - t ** 2.3, 1e-4, 1) ** (1 / 2.3)
    a, bf, bt = a * k, bf * k, bt * k
    b = np.where(z > 0, bf, bt)
    r = (np.abs(x / a) ** e + np.abs(z / b) ** e + 1e-9) ** (1 / e)
    f = (r - 1) * np.minimum(a, b)
    f = np.where(t > 0, np.maximum(f * np.clip(k * 1.6, .3, 1), y - topo), f)
    X, Yp = na_logo(x, y, z)
    fora = f - .02 * le(metal, X, Yp)          # as chapas cinza saltam; o traço preto é sulco
    corpo = np.maximum(np.maximum(fora, -(f + .055)), le(barra, X, Yp))
    corpo = np.maximum(corpo, np.where(z > .12, -le(rosto, X, Yp), -1))
    miolo = np.maximum(f + .085, le(barra, X, Yp) + .06)   # fundo escuro: nada vaza pelos olhos
    return np.minimum(corpo, miolo), f

def crista(x, y, z):
    esp = .055 + .095 * np.clip((z + .75) / 1.0, 0, 1)
    esp = esp * np.clip(.62 + (y - .25) * .75, .35, 1)
    X, Yp = na_logo(esp, y, z)
    p = le(pluma, X, Yp)
    l = np.abs(x) - esp - .012 * le(sulco, X, Yp)
    r = .035
    return np.minimum(np.maximum(p + r, l + r), 0) + np.hypot(np.maximum(p + r, 0), np.maximum(l + r, 0)) - r

def campo(q):
    x, y, z = q
    return np.minimum(casco(x, y, z)[0], crista(x, y, z))

eixos = [np.arange(0, .56, CELULA), np.arange(-1.1, 1.08, CELULA), np.arange(-.98, .92, CELULA)]
vol = campo(np.meshgrid(*eixos, indexing='ij'))
vol = nd.gaussian_filter(vol, .6)
v, tri, _, _ = marching_cubes(vol, 0)
v = v * CELULA + [e[0] for e in eixos]
def grad(p, h=.007):
    g = np.stack([campo((p + d).T) - campo((p - d).T) for d in np.eye(3) * h], 1)
    return g / np.maximum(np.linalg.norm(g, axis=1, keepdims=True), 1e-9)
n = grad(np.where(v[:, :1] < 1e-6, v + [1e-4, 0, 0], v))
n[v[:, 0] < 1e-6, 0] = 0
c = np.cross(v[tri[:, 1]] - v[tri[:, 0]], v[tri[:, 2]] - v[tri[:, 0]])
vira = (c * n[tri].sum(1)).sum(1) < 0
tri[vira] = tri[vira][:, ::-1]

# o que a logo enxerga: normal virada para ela e nada na frente
olho = np.array([SEN, 0, COS])
visto = np.clip((n @ olho - .02) / .12, 0, 1)
livre = np.ones(len(v))
for t in np.arange(.045, 1.5, .03):
    q = v + n * .012 + olho * t
    q[:, 0] = np.abs(q[:, 0]); livre = np.minimum(livre, campo(q.T) > -.004)
visto *= livre
fc, f0 = casco(*v.T); cr = crista(*v.T)
mat = np.where(cr < fc, 255, 128 * np.clip((f0 + .05) / .03, 0, 1))
# as faces do corte, por dentro da abertura e na barra, são pretas como o traço da logo
X, Yp = na_logo(*v.T)
borda = np.minimum(np.where(v[:, 2] > .12, le(rosto, X, Yp), 1), -le(barra, X, Yp))
quina = 128 * np.clip((.013 - np.abs(f0 + .014)) / .006, 0, 1) * (v[:, 1] < -.42) * (v[:, 2] > .3)   # filete claro na beirada das bochechas
mat = np.where(mat == 255, 255, np.where(borda < .006, quina, mat * np.clip((borda - .006) / .008, 0, 1)))
print(len(v), 'vértices', len(tri), 'triângulos', 'visto', visto.mean().round(2))
assert len(v) < 65536
d = np.zeros(len(v), dtype=[('p', '<i2', 3), ('n', 'i1', 3), ('v', 'u1'), ('m', 'u1'), ('_', 'u1')])
d['p'] = np.round(v / 1.3 * 32767); d['n'] = np.round(n * 127); d['v'] = visto * 255; d['m'] = mat
with open('assets/capacete.bin', 'wb') as a:
    np.array([len(v), tri.size], '<u4').tofile(a); d.tofile(a); tri.astype('<u2').tofile(a)
