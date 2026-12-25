// Test del motore (punto 125): letti, trascinamento, Separa, correzioni, Oggi, albero, copia di sicurezza.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const fs = require('fs');
const Motore = require('../src/30-motore.js');
const PAR = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'raccoglitore', 'parametri.json'), 'utf8')).app;

const G = 86400000;
const ADESSO = new Date('2026-11-27T08:00:00Z').getTime();
const giorni = n => new Date(ADESSO - n * G).toISOString().replace(/\.\d+Z$/, 'Z');
// vettori finti: direzione fissa in base64 (384 byte int8)
const vec = k => { const b = Buffer.alloc(384); b[k] = 127; b[(k + 1) % 384] = 60; return b.toString('base64'); };

function dati(extra = {}) {
  const nodi = [
    { id: 'giustizia', tipo: 'categoria', nome: 'Giustizia', gen: null, stato: 'in corso', o: 0 },
    { id: 'politica', tipo: 'categoria', nome: 'Politica', gen: null, stato: 'in corso', o: 1 },
    { id: 'giustizia.inchieste', tipo: 'filone', nome: 'Inchieste', gen: 'giustizia', stato: 'in corso', o: 2 },
    { id: 'politica.italia', tipo: 'filone', nome: 'Italia', gen: 'politica', stato: 'in corso', o: 3 },
    { id: 'porto', tipo: 'sotto', nome: 'Porto di Levante, appalti', gen: 'giustizia.inchieste', stato: 'in corso', nato: giorni(80), alias: ['vecchio'], parole: [] },
    { id: 'indagini', tipo: 'sotto', nome: 'Indagini', gen: 'porto', stato: 'concluso', nato: giorni(70), chiuso_il: giorni(20), chiusa: 's2' },
    { id: 'processo', tipo: 'sotto', nome: 'Processo', gen: 'porto', stato: 'in corso', nato: giorni(30) },
    { id: 'risarcimenti', tipo: 'sotto', nome: 'Risarcimenti', gen: 'porto', stato: 'in corso', nato: giorni(90) },
    { id: 'legge', tipo: 'sotto', nome: 'Legge elettorale', gen: 'politica.italia', stato: 'in corso', nato: giorni(40), chiuso_il: giorni(10), riaperto_il: giorni(0.2) }
  ];
  const storie = [
    { id: 's1', t: 'Perquisizioni nel porto', tl: 'it', n: ['n1'], nf: 2, p: giorni(70), u: giorni(70), s: [{ id: 'indagini', c: 0.8, m: 'sicura' }, { id: 'porto', c: 0.8, m: 'sicura' }] },
    { id: 's2', t: 'Chiuse le indagini', tl: 'it', n: ['n2'], nf: 2, p: giorni(20), u: giorni(20), s: [{ id: 'indagini', c: 0.9, m: 'sicura' }] },
    { id: 's3', t: 'Prima udienza del processo', tl: 'it', n: ['n3'], nf: 3, p: giorni(30), u: giorni(30), s: [{ id: 'processo', c: 0.8, m: 'sicura' }] },
    { id: 's4', t: 'Rinviata la terza udienza', tl: 'it', n: ['n4', 'n5'], nf: 2, p: giorni(1), u: giorni(0.5), s: [{ id: 'processo', c: 0.66, m: 'incerta' }, { id: 'vecchio', c: 0.7, m: 'sicura' }] },
    { id: 's5', t: 'Il Comune chiede i danni', tl: 'it', n: ['n6'], nf: 1, p: giorni(80), u: giorni(80), s: [{ id: 'risarcimenti', c: 0.8, m: 'sicura' }] },
    { id: 's6', t: 'Danni, seconda richiesta', tl: 'it', n: ['n7'], nf: 1, p: giorni(70), u: giorni(70), s: [{ id: 'risarcimenti', c: 0.8, m: 'sicura' }] },
    { id: 's7', t: 'Danni, terza richiesta', tl: 'it', n: ['n8'], nf: 1, p: giorni(60), u: giorni(60), s: [{ id: 'risarcimenti', c: 0.8, m: 'sicura' }] },
    { id: 's8', t: 'Firme per il referendum', tl: 'it', n: ['n9'], nf: 2, p: giorni(0.2), u: giorni(0.2), s: [{ id: 'legge', c: 0.75, m: 'sicura' }] }
  ];
  const notizie = [
    { id: 'n1', f: 'ansa', l: 'it', t: 'Perquisizioni nel porto', u: 'https://x/1', d: giorni(70) },
    { id: 'n2', f: 'ansa', l: 'it', t: 'Chiuse le indagini', u: 'https://x/2', d: giorni(20) },
    { id: 'n3', f: 'ansa', l: 'it', t: 'Prima udienza del processo', u: 'https://x/3', d: giorni(30) },
    { id: 'n4', f: 'ansa', l: 'it', t: 'Rinviata la terza udienza', u: 'https://x/4', d: giorni(0.5) },
    { id: 'n5', f: 'dw', l: 'de', t: 'Anhörung vertagt', it: { t: 'Udienza rinviata' }, u: 'https://x/5', d: giorni(0.6) },
    { id: 'n6', f: 'ansa', l: 'it', t: 'Il Comune chiede i danni', u: 'https://x/6', d: giorni(80) },
    { id: 'n7', f: 'ansa', l: 'it', t: 'Danni, seconda richiesta', u: 'https://x/7', d: giorni(70) },
    { id: 'n8', f: 'ansa', l: 'it', t: 'Danni, terza richiesta', u: 'https://x/8', d: giorni(60) },
    { id: 'n9', f: 'ansa', l: 'it', t: 'Firme per il referendum', u: 'https://x/9', d: giorni(0.2) }
  ];
  const fonti = [{ id: 'ansa', nome: 'ANSA', predefinita: true }, { id: 'dw', nome: 'Deutsche Welle', predefinita: true }];
  const D = {
    nodi: new Map(nodi.map(n => [n.id, n])), storie: new Map(storie.map(s => [s.id, s])), notizie: new Map(notizie.map(n => [n.id, n])),
    fonti, antefatti: new Map(), par: PAR, adesso: ADESSO, scelte: Motore.scelteVuote(PAR), imp: Motore.impostazioniVuote(fonti, PAR)
  };
  Object.assign(D.scelte, extra.scelte || {});
  Object.assign(D.imp, extra.imp || {});
  return D;
}

