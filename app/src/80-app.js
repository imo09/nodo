/* 80-app: avvio, rotte, disegno, azioni, aggiornamento, apertura animata. */
const S = {
  I: null, D: { nodi: new Map(), storie: new Map(), notizie: new Map(), fonti: [], fontiStato: {}, antefatti: new Map(), scelte: null, imp: null, par: PARAMETRI, adesso: new Date() },
  meta: {}, rotta: { nome: 'oggi' }, vista: null, tab: 'oggi', centro: 'oggi', fondo: 'oggi', rif: null, aggiornando: false, errore: null, ultimoOk: false,
  vistaPref: 'tutti', elencoVista: 'storie', elencoQuanti: 10, aperte: new Set(), q: '', paroleAperte: true,
  sel: new Set(), selModo: false, notaAperta: null, alb: { filtro: 'seguiti', aperti: new Set(), chiusi: new Set(), righe: [], visto: null, indietro: null, corre: null },  // indietro: giorni di Riavvolgi (null: chiuso)
  visite: new Map(), oggiTutte: new Set(),
  foglio: 1, grafico: null  // telefono: altezza del foglio (indice di app.foglio.quote), grafico aperto o chiuso a mano (null: segue la rotazione)
};
const ls = { get: k => { try { return localStorage.getItem('scia.' + k); } catch (e) { return null; } },
             set: (k, v) => { try { localStorage.setItem('scia.' + k, v); } catch (e) { /* niente */ } } };

// ---------- aspetto e apertura animata (prima del primo disegno) ----------
const ASPETTI = [['auto', 'Come il dispositivo', 'Notte se il dispositivo è scuro, altrimenti Bosco.'], ['bosco', 'Bosco', 'Tronco color corteccia, rami verdi, storie a foglia.'],
  ['notte', 'Notte', 'Scuro, linee sottili e luminose.'], ['gomitolo', 'Gomitolo', 'Linee spesse e morbide, corallo e verde petrolio su panna.']];
/** Aspetto da mostrare per la scelta fatta; chiaro e scuro sono le scelte della 0.2. */
function aspettoDi(t) {
  if (['bosco', 'notte', 'gomitolo'].includes(t)) return t;
  return t === 'scuro' || (t !== 'chiaro' && matchMedia('(prefers-color-scheme: dark)').matches) ? 'notte' : 'bosco';
}
function applicaTema(t) {
  document.documentElement.dataset.aspetto = aspettoDi(t);
  const m = document.querySelector('meta[name="theme-color"]'), c = getComputedStyle(document.documentElement).getPropertyValue('--testata').trim();
  if (m && c) m.content = c;
}
applicaTema(ls.get('tema') || 'auto');
const AVVIO = document.getElementById('avvio');
if (AVVIO && ls.get('splash') !== '0') {
  AVVIO.innerHTML = `<div class="av-corpo" role="img" aria-label="nodo, by nautargo">${segno(132, true)}<div class="av-nome">nodo</div><div class="av-by">by <b>nautargo</b></div></div>`;
  AVVIO.hidden = false;
  const via = () => { AVVIO.classList.add('via'); setTimeout(() => AVVIO.remove(), 400); };
  const ridotto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  setTimeout(via, ridotto ? 700 : 2400);
  AVVIO.addEventListener('click', via);
} else if (AVVIO) AVVIO.remove();

// ---------- dati ----------
async function caricaArchivio() {
  await Archivio.apri();
  const [nodi, storie, notizie, fonti, fontiStato, scelte, imp, meta] = await Promise.all([
    Archivio.tutti('nodi'), Archivio.tutti('storie'), Archivio.tutti('notizie'), Archivio.leggi('fonti', []),
    Archivio.leggi('fontiStato', {}), Archivio.leggi('scelte', null), Archivio.leggi('impostazioni', null), Archivio.leggi('meta', {})]);
  const D = S.D;
  D.nodi = new Map(nodi.map(n => [n.id, n]));
  D.storie = new Map(storie.map(s => [s.id, s]));
  D.notizie = new Map(notizie.map(n => [n.id, n]));
  D.fonti = fonti; D.fontiStato = fontiStato;
  D.scelte = Motore.migraScelte({ ...Motore.scelteVuote(D.par), ...(scelte || {}) });
  D.imp = Motore.migra({ ...Motore.impostazioniVuote(fonti, D.par), ...(imp || {}) }, D.par);
  // al primo avvio tutto vale come già visto: niente decine di "nuovo" (punto 72)
  if (!D.scelte.primoAvvio) { D.scelte.primoAvvio = new Date().toISOString(); Archivio.scrivi('scelte', D.scelte); }
  fonti.forEach(f => { if (!(f.id in D.imp.fonti)) D.imp.fonti[f.id] = !!f.predefinita; });
  S.meta = meta || {};
  await caricaVettori();
}
const caricaVettori = async () => { S.D.vettori = Object.assign({}, ...await Promise.all(Dati.vettoriQui(S.meta).map(k => Archivio.leggi(k, {})))); };
/** Storie corrette a mano: insegnano dove mettere quelle simili. */
const corrette = () => [...Object.keys(S.D.scelte.sposta), ...S.D.scelte.tolte.map(k => k.split('|')[0])];
/** Scarica i vettori che servono a imparare; senza correzioni non scarica nulla. */
async function impara() {
  const c = corrette();
  if (!c.length || !await Dati.vettori(Archivio, S.meta, S.D.par, c.map(id => (S.D.storie.get(id) || {}).p).filter(Boolean).map(p => p.slice(0, 10)))) return;
  await caricaVettori();
  reindicizza();
}
const salvaScelte = () => Archivio.scrivi('scelte', S.D.scelte);
function salvaImp() {
  ls.set('tema', S.D.imp.tema); ls.set('splash', S.D.imp.splash ? '1' : '0');
  return Archivio.scrivi('impostazioni', S.D.imp);
}
function reindicizza() { S.D.adesso = new Date(); S.I = Motore.indice(S.D); }

/** Riferimento di Oggi: l'apertura precedente (una nuova apertura dopo N minuti di pausa). */
function registraApertura() {
  const ora = Date.now(), ultima = Number(ls.get('visto') || 0), rif = ls.get('rif');
  if (!ultima || ora - ultima > S.D.par.minuti_nuova_apertura * 60000) {
    if (ultima) ls.set('rif', new Date(ultima).toISOString());
  }
  S.rif = ls.get('rif') || rif || null;
  ls.set('visto', String(ora));
}

let timer = null;
async function aggiorna(manuale = false) {
  if (S.aggiornando) return;
  S.aggiornando = true; S.errore = null; disegnaTestata();
  try {
    const esito = await Dati.aggiorna(Archivio, S.meta, S.D.par);
    await caricaArchivio();
    reindicizza();
    await impara();
    await pulisci();
    S.ultimoOk = true;
    if (manuale) avviso(esito.nuoveStorie ? `${plurale(esito.nuoveStorie, 'storia nuova', 'storie nuove')}` : 'Nessuna storia nuova');
  } catch (e) {
    S.errore = navigator.onLine === false ? 'Sei offline: mostro le storie già scaricate.' : 'Aggiornamento non riuscito, riprovo più tardi.';
    console.warn('aggiornamento:', e.message);
  }
  S.aggiornando = false;
  disegna();
  programma();
}
function programma() {
  clearTimeout(timer);
  const min = S.D.imp.intervallo;
  if (min > 0) timer = setTimeout(() => aggiorna(), min * 60000);
}
/** Storie non seguite e senza stella oltre i giorni previsti lasciano il dispositivo (punto 63). */
async function pulisci() {
  const via = [...S.D.storie.values()].filter(s => !Motore.daTenere(S.I, s));
  if (!via.length) return;
  const tenute = new Set([...S.D.storie.values()].filter(s => !via.includes(s)).flatMap(s => s.n || []));
  const notizie = [...S.D.notizie.keys()].filter(id => !tenute.has(id));
  await Archivio.togli('storie', via.map(s => s.id));
  await Archivio.togli('notizie', notizie);
  via.forEach(s => S.D.storie.delete(s.id)); notizie.forEach(id => S.D.notizie.delete(id));
  reindicizza();
}

