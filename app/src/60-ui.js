/* 60-ui: schermate. Ogni vista restituisce HTML; le azioni passano da data-az (80-app). */

const infoBtn = (k, etichetta) => `<button type="button" class="btn-i" data-az="info" data-id="${k}" aria-label="Informazioni: ${esc(etichetta)}" aria-expanded="false">${ico('info', 20)}</button>`;
const titoloSchermata = (t, extra = '') => `<div class="sch-testa"><h1>${esc(t)}</h1>${extra}</div>`;
const lingua = l => (l || 'it').toUpperCase();

/** Chip di un nodo (categoria a colori). modo: incerta tratteggiata. */
function chipNodo(id, opz = {}) {
  const I = S.I, cat = Motore.categoria(I, id), k = (CATEGORIE[cat] || CATEGORIE.societa).k;
  const testo = opz.lungo ? `${Motore.nome(I, cat)} › ${Motore.nome(I, id)}` : Motore.nome(I, id);
  return `<span class="chip k${k}${opz.incerta ? ' incerta' : ''}">${opz.icona === false ? '' : ico((CATEGORIE[cat] || CATEGORIE.societa).ico, 13)}<span class="ell">${esc(testo)}${opz.incerta ? ', poco sicura' : ''}</span></span>`;
}
function titoloStoriaHtml(s, tag = 'span', cls = '') {
  const t = Motore.titolo(S.I, s);
  return `<${tag} class="${cls}" lang="${t.l}">${esc(t.t)}</${tag}>`;
}
const microAzioni = (sid, nid) =>
  `<span class="micro"><button type="button" class="btn-micro" data-az="giusto" data-id="${sid}" data-x="${nid}" aria-label="Giusto: la storia sta bene qui">${ico('spunta', 16)}</button><button type="button" class="btn-micro" data-az="sposta" data-id="${sid}" data-x="${nid}" aria-label="Sposta in un'altra vicenda">${ico('sposta', 16)}</button></span>`;

const stellaBtn = (id, px = 18, cls = 'btn-icona') => { const st = Motore.stella(S.I, id); return `<button type="button" class="${cls}${st ? ' tx-o' : ''}" data-az="stella" data-id="${id}" aria-pressed="${st}" aria-label="${st ? 'Togli dai preferiti' : 'Aggiungi ai preferiti'}">${ico('stella', px, st ? 'pieno' : '')}</button>`; };

/** Assegnazioni senza i genitori di un'altra assegnazione della stessa storia (si mostra la vicenda più precisa). */
function specifici(dove) {
  const vere = dove.filter(a => a.m !== 'sciolta');
  const genitori = new Set(vere.flatMap(a => Motore.antenati(S.I, a.id)));
  return vere.filter(a => !genitori.has(a.id));
}
/** Riga di una storia nelle liste (Ultime storie, Elenco completo). */
function rigaStoria(s, ctx, opz = {}) {
  const I = S.I;
  const dove = Motore.doveSta(I, s.id);
  const sotto = ctx ? new Set([Motore.nodo(I, ctx).id, ...Motore.discendenti(I, Motore.nodo(I, ctx).id)]) : null;
  const piuPrecisi = specifici(dove);
  const chips = piuPrecisi.map(a => {
    const qui = !sotto || sotto.has(a.id);
    const inc = a.m === 'incerta';
    return chipNodo(a.id, { lungo: !qui, incerta: inc, icona: !opz.compatta }) + (inc && qui ? microAzioni(s.id, a.id) : '');
  }).join('');
  return `<li><a class="rg-storia" href="#/storia/${s.id}${ctx ? '/' + ctx : ''}" draggable="true" data-trascina="${s.id}" data-ctx="${ctx || ''}">` +
    `<span class="rg-data mono">${opz.breve ? dataBreve(s.p) : data(s.p)}</span><span class="rg-corpo">${titoloStoriaHtml(s, 'span', 'rg-tit')}<span class="rg-chips">${chips}</span></span>` +
    `<span class="rg-conta mu" aria-label="${plurale(Motore.fontiVisibili(I, s), 'fonte', 'fonti')}">${ico('storia', 13)}${Motore.fontiVisibili(I, s)}</span></a>${stellaBtn(s.id, 16)}</li>`;
}

// ---------- Prima pagina (già Oggi, mock 02) ----------
/** Scheda della prima pagina: titolo di oggi, filo dei 30 giorni, giorno della vicenda, tappa precedente. La forma (apertura, spalla, breve) la dà il CSS. */
function cartaOggi(c, forma = '') {
  const I = S.I, su = Motore.antenati(I, c.id), nome = Motore.nome(I, c.id), tit = Motore.titolo(I, c.s).t;
  const uguale = tit.startsWith(nome.replace(/…$/, ''));  // le vicende appena nate prendono il nome dal titolo: non si ripete
  return `<a class="carta oggi-carta r${c.liv} ${forma}" href="#/nodo/${c.id}"><span class="oc-testa">${quadratino(su[0], 24)}${uguale ? '' : `<strong class="ell">${esc(nome)}</strong>`}<span class="ell mu">${esc(su.slice(uguale ? 0 : 1).map(x => Motore.nome(I, x)).join(' › '))}</span>${Motore.stella(I, c.id) ? `<span class="tx-o oc-stella" aria-label="Preferito">${ico('stella', 13, 'pieno')}</span>` : ''}</span>` +
    `${titoloStoriaHtml(c.s, 'span', 'oc-tit')}${filo(c.id, 'settimane')}<span class="oc-meta mu"><span>${ico('orologio', 13)}<span class="mono">${quando(c.s.u, S.D.adesso)}</span></span><span>${ico('notizia', 13)}${plurale(Motore.fontiVisibili(I, c.s), 'fonte', 'fonti')}</span>${c.giorno > 1 ? `<span>${ico('calendario', 13)}giorno ${c.giorno}</span>` : ''}${c.quante > 1 ? `<span>${ico('storia', 13)}${c.quante} storie nuove</span>` : ''}${c.sez === 'muove' ? '' : `<span class="oc-sez">${c.sez === 'nuove' ? 'nuova' : 'ripresa'}</span>`}</span>` +
    (forma === 'pp-apre' ? c.prime.slice(-S.D.par.prima.tappe_apertura).reverse() : c.prima ? [c.prima] : []).map(x => `<span class="oc-prima mu"><span class="mono">${dataBreve(x.d)}</span><span class="ell">${esc(Motore.titoloTappa(I, x).t)}</span></span>`).join('') + '</a>';
}
function vistaOggi() {
  const I = S.I, o = Motore.oggi(I, S.rif);
  let html = `<div class="sch-testa"><h1>Prima pagina</h1><span class="spinta"></span><span class="mono mu">${dataGiorno(S.D.adesso)}</span></div><div class="riga-frase"><p class="frase">${esc(o.frase)}</p>${segmenti('prima', [['tutto', 'Tutto'], ['seguiti', 'Seguiti']], S.D.imp.prima === 'seguiti' ? 'seguiti' : 'tutto', 'Cosa mostra la prima pagina')}${S.D.storie.size ? `<button type="button" class="btn-t" data-az="letti-tutto">${ico('letti', 15)}Segna tutto come letto</button>` : ''}</div>`;
  if (S.errore) html += `<p class="avviso-err" role="status">${esc(S.errore)}</p>`;
  if (!S.D.storie.size) html += `<p class="vuoto">${S.aggiornando ? 'Sto scaricando le prime storie…' : 'Ancora nessuna storia sul dispositivo. Tocca l\'ora in alto per aggiornare.'}</p>`;
  // sul telefono le tre sezioni; sul computer un'apertura con due titoli sotto, le spalle e una fascia per categoria, sempre per rilevanza
  const viste = new Set(), tutte = o.carte.filter(c => !viste.has(c.s.id) && viste.add(c.s.id));  // una storia in due vicende fa un titolo solo
  const pp = S.D.par.prima, alto = largo() ? tutte.slice(0, 1 + pp.spalle + pp.sotto) : [], resto = tutte.slice(alto.length);
  const gruppi = largo() ? [...new Set(resto.map(c => c.cat))].map(k => [k, quadratino(k, 20) + esc(Motore.nome(I, k)), pp.per_fascia]) :
    [['muove', 'Si muove'], ['nuove', 'Nuove'], ['riprese', 'Riprese dopo una pausa']].map(g => [...g, S.D.par.oggi.per_sezione]);
  if (alto.length) html += `<div class="pp-alto"><div>${cartaOggi(alto[0], 'pp-apre')}<div class="pp-fascia">${alto.slice(1 + pp.spalle).map(c => cartaOggi(c)).join('')}</div></div><div class="pp-spalle">${alto.slice(1, 1 + pp.spalle).map(c => cartaOggi(c, 'pp-spalla')).join('')}</div></div>`;
  for (const [k, t, n] of gruppi) {
    const carte = resto.filter(c => (largo() ? c.cat : c.sez) === k), quante = S.oggiTutte.has(k) ? carte.length : n;
    if (!carte.length) continue;
    html += `<h2 class="sezione">${t}<span class="mono">${carte.length}</span></h2><div class="pp-fascia">${carte.slice(0, quante).map(c => cartaOggi(c)).join('')}</div>` +
      (carte.length > quante ? `<button type="button" class="btn-bordo" data-az="oggi-tutte" data-id="${k}">${ico('giu', 16)}Mostra le altre ${carte.length - quante}</button>` : '');
  }
  const copia = S.D.scelte.ultimaCopia;
  if (S.D.storie.size && (!copia || giorniFra(copia, S.D.adesso) > S.D.par.giorni_promemoria_copia)) {
    html += `<a class="evento promemoria" href="#/dati">${ico('scarica', 18)}<span>${copia ? `L'ultima copia di sicurezza è del ${data(copia)}.` : 'Non hai ancora una copia di sicurezza.'} Conviene farne una.</span></a>`;
  }
  return html;
}