test('ultima storia, nuovo, letti e primo avvio (punti 64 e 71-72)', () => {
  const D = dati();
  let I = Motore.indice(D);
  assert.equal(Motore.ultima(I, 'processo'), giorni(0.5));
  assert.ok(Motore.nuovo(I, 'processo') && Motore.nonViste(I, 'processo') === 2);
  Motore.segnaLetti(I, ['giustizia'], ADESSO);
  assert.ok(!Motore.nuovo(I, 'processo') && Motore.nonViste(I, 'processo') === 0 && D.scelte.visti.indagini);
  const D2 = dati({ scelte: { primoAvvio: giorni(0.3) } });
  I = Motore.indice(D2);
  assert.ok(!Motore.nuovo(I, 'legge'));   // tutto ciò che c'era al primo avvio vale come già visto
  assert.equal(Motore.nonViste(I, 'legge'), 1);
});

test('trascinamento: sotto-filone su filone o sotto-filone, filone su categoria; Separa', () => {
  const D = dati();
  D.nodi.set('porto', { ...D.nodi.get('porto'), fuso_da: [{ id: 'vecchio', nome: 'Porto, vecchio', n: 1, storie: ['s4'] }] });
  let I = Motore.indice(D);
  assert.ok(Motore.puoCadere(I, ['processo'], 'politica.italia'));
  assert.ok(Motore.puoCadere(I, ['processo', 'risarcimenti'], 'legge'));
  assert.ok(!Motore.puoCadere(I, ['porto'], 'processo'));          // non dentro un proprio discendente
  assert.ok(!Motore.puoCadere(I, ['processo'], 'porto'));          // è già lì
  assert.ok(Motore.puoCadere(I, ['politica.italia'], 'giustizia'));
  assert.ok(!Motore.puoCadere(I, ['politica.italia'], 'giustizia.inchieste'));
  D.scelte.separati = [['porto', 'vecchio']];
  I = Motore.indice(D);
  assert.equal(Motore.nome(I, 'vecchio'), 'Porto, vecchio');
  assert.ok(Motore.storieDi(I, 'vecchio').some(s => s.id === 's4'));
  assert.ok(!Motore.storieDi(I, 'porto', false).some(s => s.id === 's4'));
});

