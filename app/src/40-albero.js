/* 40-albero: riquadro dell'albero sul computer (categorie, selezione, trascinamento, letti), albero dei Seguiti, albero degli eventi. */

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

/** Nodo aperto nel dettaglio, o quello da cui si guarda la storia. */
const nodoAperto = () => { const v = S.vista || S.rotta; return Motore.nodo(S.I, v.nome === 'storia' ? v.da : ['nodo', 'elenco'].includes(v.nome) ? v.id : null) || null; };
/** Categoria mostrata nel riquadro: quella del nodo aperto, altrimenti l'ultima vista, altrimenti la prima seguita. */
function categoriaAlbero() {
  const I = S.I, n = nodoAperto(), cc = Motore.figli(I, null);
  if (n) S.catAlbero = Motore.categoria(I, n.id);
  if (!cc.some(c => c.id === S.catAlbero)) S.catAlbero = (cc.find(c => Motore.statoSegui(I, c.id) !== 'no') || cc[0] || {}).id;
  return S.catAlbero;
}
const nuoveIn = cat => Motore.discendenti(S.I, cat).filter(d => Motore.nuovo(S.I, d) && Motore.seguito(S.I, d)).length;
/** Riquadro dell'albero: comandi, categorie seguite, selezione; il disegno arriva da riempiAlberi quando la larghezza è nota. */
function albero(cat) {
  const I = S.I, chiusi = S.alb.chiusi.size;
  const icona = (az, i, t, extra = '') => `<button type="button" class="btn-t" data-az="${az}" aria-label="${t}" title="${t}"${extra}>${ico(i, 16)}<span class="par">${t}</span></button>`;
  return `<div class="al-testa"><h2>Albero</h2>${infoBtn('linea', 'Come leggere l\'albero degli eventi')}` +
    `<nav class="al-cat" aria-label="Categorie">${Motore.figli(I, null).filter(c => c.id === cat || Motore.statoSegui(I, c.id) !== 'no').map(c => { const n = nuoveIn(c.id); return `<a href="#/nodo/${c.id}" data-cade="${c.id}" title="${esc(c.nome)}" aria-label="${esc(c.nome)}${n ? ', ' + plurale(n, 'nuova', 'nuove') : ''}"${c.id === cat ? ' aria-current="true"' : ''}>${quadratino(c.id, 24)}<span class="par">${esc(c.nome)}</span>${n ? `<span class="etichetta e-o">${n}</span>` : ''}</a>`; }).join('')}</nav><span class="spinta"></span>` +
    `<div class="segmenti chiari piccolo" role="group" aria-label="Scala del tempo">${[['adatta', 'Adatta'], ['giorni', 'Giorni'], ['settimane', 'Settimane'], ['mesi', 'Mesi'], ['anni', 'Anni']].map(([k, t]) => `<button type="button" data-az="scala" data-id="${k}" aria-pressed="${S.alb.scala === k}">${t}</button>`).join('')}</div>` +
    `<button type="button" class="btn-p" data-az="albero-pan" data-id="-1" aria-label="Indietro nel tempo">${ico('indietro', 15)}</button><button type="button" class="btn-t" data-az="albero-oggi" title="Torna a oggi">Oggi</button><button type="button" class="btn-p" data-az="albero-pan" data-id="1" aria-label="Avanti nel tempo">${ico('avanti', 15)}</button>` +
    icona('sel-modo', S.selModo ? 'spunta' : 'seleziona', S.selModo ? 'Fine' : 'Seleziona', ` aria-pressed="${S.selModo}"`) + icona('albero-riduci', chiusi ? 'espandi' : 'riduci', chiusi ? 'Espandi' : 'Riduci') + '</div>' +
    (S.sel.size ? barraSelezione() : '') +
    '<div class="al-corpo"><div class="al-et" role="tree" aria-label="Filoni e vicende" aria-multiselectable="true"></div><div class="al-tr" tabindex="0" aria-label="Disegno dell\'albero: trascina o usa le frecce per spostarti nel tempo"></div></div><div class="al-asse"><span class="al-anno"></span><div class="al-tk"></div></div>';
}
/** Riga dell'albero: apre, si seleziona e si trascina; stella e menu senza aprire. */
function rigaAlbero(r, aperto) {
  const I = S.I, id = r.id, nome = esc(r.nome);
  const menu = `<button type="button" class="btn-riga" data-az="menu" data-id="${id}" aria-label="Altre azioni: ${nome}">${ico('altro', 15)}</button>`;
  if (r.tipo === 'cat') return `<div class="ar cat nr" role="treeitem" aria-level="1" data-cade="${id}">${quadratino(id, 22)}<a class="ell" href="#/nodo/${id}">${nome}</a><span class="spinta"></span>${menu}</div>`;
  const fil = r.tipo === 'fil', st = Motore.stella(I, id), nuove = fil ? 0 : Motore.nonViste(I, id), nuova = Motore.nuovo(I, id);
  return `<div class="ar ${fil ? 'fil' : 'ev'} nr${nuova ? ' non-letto' : ''}" role="treeitem" aria-level="${fil ? 2 : 3 + r.liv}" tabindex="0" draggable="true" data-az="nav" data-id="${id}" data-cade="${id}" aria-selected="${S.sel.has(id)}"${fil ? ` aria-expanded="${r.aperto}"` : ` style="padding-left:${38 + r.liv * 14}px"`}${aperto && aperto.id === id ? ' aria-current="true"' : ''}>` +
    (fil ? `<button type="button" class="btn-riga" data-az="albero-filone" data-id="${id}" aria-label="${r.aperto ? 'Riduci' : 'Espandi'} ${nome}">${ico(r.aperto ? 'giu' : 'avanti', 14)}</button>` : '') +
    `${casella(id)}<span class="ell" title="${nome}">${nome}</span><span class="spinta"></span>` +
    (nuova ? '<span class="etichetta e-o">nuova</span>' : nuove ? `<span class="conta c-v" title="Storie non lette">${nuove}</span>` : `<span class="n mono">${fil ? r.n : r.ss.length}</span>`) +
    `<button type="button" class="btn-riga${st ? ' tx-o' : ''}" data-az="stella" data-id="${id}" aria-pressed="${st}" aria-label="${st ? 'Togli dai preferiti' : 'Aggiungi ai preferiti'}: ${nome}">${ico('stella', 15, st ? 'pieno' : '')}</button>${menu}</div>`;
}
/** Barra delle azioni sulla selezione (punto 67). */
function barraSelezione(tel = false) {
  const ids = [...S.sel], sotto = ids.every(id => (Motore.nodo(S.I, id) || {}).tipo === 'sotto');
  const b = (az, i, t) => `<button type="button" data-az="${az}" aria-label="${t}" title="${t}">${ico(i, 16)}<span class="par">${t}</span></button>`;
  return `<div class="barra-sel${tel ? ' tel solo-tel' : ''}" role="toolbar" aria-label="Azioni sulla selezione"><strong>${plurale(ids.length, 'selezionato', 'selezionati')}</strong>` +
    b('sel-letti', 'letti', 'Segna come letti') + b('sel-sposta', 'sposta', 'Sposta in') + (sotto && ids.length > 1 ? b('sel-unisci', 'unisci', 'Unisci') : '') + b('sel-segui', 'meno', 'Non seguire') +
    `<button type="button" class="x" data-az="sel-via" aria-label="Annulla la selezione">${ico('chiudi', 16)}</button></div>`;
}