// ---------- Preferiti (mock 05) ----------
function vistaPreferiti() {
  const I = S.I, v = S.vistaPref;
  const nodi = S.D.scelte.stelle.filter(id => S.D.nodi.has(id) && I.genDi.has(Motore.nodo(I, id).id));
  const storie = S.D.scelte.stelle.map(id => S.D.storie.get(id)).filter(Boolean).sort((a, b) => b.p.localeCompare(a.p));
  let html = titoloSchermata('Preferiti', infoBtn('preferiti', 'Preferiti')) +
    `<div class="segmenti" role="group" aria-label="Mostra">${[['tutti', 'Tutti'], ['filoni', 'Vicende'], ['storie', 'Storie']].map(([k, t]) => `<button type="button" data-az="pref" data-id="${k}" aria-pressed="${v === k}">${t}</button>`).join('')}</div>`;
  if (v !== 'storie') {
    html += '<h2 class="sezione">Vicende e filoni</h2>' + (nodi.length ? nodi.map(id => {
      const u = Motore.ultima(I, id), cat = Motore.categoria(I, id);
      return `<a class="carta pref-filone" href="#/nodo/${id}"><span class="tx-o">${ico('stella', 16, 'pieno')}</span><span class="pf-corpo"><strong class="serif">${esc(Motore.nome(I, id))}</strong><span class="mu pf-meta">${quadratino(cat, 22)}<span class="ell">${esc(percorsoNodo(id).join(' › '))}${u ? ' - ' + data(u) : ''}</span></span></span></a>`;
    }).join('') : '<p class="vuoto">Tocca la stella su una vicenda o un filone per tenerli qui.</p>');
  }
  if (v !== 'filoni') {
    html += '<h2 class="sezione">Storie</h2>' + (storie.length ? '<ul class="carta lista">' + storie.map(s => {
      const dove = Motore.doveSta(I, s.id)[0];
      const seg = Motore.doveSta(I, s.id).some(a => Motore.seguito(I, a.id));
      const perc = dove ? [Motore.antenati(I, dove.id).slice(-1).map(a => Motore.nome(I, a))[0], Motore.nome(I, dove.id)].filter(Boolean).join(' › ') : '';
      return `<li><a class="pref-storia" href="#/storia/${s.id}${dove ? '/' + dove.id : ''}"><span class="tx-o">${ico('stella', 15, 'pieno')}</span><span class="pf-corpo">${titoloStoriaHtml(s, 'span', 'serif pf-tit')}<span class="mu pf-meta">${dove ? quadratino(Motore.categoria(I, dove.id), 22) : ''}<span class="ell">${perc ? esc(perc) + ' - ' : ''}${data(s.p)}</span>${seg ? '' : '<span class="etichetta e-a">non seguita</span>'}</span></span></a></li>`;
    }).join('') + '</ul>' : '<p class="vuoto">Tocca la stella su una storia per tenerla qui.</p>');
  }
  return html;
}