test('alias, giusto, sposta, togli e impara dalle correzioni', () => {
  let I = Motore.indice(dati());
  assert.ok(Motore.storieDi(I, 'porto', false).some(s => s.id === 's4'));   // alias "vecchio" -> porto
  assert.equal(Motore.assegnazione(I, 's4', 'processo').m, 'incerta');
  I = Motore.indice(dati({ scelte: { giuste: ['s4|processo'] } }));
  assert.equal(Motore.assegnazione(I, 's4', 'processo').m, 'sicura');
  I = Motore.indice(dati({ scelte: { sposta: { s3: { da: 'processo', a: 'legge' } } } }));
  assert.ok(!Motore.storieDi(I, 'processo').some(s => s.id === 's3'));
  assert.ok(Motore.storieDi(I, 'legge').some(s => s.id === 's3'));
  I = Motore.indice(dati({ scelte: { tolte: ['s5|risarcimenti'] } }));
  assert.ok(!Motore.storieDi(I, 'risarcimenti').some(s => s.id === 's5'));
  // impara: s6 identica a s5 spostata da risarcimenti a processo
  const D = dati({ scelte: { sposta: { s5: { da: 'risarcimenti', a: 'processo' } } } });
  I = Motore.indice(D);
  assert.ok(Motore.storieDi(I, 'risarcimenti', false).some(s => s.id === 's6'));  // senza vettori non impara
  D.vettori = { s5: vec(5), s6: vec(5) };
  I = Motore.indice(D);
  assert.ok(Motore.storieDi(I, 'processo', false).some(s => s.id === 's6'));
  assert.ok(!Motore.storieDi(I, 'risarcimenti', false).some(s => s.id === 's6'));
});

test('seguiti: un ramo seguito porta con se i sotto-filoni, le eccezioni restano', () => {
  const D = dati();
  const I = Motore.indice(D);
  assert.ok(Motore.seguito(I, 'processo'));
  Motore.segui(I, 'risarcimenti', false);
  assert.equal(Motore.seguito(I, 'risarcimenti'), false);
  assert.equal(Motore.statoSegui(I, 'giustizia'), 'in parte');
  Motore.segui(I, 'giustizia', true);
  assert.equal(Motore.statoSegui(I, 'giustizia'), 'seguita');
  assert.ok(Motore.seguito(I, 'risarcimenti'));
});