// ---------- rotte ----------
function leggiRotta() {
  const p = location.hash.replace(/^#\/?/, '').split('/');
  const nome = { esplora: 'cerca', seguiti: 'albero' }[p[0]] || p[0] || 'oggi';  // nomi della 0.2
  const r = { nome, id: p[1] ? decodeURIComponent(p[1]) : null, da: p[2] ? decodeURIComponent(p[2]) : null };
  if (r.nome === 'guida' && r.id) r.id = Number(r.id);
  if (p[0] === 'seguiti' || (largo() && r.nome === 'preferiti')) S.alb.filtro = p[0];  // sul computer Preferiti è un filtro dell'albero
  if (largo() && r.nome === 'albero') r.nome = 'oggi';
  return r;
}
/** Rotta dall'indirizzo, senza muovere nulla: all'avvio e quando lo schermo cambia forma. */
function prendiRotta() {
  S.rotta = leggiRotta();
  if (BASI[S.rotta.nome]) S.tab = S.rotta.nome;
  segnaPosto(S.rotta);
}
function suRotta() {
  const r = leggiRotta(), prima = S.rotta, sotto = base(prima), altro = prima.nome !== r.nome || prima.id !== r.id;
  prendiRotta();
  if (sotto !== base(r) && S.grafico) S.grafico = null;
  if (altro && inFoglio(r) && !S.foglio) S.foglio = 1;  // abbassato per scorrere l'elenco: una scelta nuova lo rialza
  if (r.nome === 'storia' && ampio() && !misura('storia')) cambiaMisura('storia', S.D.par.riquadri[disp()].storia[2]);
  if (r.nome === 'elenco' && (prima.nome !== 'elenco' || prima.id !== r.id)) S.elencoQuanti = S.D.imp.perVolta;
  const n = r.nome === 'nodo' ? Motore.nodo(S.I, r.id) : r.nome === 'storia' && largo() ? contesto(r) : null;
  if (n) {
    S.aperte.add(Motore.categoria(S.I, n.id));
    if (n.tipo === 'sotto') visita(n.id);
  }
  chiudiNuvola(); chiudiFoglio();
  disegna();
  if (altro && !largo()) {
    const d = document.getElementById('dettaglio'), c = document.getElementById('centro');
    document.getElementById('dt-corpo').scrollTop = 0;
    if (sotto !== base(r)) window.scrollTo(0, 0);
    else if (inFoglio(r) || inFoglio(prima)) (inFoglio(r) ? d : c).focus({ preventScroll: true });
    mostraRiga();
  } else if (altro) { const c = document.getElementById(largo() && inPannello(r) ? 'pannello' : largo() && r.nome === 'storia' ? 'storia' : 'centro'); if (c && !(largo() && inPannello(prima) && !inPannello(r))) c.scrollTop = 0; window.scrollTo(0, 0); }
}
/** Segna la vicenda come letta e tiene la visita prima, per dire cosa è arrivato da allora. */
function visita(id) {
  if (!S.visite.has(id) || Motore.nonViste(S.I, id)) S.visite.set(id, S.D.scelte.visti[id] || null);
  Motore.segnaLetti(S.I, [id]); salvaScelte();
  // gli antefatti stanno in un file per vicenda, scaricato alla prima apertura (poi lo tiene il service worker)
  if (S.D.nodi.get(id).ant && !S.D.antefatti.has(id)) Dati.json(`antefatti/${id}.json`).then(x => { S.D.antefatti.set(id, x); disegna(); }, () => {});
}
/** Accanto a una storia il centro mostra la sua vicenda, o l'elenco da cui è stata scelta. */
function centroDi(v) {
  const c = leggiDa(S.centro), n = contesto(v);
  if (n && !(['nodo', 'elenco'].includes(c.nome) && Motore.nodo(S.I, c.id) === n)) S.centro = 'nodo/' + n.id;
  return leggiDa(S.centro);
}
/** Ricorda dove si è: il centro (tutto tranne la storia) e il fondo su cui si apre il riquadro delle impostazioni. */
function segnaPosto(r) {
  if (inPannello(r)) return;
  S.fondo = [r.nome, r.id, r.da].filter(Boolean).map(encodeURIComponent).join('/');
  if (r.nome !== 'storia') S.centro = S.fondo;
}
const inPannello = r => ['impostazioni', 'fonti', 'guida', 'dati'].includes(r.nome);
/** Computer e tablet; un telefono girato è largo ma basso e resta un telefono (stesse misure in style.css). */
const largo = () => matchMedia('(min-width: 700px) and (min-height: 501px)').matches;
const ampio = () => largo() && matchMedia('(min-width: 1024px)').matches;
const girato = () => matchMedia('(min-width: 480px) and (max-height: 500px)').matches;
/** Sul telefono nodo, elenco e storia si aprono in un foglio sopra la schermata da cui si viene. */
const inFoglio = r => !largo() && ['nodo', 'elenco', 'storia'].includes(r.nome);
const base = r => (inFoglio(r) ? S.tab : r.nome);
const grafico = () => !largo() && !inPannello(S.rotta) && S.rotta.nome !== 'cerca' && (S.grafico ?? girato());

function vistaPer(r) {
  switch (r.nome) {
    case 'albero': return vistaAlbero();
    case 'preferiti': return vistaPreferiti();
    case 'cerca': return vistaCerca();
    case 'nodo': return vistaNodo(r.id);
    case 'elenco': return vistaElenco(r.id);
    case 'storia': return vistaStoria(r.id, r.da);
    case 'impostazioni': return vistaImpostazioni();
    case 'fonti': return vistaFonti();
    case 'guida': return vistaGuida(r.id);
    case 'dati': return vistaDati();
    default: return vistaOggi();
  }
}

// ---------- disegno ----------
let guscio = null;
function disegnaTestata() { const t = document.getElementById('testata'); if (t && S.I) t.innerHTML = testata(); }
function disegna() {
  if (!S.I) return;
  const app = document.getElementById('app');
  if (!guscio) {
    const maniglia = (lato, t) => `<div class="maniglia" data-lato="${lato}" role="separator" tabindex="0" aria-label="${t}: trascina o usa le frecce per ridimensionare; in fondo si chiude, Invio chiude e riapre" title="Trascina per ridimensionare, fino in fondo per chiudere"><span></span></div>`;
    const striscia = (lato, i, t) => `<button type="button" class="striscia" data-az="riapri" data-id="${lato}" aria-label="Riapri: ${t}">${ico(i, 18)}${t}</button>`;
    app.innerHTML = '<header class="testata" id="testata"></header><div class="corpo" id="corpo">' +
      `<section class="riq r-albero" id="r-albero" aria-label="Albero degli eventi"><div class="riq-in" id="albero"></div>${striscia('albero', 'ramo', 'Albero')}${maniglia('albero', 'Misura dell\'albero')}</section>` +
      '<main class="riq" id="centro" tabindex="-1"></main>' +
      `<aside class="riq r-storia" id="r-storia" aria-label="Storia scelta"><div class="riq-in" id="storia"></div>${striscia('storia', 'storia', 'Storia')}${maniglia('storia', 'Misura della storia')}</aside></div>` +
      '<aside class="pannello" id="pannello" aria-label="Impostazioni e guida" hidden></aside><section class="dettaglio solo-tel" id="dettaglio" tabindex="-1" aria-label="Dettaglio" hidden><div class="dt-testa" id="dt-testa"></div><div class="dt-corpo" id="dt-corpo"></div></section><nav class="barra solo-tel" id="barra" aria-label="Sezioni"></nav><div id="nuvola" class="nuvola" role="dialog" hidden></div><div id="foglio" class="foglio" hidden></div><div id="avviso" class="avviso" role="status" aria-live="polite"></div>';
    // senza questo Chrome prende il trascinamento del foglio per uno scorrimento lanciato e ignora il tocco subito dopo
    document.getElementById('dt-testa').addEventListener('touchmove', e => { if (e.cancelable) e.preventDefault(); }, { passive: false });
    guscio = true;
  }
  const r = S.rotta, pc = largo(), foglio = inFoglio(r), graf = grafico(), sopra = pc && inPannello(r), v = S.vista = sopra ? leggiDa(S.fondo) : r;
  document.body.dataset.rotta = r.nome;
  disegnaTestata();
  document.getElementById('barra').innerHTML = barra();
  const centro = document.getElementById('centro'), storia = document.getElementById('storia'), pan = document.getElementById('pannello');
  const fuoco = document.activeElement, attivo = fuoco && fuoco.id, riga = fuoco && fuoco.closest && fuoco.closest('#albero .ar'), inStoria = pc && v.nome === 'storia', destra = pc && storiaAperta();
  centro.innerHTML = vistaPer(foglio ? { nome: S.tab } : inStoria ? centroDi(v) : v);
  storia.innerHTML = destra ? vistaStoria(destra, inStoria ? v.da : v.id, true) : '<p class="vuoto">Scegli una storia nell\'albero o nel dettaglio: qui compaiono la storia e le notizie delle fonti.</p>';
  pan.innerHTML = sopra ? pannello(r) : ''; pan.hidden = !sopra;
  document.getElementById('dt-testa').innerHTML = foglio ? testaFoglio(r) : '';
  document.getElementById('dt-corpo').innerHTML = foglio ? vistaPer(r) : '';
  document.getElementById('dettaglio').hidden = !foglio;
  document.body.style.setProperty('--q', S.D.par.foglio.quote[S.foglio]);
  for (const [k, si] of [['con-storia', inStoria], ['con-foglio', foglio], ['con-grafico', graf]]) document.body.classList.toggle(k, si);
  const box = document.getElementById('albero'), lato = box.querySelector('.al-tel-scorri'), da = lato && lato.scrollLeft;
  if (!pc && !graf) box.innerHTML = '';
  else {
    const scorre = () => box.querySelector('.al-tel-scorri') || box.querySelector('.al-corpo'), y = (scorre() || {}).scrollTop || 0;
    box.innerHTML = albero(graf, graf && !girato());
    if (pc) riquadri();
    mostraScelto(scorre(), y);
    if (riga) { const x = box.querySelector(`.ar[data-id="${riga.dataset.id}"]`); if (x) x.focus({ preventScroll: true }); }
  }
  document.querySelectorAll('.al-tel-scorri').forEach(e => { e.scrollLeft = box.contains(e) && lato ? da : e.scrollWidth; });  // l'albero del telefono si apre su oggi
  if (attivo && /^cerca/.test(attivo)) { const el = document.getElementById(attivo); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } }
}
/** L'albero resta dov'era; se cambia ciò che è scelto, il filtro o la finestra, scorre fino alla riga scelta. */
function mostraScelto(corpo, y) {
  if (!corpo) return;
  const n = nodoAperto(), i = S.alb.righe.findIndex(r => n && r.id === n.id), k = [n && n.id, S.alb.filtro, S.D.imp.scala].join('|');
  corpo.scrollTop = y;
  if (k !== S.alb.visto && i >= 0 && (i * RIGA < y || (i + 1) * RIGA > y + corpo.clientHeight)) corpo.scrollTop = i * RIGA - corpo.clientHeight / 3;
  S.alb.visto = k;
}
/** Sul telefono la riga scelta nell'elenco resta visibile sopra il foglio. */
function mostraRiga() {
  const el = inFoglio(S.rotta) && !grafico() && document.querySelector('#centro [aria-current="true"]');
  if (!el) return;
  const su = document.getElementById('testata').getBoundingClientRect().bottom, giu = document.getElementById('barra').getBoundingClientRect().top;
  const b = el.getBoundingClientRect(), spazio = (giu - su) * (1 - S.D.par.foglio.quote[S.foglio]);
  if (b.top < su || b.bottom > su + spazio) window.scrollBy(0, b.top - su - Math.max(0, spazio - b.height) / 2);
}
/** Altezza del foglio: i è l'indice della quota, sotto la prima si chiude. */
function misuraFoglio(i) {
  if (i < 0) { location.replace('#/' + S.tab); return; }
  S.foglio = Math.min(i, S.D.par.foglio.quote.length - 1);
  document.body.style.setProperty('--q', S.D.par.foglio.quote[S.foglio]);
}
function leggiDa(h) {
  const p = (h || 'oggi').split('/');
  return { nome: p[0] || 'oggi', id: p[1] ? decodeURIComponent(p[1]) : null, da: p[2] ? decodeURIComponent(p[2]) : null };
}