/** Albero dei Seguiti con filtri Tutti, Nuovi, stella (punto 64). */
function alberoSeguiti(filtro) {
  const I = S.I;
  const passa = id => filtro === 'stella' ? (Motore.stella(I, id) || Motore.discendenti(I, id).some(d => Motore.stella(I, d)))
    : filtro === 'nuovi' ? (Motore.nuovo(I, id) || Motore.nonViste(I, id) > 0 || Motore.discendenti(I, id).some(d => Motore.nuovo(I, d) || Motore.nonViste(I, d) > 0)) : true;
  const rigaSotto = (id, liv) => {
    const figli = Motore.figli(I, id).filter(f => f.tipo === 'sotto' && Motore.seguito(I, f.id));
    const forte = (liv === 0 && figli.length) || Motore.nuovo(I, id);
    let html = `<a class="sg-riga${forte ? ' forte' : ''}${S.sel.has(id) ? ' scelta' : ''}" style="padding-left:${(liv ? 30 : 0) + 4}px" href="#/nodo/${id}" data-sel="${id}">${casella(id)}<span class="ell">${esc(Motore.nome(I, id))}</span><span class="spinta"></span>${destraNodo(id)}</a>`;
    if (figli.length) html += figli.filter(f => filtro === 'tutti' || passa(f.id)).map(f => rigaSotto(f.id, liv + 1)).join('');
    return html;
  };
  let out = '';
  for (const cat of Motore.figli(I, null)) {
    if (Motore.statoSegui(I, cat.id) === 'no') continue;
    const filoni = Motore.figli(I, cat.id).map(f => ({ f, sotto: Motore.figli(I, f.id).filter(x => x.tipo === 'sotto' && Motore.seguito(I, x.id) && (filtro === 'tutti' || passa(x.id))) }))
      .filter(x => x.sotto.length);
    if (filtro !== 'tutti' && !filoni.length) continue;
    const nuovi = nuoveIn(cat.id);
    const aperta = S.aperte.has(cat.id);
    out += `<section class="carta sg-cat"><div class="sg-testa-r"><button type="button" class="sg-testa" data-az="apri-cat" data-id="${cat.id}" aria-expanded="${aperta}">${quadratino(cat.id, 34)}<strong>${esc(cat.nome)}</strong>${nuovi ? `<span class="etichetta e-o">${nuovi} ${nuovi === 1 ? 'nuova' : 'nuove'}</span>` : ''}<span class="spinta"></span>${aperta ? ico('giu', 18) : `<span class="mu">${plurale(filoni.length, 'filone', 'filoni')}</span>${ico('avanti', 18)}`}</button>${aperta ? `<button type="button" class="btn-t" data-az="letti-cat" data-id="${cat.id}">${ico('letti', 15)}Tutto letto</button>` : ''}</div>`;
    if (aperta) {
      out += '<div class="sg-corpo">';
      for (const { f, sotto } of filoni) out += `<a class="sg-filone" href="#/nodo/${f.id}">${ico('ramo', 17)}<span class="ell">${esc(Motore.nome(I, f.id))}</span></a>` + sotto.map(x => rigaSotto(x.id, 0)).join('');
      out += '</div>';
    }
    out += '</section>';
  }
  return out || `<p class="vuoto">${filtro === 'tutti' ? 'Non segui ancora nessun ramo. Apri Esplora e tocca Segui.' : 'Nessun ramo con questo filtro.'}</p>`;
}

