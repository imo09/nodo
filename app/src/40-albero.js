/* 40-albero: albero di tutte le categorie (riquadro del computer e grafico del telefono), elenco del telefono, disegno dei rami, filo delle vicende. */

/** Testo a destra nelle righe: la data dell'ultima storia (niente stati, punto 64). */
function quandoNodo(id) {
  const u = Motore.ultima(S.I, id);
  return u ? quandoGiorno(u, S.D.adesso) : '';
}
const percorsoNodo = id => Motore.antenati(S.I, id).map(a => Motore.nome(S.I, a));
/** A destra: "nuova" se mai aperta, altrimenti le storie non viste o la data. */
function destraNodo(id) {
  const I = S.I;
  if (Motore.stella(I, id)) return `<span class="tx-o">${ico('stella', 12, 'pieno')}</span>`;
  if (Motore.nuovo(I, id)) return '<span class="etichetta e-o">nuova</span>';
  const k = Motore.nonViste(I, id);
  return k ? `<span class="conta c-v">${k}</span>` : `<span class="mono mu">${esc(quandoNodo(id))}</span>`;
}
const casella = id => S.selModo ? `<input type="checkbox" class="sel-cb" tabindex="-1" ${S.sel.has(id) ? 'checked' : ''} aria-label="Seleziona ${esc(Motore.nome(S.I, id))}">` : '';

/** Nodo da cui si guarda una storia: quello nell'indirizzo, altrimenti il più preciso fra i suoi. */
function contesto(v) {
  const s = v.da ? null : specifici(Motore.doveSta(S.I, v.id))[0];
  return Motore.nodo(S.I, v.da || (s && s.id)) || null;
}
/** Nodo aperto nel dettaglio, o quello da cui si guarda la storia. */
const nodoAperto = () => { const v = S.vista || S.rotta; return v.nome === 'storia' ? contesto(v) : ['nodo', 'elenco'].includes(v.nome) && Motore.nodo(S.I, v.id) || null; };
/** Storia mostrata a destra: quella scelta, altrimenti l'ultima della vicenda aperta. */
function storiaAperta() {
  const v = S.vista || S.rotta, n = nodoAperto();
  return v.nome === 'storia' ? v.id : v.nome === 'nodo' && n && n.tipo === 'sotto' ? (Motore.storieDi(S.I, n.id)[0] || {}).id : null;
}
const nuoveIn = cat => Motore.discendenti(S.I, cat).filter(d => Motore.nuovo(S.I, d) && Motore.seguito(S.I, d)).length;

const FILTRI = [['seguiti', 'Seguiti'], ['tutti', 'Tutti'], ['preferiti', 'Preferiti']], FINESTRE = [['oggi', 'Oggi'], ['settimane', 'Settimane'], ['mesi', 'Mesi e anni']];
const segmenti = (az, voci, att, et) => `<div class="segmenti chiari piccolo" role="group" aria-label="${et}">${voci.map(([k, t]) => `<button type="button" data-az="${az}" data-id="${k}" aria-pressed="${att === k}">${t}</button>`).join('')}</div>`;
/** "5 di 44" accanto a un filone o a una categoria: mostra tutte le sue vicende, o di nuovo solo le più coperte. */
function tuttiBtn(r) {
  const tutto = S.alb.aperti.has(r.id), cat = r.tipo === 'cat';
  return r.n < r.tot || tutto ? `<button type="button" class="al-tutti mono" data-az="albero-tutti" data-id="${r.id}" aria-pressed="${tutto}" aria-label="${esc(Motore.nome(S.I, r.id))}: ${r.n} di ${plurale(r.tot, cat ? 'filone' : 'vicenda', cat ? 'filoni' : 'vicende')}, ${tutto ? 'mostra solo le più coperte' : 'mostra tutto'}">${r.n} di ${r.tot}</button>` : `<span class="n mono">${r.tot || ''}</span>`;
}
const vuotoAlbero = () => `<p class="vuoto al-vuoto">${S.alb.filtro === 'preferiti' ? 'Tocca la stella su una vicenda, un filone o una storia per tenerli qui.' : S.D.storie.size ? 'Nessuna vicenda in questa finestra di tempo.' : 'Le vicende arrivano con il primo aggiornamento.'}</p>`;
/** Riquadro dell'albero: comandi, selezione, righe con i rami, asse del tempo. tel: grafico del telefono; dritto: telefono
    in verticale, dove i nomi stanno sulle linee e il disegno scorre di lato. */