// ---------- Cerca: ricerca, vicende nate oggi, tutte le categorie (mock 04) ----------
function vistaCerca() {
  const I = S.I;
  let html = titoloSchermata('Cerca', infoBtn('cerca', 'Cerca')) +
    `<label class="ricerca">${ico('cerca', 20)}<input type="search" id="cerca" placeholder="Cerca vicende, storie, luoghi" aria-label="Cerca vicende, storie, luoghi" value="${esc(S.q)}" autocomplete="off"></label>`;
  if (S.q.trim().length >= 2) return html + `<div id="risultati">${risultati()}</div>`;
  const ieri = S.D.adesso - 86400000;
  const nati = [...I.genDi.keys()].map(id => S.D.nodi.get(id)).filter(n => n.tipo === 'sotto' && n.nato && new Date(n.nato) > ieri);
  if (nati.length) {
    html += '<h2 class="sezione">Nate oggi</h2>' + nati.map(n => {
      const cat = Motore.categoria(I, n.id), seg = Motore.seguito(I, n.id), stella = Motore.stella(I, n.id);
      return `<div class="carta nato"><a href="#/nodo/${n.id}" class="nato-link">${quadratino(cat, 38)}<span><strong class="serif">${esc(Motore.nome(I, n.id))}</strong><span class="mu">${esc(percorsoNodo(n.id).join(' › '))} - ${plurale(Motore.storieDi(I, n.id).length, 'storia', 'storie')}</span></span></a>` +
        `<button type="button" class="btn-icona${stella ? ' tx-o' : ''}" data-az="stella" data-id="${n.id}" aria-pressed="${stella}" aria-label="${stella ? 'Togli dai preferiti' : 'Aggiungi ai preferiti'}">${ico('stella', 20, stella ? 'pieno' : '')}</button>` +
        (seg ? `<span class="seguito">${ico('spunta', 16)}<span class="par">seguita</span></span>` : `<button type="button" class="btn-segui" data-az="segui" data-id="${n.id}">${ico('piu', 16)}<span class="par">Segui</span></button>`) + '</div>';
    }).join('');
  }
  html += '<h2 class="sezione">Categorie</h2><div class="carta lista">';
  for (const cat of Motore.figli(I, null)) {
    const c = Motore.conteggi(I, cat.id), st = Motore.statoSegui(I, cat.id);
    html += `<div class="cat-riga"><a href="#/nodo/${cat.id}" class="cat-link">${quadratino(cat.id, 38)}<span><strong>${esc(cat.nome)}</strong><span class="mu">${plurale(c.filoni, 'filone', 'filoni')} - ${plurale(c.sotto, 'vicenda', 'vicende')}</span></span></a>` +
      (st === 'seguita' ? `<span class="seguito">${ico('spunta', 16)}seguita</span>` : st === 'in parte' ? '<span class="mu">in parte</span>' : `<button type="button" class="btn-segui" data-az="segui" data-id="${cat.id}">${ico('piu', 16)}Segui</button>`) + '</div>';
  }
  return html + '</div>';
}
function risultati() {
  const I = S.I, r = Motore.cerca(I, S.q);
  if (!r.nodi.length && !r.storie.length) return '<p class="vuoto">Nessun risultato.</p>';
  let html = '';
  if (r.nodi.length) html += '<h2 class="sezione">Vicende e filoni</h2><div class="carta lista">' + r.nodi.map(id => `<a class="cerca-riga" href="#/nodo/${id}">${quadratino(Motore.categoria(I, id), 28)}<span><strong>${esc(Motore.nome(I, id))}</strong><span class="mu">${esc(percorsoNodo(id).join(' › '))}</span></span></a>`).join('') + '</div>';
  if (r.storie.length) html += '<h2 class="sezione">Storie</h2><ul class="carta lista">' + r.storie.map(s => rigaStoria(s, null)).join('') + '</ul>';
  return html;
}

// ---------- Legenda dell'albero degli eventi ----------
function legenda() {
  return `<strong>Come leggere l'albero degli eventi</strong>
  <span class="lg"><i class="lg-p"></i>Una storia; più è grande, più fonti la raccontano</span>
  <span class="lg"><i class="lg-ramo"></i>Una vicenda che nasce dal suo filone; sopra la linea i titoli delle sue tappe</span>
  <span class="lg"><b class="mono">5 di 44</b>Si vedono le vicende più coperte; un clic le mostra tutte</span>
  <span class="lg"><i class="lg-p cavo"></i>La storia sta anche in altre vicende</span>
  <span class="lg"><i class="lg-p tratt"></i>Messa qui in automatico, poco sicura</span>`;
}

/** Sul computer: frecce per il nodo precedente e successivo nell'ordine dell'albero. */
const frecce = () => `<span class="nd-frecce">${[[-1, 'indietro', 'precedente'], [1, 'avanti', 'successivo']].map(([k, i, t]) => `<button type="button" class="btn-p" data-az="vicino" data-id="${k}" aria-label="Nodo ${t}" title="Nodo ${t}">${ico(i, 15)}</button>`).join('')}</span>`;
/** Percorso del nodo, con i collegamenti ai livelli sopra. */
const percorsoHtml = id => `<nav class="nd-perc mu" aria-label="Percorso">${quadratino(Motore.categoria(S.I, id), 22)}${Motore.antenati(S.I, id).map(a => `<a href="#/nodo/${a}">${esc(Motore.nome(S.I, a))}</a>`).join('<span aria-hidden="true">›</span>')}</nav>`;

