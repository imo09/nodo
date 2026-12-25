// Test delle schermate in jsdom (punto 125) con i dati prodotti dal raccoglitore sui feed finti (test/dati).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { JSDOM, VirtualConsole } = require('jsdom');

const HTML = fs.readFileSync(path.join(__dirname, '..', 'dist', 'index.html'), 'utf8');
const DATI = path.join(__dirname, 'dati');
const albero = ['albero.json', 'albero-vecchie.json'].flatMap(f => JSON.parse(fs.readFileSync(path.join(DATI, f), 'utf8')).nodi);
const idDi = nome => albero.find(n => n.nome === nome || (n.tipo === 'sotto' && n.nome.includes(nome) && !albero.find(m => m.id === n.gen && m.tipo === 'sotto'))).id;
const PORTO = 'Porto di Levante';
const ORA = Date.parse('2026-11-27T13:00:00Z');
const aspetta = ms => new Promise(r => setTimeout(r, ms));

async function apri(hash = '#/oggi', larghezza = 390, scuro = false, altezza = 844) {
  const errori = [], chiesti = [];
  const vc = new VirtualConsole();
  vc.on('error', e => errori.push(String(e))); vc.on('jsdomError', e => errori.push(String(e)));
  vc.on('warn', e => errori.push(String(e)));
  const dom = new JSDOM(HTML, {
    url: 'https://nodo.nautargo.com/' + hash, runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(w) {
      // i dati di prova finiscono il 27 nov 2026: l'orologio dell'app si ferma lì
      const Vero = w.Date;
      class Finto extends Vero { constructor(...a) { super(...(a.length ? a : [ORA])); } static now() { return ORA; } }
      w.Date = Finto;
      w.localStorage.setItem('scia.splash', '0');
      w.matchMedia = q => ({ matches: /(width|height)/.test(q) ? [...q.matchAll(/(min|max)-(width|height):\s*(\d+)/g)].every(([, m, lato, n]) => { const v = lato === 'width' ? w.innerWidth : w.innerHeight; return m === 'min' ? v >= Number(n) : v <= Number(n); }) : scuro && /dark/.test(q), addEventListener() {}, removeEventListener() {} });
      w.innerWidth = larghezza; w.innerHeight = altezza;
      w.fetch = async url => {
        const p = new URL(url, 'https://nodo.nautargo.com/').pathname.replace(/^\/dati\//, '');
        const f = path.join(DATI, p);
        chiesti.push(p);
        if (!fs.existsSync(f)) return { ok: false, status: 404, json: async () => ({}) };
        const testo = fs.readFileSync(f, 'utf8');
        return { ok: true, status: 200, json: async () => JSON.parse(testo) };
      };
      w.scrollTo = () => {};
    }
  });
  const w = dom.window;
  for (let i = 0; i < 100 && !/vicend[ae] si (sono mosse|è mossa)|Nessuna novità/.test(w.document.body.textContent); i++) await aspetta(30);
  await aspetta(50);
  aperte.push(w);
  return { w, d: w.document, errori, chiesti, va: async h => { w.location.hash = h; await aspetta(40); } };
}
const aperte = [];
test.afterEach(() => { while (aperte.length) aperte.pop().close(); });
/** Testo della schermata: sul telefono il foglio del dettaglio, se è aperto. */
const dove = d => (d.getElementById('dettaglio').hidden ? d.getElementById('centro') : d.getElementById('dt-corpo'));
const testo = d => dove(d).textContent.replace(/\s+/g, ' ');

test('Oggi, Albero, Preferiti, Cerca sul telefono, senza stati', async () => {
  const { d, w, va, errori } = await apri();
  assert.match(testo(d), /Prima pagina/);
  assert.ok(d.querySelectorAll('.oggi-carta .filo .pt').length >= 3, 'carte delle vicende mosse, con il filo');
  assert.ok([...d.querySelectorAll('#centro .sezione')].every(h => /^(Si muove|Nuove|Riprese dopo una pausa)\d+$/.test(h.textContent)));
  assert.ok(!d.querySelector('.evento [data-az="annulla"]') && !d.querySelector('.pillola'), 'niente eventi di chiusura né stati');
  assert.ok(!/In corso|Concluso|Fermo da/.test(d.body.textContent));
  assert.deepEqual([...d.querySelectorAll('.barra a')].map(a => a.textContent.trim()), ['Albero', 'Preferiti', 'Cerca']);
  assert.ok(!d.querySelector('.barra [aria-current]'), 'Oggi apre l\'app, non sta nella barra');
  assert.ok(!/[—·]/.test(d.body.textContent), 'niente lineetta lunga ne punto mediano');
  d.querySelector('[data-az="letti-tutto"]').click(); await aspetta(60);
  await va('#/seguiti');  // indirizzo della 0.2
  assert.equal(d.querySelector('.barra [aria-current]').textContent.trim(), 'Albero');
  assert.deepEqual([...d.querySelectorAll('#centro [data-az="filtro-albero"]')].map(b => b.textContent.trim()), ['Seguiti', 'Tutti', 'Preferiti']);
  assert.ok(d.querySelector('#centro .ea-oggi') && !d.querySelector('.ea-riga'), 'Oggi in cima, categorie chiuse');
  d.querySelectorAll('.ea-apri').forEach(b => w.eval(`S.aperte.add('${b.dataset.id}')`)); w.eval('disegna()');
  assert.ok(d.querySelector('.ea-fil') && d.querySelector('.ea-riga [data-az="stella"]'), 'filoni, vicende e stelle');
  assert.ok(!d.querySelector('.ea-riga .etichetta.e-o, .ea-apri .etichetta'), 'dopo Tutto letto nessuna "nuova"');
  // selezione anche dall'elenco
  d.querySelector('#centro [data-az="sel-modo"]').click(); await aspetta(20);
  d.querySelector('.ea-riga a').click(); await aspetta(20);
  assert.match(d.querySelector('#centro .barra-sel').textContent, /1 selezionato/);
  d.querySelector('#centro [data-az="sel-via"]').click(); await aspetta(20);
  await va('#/esplora');
  assert.equal(d.querySelector('.barra [aria-current]').textContent.trim(), 'Cerca');
  assert.equal(d.querySelectorAll('.cat-riga').length, 9);
  assert.match(testo(d), /Mondo/); assert.ok(!/Esteri/.test(testo(d)));
  await va('#/preferiti');
  assert.match(testo(d), /Tocca la stella/);
  assert.deepEqual(errori, []);
});

test('categoria con albero, sotto-filone con figli, sotto-filone, storia, elenco completo', async () => {
  const { d, w, va, errori } = await apri();
  await va('#/nodo/giustizia');
  assert.ok(d.querySelector('.al-tel .ar.ev .pt'), 'albero degli eventi della categoria sul telefono');
  await va('#/nodo/' + idDi(PORTO));
  assert.match(testo(d), /Storie/);
  assert.ok(d.querySelector('.linea-sotto .filo .pt'), 'linea del tempo del sotto-filone');
  assert.ok(d.querySelectorAll('.verticale .vt-giorno').length >= 2, 'storie raggruppate per giorno');
  // i tre tempi: in Mesi e anni resta il racconto; ogni storia ha la sua stella
  dove(d).querySelector('[data-az="scala"][data-id="mesi"]').click(); await aspetta(40);
  assert.match(testo(d), /Com'è iniziata/); assert.equal(d.querySelector('.sez-testa h2').textContent, 'Racconto');
  assert.ok(!/\bcausa\b/i.test(d.querySelector('.antefatti').textContent));
  dove(d).querySelector('[data-az="scala"][data-id="settimane"]').click(); await aspetta(40);
  const st = d.querySelector('.verticale [data-az="stella"]').dataset.id;
  d.querySelector(`.verticale [data-id="${st}"][data-az="stella"]`).click(); await aspetta(40);
  assert.equal(d.querySelector(`.verticale [data-id="${st}"][data-az="stella"]`).getAttribute('aria-pressed'), 'true');
  const processo = idDi('Processo');
  await va('#/nodo/' + processo);
  assert.match(testo(d), /Parole della vicenda/);
  d.querySelector('[data-az="nota"]').click(); await aspetta(20);
  assert.ok(d.getElementById('nota'), 'la nota si apre');
  const link = d.querySelector('.vt-voce a');
  await va(link.getAttribute('href'));
  assert.match(testo(d), /Storia del/); assert.match(testo(d), /Togli da Processo/);
  assert.ok(d.querySelector('.lingua.tradotta'), 'notizia tradotta segnalata');
  const orig = d.querySelector('[data-az="originale"]');
  orig.click(); await aspetta(10);
  assert.equal(orig.nextElementSibling.hidden, false);
  await va('#/elenco/' + idDi(PORTO));
  const vecchie = d.querySelector('[data-az="vecchie"]');
  if (vecchie) { vecchie.click(); await aspetta(200); }
  w.scrollTo(0, 0);
  await va('#/oggi'); await va('#/elenco/' + idDi(PORTO));
  const tot = Number(testo(d).match(/(\d+) di (\d+)/)[2]);
  if (d.querySelector('[data-az="altre"]')) { d.querySelector('[data-az="altre"]').click(); await aspetta(20); }
  assert.match(testo(d), new RegExp(`${tot} di ${tot}`));
  d.querySelector('[data-az="elenco-vista"][data-id="notizie"]').click(); await aspetta(20);
  assert.match(testo(d), /Notizie/);
  assert.deepEqual(errori, []);
});

test('telefono: foglio del dettaglio e grafico, a mano e ruotando', async () => {
  const { d, w, va, errori } = await apri('#/albero');
  const f = d.getElementById('dettaglio'), quota = () => Number(d.body.style.getPropertyValue('--q')), quote = w.eval('S.D.par.foglio.quote');
  const ruota = async (l, h) => { w.innerWidth = l; w.innerHeight = h; w.dispatchEvent(new w.Event('resize')); await aspetta(30); };
  const presa = key => d.querySelector('.dt-presa').dispatchEvent(new w.KeyboardEvent('keydown', { key, bubbles: true }));
  d.querySelector('.ea-apri').click(); await aspetta(20);
  const id = d.querySelector('.ea-riga a').dataset.sel;
  await va('#/nodo/' + id);
  assert.ok(!f.hidden && d.querySelector('#centro .ea-cat'), 'il foglio sale e sotto resta l\'elenco');
  assert.equal(d.querySelector('#centro [aria-current="true"]').dataset.sel, id, 'riga scelta evidenziata');
  assert.equal(quota(), quote[1]);
  // altezza: frecce, tocco sulla presa, una scelta nuova rialza il foglio abbassato
  presa('ArrowUp'); assert.equal(quota(), quote[2]);
  d.querySelector('.dt-presa').click(); assert.equal(quota(), quote[0]);
  await va(d.querySelector('#dt-corpo .vt-voce a').getAttribute('href'));
  assert.equal(quota(), quote[1]); assert.match(testo(d), /Storia del/);
  await va(d.querySelector('#dt-testa .t-indietro').getAttribute('href'));
  assert.equal(w.location.hash, '#/nodo/' + id);
  presa('ArrowDown'); presa('ArrowDown'); await aspetta(40);
  assert.ok(f.hidden && w.location.hash === '#/albero', 'sotto la prima quota si chiude');
  // grafico con il pulsante: nomi sulle linee; ruotando: albero intero; raddrizzando torna l'elenco
  d.querySelector('#centro [data-az="grafico"]').click(); await aspetta(20);
  assert.ok(d.body.classList.contains('con-grafico') && d.querySelector('#albero .al-largo .al-nome'));
  d.querySelector('#albero [data-az="grafico"]').click(); await aspetta(20);
  assert.ok(!d.body.classList.contains('con-grafico') && !d.querySelector('#albero .ar'));
  await ruota(844, 390);
  assert.ok(d.body.classList.contains('con-grafico') && d.querySelector('#albero .ar.ev .ar-n') && !d.querySelector('#albero .al-largo'));
  d.querySelector('#albero .ar.ev').click(); await aspetta(40);
  assert.ok(!f.hidden && d.querySelector('#albero .ar[aria-current]'), 'girato, il dettaglio sta accanto');
  await ruota(390, 844);
  assert.ok(!d.body.classList.contains('con-grafico') && !f.hidden);
  await va('#/impostazioni'); await ruota(844, 390);
  assert.ok(!d.body.classList.contains('con-grafico'), 'le impostazioni non lasciano il posto al grafico');
  assert.deepEqual(errori, []);
});

test('correzioni: giusto, nuvoletta, parole del filone, stella', async () => {
  const { d, va, errori } = await apri();
  await va('#/nodo/' + idDi('Processo'));
  const giusto = d.querySelector('[data-az="giusto"]');
  if (giusto) { giusto.click(); await aspetta(40); }
  dove(d).querySelector('[data-az="info"]').click(); await aspetta(10);
  assert.equal(d.getElementById('nuvola').hidden, false);
  assert.match(d.getElementById('nuvola').textContent, /Apri la Guida/);
  d.querySelector('[data-az="parole"]').click(); await aspetta(20);
  assert.match(d.getElementById('foglio').textContent, /Ripristina quelle automatiche/);
  d.getElementById('pf-nuova').value = 'Levante';
  d.getElementById('pf-form').dispatchEvent(new d.defaultView.Event('submit', { cancelable: true })); await aspetta(10);
  d.getElementById('pf-salva').click(); await aspetta(60);
  assert.ok([...d.querySelectorAll('.parola')].some(p => p.textContent === 'Levante'));
  d.querySelector('#dt-testa [data-az="stella"]').click(); await aspetta(40);
  await va('#/preferiti');
  assert.match(testo(d), /Processo/);
  assert.deepEqual(errori, []);
});

test('impostazioni senza "fermo", francese tradotto, fonti con Google News, guida', async () => {
  const { d, w, va, errori } = await apri();
  await va('#/impostazioni');
  assert.match(testo(d), /All'apertura dell'app/); assert.match(testo(d), /Animazione di apertura/);
  assert.ok(!/Quando è fermo/.test(testo(d)));
  assert.equal(d.querySelector('[data-az="lingua"][data-id="fr"]').getAttribute('aria-pressed'), 'false');
  assert.equal(d.querySelector('[data-az="lingua"][data-id="es"]').getAttribute('aria-pressed'), 'true');
  const sw = d.querySelector('[data-az="splash"]');
  sw.click(); await aspetta(30);
  assert.equal(d.defaultView.localStorage.getItem('scia.splash'), '0');
  await va('#/fonti');
  const righe = [...d.querySelectorAll('.fonte-riga')].map(r => r.textContent.replace(/\s+/g, ' '));
  assert.equal(righe.length, 9);
  for (const f of ['RSI', 'EFE', 'RTVE', 'Reuters']) assert.ok(righe.find(r => r.startsWith(' ' + f) || r.includes(f + ' ')).includes('via Google News'), f);
  // criterio (c) della 1.0: nessuna fonte silenziosa, né ferma del tutto né con un feed solo
  w.eval(`Object.assign(S.D.fontiStato.bbc, { ok: false, errore: 'x', dal: '2026-11-25T09:05:00Z' }); S.D.fontiStato.ansa.errore = 'x'; disegna()`);
  const riga = n => [...d.querySelectorAll('.fonte-riga')].find(r => r.querySelector('[data-az="fonte"]').dataset.id === n).textContent;
  assert.match(riga('bbc'), /Non risponde dalle \d\d:05 del 25 nov 2026/);
  assert.match(riga('ansa'), /Un feed non risponde/);
  await va('#/guida/3');
  assert.match(testo(d), /Seguiti, preferiti e letti/);
  assert.deepEqual(errori, []);
});

test('computer: riquadri, albero con comandi sulle righe, percorso una volta, maniglie, selezione e letti', async () => {
  const { d, w, va, errori } = await apri('#/oggi', 1440);
  const porto = idDi(PORTO), tasto = (el, key, altro = {}) => el.dispatchEvent(new w.KeyboardEvent('keydown', { key, bubbles: true, ...altro }));
  assert.ok(!d.getElementById('esploratore'), 'niente colonna di sinistra');
  assert.deepEqual([...d.querySelectorAll('.t-nav a')].map(a => a.title), ['Prima pagina']);
  // prima pagina a giornale: un'apertura, le spalle, poi le fasce; Seguiti toglie i rami non seguiti e resta salvato
  assert.equal(d.querySelectorAll('#centro .pp-alto .pp-apre').length, 1);
  assert.ok(d.querySelectorAll('#centro .pp-spalla').length >= 1 && new Set([...d.querySelectorAll('#centro .oc-tit')].map(x => x.textContent)).size === d.querySelectorAll('#centro .oc-tit').length);
  const carte = () => d.querySelectorAll('#centro .oggi-carta').length, tutte = carte();
  w.eval(`Motore.segui(S.I, 'cronaca', false); reindicizza(); disegna()`);
  assert.equal(carte(), tutte, 'Tutto: anche i rami non seguiti');
  d.querySelector('[data-az="prima"][data-id="seguiti"]').click(); await aspetta(40);
  assert.ok(carte() < tutte && w.eval('S.D.imp.prima') === 'seguiti');
  w.eval(`Motore.segui(S.I, 'cronaca', true); reindicizza()`); d.querySelector('[data-az="prima"][data-id="tutto"]').click(); await aspetta(40);

  // tutte le categorie insieme, entro il limite di righe
  const righe = () => [...d.querySelectorAll('#albero .ar')], cat = () => righe().filter(x => x.matches('.cat')).length;
  assert.ok(cat() > 1 && righe().length <= w.eval('S.D.par.albero.righe'), 'categorie e righe');
  assert.ok(d.querySelector('#albero .ar.ev .pt') && d.querySelector('#albero .al-t'), 'punti e titoli delle tappe');
  // filtri: la testata non li ripete; Preferiti vuoto, poi di nuovo Seguiti
  d.querySelector('[data-az="filtro-albero"][data-id="preferiti"]').click(); await aspetta(40);
  assert.equal(righe().length, 0); assert.equal(w.location.hash, '#/preferiti');
  d.querySelector('[data-az="filtro-albero"][data-id="seguiti"]').click(); await aspetta(40);
  assert.ok(righe().length); assert.equal(w.location.hash, '#/oggi');
  // un clic su un punto: a destra la storia, al centro la sua vicenda, nell'albero punto e riga
  const punto = d.querySelector('#albero .ar.ev .pt[data-az="albero-storia"]'), [sid, nid] = [punto.dataset.id, punto.dataset.x];
  punto.click(); await aspetta(40);
  assert.equal(w.location.hash, `#/storia/${sid}/${nid}`);
  assert.equal(d.querySelector('#albero .pt.scelto').dataset.id, sid);
  assert.equal(d.querySelector('#albero .ar[aria-current]').dataset.id, nid);
  assert.ok(d.querySelector(`#centro [data-az="segui"][data-id="${nid}"]`), 'al centro la vicenda della storia');
  // le frecce passano al nodo vicino, nell'ordine dell'albero
  const ordine = righe().filter(x => !x.matches('.cat')).map(x => x.dataset.id);
  d.querySelector('[data-az="vicino"][data-id="1"]').click(); await aspetta(40);
  assert.equal(w.location.hash, '#/nodo/' + ordine[(ordine.indexOf(nid) + 1) % ordine.length]);
  d.querySelector('[data-az="vicino"][data-id="-1"]').click(); await aspetta(40);
  assert.equal(w.location.hash, '#/nodo/' + nid);
  await va('#/nodo/' + porto);
  assert.equal(d.querySelector('#albero .ar.ev[aria-current]').dataset.id, porto, 'la vicenda aperta è evidenziata');
  assert.equal(d.querySelectorAll('.nd-perc').length, 1, 'percorso una volta sola');
  assert.match(d.querySelector('#centro .nd-perc').textContent, /Giustizia/);
  assert.match(d.getElementById('storia').textContent, /Storia del/, 'a destra l\'ultima storia della vicenda');
  // maniglia da tastiera: si allarga, resta salvata, in fondo si chiude, la striscia riapre
  const r = d.getElementById('r-albero'), man = r.querySelector('.maniglia');
  assert.equal(man.getAttribute('aria-orientation'), 'horizontal');
  tasto(man, 'ArrowDown'); await aspetta(20);
  assert.equal(man.getAttribute('aria-valuenow'), '416');
  tasto(man, 'Home'); tasto(man, 'ArrowUp'); await aspetta(20);
  assert.ok(r.classList.contains('chiuso'));
  // ogni disposizione ha le sue misure
  d.querySelector('[data-az="disposizione"][data-id="sinistra"]').click(); await aspetta(30);
  assert.equal(d.getElementById('corpo').dataset.disp, 'sinistra');
  assert.ok(!r.classList.contains('chiuso')); assert.equal(man.getAttribute('aria-orientation'), 'vertical');
  d.querySelector('[data-az="disposizione"][data-id="alto"]').click(); await aspetta(30);
  assert.ok(r.classList.contains('chiuso'));
  r.querySelector('[data-az="riapri"]').click(); await aspetta(20);
  assert.equal(man.getAttribute('aria-valuenow'), '400');
  // stella e menu sulla riga, senza aprirla
  const altra = [...d.querySelectorAll('#albero .ar.ev')].find(x => x.dataset.id !== porto).dataset.id, prima = w.location.hash;
  d.querySelector(`#albero [data-az="stella"][data-id="${altra}"]`).click(); await aspetta(30);
  assert.equal(d.querySelector(`#albero [data-az="stella"][data-id="${altra}"]`).getAttribute('aria-pressed'), 'true');
  d.querySelector(`#albero [data-az="menu"][data-id="${altra}"]`).click(); await aspetta(10);
  assert.match(d.getElementById('foglio').textContent, /Rinomina.*Unisci con.*Sposta in.*Segna come letta.*Nascondi.*Esporta/);
  assert.equal(w.location.hash, prima);
  d.querySelector('[data-az="chiudi-foglio"]').click();
  d.querySelector('#albero .ar.cat [data-az="menu"]').click(); await aspetta(10);
  assert.match(d.getElementById('foglio').textContent, /Segna come letta/, 'letti per categoria');
  d.querySelector('[data-az="chiudi-foglio"]').click();
  // selezione con Ctrl e Segna come letti
  for (let i = 0; i < 2; i++) { d.querySelector('#albero .ar.ev:not([aria-selected="true"])').dispatchEvent(new w.MouseEvent('click', { bubbles: true, ctrlKey: true })); await aspetta(20); }
  assert.match(d.querySelector('.barra-sel').textContent, /2 selezionati.*Segna come letti.*Sposta in.*Unisci.*Non seguire/);
  d.querySelector('[data-az="sel-letti"]').click(); await aspetta(60);
  assert.ok(!d.querySelector('.barra-sel'));
  // scala dell'albero
  d.querySelector('#albero [data-az="scala"][data-id="mesi"]').click(); await aspetta(40);
  assert.equal(d.querySelector('#albero [data-az="scala"][data-id="mesi"]').getAttribute('aria-pressed'), 'true');
  // storia a destra, impostazioni sopra: sotto resta tutto
  tasto(d.querySelector('#r-storia .maniglia'), 'Enter'); await aspetta(20);
  assert.ok(d.getElementById('r-storia').classList.contains('chiuso'));
  await va(d.querySelector('.vt-voce a').getAttribute('href'));
  assert.ok(!d.getElementById('r-storia').classList.contains('chiuso'), 'una storia scelta riapre il suo riquadro');
  assert.match(d.getElementById('storia').textContent, /Storia del/);
  assert.match(testo(d), /Porto di Levante/, 'il centro resta sul nodo');
  const storia = w.location.hash;
  await va('#/impostazioni');
  assert.match(d.getElementById('pannello').textContent, /Aspetto/);
  assert.match(testo(d), /Porto di Levante/); assert.match(d.getElementById('storia').textContent, /Storia del/);
  tasto(d.body, 'Escape'); await aspetta(40);
  assert.equal(w.location.hash, storia); assert.ok(d.getElementById('pannello').hidden);
  assert.deepEqual(errori, []);
});

test('aspetti: primo avvio, scelta salvata, segno e parola vicenda', async () => {
  const { d, w, va, errori } = await apri('#/impostazioni', 1440);
  assert.equal(d.documentElement.dataset.aspetto, 'bosco');
  assert.deepEqual([...d.querySelectorAll('.asp strong')].map(x => x.textContent), ['Come il dispositivo', 'Bosco', 'Notte', 'Gomitolo']);
  assert.ok(d.querySelector('.asp-s[data-aspetto="notte"] .segno'), 'anteprima del segno');
  d.querySelector('[data-az="tema"][data-id="gomitolo"]').click(); await aspetta(40);
  assert.equal(d.documentElement.dataset.aspetto, 'gomitolo');
  assert.equal(w.localStorage.getItem('scia.tema'), 'gomitolo');
  assert.equal(d.querySelector('meta[name="theme-color"]').content, '#FFF9F1');
  for (const h of ['#/oggi', '#/albero', '#/preferiti', '#/cerca', '#/nodo/giustizia', '#/nodo/' + idDi(PORTO), '#/guida', '#/guida/2', '#/guida/3', '#/guida/6']) {
    await va(h);
    assert.ok(!/sotto-filon|[—·]/i.test(d.getElementById('app').textContent), h);
  }
  assert.deepEqual(errori, []);
  const scuro = await apri('#/oggi', 390, true);
  assert.equal(scuro.d.documentElement.dataset.aspetto, 'notte');
});

test('dati: le vicende ferme arrivano dal loro file, che si riscarica solo quando cambia', async () => {
  const vecchie = JSON.parse(fs.readFileSync(path.join(DATI, 'albero-vecchie.json'), 'utf8')).nodi;
  const { w, chiesti, errori } = await apri();
  assert.ok(vecchie.length && vecchie.every(n => w.eval(`S.D.nodi.has(${JSON.stringify(n.id)})`)));
  assert.equal(w.eval('S.D.nodi.size'), albero.length);
  // giro successivo: cambia solo albero.json
  chiesti.length = 0;
  await w.eval(`(async () => { const vero = window.fetch; window.fetch = async u => { const r = await vero(u); return /indice\\.json/.test(u) ? { ...r, json: async () => { const i = await r.json(); i.giro = '2026-11-27T13:00:00Z'; i.albero.sha = 'nuovo'; return i; } } : r; }; await aggiorna(true); })()`);
  await aspetta(100);
  assert.ok(chiesti.includes('albero.json') && !chiesti.includes('albero-vecchie.json'), chiesti.join(' '));
  assert.equal(w.eval('S.D.nodi.size'), albero.length, 'nessuna vicenda sparisce');
  assert.deepEqual(errori, []);
});

test('antefatti: si scaricano aprendo la vicenda, stanno in cima al racconto e portano all\'articolo', async () => {
  const { w, d, va, chiesti, errori } = await apri(), id = idDi(PORTO), f = `antefatti/${id}.json`;
  w.eval(`{ const vero = window.fetch; window.fetch = async u => { const r = await vero(u); return u.includes('${f}') ? { ok: true, json: async () => [{ id: 'a1', t: 'Il primo ricorso', d: '2026-09-01T08:00:00Z', f: 'ansa', u: 'https://news.google.com/rss/articles/1' }] } : r; }; }`);
  await va('#/nodo/' + id);
  assert.ok(!chiesti.includes(f), 'senza antefatti non si chiede nulla');
  await va('#/albero');
  w.eval(`S.D.nodi.get('${id}').ant = 1`);
  await va('#/nodo/' + id); await aspetta(60);
  assert.match(d.querySelector('.antefatti .ant').textContent, /Antefatti.*1 set 2026.*Il primo ricorso/);
  dove(d).querySelector('[data-az="scala"][data-id="mesi"]').click(); await aspetta(40);
  const primo = dove(d).querySelector('.verticale .vt-voce a');
  assert.equal(primo.getAttribute('href'), 'https://news.google.com/rss/articles/1');
  assert.match(w.eval(`Motore.markdown(S.I, '${id}')`), /## Racconto\n\n- 1 set 2026: \[Il primo ricorso\]/);
  await va('#/albero');
  await va('#/nodo/' + id);
  assert.equal(chiesti.filter(p => p === f).length, 1, 'una volta sola');
  assert.deepEqual(errori, []);
});

test('telefono: accanto al nome di una categoria restano solo freccia e menu', async () => {
  const { d, va } = await apri();
  await va('#/albero');
  const b = d.querySelector('.ea-apri');
  assert.equal(b.querySelector('strong').parentElement.className, 'ea-t');
  assert.match(b.querySelector('.ea-t .mu').textContent, /filon/);
  assert.equal(b.querySelector('.etichetta'), null);
});

test('i vettori si scaricano solo dopo una correzione, i giorni anche dopo una ricostruzione', async () => {
  const { w, chiesti, errori } = await apri();
  const vettori = () => chiesti.filter(p => p.startsWith('vettori/')).length, giorni = () => chiesti.filter(p => p.startsWith('giorni/')).length;
  assert.equal(vettori(), 0);
  await w.eval(`(() => { const s = S.D.storie.values().next().value; return cambia(sc => { sc.tolte.push(s.id + '|' + s.s[0].id); }); })()`); await aspetta(80);
  assert.ok(vettori() > 0 && w.eval('Object.keys(S.D.vettori).length') > 0);
  const v = vettori(), g = giorni();
  await w.eval('aggiorna()');
  assert.equal(vettori(), v, 'già scaricati'); assert.equal(giorni(), g);
  w.eval('S.meta.ricostruito = 0; S.meta.scaricati = Object.fromEntries(Object.entries(S.meta.scaricati).filter(([k]) => !k.startsWith("giorni/")))');
  await w.eval('aggiorna()');
  assert.equal(giorni(), 2 * g); assert.equal(vettori(), 2 * v);
  assert.deepEqual(errori, []);
});

test('riavvolgi: l\'albero com\'era in un altro giorno, poi di nuovo oggi', async () => {
  const { d, w, errori } = await apri('#/oggi', 1440, false, 900);
  const righe = () => d.querySelectorAll('#albero .ar.ev').length, punti = () => d.querySelectorAll('#albero .pt').length, ora = [righe(), punti()];
  d.querySelector('[data-az="riavvolgi"]').click(); await aspetta(20);
  const c = d.getElementById('al-cursore');
  assert.ok(Number(c.min) < -30);
  assert.deepEqual([righe(), punti()], ora, 'aperto parte da oggi');
  c.value = -40; c.dispatchEvent(new w.Event('input', { bubbles: true }));
  assert.equal(d.getElementById('al-cursore'), c, 'il cursore non si ridisegna mentre si trascina');
  assert.match(d.querySelector('.al-tempo output').textContent, /^18 ott 2026$/);
  assert.match(d.querySelector('.al-tk .oggi').textContent, /^18 ott$/);
  assert.ok(punti() > 0 && punti() !== ora[1]);
  const dopo = w.eval('S.alb.righe.flatMap(r => r.punti || []).filter(p => new Date(p.d) > alMomento()).length');
  assert.equal(dopo, 0, 'niente dal futuro');
  d.querySelector('[data-az="riproduci"]').click(); await aspetta(20);
  assert.ok(d.querySelector('[data-az="riproduci"][aria-label="Ferma"]'));
  d.querySelector('[data-az="riproduci"]').click(); await aspetta(20);
  d.querySelector('[data-az="riavvolgi"]').click(); await aspetta(20);
  assert.ok(!d.getElementById('al-cursore')); assert.deepEqual([righe(), punti()], ora);
  assert.deepEqual(errori, []);
});