function albero(tel = false, dritto = false) {
  const chiusi = S.alb.chiusi.size, icona = (az, i, t, extra = '') => `<button type="button" class="btn-t" data-az="${az}" aria-label="${t}" title="${t}"${extra}>${ico(i, 16)}<span class="par">${t}</span></button>`;
  return `<div class="al-testa"><h2>Albero</h2>${infoBtn('linea', 'Come leggere l\'albero degli eventi')}${segmenti('filtro-albero', FILTRI, S.alb.filtro, 'Filtro')}<span class="spinta"></span>${segmenti('scala', FINESTRE, S.D.imp.scala, 'Finestra di tempo')}` +
    (dritto ? '' : icona('sel-modo', S.selModo ? 'spunta' : 'seleziona', S.selModo ? 'Fine' : 'Seleziona', ` aria-pressed="${S.selModo}"`)) + icona('riavvolgi', 'riaperto', 'Riavvolgi', ` aria-pressed="${S.alb.indietro !== null}"`) + icona('albero-riduci', chiusi ? 'espandi' : 'riduci', chiusi ? 'Espandi' : 'Riduci') + (tel ? icona('grafico', 'chiudi', 'Chiudi il grafico') : '') + '</div>' +
    (S.sel.size ? barraSelezione() : '') + (S.alb.indietro === null ? '' : barraTempo()) + `<div class="al-disegno" data-dritto="${dritto ? 1 : ''}">${disegnoAttuale(dritto)}</div>`;
}
/** Righe e disegno di adesso, o del giorno a cui l'albero è riavvolto. */
function disegnoAttuale(dritto) {
  const n = nodoAperto(), righe = S.alb.righe = Motore.righe(S.I, { filtro: S.alb.filtro, finestra: S.D.imp.scala, aperti: S.alb.aperti, chiusi: S.alb.chiusi, scelto: n && n.id, al: alMomento() });
  return righe.length ? scorri(disegnoAlbero(righe, { sel: n && n.id, storia: storiaAperta(), nomi: dritto }), dritto) : vuotoAlbero();
}
/** Riavvolgi: fine di quel giorno, 0 se l'albero è a oggi. */
function alMomento() {
  if (!S.alb.indietro) return 0;
  const d = new Date(S.D.adesso);
  d.setDate(d.getDate() - S.alb.indietro);
  return d.setHours(23, 59, 59, 999);
}
const testoTempo = () => (S.alb.indietro ? data(alMomento()) : 'oggi');
/** Cursore del tempo: l'albero com'era nel giorno scelto; con Riproduci va avanti da solo fino a oggi. */
function barraTempo() {
  const max = Motore.giorniIndietro(S.I);
  return `<div class="al-tempo"><button type="button" class="btn-t" data-az="riproduci" aria-label="${S.alb.corre ? 'Ferma' : 'Riproduci fino a oggi'}">${ico(S.alb.corre ? 'pausa' : 'riproduci', 16)}</button>` +
    `<input type="range" id="al-cursore" min="${-max}" max="0" step="1" value="${-S.alb.indietro}" aria-label="Giorno mostrato dall'albero" aria-valuetext="${testoTempo()}"><output class="mono" for="al-cursore">${testoTempo()}</output></div>`;
}
/** Nome e comandi di una riga: apre, si seleziona e si trascina; stella e menu senza aprire. */
function nomeRiga(r) {
  const I = S.I, id = r.id, nome = esc(Motore.nome(I, id)), ev = r.tipo === 'ev', st = Motore.stella(I, id), nuova = ev && Motore.nuovo(I, id), nuove = ev ? Motore.nonViste(I, id) : 0;
  return (ev ? '' : `<button type="button" class="btn-riga" data-az="albero-chiudi" data-id="${id}" aria-label="${r.aperto ? 'Riduci' : 'Espandi'} ${nome}">${ico(r.aperto ? 'giu' : 'avanti', 14)}</button>`) + (r.tipo === 'cat' ? quadratino(id, 22) : casella(id)) +
    `<span class="ell" title="${nome}">${nome}</span>` +
    (ev ? (S.alb.indietro ? '' : nuova ? '<span class="etichetta e-o">nuova</span>' : nuove ? `<span class="conta c-v" title="Storie non lette">${nuove}</span>` : '')
      : tuttiBtn(r)) +
    '<span class="spinta"></span>' + (r.tipo === 'cat' ? '' : `<button type="button" class="btn-riga${st ? ' tx-o' : ''}" data-az="stella" data-id="${id}" aria-pressed="${st}" aria-label="${st ? 'Togli dai preferiti' : 'Aggiungi ai preferiti'}: ${nome}">${ico('stella', 15, st ? 'pieno' : '')}</button>`) +
    `<button type="button" class="btn-riga" data-az="menu" data-id="${id}" aria-label="Altre azioni: ${nome}">${ico('altro', 15)}</button>`;
}
/** Barra delle azioni sulla selezione (punto 67). */
function barraSelezione(tel = false) {
  const ids = [...S.sel], sotto = ids.every(id => (Motore.nodo(S.I, id) || {}).tipo === 'sotto');
  const b = (az, i, t) => `<button type="button" data-az="${az}" aria-label="${t}" title="${t}">${ico(i, 16)}<span class="par">${t}</span></button>`;
  return `<div class="barra-sel${tel ? ' tel solo-tel' : ''}" role="toolbar" aria-label="Azioni sulla selezione"><strong>${plurale(ids.length, 'selezionato', 'selezionati')}</strong>` +
    b('sel-letti', 'letti', 'Segna come letti') + b('sel-sposta', 'sposta', 'Sposta in') + (sotto && ids.length > 1 ? b('sel-unisci', 'unisci', 'Unisci') : '') + b('sel-segui', 'meno', 'Non seguire') +
    `<button type="button" class="x" data-az="sel-via" aria-label="Annulla la selezione">${ico('chiudi', 16)}</button></div>`;
}