test('Oggi: per peso, in sezioni, senza bollettini ne doppioni padre-figlio, frase', () => {
  const I = Motore.indice(dati());
  const o = Motore.oggi(I, giorni(1.5));
  assert.deepEqual(o.carte.map(c => c.id), ['legge', 'processo']);
  assert.equal(o.frase, '2 vicende si sono mosse da ' + Motore.daQuando(giorni(1.5), ADESSO).slice(3) + '.');
  Motore.segnaLetti(I, ['legge'], ADESSO);
  assert.deepEqual(Motore.oggi(I, giorni(1.5)).carte.map(c => c.id), ['processo']);
  const vuoto = Motore.oggi(Motore.indice(dati()), giorni(0.01));
  assert.match(vuoto.frase, /^Nessuna novità dalle \d\d:\d\d\.$/);
  // sezioni, tappa precedente e giorno della vicenda
  const [legge, processo] = o.carte;
  assert.equal(processo.sez, 'riprese'); assert.equal(processo.prima.id, 's3'); assert.equal(processo.giorno, 30);  // dal 28 ott al 26 nov
  assert.equal(legge.sez, 'muove'); assert.equal(legge.prima, null);
  const D = dati(), nodo = (id, x) => D.nodi.set(id, { ...D.nodi.get(id), ...x });
  nodo('processo', { peso: 0.9 }); nodo('legge', { peso: 0.2, nato: giorni(0.3) });
  const p = Motore.oggi(Motore.indice(D), giorni(1.5)).carte;
  assert.deepEqual(p.map(c => [c.id, c.sez]), [['processo', 'riprese'], ['legge', 'nuove']]);  // vince il peso, non l'ora
  nodo('processo', { serie: true });
  assert.deepEqual(Motore.oggi(Motore.indice(D), giorni(1.5)).carte.map(c => c.id), ['legge', 'porto']);  // la stessa storia sta anche nel porto
});

test('prima pagina: tutto o solo i seguiti, rilevanza da peso, fonti, freschezza e ramo seguito', () => {
  const D = dati(), I = Motore.indice(D), q = PAR.prima.pesi;
  Motore.segui(I, 'giustizia', false);
  const I2 = Motore.indice(D), [legge, processo] = Motore.oggi(I2, giorni(1.5)).carte;
  assert.deepEqual([legge.id, legge.cat, processo.id, processo.cat], ['legge', 'politica', 'processo', 'giustizia']);  // anche i rami non seguiti
  const fresca = 1 - 0.2 * 24 / PAR.prima.fresca_ore;
  assert.ok(Math.abs(legge.ril - (q.fonti * 1 / PAR.prima.fonti_piene + q.fresca * fresca + q.seguito)) < 1e-9, 'una fonte, fresca, seguita');
  assert.ok(processo.ril < legge.ril && processo.liv >= legge.liv && processo.prime.length === 1);
  D.imp.prima = 'seguiti';
  assert.deepEqual(Motore.oggi(Motore.indice(D), giorni(1.5)).carte.map(c => c.id), ['legge']);
});

test('tappe, punti e legami: storie finché mancano le tappe, tappe che restano, lingue, correzioni', () => {
  const D = dati({ imp: { lingueOriginali: ['it'] } }), nodo = (id, x) => D.nodi.set(id, { ...D.nodi.get(id), ...x });
  assert.deepEqual(Motore.tappe(Motore.indice(D), 'processo').map(x => x.id), ['s3', 's4']);
  nodo('processo', { tappe: [{ id: 'andata', t: 'Der Prozess', tl: 'de', it: 'Il processo', d: giorni(300), nf: 2 }, { id: 's3', t: 'x', tl: 'it', d: giorni(30), nf: 1 }, { id: 's4', t: 'y', tl: 'it', d: giorni(1), nf: 2 }],
    legami: [{ id: 'legge', tipo: 'a', d: giorni(3) }, { id: 'vecchio', tipo: 'a', d: giorni(2) }, { id: 'sparita', tipo: 'da', d: giorni(1) }] });
  let I = Motore.indice(D);
  const tt = Motore.tappe(I, 'processo');
  assert.deepEqual(tt.map(x => [x.id, !!x.s]), [['andata', false], ['s3', true], ['s4', true]]);
  assert.deepEqual(Motore.titoloTappa(I, tt[0]), { t: 'Il processo', l: 'it', tradotto: 'de', originale: 'Der Prozess' });
  assert.equal(Motore.titoloTappa(I, tt[1]).t, 'Prima udienza del processo');
  assert.equal(Motore.giorno(I, 'processo', ADESSO), 301);
  assert.deepEqual(['oggi', 'settimane', 'mesi'].map(f => Motore.punti(I, 'processo', f).length), [1, 2, 3]);
  assert.equal(Motore.copertura(I, 'processo', 'mesi'), 2 + 1 + 2);  // storie per numero di fonti
  assert.deepEqual(Motore.legami(I, 'processo', 'a').map(l => l.id), ['porto', 'legge']);  // alias seguiti, dalla più recente
  assert.deepEqual(Motore.legami(I, 'processo', 'da'), []);
  D.scelte.tolte = ['s3|processo'];
  I = Motore.indice(D);
  assert.deepEqual(Motore.tappe(I, 'processo').map(x => x.id), ['andata', 's4']);
});