// ---------- Nodo: categoria, filone, vicenda ----------
/** Storie raggruppate per giorno, con ora, fonti e traduzione (punto 63). */
function storiePerGiorno(storie, n) {
  const I = S.I;
  let giorno = '', li = '';
  storie.forEach((s, i) => {
    const g = data(s.p);
    if (g !== giorno) { li += `<li class="vt-giorno mono">${g}</li>`; giorno = g; }
    const a = Motore.assegnazione(I, s.id, n.id) || {};
    const altri = specifici(Motore.doveSta(I, s.id)).length > 1;
    const nn = Motore.notizieVisibili(I, s), t = Motore.titolo(I, s);
    const fonti = [...new Set(nn.map(x => Motore.fonteNome(I, x.f)))].join(', ');
    li += `<li class="vt-voce${a.m === 'incerta' ? ' incerta' : ''}"><span class="vt-p${i === 0 ? ' ultimo' : ''}${altri ? ' cavo' : ''}${a.m === 'incerta' ? ' tratt' : ''}" aria-hidden="true"></span><a href="#/storia/${s.id}/${n.id}" draggable="true" data-trascina="${s.id}" data-ctx="${n.id}">${titoloStoriaHtml(s, 'span', i === 0 ? 'vt-tit forte' : 'vt-tit')}<span class="vt-sotto mu">${esc(fonti)}${t.tradotto ? ` <span class="lingua tradotta">${lingua(t.tradotto)} tradotto</span>` : ''}</span>${a.m === 'incerta' ? '<span class="sr">Messa qui in automatico, poco sicura</span>' : ''}</a><span class="mono mu vt-ora">${ora(s.p)}</span>${a.m === 'incerta' ? microAzioni(s.id, n.id) : ''}${stellaBtn(s.id, 16)}</li>`;
  });
  return li;
}
function metaNodo(id) {
  const I = S.I, c = Motore.conteggi(I, id), u = Motore.ultima(I, id), figli = Motore.figli(I, id).filter(f => f.tipo === 'sotto');
  return `<div class="meta mu">${figli.length ? `<span>${ico('ramo', 14)}${plurale(figli.length, 'vicenda', 'vicende')}</span>` : ''}<span>${ico('storia', 14)}${plurale(c.storie, 'storia', 'storie')}</span><span>${ico('notizia', 14)}${plurale(c.fonti, 'fonte', 'fonti')}</span>${c.dal ? `<span>${ico('calendario', 14)}dal ${data(c.dal)}</span>` : ''}${u ? `<span>${ico('orologio', 14)}ultima ${quandoGiorno(u, S.D.adesso)} alle ${ora(u)}</span>` : ''}</div>`;
}
/** Cosa è arrivato dall'ultima visita (S.visite: ultima visita prima di questa). */
function dallaVisita(id) {
  const v = S.visite.get(id), dopo = l => l.filter(d => v && dt(d) > dt(v)).length;
  const k = dopo(Motore.tappe(S.I, id).map(x => x.d)), s = dopo(Motore.storieDi(S.I, id, false).map(x => x.u));
  return k || s ? `<p class="nd-visita">${ico('letti', 15)}Dall'ultima visita ${k ? plurale(k, 'tappa nuova', 'tappe nuove') : plurale(s, 'storia nuova', 'storie nuove')}</p>` : '';
}
/** Una tappa: porta alla sua storia, se è ancora sul dispositivo; un antefatto porta all'articolo. */
function tappaHtml(x, nid, cls) {
  if (x.u) return `<a href="${esc(x.u)}" target="_blank" rel="noopener noreferrer"><span class="${cls}">${esc(x.t)}</span><span class="vt-sotto mu">${esc(Motore.fonteNome(S.I, x.f))} ${ico('esterno', 12)}</span></a>`;
  const t = Motore.titoloTappa(S.I, x), corpo = `<span class="${cls}" lang="${t.l}">${esc(t.t)}</span><span class="vt-sotto mu">${plurale(x.nf, 'fonte', 'fonti')}${t.tradotto ? ` <span class="lingua tradotta">${lingua(t.tradotto)} tradotto</span>` : ''}</span>`;
  return x.s ? `<a href="#/storia/${x.id}/${nid}">${corpo}</a>` : `<span class="vt-ferma">${corpo}</span>`;
}
/** Antefatti, com'è iniziata e legami con le altre vicende (mai "causa": sono antefatti e collegamenti calcolati). */
function antefatti(id) {
  const I = S.I, tt = Motore.tappe(I, id), prima = Motore.antefatti(I, id), voci = [];
  if (prima.length) voci.push(`<div class="ant"><h2>Antefatti</h2>${prima.map(x => `<span class="mono mu">${data(x.d)}</span>${tappaHtml(x, id, 'ant-t')}`).join('')}</div>`);
  if (tt.length > 1) voci.push(`<div class="ant"><h2>Com'è iniziata</h2><span class="mono mu">${data(tt[0].d)}</span>${tappaHtml(tt[0], id, 'ant-t')}</div>`);
  for (const [tipo, t] of [['da', 'Da dove viene'], ['a', 'Cosa ne è nato'], ['con', 'Collegate']]) {
    const ll = Motore.legami(I, id, tipo);
    if (ll.length) voci.push(`<div class="ant"><h2>${t}</h2>${ll.map(l => `<a class="ant-v" href="#/nodo/${l.id}">${quadratino(Motore.categoria(I, l.id), 20)}<span class="ell">${esc(Motore.nome(I, l.id))}</span><span class="mono mu">${dataBreve(l.d)}</span></a>`).join('')}</div>`);
  }
  return voci.length ? `<section class="antefatti" aria-label="Antefatti e collegamenti">${voci.join('')}</section>` : '';
}
/** I tre tempi della vicenda: storie delle ultime 72 ore, storie dei 30 giorni, racconto (antefatti e tappe, dal primo a oggi). */
function treTempi(n) {
  const I = S.I, f = S.D.imp.scala, tutte = Motore.storieDi(I, n.id), primo = Dati.primoGiorno(S.meta);
  let voci;
  if (f === 'mesi') voci = Motore.racconto(I, n.id).map((x, i, tt) => `<li class="vt-giorno mono">${data(x.d)}</li><li class="vt-voce"><span class="vt-p${i < tt.length - 1 ? '' : ' ultimo'}" aria-hidden="true"></span>${tappaHtml(x, n.id, i < tt.length - 1 ? 'vt-tit' : 'vt-tit forte')}</li>`).join('');
  else voci = storiePerGiorno(tutte.filter(s => dt(s.u) >= S.D.adesso - S.D.par.finestre[f] * GIORNO_MS).slice(0, S.D.par.ultime_storie), n);
  const tempo = filo(n.id, f, true);
  return `<div class="sez-testa"><h2>${f === 'mesi' ? 'Racconto' : 'Storie'}</h2>${segmenti('scala', FINESTRE, f, 'Finestra di tempo')}<a class="link-o" href="#/elenco/${n.id}">${ico('elenco', 16)}<span>Elenco completo<span class="solo-pc"> (${tutte.length})</span></span></a></div>` +
    (tempo ? `<div class="carta linea-sotto solo-tel">${tempo}</div>` : '') +
    `<ol class="carta verticale">${voci || `<li class="vuoto">${f === 'oggi' ? 'Niente nelle ultime 72 ore.' : 'Nessuna storia negli ultimi 30 giorni: guarda Mesi e anni.'}</li>`}</ol>` +
    (primo && n.nato && n.nato.slice(0, 10) < primo ? `<p class="el-vecchie mu">Le storie prima del ${dataBreve(primo)} ${primo.slice(0, 4)} non sono ancora sul dispositivo.<button type="button" class="btn-testo" data-az="vecchie" data-id="${n.id}">Scaricale</button></p>` : '');
}
function vistaNodo(id) {
  const I = S.I, n = Motore.nodo(I, id);
  if (!n || !I.genDi.has(n.id)) return '<p class="vuoto">Questa vicenda non c\'è più.</p>';
  if (n.tipo !== 'sotto') return vistaRamo(n);
  const stella = Motore.stella(I, n.id), seg = Motore.seguito(I, n.id);
  let html = `<div class="nd-testa"><div class="nd-tit"><div class="nd-guida solo-pc">${frecce()}${percorsoHtml(n.id)}</div><h1 class="nd-nome">${esc(Motore.nome(I, n.id))}</h1>${metaNodo(n.id)}${dallaVisita(n.id)}</div>` +
    `<div class="nd-azioni solo-pc"><button type="button" class="btn-quad${stella ? ' tx-o' : ''}" data-az="stella" data-id="${n.id}" aria-pressed="${stella}" aria-label="${stella ? 'Togli dai preferiti' : 'Aggiungi ai preferiti'}">${ico('stella', 18, stella ? 'pieno' : '')}</button>` +
    `<button type="button" class="btn-bordo" data-az="segui" data-id="${n.id}" aria-pressed="${seg}">${seg ? ico('spunta', 16) + 'Seguita' : ico('piu', 16) + 'Segui'}</button><button type="button" class="btn-quad" data-az="menu" data-id="${n.id}" aria-label="Altre azioni">${ico('altro', 18)}</button></div></div>`;
  html += antefatti(n.id) + treTempi(n);
  const nota = S.D.scelte.note[n.id] || '';
  html += nota || S.notaAperta === n.id ? `<div class="carta stato-carta col"><label class="nota-et mu" for="nota">${ico('matita', 14)}La mia nota</label><textarea id="nota" rows="2" data-nota="${n.id}" placeholder="Scrivi qui cosa vuoi ricordare">${esc(nota)}</textarea></div>`
    : `<button type="button" class="btn-testo nota-btn" data-az="nota" data-id="${n.id}">${ico('matita', 14)}Aggiungi una nota</button>`;
  if ((n.fuso_da || []).length) html += `<div class="unito">${ico('unisci', 16)}<span>Unita in automatico da:</span>${n.fuso_da.filter(f => !(S.D.scelte.separati || []).some(x => x[0] === n.id && x[1] === f.id)).map(f => `<span class="chip-v">${esc(f.nome)}</span><button type="button" class="btn-testo" data-az="separa" data-id="${n.id}" data-x="${f.id}" aria-label="Separa ${esc(f.nome)}">${ico('separa', 15)}Separa</button>`).join('')}</div>`;
  if (n.separato) html += `<div class="unito">${ico('separa', 16)}<span>Separata su questo dispositivo.</span></div>`;
  const parole = S.D.scelte.parole[n.id] || n.parole || [];
  html += `<section class="parole" aria-label="Parole della vicenda"><div class="sez-testa"><h2 class="piccolo-tit">${ico('cancelletto', 16)}Parole della vicenda${infoBtn('parole', 'Parole della vicenda')}</h2><button type="button" class="btn-testo" data-az="parole" data-id="${n.id}">Modifica</button></div><div class="chips">${parole.map(p => `<span class="parola">${esc(p)}</span>`).join('')}</div></section>`;
  return html;
}
function vistaRamo(n) {
  const I = S.I, cat = Motore.categoria(I, n.id), seg = Motore.statoSegui(I, n.id), c = Motore.conteggi(I, n.id);
  const stella = Motore.stella(I, n.id);
  let html = `<div class="nd-testa"><div class="nd-tit"><div class="nd-guida solo-pc">${frecce()}${n.tipo === 'filone' ? percorsoHtml(n.id) : ''}</div><h1 class="nd-nome">${n.tipo === 'categoria' ? quadratino(cat, 34) : ''}${esc(Motore.nome(I, n.id))}</h1><div class="meta mu">${n.tipo === 'categoria' ? `<span>${ico('ramo', 14)}${plurale(c.filoni, 'filone', 'filoni')}</span>` : ''}<span>${plurale(c.sotto, 'vicenda', 'vicende')}</span><span>${ico('storia', 14)}${plurale(c.storie, 'storia', 'storie')}</span></div></div>` +
    `<div class="nd-azioni solo-pc">${n.tipo === 'filone' ? `<button type="button" class="btn-quad${stella ? ' tx-o' : ''}" data-az="stella" data-id="${n.id}" aria-pressed="${stella}" aria-label="${stella ? 'Togli dai preferiti' : 'Aggiungi ai preferiti'}">${ico('stella', 18, stella ? 'pieno' : '')}</button>` : ''}<button type="button" class="btn-bordo" data-az="segui" data-id="${n.id}" aria-pressed="${seg !== 'no'}">${seg === 'seguita' ? ico('spunta', 16) + (n.tipo === 'filone' ? 'Seguito' : 'Seguita') : seg === 'in parte' ? 'In parte' : ico('piu', 16) + 'Segui'}</button></div></div>`;
  if (n.tipo === 'categoria') html += alberoTelefono(cat);
  const gruppi = n.tipo === 'categoria' ? Motore.figli(I, n.id) : [n];
  for (const f of gruppi) {
    const sotto = Motore.figli(I, f.id).filter(x => x.tipo === 'sotto').sort((a, b) => (Motore.ultima(I, b.id) || '').localeCompare(Motore.ultima(I, a.id) || ''));
    const sciolte = Motore.storieDi(I, f.id, false);
    if (n.tipo === 'categoria' && !sotto.length && !sciolte.length) continue;
    const sf = Motore.statoSegui(I, f.id);
    html += '<section class="carta ramo-carta">' + (n.tipo === 'categoria' ? `<div class="ramo-testa"><a href="#/nodo/${f.id}">${ico('ramo', 17)}<strong>${esc(Motore.nome(I, f.id))}</strong></a><span class="spinta"></span><button type="button" class="btn-segui piccolo" data-az="segui" data-id="${f.id}" aria-pressed="${sf !== 'no'}">${sf === 'no' ? ico('piu', 14) + 'Segui' : ico('spunta', 14) + 'Seguito'}</button></div>` : '');
    html += sotto.map(x => { const ult = Motore.storieDi(I, x.id)[0]; return `<a class="sg-riga ramo-riga" href="#/nodo/${x.id}"><span class="rr-corpo"><span class="ell rr-nome">${esc(Motore.nome(I, x.id))}</span>${ult ? `<span class="ell mu rr-ult serif">${esc(Motore.titolo(I, ult).t)}</span>` : ''}</span>${Motore.seguito(I, x.id) ? '' : '<span class="etichetta e-a">non seguita</span>'}<span class="spinta"></span>${destraNodo(x.id)}</a>`; }).join('');
    if (sciolte.length && n.tipo === 'filone') html += `<h2 class="sezione">Storie sciolte</h2><ul class="lista storie-lista">${sciolte.slice(0, 30).map(s => rigaStoria(s, f.id)).join('')}</ul>`;
    else if (sciolte.length) html += `<a class="sg-riga mu" href="#/nodo/${f.id}">${plurale(sciolte.length, 'storia sciolta', 'storie sciolte')}</a>`;
    if (!sotto.length && !sciolte.length) html += '<p class="vuoto">Ancora nessuna storia.</p>';
    html += '</section>';
  }
  return html;
}