/** Albero sul telefono: Oggi, poi un pulsante per categoria che si apre su filoni e vicende. Stesse righe del grafico. */
function vistaAlbero() {
  const I = S.I, n = nodoAperto(), righe = Motore.righe(I, { filtro: S.alb.filtro, finestra: S.D.imp.scala, aperti: S.alb.aperti, scelto: n && n.id });
  const icona = (az, i, t, extra = '') => `<button type="button" class="btn-icona" data-az="${az}" aria-label="${t}" title="${t}"${extra}>${ico(i, 20)}</button>`;
  const riga = r => {
    const id = r.id, nome = esc(Motore.nome(I, id)), k = Motore.nonViste(I, id), u = Motore.ultima(I, id);
    if (r.tipo === 'fil') return `<div class="ea-fil"><a class="ell" href="#/nodo/${id}"${n && n.id === id ? ' aria-current="true"' : ''}>${nome}</a>${tuttiBtn(r)}</div>`;
    return `<div class="ea-riga${S.sel.has(id) ? ' scelta' : ''}"${r.liv ? ` style="padding-left:${r.liv * 14}px"` : ''}><a href="#/nodo/${id}" data-sel="${id}"${n && n.id === id ? ' aria-current="true"' : ''}>${casella(id)}<span class="ea-t"><span class="ea-nome">${nome}</span><span class="mono mu">${plurale(Motore.conteggi(I, id).storie, 'storia', 'storie')}${u ? `, ultima ${dataBreve(u)}` : ''}</span></span>` +
      `${Motore.nuovo(I, id) ? '<span class="etichetta e-o">nuova</span>' : k ? `<span class="conta c-v" title="Storie non lette">${k}</span>` : ''}</a>${stellaBtn(id)}</div>`;
  };
  const quante = Motore.oggi(I, S.rif).carte.length;
  let html = titoloSchermata('Albero', infoBtn('linea', 'Come leggere l\'albero degli eventi') + '<span class="spinta"></span>' + icona('sel-modo', S.selModo ? 'spunta' : 'seleziona', S.selModo ? 'Fine' : 'Seleziona', ` aria-pressed="${S.selModo}"`) + icona('grafico', 'ruota', 'Grafico: si apre anche ruotando il telefono')) +
    `<div class="ea-filtri">${segmenti('filtro-albero', FILTRI, S.alb.filtro, 'Filtro')}${segmenti('scala', FINESTRE, S.D.imp.scala, 'Finestra di tempo')}</div>` +
    `<a class="btn-scuro ea-oggi" href="#/oggi">${ico('oggi', 20)}<span class="spinta">Oggi</span>${quante ? `<span class="mono">${quante}</span>` : ''}${ico('avanti', 18)}</a>`;
  for (const c of righe.filter(r => r.tipo === 'cat')) {
    const aperta = S.aperte.has(c.id), nuove = nuoveIn(c.id), fil = righe.filter(r => r.tipo === 'fil' && r.gen === c.id);
    html += `<section class="carta ea-cat"><div class="ea-testa"><button type="button" class="ea-apri" data-az="apri-cat" data-id="${c.id}" aria-expanded="${aperta}">${quadratino(c.id, 34)}<strong class="ell">${esc(Motore.nome(I, c.id))}</strong>${nuove ? `<span class="etichetta e-o">${plurale(nuove, 'nuova', 'nuove')}</span>` : ''}<span class="spinta"></span>${aperta ? '' : `<span class="mono mu">${plurale(c.tot, 'filone', 'filoni')}</span>`}${ico(aperta ? 'giu' : 'avanti', 18)}</button>` +
      `<button type="button" class="btn-icona" data-az="menu" data-id="${c.id}" aria-label="Altre azioni: ${esc(Motore.nome(I, c.id))}">${ico('altro', 20)}</button></div>` +
      (aperta ? `<div class="ea-corpo">${fil.map(f => { const i = righe.indexOf(f), j = righe.findIndex((r, q) => q > i && r.tipo !== 'ev'); return righe.slice(i, j < 0 ? undefined : j).map(riga).join(''); }).join('')}${c.n < c.tot || S.alb.aperti.has(c.id) ? `<div class="ea-fil"><span>Filoni</span>${tuttiBtn(c)}</div>` : ''}</div>` : '') + '</section>';
  }
  return html + (righe.length ? '' : vuotoAlbero()) + (S.alb.filtro === 'seguiti' ? `<a class="btn-bordo" href="#/cerca">${ico('piu', 18)}Segui altro</a>` : '') + (S.selModo && S.sel.size ? barraSelezione(true) : '');
}

