from comune import *
ICONE = ['M11 4a7 7 0 1 0 0.01 0M20 20l-3.5-3.5', 'M6 4v16M6 8h8M6 16h8', 'M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M12 11v5M12 7.8v.2', 'M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7',
         'M5 12h14M13 6l6 6-6 6', 'M14 4h6v6M20 4l-9 9M19 14v5H5V5h5', 'M5 12l4 4 10-10']
html = r'''<!doctype html>
<html lang="it">
<head>
<meta charset="utf-8">
<title>nodo, tessera dello stile</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="__FONT__">
<style>
body{margin:0}
</style>
</helmet>
<div style="width: 380px; height: 1010px; box-sizing: border-box; overflow: hidden; display: flex; flex-direction: column; gap: 14px; padding: 24px; font-size: 13px; {{root}}">
<div>
<p style="margin: 0; font-size: 11px; letter-spacing: .08em; text-transform: uppercase; {{monoMu}}">Aspetto</p>
<h1 style="margin: 4px 0 0; font-size: 34px; line-height: 1.1; {{titolo}}">{{I.nome}}</h1>
<p style="margin: 6px 0 0; line-height: 1.45; {{muC}}">{{I.idea}}</p>
</div>
<div style="display: flex; align-items: center; gap: 14px; padding: 16px 18px; {{logoBox}}">__LOGO__<span style="font-size: 40px; {{marchio}}">nodo</span></div>
<div>
<p style="margin: 0 0 6px; font-weight: 700">Palette</p>
<div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px">
<sc-for list="{{palette}}" as="c" hint-placeholder-count="8"><div><div style="height: 30px; {{c.st}}"></div><span style="display: block; margin-top: 3px; font-size: 10px; {{monoMu}}">{{c.hex}}</span><span style="display: block; font-size: 11px">{{c.nome}}</span></div></sc-for>
</div>
</div>
<div>
<p style="margin: 0 0 4px; font-weight: 700">Caratteri</p>
<p style="margin: 0; font-size: 26px; line-height: 1.15; {{titolo}}">Svolta in Israele</p>
<p style="margin: 4px 0 0; line-height: 1.4">{{I.caratteri}}</p>
</div>
<div>
<p style="margin: 0 0 8px; font-weight: 700">Pulsanti</p>
<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px">
<button style="__BT__; height: 40px; display: inline-flex; align-items: center; gap: 7px; padding: 0 18px; font-weight: 700; white-space: nowrap; {{btn1}}">__ICO_OK__Seguito</button>
<button style="__BT__; height: 40px; display: inline-flex; align-items: center; gap: 7px; padding: 0 16px; white-space: nowrap; {{btn2}}">__ICO_SPOSTA__Sposta in</button>
<button aria-label="Sposta in" style="__BT__; width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; padding: 0; {{btn2}}">__ICO_SPOSTA__</button>
</div>
<div style="display: flex; align-items: center; gap: 10px; margin-top: 8px">
<span style="display: flex; gap: 2px; padding: 3px; font-size: 12px; {{seg}}"><span style="display: inline-flex; align-items: center; height: 28px; padding: 0 12px; {{segOn}}">Seguiti</span><span style="display: inline-flex; align-items: center; height: 28px; padding: 0 12px; {{muC}}">Preferiti</span></span>
<svg width="22" height="22" viewBox="0 0 24 24" stroke-width="1.8" stroke-linejoin="round" role="img" aria-label="Preferito" style="{{stellaP}}">__STAR__</svg>
<svg width="22" height="22" viewBox="0 0 24 24" stroke-width="1.8" stroke-linejoin="round" role="img" aria-label="Non preferito" style="fill: none; {{stellaV}}">__STAR__</svg>
</div>
<p style="margin: 6px 0 0; font-size: 11.5px; line-height: 1.4; {{muC}}">Con spazio, icona e parola in un tasto che le contiene; sul telefono, solo l'icona.</p>
</div>
<div>
<p style="margin: 0 0 8px; font-weight: 700">Icone</p>
<div style="display: flex; gap: 18px; {{icoC}}">__ICONE__</div>
</div>
<div>
<p style="margin: 0 0 8px; font-weight: 700">Rami e storie</p>
<div style="position: relative; height: 92px; overflow: hidden; {{pannello}}">
<sc-for list="{{linee}}" as="l" hint-placeholder-count="5"><div style="position: absolute; box-sizing: border-box; {{l}}"></div></sc-for>
<sc-for list="{{punti}}" as="p" hint-placeholder-count="4"><span style="position: absolute; {{p}}"></span></sc-for>
</div>
</div>
<div>
<p style="margin: 0 0 4px; font-weight: 700">Segno</p>
<sc-for list="{{I.note}}" as="n" hint-placeholder-count="3"><p style="margin: 0 0 3px; line-height: 1.4; {{muC}}">{{n}}</p></sc-for>
</div>
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"tema":{"editor":"enum","options":["bosco","notte","gomitolo"],"default":"bosco"},"$preview":{"width":380,"height":1010}}'>
__JS__
class Component extends DCLogic {
  renderVals() {
    const T = TEMI[this.props.tema] || TEMI.bosco, I = T.info;
    const rad = T.forma === 'quadro' ? '2px' : T.forma === 'foglia' ? '50% 0' : T.forma === 'rombo' ? '1px' : '50%', rot = T.forma === 'rombo' || T.forma === 'foglia' ? ' rotate(45deg)' : '';
    const punto = (x, y, r, c, sc) => `left:${x}px;top:${y}px;width:${r}px;height:${r}px;background:${c};border:${T.forma === 'anello' ? 3 : 1.5}px solid ${T.bg};border-radius:${rad};transform:translate(-50%,-50%)${rot};box-shadow:${sc ? `0 0 0 3px ${T.bg},0 0 0 5px ${T.tx}` : 'none'}`;
    const w = T.lw, cv = T.curva ? 12 : 0;
    return {
      I,
      linee: [`left:14px;width:316px;top:${18 - w / 2}px;height:${w + 1}px;background:${T.cat[1]}`, `left:14px;top:18px;width:${w + 1}px;height:16px;background:${T.cat[1]}`,
        `left:14px;top:34px;width:12px;height:${12 + w / 2}px;border-left:${w}px solid ${T.filone};border-bottom:${w}px solid ${T.filone};border-bottom-left-radius:${cv}px`,
        `left:26px;width:304px;top:${46 - w / 2}px;height:${w}px;background:${T.filone}`,
        `left:96px;top:46px;width:14px;height:${26 + w}px;border-left:${w + 1.5}px solid ${T.acc};border-bottom:${w + 1.5}px solid ${T.acc};border-bottom-left-radius:${T.curva ? 14 : 0}px`,
        `left:110px;width:170px;top:${72 - (w + 1.5) / 2}px;height:${w + 1.5}px;background:${T.acc}`],
      punti: [punto(130, 72, 13, T.acc, false), punto(200, 72, 18, T.acc, true), punto(270, 72, 11, T.acc, false), punto(64, 46, 10, T.punto, false)],
      palette: I.palette.map(([hex, nome]) => ({ hex, nome, st: `background:${hex};border:1px solid ${T.bordo};border-radius:${Math.min(T.rs, 8)}px` })),
      root: `background:${T.pan};color:${T.tx};font-family:${T.fui};border:${T.bordoPan};border-radius:${T.r}px;box-shadow:${T.ombra};${vars(T)}`,
      logoBox: `background:${T.testata};color:${T.testataTx};border-radius:${T.rs}px`,
      marchio: `font-family:${T.fmarchio};font-weight:${T.pmarchio}`, titolo: `font-family:${T.ftit};font-weight:${T.ptit}`,
      btn1: `background:${T.btn1};color:${T.btn1Tx};border-radius:${T.rb}px`, btn2: `border:1px solid ${T.bordo};border-radius:${T.rb}px;background:${T.pan2};color:${T.tx}`,
      seg: `background:${T.seg};border-radius:${T.rb}px`, segOn: `background:${T.pan2};font-weight:700;border-radius:${Math.max(T.rb - 2, 0)}px`,
      stellaP: `fill:${T.oro};stroke:${T.stellaBordo || T.oro}`, stellaV: `stroke:${T.mu}`, icoC: `color:${T.tx}`,
      pannello: `background:${T.bg};border-radius:${T.rs}px`, monoMu: `font-family:${T.fmono};color:${T.mu}`, muC: `color:${T.mu}`
    };
  }
}
</script>
</body>
</html>
'''
rep = {'__FONT__': FONT, '__LOGO__': LOGO(76), '__BT__': BT, '__STAR__': STAR, '__JS__': JS_COMUNE, '__ICONE__': ''.join(ico(d, 22) for d in ICONE),
       '__ICO_OK__': ico('M5 12l4 4 10-10', 16), '__ICO_SPOSTA__': ico('M5 12h14M13 6l6 6-6 6', 16)}
for k, v in rep.items():
    html = html.replace(k, v)
assert '__' not in html
open(G + 'project/Tessera.dc.html', 'w').write(html)
print(len(html))