test('righe dell\'albero: vive nella finestra, le più coperte entro il limite, filtri, scelta e "mostra tutto"', () => {
  const D = dati(), righe = (o = {}) => Motore.righe(Motore.indice(D), o), id = rr => rr.map(r => r.id);
  assert.deepEqual(id(righe()), ['giustizia', 'giustizia.inchieste', 'porto', 'indagini', 'processo', 'politica', 'politica.italia', 'legge']);  // l'ultima cominciata per prima; risarcimenti tace da 60 giorni
  assert.ok(id(righe({ finestra: 'mesi' })).includes('risarcimenti'));
  assert.deepEqual(id(righe({ finestra: 'oggi', cat: 'politica' })), ['politica', 'politica.italia', 'legge']);
  assert.ok(id(righe({ scelto: 'risarcimenti' })).includes('risarcimenti'), 'la vicenda scelta c\'è sempre');
  // limite: passano le più coperte, il resto a richiesta
  D.par = { ...PAR, albero: { ...PAR.albero, righe: 4 } };
  const poche = righe();
  assert.deepEqual(id(poche), ['giustizia', 'giustizia.inchieste', 'porto', 'processo']);
  assert.deepEqual([poche[1].n, poche[1].tot], [2, 3]);
  assert.ok(id(righe({ aperti: new Set(['giustizia.inchieste']) })).includes('indagini'));
  assert.deepEqual(id(righe({ chiusi: new Set(['giustizia']) })), ['giustizia']);
  // preferiti: solo ciò che ha la stella (anche una storia) e i suoi genitori, anche fuori finestra
  D.scelte.stelle = ['s5'];
  assert.deepEqual(id(righe({ filtro: 'preferiti' })), ['giustizia', 'giustizia.inchieste', 'porto', 'risarcimenti']);
  // seguiti e tutti
  D.scelte.stelle = []; D.scelte.nonSeguiti = ['politica']; D.scelte.seguiti = ['giustizia']; D.par = PAR;
  assert.ok(!id(righe()).includes('legge') && id(righe({ filtro: 'tutti' })).includes('legge'));
  // titoli: dall'ultimo all'indietro, solo dove c'è posto
  assert.deepEqual(Motore.posti([10, 50, 55, 97], { titolo_min: 13, titolo_max: 36 }), [{ i: 3, da: 61, a: 97, dx: true }, { i: 0, da: 10, a: 61 }]);
  assert.deepEqual(Motore.posti([92, 97], { titolo_min: 13, titolo_max: 36 }), [], 'senza posto resta il nome');
});

test('lingue e fonti: traduzione segnalata, lingue nascoste, fonti spente', () => {
  const D = dati({ imp: { lingueOriginali: ['it'] } });
  const I = Motore.indice(D);
  const s = D.storie.get('s4');
  assert.equal(Motore.notizieVisibili(I, s).length, 2);
  D.storie.get('s4').t = 'Anhörung vertagt';
  const t = Motore.titolo(I, s);
  assert.equal(t.t, 'Udienza rinviata'); assert.equal(t.tradotto, 'de');
  const I2 = Motore.indice(dati({ imp: { altreLingue: 'nascondi', lingueOriginali: ['it'] } }));
  assert.equal(Motore.notizieVisibili(I2, s).length, 1);
  const I3 = Motore.indice(dati({ imp: { fonti: { ansa: false, dw: true } } }));
  assert.equal(Motore.fontiVisibili(I3, s), 1);
});