// ---------- nuvolette, fogli, avvisi ----------
function chiudiNuvola() {
  const n = document.getElementById('nuvola');
  if (n && !n.hidden) { n.hidden = true; document.querySelectorAll('[data-az="info"][aria-expanded="true"]').forEach(b => b.setAttribute('aria-expanded', 'false')); }
}
function apriNuvola(btn, k) {
  const n = document.getElementById('nuvola'), i = INFO[k];
  if (!n.hidden && btn.getAttribute('aria-expanded') === 'true') return chiudiNuvola();
  chiudiNuvola();
  n.innerHTML = (i.legenda ? legenda() : `<p>${esc(i.t)}</p>`) + `<a href="#/guida/${i.g}" class="link-o">Apri la Guida</a>`;
  n.setAttribute('aria-label', i.titolo || 'Informazioni');
  n.hidden = false;
  btn.setAttribute('aria-expanded', 'true');
  const b = btn.getBoundingClientRect(), w = Math.min(320, innerWidth - 24);
  n.style.width = w + 'px';
  n.style.left = Math.max(12, Math.min(innerWidth - w - 12, b.right - w)) + 'px';
  const h = n.offsetHeight;
  n.style.top = (b.bottom + 8 + h > innerHeight - 8 ? Math.max(8, b.top - h - 8) : b.bottom + 8) + 'px';
}
/** Menu e grafico a tutto schermo prendono una voce di cronologia: il tasto Indietro chiude loro, non la schermata sotto. */
const suSopra = () => (history.state && history.state.sopra ? location.href : null);
function sopra() {
  if (!suSopra() || !document.getElementById('foglio').hidden || (S.grafico && !girato())) history.pushState({ sopra: 1 }, '');
  S.sopra = location.href;
}
function giuSopra() {
  const era = S.sopra; S.sopra = suSopra();
  if (era !== location.href) return;  // la schermata è cambiata: ci pensa suRotta
  if (!document.getElementById('foglio').hidden) chiudiFoglio();
  else if (S.grafico && !girato()) { S.grafico = false; disegna(); }
  else history.back();  // voce rimasta da un menu chiuso a mano
}
function apriFoglio(html, etichetta) {
  const f = document.getElementById('foglio');
  sopra();
  f.innerHTML = `<div class="fg-velo" data-az="chiudi-foglio"></div><div class="fg-corpo" role="dialog" aria-modal="true" aria-label="${esc(etichetta)}">${html}</div>`;
  f.hidden = false;
  const primo = f.querySelector('input, textarea, button:not(.fg-velo)');
  if (primo) primo.focus();
}
/** Una storia non cade su una categoria: solo su vicende e filoni. */
const categoria = id => (S.D.nodi.get(id) || {}).tipo === 'categoria';
function chiudiFoglio() { const f = document.getElementById('foglio'); if (f) { f.hidden = true; f.innerHTML = ''; } }
let avvisoT = null;
function avviso(testo, annulla) {
  const a = document.getElementById('avviso');
  if (!a) return;
  a.innerHTML = `<span>${esc(testo)}</span>${annulla ? '<button type="button" class="btn-testo" data-az="annulla-ultimo">Annulla</button>' : ''}`;
  a.classList.add('su');
  S.annullaUltimo = annulla || null;
  clearTimeout(avvisoT);
  avvisoT = setTimeout(() => a.classList.remove('su'), annulla ? 6000 : 2800);
}