// ---------- Elenco completo (mock 09) ----------
function vistaElenco(id) {
  const I = S.I, n = Motore.nodo(I, id);
  if (!n) return '';
  const storie = Motore.storieDi(I, n.id);
  const notizie = storie.flatMap(s => Motore.notizieVisibili(I, s).map(x => ({ x, s }))).sort((a, b) => b.x.d.localeCompare(a.x.d));
  const v = S.elencoVista, voci = v === 'storie' ? storie : notizie;
  const quanti = Math.min(S.elencoQuanti, voci.length);
  const per = S.D.imp.perVolta;
  let html = `<div class="sch-testa col"><div class="solo-pc">${percorsoHtml(n.id)}</div><h1>Elenco completo</h1><span class="mu">${esc(Motore.nome(I, n.id))}, dalla più recente${Motore.figli(I, n.id).some(f => f.tipo === 'sotto') ? ', con tutte le sue vicende' : ''}</span></div>` +
    `<div class="el-comandi"><div class="segmenti chiari" role="group" aria-label="Mostra">${[['storie', 'Storie', storie.length], ['notizie', 'Notizie', notizie.length]].map(([k, t, q]) => `<button type="button" data-az="elenco-vista" data-id="${k}" aria-pressed="${v === k}">${t} <span class="mono">${q}</span></button>`).join('')}</div>` +
    `<span class="spinta"></span><span class="mu">Per volta</span><div class="segmenti chiari" role="group" aria-label="Quante per volta">${S.D.par.elenco_per_volta.map(k => `<button type="button" data-az="per-volta" data-id="${k}" aria-pressed="${per === k}">${k}</button>`).join('')}</div></div>`;
  let mese = '';
  const gruppi = [];
  voci.slice(0, quanti).forEach(o => {
    const d = new Date(v === 'storie' ? o.p : o.x.d), m = `${MESI_LUNGHI[d.getMonth()]} ${d.getFullYear()}`;
    if (m !== mese) { gruppi.push({ m, voci: [] }); mese = m; }
    gruppi[gruppi.length - 1].voci.push(o);
  });
  html += gruppi.map(g => `<h2 class="sezione">${g.m}</h2><ul class="carta lista storie-lista">${g.voci.map(o => v === 'storie' ? rigaStoria(o, n.id, { breve: true }) :
    `<li><a class="rg-storia" href="#/storia/${o.s.id}/${n.id}"><span class="rg-data mono">${dataBreve(o.x.d)}</span><span class="rg-corpo"><strong class="piccolo">${esc(Motore.fonteNome(I, o.x.f))} <span class="lingua">${lingua(o.x.l)}</span></strong><span class="rg-tit" lang="${o.x.l}">${esc(o.x.t)}</span></span></a></li>`).join('')}</ul>`).join('');
  if (!voci.length) html += '<p class="vuoto">Ancora niente qui.</p>';
  const primo = Dati.primoGiorno(S.meta);
  if (primo && n.nato && n.nato.slice(0, 10) < primo && quanti >= voci.length)
    html += `<p class="el-vecchie"><button type="button" class="btn-bordo" data-az="vecchie" data-id="${n.id}">${ico('giu', 16)}<span class="ell">Scarica le storie prima del ${dataBreve(primo)} ${primo.slice(0, 4)}</span></button></p>`;
  html += `<div class="el-piede"><span class="mono">${quanti}</span>&nbsp;di&nbsp;<span class="mono">${voci.length}</span><span class="spinta"></span>${quanti < voci.length ? `<button type="button" class="btn-ottone chiaro" data-az="altre">${ico('giu', 16)}Mostra le altre ${Math.min(per, voci.length - quanti)}</button>` : ''}</div>`;
  return html;
}

