/* 10-dati: indice, pezzi orari e giornalieri, albero e fonti dal sito (dati/).
   Scarica solo cio che manca o e cambiato (impronta sha). */
const Dati = (() => {
  const BASE = './dati/';
  async function json(percorso) {
    const r = await fetch(BASE + percorso, { cache: 'no-cache' });
    if (!r.ok) throw new Error(`${percorso}: risposta ${r.status}`);
    return r.json();
  }
  // vince la versione più recente: ultima notizia più tarda, poi più notizie, poi il pezzo più nuovo
  const prima = (a, b) => (!a || (b.u || '') > (a.u || '') || ((b.u || '') === (a.u || '') && (b.n || []).length >= (a.n || []).length));

  const primoAvvio = (par, adesso) => new Date(adesso - par.giorni_primo_avvio * 86400000).toISOString().slice(0, 10);
  const vettoriQui = meta => Object.keys(meta.scaricati || {}).filter(k => k.startsWith('vettori/'));

  /** Aggiorna l'archivio. meta: {scaricati:{}, ultimoGiro, ultimoControllo}. Restituisce un riepilogo. */
  async function aggiorna(arch, meta, par, adesso = new Date()) {
    const indice = await json('indice.json');
    const scaricati = meta.scaricati || {};
    const esito = { nuoveStorie: 0, pezzi: 0, albero: false, giro: indice.giro };
    // il pregresso è stato rifatto: si riscaricano i giorni, non solo le ultime ore, e i vettori di prima non valgono più
    const rifatto = meta.ricostruito !== indice.ricostruito;
    if (rifatto) for (const k of vettoriQui(meta)) { delete scaricati[k]; await arch.togli('kv', [k]); }
    const assenza = rifatto || !meta.ultimoControllo || (adesso - new Date(meta.ultimoControllo)) > par.giorni_assenza_riassunti * 86400000;
    let elenco;
    if (assenza) {
      const da = primoAvvio(par, adesso);
      const ultimo = meta.ultimoControllo && !rifatto ? meta.ultimoControllo.slice(0, 10) : da;
      const dal = ultimo > da ? ultimo : da;
      elenco = indice.giorni.filter(g => g.id >= dal).map(g => ({ ...g, tipo: 'giorni' }));
      // le ore dei giorni scaricati risultano gia viste
      indice.ore.forEach(o => { if (o.id.slice(0, 10) >= dal) scaricati['ore/' + o.id] = o.sha; });
    } else {
      elenco = indice.ore.map(o => ({ ...o, tipo: 'ore' }));
    }
    elenco = elenco.filter(p => scaricati[p.tipo + '/' + p.id] !== p.sha);
    // le vicende ferme da giorni stanno in un file a parte (vec: true): si scarica solo il file cambiato
    const shaVec = (indice.albero_vecchie || {}).sha;
    if (scaricati.albero !== indice.albero.sha || scaricati.albero_vecchie !== shaVec) {
      const qui = await arch.tutti('nodi');
      const a = scaricati.albero !== indice.albero.sha ? await json('albero.json') : { nodi: qui.filter(n => !n.vec) };
      const v = !shaVec ? [] : scaricati.albero_vecchie !== shaVec ? (await json('albero-vecchie.json')).nodi : qui.filter(n => n.vec);
      const ids = new Set(a.nodi.map(n => n.id)), nodi = [...a.nodi, ...v.filter(n => !ids.has(n.id)).map(n => ({ ...n, vec: true }))];
      nodi.forEach(n => ids.add(n.id));
      // i nodi spariti (fusi o ricostruiti) escono anche dal dispositivo: le fusioni restano negli alias
      await arch.togli('nodi', qui.map(n => n.id).filter(id => !ids.has(id)));
      await arch.metti('nodi', nodi.map((n, i) => ({ ...n, o: i })));  // o: ordine dell'albero
      await arch.togli('storie', a.via || []);  // storie tolte o unite a un'altra dalla ricostruzione
      scaricati.albero = indice.albero.sha; scaricati.albero_vecchie = shaVec;
      esito.albero = true;
    }
    if (scaricati.fonti !== indice.fonti.sha) {
      await arch.scrivi('fonti', (await json('fonti.json')).fonti);
      scaricati.fonti = indice.fonti.sha;
    }
    if (indice.fonti_stato && scaricati.fonti_stato !== indice.fonti_stato.sha) {
      await arch.scrivi('fontiStato', await json('fonti-stato.json'));
      scaricati.fonti_stato = indice.fonti_stato.sha;
    }
    const esistenti = new Map((await arch.tutti('storie')).map(s => [s.id, s]));
    for (const p of elenco) {
      const pezzo = await json(`${p.tipo}/${p.id}.json`);
      await arch.metti('notizie', pezzo.notizie);
      const tenute = pezzo.storie.filter(s => prima(esistenti.get(s.id), s));
      tenute.forEach(s => { if (!esistenti.has(s.id)) esito.nuoveStorie++; esistenti.set(s.id, s); });
      await arch.metti('storie', tenute);
      scaricati[p.tipo + '/' + p.id] = p.sha;
      esito.pezzi++;
    }
    meta.scaricati = scaricati;
    meta.ricostruito = indice.ricostruito;
    meta.ultimoGiro = indice.giro;
    meta.ultimoControllo = adesso.toISOString();
    await arch.scrivi('meta', meta);
    return esito;
  }
  /** Primo giorno già scaricato (i riassunti più vecchi si scaricano solo a richiesta). */
  function primoGiorno(meta) {
    const g = Object.keys(meta.scaricati || {}).filter(k => k.startsWith('giorni/')).map(k => k.slice(7)).sort();
    return g[0] || null;
  }

  /** Scarica i riassunti giornalieri dal giorno 'dal' fino al primo già presente (al massimo 'quanti'). */
  async function vecchie(arch, meta, dal, quanti = 60) {
    const indice = await json('indice.json');
    const primo = primoGiorno(meta) || '9999';
    const scaricati = meta.scaricati || {};
    const elenco = indice.giorni.filter(g => g.id >= dal && g.id < primo && scaricati['giorni/' + g.id] !== g.sha).slice(-quanti);
    const esistenti = new Map((await arch.tutti('storie')).map(s => [s.id, s]));
    let nuove = 0;
    for (const p of elenco) {
      const pezzo = await json(`giorni/${p.id}.json`);
      await arch.metti('notizie', pezzo.notizie);
      const tenute = pezzo.storie.filter(s => prima(esistenti.get(s.id), s));
      tenute.forEach(s => { if (!esistenti.has(s.id)) nuove++; esistenti.set(s.id, s); });
      await arch.metti('storie', tenute);
      scaricati['giorni/' + p.id] = p.sha;
    }
    meta.scaricati = scaricati;
    await arch.scrivi('meta', meta);
    return nuove;
  }
  /** Vettori per imparare dalle correzioni: gli ultimi giorni più quelli delle storie corrette. Restituisce true se è cambiato qualcosa. */
  async function vettori(arch, meta, par, giorni, adesso = new Date()) {
    const indice = await json('indice.json'), scaricati = meta.scaricati || {}, da = primoAvvio(par, adesso);
    const servono = new Map((indice.vettori || []).filter(g => g.id >= da || giorni.includes(g.id)).map(g => ['vettori/' + g.id, g.sha]));
    const via = vettoriQui(meta).filter(k => !servono.has(k)), nuovi = [...servono].filter(([k, sha]) => scaricati[k] !== sha);
    for (const [k, sha] of nuovi) { await arch.scrivi(k, await json(k + '.json')); scaricati[k] = sha; }
    await arch.togli('kv', via); via.forEach(k => delete scaricati[k]);
    meta.scaricati = scaricati;
    await arch.scrivi('meta', meta);
    return nuovi.length + via.length > 0;
  }
  return { aggiorna, json, vecchie, primoGiorno, vettori, vettoriQui };
})();
