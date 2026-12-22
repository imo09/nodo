"""Parti comuni dei generatori del mock 0.3: dati veri dell'11 dic 2026, i tre aspetti, segno, icone."""
import json, pathlib
G = str(pathlib.Path(__file__).resolve().parent) + '/'
DATI = open(G + 'dati.json').read()
TEMI = open(G + 'temi.json').read()
FONT = "https://fonts.googleapis.com/css2?family=Lora:wght@500;600;700&amp;family=Nunito+Sans:wght@400;600;700&amp;family=DM+Mono&amp;family=Space+Grotesk:wght@400;500;600;700&amp;family=JetBrains+Mono&amp;family=DM+Serif+Display&amp;family=DM+Sans:wght@400;500;600;700&amp;display=swap"
BT = "background: none; border: 0; font: inherit; color: inherit; cursor: pointer; text-align: left"
STAR = '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"></path>'
# segno: i colori arrivano come variabili CSS da un contenitore HTML (--la, --lb, --lc, --lw)
LOGO = lambda px: f'<svg width="{px}" height="{px}" viewBox="0 0 64 64" fill="none" aria-hidden="true" style="stroke-linecap: var(--cap)"><path d="M6.0 40.0H17.0" style="stroke: var(--la); stroke-width: calc(4px * var(--lw))"></path><path d="M38.0 47.5C41.0 49.0 43.0 50.0 46.0 50.0" style="stroke: var(--la); stroke-width: calc(3.5px * var(--lw))"></path><circle cx="29" cy="40" r="5.5" style="stroke: var(--lb); stroke-width: calc(4px * var(--lw))"></circle><path d="M37.5 31.5C40.5 28.0 42.0 23.0 45.0 22.0" style="stroke: var(--lb); stroke-width: calc(4.5px * var(--lw))"></path><circle cx="53.5" cy="50" r="3.4" style="fill: var(--la)"></circle><circle cx="54" cy="17.5" r="5.5" style="fill: var(--lc)"></circle></svg>'
ICO = ['M3 9l9-5 9 5zM5 9v9M10 9v9M14 9v9M19 9v9M3 20h18', 'M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9s1.3-6.3 3.8-9z',
  'M3 20h18M5 16l4-5 4 3 6-8M15 6h4v4', 'M12 4v16M8 20h8M5 7h14M5 7l-3 6c0 1.7 1.3 3 3 3s3-1.3 3-3zM19 7l-3 6c0 1.7 1.3 3 3 3s3-1.3 3-3z', 'M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12zM9.5 9a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0']
def icone_cat(var, px):  # 5 rami fissi, uno per categoria
    return ''.join(f'<sc-if value="{{{{{var}.i{i}}}}}" hint-placeholder-val="{{{{false}}}}"><svg width="{px}" height="{px}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="{d}"></path></svg></sc-if>' for i, d in enumerate(ICO))
def ico(d, px=18, extra=''):
    return f'<svg width="{px}" height="{px}" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true" style="stroke-width: var(--ico); stroke-linecap: var(--cap); stroke-linejoin: round{extra}"><path d="{d}"></path></svg>'
JS_COMUNE = r'''
const TEMI = __TEMI__;
const CATS = ['politica', 'mondo', 'economia', 'giustizia', 'cronaca'], NOMI = ['Politica', 'Mondo', 'Economia', 'Giustizia', 'Cronaca'];
const vars = T => `--la:${T.logo.a};--lb:${T.logo.b};--lc:${T.logo.c};--lw:${T.logo.w};--cap:${T.cap};--ico:${T.ico}px`;
const iconaCat = ci => Object.fromEntries([0, 1, 2, 3, 4].map(i => ['i' + i, i === ci]));
'''.replace('__TEMI__', TEMI)
