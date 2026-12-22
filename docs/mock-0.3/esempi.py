from comune import *
import json
OUT = G + 'project/'
def board(nome, titolo, w, h, corpo, sfondo='#D9D9D4'):
    open(OUT + nome + '.dc.html', 'w').write(f'''<!doctype html>
<html lang="it">
<head>
<meta charset="utf-8">
<title>nodo, {titolo}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="{FONT}">
<style>
body{{margin:0}}
</style>
</helmet>
<div style="width: {w}px; height: {h}px; overflow: hidden; display: flex; gap: 40px; align-items: flex-start; background: {sfondo}">
{corpo}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":{w},"height":{h}}}}}'>
class Component extends DCLogic {{
  renderVals() {{ return {{}}; }}
}}
</script>
</body>
</html>
''')
S = lambda attr: f'<dc-import name="Schermo" {attr} hint-size="1440px,900px"></dc-import>'
F = lambda attr: f'<dc-import name="Telefono" {attr} hint-size="390px,844px"></dc-import>'
boards = {}
def metti(nome, titolo, x, y, w, h, corpo, sfondo='#D9D9D4', inter=True):
    board(nome, titolo, w, h, corpo, sfondo)
    boards[nome + '.dc.html'] = {'x': x, 'y': y, 'w': w, 'h': h, 'title': titolo, **({'is_interactive': True} if inter else {})}
pad = lambda c: f'<div style="padding: 40px; display: flex; gap: 40px">{c}</div>'
metti('Main', 'Aspetti: Bosco, Notte, Gomitolo (scelta nelle impostazioni)', 0, 0, 1300, 1090,
      pad(''.join(f'<dc-import name="Tessera" tema="{t}" hint-size="380px,1010px"></dc-import>' for t in ['bosco', 'notte', 'gomitolo'])), inter=False)
dx, dy = 1440 + 80, 900 + 120
y1 = 1090 + 400
esempi = [
 ('Bosco-albero-in-alto', 'Bosco: albero in alto, sotto-filone e storia scelti', 'tema="bosco" lay="A"'),
 ('Notte-storia-a-destra', 'Notte: storia a tutta altezza a destra, 9 fonti', 'tema="notte" lay="B" st="0" dx="480"'),
 ('Gomitolo-albero-a-sinistra', 'Gomitolo: albero a tutta altezza a sinistra, novità', 'tema="gomitolo" lay="C" sel="none" alto="360"'),
 ('Bosco-impostazioni', 'Bosco: impostazioni aperte, scelta dell\'aspetto', 'tema="bosco" lay="A" sel="nf1a96b4644" imp="1"'),
 ('Notte-selezione', 'Notte: selezione multipla sulle righe, storia chiusa', 'tema="notte" lay="A" sel-on="1" dx="0" sel="f:Medio Oriente"'),
 ('Gomitolo-preferiti', 'Gomitolo: filtro Preferiti, l\'albero si riduce', 'tema="gomitolo" lay="A" filtro="preferiti" sel="n14c69761f8" st="0"'),
]
for i, (nome, titolo, attr) in enumerate(esempi):
    metti(nome, titolo, (i % 3) * dx, y1 + (i // 3) * dy, 1440, 900, S(attr))
y3 = y1 + 2 * dy
tel = [('Telefono-bosco', 'Telefono, Bosco: elenco e sotto-filone a foglio', 'tema="bosco"'),
       ('Telefono-notte', 'Telefono, Notte: storia con le fonti a foglio', 'tema="notte" st="0"'),
       ('Telefono-gomitolo', 'Telefono, Gomitolo: elenco con due argomenti aperti', 'tema="gomitolo" nodo="none" aperte="politica,economia"')]
for i, (nome, titolo, attr) in enumerate(tel):
    metti(nome, titolo, i * (390 + 80), y3, 390, 844, F(attr))
metti('Telefono-girato', 'Telefono girato, Bosco: il grafico', 3 * 470, y3, 844, 390,
      '<dc-import name="Schermo" tema="bosco" solo="albero" w="844" h="390" hint-size="844px,390px"></dc-import>')
cx = 3 * dx + 200
boards['Schermo.dc.html'] = {'x': cx, 'y': 0, 'w': 1440, 'h': 900, 'title': 'Componente: schermata del computer', 'is_interactive': True}
boards['Telefono.dc.html'] = {'x': cx + 1520, 'y': 0, 'w': 390, 'h': 844, 'title': 'Componente: telefono', 'is_interactive': True}
boards['Tessera.dc.html'] = {'x': cx + 1990, 'y': 0, 'w': 380, 'h': 1010, 'title': 'Componente: tessera dello stile'}
notes = {'t1': {'x': 0, 'y': y1 - 260, 'text': 'Computer: combinazioni di riquadri', 'kind': 'title1', 'maxW': 4480},
         't2': {'x': 0, 'y': y3 - 260, 'text': 'Telefono', 'kind': 'title1', 'maxW': 2200}}
canvas = {"v": 3, "createdOnFiles": {"v": 1, "at": "2026-12-11T15:30:00Z"}, "title": "nodo - mock 0.3 albero in apertura", "launch": {"view": "canvas"}, "pages": [],
          "boards": boards, "order": list(boards), "notes": notes, "designSystems": []}
json.dump(canvas, open(OUT + 'canvas.json', 'w'), ensure_ascii=False)
print(len(boards))
