from comune import *
TAB = [('Albero', 'M6 4v16M6 8h8M6 16h8M15 8a2 2 0 1 0 4 0a2 2 0 1 0-4 0M15 16a2 2 0 1 0 4 0a2 2 0 1 0-4 0', 'tabA'),
       ('Preferiti', 'M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z', 'tabP'),
       ('Cerca', 'M11 4a7 7 0 1 0 0.01 0M20 20l-3.5-3.5', 'tabC')]
tabs = ''.join(f'<button aria-current="{{{{{k}.on}}}}" style="__BT__; flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px; font-size: 11px; padding: 0; {{{{{k}.st}}}}">{ico(d, 22)}{t}</button>' for t, d, k in TAB)
html = r'''<!doctype html>
<html lang="it">
<head>
<meta charset="utf-8">
<title>nodo, telefono</title>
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
<div style="position: relative; width: 390px; height: 844px; overflow: hidden; display: flex; flex-direction: column; font-size: 15px; {{root}}">
<header style="height: 54px; flex: none; display: flex; align-items: center; gap: 8px; padding: 0 6px 0 16px; {{testata}}">
__LOGO__
<span style="font-size: 19px; {{marchio}}">nodo</span>
<span style="flex: 1"></span>
<span style="font-size: 11px; {{testataMu}}">15:35</span>
<button aria-label="Informazioni: ora dell'ultimo giro su GitHub" style="__BT__; width: 34px; height: 44px; display: flex; align-items: center; justify-content: center; padding: 0; {{testataMu}}">__ICO_INFO__</button>
<button aria-label="Impostazioni" style="__BT__; width: 44px; height: 44px; display: flex; align-items: center; justify-content: center; padding: 0">__ICO_IMP__</button>
</header>
<div style="display: flex; align-items: center; gap: 8px; padding: 12px 16px 6px">
<div role="group" aria-label="Filtro" style="display: flex; gap: 2px; padding: 3px; font-size: 13px; {{seg}}">
<sc-for list="{{filtri}}" as="v" hint-placeholder-count="3"><button onClick="{{v.pick}}" aria-pressed="{{v.on}}" style="__BT__; height: 32px; padding: 0 13px; white-space: nowrap; {{v.st}}">{{v.t}}</button></sc-for>
</div>
<span style="flex: 1"></span>
<button aria-label="Grafico: ruota il telefono" title="Grafico" style="__BT__; width: 44px; height: 40px; display: flex; align-items: center; justify-content: center; padding: 0; {{btn2}}">__ICO_RUOTA__</button>
</div>
<div style="flex: 1; min-height: 0; overflow-y: auto; padding: 6px 16px 200px; display: flex; flex-direction: column; gap: 8px">
<button onClick="{{apriNovita}}" style="__BT__; display: flex; align-items: center; gap: 10px; width: 100%; min-height: 54px; padding: 0 16px; font-weight: 700; {{btn1}}"><span style="flex: 1">Novità</span><span style="font-size: 12px; font-weight: 400; {{mono}}">32</span>__ICO_DX__</button>
<sc-for list="{{cats}}" as="c" hint-placeholder-count="5">
<div style="{{c.box}}">
<button onClick="{{c.pick}}" aria-expanded="{{c.aperta}}" style="__BT__; display: flex; align-items: center; gap: 12px; width: 100%; min-height: 54px; padding: 0 14px; font-weight: 700">
<span style="width: 30px; height: 30px; flex: none; display: flex; align-items: center; justify-content: center; {{c.quad}}">__ICONE_C__</span>
<span style="flex: 1">{{c.nome}}</span><span style="font-size: 12px; font-weight: 400; {{monoMu}}">{{c.info}}</span>
<span style="display: flex; {{c.giro}}">__ICO_DX__</span>
</button>
<sc-if value="{{c.aperta}}" hint-placeholder-val="{{false}}">
<div style="padding: 0 6px 8px">
<sc-for list="{{c.voci}}" as="v" hint-placeholder-count="3">
<sc-if value="{{v.fil}}" hint-placeholder-val="{{false}}"><p style="margin: 10px 10px 2px; font-size: 11px; letter-spacing: .06em; text-transform: uppercase; font-weight: 700; {{muC}}">{{v.nome}}</p></sc-if>
<sc-if value="{{v.sotto}}" hint-placeholder-val="{{true}}">
<div style="display: flex; align-items: center; gap: 4px; {{v.bg}}">
<button onClick="{{v.pick}}" style="__BT__; flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; padding: 9px 10px"><span style="font-size: 15px">{{v.nome}}</span><span style="font-size: 11px; {{monoMu}}">{{v.info}}</span></button>
<button onClick="{{v.onStar}}" aria-pressed="{{v.star}}" aria-label="{{v.starLabel}}" style="__BT__; width: 44px; height: 44px; flex: none; display: flex; align-items: center; justify-content: center; padding: 0"><svg width="18" height="18" viewBox="0 0 24 24" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true" style="display: block; {{v.starSt}}">__STAR__</svg></button>
</div>
</sc-if>
</sc-for>
</div>
</sc-if>
</div>
</sc-for>
</div>

<sc-if value="{{conFoglio}}" hint-placeholder-val="{{true}}">
<section aria-label="Dettaglio" style="position: absolute; left: 0; right: 0; bottom: 64px; display: flex; flex-direction: column; overflow: hidden; {{foglio}}">
<button onPointerDown="{{giu}}" onPointerUp="{{su}}" aria-label="Trascina per alzare, abbassare o chiudere il dettaglio" style="__BT__; flex: none; height: 26px; display: flex; align-items: center; justify-content: center; touch-action: none; padding: 0"><span style="width: 48px; height: 5px; border-radius: 3px; {{grip}}"></span></button>
<div style="display: flex; align-items: center; gap: 2px; padding: 0 8px 0 10px">
<sc-if value="{{inStoria}}" hint-placeholder-val="{{false}}"><button onClick="{{indietro}}" aria-label="Torna al sotto-filone" style="__BT__; width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; padding: 0">__ICO_SX__</button></sc-if>
<span style="flex: 1; min-width: 0; padding-left: 6px; font-size: 12px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; {{muC}}">{{f.via}}</span>
<sc-if value="{{f.azioni}}" hint-placeholder-val="{{true}}">
<button onClick="{{f.onStar}}" aria-pressed="{{f.star}}" aria-label="{{f.starLabel}}" style="__BT__; width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; padding: 0"><svg width="19" height="19" viewBox="0 0 24 24" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true" style="display: block; {{f.starSt}}">__STAR__</svg></button>
<button aria-label="Seguito: tocca per non seguire" style="__BT__; width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; padding: 0; {{accC}}">__ICO_SEGUI__</button>
<button aria-label="Sposta in" style="__BT__; width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; padding: 0">__ICO_SPOSTA__</button>
</sc-if>
<button onClick="{{chiudi}}" aria-label="Chiudi" style="__BT__; width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; padding: 0">__ICO_X__</button>
</div>
<h2 style="margin: 0; padding: 0 16px; font-size: 23px; line-height: 1.2; {{titolo}}">{{f.nome}}</h2>
<p style="margin: 5px 0 0; padding: 0 16px; font-size: 12px; font-weight: 700; {{accC}}">{{f.meta}}</p>
<div style="flex: 1; min-height: 0; overflow-y: auto; padding: 12px 16px 16px; display: flex; flex-direction: column; gap: 8px">
<sc-for list="{{f.voci}}" as="v" hint-placeholder-count="3">
<button onClick="{{v.pick}}" style="__BT__; display: block; width: 100%; padding: 11px 13px; {{scheda}}">
<span style="display: flex; gap: 6px; align-items: center; font-size: 11px"><strong>{{v.a}}</strong><span style="{{muC}}">{{v.b}}</span><span style="flex: 1"></span><span style="{{monoMu}}">{{v.c}}</span></span>
<span style="display: block; margin-top: 4px; font-size: 15px; line-height: 1.3; {{testo}}">{{v.t}}</span>
</button>
</sc-for>
</div>
</section>
</sc-if>

<nav aria-label="Sezioni" style="position: absolute; left: 0; right: 0; bottom: 0; height: 64px; display: flex; {{barra}}">__TABS__</nav>
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"tema":{"editor":"enum","options":["bosco","notte","gomitolo"],"default":"bosco"},"$preview":{"width":390,"height":844}}'>
const D = __DATI__;
__JS__
class Component extends DCLogic {
  renderVals() {
    const P = this.props, s = this.state || {}, set = o => this.setState(o);
    const da = (k, def) => s[k] !== undefined ? s[k] : P[k] !== undefined ? P[k] : def;
    const T = TEMI[da('tema', 'bosco')] || TEMI.bosco;
    const aperte = s.aperte ?? Object.fromEntries(String(P.aperte ?? 'mondo').split(',').map(c => [c, true]));
    const foglio = da('foglio', 'alto'), nodo0 = da('nodo', 'nab86cba023'), nodo = nodo0 === 'none' ? null : nodo0, st0 = da('st', 'none'), st = st0 === 'none' ? null : Number(st0), filtro = da('filtro', 'seguiti');
    const stelle = s.stelle ?? { nab86cba023: true, n14c69761f8: true };
    const stella = (k, nome) => ({ star: !!stelle[k], starSt: stelle[k] ? `fill:${T.oro};stroke:${T.stellaBordo || T.oro}` : `fill:none;stroke:${T.mu}`, starLabel: (stelle[k] ? 'Togli dai preferiti: ' : 'Aggiungi ai preferiti: ') + nome, onStar: () => set({ stelle: { ...stelle, [k]: !stelle[k] } }) });
    const conta = n => `${n} ${n === 1 ? 'fonte' : 'fonti'}`;
    const cats = CATS.map((c, ci) => {
      const ss = D.filter(x => x.cat === c && (filtro !== 'preferiti' || stelle[x.id])), fil = [...new Set(ss.map(x => x.fil))], aperta = !!aperte[c];
      if (!ss.length) return null;
      const voci = fil.flatMap(f => [{ fil: true, sotto: false, nome: f }, ...ss.filter(x => x.fil === f).map(x => ({ fil: false, sotto: true, nome: x.nome,
        info: `${x.ns} storie, ultima ${x.s[x.s.length - 1].q}`, bg: `border-radius:${T.rs}px;background:${nodo === x.id ? T.accF : 'transparent'}`,
        pick: () => set({ nodo: x.id, st: 'none', foglio: 'alto' }), ...stella(x.id, x.nome) }))]);
      return { nome: NOMI[ci], ...iconaCat(ci), aperta, voci, info: `${fil.length} ${fil.length === 1 ? 'filone' : 'filoni'}`,
        quad: `background:${T.catF[ci]};color:${T.cat[ci]};border-radius:${Math.min(T.rb, 9)}px`, giro: aperta ? 'transform:rotate(90deg)' : '',
        box: `background:${T.pan};border:${T.bordoPan};border-radius:${T.r}px;box-shadow:${T.ombra}`, pick: () => set({ aperte: { ...aperte, [c]: !aperta } }) };
    }).filter(Boolean);
    let f = null;
    if (nodo === 'novita') {
      f = { azioni: false, via: 'Tutti i rami seguiti', nome: 'Novità', meta: 'Dalla più recente', voci: D.flatMap(x => x.s.map((y, i) => ({ x: y.x, a: x.nome, b: conta(y.nf), c: y.q, t: y.t, pick: () => set({ nodo: x.id, st: i, foglio: 'alto' }) }))).sort((a, b) => b.x - a.x).slice(0, 6) };
    } else if (nodo) {
      const x = D.find(z => z.id === nodo);
      if (st === null) f = { azioni: true, ...stella(x.id, x.nome), via: `${NOMI[CATS.indexOf(x.cat)]} › ${x.fil}`, nome: x.nome, meta: `${x.ns} storie`, voci: x.s.map((y, i) => ({ a: conta(y.nf), b: '', c: y.q, t: y.t, pick: () => set({ st: i }) })).reverse() };
      else { const y = x.s[st]; f = { azioni: true, ...stella(x.id + ':' + st, y.t), via: `${x.nome}, storia del ${y.q}`, nome: y.t, meta: conta(y.nf), voci: y.n.map(n => ({ a: n[0], b: `${n[1]}${n[1] === 'IT' ? '' : ', tradotto'}`, c: n[2], t: n[3] || y.t, pick: () => {} })) }; }
    }
    const h = foglio === 'alto' ? 500 : 150, tab = on => ({ on, st: on ? `color:${T.accT};font-weight:700` : `color:${T.mu}` });
    const segOn = on => `border-radius:${Math.max(T.rb - 2, 0)}px;${on ? `background:${T.pan2};font-weight:600;color:${T.tx}` : `color:${T.mu}`}`;
    return {
      cats, f, conFoglio: !!f, inStoria: !!f && nodo !== 'novita' && st !== null,
      filtri: [['seguiti', 'Seguiti'], ['tutti', 'Tutti'], ['preferiti', 'Preferiti']].map(([k, t]) => ({ t, on: filtro === k, st: segOn(filtro === k), pick: () => set({ filtro: k }) })),
      apriNovita: () => set({ nodo: 'novita', st: 'none', foglio: 'alto' }), chiudi: () => set({ nodo: 'none' }), indietro: () => set({ st: 'none' }),
      giu: e => { this.y0 = e.clientY; }, su: e => { const d = e.clientY - (this.y0 ?? e.clientY); set(d > 60 ? (foglio === 'alto' ? { foglio: 'basso' } : { nodo: 'none' }) : d < -60 ? { foglio: 'alto' } : { foglio: foglio === 'alto' ? 'basso' : 'alto' }); },
      root: `background:${T.bg};color:${T.tx};font-family:${T.fui};${vars(T)}`, testata: `background:${T.testata};color:${T.testataTx};border-bottom:${T.bordoTestata}`,
      testataMu: `font-family:${T.fmono};color:${T.testataTx};opacity:.8`, marchio: `font-family:${T.fmarchio};font-weight:${T.pmarchio}`, seg: `background:${T.seg};border-radius:${T.rb}px`,
      foglio: `height:${h}px;background:${T.pan};border-top:${T.bordoPan};border-radius:${T.r + 4}px ${T.r + 4}px 0 0;box-shadow:0 -10px 30px rgba(0,0,0,.2)`,
      scheda: `background:${T.pan2};border:1px solid ${T.bordo};border-radius:${T.rs}px;color:${T.tx}`, grip: `background:${T.mu};opacity:.55`,
      btn1: `background:${T.btn1};color:${T.btn1Tx};border-radius:${T.r}px`, btn2: `border:1px solid ${T.bordo};border-radius:${T.rb}px;background:${T.pan2};color:${T.tx}`,
      barra: `background:${T.testata};border-top:${T.bordoTestata === '0' ? '1px solid ' + T.bordo : T.bordoTestata}`,
      tabA: tab(true), tabP: tab(false), tabC: tab(false),
      mono: `font-family:${T.fmono}`, monoMu: `font-family:${T.fmono};color:${T.mu}`, muC: `color:${T.mu}`, accC: `color:${T.accT}`,
      titolo: `font-family:${T.ftit};font-weight:${T.ptit}`, testo: `font-family:${T.ftit}`
    };
  }
}
</script>
</body>
</html>
'''
rep = {'__TABS__': tabs, '__FONT__': FONT, '__LOGO__': LOGO(28), '__BT__': BT, '__STAR__': STAR, '__DATI__': DATI, '__JS__': JS_COMUNE, '__ICONE_C__': icone_cat('c', 17),
       '__ICO_INFO__': ico('M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M12 11v5M12 7.8v.2'), '__ICO_IMP__': ico('M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1M13 6a2 2 0 1 0 4 0a2 2 0 1 0-4 0M7 12a2 2 0 1 0 4 0a2 2 0 1 0-4 0M15 18a2 2 0 1 0 4 0a2 2 0 1 0-4 0', 20),
       '__ICO_RUOTA__': ico('M5 8h14v9H5zM9 4.5a8 8 0 0 1 8 1.2M17 3v3h-3', 20), '__ICO_DX__': ico('M9 6l6 6-6 6', 16), '__ICO_SX__': ico('M15 6l-6 6 6 6', 18),
       '__ICO_SEGUI__': ico('M5 12l4 4 10-10', 19), '__ICO_SPOSTA__': ico('M5 12h14M13 6l6 6-6 6', 19), '__ICO_X__': ico('M6 6l12 12M18 6L6 18', 19)}
for k, v in rep.items():
    html = html.replace(k, v)
assert '__' not in html, [l for l in html.split('\n') if '__' in l][:3]
open(G + 'project/Telefono.dc.html', 'w').write(html)
print(len(html))