// ---------- Storia (mock 08 e colonna destra del computer) ----------
function vistaStoria(id, ctx, colonna = false) {
  const I = S.I, s = S.D.storie.get(id);
  if (!s) return '<p class="vuoto">Questa storia non è più sul dispositivo.</p>';
  const dove = specifici(Motore.doveSta(I, s.id));
  const qui = ctx && Motore.nodo(I, ctx) ? Motore.nodo(I, ctx).id : (dove[0] || {}).id;
  const nn = Motore.notizieVisibili(I, s);
  const prima = nn.find(x => x.e) || nn[0];
  const stella = Motore.stella(I, s.id);
  let html = `<div class="st-testa mono mu">${ico('calendario', 14)}Storia del ${data(s.p)}${colonna ? `<span class="spinta"></span><button type="button" class="btn-icona${stella ? ' tx-o' : ''}" data-az="stella" data-id="${s.id}" aria-pressed="${stella}" aria-label="${stella ? 'Togli dai preferiti' : 'Aggiungi ai preferiti'}">${ico('stella', 18, stella ? 'pieno' : '')}</button>${(S.vista || {}).nome === 'storia' ? `<a class="btn-icona" href="#/${S.centro}" aria-label="Chiudi la storia">${ico('chiudi', 18)}</a>` : ''}` : ''}</div>` +
    `${titoloStoriaHtml(s, 'h1', 'st-tit')}<div class="chips st-chips">${dove.map(a => chipNodo(a.id, { lungo: !colonna, incerta: a.m === 'incerta' })).join('')}<button type="button" class="chip-sposta" data-az="sposta" data-id="${s.id}" data-x="${qui || ''}">${ico('sposta', 14)}Sposta</button></div>`;
  if (prima && prima.e) {
    const est = prima.l !== 'it' && prima.it && prima.it.e && !S.D.imp.lingueOriginali.includes(prima.l) && S.D.imp.altreLingue === 'traduci' ? prima.it.e : prima.e;
    html += `<p class="st-estratto">${esc(est)}</p><p class="mu piccolo">dal feed di ${esc(Motore.fonteNome(I, prima.f))}</p>`;
  }
  html += `<h2 class="sezione">${ico('notizia', 14)}${plurale(nn.length || s.nf, 'notizia', 'notizie')}</h2>`;
  html += nn.map(x => {
    const tr = !S.D.imp.lingueOriginali.includes(x.l) && S.D.imp.altreLingue === 'traduci' && x.it && x.it.t;
    return `<article class="carta notizia"><div class="nz-testa"><strong>${esc(Motore.fonteNome(I, x.f))}</strong>${tr ? `<span class="lingua tradotta">${ico('lingue', 12)}${lingua(x.l)} tradotto</span>` : `<span class="lingua">${lingua(x.l)}</span>`}<span class="spinta"></span><span class="mono mu">${ora(x.d)}</span><a class="btn-icona tx-ot" href="${esc(x.u)}" target="_blank" rel="noopener noreferrer" aria-label="Apri l'articolo di ${esc(Motore.fonteNome(I, x.f))}">${ico('esterno', 18)}</a></div>` +
      `<p class="nz-tit" lang="${tr ? 'it' : x.l}">${esc(tr ? x.it.t : x.t)}</p>${tr ? `<button type="button" class="btn-testo piccolo" data-az="originale" aria-expanded="false">Mostra il titolo originale</button><p class="nz-orig mu" lang="${x.l}" hidden>${esc(x.t)}</p>` : ''}</article>`;
  }).join('');
  if (qui) html += `<div class="st-piede"><button type="button" class="btn-bordo largo" data-az="togli" data-id="${s.id}" data-x="${qui}">${ico('meno', 18)}<span class="ell">Togli da ${esc(Motore.nome(I, qui))}</span></button>${infoBtn('togli', 'Togli da qui')}</div>`;
  return html;
}

// ---------- Impostazioni (mock 10) ----------
function vistaImpostazioni() {
  const imp = S.D.imp, attive = (S.D.fonti || []).filter(f => imp.fonti[f.id] !== false).length;
  const scelta = (az, valori, att, cls = '') => `<div class="segmenti ${cls}" role="group">${valori.map(([k, t]) => `<button type="button" data-az="${az}" data-id="${k}" aria-pressed="${String(att) === String(k)}">${t}</button>`).join('')}</div>`;
  const interruttore = (az, on, et) => `<button type="button" class="interr" role="switch" aria-checked="${on}" data-az="${az}" aria-label="${esc(et)}"><span></span></button>`;
  return titoloSchermata('Impostazioni') +
    `<section class="carta imp"><div class="imp-testa">${ico('aggiorna', 20)}<h2>Cerca nuove storie</h2><span class="spinta"></span>${infoBtn('aggiornamento', 'Aggiornamento')}</div>` +
    `<div class="pillole" role="group" aria-label="Ogni quanto">${[[15, '15 min'], [30, '30 min'], [60, '1 ora'], [180, '3 ore'], [360, '6 ore'], [0, 'a mano']].map(([k, t]) => `<button type="button" class="pill" data-az="intervallo" data-id="${k}" aria-pressed="${imp.intervallo === k}">${imp.intervallo === k ? ico('spunta', 15) : ''}${t}</button>`).join('')}</div>` +
    `<div class="imp-riga"><span>All'apertura dell'app</span><span class="spinta"></span>${interruttore('apertura', imp.aggiornaApertura, "Cerca nuove storie all'apertura")}</div></section>` +
    `<section class="carta imp"><div class="imp-testa">${ico('lingue', 20)}<h2>Lingue</h2><span class="spinta"></span>${infoBtn('lingue', 'Lingue')}</div>` +
    `<div class="imp-riga ling-riga"><span class="mu">In originale</span><span class="spinta"></span><div class="lingue" role="group" aria-label="Lingue in originale">${['it', 'en', 'fr', 'es', 'de'].map(l => `<button type="button" class="ling" data-az="lingua" data-id="${l}" aria-pressed="${imp.lingueOriginali.includes(l)}">${l.toUpperCase()}</button>`).join('')}</div></div>` +
    `<div class="imp-sotto mu">Le altre lingue</div>${scelta('altre-lingue', [['traduci', 'Traduci'], ['originale', 'Originale'], ['nascondi', 'Nascondi']], imp.altreLingue)}</section>` +
    `<section class="carta imp"><div class="imp-testa">${ico('luna', 20)}<h2>Aspetto</h2></div><div class="aspetti" role="group" aria-label="Aspetto">${ASPETTI.map(([k, t, d]) => {
      const a = k === 'auto' ? aspettoDi('auto') : k;
      return `<button type="button" class="asp" data-az="tema" data-id="${k}" aria-pressed="${imp.tema === k}"><span class="asp-s" data-aspetto="${a}">${segno(38)}</span><span class="asp-t"><strong>${t}</strong><span class="mu">${d}</span>${k === 'auto' ? '' : `<span class="asp-c" data-aspetto="${a}" aria-hidden="true">${['bg', 'v', 'vl', 'o', 'tx'].map(c => `<i style="background:var(--${c})"></i>`).join('')}</span>`}</span>${imp.tema === k ? `<span class="tx-v">${ico('spunta', 20)}</span>` : ''}</button>`;
    }).join('')}</div></section>` +
    `<section class="carta imp"><div class="imp-riga">${ico('avvio', 20)}<h2>Animazione di apertura</h2><span class="spinta"></span>${interruttore('splash', imp.splash, 'Animazione di apertura')}</div></section>` +
    `<nav class="carta lista" aria-label="Altre impostazioni"><a class="imp-link" href="#/fonti">${ico('fonte', 20)}<strong>Fonti</strong><span class="spinta"></span><span class="mu">${attive} di ${(S.D.fonti || []).length} attive</span>${ico('avanti', 18)}</a>` +
    `<a class="imp-link" href="#/guida">${ico('libro', 20)}<strong>Guida</strong><span class="spinta"></span>${ico('avanti', 18)}</a><a class="imp-link" href="#/dati">${ico('scarica', 20)}<strong>Dati e copia di sicurezza</strong><span class="spinta"></span>${ico('avanti', 18)}</a></nav>` +
    `<p class="mu piccolo centro">nodo 0.4 - by nautargo</p>`;
}