test('ricerca, Markdown e copia di sicurezza senza doppioni', () => {
  const D = dati();
  const I = Motore.indice(D);
  assert.ok(Motore.cerca(I, 'udienza').storie.some(s => s.id === 's4'));
  assert.ok(Motore.cerca(I, 'udienza rinviata').storie.some(s => s.id === 's4'));   // anche nei titoli tradotti
  assert.ok(Motore.cerca(I, 'levante').nodi.includes('porto'));
  const md = Motore.markdown(I, 'processo');
  assert.match(md, /^# Processo\n/); assert.match(md, /\[Rinviata la terza udienza\]\(https:\/\/x\/4\)/);
  D.scelte.stelle = ['s1']; D.scelte.note = { processo: 'nota' };
  const c = JSON.parse(JSON.stringify(Motore.copia(I)));
  const r = Motore.unisciCopia(D, c, 'unisci');
  assert.deepEqual(r.scelte.stelle, ['s1']);
  assert.equal(new Set(r.scelte.seguiti).size, r.scelte.seguiti.length);
  const r2 = Motore.unisciCopia({ ...D, scelte: Motore.scelteVuote(PAR) }, c, 'sostituisci');
  assert.equal(r2.scelte.note.processo, 'nota');
  assert.throws(() => Motore.unisciCopia(D, { app: 'altro' }, 'unisci'));
});

test('albero degli eventi: intervallo e tacche; francese tradotto per chi aveva il predefinito', () => {
  const giorniDi = (f, prima) => { const [da, a] = Motore.intervallo(f, prima, ADESSO, PAR); assert.ok(a > ADESSO); return Math.round((ADESSO - da) / G); };
  assert.deepEqual([giorniDi('oggi'), giorniDi('settimane'), giorniDi('mesi'), giorniDi('mesi', giorni(400))], [3, 30, PAR.finestre.mesi, 400]);
  const [d2, a2] = Motore.intervallo('mesi', giorni(200), ADESSO, PAR);
  assert.ok(Motore.tacche(ADESSO - 30 * 3600000, ADESSO).every(t => t.et === '' || /^\d\d:\d\d$|^\d+ [a-z]{3}$/.test(t.et)));
  assert.ok(Motore.tacche(d2, a2).length >= 5 && Motore.tacche(d2, a2).every(t => /^[a-z]{3}$/.test(t.et)));
  const imp = Motore.migra({ lingueOriginali: ['it', 'en', 'fr', 'es'], fermo: 30, scala: 'mesi' }, PAR);
  assert.deepEqual(['adatta', 'giorni', 'settimane', 'mesi', 'anni', 'oggi'].map(scala => Motore.migra({ scala }, PAR).scala), ['settimane', 'oggi', 'settimane', 'mesi', 'mesi', 'oggi']);
  assert.deepEqual(imp.lingueOriginali, ['it', 'en', 'es']); assert.ok(imp.v02 && !('fermo' in imp));
  assert.deepEqual(Motore.migra({ lingueOriginali: ['it', 'fr'] }, PAR).lingueOriginali, ['it', 'fr']);   // scelta propria: resta
  assert.deepEqual(Motore.impostazioniVuote([], PAR).lingueOriginali, ['it', 'en', 'es']);
  assert.deepEqual(['auto', 'chiaro', 'scuro', 'gomitolo'].map(tema => Motore.migra({ tema, v02: true }, PAR).tema), ['auto', 'bosco', 'notte', 'gomitolo']);  // 0.3
  assert.deepEqual(Motore.migraScelte({ seguiti: ['politica', 'esteri'], attese: {} }).seguiti, ['politica', 'mondo']);
});