// ---------- disegno dell'albero: linee, gomiti e punti in HTML, posizioni in centesimi della larghezza ----------
const RIGA = 36, LINEA = 25;  // altezza di una riga e della sua linea, in pixel (uguali in style.css)
const colore = id => 'k' + (CATEGORIE[Motore.categoria(S.I, id)] || CATEGORIE.societa).k;
/** Scala del tempo di un disegno: x(data) fra 0 e 100. */
function scala(da, a) { return d => Math.round(Math.max(0, Math.min(100, (dt(d) - da) / (a - da) * 100)) * 100) / 100; }
const inTempo = pp => Motore.intervallo(S.D.imp.scala, pp.map(p => p.d).sort()[0], alMomento() || S.D.adesso, S.D.par);
/** Punto di una storia: più è grande, più fonti la raccontano. Senza storia sul dispositivo apre la vicenda. */
function puntoHtml(p, x, nodo, cls = '') {
  const et = esc(`${data(p.d)}: ${Motore.titoloTappa(S.I, p).t} (${plurale(p.nf, 'fonte', 'fonti')})`);
  return `<button type="button" class="pt${cls}" tabindex="-1" data-az="${p.s ? 'albero-storia' : 'nav'}" data-id="${p.s ? p.id : nodo}" data-x="${nodo}" aria-label="${et}" title="${et}" style="--x:${x}%;--nf:${Math.min(p.nf, S.D.par.albero.fonti_piene)}"></button>`;
}
/** Righe, rami e asse. nomi: i nomi stanno sulle linee al posto dei titoli delle tappe (telefono). */
function disegnoAlbero(righe, { sel = null, storia = null, nomi = false } = {}) {
  const I = S.I, [da, a] = inTempo(righe.flatMap(r => r.punti || [])), x = scala(da, a), y = i => i * RIGA + LINEA, dove = {}, linee = [];
  const tk = Motore.tacche(da, a), xo = x(alMomento() || S.D.adesso);
  let ultimoFil = null;
  const html = righe.map((r, i) => {
    dove[r.id] = i;
    const on = r.id === sel, k = colore(r.id), nome = esc(Motore.nome(I, r.id));
    let pista = '';
    if (r.tipo === 'cat') {
      const ultima = righe.reduce((u, q, j) => (q.gen === r.id && q.tipo === 'fil' ? j : u), i);
      linee.push(`<i class="l-o l-cat ${k}" style="top:${y(i)}px"></i>`);
      if (ultima > i) linee.push(`<i class="l-v ${k}" style="top:${y(i)}px;height:${y(ultima) - y(i) - 7}px"></i>`);
    } else if (r.tipo === 'fil') {
      linee.push(`<i class="l-g l-fil${on ? ' on' : ''}" style="top:${y(i) - 10}px;height:10px"></i><i class="l-o l-fil${on ? ' on' : ''}" style="top:${y(i)}px"></i>`);
    } else {
      const pp = storia && on && !r.punti.some(p => p.id === storia) && S.D.storie.has(storia) && !alMomento() ? [...r.punti, { id: storia, d: S.D.storie.get(storia).p, nf: S.D.storie.get(storia).nf, s: S.D.storie.get(storia) }] : r.punti;
      if (pp.length) {
        const xs = pp.map(p => x(p.d)), x0 = Math.min(...xs), x1 = Math.max(...xs), py = y(dove[r.gen] ?? i);
        linee.push(`<i class="l-g l-ev${on ? ' on' : ''}" style="--x:${x0}%;top:${py}px;height:${y(i) - py}px"></i><i class="l-o l-ev${on ? ' on' : ''}" style="--x:${x0}%;--x1:${x1}%;top:${y(i)}px"></i>`);
        const ids = new Set(Motore.tappe(I, r.id).map(t => t.id)), tp = r.punti.filter(p => ids.has(p.id));
        if (!nomi && !r.serie) pista += Motore.posti(tp.map(p => x(p.d)), S.D.par.albero).map(o => `<span class="al-t${o.dx ? ' dx' : ''}" style="--x:${o.da}%;right:${100 - o.a}%" title="${esc(Motore.titoloTappa(I, tp[o.i]).t)}">${esc(Motore.titoloTappa(I, tp[o.i]).t)}</span>`).join('');
        pista += pp.map((p, j) => puntoHtml(p, xs[j], r.id, (r.serie ? ' serie' : '') + (on && p.id === storia ? ' scelto' : ''))).join('');
        if (nomi) pista += x0 > 50 ? `<span class="al-t dx" style="--x:0%;right:${100 - x0}%">${nome}</span>` : `<span class="al-t" style="--x:${x0}%;right:0"><span>${nome}</span></span>`;
      }
    }
    if (nomi && r.tipo !== 'ev') pista += `<span class="al-t al-nome" style="--x:0%;right:0"><span>${nome}</span></span>`;
    const nuova = r.tipo === 'ev' && Motore.nuovo(I, r.id);
    return `<div class="ar ${r.tipo}${nuova ? ' non-letto' : ''}" ${nomi ? '' : `role="treeitem" aria-level="${{ cat: 1, fil: 2 }[r.tipo] || 3 + r.liv}" tabindex="0"${r.tipo === 'cat' ? '' : ' draggable="true"'} data-cade="${r.id}" aria-selected="${S.sel.has(r.id)}"${r.tipo === 'ev' ? '' : ` aria-expanded="${r.aperto}"`}${on ? ' aria-current="true"' : ''}`} data-az="nav" data-id="${r.id}">` +
      (nomi ? '' : `<div class="ar-n"${r.liv ? ` style="padding-left:${46 + r.liv * 14}px"` : ''}>${nomeRiga(r)}</div>`) + `<div class="ar-t">${pista}</div></div>`;
  }).join('');
  const y1 = new Date(da).getFullYear(), y2 = new Date(a).getFullYear();
  return `<div class="al-corpo"><div class="al-gr" ${nomi ? '' : 'role="tree" aria-label="Categorie, filoni e vicende" aria-multiselectable="true"'}><div class="al-linee" aria-hidden="true">${tk.map(t => `<i class="l-tk${t.forte ? ' forte' : ''}" style="left:${x(t.t)}%"></i>`).join('')}<i class="l-oggi" style="left:${xo}%"></i>${linee.join('')}</div>${html}</div></div>` +
    `<div class="al-asse"><span class="al-anno">${y1 === y2 ? y2 : `${y1}-${y2}`}</span><div class="al-tk">${tacche(tk, x)}<span class="oggi" style="left:${xo}%">${alMomento() ? dataBreve(alMomento()) : 'oggi'}</span></div></div>`;
}
/** Etichette dell'asse, senza quelle troppo vicine a oggi. */
const tacche = (tk, x) => tk.filter(t => t.et && x(t.t) < 100 - S.D.par.albero.titolo_min).map(t => `<span style="left:${x(t.t)}%">${t.et}</span>`).join('');