// ---------- Fonti (mock 11, con "via Google News") ----------
function vistaFonti() {
  const imp = S.D.imp, stato = S.D.fontiStato || {};
  const righe = (S.D.fonti || []).map(f => {
    const s = stato[f.id] || {}, on = imp.fonti[f.id] !== false;
    const giudizio = f.valutazione && f.valutazione.ente ? `${f.valutazione.ente}: ${f.valutazione.giudizio}` : 'non valutata';
    const sotto = s.ok === false ? `<span class="tx-r">Non risponde dalle ${ora(s.dal)}${giorniFra(s.dal, S.D.adesso) ? ' del ' + data(s.dal) : ''}, riprovo da solo</span>`
      : s.errore ? '<span class="tx-r">Un feed non risponde, riprovo da solo</span>'
      : `${esc(f.tipo)}${(f.gn || (f.feed || []).some(x => x.google)) ? ' - via Google News' : ''}${f.lingue.includes('de') ? ' - tradotta in italiano' : ''} - ${esc(giudizio)}`;
    return `<div class="fonte-riga"><div><strong>${esc(f.nome)}</strong> <span class="mono mu">${f.lingue.map(lingua).join(' ')}</span><div class="mu piccolo">${sotto}</div></div><span class="spinta"></span><button type="button" class="interr" role="switch" aria-checked="${on}" data-az="fonte" data-id="${f.id}" aria-label="${esc(f.nome)}"><span></span></button></div>`;
  }).join('');
  return titoloSchermata('Fonti', infoBtn('fonti', 'Fonti')) + `<div class="carta lista fonti">${righe || '<p class="vuoto">Le fonti arrivano con il primo aggiornamento.</p>'}</div>` +
    `<button type="button" class="btn-aggiungi" data-az="aggiungi-feed">${ico('piu', 18)}Aggiungi un feed RSS</button>`;
}

// ---------- Guida (mock 12) ----------
function vistaGuida(n) {
  if (n && CAPITOLI[n - 1]) {
    const c = CAPITOLI[n - 1];
    return `<div class="sch-testa col"><span class="mono mu">${c.n}</span><h1>${esc(c.t)}</h1></div>` + c.p.map(([t, p]) => `<section class="carta guida-par"><h2>${esc(t)}</h2><p class="serif">${esc(p)}</p></section>`).join('') +
      `<nav class="guida-nav">${n > 2 ? `<a class="link-o" href="#/guida/${n - 1}">${ico('indietro', 16)}${esc(CAPITOLI[n - 2].t)}</a>` : '<a class="link-o" href="#/guida">' + ico('indietro', 16) + 'Le parole di nodo</a>'}<span class="spinta"></span>${CAPITOLI[n] ? `<a class="link-o" href="#/guida/${n + 1}">${esc(CAPITOLI[n].t)}${ico('avanti', 16)}</a>` : ''}</nav>`;
  }
  return titoloSchermata('Guida') +
    `<section class="carta guida"><button type="button" class="guida-testa" data-az="parole-guida" aria-expanded="${S.paroleAperte}"><h2>Le parole di nodo</h2><span class="spinta"></span>${ico(S.paroleAperte ? 'su' : 'giu', 18)}</button>` +
    (S.paroleAperte ? PAROLE.map(p => `<div class="parola-guida"><span class="pg-ico">${p.ico ? ico(p.ico, 22) : '<span class="pallino grande" aria-hidden="true"></span>'}</span><div><strong>${p.p}</strong><p class="serif">${esc(p.t)}</p></div></div>`).join('') : '') + '</section>' +
    `<nav class="carta lista">${CAPITOLI.slice(1).map((c, i) => `<a class="imp-link" href="#/guida/${i + 2}"><span class="mono mu">${c.n}</span><span>${esc(c.t)}</span><span class="spinta"></span>${ico('avanti', 18)}</a>`).join('')}</nav>`;
}

// ---------- Dati e copia di sicurezza ----------
function vistaDati() {
  const ult = S.D.scelte.ultimaCopia;
  return titoloSchermata('Dati e copia di sicurezza') +
    `<section class="carta imp"><h2>Copia di sicurezza</h2><p class="serif">Scelte, note, stelle e storie salvate restano solo su questo dispositivo. ${ult ? `Ultima copia: ${data(ult)}.` : 'Non hai ancora fatto una copia.'}</p>` +
    `<div class="riga-btn"><button type="button" class="btn-bordo" data-az="esporta">${ico('scarica', 18)}Esporta</button><button type="button" class="btn-bordo" data-az="importa">${ico('carica', 18)}Importa</button><input type="file" id="file-copia" accept="application/json,.json" hidden></div></section>` +
    `<section class="carta imp"><h2>Archivio</h2><p class="serif">${plurale(S.D.storie.size, 'storia', 'storie')} e ${plurale(S.D.notizie.size, 'notizia', 'notizie')} sul dispositivo. Le storie dei rami seguiti o con stella restano per sempre, le altre ${S.D.par.giorni_storie_non_seguite} giorni.</p>` +
    `<button type="button" class="btn-bordo rosso" data-az="cancella">${ico('cestino', 18)}Cancella tutto</button></section>`;
}

