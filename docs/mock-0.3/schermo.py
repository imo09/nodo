from comune import *
X = '{{'
html = r'''<!doctype html>
<html lang="it">
<head>
<meta charset="utf-8">
<title>nodo, schermata del computer</title>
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
<div style="position: relative; overflow: hidden; display: flex; flex-direction: column; font-size: 14px; {{root}}">

<sc-if value="{{conTestata}}" hint-placeholder-val="{{true}}">
<header style="height: 60px; flex: none; display: flex; align-items: center; gap: 12px; padding: 0 18px; {{testata}}">
__LOGO30__
<span style="font-size: 21px; {{marchio}}">nodo</span>
<span style="flex: 1"></span>
<label style="display: flex; align-items: center; gap: 8px; width: 300px; height: 40px; padding: 0 14px; {{campo}}">__ICO_CERCA__<input type="search" placeholder="Cerca filoni, storie, luoghi" aria-label="Cerca filoni, storie, luoghi" style="border: 0; outline: 0; background: none; font: inherit; color: inherit; flex: 1; min-width: 0"></label>
<div role="group" aria-label="Disposizione dei riquadri" style="display: flex; gap: 2px; padding: 3px; {{seg}}">
<button onClick="{{dispA.pick}}" aria-pressed="{{dispA.on}}" aria-label="Albero in alto" title="Albero in alto" style="__BT__; width: 38px; height: 32px; display: flex; align-items: center; justify-content: center; {{dispA.st}}"><svg width="18" height="14" viewBox="0 0 18 14" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><rect x="0.7" y="0.7" width="16.6" height="12.6" rx="1.5"></rect><path d="M1 5h16M11 5v8"></path></svg></button>
<button onClick="{{dispB.pick}}" aria-pressed="{{dispB.on}}" aria-label="Storia a tutta altezza a destra" title="Storia a tutta altezza a destra" style="__BT__; width: 38px; height: 32px; display: flex; align-items: center; justify-content: center; {{dispB.st}}"><svg width="18" height="14" viewBox="0 0 18 14" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><rect x="0.7" y="0.7" width="16.6" height="12.6" rx="1.5"></rect><path d="M1 5h10M11 1v12"></path></svg></button>
<button onClick="{{dispC.pick}}" aria-pressed="{{dispC.on}}" aria-label="Albero a tutta altezza a sinistra" title="Albero a tutta altezza a sinistra" style="__BT__; width: 38px; height: 32px; display: flex; align-items: center; justify-content: center; {{dispC.st}}"><svg width="18" height="14" viewBox="0 0 18 14" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><rect x="0.7" y="0.7" width="16.6" height="12.6" rx="1.5"></rect><path d="M8 1v12M8 8h9"></path></svg></button>
</div>
<span style="font-size: 12px; white-space: nowrap; {{testataMu}}">ultimo giro 15:35</span>
<button aria-label="Informazioni: ora dell'ultimo giro su GitHub" style="__BT__; width: 32px; height: 40px; display: flex; align-items: center; justify-content: center; {{testataMu}}">__ICO_INFO__</button>
<button onClick="{{apriImp}}" aria-expanded="{{impOn}}" aria-label="Impostazioni" style="__BT__; width: 42px; height: 42px; display: flex; align-items: center; justify-content: center; {{btn2}}">__ICO_IMP__</button>
</header>
</sc-if>

<div style="flex: 1; min-height: 0; display: grid; gap: 14px; padding: 14px; {{griglia}}">

<section aria-label="Albero" style="position: relative; min-width: 0; min-height: 0; display: flex; flex-direction: column; overflow: hidden; {{pannello}}; {{posAlb}}">
<sc-if value="{{alberoChiuso}}" hint-placeholder-val="{{false}}">
<button onClick="{{riapriAlbero}}" style="__BT__; flex: 1; display: flex; align-items: center; justify-content: center; gap: 8px; font-weight: 600; padding: 0 16px">__ICO_RAMO__ Albero chiuso: tocca per riaprire</button>
</sc-if>
<sc-if value="{{alberoAperto}}" hint-placeholder-val="{{true}}">
<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 10px; padding: 10px 14px; {{rigaSotto}}">
<h2 style="margin: 0; font-size: 16px; {{titoletto}}">Albero</h2>
<div role="group" aria-label="Filtro" style="display: flex; gap: 2px; padding: 3px; font-size: 13px; {{seg}}">
<sc-for list="{{filtri}}" as="f" hint-placeholder-count="3"><button onClick="{{f.pick}}" aria-pressed="{{f.on}}" style="__BT__; display: inline-flex; align-items: center; height: 30px; padding: 0 14px; white-space: nowrap; {{f.st}}">{{f.t}}</button></sc-for>
</div>
<span style="flex: 1"></span>
<sc-if value="{{conScala}}" hint-placeholder-val="{{true}}"><div role="group" aria-label="Scala del tempo" style="display: flex; gap: 2px; padding: 3px; font-size: 13px; {{seg}}"><button style="__BT__; height: 30px; padding: 0 12px; white-space: nowrap; {{segNo}}">Giorni</button><button aria-pressed="true" style="__BT__; height: 30px; padding: 0 12px; white-space: nowrap; {{segSi}}">Settimane</button><button style="__BT__; height: 30px; padding: 0 12px; white-space: nowrap; {{segNo}}">Mesi</button></div></sc-if>
<button onClick="{{vaiNovita}}" style="__BT__; height: 34px; padding: 0 10px; font-size: 13px; font-weight: 600; white-space: nowrap; {{oroC}}">Novità</button>
<button onClick="{{selModo}}" aria-pressed="{{selOn}}" style="__BT__; height: 34px; padding: 0 10px; font-size: 13px; white-space: nowrap; {{oroC}}">{{selT}}</button>
<button onClick="{{riduci}}" style="__BT__; height: 34px; padding: 0 10px; font-size: 13px; white-space: nowrap; {{oroC}}">{{riduciT}}</button>
</div>
<sc-if value="{{selOn}}" hint-placeholder-val="{{false}}">
<div role="toolbar" aria-label="Azioni sulla selezione" style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 8px 14px; font-size: 13px; {{barraSel}}"><strong style="white-space: nowrap">2 selezionati</strong><span style="flex: 1"></span><button style="__BT__; height: 32px; padding: 0 12px; white-space: nowrap; {{btn2}}">Segna come letti</button><button style="__BT__; height: 32px; padding: 0 12px; white-space: nowrap; {{btn2}}">Sposta in</button><button style="__BT__; height: 32px; padding: 0 12px; white-space: nowrap; {{btn2}}">Unisci</button></div>
</sc-if>
<div style="flex: 1; min-height: 0; overflow-y: auto">
<div style="position: relative">
<div aria-hidden="true" style="position: absolute; top: 0; bottom: 0; pointer-events: none; {{area}}">
<sc-for list="{{tacche}}" as="k" hint-placeholder-count="5"><div style="position: absolute; top: 0; bottom: 0; width: 1px; {{k.st}}"></div></sc-for>
<div style="position: absolute; top: 0; bottom: 0; left: 99.6%; {{oggiSt}}"></div>
<sc-for list="{{linee}}" as="l" hint-placeholder-count="12"><div style="position: absolute; box-sizing: border-box; {{l}}"></div></sc-for>
</div>
<sc-for list="{{righe}}" as="r" hint-placeholder-count="14">
<div style="position: relative; display: grid; column-gap: 16px; height: 32px; padding-right: 16px; {{r.griglia}}">
<div style="display: flex; align-items: center; gap: 4px; min-width: 0; {{r.pad}}">
<sc-if value="{{r.casella}}" hint-placeholder-val="{{false}}"><input type="checkbox" defaultChecked="{{r.spunta}}" aria-label="Seleziona {{r.nome}}" style="margin: 0 4px 0 0; flex: none; {{accento}}"></sc-if>
<button onClick="{{r.onSel}}" aria-expanded="{{r.aperta}}" style="__BT__; display: flex; align-items: center; gap: 7px; flex: 1; min-width: 0; height: 32px; padding: 0; {{r.peso}}">
<sc-if value="{{r.isCat}}" hint-placeholder-val="{{false}}"><span style="width: 22px; height: 22px; flex: none; display: flex; align-items: center; justify-content: center; {{r.quad}}">__ICONE_R__</span></sc-if>
<span style="min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">{{r.nome}}</span><span style="font-size: 11px; {{monoMu}}">{{r.count}}</span></button>
<sc-if value="{{r.isNodo}}" hint-placeholder-val="{{true}}">
<button onClick="{{r.onStar}}" aria-pressed="{{r.star}}" aria-label="{{r.starLabel}}" style="__BT__; width: 28px; height: 32px; flex: none; display: flex; align-items: center; justify-content: center; padding: 0"><svg width="15" height="15" viewBox="0 0 24 24" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true" style="display: block; {{r.starSt}}">__STAR__</svg></button>
<button aria-label="Altre azioni: {{r.nome}}" title="Sposta in, Unisci, Segna come letto" style="__BT__; width: 24px; height: 32px; flex: none; display: flex; align-items: center; justify-content: center; padding: 0; {{muC}}"><svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.8"></circle><circle cx="12" cy="12" r="1.8"></circle><circle cx="19" cy="12" r="1.8"></circle></svg></button>
</sc-if>
</div>
<div style="position: relative">
<sc-for list="{{r.dots}}" as="p" hint-placeholder-count="4"><button onClick="{{p.pick}}" aria-label="{{p.label}}" title="{{p.label}}" style="position: absolute; top: 50%; padding: 0; cursor: pointer; {{p.st}}"></button></sc-for>
</div>
</div>
</sc-for>
</div>
</div>
<div style="display: grid; column-gap: 16px; padding: 5px 16px 9px 0; font-size: 11px; {{assi}}">
<span style="padding-left: 14px">2026</span>
<div style="position: relative; height: 15px"><sc-for list="{{tacche}}" as="k" hint-placeholder-count="5"><span style="position: absolute; transform: translateX(-50%); white-space: nowrap; {{k.st2}}">{{k.t}}</span></sc-for><span style="position: absolute; right: 0; {{oroC}}">oggi</span></div>
</div>
</sc-if>
<sc-if value="{{conManiglie}}" hint-placeholder-val="{{true}}">
<button onPointerDown="{{M.alb.down}}" onPointerMove="{{M.alb.move}}" onPointerUp="{{M.alb.up}}" aria-label="Ridimensiona l'albero; trascina fino in fondo per chiuderlo" title="Trascina per ridimensionare" style="__BT__; position: absolute; display: flex; align-items: center; justify-content: center; touch-action: none; padding: 0; {{M.alb.st}}"><span style="border-radius: 2px; {{M.alb.grip}}"></span></button>
</sc-if>
</section>

<sc-if value="{{conDettaglio}}" hint-placeholder-val="{{true}}">
<main aria-label="Dettaglio" style="min-width: 0; min-height: 0; overflow-y: auto; padding: 20px 24px; {{pannello}}; {{posDet}}">
<div style="display: flex; align-items: center; gap: 8px; font-size: 13px; {{muC}}">
<button onClick="{{prec}}" aria-label="Nodo precedente" style="__BT__; width: 34px; height: 34px; display: flex; align-items: center; justify-content: center; padding: 0; {{btn2}}">__ICO_SX__</button>
<button onClick="{{succ}}" aria-label="Nodo successivo" style="__BT__; width: 34px; height: 34px; display: flex; align-items: center; justify-content: center; padding: 0; {{btn2}}">__ICO_DX__</button>
<span style="margin-left: 6px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">{{det.via}}</span><span style="flex: 1"></span>
<sc-if value="{{conSel}}" hint-placeholder-val="{{true}}"><button onClick="{{vaiNovita}}" style="__BT__; height: 34px; padding: 0 10px; font-weight: 600; white-space: nowrap; {{oroC}}">Torna alle novità</button></sc-if>
</div>
<div style="display: flex; align-items: flex-start; gap: 10px; margin-top: 12px">
<h1 style="margin: 0; flex: 1; min-width: 0; font-size: 32px; line-height: 1.15; {{titolo}}">{{det.nome}}</h1>
<sc-if value="{{conSel}}" hint-placeholder-val="{{true}}">
<button onClick="{{det.onStar}}" aria-pressed="{{det.star}}" aria-label="{{det.starLabel}}" style="__BT__; width: 44px; height: 44px; flex: none; display: flex; align-items: center; justify-content: center; padding: 0; {{btn2}}"><svg width="19" height="19" viewBox="0 0 24 24" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true" style="display: block; {{det.starSt}}">__STAR__</svg></button>
<button style="__BT__; height: 44px; flex: none; display: inline-flex; align-items: center; gap: 8px; padding: 0 20px; font-weight: 600; white-space: nowrap; {{btn1}}">__ICO_OK__Seguito</button>
</sc-if>
</div>
<p style="margin: 8px 0 0; font-size: 13px; {{muC}}">{{det.meta}}</p>
<div style="margin-top: 16px; display: flex; flex-direction: column; gap: 2px">
<sc-for list="{{det.voci}}" as="v" hint-placeholder-count="4">
<div style="display: flex; align-items: center; gap: 8px; padding: 2px 10px; {{v.bg}}">
<button onClick="{{v.pick}}" style="__BT__; flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; padding: 8px 0">
<span style="font-size: 11px; {{monoMu}}">{{v.q}}</span>
<span style="font-size: 18px; line-height: 1.3; {{testo}}">{{v.t}}</span>
<span style="font-size: 12px; {{muC}}">{{v.sotto}}</span>
</button>
<button onClick="{{v.onStar}}" aria-pressed="{{v.star}}" aria-label="{{v.starLabel}}" style="__BT__; width: 40px; height: 40px; flex: none; display: flex; align-items: center; justify-content: center; padding: 0"><svg width="17" height="17" viewBox="0 0 24 24" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true" style="display: block; {{v.starSt}}">__STAR__</svg></button>
</div>
</sc-for>
</div>
</main>

<aside aria-label="Storia e notizie" style="position: relative; min-width: 0; min-height: 0; overflow-y: auto; padding: 20px 24px; {{pannello}}; {{posSto}}">
<sc-if value="{{storiaChiusa}}" hint-placeholder-val="{{false}}">
<button onClick="{{riapriStoria}}" style="__BT__; position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-weight: 600; padding: 0; {{wm}}">Storia</button>
</sc-if>
<sc-if value="{{conStoria}}" hint-placeholder-val="{{true}}">
<p style="margin: 0; font-size: 12px; {{monoMu}}">Storia del {{sto.q}}</p>
<h2 style="margin: 8px 0 0; font-size: 25px; line-height: 1.2; {{titolo}}">{{sto.t}}</h2>
<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 12px">
<span style="font-size: 13px; font-weight: 600; white-space: nowrap; {{accC}}">{{sto.fonti}}</span><span style="flex: 1"></span>
<button style="__BT__; height: 36px; display: inline-flex; align-items: center; gap: 6px; padding: 0 14px; font-size: 13px; white-space: nowrap; {{btn2}}">__ICO_SPOSTA__Sposta in</button>
<button style="__BT__; height: 36px; display: inline-flex; align-items: center; gap: 6px; padding: 0 14px; font-size: 13px; white-space: nowrap; {{btn2}}">__ICO_TOGLI__Togli da qui</button>
</div>
<div style="margin-top: 14px; display: flex; flex-direction: column; gap: 10px">
<sc-for list="{{sto.notizie}}" as="n" hint-placeholder-count="3">
<a href="#" style="display: block; padding: 12px 14px; text-decoration: none; {{scheda}}">
<span style="display: flex; align-items: center; gap: 8px; font-size: 12px"><strong>{{n.f}}</strong><span style="font-size: 10.5px; padding: 1px 6px; {{etichetta}}">{{n.l}}</span><span style="{{muC}}">{{n.tr}}</span><span style="flex: 1"></span><span style="font-size: 11px; {{monoMu}}">{{n.o}}</span></span>
<span style="display: block; margin-top: 6px; font-size: 16px; line-height: 1.35; {{testo}}">{{n.t}}</span>
</a>
</sc-for>
</div>
</sc-if>
<sc-if value="{{senzaStoria}}" hint-placeholder-val="{{false}}"><p style="margin: 0; font-size: 17px; line-height: 1.4; {{testo}}; {{muC}}">Scegli una storia nell'albero o nel dettaglio: qui compaiono la storia e le notizie delle fonti.</p></sc-if>
<button onPointerDown="{{M.sto.down}}" onPointerMove="{{M.sto.move}}" onPointerUp="{{M.sto.up}}" aria-label="Ridimensiona la storia; trascina fino in fondo per chiuderla" title="Trascina per ridimensionare" style="__BT__; position: absolute; display: flex; align-items: center; justify-content: center; touch-action: none; padding: 0; {{M.sto.st}}"><span style="border-radius: 2px; {{M.sto.grip}}"></span></button>
</aside>
</sc-if>
</div>

<sc-if value="{{impOn}}" hint-placeholder-val="{{false}}">
<aside aria-label="Impostazioni" style="position: absolute; top: 68px; right: 14px; width: 400px; max-height: calc(100% - 82px); overflow-y: auto; padding: 20px; box-sizing: border-box; {{pannello}}; {{pop}}">
<div style="display: flex; align-items: center; gap: 8px"><h2 style="margin: 0; flex: 1; font-size: 22px; {{titolo}}">Impostazioni</h2><button onClick="{{apriImp}}" aria-label="Chiudi le impostazioni" style="__BT__; width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; padding: 0">__ICO_X__</button></div>
<p style="margin: 18px 0 8px; font-weight: 600">Aspetto</p>
<div style="display: flex; flex-direction: column; gap: 8px">
<sc-for list="{{scelte}}" as="c" hint-placeholder-count="3">
<button onClick="{{c.pick}}" aria-pressed="{{c.on}}" style="__BT__; display: flex; align-items: center; gap: 14px; padding: 12px 14px; {{c.st}}">
<span style="width: 52px; height: 52px; flex: none; display: flex; align-items: center; justify-content: center; {{c.logo}}">__LOGO36__</span>
<span style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px"><strong style="font-size: 15px">{{c.nome}}</strong><span style="font-size: 12px; line-height: 1.35; {{muC}}">{{c.idea}}</span><span style="display: flex; gap: 4px; margin-top: 2px"><sc-for list="{{c.colori}}" as="k" hint-placeholder-count="5"><span style="width: 14px; height: 14px; border-radius: 50%; {{k}}"></span></sc-for></span></span>
<sc-if value="{{c.on}}" hint-placeholder-val="{{false}}"><span style="{{accC}}">__ICO_OK__</span></sc-if>
</button>
</sc-for>
</div>
<p style="margin: 12px 0 0; font-size: 12px; line-height: 1.4; {{muC}}">Il segno di nodo prende i colori dell'aspetto scelto. Notte è scuro; Bosco e Gomitolo sono chiari.</p>
<div style="margin-top: 18px; display: flex; flex-direction: column">
<sc-for list="{{voci}}" as="v" hint-placeholder-count="4"><div style="display: flex; align-items: center; gap: 8px; min-height: 46px; {{rigaSotto}}"><span style="flex: 1">{{v.t}}</span><span style="font-size: 13px; {{muC}}">{{v.d}}</span>__ICO_DX__</div></sc-for>
</div>
</aside>
</sc-if>
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"tema":{"editor":"enum","options":["bosco","notte","gomitolo"],"default":"bosco"},"lay":{"editor":"enum","options":["A","B","C"],"default":"A"},"$preview":{"width":1440,"height":900}}'>
const D = __DATI__;
__JS__
const RH = 32;
class Component extends DCLogic {
  trascina(k, asse, segno, base, min, max) {
    return {
      down: e => { e.currentTarget.setPointerCapture(e.pointerId); this.drag = { k, p: e[asse], base: this.v[k] || base }; },
      move: e => { const d = this.drag; if (!d || d.k !== k) return; let v = d.base + segno * (e[asse] - d.p); v = v < min ? 0 : Math.min(max, v); this.setState({ [k]: Math.round(v) }); },
      up: () => { this.drag = null; }
    };
  }
  renderVals() {
    const P = this.props, s = this.state || {}, set = o => this.setState(o);
    const da = (k, def) => s[k] !== undefined ? s[k] : P[k] !== undefined ? P[k] : def;
    const W = Number(P.w || 1440), H = Number(P.h || 900), solo = P.solo === 'albero';
    const tema = da('tema', 'bosco'), T = TEMI[tema] || TEMI.bosco;
    const sel0 = da('sel', 'nab86cba023'), sel = sel0 === 'none' ? null : sel0, st = Number(da('st', 0)), filtro = da('filtro', 'seguiti'), lay = da('lay', 'A');
    const alto = Number(da('alto', 400)), dx = Number(da('dx', 420)), selOn = String(da('selOn', '')) === '1', impOn = String(da('imp', '')) === '1';
    this.v = { alto, dx };
    const stelle = s.stelle ?? { nab86cba023: true, 'f:Energia': true, 'nab86cba023:0': true, n14c69761f8: true }, chiuse = s.chiuse ?? (P.chiuse ? Object.fromEntries(P.chiuse.split(',').map(c => [c, true])) : {});
    const PIENA = `fill:${T.oro};stroke:${T.stellaBordo || T.oro}`, VUOTA = `fill:none;stroke:${T.mu}`;
    const stella = (k, nome) => ({ star: !!stelle[k], starSt: stelle[k] ? PIENA : VUOTA, starLabel: (stelle[k] ? 'Togli dai preferiti: ' : 'Aggiungi ai preferiti: ') + nome, onStar: () => set({ stelle: { ...stelle, [k]: !stelle[k] } }) });
    const pref = filtro === 'preferiti', piace = x => stelle[x.id] || stelle['f:' + x.fil] || x.s.some((y, i) => stelle[x.id + ':' + i]);
    const LW = solo ? 200 : lay === 'C' ? 230 : 290, R = 10, lw = T.lw;
    const forma = (x, r, c, scelta) => {
      const rad = T.forma === 'quadro' ? '2px' : T.forma === 'foglia' ? '50% 0' : T.forma === 'rombo' ? '1px' : '50%', rot = T.forma === 'rombo' || T.forma === 'foglia' ? ' rotate(45deg)' : '';
      return `left:${x}%;width:${r}px;height:${r}px;background:${c};border:${T.forma === 'anello' ? 3 : 1.5}px solid ${T.pan};border-radius:${rad};transform:translate(-50%,-50%)${rot};box-shadow:${scelta ? `0 0 0 3px ${T.pan},0 0 0 5px ${T.tx}` : 'none'}`;
    };
    const righe = [], linee = [], ordine = [];
    const oriz = (y, sx, w, h, c) => `left:${sx};width:${w};top:${y - h / 2}px;height:${h}px;background:${c};border-radius:${h}px`;
    const gomito = (sx, y0, y1, w, c, r) => `left:calc(${sx} - ${r}px);top:${y0}px;width:${r}px;height:${y1 - y0 + w / 2}px;border-left:${w}px solid ${c};border-bottom:${w}px solid ${c};border-bottom-left-radius:${T.curva ? r : 0}px`;
    CATS.forEach((c, ci) => {
      const sotto = D.filter(x => x.cat === c && (!pref || piace(x)));
      if (!sotto.length) return;
      const aperta = !chiuse[c], yc = righe.length * RH + RH / 2, col = T.cat[ci];
      righe.push({ isCat: true, isNodo: false, casella: false, nome: NOMI[ci], ...iconaCat(ci), aperta, count: '', quad: `background:${T.catF[ci]};color:${col};border-radius:${Math.min(T.rb, 7)}px`,
        peso: 'font-weight:700', pad: 'padding-left:12px', onSel: () => set({ chiuse: { ...chiuse, [c]: aperta } }), dots: [] });
      linee.push(oriz(yc, '0px', '100%', lw + 1, col));
      if (!aperta) return;
      let ultimaF = yc;
      for (const f of [...new Set(sotto.map(x => x.fil))]) {
        const ss = sotto.filter(x => x.fil === f), k = 'f:' + f, on = sel === k, yf = righe.length * RH + RH / 2;
        ultimaF = yf; ordine.push(k);
        righe.push({ isCat: false, isNodo: true, casella: selOn, spunta: f === 'Medio Oriente', nome: f, count: ss.reduce((a, x) => a + x.ns, 0), aperta: true, sel: on, peso: `font-weight:600;${on ? `color:${T.accT}` : ''}`,
          pad: 'padding-left:30px', onSel: () => set({ sel: k }), ...stella(k, f), dots: [] });
        linee.push(gomito('0px', yc, yf, lw, on ? T.acc : T.filone, R).replace(`left:calc(0px - ${R}px)`, 'left:0px'), oriz(yf, `${R}px`, `calc(100% - ${R}px)`, lw, on ? T.acc : T.filone));
        for (const x of ss) {
          const on2 = sel === x.id, y = righe.length * RH + RH / 2, x0 = Math.max(x.s[0].x, 3), x1 = Math.max(x.s[x.s.length - 1].x, x0 + 0.5), w2 = on2 ? lw + 1.5 : lw, col2 = on2 ? T.acc : T.ramo;
          ordine.push(x.id);
          linee.push(gomito(`${x0}%`, yf, y, w2, col2, 14), oriz(y, `${x0}%`, `${x1 - x0}%`, w2, col2));
          righe.push({ isCat: false, isNodo: true, casella: selOn, spunta: x.fil === 'Medio Oriente', nome: x.nome, count: x.ns, aperta: true, sel: on2, peso: on2 ? `font-weight:700;color:${T.accT}` : '',
            pad: 'padding-left:46px', onSel: () => set({ sel: x.id, st: x.s.length - 1 }), ...stella(x.id, x.nome),
            dots: x.s.map((z, i) => ({ st: forma(z.x, 10 + Math.min(z.nf, 4) * 2.3, on2 ? T.acc : T.punto, on2 && i === st),
              label: `${z.q}: ${z.t} (${z.nf} ${z.nf === 1 ? 'fonte' : 'fonti'})`, pick: () => set({ sel: x.id, st: i }) })) });
        }
      }
      linee.push(`left:0px;top:${yc}px;width:${lw + 1}px;height:${Math.max(0, ultimaF - yc - R)}px;background:${col}`);
    });
    righe.forEach(r => { r.griglia = `grid-template-columns:${LW}px minmax(0,1fr);background:${r.sel ? T.accF + 'B3' : r.isCat ? T.seg + '80' : 'transparent'}`; });
    const conta = n => `${n} ${n === 1 ? 'fonte' : 'fonti'}`;
    const voce = (x, y, i, conSotto) => ({ ordine: y.x, q: y.q, t: y.t, sotto: (conSotto ? x.nome + ', ' : '') + conta(y.nf),
      bg: `border-radius:${T.rs}px;background:${sel === x.id && st === i ? T.accF : 'transparent'}`, pick: () => set({ sel: x.id, st: i }), ...stella(x.id + ':' + i, y.t) });
    let det, sto = null;
    if (sel === null) {
      det = { via: 'Tutti i rami seguiti', nome: 'Novità', meta: 'Le storie arrivate dall\'ultima apertura, dalla più recente.',
        voci: D.flatMap(x => x.s.map((y, i) => voce(x, y, i, true))).sort((a, b) => b.ordine - a.ordine).slice(0, 9) };
    } else if (sel.startsWith('f:')) {
      const f = sel.slice(2), ss = D.filter(x => x.fil === f);
      det = { via: NOMI[CATS.indexOf(ss[0].cat)], nome: f, meta: `Filone, ${ss.length} sotto-filoni, ${ss.reduce((a, x) => a + x.ns, 0)} storie`, ...stella(sel, f),
        voci: ss.flatMap(x => x.s.map((y, i) => voce(x, y, i, true))).sort((a, b) => b.ordine - a.ordine) };
    } else {
      const x = D.find(z => z.id === sel), y = x.s[Math.min(st, x.s.length - 1)], fonti = new Set(x.s.flatMap(z => z.n.map(n => n[0])));
      det = { via: `${NOMI[CATS.indexOf(x.cat)]} › ${x.fil}`, nome: x.nome, meta: `Sotto-filone, ${x.ns} storie, ${fonti.size} fonti, dal ${x.s[0].q.split(' ').slice(0, 2).join(' ')}`,
        ...stella(x.id, x.nome), voci: x.s.map((z, i) => voce(x, z, i, false)).reverse() };
      sto = { q: y.q, t: y.t, fonti: conta(y.nf) + (y.nf > y.n.length ? `, ${y.n.length} mostrate` : ''),
        notizie: y.n.map(n => ({ f: n[0], l: n[1], o: n[2], t: n[3] || y.t, tr: n[1] === 'IT' ? '' : 'tradotto' })) };
    }
    const pos = ordine.indexOf(sel), vai = d => () => { const k = ordine[(pos + d + ordine.length) % ordine.length]; const x = D.find(z => z.id === k); set({ sel: k, st: x ? x.s.length - 1 : 0 }); };
    const albV = alto ? alto + 'px' : '48px', stoV = dx ? dx + 'px' : '48px';
    let griglia, posAlb, posDet, posSto;
    if (solo) { griglia = 'grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr);padding:0;gap:0'; posAlb = 'grid-column:1;grid-row:1;border-radius:0;border:0'; posDet = posSto = ''; }
    else if (lay === 'A') { griglia = `grid-template-columns:minmax(0,1fr) ${stoV};grid-template-rows:${albV} minmax(0,1fr)`; posAlb = 'grid-column:1 / 3;grid-row:1'; posDet = 'grid-column:1;grid-row:2'; posSto = 'grid-column:2;grid-row:2'; }
    else if (lay === 'B') { griglia = `grid-template-columns:minmax(0,1fr) ${stoV};grid-template-rows:${albV} minmax(0,1fr)`; posAlb = 'grid-column:1;grid-row:1'; posDet = 'grid-column:1;grid-row:2'; posSto = 'grid-column:2;grid-row:1 / 3'; }
    else { griglia = `grid-template-columns:${alto ? alto + 300 : 48}px minmax(0,1fr);grid-template-rows:minmax(0,1fr) ${stoV}`; posAlb = 'grid-column:1;grid-row:1 / 3'; posDet = 'grid-column:2;grid-row:1'; posSto = 'grid-column:2;grid-row:2'; }
    const grip = `background:${T.mu};opacity:.5`, orizz = 'left:0;right:0;bottom:0;height:14px;cursor:row-resize', vert = w => `top:0;bottom:0;${w}:0;width:14px;cursor:col-resize`;
    const M = {
      alb: { ...this.trascina('alto', lay === 'C' ? 'clientX' : 'clientY', 1, 400, 100, 620), st: lay === 'C' ? vert('right') : orizz, grip: grip + (lay === 'C' ? ';width:4px;height:48px' : ';width:48px;height:4px') },
      sto: { ...this.trascina('dx', lay === 'C' ? 'clientY' : 'clientX', -1, 420, 150, 700), st: lay === 'C' ? 'left:0;right:0;top:0;height:14px;cursor:row-resize' : vert('left'), grip: grip + (lay === 'C' ? ';width:48px;height:4px' : ';width:4px;height:48px') }
    };
    const segOn = on => `border-radius:${Math.max(T.rb - 2, 0)}px;${on ? `background:${T.pan2};color:${T.tx};font-weight:600;box-shadow:0 1px 2px rgba(0,0,0,.08)` : `color:${T.mu}`}`;
    const tutteChiuse = CATS.every(c => chiuse[c]);
    const disp = k => ({ on: lay === k, st: segOn(lay === k), pick: () => set({ lay: k }) });
    return {
      M, righe, linee, det, sto, selOn, impOn, conScala: !solo && lay !== 'C', conTestata: !solo, conDettaglio: !solo, conManiglie: !solo,
      root: `width:${W}px;height:${H}px;background:${T.bg};color:${T.tx};font-family:${T.fui};${vars(T)}`,
      testata: `background:${T.testata};color:${T.testataTx};border-bottom:${T.bordoTestata}`,
      marchio: `font-family:${T.fmarchio};font-weight:${T.pmarchio}`, testataMu: `font-family:${T.fmono};color:${T.testataTx};opacity:.8`,
      campo: `border-radius:${T.rb}px;border:1px solid ${T.bordo};background:${T.pan2};color:${T.mu}`,
      seg: `background:${T.seg};border-radius:${T.rb}px`, segSi: segOn(true), segNo: segOn(false),
      pannello: `background:${T.pan};border:${T.bordoPan};border-radius:${T.r}px;box-shadow:${T.ombra}`, posAlb, posDet, posSto, griglia,
      pop: `box-shadow:0 18px 48px rgba(0,0,0,.22);z-index:5`, barraSel: `background:${T.accF};border-bottom:1px solid ${T.riga}`, accento: `accent-color:${T.acc}`,
      scheda: `background:${T.pan2};border:1px solid ${T.bordo};border-radius:${T.rs}px;color:${T.tx}`, etichetta: `border:1px solid ${T.bordo};border-radius:${Math.min(T.rb, 5)}px;font-family:${T.fmono}`,
      btn1: `background:${T.btn1};color:${T.btn1Tx};border-radius:${T.rb}px`, btn2: `border:1px solid ${T.bordo};border-radius:${T.rb}px;background:${T.pan2};color:${T.tx}`,
      monoMu: `font-family:${T.fmono};color:${T.mu}`, muC: `color:${T.mu}`, oroC: `color:${T.oroT}`, accC: `color:${T.accT}`,
      titolo: `font-family:${T.ftit};font-weight:${T.ptit}`, titoletto: `font-family:${T.fui};font-weight:700`, testo: `font-family:${T.ftit}`,
      rigaSotto: `border-bottom:1px solid ${T.riga}`, area: `left:${LW + 16}px;right:16px`, oggiSt: `border-left:1.5px dashed ${T.oro}`,
      assi: `grid-template-columns:${LW}px minmax(0,1fr);font-family:${T.fmono};color:${T.mu};border-top:1px solid ${T.riga}`,
      tacche: [['27 nov', 0], ['30 nov', 20.5], ['3 dic', 41], ['6 dic', 61.5], ['9 dic', 82.1]].map(([t, p]) => ({ t, st: `left:${p}%;background:${T.riga}`, st2: `left:${p}%` })),
      filtri: [['seguiti', 'Seguiti'], ['tutti', 'Tutti'], ['preferiti', 'Preferiti']].map(([k, t]) => ({ t, on: filtro === k, st: segOn(filtro === k), pick: () => set({ filtro: k }) })),
      dispA: disp('A'), dispB: disp('B'), dispC: disp('C'),
      alberoChiuso: !alto, alberoAperto: !!alto, storiaChiusa: !dx, conStoria: !!dx && !!sto, senzaStoria: !!dx && !sto, conSel: sel !== null, wm: lay === 'C' ? '' : 'writing-mode:vertical-rl',
      riapriAlbero: () => set({ alto: 400 }), riapriStoria: () => set({ dx: 420 }), vaiNovita: () => set({ sel: 'none' }), prec: vai(-1), succ: vai(1),
      selModo: () => set({ selOn: selOn ? '' : '1' }), selT: selOn ? 'Fine' : 'Seleziona', apriImp: () => set({ imp: impOn ? '' : '1' }),
      riduciT: tutteChiuse ? 'Espandi' : 'Riduci', riduci: () => set({ chiuse: tutteChiuse ? {} : Object.fromEntries(CATS.map(c => [c, true])) }),
      scelte: ['bosco', 'notte', 'gomitolo'].map(k => { const t = TEMI[k]; return { nome: t.nomeTema, idea: t.info.idea.split(':')[0].split('.')[0] + '.', on: tema === k, pick: () => set({ tema: k }),
        logo: `${vars(t)};background:${t.testata};border-radius:${Math.min(t.rs, 14)}px;border:1px solid ${t.bordo}`,
        colori: [t.bg, t.acc, t.oro, t.ramo, t.tx].map(c => `background:${c};border:1px solid ${T.bordo}`),
        st: `border-radius:${T.rs}px;border:${tema === k ? `2px solid ${T.acc}` : `1px solid ${T.bordo}`};background:${tema === k ? T.accF : T.pan2};color:${T.tx}` }; }),
      voci: [['Lingue', 'IT, EN, ES in originale'], ['Fonti', '9 accese'], ['Aggiornamento', 'all\'apertura'], ['Copia di sicurezza', 'mai fatta']].map(([t, d]) => ({ t, d }))
    };
  }
}
</script>
</body>
</html>
'''
rep = {'__FONT__': FONT, '__LOGO30__': LOGO(32), '__LOGO36__': LOGO(38), '__BT__': BT, '__STAR__': STAR, '__DATI__': DATI, '__JS__': JS_COMUNE,
       '__ICONE_R__': icone_cat('r', 13),
       '__ICO_CERCA__': ico('M11 4a7 7 0 1 0 0.01 0M20 20l-3.5-3.5', 17), '__ICO_INFO__': ico('M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M12 11v5M12 7.8v.2'),
       '__ICO_IMP__': ico('M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1M13 6a2 2 0 1 0 4 0a2 2 0 1 0-4 0M7 12a2 2 0 1 0 4 0a2 2 0 1 0-4 0M15 18a2 2 0 1 0 4 0a2 2 0 1 0-4 0', 20),
       '__ICO_RAMO__': ico('M6 4v16M6 8h8M6 16h8'), '__ICO_SX__': ico('M15 6l-6 6 6 6', 16), '__ICO_DX__': ico('M9 6l6 6-6 6', 16), '__ICO_OK__': ico('M5 12l4 4 10-10', 17),
       '__ICO_SPOSTA__': ico('M5 12h14M13 6l6 6-6 6', 15), '__ICO_TOGLI__': ico('M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M8 12h8', 15), '__ICO_X__': ico('M6 6l12 12M18 6L6 18', 18)}
for k, v in rep.items():
    html = html.replace(k, v)
assert '__' not in html.replace('__frame', ''), [l for l in html.split('\n') if '__' in l][:3]
open(G + 'project/Schermo.dc.html', 'w').write(html)
print(len(html))