/** Scelta di un nodo (Sposta, Unisci con, Sposta in). */
function sceltaNodo(titolo, filtro, fatto) {
  const I = S.I;
  const voci = q => {
    const k = q.trim().toLowerCase();
    let html = '';
    for (const cat of Motore.figli(I, null)) {
      const nodi = Motore.discendenti(I, cat.id).map(id => S.D.nodi.get(id)).filter(n => filtro(n) && (!k || Motore.nome(I, n.id).toLowerCase().includes(k)));
      if (!nodi.length) continue;
      html += `<h3 class="sezione">${quadratino(cat.id, 20)}${esc(cat.nome)}</h3>` + nodi.map(n => `<button type="button" class="fg-voce" data-az="scegli" data-id="${n.id}" style="padding-left:${12 + (Motore.antenati(I, n.id).length - 1) * 14}px">${ico(n.tipo === 'sotto' ? 'storia' : n.tipo === 'categoria' ? 'bussola' : 'ramo', 15)}${esc(Motore.nome(I, n.id))}</button>`).join('');
    }
    return html || '<p class="vuoto">Nessun risultato.</p>';
  };
  apriFoglio(`<h2>${esc(titolo)}</h2><label class="ricerca">${ico('cerca', 18)}<input type="search" id="fg-cerca" placeholder="Cerca una vicenda o un filone" aria-label="Cerca una vicenda o un filone" autocomplete="off"></label><div class="fg-lista" id="fg-lista">${voci('')}</div><button type="button" class="btn-bordo largo" data-az="chiudi-foglio">Annulla</button>`, titolo);
  S.sceltaNodo = fatto;
  document.getElementById('fg-cerca').addEventListener('input', e => { document.getElementById('fg-lista').innerHTML = voci(e.target.value); });
}
function chiedi(titolo, campo, valore, fatto, tipo = 'text') {
  apriFoglio(`<h2>${esc(titolo)}</h2><form id="fg-form"><label class="campo"><span>${esc(campo)}</span><input type="${tipo}" id="fg-valore" value="${esc(valore || '')}" required></label><div class="riga-btn"><button type="button" class="btn-bordo" data-az="chiudi-foglio">Annulla</button><button type="submit" class="btn-scuro">Fatto</button></div></form>`, titolo);
  document.getElementById('fg-form').addEventListener('submit', e => { e.preventDefault(); fatto(document.getElementById('fg-valore').value.trim()); chiudiFoglio(); });
}
function conferma(titolo, testo, bottone, fatto) {
  apriFoglio(`<h2>${esc(titolo)}</h2><p class="serif">${esc(testo)}</p><div class="riga-btn"><button type="button" class="btn-bordo" data-az="chiudi-foglio">Annulla</button><button type="button" class="btn-scuro" id="fg-ok">${esc(bottone)}</button></div>`, titolo);
  document.getElementById('fg-ok').addEventListener('click', () => { chiudiFoglio(); fatto(); });
}
function scarica(nome, testo, tipo) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([testo], { type: tipo }));
  a.download = nome;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
const slug = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// ---------- correzioni ----------
/** Il filone è maschile, vicenda e categoria femminili. */
const accordo = (id, radice) => radice + ((Motore.nodo(S.I, id) || {}).tipo === 'filone' ? 'o' : 'a');
async function cambia(fn, testo) {
  const prima = JSON.stringify(S.D.scelte), n = corrette().length;
  fn(S.D.scelte);
  await salvaScelte();
  reindicizza(); disegna();
  if (corrette().length > n) impara().then(disegna, e => console.warn('vettori:', e.message));
  if (testo) avviso(testo, async () => { S.D.scelte = JSON.parse(prima); await salvaScelte(); reindicizza(); disegna(); });
}
function spostaStoria(sid, da) {
  sceltaNodo('Sposta la storia in', n => n.tipo === 'sotto' || n.tipo === 'filone', a => cambia(sc => {
    const prima = sc.sposta[sid];
    sc.sposta[sid] = { da: (prima && prima.da) || da || ((Motore.doveSta(S.I, sid)[0] || {}).id) || a, a };
  }, `Spostata in ${Motore.nome(S.I, a)}`));
}
function menuNodo(id) {
  const I = S.I, n = Motore.nodo(I, id), seg = Motore.seguito(I, id);
  const voci = [];
  if (n.tipo !== 'categoria') voci.push(['rinomina', 'matita', 'Rinomina']);
  if (n.tipo === 'sotto') voci.push(['unisci', 'ramo', 'Unisci con']);
  if (n.tipo !== 'categoria') voci.push(['sposta-nodo', 'sposta', 'Sposta in']);
  voci.push(['letti', 'letti', 'Segna come ' + accordo(id, 'lett')]);
  voci.push(['segui', seg ? 'meno' : 'piu', seg ? 'Non seguire' : 'Segui']);
  if (n.tipo !== 'categoria') voci.push(['nascondi', 'chiudi', 'Nascondi']);
  if (n.tipo !== 'categoria') voci.push(['markdown', 'scarica', 'Esporta in Markdown']);
  apriFoglio(`<h2>${esc(Motore.nome(I, id))}</h2><div class="fg-lista">${voci.map(([az, i, t]) => `<button type="button" class="fg-voce" data-az="${az}" data-id="${n.id}">${ico(i, 18)}${t}</button>`).join('')}</div><button type="button" class="btn-bordo largo" data-az="chiudi-foglio">Chiudi</button>`, n.tipo === 'sotto' ? 'Azioni della vicenda' : 'Azioni');
}