// ---------- barra in basso, foglio del dettaglio e testata ----------
/** Schermate del telefono sotto il foglio del dettaglio; Oggi apre l'app e sta in cima all'albero, non nella barra. */
const BASI = { oggi: 'Prima pagina', albero: 'Albero', preferiti: 'Preferiti', cerca: 'Cerca' };
function barra() {
  return [['albero', 'ramo'], ['preferiti', 'stella'], ['cerca', 'cerca']].map(([k, i]) => `<a href="#/${k}"${S.tab === k ? ' aria-current="page"' : ''}>${ico(i, 26, S.tab === k && k === 'preferiti' ? 'pieno' : '')}<span>${BASI[k]}</span></a>`).join('');
}
/** Testa del foglio sul telefono: presa, percorso o ritorno alla vicenda, stella, Segui (se non lo è già: per smettere c'è il menu), menu, Chiudi. */
function testaFoglio(r) {
  const I = S.I, storia = r.nome === 'storia', n = storia ? contesto(r) : Motore.nodo(I, r.id), nodo = r.nome === 'nodo' && n;
  const ss = storia && n ? Motore.storieDi(I, n.id).slice().reverse() : [], i = ss.findIndex(s => s.id === r.id), seg = nodo && Motore.seguito(I, n.id);
  return `<button type="button" class="dt-presa" data-az="foglio-misura" aria-label="Altezza del dettaglio: trascina, tocca o usa le frecce su e giù"><span></span></button><div class="dt-riga">` +
    (nodo ? `<nav class="nd-perc mu" aria-label="Percorso">${Motore.antenati(I, n.id).map((a, k) => (k ? `<a class="ell" href="#/nodo/${a}">${esc(Motore.nome(I, a))}</a>` : `<a href="#/nodo/${a}" aria-label="${esc(Motore.nome(I, a))}">${quadratino(a, 24)}</a>`)).join('')}</nav>` : n ? `<a class="t-indietro" href="#/nodo/${n.id}">${ico('indietro', 20)}<span class="ell">${esc(Motore.nome(I, n.id))}</span></a>` : '') + '<span class="spinta"></span>' +
    (i >= 0 ? `<span class="mono mu">${i + 1} di ${ss.length}</span>` : '') +
    (nodo && n.tipo !== 'categoria' || storia && S.D.storie.has(r.id) ? stellaBtn(nodo ? n.id : r.id, 20) : '') +
    (nodo ? `${seg ? '' : `<button type="button" class="btn-icona" data-az="segui" data-id="${n.id}" aria-label="Segui">${ico('piu', 20)}</button>`}<button type="button" class="btn-icona" data-az="menu" data-id="${n.id}" aria-label="Altre azioni">${ico('altro', 20)}</button>`
      : storia ? `<button type="button" class="btn-icona" data-az="menu-storia" data-id="${r.id}" data-x="${n ? n.id : ''}" aria-label="Altre azioni">${ico('altro', 20)}</button>` : '') +
    `<a class="btn-icona" data-az="torna" href="#/${S.tab}" aria-label="Chiudi il dettaglio">${ico('chiudi', 20)}</a></div>`;
}
function testata() {
  const I = S.I, r = S.rotta;
  const dettaglio = inPannello(r);
  const ind = indietro(), mosse = largo() ? Motore.oggi(I, S.rif).carte.length : 0;
  const stato = S.aggiornando ? ico('aggiorna', 14, 'gira') : S.errore ? `<span class="tx-r">${ico('info', 14)}</span>` : ico(S.ultimoOk ? 'spunta' : 'aggiorna', 14);
  const g = S.meta.ultimoGiro, giro = !g ? '--:--' : stessoGiorno(dt(g), new Date()) ? ora(g) : quando(g);
  return `<a class="t-logo${dettaglio ? ' su-pc' : ''}" href="#/oggi" aria-label="nodo, vai alla prima pagina">${segno(30)}<span class="nome-app">nodo</span></a>` +
    (dettaglio ? `<a class="t-indietro solo-tel" data-az="torna" href="#/${ind.href}">${ico('indietro', 22)}<span class="ell">${esc(ind.t)}</span></a>` : '') +
    `<nav class="t-nav solo-pc" aria-label="Sezioni"><a href="#/oggi" title="Prima pagina"${(S.vista || r).nome === 'oggi' ? ' aria-current="page"' : ''}>${ico('oggi', 18)}<span class="par">Prima pagina</span>${mosse ? `<span class="conta">${mosse}</span>` : ''}</a></nav><span class="spinta"></span>` +
    `<label class="ricerca t-cerca solo-pc">${ico('cerca', 18)}<input type="search" id="cerca-pc" placeholder="Cerca vicende, storie, luoghi" aria-label="Cerca vicende, storie, luoghi" value="${esc(S.q)}" autocomplete="off"></label>` +
    `<div class="disp segmenti chiari solo-pc" role="group" aria-label="Disposizione dei riquadri">${[['alto', 'Albero in alto'], ['destra', 'Storia a tutta altezza a destra'], ['sinistra', 'Albero a tutta altezza a sinistra']].map(([k, t]) => `<button type="button" data-az="disposizione" data-id="${k}" aria-pressed="${S.D.imp.disp === k}" aria-label="${t}" title="${t}">${ico('disp-' + k, 20)}</button>`).join('')}</div>` +
    `<button type="button" class="t-stato${dettaglio ? ' su-pc' : ''}" data-az="aggiorna" aria-label="Ultimo giro su GitHub: ${giro}. Aggiorna ora"><span class="${S.errore ? '' : 'tx-v'}">${stato}</span><span class="mono">${giro}</span></button>` +
    `<span class="t-info${dettaglio ? ' su-pc' : ''}">${infoBtn('ora', "Ora dell'ultimo aggiornamento")}</span>` +
    `<button type="button" class="btn-quad solo-pc" data-az="aggiorna" aria-label="Aggiorna ora">${ico('aggiorna', 18)}</button>` +
    `<a class="t-imp${dettaglio ? ' su-pc' : ''}" href="#/${largo() && inPannello(r) ? S.fondo : 'impostazioni'}" aria-label="Impostazioni">${ico('regola', 22)}</a>`;
}
/** Impostazioni, Fonti, Guida e Dati sul computer: un riquadro sopra gli altri, che restano dove erano. */
function pannello(r) {
  const ind = indietro();
  return `<div class="pan-testa">${r.nome === 'impostazioni' ? '' : `<a class="btn-t" href="#/${ind.href}">${ico('indietro', 16)}${esc(ind.t)}</a>`}<span class="spinta"></span><a class="btn-icona" href="#/${S.fondo}" aria-label="Chiudi">${ico('chiudi', 18)}</a></div>${vistaPer(r)}`;
}
/** Dove porta Indietro dalle impostazioni sul telefono e nel loro riquadro sul computer. */
function indietro() {
  const r = S.rotta;
  if (['fonti', 'guida', 'dati'].includes(r.nome)) return r.nome === 'guida' && r.id ? { href: 'guida', t: 'Guida' } : { href: 'impostazioni', t: 'Impostazioni' };
  return { href: S.fondo, t: 'Indietro' };
}