// ---------- albero degli eventi (punti 52-60) ----------
/** Righe: tronco (categoria), corsie (filoni), rami (vicende, con i figli). */
function righeAlbero(cat) {
  const I = S.I, righe = [{ tipo: 'cat', id: cat, nome: Motore.nome(I, cat), ss: [] }];
  const sottoRic = (id, liv) => Motore.figli(I, id).filter(x => x.tipo === 'sotto').flatMap(x => {
    const ss = Motore.storieDi(I, x.id, false);
    return ss.length ? [{ tipo: 'ev', id: x.id, nome: Motore.nome(I, x.id), ss, liv }, ...sottoRic(x.id, liv + 1)] : sottoRic(x.id, liv + 1);
  });
  for (const f of Motore.figli(I, cat).filter(x => x.tipo === 'filone')) {
    const tutte = Motore.storieDi(I, f.id);
    if (!tutte.length) continue;
    const aperto = !S.alb.chiusi.has(f.id);
    righe.push({ tipo: 'fil', id: f.id, nome: Motore.nome(I, f.id), aperto, ss: aperto ? Motore.storieDi(I, f.id, false) : tutte, n: tutte.length });
    if (aperto) righe.push(...sottoRic(f.id, 0).sort((a, b) => a.liv - b.liv || a.ss[a.ss.length - 1].p.localeCompare(b.ss[b.ss.length - 1].p)));
  }
  return righe;
}
/** Punto di una storia nella forma dell'aspetto: foglia (Bosco), cerchio (Notte), perla con anello (Gomitolo). */
function punto(cx, cy, r, attr) {
  if (document.documentElement.dataset.aspetto !== 'bosco') return `<circle ${attr} cx="${cx}" cy="${cy}" r="${r}"/>`;
  const a = r * 1.4, h = r * 1.9;
  return `<path ${attr} d="M${cx - a} ${cy}Q${cx} ${cy - h} ${cx + a} ${cy}Q${cx} ${cy + h} ${cx - a} ${cy}Z"/>`;
}
/** SVG dell'albero. Colori dai gettoni del tema, nello style perché valgano in ogni browser. */
function alberoSvg({ righe, da, a, W, RH = 30, etichette = false, sel = null, selStoria = null, cat }) {
  const x = d => ((new Date(d).getTime() - da) / (a - da)) * W, Ht = righe.length * RH, k = (CATEGORIE[cat] || CATEGORIE.societa).k;
  const y = i => i * RH + (etichette ? RH * 0.66 : RH / 2), adesso = S.D.adesso.getTime();
  const anello = document.documentElement.dataset.aspetto === 'gomitolo';
  const tk = Motore.tacche(da, a), xo = Math.min(x(adesso), W), xs = 8;
  let g = tk.map(t => `<line x1="${x(t.t)}" x2="${x(t.t)}" y1="0" y2="${Ht}" style="stroke:var(--ll)" stroke-width="${t.forte ? 1.2 : 0.7}"/>`).join('');
  const tronco = righe[0] && righe[0].tipo === 'cat', iF = righe.map((r, i) => (r.tipo === 'fil' ? i : -1)).filter(i => i >= 0);
  if (tronco) g += `<line x1="${xs}" x2="${xo}" y1="${y(0)}" y2="${y(0)}" style="stroke:var(--kf);stroke-width:calc(var(--lw) + 1px)" class="k${k}" stroke-linecap="round"/>`;
  if (tronco && iF.length) g += `<line x1="${xs}" x2="${xs}" y1="${y(0)}" y2="${y(iF[iF.length - 1]) - 8}" style="stroke:var(--kf);stroke-width:var(--lw)" class="k${k}"/>`;
  const pt = (s, cy, attenua, nodo) => {
    const cx = x(s.p);
    if (cx < -10 || cx > W + 10) return '';
    const r = 3.4 + Math.min(Motore.fontiVisibili(S.I, s), 4) * 1.15, scelta = s.id === selStoria, tit = Motore.titolo(S.I, s).t;
    return `<g class="pt" data-az="albero-storia" data-id="${s.id}" data-x="${nodo}" tabindex="0" role="button" aria-label="${esc(data(s.p) + ', ' + ora(s.p) + ': ' + tit)}"><title>${esc(data(s.p) + ', ' + ora(s.p) + ': ' + tit)}</title>${scelta ? punto(cx, cy, r + 4, 'fill="none" style="stroke:var(--tx)" stroke-width="2"') : ''}${punto(cx, cy, r, `class="c" style="fill:var(${attenua ? '--al' : '--punto'});stroke:var(--ca)" stroke-width="${anello ? 3 : 1.5}"`)}</g>`;
  };
  const fy = {};
  let ultimaFy = null;
  righe.forEach((r, i) => {
    const cy = y(i), ss = r.ss.slice().sort((p, q) => p.p.localeCompare(q.p));
    if (etichette && r.tipo !== 'cat') g += `<text x="${r.tipo === 'ev' ? 22 + (r.liv || 0) * 10 : 18}" y="${cy - 10}" font-size="11.5" style="fill:var(${r.tipo === 'fil' ? '--tx' : '--t2'});font-family:var(--ui);font-weight:${r.tipo === 'fil' ? 600 : 400}">${esc(r.nome)}</text>`;
    if (r.tipo === 'fil') {
      ultimaFy = cy;
      g += `<path d="${tronco ? `M${xs} ${cy - 8} Q${xs} ${cy} ${xs + 8} ${cy}` : `M${xs} ${cy}`} H${xo}" fill="none" style="stroke:var(--filone);stroke-width:var(--lw)"/>`;
      ss.forEach(s => { g += pt(s, cy, sel && r.aperto, r.id); });
    } else if (r.tipo === 'ev') {
      const gen = S.I.genDi.get(r.id), py = fy[gen] != null ? fy[gen] : ultimaFy;
      fy[r.id] = cy;
      const x0 = Math.max(x(ss[0].p), xs + 10), x1 = Math.max(x(ss[ss.length - 1].p), x0 + 2), on = r.id === sel;
      const col = on ? 'var(--kf)' : sel ? 'var(--al)' : 'var(--vl)';
      g += `<path class="k${k}" d="${py == null ? `M${x0} ${cy}` : `M${x0 - 14} ${py} C${x0 - 4} ${py} ${x0 - 8} ${cy} ${x0} ${cy}`} H${x1}" fill="none" style="stroke:${col};stroke-width:calc(var(--lw) + ${on ? 1.5 : 0}px)" stroke-linecap="round"/>`;
      g += `<line data-az="albero-ramo" data-id="${r.id}" x1="${x0 - 14}" x2="${x1 + 8}" y1="${cy}" y2="${cy}" style="stroke:transparent;cursor:pointer" stroke-width="16"/>`;
      ss.forEach(s => { g += pt(s, cy, sel && !on, r.id); });
    }
  });
  if (x(adesso) <= W) g += `<line x1="${x(adesso)}" x2="${x(adesso)}" y1="0" y2="${Ht}" style="stroke:var(--o)" stroke-width="1.5" stroke-dasharray="4 3"/><text x="${x(adesso) - 4}" y="11" text-anchor="end" font-size="10.5" style="fill:var(--ot);font-family:var(--mono)">oggi</text>`;
  return { svg: `<svg width="${W}" height="${Ht}" viewBox="0 0 ${W} ${Ht}" role="group" aria-label="Albero degli eventi di ${esc(Motore.nome(S.I, cat))}">${g}</svg>`, tk, x };
}
/** Intervallo di tempo dell'albero per la categoria (resta finché non cambia categoria). */
function intervalloAlbero(cat) {
  if (S.alb.cat !== cat || !S.alb.da) {
    const ss = Motore.storieDi(S.I, cat), prima = ss.length ? ss[ss.length - 1].p : null;
    [S.alb.da, S.alb.a] = Motore.intervallo(S.alb.scala, prima, S.D.adesso, S.D.par);
    S.alb.cat = cat;
  }
  return [S.alb.da, S.alb.a];
}
function riempiAlberi() {
  const box = document.getElementById('albero');
  if (!box || !box.querySelector('.al-tr')) return;
  const cat = categoriaAlbero(), righe = righeAlbero(cat), [da, a] = intervalloAlbero(cat), v = S.vista || S.rotta;
  const tr = box.querySelector('.al-tr'), W = Math.max(200, tr.clientWidth || 600), sel = nodoAperto();
  const { svg, tk, x } = alberoSvg({ righe, da, a, W, RH: 32, sel: sel && sel.tipo === 'sotto' ? sel.id : null, selStoria: v.nome === 'storia' ? v.id : null, cat });
  tr.innerHTML = svg;
  box.querySelector('.al-et').innerHTML = righe.map(r => rigaAlbero(r, sel)).join('');
  box.querySelector('.al-tk').innerHTML = tk.filter(t => t.et).map(t => `<span style="left:${x(t.t)}px">${t.et}</span>`).join('');
  const y1 = new Date(da).getFullYear(), y2 = new Date(a).getFullYear();
  box.querySelector('.al-anno').textContent = y1 === y2 ? y2 : `${y1}-${y2}`;
}
/** Linea del tempo della sola vicenda (telefono, punto 59). */
function lineaSotto(id) {
  const ss = Motore.storieDi(S.I, id);
  if (!ss.length) return '';
  const prima = ss[ss.length - 1].p, [da, a] = Motore.intervallo('adatta', prima, S.D.adesso, S.D.par);
  const { svg, tk, x } = alberoSvg({ righe: [{ tipo: 'ev', id, nome: '', ss, liv: 0 }], da, a, W: 326, RH: 40, sel: id, cat: Motore.categoria(S.I, id) });
  return `<section class="carta linea-sotto solo-tel" aria-label="Linea del tempo"><div class="ls-testa"><strong>Linea del tempo</strong><span class="spinta"></span><span class="mono mu">${new Date(a).getFullYear()}</span></div>${svg}<div class="ls-asse">${tk.filter(t => t.et).map(t => `<span style="left:${x(t.t)}px">${t.et}</span>`).join('')}</div></section>`;
}
/** Albero della categoria sul telefono: scorre di lato, etichette sopra le corsie. */
function alberoTelefono(cat) {
  const righe = righeAlbero(cat);
  if (righe.length < 2) return '';
  const ss = Motore.storieDi(S.I, cat), [da, a] = Motore.intervallo('adatta', ss.length ? ss[ss.length - 1].p : null, S.D.adesso, S.D.par);
  const W = 640, { svg, tk, x } = alberoSvg({ righe, da, a, W, RH: 36, etichette: true, cat });
  return `<section class="carta al-tel solo-tel" aria-label="Albero degli eventi"><div class="ls-testa"><strong>${ico('ramo', 15)}Albero degli eventi</strong><span class="spinta"></span><span class="mono mu">scorri</span></div><div class="al-tel-scorri">${svg}<div class="ls-asse" style="width:${W}px">${tk.filter(t => t.et).map(t => `<span style="left:${x(t.t)}px">${t.et}</span>`).join('')}</div></div></section>`;
}