/** Sposta in (punto 70): mete valide raggruppate per categoria. */
function spostaNodi(ids) {
  const tipo = (Motore.nodo(S.I, ids[0]) || {}).tipo;
  sceltaNodo(ids.length > 1 ? `Sposta ${ids.length} elementi in` : 'Sposta in', n => (tipo === 'filone' ? n.tipo === 'categoria' : n.tipo === 'filone' || n.tipo === 'sotto') && Motore.puoCadere(S.I, ids, n.id), a => muoviNodi(ids, a));
  if (tipo === 'filone') document.getElementById('fg-lista').innerHTML = Motore.figli(S.I, null).filter(c => Motore.puoCadere(S.I, ids, c.id)).map(c => `<button type="button" class="fg-voce" data-az="scegli" data-id="${c.id}">${quadratino(c.id, 22)}${esc(c.nome)}</button>`).join('');
}
function muoviNodi(ids, a) {
  S.sel.clear();
  cambia(sc => { ids.forEach(id => { sc.spostaNodo[S.I.vero(id)] = a; }); },
    `${ids.length === 1 ? Motore.nome(S.I, ids[0]) + ' ' + accordo(ids[0], 'spostat') : plurale(ids.length, 'elemento spostato', 'elementi spostati')} in ${[...Motore.antenati(S.I, a), a].map(x => Motore.nome(S.I, x)).join(' › ')}`);
}
/** Finestra delle parole della vicenda (punto 77). */
function apriParole(id) {
  const n = S.D.nodi.get(id), auto = n.parole || [], max = S.D.par.parole_max;
  let lista = (S.D.scelte.parole[id] || auto).slice();
  const sugg = [...new Set(Motore.storieDi(S.I, id).flatMap(s => (Motore.titolo(S.I, s).t.match(/\b[A-ZÀ-Ý][\wà-ÿ]{3,}/g) || []).slice(1)))].slice(0, 6);
  const corpo = () => `<div class="chips">${lista.map((p, i) => `<span class="pchip">${esc(p)}<button type="button" data-tolgo="${i}" aria-label="Togli ${esc(p)}">${ico('chiudi', 14)}</button></span>`).join('') || '<span class="mu">Nessuna parola.</span>'}</div>` +
    `<form class="agg" id="pf-form"><label class="spinta"><span class="sr">Nuova parola</span><input id="pf-nuova" placeholder="Aggiungi una parola o un nome" autocomplete="off"${lista.length >= max ? ' disabled' : ''}></label><button type="submit" class="btn-bordo"${lista.length >= max ? ' disabled' : ''}>Aggiungi</button></form>` +
    (sugg.filter(x => !lista.includes(x)).length ? `<div class="sugg">Suggerite dai titoli: ${sugg.filter(x => !lista.includes(x)).map(x => `<button type="button" data-sugg="${esc(x)}">${ico('piu', 12)}${esc(x)}</button>`).join('')}</div>` : '');
  apriFoglio(`<div class="dlg-testa"><h2>Parole della vicenda</h2><p class="mu">Le storie poco sicure che contengono una di queste parole restano qui. Al massimo ${max}.</p></div><div class="dlg-corpo" id="pf-corpo">${corpo()}</div>` +
    `<div class="dlg-piede"><button type="button" class="btn-testo" id="pf-auto">Ripristina quelle automatiche</button><span class="spinta"></span><button type="button" class="btn-bordo" data-az="chiudi-foglio">Annulla</button><button type="button" class="btn-scuro" id="pf-salva">Salva</button></div>`, 'Parole della vicenda');
  const rif = () => { document.getElementById('pf-corpo').innerHTML = corpo(); leghi(); const i = document.getElementById('pf-nuova'); if (i && !i.disabled) i.focus(); };
  const leghi = () => document.getElementById('pf-form').addEventListener('submit', e => { e.preventDefault(); const v = document.getElementById('pf-nuova').value.trim(); if (v && lista.length < max && !lista.includes(v)) lista.push(v); rif(); });
  leghi();
  document.getElementById('pf-corpo').addEventListener('click', e => {
    const t = e.target.closest('[data-tolgo]'), g = e.target.closest('[data-sugg]');
    if (t) { lista.splice(Number(t.dataset.tolgo), 1); rif(); }
    if (g && lista.length < max) { lista.push(g.dataset.sugg); rif(); }
  });
  document.getElementById('pf-auto').addEventListener('click', () => { lista = auto.slice(); rif(); });
  document.getElementById('pf-salva').addEventListener('click', () => { chiudiFoglio(); cambia(sc => { sc.parole[id] = lista; }, 'Parole salvate'); });
}
// ---------- riquadri: disposizione e misure, salvate nelle impostazioni (0 = chiuso) ----------
const disp = () => (ampio() ? S.D.imp.disp : 'alto');
const misura = lato => ((S.D.imp.misure || {})[disp()] || {})[lato] ?? S.D.par.riquadri[disp()][lato][2];
/** true se la misura del riquadro è un'altezza. */
const inAltezza = lato => (lato === 'albero') === (disp() !== 'sinistra');
function riquadri() {
  const c = document.getElementById('corpo'), p = S.D.par.riquadri;
  c.dataset.disp = disp();
  for (const lato of ['albero', 'storia']) {
    const v = misura(lato), [mi, ma] = p[disp()][lato], r = document.getElementById('r-' + lato), m = r.querySelector('.maniglia'), chiuso = !v && (lato === 'albero' || ampio());
    c.style.setProperty('--' + lato, v ? `min(${v}px, ${p.quota_max * 100}%)` : 'var(--chiusa)');
    r.classList.toggle('chiuso', chiuso); r.classList.toggle('stretta', !inAltezza(lato));
    m.setAttribute('aria-orientation', inAltezza(lato) ? 'horizontal' : 'vertical');
    m.setAttribute('aria-valuemin', 0); m.setAttribute('aria-valuemax', ma); m.setAttribute('aria-valuenow', v);
    m.setAttribute('aria-valuetext', v ? `${v} pixel` : 'chiuso');
  }
}
/** Sotto il minimo il riquadro si ferma, poi si chiude. */
function cambiaMisura(lato, v, salva = true) {
  const p = S.D.par.riquadri, [mi, ma] = p[disp()][lato], x = v < mi * p.quota_chiusura ? 0 : Math.max(mi, Math.min(ma, Math.round(v))), k = S.D.imp.misure || {};
  S.D.imp.misure = { ...k, [disp()]: { ...k[disp()], [lato]: x } };
  riquadri();
  if (salva) salvaImp();
}
// ---------- riavvolgi ----------
function fermaTempo() { clearInterval(S.alb.corre); S.alb.corre = null; }
/** Cambia solo il disegno: il cursore che si sta trascinando resta al suo posto. */
function vaiAlGiorno(k) {
  S.alb.indietro = k;
  const box = document.querySelector('#albero .al-disegno'), c = document.getElementById('al-cursore'), corpo = e => box.querySelector(e) || {};
  const y = corpo('.al-corpo').scrollTop, x = corpo('.al-tel-scorri').scrollLeft;
  box.innerHTML = disegnoAttuale(!!box.dataset.dritto);
  corpo('.al-corpo').scrollTop = y; corpo('.al-tel-scorri').scrollLeft = x;
  c.value = -k; c.setAttribute('aria-valuetext', testoTempo()); c.nextElementSibling.textContent = testoTempo();
}
const AZIONI = {
  info: (b) => apriNuvola(b, b.dataset.id),
  'apri-cat': (b) => { const id = b.dataset.id; S.aperte.has(id) ? S.aperte.delete(id) : S.aperte.add(id); disegna(); },
  pref: (b) => { S.vistaPref = b.dataset.id; disegna(); },
  scala: async (b) => { S.D.imp.scala = b.dataset.id; await salvaImp(); disegna(); },
  'filtro-albero': (b) => {
    const f = S.alb.filtro = b.dataset.id, r = S.rotta.nome;
    if (!largo()) disegna(); else if (f === 'preferiti' && r === 'oggi') location.hash = '#/preferiti'; else if (f !== 'preferiti' && r === 'preferiti') location.hash = '#/oggi'; else disegna();
  },
  prima: async (b) => { S.D.imp.prima = b.dataset.id; S.oggiTutte.clear(); await salvaImp(); disegna(); },
  'oggi-tutte': (b) => { S.oggiTutte.add(b.dataset.id); disegna(); },
  vicino: (b) => {
    const rr = S.alb.righe.filter(r => r.tipo !== 'cat'), n = nodoAperto(), i = rr.findIndex(r => n && r.id === n.id), k = Number(b.dataset.id);
    if (rr.length) location.hash = '#/nodo/' + rr[i < 0 ? 0 : (i + k + rr.length) % rr.length].id;
  },
  stella: (b) => cambia(() => Motore.cambiaStella(S.I, b.dataset.id)),
  segui: (b) => { const id = b.dataset.id, si = !Motore.seguito(S.I, id); chiudiFoglio(); cambia(() => Motore.segui(S.I, id, si), si ? `Segui ${Motore.nome(S.I, id)}` : `Non segui più ${Motore.nome(S.I, id)}`); },
  giusto: (b) => cambia(sc => { sc.giuste = [...new Set([...sc.giuste, `${b.dataset.id}|${b.dataset.x}`])]; }, 'Segnata come giusta'),
  sposta: (b) => spostaStoria(b.dataset.id, b.dataset.x),
  togli: (b) => cambia(sc => { sc.tolte = [...new Set([...sc.tolte, `${b.dataset.id}|${b.dataset.x}`])]; }, `Tolta da ${Motore.nome(S.I, b.dataset.x)}`),
  'annulla-ultimo': () => { const f = S.annullaUltimo; document.getElementById('avviso').classList.remove('su'); if (f) f(); },
  menu: (b) => menuNodo(b.dataset.id),
  'menu-storia': (b) => {
    const sid = b.dataset.id, da = b.dataset.x;
    apriFoglio(`<h2>Storia</h2><div class="fg-lista"><button type="button" class="fg-voce" data-az="sposta" data-id="${sid}" data-x="${da}">${ico('sposta', 18)}Sposta</button>${da ? `<button type="button" class="fg-voce" data-az="togli" data-id="${sid}" data-x="${da}">${ico('meno', 18)}Togli da ${esc(Motore.nome(S.I, da))}</button>` : ''}</div><button type="button" class="btn-bordo largo" data-az="chiudi-foglio">Chiudi</button>`, 'Azioni della storia');
  },
  rinomina: (b) => { const id = b.dataset.id; chiedi('Rinomina', 'Nuovo nome', Motore.nome(S.I, id), v => v && cambia(sc => { sc.rinomine[S.I.vero(id)] = v; }, 'Nome cambiato')); },
  unisci: (b) => { const id = S.I.vero(b.dataset.id); sceltaNodo('Unisci con', n => n.tipo === 'sotto' && n.id !== id && !Motore.discendenti(S.I, id).includes(n.id), a => cambia(sc => { sc.unioni[id] = a; }, `Unita con ${Motore.nome(S.I, a)}`).then(() => { location.hash = '#/nodo/' + a; })); },
  'sposta-nodo': (b) => { chiudiFoglio(); spostaNodi([S.I.vero(b.dataset.id)]); },
  nascondi: (b) => { const id = S.I.vero(b.dataset.id); chiudiFoglio(); cambia(sc => { sc.nascosti = [...new Set([...sc.nascosti, id])]; }, accordo(b.dataset.id, 'Nascost')).then(() => { location.hash = '#/' + S.tab; }); },
  markdown: (b) => { chiudiFoglio(); scarica(`nodo-${slug(Motore.nome(S.I, b.dataset.id))}.md`, Motore.markdown(S.I, b.dataset.id), 'text/markdown'); },
  parole: (b) => apriParole(S.I.vero(b.dataset.id)),
  nav: (b, e) => {
    const id = b.dataset.id;
    if (e && e.shiftKey && S.ultimoSel) {
      const righe = [...document.querySelectorAll('#albero .ar')].map(x => x.dataset.id), a = righe.indexOf(S.ultimoSel), z = righe.indexOf(id);
      righe.slice(Math.min(a, z), Math.max(a, z) + 1).forEach(x => S.sel.add(x));
      return disegna();
    }
    if (((e && (e.ctrlKey || e.metaKey)) || S.selModo) && Motore.nodo(S.I, id).tipo !== 'categoria') { S.sel.has(id) ? S.sel.delete(id) : S.sel.add(id); S.ultimoSel = id; return disegna(); }
    S.sel.clear(); S.ultimoSel = id; location.hash = '#/nodo/' + id;
  },
  'sel-modo': () => { S.selModo = !S.selModo; if (!S.selModo) S.sel.clear(); disegna(); },
  'sel-via': () => { S.sel.clear(); S.selModo = false; disegna(); },
  'sel-letti': () => { const ids = [...S.sel]; S.sel.clear(); cambia(() => Motore.segnaLetti(S.I, ids), plurale(ids.length, 'segnato come letto', 'segnati come letti')); },
  'sel-sposta': () => spostaNodi([...S.sel]),
  'sel-unisci': () => { const ids = [...S.sel], resta = ids.slice().sort((a, b) => Motore.storieDi(S.I, b).length - Motore.storieDi(S.I, a).length)[0]; S.sel.clear(); cambia(sc => { ids.filter(x => x !== resta).forEach(x => { sc.unioni[x] = resta; }); }, `Unite in ${Motore.nome(S.I, resta)}`); },
  'sel-segui': () => { const ids = [...S.sel]; S.sel.clear(); cambia(() => ids.forEach(id => Motore.segui(S.I, id, false)), plurale(ids.length, 'non più seguito', 'non più seguiti')); },
  letti: (b) => { chiudiFoglio(); cambia(() => Motore.segnaLetti(S.I, [b.dataset.id]), accordo(b.dataset.id, 'Segnat') + ' come ' + accordo(b.dataset.id, 'lett')); },
  'letti-tutto': () => cambia(() => Motore.segnaLetti(S.I, Motore.figli(S.I, null).map(c => c.id)), 'Tutto segnato come letto'),
  separa: (b) => cambia(sc => { sc.separati = [...(sc.separati || []), [b.dataset.id, b.dataset.x]]; }, 'Separata su questo dispositivo'),
  nota: (b) => { S.notaAperta = b.dataset.id; disegna(); const t = document.getElementById('nota'); if (t) t.focus(); },
  'albero-storia': (b) => { location.hash = `#/storia/${b.dataset.id}/${b.dataset.x}`; },
  'albero-chiudi': (b) => { const id = b.dataset.id; S.alb.chiusi.has(id) ? S.alb.chiusi.delete(id) : S.alb.chiusi.add(id); disegna(); },
  'albero-tutti': (b) => { const id = b.dataset.id; S.alb.aperti.has(id) ? S.alb.aperti.delete(id) : S.alb.aperti.add(id); S.alb.chiusi.delete(id); disegna(); },
  'albero-riduci': () => { if (S.alb.chiusi.size) S.alb.chiusi.clear(); else Motore.figli(S.I, null).forEach(c => S.alb.chiusi.add(c.id)); disegna(); },
  riavvolgi: () => { fermaTempo(); S.alb.indietro = S.alb.indietro === null ? 0 : null; disegna(); const c = document.getElementById('al-cursore'); if (c) c.focus(); },
  riproduci: () => {
    if (S.alb.corre) { fermaTempo(); return disegna(); }
    if (!S.alb.indietro) S.alb.indietro = Motore.giorniIndietro(S.I);
    S.alb.corre = setInterval(() => { if (!S.alb.indietro || !document.getElementById('al-cursore')) { fermaTempo(); return disegna(); } vaiAlGiorno(S.alb.indietro - 1); }, S.D.par.albero.passo_ms);
    disegna();
  },
  grafico: () => { if (!grafico() && !girato()) sopra(); S.grafico = !grafico(); disegna(); },
  torna: b => location.replace(b.getAttribute('href')),
  'foglio-misura': () => misuraFoglio(S.foglio + 1 < S.D.par.foglio.quote.length ? S.foglio + 1 : 0),
  scegli: (b) => { const f = S.sceltaNodo; chiudiFoglio(); if (f) f(b.dataset.id); },
  'chiudi-foglio': () => chiudiFoglio(),
  originale: (b) => { const p = b.nextElementSibling; p.hidden = !p.hidden; b.setAttribute('aria-expanded', String(!p.hidden)); b.textContent = p.hidden ? 'Mostra il titolo originale' : 'Nascondi il titolo originale'; },
  'elenco-vista': (b) => { S.elencoVista = b.dataset.id; S.elencoQuanti = S.D.imp.perVolta; disegna(); },
  'per-volta': async (b) => { S.D.imp.perVolta = Number(b.dataset.id); S.elencoQuanti = Math.max(S.elencoQuanti, S.D.imp.perVolta); await salvaImp(); disegna(); },
  aggiorna: () => aggiorna(true),
  intervallo: async (b) => { S.D.imp.intervallo = Number(b.dataset.id); await salvaImp(); programma(); disegna(); },
  apertura: async () => { S.D.imp.aggiornaApertura = !S.D.imp.aggiornaApertura; await salvaImp(); disegna(); },
  splash: async () => { S.D.imp.splash = !S.D.imp.splash; await salvaImp(); disegna(); },
  lingua: async (b) => { const l = b.dataset.id, o = S.D.imp.lingueOriginali; S.D.imp.lingueOriginali = o.includes(l) ? o.filter(x => x !== l) : [...o, l]; await salvaImp(); reindicizza(); disegna(); },
  altre: () => { S.elencoQuanti += S.D.imp.perVolta; disegna(); },
  vecchie: async (b) => {
    const n = Motore.nodo(S.I, b.dataset.id);
    b.disabled = true;
    try {
      const q = await Dati.vecchie(Archivio, S.meta, n.nato.slice(0, 10));
      await caricaArchivio(); reindicizza(); disegna();
      avviso(q ? plurale(q, 'storia più vecchia', 'storie più vecchie') : 'Nessuna storia più vecchia');
    } catch (e) { avviso('Download non riuscito, riprova più tardi'); b.disabled = false; }
  },
  'altre-lingue': async (b) => { S.D.imp.altreLingue = b.dataset.id; await salvaImp(); reindicizza(); disegna(); },
  disposizione: async (b) => { S.D.imp.disp = b.dataset.id; await salvaImp(); disegna(); },
  riapri: (b) => { const lato = b.dataset.id; cambiaMisura(lato, S.D.par.riquadri[disp()][lato][2]); document.querySelector(`#r-${lato} .maniglia`).focus(); },
  tema: async (b) => { S.D.imp.tema = b.dataset.id; await salvaImp(); applicaTema(S.D.imp.tema); disegna(); },
  fonte: async (b) => { const id = b.dataset.id; S.D.imp.fonti[id] = S.D.imp.fonti[id] === false; await salvaImp(); reindicizza(); disegna(); },
  'aggiungi-feed': () => apriFoglio(`<h2>Aggiungi un feed RSS</h2><p class="serif">Nella versione personale le fonti stanno nel repository dell\'app su GitHub.</p><ol class="passi">${PASSI_FEED.map(p => `<li>${esc(p)}</li>`).join('')}</ol><div class="riga-btn"><button type="button" class="btn-bordo" data-az="chiudi-foglio">Chiudi</button><a class="btn-scuro" href="https://github.com/${S.D.par.repository}/edit/main/raccoglitore/fonti.json" target="_blank" rel="noopener noreferrer">Apri su GitHub</a></div>`, 'Aggiungi un feed RSS'),
  'parole-guida': () => { S.paroleAperte = !S.paroleAperte; disegna(); },
  esporta: async () => { const c = Motore.copia(S.I); S.D.scelte.ultimaCopia = new Date().toISOString(); await salvaScelte(); scarica(`nodo-copia-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(c), 'application/json'); disegna(); avviso('Copia esportata'); },
  importa: () => document.getElementById('file-copia').click(),
  cancella: () => conferma('Cancellare tutto?', 'Storie, scelte, note e stelle di questo dispositivo spariscono. Le storie si possono riscaricare, le scelte no se non hai una copia.', 'Cancella tutto', async () => {
    await Archivio.svuota(); S.meta = {}; await caricaArchivio(); reindicizza(); disegna(); avviso('Tutto cancellato'); aggiorna();
  })
};

async function importa(file) {
  let c;
  try { c = JSON.parse(await file.text()); } catch (e) { return avviso('Il file non si legge.'); }
  if (!c || !['scia', 'nodo'].includes(c.app)) return avviso('Il file non è una copia di nodo.');
  apriFoglio(`<h2>Importa la copia</h2><p class="serif">Copia del ${data(c.creato)}. Unisci aggiunge ciò che manca senza doppioni; Sostituisci prende le scelte della copia.</p><div class="riga-btn"><button type="button" class="btn-bordo" id="imp-unisci">Unisci</button><button type="button" class="btn-scuro" id="imp-sost">Sostituisci</button></div><button type="button" class="btn-testo" data-az="chiudi-foglio">Annulla</button>`, 'Importa la copia');
  const fai = async modo => {
    const r = Motore.unisciCopia(S.D, c, modo);
    S.D.scelte = r.scelte; S.D.imp = r.imp;
    await salvaScelte(); await salvaImp();
    await Archivio.metti('storie', r.storie.filter(s => !S.D.storie.has(s.id) || (S.D.storie.get(s.id).u || '') < (s.u || '')));
    await Archivio.metti('notizie', r.notizie);
    chiudiFoglio(); await caricaArchivio(); applicaTema(S.D.imp.tema); reindicizza(); disegna(); avviso('Copia importata');
  };
  document.getElementById('imp-unisci').addEventListener('click', () => fai('unisci'));
  document.getElementById('imp-sost').addEventListener('click', () => fai('sostituisci'));
}

// ---------- eventi ----------
function eventi() {
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-az]');
    const sel = e.target.closest('[data-sel]');
    if (sel && S.selModo) { e.preventDefault(); const id = sel.dataset.sel; S.sel.has(id) ? S.sel.delete(id) : S.sel.add(id); disegna(); return; }
    if (b && AZIONI[b.dataset.az]) { e.preventDefault(); AZIONI[b.dataset.az](b, e); return; }
    if (!e.target.closest('#nuvola')) chiudiNuvola();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (document.getElementById('foglio').hidden && document.getElementById('nuvola').hidden) { if (inFoglio(S.rotta)) misuraFoglio(-1); else if (grafico()) AZIONI.grafico(); }
      if (largo() && inPannello(S.rotta) && document.getElementById('foglio').hidden && document.getElementById('nuvola').hidden) location.hash = '#/' + S.fondo;
      chiudiNuvola(); chiudiFoglio();
    }
    const d = e.target.closest && e.target.closest('.maniglia');
    if (d) {
      const lato = d.dataset.lato, [mi, ma, pr] = S.D.par.riquadri[disp()][lato], w = misura(lato), passo = (e.shiftKey ? 64 : 16) * (lato === 'albero' ? 1 : -1);
      const verso = { [inAltezza(lato) ? 'ArrowDown' : 'ArrowRight']: passo, [inAltezza(lato) ? 'ArrowUp' : 'ArrowLeft']: -passo }[e.key];
      // con le frecce: sotto il minimo si chiude, da chiuso riparte dal minimo
      const v = verso ? (w ? (w + verso < mi ? 0 : w + verso) : verso > 0 ? mi : 0) : { Home: mi, End: ma, Enter: w ? 0 : pr }[e.key];
      if (v !== undefined) { e.preventDefault(); cambiaMisura(lato, v); }
    }
    if (e.target.matches && e.target.matches('.dt-presa') && /^Arrow(Up|Down)$/.test(e.key)) { e.preventDefault(); misuraFoglio(S.foglio + (e.key === 'ArrowUp' ? 1 : -1)); }
    const ar = e.target.classList && e.target.classList.contains('ar') && { ArrowDown: e.target.nextElementSibling, ArrowUp: e.target.previousElementSibling }[e.key];
    if (ar && ar.classList.contains('ar')) { e.preventDefault(); ar.focus(); }
    const r = e.target.closest && e.target.closest('[data-az="nav"]');
    if (r && e.target === r && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); r.dispatchEvent(new MouseEvent('click', { bubbles: true, ctrlKey: e.ctrlKey, metaKey: e.metaKey, shiftKey: e.shiftKey })); }
  });
  document.addEventListener('dblclick', e => { const d = e.target.closest && e.target.closest('.maniglia'); if (d) cambiaMisura(d.dataset.lato, S.D.par.riquadri[disp()][d.dataset.lato][2]); });
  document.addEventListener('pointerdown', e => {
    const d = e.target.closest && e.target.closest('.maniglia');
    if (d) {
      e.preventDefault(); d.setPointerCapture(e.pointerId); d.classList.add('attivo');
      const lato = d.dataset.lato, asse = inAltezza(lato) ? 'clientY' : 'clientX', p0 = e[asse], r = document.getElementById('r-' + lato), w0 = inAltezza(lato) ? r.offsetHeight : r.offsetWidth;
      const mv = ev => { if (ev[asse] !== p0) cambiaMisura(lato, w0 + (ev[asse] - p0) * (lato === 'albero' ? 1 : -1), false); };
      d.addEventListener('pointermove', mv);
      d.addEventListener('pointerup', () => { d.removeEventListener('pointermove', mv); d.classList.remove('attivo'); salvaImp(); }, { once: true });
    }
  });
  // foglio del telefono: segue il dito, poi si ferma alla quota più vicina; sotto la prima si chiude
  document.addEventListener('pointerdown', e => {
    const t = e.target.closest && e.target.closest('.dt-testa');
    if (!t || (girato() && grafico())) return;
    const f = document.getElementById('dettaglio'), p = S.D.par.foglio, q0 = p.quote[S.foglio], h0 = f.offsetHeight, y0 = e.clientY;
    let q = q0, mosso = false;
    const mv = ev => {
      if (!mosso && Math.abs(ev.clientY - y0) < p.soglia_px) return;
      if (!mosso) { mosso = true; t.setPointerCapture(ev.pointerId); f.classList.add('mosso'); }
      q = Math.max(0, Math.min(p.quote[p.quote.length - 1], q0 * (h0 + y0 - ev.clientY) / h0));
      document.body.style.setProperty('--q', q);
    };
    const fine = ev => {
      t.removeEventListener('pointermove', mv); t.removeEventListener('pointerup', fine); t.removeEventListener('pointercancel', fine);
      if (!mosso) return;
      f.classList.remove('mosso'); S.trascinato = Date.now();
      const d = ev.clientY - y0;
      let i = p.quote.reduce((m, x, k) => (Math.abs(x - q) < Math.abs(p.quote[m] - q) ? k : m), 0);
      if (i === S.foglio && ev.type === 'pointerup' && Math.abs(d) > p.scatto_px) i -= Math.sign(d);
      misuraFoglio(q < p.quote[0] * S.D.par.riquadri.quota_chiusura ? -1 : i);
    };
    t.addEventListener('pointermove', mv); t.addEventListener('pointerup', fine); t.addEventListener('pointercancel', fine);
  });
  document.addEventListener('click', e => { if (S.trascinato && Date.now() - S.trascinato < 80 && e.target.closest('.dt-testa')) { e.preventDefault(); e.stopPropagation(); } }, true);
  let attesa = null;
  document.addEventListener('input', e => {
    if (e.target.id === 'al-cursore') { if (S.alb.corre) { fermaTempo(); e.target.previousElementSibling.innerHTML = ico('riproduci', 16); } vaiAlGiorno(-e.target.value); }
    if (e.target.id === 'cerca' || e.target.id === 'cerca-pc') {
      S.q = e.target.value;
      clearTimeout(attesa);
      attesa = setTimeout(() => {
        if (e.target.id === 'cerca-pc' && S.rotta.nome !== 'cerca') { location.hash = '#/cerca'; return; }
        const r = document.getElementById('risultati');
        if (r && S.q.trim().length >= 2) r.innerHTML = risultati(); else disegna();
      }, 180);
    }
  });
  document.addEventListener('change', e => {
    if (e.target.dataset.nota) {
      const id = S.I.vero(e.target.dataset.nota), v = e.target.value.trim();
      cambia(sc => { if (v) sc.note[id] = v; else delete sc.note[id]; });
    }
    if (e.target.id === 'file-copia' && e.target.files[0]) importa(e.target.files[0]);
  });
  // trascinamento sulle righe dell'albero (computer)
  document.addEventListener('dragstart', e => {
    const r = e.target.closest && e.target.closest('[data-az="nav"][draggable]');
    if (r) {
      S.trascino = S.sel.has(r.dataset.id) ? [...S.sel] : [r.dataset.id];
      e.dataTransfer.setData('text/plain', JSON.stringify({ nodi: S.trascino }));
      e.dataTransfer.effectAllowed = 'move';
      document.body.classList.add('trascino-nodi');
      document.querySelectorAll('#albero [data-cade]').forEach(x => x.classList.toggle('puo', Motore.puoCadere(S.I, S.trascino, x.dataset.cade)));
      return;
    }
    S.trascino = null;
    if (e.target.closest && e.target.closest('.dt-testa')) return e.preventDefault();
    const a = e.target.closest && e.target.closest('[data-trascina]');
    if (!a) return;
    e.dataTransfer.setData('text/plain', JSON.stringify({ s: a.dataset.trascina, da: a.dataset.ctx }));
    e.dataTransfer.effectAllowed = 'move';
    document.body.classList.add('trascino');
  });
  document.addEventListener('dragend', () => { document.body.classList.remove('trascino', 'trascino-nodi'); document.querySelectorAll('.puo,.sopra').forEach(x => x.classList.remove('puo', 'sopra')); });
  document.addEventListener('dragover', e => {
    const t = e.target.closest && e.target.closest('[data-cade]');
    if (!t || (S.trascino ? !Motore.puoCadere(S.I, S.trascino, t.dataset.cade) : categoria(t.dataset.cade))) return;
    e.preventDefault(); t.classList.add('sopra');
  });
  document.addEventListener('dragleave', e => { const t = e.target.closest && e.target.closest('[data-cade]'); if (t) t.classList.remove('sopra'); });
  document.addEventListener('drop', e => {
    const t = e.target.closest && e.target.closest('[data-cade]');
    if (!t) return;
    e.preventDefault();
    try {
      const { s, da, nodi } = JSON.parse(e.dataTransfer.getData('text/plain'));
      const a = t.dataset.cade;
      if (nodi) { if (Motore.puoCadere(S.I, nodi, a)) muoviNodi(nodi, a); return; }
      if (categoria(a)) return;
      cambia(sc => { sc.sposta[s] = { da: da || ((Motore.doveSta(S.I, s)[0] || {}).id) || a, a }; }, `Spostata in ${Motore.nome(S.I, a)}`);
    } catch (err) { /* trascinamento non valido */ }
  });
  addEventListener('popstate', giuSopra);
  addEventListener('hashchange', () => { S.sopra = suSopra(); suRotta(); });
  // la barra dell'indirizzo e la tastiera del telefono cambiano solo l'altezza: non si ridisegna, così la nota che si scrive resta
  const forma = () => [innerWidth, largo(), girato()].join();
  let ultima = forma(), eraGirato = girato();
  addEventListener('resize', () => {
    if (forma() === ultima) return;
    ultima = forma();
    if (eraGirato !== girato()) { eraGirato = girato(); S.grafico = null; }
    prendiRotta(); chiudiNuvola(); disegna();
  });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applicaTema(S.D.imp.tema); disegna(); });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      const prima = ls.get('visto');
      registraApertura();
      if (Number(prima) && Date.now() - Number(prima) > S.D.par.minuti_nuova_apertura * 60000 && S.D.imp.aggiornaApertura) aggiorna();
      else { reindicizza(); disegna(); }
    } else ls.set('visto', String(Date.now()));
  });
}

// ---------- avvio ----------
async function avvia() {
  await caricaArchivio();
  applicaTema(S.D.imp.tema);
  registraApertura();
  reindicizza();
  prendiRotta();
  S.elencoQuanti = S.D.imp.perVolta;
  eventi();
  disegna();
  const vuoto = !S.D.storie.size;
  if (S.D.imp.aggiornaApertura || vuoto) aggiorna(); else programma();
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    // se arriva una versione nuova mentre l'app è aperta, si ricarica una volta da sola
    const cera = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (cera && !S.ricaricata) { S.ricaricata = true; location.reload(); } });
    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then(async reg => {
      reg.update().catch(() => {});
      try {
        if ('periodicSync' in reg) {
          const p = await navigator.permissions.query({ name: 'periodic-background-sync' });
          if (p.state === 'granted') await reg.periodicSync.register('scia-aggiorna', { minInterval: Math.max(15, S.D.imp.intervallo || 60) * 60000 });
        }
      } catch (e) { /* non disponibile: si aggiorna all'apertura */ }
    }).catch(() => {});
  }
}
if (typeof window !== 'undefined' && !window.SCIA_PROVA) avvia();