/** Filo di una vicenda: linea e punti nella finestra data; asse con le date se richiesto. */
function filo(id, finestra, asse = false) {
  const pp = Motore.punti(S.I, id, finestra);
  if (!pp.length) return '';
  const [da, a] = Motore.intervallo(finestra, pp[0].d, S.D.adesso, S.D.par), x = scala(da, a), xs = pp.map(p => x(p.d));
  return `<span class="filo" aria-hidden="true"><i class="l-o l-ev" style="--x:${Math.min(...xs)}%;--x1:${Math.max(...xs)}%"></i>${pp.map((p, i) => `<i class="pt" style="--x:${xs[i]}%;--nf:${Math.min(p.nf, S.D.par.albero.fonti_piene)}"></i>`).join('')}</span>` +
    (asse ? `<span class="ls-asse" aria-hidden="true">${tacche(Motore.tacche(da, a), x)}<span class="oggi" style="left:${x(S.D.adesso)}%">oggi</span></span>` : '');
}
/** Sul telefono in verticale il disegno è più largo dello schermo e scorre di lato. */
const scorri = (html, si = true) => (si ? `<div class="al-tel-scorri"><div class="al-largo">${html}</div></div>` : html);
/** Albero della categoria sul telefono: scorre di lato, nomi sopra le linee. */
function alberoTelefono(cat) {
  const righe = Motore.righe(S.I, { filtro: 'tutti', finestra: S.D.imp.scala, cat });
  return righe.length < 2 ? '' : `<section class="carta al-tel solo-tel" aria-label="Albero degli eventi"><div class="ls-testa"><strong>${ico('ramo', 15)}Albero degli eventi</strong><span class="spinta"></span><span class="mono mu">scorri</span></div>${scorri(disegnoAlbero(righe, { nomi: true }))}</section>`;
}
