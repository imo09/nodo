# nodo (già scia) - istruzioni di realizzazione (v0.14, 25/12/2026)

App **nautargo** che mette in ordine da sola le notizie serie: politica, esteri, economia, giustizia, cronaca e pochi altri ambiti. Le raccoglie dai feed aperti delle testate, le raggruppa in storie e le appende a un albero di categorie, filoni e sotto-filoni, lungo una linea del tempo.

Lettori: chi realizza (tutto il documento) e Simo (sezioni A e T, più i passi a lui indirizzati).

Novità della v0.14 (0.4): una storia entra in una vicenda solo se ne continua almeno una (punto 41), con ricostruzione alla versione 3; Prima pagina al posto di Oggi, per rilevanza, con Tutto o Seguiti (punti 22, 69, 73-74); giri avviati ogni 30 minuti da un Worker (punto 29 bis); tasto Indietro che chiude menu e grafico (punto 73 ter); vicende ferme fuori da `albero.json` dopo 7 giorni. Novità della v0.13 (0.4): antefatti cercati su Google News (punti 46 ter, 58 bis), racconto in Mesi e anni (punti 78-79), righe del telefono con il titolo a tutta larghezza (punto 73 bis). Novità della v0.12 (0.4): vettori in file a parte e ogni storia in un solo riassunto (punti 53-57 bis, 60), primo avvio a 24 ore (punto 60), Riavvolgi (punto 78), fuori tema a 0,15 (punto 36), niente figli della domenica (punto 44), indirizzo nodo.nautargo.com. Novità della v0.11 (blocco 5, chiusura della 0.3): sul telefono barra con Albero, Preferiti e Cerca, albero a elenco, dettaglio in un foglio dal basso, grafico ruotando il telefono (punti 62, 67, 73-79, 84, 86, 125). Novità della v0.10 (blocco 4 della 0.3): albero di tutte le categorie con filtri e tre finestre di tempo, Oggi a sezioni, tappe e legami nella pagina della vicenda, vicende ferme in un file a parte (punti 53, 58, 67, 69, 74, 77-79, 84). Novità della v0.9 (blocco 2 della 0.3): vicende più strette, firma, bollettini, tappe, legami e peso (punti 39, 41-46 bis, 51, 58). Novità della v0.8 (blocco 3 della 0.3): tre aspetti con il loro segno (punti 90, 100-103), guscio del computer a tre riquadri senza colonna di sinistra (punto 84), comandi sulle righe dell'albero (punto 67), "vicenda" al posto di "sotto-filone" nell'interfaccia (punto 26). Novità della v0.7: raggruppamenti rivisti sui dati veri e pregresso ricostruito (punti 39, 41, 45, 45 bis); ora dell'ultimo giro spiegata (punto 73). Novità della v0.6 (0.2 realizzata): nome e marchio nodo, categoria Mondo e filoni per paese, niente stati, albero degli eventi, letti e selezione, pannelli ridimensionabili. Dettagli e motivi in `docs/scia-0.2-istruzioni.md` e `docs/scia-0.2-analisi-copia.md`; dove questo file e quelli divergono, vale questo file.

Legenda: **[deciso]** scelto da Simo. **[proposto]** scelta di questo documento: chi esegue la realizza così finché Simo non la cambia. **[da verificare]** da controllare sulla fonte ufficiale o con una prova prima di fissarla nel codice.

Sostituisce `scia-progetto-0.1.md` e `scia-progetto-0.2.md`. Mock: canvas "scia - mock 0.4" (computer chiaro e scuro, undici schermate telefono chiare e scure). Marchio: pagina "Il marchio di scia" e file in `marchio/` (punto 2). Prima versione: `scia-handoff-avvio.md`. I dati dei mock sono inventati.

## A. Quadro

1. **Obiettivo** [deciso]: seguire nel tempo le notizie serie, dalla politica all'economia alla cronaca. Gerarchia verso il basso (Categoria > Filone > Sotto-filone > Storia), tempo verso destra.
2. **Nome e marchio** [deciso, 3 dic 2026]: nodo, minuscolo. Segno: un tronco che arriva a un nodo e si apre in due rami, quello alto arriva al pallino ottone (oggi); nessun tratto tocca un altro, neppure con gli spessori dei tre aspetti (punto 100). Generato da `app/marchio/segno.py`; scritta in Space Grotesk 600. Indirizzo, repository e chiavi interne restano scia finché Simo non li cambia.
3. **L'app lavora da sola** [deciso]: raggruppa, assegna, crea sotto-filoni, chiude e riapre. L'utente segue, mette stelle e corregge di rado, con gesti piccoli. L'operatività umana non deve prevalere.
4. **Storia d'uso (collaudo)**: "Apro scia la mattina: leggo che 4 filoni si sono mossi. Tocco Processo, vedo la storia di ieri raccontata da 3 fonti, confronto i titoli e apro l'articolo. Senza aver creato nulla a mano, trovo già il sotto-filone nuovo della passerella crollata. In 30 secondi so a che punto sono."
5. **Destinazione** [deciso]: personale ora, pubblica dopo le prove. **Prezzo** [deciso]: gratis, senza pubblicità.
6. **Due parti**: il raccoglitore, un programma che gira su GitHub Actions ogni 15 minuti, e l'app, una web app installabile con i dati sul dispositivo. Nessun server **nautargo**.
7. **Deviazione consapevole**: il raccoglitore usa due piccoli modelli aperti, uno per la somiglianza fra frasi e uno per la traduzione. Girano sulla macchina di GitHub: nessuna API, nessun account, nessun dato dell'utente.

## B. Cosa non c'è, di proposito

8. **Niente API con chiave o a pagamento, niente IA in cloud.**
9. **Niente articoli copiati**: solo titolo, breve estratto del feed e link alla testata.
10. **Niente immagini delle testate.**
11. **Niente sport, gossip, spettacolo e cinema** [deciso], **niente commenti, classifiche dei più letti, feed basati sui clic.**
12. **Niente opinioni**: commenti, editoriali e dirette vengono scartati.
13. **Niente account, niente statistiche** nella 1.0.
14. **Niente notifiche** nella web app: arrivano con la versione nativa.
15. **Niente riassunti scritti da un'IA**: i titoli sono sempre quelli veri di una fonte.

## C. Lessico [deciso]

16. **Categoria**: il grande tema, solo ambiti seri [deciso]. Nove predefinite, ognuna con il suo colore e la sua icona (punto 103); Giustizia e Cronaca sono separate [deciso]. Seguite all'avvio: Politica, Esteri, Economia [deciso], Giustizia, Cronaca; le altre quattro stanno in Esplora con Segui. Filoni di partenza [proposto]:
    - (a) Politica: Italia, Unione europea, Regioni e comuni, Referendum ed elezioni;
    - (b) Mondo [deciso, al posto di Esteri]: Guerra in Ucraina, Medio Oriente, Organizzazioni internazionali, Difesa e conflitti, più i filoni dei paesi che nascono da soli;
    - (c) Economia: Conti pubblici e legge di bilancio, Mercati e borsa, Imprese e fusioni, Lavoro, Energia, Banche e tassi;
    - (d) Giustizia: Inchieste, Processi, Riforme della giustizia, Corti supreme e internazionali;
    - (e) Cronaca: Fatti, Incidenti e disastri, Sicurezza, Criminalità organizzata;
    - (f) Ambiente e clima: Clima, Territorio e disastri naturali, Politiche ambientali;
    - (g) Salute: Sanità pubblica, Ricerca medica, Epidemie;
    - (h) Scienza e tecnologia: Spazio, Ricerca, Digitale e intelligenza artificiale, Sicurezza informatica;
    - (i) Società e diritti: Diritti civili, Istruzione e università, Migrazioni, Demografia e welfare.
17. **Filone**: un'area dentro la categoria (Italia, Unione europea, Mercati e borsa) oppure un paese (Politica › Spagna, Cronaca › Svizzera). Ogni categoria vale per tutti i paesi [deciso]: i filoni fissi di Politica, Cronaca e Giustizia valgono per l'Italia, le storie di un altro paese vanno nel filone di quel paese, che nasce con almeno 3 storie in 14 giorni (prima stanno in Altri paesi).
18. **Sotto-filone**: una vicenda precisa, per esempio una singola inchiesta come Garlasco. Può contenere altri sotto-filoni (Indagini, Processo, Risarcimenti); la profondità è libera.
19. **Storia**: un episodio, cioè le notizie di più fonti sullo stesso fatto. È il pallino sulla linea del tempo.
20. **Notizia**: titolo, breve estratto e link di una fonte.
21. **Fonte**: una testata, letta attraverso i suoi feed pubblici.
22. **Seguiti**: i rami dell'albero che l'utente segue. In Prima pagina hanno più rilievo e, con Seguiti al posto di Tutto, restano solo loro. Chi segue un ramo segue anche i sotto-filoni che vi nasceranno.
23. **Preferiti**: stella su filoni, sotto-filoni e singole storie, anche di rami non seguiti.
24. **Esplora**: l'albero intero, seguito o no.
25. **Stati** [deciso, tolti nella 0.2]: niente In corso, Fermo, Concluso, né chiusura e riapertura automatiche. A destra delle righe c'è la data dell'ultima storia; un sotto-filone è nuovo finché non lo apri o lo segni come letto.
26. **Parole nell'interfaccia**: "storia" e "notizia" non vanno mai confuse; "vicenda" è il nome del sotto-filone nell'interfaccia e nella Guida ("4 vicende si sono mosse") [deciso]; nei dati, nel codice e in questo documento resta `sotto` o sotto-filone.

## D. Architettura

27. **Percorso dei dati**: feed delle testate → raccoglitore (GitHub Actions) → file statici su GitHub Pages (`nodo.nautargo.com/dati/`) → app sullo stesso sito → IndexedDB del dispositivo.
28. **Perché così**: il browser non può leggere i feed di altri siti (CORS). È come il portiere di un palazzo che non apre a chi arriva da un altro palazzo. Il raccoglitore va a prenderli e li porta "in casa" dell'app.
29. **Repository** [deciso]: `nodo`, pubblico, sull'account `imo09` (fino al 24 dic 2026 si chiamava `test`; il sito resta su test.nautargo.com finché non cambia il dominio, `docs/trasferimento.md`). I minuti di Actions sono gratuiti per i repository pubblici [da verificare]; con uno privato un giro ogni 15 minuti supererebbe la quota gratuita.

29 bis. **Avvio dei giri** [deciso, 25 dic]: GitHub avvia da solo il flusso ogni 2-8 ore; lo avvia ogni 30 minuti il Worker di Cloudflare `nodo-avvio` (`avvio/worker.js`, orario in `avvio/wrangler.toml`), con un token di GitHub limitato al repository tenuto fra i segreti del Worker (`GITHUB_TOKEN`), mai nel repository.

    ```
    scia/
      CLAUDE.md
      docs/                  istruzioni, prove.md, handoff
      app/src/               00-util.js ... 80-app.js, style.css
      app/font/              caratteri dei tre aspetti, punto 101 (woff2)
      app/build.js           unisce i sorgenti in app/dist/
      raccoglitore/
        scia_raccoglitore/   codice Python
        fonti.json
        albero-base.json     categorie e filoni di partenza con i prototipi
        parole-chiusura.json
        parametri.json
        test/
      .github/workflows/
        giro.yml             raccoglitore ogni 15 minuti e pubblicazione
        prove.yml            test del raccoglitore e dell'app a ogni modifica
    ```

30. **Pubblicazione** [proposto]: GitHub Pages con sorgente GitHub Actions. Ogni giro legge lo stato dal ramo `dati` (un solo commit, riscritto a ogni giro), lavora, riscrive `dati` e pubblica un artefatto Pages composto da `app/dist/` e `dati/`. Limiti di Pages per pubblicazioni frequenti [da verificare nella prova P3].
31. **Calendario**: `cron: "7,22,37,52 * * * *"`, lontano dai minuti di punta, più avvio a mano (`workflow_dispatch`). Un solo giro alla volta (`concurrency`).
32. **Durata**: modelli e pacchetti in `actions/cache`; obiettivo sotto 4 minuti a giro [da verificare nella prova P3].
33. **Limiti noti di GitHub**: intervallo minimo 5 minuti, ritardi nei momenti di carico, flussi programmati sospesi dopo 60 giorni senza attività nei repository pubblici [da verificare se i giri contano come attività; rimedio: un giro mensile che aggiorna un file su `main`].

## E. Raccoglitore: il giro

34. **1. Leggi**: per ogni feed di `fonti.json`, richiesta condizionale (ETag, Last-Modified), timeout 20 secondi, User-Agent `nodo/1.0 (+https://nodo.nautargo.com)`. Una fonte che fallisce si riprova al giro dopo; lo stato (ultima lettura riuscita, errore) finisce in `dati/fonti-stato.json`.
35. **2. Normalizza**: id = sha1 dell'indirizzo senza parametri di tracciamento (`utm_*`, `fbclid`, `gclid`). Titolo ed estratto senza HTML e senza la testatina dell'agenzia ("Roma, 22 dic. (askanews) - "), che nomina un luogo estraneo alla notizia; estratto al massimo di 280 caratteri, tagliato a fine parola. Data in UTC. Lingua presa dal feed (campo `lingua` di `fonti.json`).
36. **3. Scarta**: notizie già viste; notizie più vecchie di 72 ore al primo passaggio; percorsi di opinione e dirette (`/opinion/`, `/opinione/`, `/commento/`, `/commenti/`, `/editoriale/`, `/analysis/`, `/blog/`, `/live/`) e di ambiti esclusi (`/sport/`, `/spettacoli/`, `/cinema/`, `/people/`, `/gossip/`) e di rassegne (`/dans-la-presse/`, `/une-semaine-dans-le-monde/`); rassegne e notiziari dal titolo ("la settimana in immagini", "Europe Tonight", "Latest news bulletin", "News kompakt", "RG delle"; elenco `programmi` di `esclusioni.json`), perché mescolano temi e incollano gruppi diversi; notizie fuori tema, con somiglianza sotto 0,15 (era 0,36, poi 0,25: il 23 dic scartava ancora 122 notizie su 671, quasi tutte serie e in inglese) rispetto a tutte le categorie o più vicine ai prototipi esclusi (sport, gossip, spettacolo) che a qualsiasi categoria.
37. **4. Traduci**: titoli ed estratti non italiani vengono tradotti in italiano con un solo modello OPUS-MT per le quattro lingue, `opus-mt-tc-bible-big-deu_eng_fra_por_spa-itc` [deciso]; misure in `docs/prove.md`, P4 e blocco 6. L'originale resta sempre; la traduzione va nel campo `it`.
38. **5. Vettori**: `paraphrase-multilingual-MiniLM-L12-v2` su "titolo. estratto" in lingua originale, normalizzati e salvati in int8 (384 byte). Analogia: ogni notizia diventa un punto su una mappa dei significati, e notizie con lo stesso senso, anche in lingue diverse, finiscono vicine. Alternativa provata e scartata [deciso]: `harrier-oss-v1-270m`, filoni più giusti ma vicende miste come prima (`docs/prove.md`, blocco 10 della 0.4).
39. **6. Storie**: una notizia entra nella storia più vicina se l'ultima notizia ha meno di 36 ore e il coseno è almeno 0,75, oppure il punteggio combinato (coseno più 0,12 per nome raro in comune, pesato per rarità, meno 0,18 se una delle due ha nomi rari e non ne condividono nessuno, meno 0,12 se in comune hanno solo luoghi o nomi comuni e nomi rari diversi, meno 0,24 se una delle due non ha nomi rari, perché allora c'è solo il coseno) è almeno 0,85. Raro: in al più 6 storie degli ultimi 7 giorni, comune da 30 (in numero, non in quota del totale); i nomi comuni (Efe, governo, capi di governo, città capoluogo: elenco in `nomi.comuni`) non contano; dalla 0.3 un nome pesa anche per quanto si somigliano fra loro le storie che lo citano ("Garlasco" tiene insieme una vicenda, un nome che compare in fatti di ogni tipo no). Per i sotto-filoni il nome raro vale 0,20 invece di 0,12. Nomi: parole maiuscole, il soggetto in testa al titolo, numeri con unità e luoghi ricondotti al codice del paese (`luoghi.json`); un nome di più parole vale una chiave sola, l'ultima parola ("Jensen Huang" e "Huang": huang); i nomi vengono dal titolo italiano (tradotto se serve), i luoghi anche dall'originale. Prima: esclusioni sul titolo (`esclusioni.json`: sport, programmi, titoli sotto 5 parole, prefissi e suffissi).
40. **7. Luogo, categoria e filone**: `dove` = paese più citato (o quello della fonte); punteggio = 0,70 prototipi + 0,30 sezione, più elenchi e luoghi dei filoni di Mondo. In Politica, Cronaca, Giustizia e Mondo una storia di un paese estero va nel filone del paese (in Mondo resta nel tema se la somiglianza è almeno 0,45); con `dove` Ue va in Politica › Unione europea. Ogni storia salva il punteggio del filone (`cf`).
41. **8. Sotto-filone**: punteggio combinato fra la somiglianza media con le ultime 30 storie del sotto-filone (non con il centro, che in un gruppo largo somiglia a tutto) e i nomi del sotto-filone, quelli di almeno il 15% delle sue storie. Si toglie 0,12 a chi non porta la firma (punto 46 bis), 0,12 a ogni raddoppio oltre 12 storie, 0,04 se la categoria è diversa, 0,20 se la somiglianza dei testi è sotto 0,45 in media oppure sotto 0,65 con la storia più simile del sotto-filone (`assegna.vicina_min`, blocco 15 della 0.4: la storia deve continuarne almeno una, un nome in comune non basta). Da 0,65 sicura, fra 0,50 e 0,65 incerta, sotto vivaio. La fiducia salvata si calcola senza la storia stessa.
    - (a) da 0,70 in su: assegnazione sicura;
    - (b) fra 0,62 e 0,70: incerta, con contorno tratteggiato nell'app;
    - (c) sotto 0,62: la storia va nel vivaio.
42. **Più filoni** [deciso]: la storia entra anche in ogni altro sotto-filone con punteggio di almeno 0,66, al massimo 3 in tutto, anche di categorie diverse. Esempi: un referendum sulla giustizia in Giustizia e in Politica; la legge di bilancio in Economia e in Politica; un fatto di cronaca in Cronaca e in Giustizia › Inchieste.
43. **Vivaio**: storie senza casa, per 21 giorni. A ogni giro provano i sotto-filoni esistenti, poi si raggruppano insieme (collegamento medio sul punteggio combinato, soglia 0,50): ogni gruppo le cui due storie più vicine arrivano a 0,53, o una storia con almeno 3 fonti, fa nascere un sotto-filone nel filone più frequente; le rimaste riprovano subito i nuovi. Dopo 21 giorni restano storie sciolte.
44. **Sotto-filoni figli** [tolti nella 0.4]: riprovati sui dati veri portavano la vicenda più grande da 28 a 45 storie senza coprirne di più.
45. **Fusioni**: due sotto-filoni attivi negli ultimi 14 giorni si fondono, anche fra filoni e categorie diverse, dalla coppia più vicina. Il freno guarda il gruppo che ne risulta e la più alta delle due coesioni, non la media: la coesione risultante deve essere almeno 0,55 e la somiglianza fra i due almeno 0,90 volte la coesione più alta; con un nome della firma in comune bastano 0,50 e 0,85. Oltre 12 storie in tutto serve la firma in comune. Si confrontano le storie, non i centri. Resta quello con più storie; l'altro diventa alias e finisce in `fuso_da` (con le sue storie, per Separa).
45 bis. **Ricostruzione** [deciso]: quando cambia `ricostruzione.versione` in `parametri.json`, il giro dopo rifà il pregresso (le storie dello stato, 30 giorni) con le regole correnti: toglie le storie le cui notizie oggi verrebbero scartate (sport, programmi, meteo, titoli corti); unisce le storie dello stesso fatto con le soglie del passo 6, applicate fra storie; ricalcola luogo, categoria e filone; rifà da zero i sotto-filoni a giri simulati di 4 ore. Le storie tolte o unite vanno in `via` di `albero.json`: l'app le cancella dal dispositivo, e tutti i pezzi pubblicati si riscrivono con le versioni nuove. Le tappe più vecchie dei 30 giorni passano al sotto-filone nuovo con più storie in comune, e i sotto-filoni senza storie recenti restano. Gli identificativi degli altri cambiano: rinomine, spostamenti e unioni fatte sui sotto-filoni vecchi non valgono più. L'app toglie dal dispositivo i nodi che non sono più nell'albero. Ogni giro scrive in `giro.json` le misure della prova P2 bis (`misure`: sotto-filoni, il più grande, quelli da 2, quelli poco coesi, coesione media, quota di storie con più fonti).
46. **Nomi**: a regole (`temi.json`, `luoghi.json`), nell'ordine: bollettino ("Borsa"), tema e firma ("Processo Duterte"), tema e luogo ("Elezioni in Ecuador"), firma di più parole ("Emanuela Orlandi"), altrimenti il titolo della storia più coperta che contiene la firma, fino a 60 caratteri. Mai il solo nome di un paese, mai un nome già usato da un altro sotto-filone. Il tema deve stare in almeno il 60% delle storie. Si fissa dopo 3 storie, si ricalcola dopo una fusione; la rinomina dell'utente vince. Categoria e filone sono quelli della maggioranza delle storie, a ogni giro.
46 bis. **Firma, tappe, legami, peso** (0.3): si ricalcolano a ogni giro; soglie in `firma`, `tappe`, `legami`, `peso`.
    - Firma: fino a 3 nomi presenti in almeno il 40% delle storie del sotto-filone e citati soprattutto lì (almeno il 20% delle storie che li nominano).
    - Bollettino (`serie`): tema segnato `serie` in `temi.json` (borsa, spread, petrolio, gas e carburanti, cambio, meteo) in almeno 4 giorni diversi.
    - Tappe: la prima storia, l'ultima e in mezzo le più diverse, lontane nel tempo e coperte, al massimo 5. Restano anche quando le storie escono dallo stato.
    - Legami: al massimo 3, fra sotto-filoni con un nome raro in comune e storie vicine. `da` e `a` se uno nasce mentre l'altro è in corso, da una storia che gli somiglia; altrimenti `con`.
    - Peso: da 0 a 1, fonti (0,50), lingue (0,20) e storie (0,30) delle ultime 24 ore.
46 ter. **Antefatti** (0.4) [deciso]: per le vicende con una firma, almeno 4 storie e coesione di almeno 0,50, una sola ricerca su Google News limitata alle fonti italiane e ai 180 giorni prima della prima tappa. Restano i titoli che nominano la firma, passano gli scarti e somigliano alla vicenda almeno 0,70; se ne tengono fino a 3, diversi e lontani nel tempo. Due vicende per giro, le più in vista: dopo una ventina di ricerche di seguito Google rifiuta. Se la ricerca non risponde si riprova al giro dopo. Soglie in `antefatti`.

47. **Centro**: media dei vettori delle ultime 30 storie del sotto-filone.
48. **Conclusione automatica** [tolta nella 0.2]: le parole di chiusura sbagliavano ("hanno condannato l'attacco"); `parole-chiusura.json` non c'è più.
49. **9. Scrivi**: aggiorna albero, stati e file. Conserva i pezzi orari per 7 giorni e i riassunti giornalieri per 180; i nodi senza storie da 365 giorni passano ad archiviati.
50. **10. Pubblica**: riscrive il ramo `dati` e pubblica su Pages. Se la pubblicazione fallisce (GitHub a volte non vede ancora l'artefatto appena caricato), dopo 60 secondi si riprova solo quel passo.
51. **Registro del giro**: `dati/giro.json` con ora, fonti riuscite e fallite, notizie nuove, storie, sotto-filoni nati, fusi e conclusi, durata; per ogni motivo di scarto sul titolo e per i fuori tema fino a 10 titoli di esempio (`esempi_scarti`, numero in `scarti.esempi`); in `misure` anche `in_vicende`, `nomi_ripetuti`, `tre_fonti` e `categoria_diversa`.
52. **Parametri**: tutti in `parametri.json`. I valori di questa sezione sono di partenza e si tarano nella prova P2.

## F. Formati dei file (JSON UTF-8)

53. **`dati/indice.json`**: `{v, giro, ricostruito, ore:[{id, sha}], giorni:[{id, sha}], vettori:[{id, sha}], albero:{sha}, albero_vecchie:{sha}, fonti:{sha}}`. Pochi kB: è l'unico file che l'app scarica a ogni controllo. Se `ricostruito` cambia, l'app riscarica i giorni e butta i vettori che ha.
54. **`dati/ore/AAAA-MM-GGTHH.json`**: `{notizie:[...], storie:[...]}` nuove o cambiate in quell'ora. Immutabile dopo l'ora chiusa.
55. **`dati/giorni/AAAA-MM-GG.json`**: lo stesso per un giorno intero, per il primo avvio e per chi torna dopo più di 2 giorni. Ogni storia sta solo nel giorno più recente in cui è cambiata.
56. **Notizia**: `{id, f, l, u, t, e, it:{t, e}, d}` con fonte, lingua, indirizzo, titolo, estratto, traduzione, data.
57. **Storia**: `{id, t, tl, n:[id notizie], nf, p, u, s:[{id, c, m}], cf, dove}` con punteggio del filone e paese.
57 bis. **`dati/vettori/AAAA-MM-GG.json`**: `{id storia: vettore}` per giorno della prima notizia. L'app li scarica solo quando ci sono correzioni da cui imparare: gli ultimi giorni e quelli delle storie corrette.
58. **`dati/albero.json`**: `{nodi:[{id, tipo, nome, gen, nato, alias:[], parole:[], ns, ultima, stato, fuso_da, firma, serie, tappe, legami, peso}]}` (forma dei campi nuovi nella sezione B di `docs/nodo-0.3-blocchi.md`); `stato` vale solo attivo o archiviato. `indice.json` ha `v: 2`. I sotto-filoni senza storie da `conserva.ferme_giorni` (14) stanno in **`dati/albero-vecchie.json`**, `{nodi:[...]}` con la stessa forma: l'app lo riscarica solo quando cambia e li mostra come gli altri.
58 bis. **`dati/antefatti/ID.json`**: `[{id, t, d, f, u}]`, un file per vicenda, dal più vecchio. In `albero.json` la vicenda ha `ant`, quanti sono; l'app scarica il file quando la vicenda si apre. I link di Google News pesano circa 570 caratteri l'uno: per questo non stanno in `albero.json`.
59. **`dati/fonti.json`**: `{id, nome, lingue, feed:[{url, lingua, sezione}], tipo, valutazione:{ente, giudizio, link}, predefinita}`.
60. **Peso**: il 23 dic il primo avvio scarica 6,78 MB per 30 giorni (erano 19,74 di soli riassunti); i vettori, a parte, sono 2,98 MB. Al primo avvio Oggi guarda le ultime 24 ore (`app.oggi.primo_avvio_ore`).

## G. App

61. **Tecnica** [proposto]: JavaScript semplice, nessuna libreria. Un solo `index.html` più service worker, manifest, icone e font, costruito da sorgenti numerati con `build.js`, come nembo. Regola di sicurezza (CSP) senza origini esterne: tutto sta sullo stesso sito.
62. **Moduli**: `00-util`, `10-dati` (indice, pezzi, cache), `20-archivio` (IndexedDB), `30-motore` (stati, fermo, viste, correzioni; nessun accesso al DOM, provato da solo), `40-albero` (disegno dei rami, elenco del telefono), `50-icone`, `60-ui`, `70-guida` (testi), `80-app`.
63. **Archivio**: notizie, storie, nodi, scelte (seguiti, stelle, rinomine, spostamenti, tolte, note, parole, visti, separati, primo avvio), impostazioni (anche aspetto, disposizione e misure dei riquadri). Le storie dei rami seguiti o con stella restano per sempre, le altre 30 giorni.
64. **Aggiornamento**: all'apertura e ogni N minuti (impostazione) scarica `indice.json`, poi solo i pezzi mancanti; dopo più di 2 giorni di assenza usa i riassunti giornalieri. Periodic Background Sync dove esiste (Chrome con app installata, frequenza decisa dal browser); su iPhone all'apertura.
65. **Fermo** [tolto nella 0.2].
66. **Stato dei genitori** [tolto nella 0.2].
67. **Correzioni piccole** [deciso: poco invasive]:
    - (a) "Giusto" sulla storia incerta: per te diventa sicura;
    - (b) "Sposta" su una storia: scegli il nodo, o sul computer la trascini su una riga dell'albero;
    - (c) "Togli da qui";
    - (d) nel menu dei nodi: Rinomina, Unisci con, Sposta in, Segna come letto, Segui o Non seguire, Nascondi, Esporta in Markdown;
    - (e) sulle righe dell'albero: stella, menu a tre puntini (anche sulla categoria, con Segna come letta), selezione multipla (Ctrl o Cmd, Maiuscole, Seleziona), Segna come letti, Sposta in, Unisci, trascinamento (sotto-filone su filone o sotto-filone, filone su categoria) con Annulla, anche fra categorie diverse. Sull'elenco del telefono ci sono stella, Seleziona e il menu della categoria; il menu di filoni e sotto-filoni è nella testa del foglio;
    - (f) Separa su un sotto-filone unito in automatico, solo sul dispositivo.
68. **Impara dalle correzioni** (sul dispositivo): una storia nuova con somiglianza di almeno 0,75 a una che hai spostato da A a B va anche lei in B; se somiglia a una che hai tolto da A, non entra in A.
69. **Prima pagina** (già Oggi; l'indirizzo resta `#/oggi`) [deciso, 25 dic]: sotto-filoni con storie arrivate dopo l'ultima volta che li hai visti, tutti oppure solo i seguiti (`imp.prima`, interruttore Tutto e Seguiti, parte da Tutto), ordinati per rilevanza e poi per ora, e "Segna tutto come letto". Rilevanza, da 0 a 1 (`app.prima`, calcolo in `30-motore.js`): `peso` delle ultime ore 0,50, fonti della storia nuova 0,20 (piene a 4), freschezza 0,20 (zero dopo 12 ore), ramo seguito 0,10. Una storia che sta in due vicende fa un titolo solo. I bollettini (`serie`) restano fuori. Frase in cima costruita dai dati.
70. **Ricerca**: nei nomi dei nodi e nei titoli delle storie salvate, anche in quelli tradotti.
71. **Copia di sicurezza**: esporta in JSON (scelte, note, storie salvate); importa con Sostituisci o Unisci; promemoria se l'ultima copia ha più di 30 giorni (rischio iPhone).
72. **Esporta un sotto-filone** in Markdown, leggibile da folio.

## H. Schermate

73. **Telefono** (prove a 360 x 640 e 390 x 844) [deciso]: si apre sulla Prima pagina; barra in basso Albero, Preferiti, Cerca; alla Prima pagina si torna dal logo o dal primo pulsante di Albero [proposto]; in alto il logo, l'ora dell'ultimo giro su GitHub (con la data se non è di oggi) con il pulsante i che la spiega, e Impostazioni.
74. **Prima pagina sul telefono**: data, frase-risposta, schede in tre sezioni: Si muove, Nuove, Riprese dopo una pausa (ferme da almeno `oggi.pausa_giorni`, 7), al massimo `oggi.per_sezione` (10) per volta. Scheda: titolo di oggi, filo dei 30 giorni, ora, fonti, giorno della vicenda, storie nuove, tappa precedente; dentro la sezione l'ordine e la misura del titolo (tre livelli, `prima.livelli`) seguono la rilevanza.

74 bis. **Prima pagina sul computer** [deciso, 25 dic]: impaginata come un giornale nel riquadro centrale. Un'apertura con il titolo grande, il filo e fino a 5 tappe precedenti; sotto l'apertura 2 titoli; a destra 3 spalle; poi una fascia per categoria, a colonne, 6 titoli per volta e "Mostra le altre". Tutto per rilevanza; solo titoli veri, nessuna immagine. Le colonne seguono la larghezza del riquadro: sotto 640 px una sola.

73 ter. **Tasto Indietro sul telefono** [deciso, 25 dic]: chiude il menu o il grafico a tutto schermo, non la schermata sotto; un foglio chiuso non si riapre tornando indietro.
73 bis. **Righe del telefono** [deciso]: il titolo ha tutta la larghezza; data, percorso, conteggi e pulsanti stanno su una riga loro. Nella testa del foglio Segui compare solo se la vicenda non è seguita (per smettere c'è il menu); nel grafico girato stella e menu stanno nel dettaglio.
75. **Albero sul telefono** [deciso]: elenco prima del grafico. In cima i filtri e le finestre del punto 78, poi Oggi con il numero di vicende mosse, poi un pulsante per categoria (chiusi in apertura) che si apre su filoni e sotto-filoni, le stesse righe dell'albero del computer con "5 di 44"; ogni riga ha numero di storie, ultima data, "nuova" o non lette, stella. In fondo "Segui altro" porta a Cerca.
    - (a) **Foglio** [deciso]: filone, sotto-filone, storia ed elenco completo salgono dal basso sopra la schermata da cui si viene, che resta dov'era con la riga scelta in vista. Si trascina dalla testa fra tre altezze (`app.foglio.quote`); sotto la prima si chiude. Anche con un tocco sulla presa, le frecce su e giù, Esc e Chiudi. La testa ha percorso o ritorno, stella, Segui e menu.
    - (b) **Grafico** [deciso]: ruotando il telefono l'albero del punto 78 va a tutto schermo e il dettaglio gli sta accanto; con il telefono dritto si apre dal suo pulsante e scorre di lato, con i nomi sempre in vista. Non compare sopra Cerca, Impostazioni, Fonti, Guida e Dati.
76. **Cerca** (nella 0.2 Esplora): ricerca, "Nate oggi" (sotto-filoni nuovi, con stella e Segui), le nove categorie con icona colorata, conteggi e stato (seguita, in parte, Segui).
77. **Preferiti**: Tutti, Vicende, Storie; storie anche di rami non seguiti, con l'etichetta "non seguito". La stella è anche su ogni storia del dettaglio. Sul computer è un filtro dell'albero.
78. **Categoria e filone**: sul computer l'albero degli eventi sta nel suo riquadro con tutte le categorie insieme (tronco la categoria, corsie i filoni, rami i sotto-filoni con i titoli delle tappe sopra la linea).
    - (a) Filtri [deciso]: Seguiti, Tutti, Preferiti; riducono l'albero tenendo i genitori.
    - (b) Finestre [deciso], le stesse della vicenda: Oggi 72 ore, Settimane 30 giorni, Mesi e anni solo le tappe (nella pagina della vicenda, il racconto).
    - (c) Righe [deciso]: le vicende più coperte (storie per numero di fonti, fino a `albero.fonti_piene` per storia) finché l'albero sta in `albero.righe` (60). Accanto al nome "5 di 44": un clic le mostra tutte. Preferiti e vicenda aperta ci sono sempre.
    - (d) Un clic su un ramo o su un punto resta fissato: riga colorata, punto cerchiato, al centro la vicenda, a destra la storia. Frecce su e giù fra le righe.
    - (e) **Riavvolgi** [deciso]: un cursore mostra l'albero com'era alla fine di un giorno passato, fino alla prima tappa conosciuta; il triangolo lo fa avanzare da solo fino a oggi (`app.albero.passo_ms`). Le finestre finiscono in quel giorno. Vale solo per l'albero, anche nel grafico del telefono: Oggi e la vicenda aperta restano a oggi.
    - (f) Sul telefono valgono elenco e grafico del punto 75; la pagina di una categoria ha il suo albero che scorre di lato e sotto i sotto-filoni con l'ultimo titolo.
79. **Sotto-filone**: nome, numeri veri (storie, fonti, prima e ultima storia), "Dall'ultima visita N tappe nuove", Antefatti, Com'è iniziata, Da dove viene, Cosa ne è nato, Collegate (mai "causa"), le tre finestre di tempo del punto 78 (in Mesi e anni il **racconto** [deciso]: solo titoli veri in fila, dal primo antefatto a oggi; anche in cima all'esportazione in Markdown), storie raggruppate per giorno con ora, fonti, traduzione e stella, sul telefono la sua linea del tempo, la nota a richiesta, "Unito in automatico da" con Separa, sul computer le frecce per il nodo precedente e successivo dell'albero, parole della vicenda (finestra con etichette, Aggiungi, suggerimenti, al massimo 8).
    - **Elenco completo** [deciso]: Storie o Notizie, dalla più recente, a gruppi di 10, 30 o 50 (predefinito 10, la scelta resta salvata); raggruppate per mese con l'anno; in fondo "10 di 16" e "Mostra le altre N". Sul computer si apre al centro, al posto della linea del tempo.
80. **Storia**: data completa, titolo, filoni a cui appartiene e Sposta, estratto con la fonte, notizie con lingua, ora, link e traduzione segnalata, Togli da qui, stella.
81. **Impostazioni**: Cerca nuove storie, Lingue, Aspetto, Fonti, Guida, Dati e copia di sicurezza.
82. **Fonti**: elenco con lingue, giudizio o stato di errore, interruttore; Aggiungi un feed RSS.
83. **Guida**: Le parole di scia, poi i capitoli.
84. **Computer** [deciso]: testata con Novità, ricerca, disposizione, ora dell'ultimo giro, Aggiorna e Impostazioni; sotto, tre riquadri: albero, dettaglio, storia. Nessuna colonna di sinistra.
    - (a) Disposizioni: albero in alto; storia a tutta altezza a destra; albero a tutta altezza a sinistra. Ognuna ricorda le sue misure; limiti e predefinite in `app.riquadri` di `parametri.json`.
    - (b) Maniglie da mouse e tastiera (frecce, Maiuscole più freccia, Inizio, Fine, Invio; doppio clic per la misura di partenza). In fondo il riquadro si chiude e resta una striscia che lo riapre; una storia scelta riapre il suo.
    - (c) Impostazioni, Fonti, Guida e Dati si aprono in un pannello sopra i riquadri, che restano dov'erano; Esc lo chiude.
    - (d) Tasti: testo su una riga; icona e parola dove c'è spazio, solo icona dove non c'è; i meno usati spariscono (sotto 1240 px Aggiorna, che resta sull'ora; nell'albero stretto il menu delle righe).
    - (e) Sotto 1024 px la storia è un foglio laterale e l'albero sta in alto; sotto 700 px, o sotto 501 px di altezza (telefono girato), vale il telefono.

## I. Pulsanti i e Guida

85. **Regola** [deciso]: nessuna didascalia fissa. Le spiegazioni escono da un pulsante i: nuvoletta di 1-3 righe più "Apri la Guida".
86. **Pulsanti i e testi** [proposto]:
    - (a) [tolto con la schermata Seguiti];
    - (b) Cerca: "Tutto quello che arriva dalle fonti, già in ordine. Segui un ramo per vederlo in Oggi.";
    - (c) Preferiti: "La stella tiene a portata di mano vicende, filoni e storie, anche di rami che non segui.";
    - (d) Albero degli eventi: legenda (pallino più grande = più fonti; ramo = sotto-filone che nasce dal filone; vuoto = anche in altri filoni; tratteggiato = poco sicuro);
    - (e) [tolto: fermo];
    - (f) Parole della vicenda: "Le storie poco sicure che contengono una di queste parole restano qui.";
    - (g) Come nasce una storia: "Notizie di fonti diverse sullo stesso fatto, raggruppate in automatico. Il titolo è sempre quello di una fonte.";
    - (h) Aggiornamento: "Le fonti si leggono ogni 15 minuti. Ad app chiusa, Android aggiorna quando può; iPhone all'apertura.";
    - (i) Lingue: "Le lingue in originale restano come sono; le altre si traducono in automatico, sempre segnalate.";
    - (j) Fonti: criteri di scelta e significato dei giudizi.
87. **Guida**: capitoli a paragrafi fissi (A cosa serve, Come funziona, Opzioni, Esempio, Attenzione):
    - (a) 01 Le parole di nodo: Categoria, Filone, Vicenda, Storia, Notizia, Fonte, con i testi del mock;
    - (b) 02 Come nodo mette in ordine le notizie;
    - (c) 03 Seguiti, preferiti e letti;
    - (d) 04 Correggere una storia;
    - (e) 05 Lingue, fonti e aggiornamento;
    - (f) 06 Aspetto e riquadri.

## J. Impostazioni (valori predefiniti)

88. **Cerca nuove storie**: 15 min, 30 min (predefinito), 1 ora, 3 ore, 6 ore, a mano.
89. **Lingue**: in originale IT, EN, ES [deciso: FR tradotto]; le altre: Traduci (predefinito), Originale, Nascondi.
90. **Aspetto** [deciso]: Come il dispositivo (predefinito: Notte se è scuro, altrimenti Bosco), Bosco, Notte, Gomitolo. Chi nella 0.2 aveva Chiaro passa a Bosco, chi aveva Scuro a Notte.
91. **Quando è fermo** [tolto nella 0.2].
92. **Fonti**: tutte le predefinite accese tranne Reuters.
93. **Dati**: esporta, importa, cancella tutto (con conferma dentro l'app).

## K. Fonti

94. **Criteri**: servizi pubblici e agenzie di stampa; feed pubblici e attivi; ogni testata entra solo nella lingua in cui è fonte primaria [deciso], senza le sue edizioni tradotte (niente BBC Mundo, niente France 24 in spagnolo): le stesse notizie ci sono già; giudizio di AllSides o Media Bias/Fact Check mostrato per testata, come informazione e non come filtro.
95. **Predefinite** (feed da confermare tutti nella prova P1). Dove manca un feed ufficiale si usa la ricerca Google News limitata al sito della testata [deciso], con tre cautele [da verificare in P1]: il link passa da Google, il titolo porta in coda il nome della testata (da togliere), l'estratto può mancare. La ricerca porta sempre `when:1d`: senza limite di tempo Google mette davanti voci vecchie (per RSI età mediana 109 ore, con il limite 10,50).

| Fonte | Lingue | Feed | Giudizio | Stato |
|---|---|---|---|---|
| ANSA | IT | ansa.it/sito/ansait_rss.xml, mondo, politica; cronaca, economia [da verificare] | MBFC bias minimo, fattualità alta | accesa |
| AGI | IT | agi.it/politica/rss, cronaca, estero, economia | non trovato | accesa |
| Adnkronos | IT | adnkronos.com/RSS_Politica.xml, Cronaca, Esteri, Economia | non trovato | accesa |
| askanews | IT | askanews.it/feed/ (ogni tanto chiude la connessione: si riprova al giro dopo, il feed copre circa 33 ore) | non trovato | accesa |
| Rai News | IT | ricerca Google News su rainews.it/articoli | non trovato | accesa |
| RSI | IT | rsi.ch/info/?f=rss, diretto e con estratti | non trovato | accesa |
| BBC News | EN | feeds.bbci.co.uk/news/world/rss.xml, europe, politics, business | AllSides centro | accesa |
| AP | EN | ricerca Google News su apnews.com/article | non trovato | accesa |
| France 24 | FR | france24.com/fr/rss | MBFC bias minimo | accesa |
| Deutsche Welle | DE, tradotta | rss.dw.com/rdf/rss-de-all | AllSides centro (fiducia bassa); MBFC centro-sinistra | accesa |
| Euronews | EN | euronews.com/rss | MBFC centro-sinistra | accesa |
| EFE | ES | ricerca Google News [feed diretto da verificare] | MBFC bias minimo, fattualità alta | accesa |
| RTVE | ES | ricerca Google News (il feed diretto è fermo al 2022) | non trovato | accesa |
| Reuters | EN | solo via ricerca Google News RSS | AllSides centro | spenta, facoltativa [deciso] |

96. **Riserva**: tagesschau, Deutschlandfunk, dpa (DE, MBFC bias minimo) [feed da verificare]; SWI swissinfo esce: al suo posto RSI, che nasce in italiano.
97. **Aggiungere una fonte** (versione personale) [proposto]: una riga in `raccoglitore/fonti.json` dal sito di GitHub; l'app ha un pulsante che apre la guida passo per passo. In versione pubblica diventa "Proponi una fonte".

## L. Lingue

98. **In originale** [deciso]: IT, EN, ES. **Le altre** [deciso]: tradotte in italiano (anche FR), oppure lasciate in originale o nascoste, a scelta.
99. **Segnalazione**: etichetta "DE tradotto" e titolo originale a un tocco; attributo `lang` sui titoli per i lettori di schermo.

## M. Aspetto

100. **Aspetti** [deciso]: Bosco (chiaro, corteccia e verdi), Notte (scuro, linee sottili e luminose), Gomitolo (chiaro, corallo e verde petrolio, linee spesse). Valori in `docs/mock-0.3/temi.json`, ripresi come variabili CSS in `app/src/style.css` con `data-aspetto` su `<html>`; una prova controlla che coincidano. Ogni aspetto cambia colori, caratteri, raggi, spessore delle linee, forma dei punti e i colori e lo spessore del segno. L'icona dell'app resta una sola.
101. **Caratteri** [deciso], tutti OFL e serviti dal sito come woff2, senza richieste esterne:

| Aspetto | Titoli | Testo e interfaccia | Date e ore |
|---|---|---|---|
| Bosco | Lora | Nunito Sans | DM Mono |
| Notte | Space Grotesk | Space Grotesk | JetBrains Mono |
| Gomitolo | DM Serif Display | DM Sans | DM Mono |

102. **Misure**: titoli di schermata 32 px, nome del sotto-filone 28 px, titoli delle storie 17-18 px, testo dell'interfaccia 13-15 px, etichette almeno 12 px.
103. **Icone** (a tratto, 24 px di griglia). Le categorie hanno un quadratino colorato con l'icona, perché il tema si riconosca a colpo d'occhio [deciso]; i colori servono solo alle categorie, gli stati usano i colori dell'aspetto. Contrasto del segno sul suo fondo almeno 4,5:1 nei tre aspetti; i colori sono in `temi.json` (`cat` e `catF`, nell'ordine Cronaca, Economia, Giustizia, Politica, Mondo, Ambiente e clima, Salute, Scienza e tecnologia, Società e diritti).

| Categoria | Icona |
|---|---|
| Politica | colonnato |
| Esteri | globo |
| Economia | grafico che sale |
| Giustizia | bilancia |
| Cronaca | segnaposto |
| Ambiente e clima | foglia |
| Salute | croce |
| Scienza e tecnologia | chip |
| Società e diritti | persone |

Altre icone: filone ramo, storia strati, notizia giornale, fonte segnale RSS, data calendario, ora orologio, stella, Oggi linea del polso, Esplora bussola, sposta freccia, togli meno, fine bandiera, riaperto freccia circolare, traduzione, informazioni.
104. **Stati a vista** [tolti nella 0.2]: restano pallino vuoto = anche in altri filoni e contorno tratteggiato = incerta.
105. **Movimento**: minimo (comparsa delle liste, apertura della nuvoletta); tutto spento con "riduci movimento".
106. **Accessibilità**: contrasto di almeno 4,5:1 nei tre aspetti; bersagli di almeno 44 px (le micro-azioni da 32 px hanno un'area di tocco di 44); pulsanti veri con etichette; `aria-current` sulla voce attiva.
107. **Testi**: italiano; mai lineetta lunga né punto mediano; date "25 nov 2026", ore a 24 ore.

## N. Diritti e privacy

108. **Estratti e link**: l'art. 43-bis LdA esclude collegamenti, singole parole, estratti molto brevi e usi privati non commerciali di singoli utenti. Prima della versione pubblica: estratto ridotto a 1-2 righe, nessuna immagine.
109. **Privacy**: scelte, note e stelle non lasciano mai il dispositivo. Il raccoglitore non sa chi usa l'app.

## O. Prove tecniche (fase successiva) [deciso]

110. **P1, Feed**: raccoglitore minimo che legge tutte le fonti per 3 giorni. Misura: feed vivi, voci al giorno, presenza di estratti e date, indirizzi da verificare (ANSA cronaca ed economia, RSI, EFE, RTVE) e qualità della strada Google News.
111. **P2, Motore**: sugli stessi 3 giorni, storie e assegnazioni. Simo controlla in un foglio 50 storie e 100 assegnazioni. Obiettivi [proposto]: storie corrette almeno al 90%, assegnazioni sicure corrette almeno al 90%, incerte non oltre il 15%. Si tarano le soglie di `parametri.json`.
112. **P3, Pubblicazione**: durata reale del giro, ritardi del calendario, peso dei file al giorno, comportamento di Pages.
113. **P4, Traduzione** [fatto]: 100 titoli per lingua (EN, FR, ES, DE), voto da 1 a 3, tempo per giro; esito in `docs/prove.md`.
114. **Esito**: `docs/prove.md` con 3 righe per prova (cosa funziona, cosa no, decisione) e i parametri tarati. Se una prova fallisce non si aggira con trucchi: si propone l'alternativa e si aspetta Simo.

## P. Sessioni e criteri "fatto quando"

115. **0.1, prima versione** [deciso]: raccoglitore, workflow e app completi in una sola chat, provati in sessione con feed finti e modelli finti (`scia-handoff-avvio.md`).
116. **Pubblicazione**: Simo carica il pacchetto; i primi giri veri fanno da prove P1, P3 e P4; P2 con il foglio di controllo.
117. **0.2**: soglie tarate, correzioni dalle prove, rifiniture su telefono vero.
118. **Dopo**: versioni successive per backlog, come le altre app nautargo.
119. **Riserva**: se la prima chat non basta, si consegna prima un pacchetto con raccoglitore e workflow, poi l'app.
120. **Ordine interno della 0.1**: verifica versioni e rete, raccoglitore, workflow, guscio dell'app, schermate telefono, computer, verifica finale.
121. **Fonte di verità**: questa specifica; l'handoff dice solo cosa fare in quella chat e in che ordine.
122. **Pubblicazione 1.0** su nodo.nautargo.com quando valgono i criteri del punto 123.
123. **Fatto quando (1.0)**:
    - (a) la storia d'uso del punto 4 riesce per 5 mattine di fila;
    - (b) 7 giorni di giri senza buchi oltre i ritardi di GitHub;
    - (c) nessuna fonte silenziosa: ogni errore è visibile in Fonti;
    - (d) i tre aspetti senza contrasti sotto 4,5:1;
    - (e) dopo una correzione, la storia simile successiva va al posto giusto;
    - (f) backup esportato e reimportato con Unisci senza doppioni.

## Q. Test

124. **Raccoglitore**: test con dati finti per normalizzazione, scarti, storie, assegnazione, vivaio, fusioni, nomi e chiusura.
125. **App**: test del motore (fermo, stati dei genitori, correzioni), test delle schermate in jsdom, verifica in Chromium a 360, 390, 800, 1024 e 1440 px e con il telefono girato, nei tre aspetti. Nessuna regressione fra una versione e l'altra.

## R. Contenuto di CLAUDE.md

126. Regole per chi esegue:
    - (a) leggere `docs/scia-istruzioni.md` e l'ultimo handoff prima di ogni sessione;
    - (b) fare solo ciò che la sessione chiede, nessuna modifica non sollecitata;
    - (c) a parità di risultato, la soluzione con meno codice;
    - (d) nessuna soglia nel codice: tutto in `parametri.json`;
    - (e) `30-motore` senza DOM; il raccoglitore senza dati dell'utente;
    - (f) nessuna libreria nell'app, nessuna chiave nel codice o nei commit;
    - (g) testi in italiano, senza lineetta lunga né punto mediano;
    - (h) test verdi prima di ogni commit su `main`;
    - (i) a fine sessione aggiornare l'handoff (etichette [fatto], [deciso], [proposto], [aperto], [da verificare]) e dire a Simo, per passi numerati, cosa deve fare lui.

## S. Prompt di avvio

Il prompt della prima versione è nella sezione 10 di `scia-handoff-avvio.md`.

## T. Cosa fa Simo

127. **Repository**: crea su GitHub il repository pubblico `nodo` con README e collegalo allo strumento che esegue.
128. **Documenti**: carica questo file in `docs/scia-istruzioni.md`.
129. **Pages**: Settings > Pages > Source: GitHub Actions.
130. **Dominio**: su Aruba aggiungi un record CNAME `nodo` che punta a `imo09.github.io`; su GitHub, Settings > Pages > Custom domain: `nodo.nautargo.com`, poi spunta Enforce HTTPS [da verificare i nomi delle voci].
131. **Primo giro**: Actions > giro > Run workflow; controlla `nodo.nautargo.com/dati/giro.json`.
132. **Prova P2**: compila il foglio di controllo che riceverai (giusto, sbagliato, dubbio).

## U. Rischi

133. **Raggruppamento impreciso**: storie spezzate o mescolate. Rimedio: soglie tarate in P2, marcatore incerto, correzioni che insegnano.
134. **Troppi sotto-filoni**: albero rumoroso. Rimedio: vivaio di 7 giorni, minimo 2 storie o 3 fonti, fusioni automatiche.
135. **Nomi goffi**: rimedio rinomina locale; il nome si fissa dopo 3 storie.
136. **Feed che cambiano o spariscono**: rimedio stato delle fonti visibile, P1 ripetibile.
137. **Limiti e ritardi di GitHub**: rimedio orari fuori dai minuti di punta, giro di mantenimento, nessuna promessa di tempo reale.
138. **Peso dei modelli e durata del giro**: rimedio cache e modelli quantizzati se serve.
139. **Diritti**: estratti brevi, nessuna immagine, link alla fonte. Nessuna verifica in programma [deciso].
140. **iPhone che svuota l'archivio**: rimedio promemoria di backup.

## V. Punti aperti

141. **Filoni di partenza**: (a) quelli proposti al punto 16, usati se non arriva altra indicazione; (b) li correggi tu.

## Fonti

- Reuters senza feed ufficiale: https://feeder.co/knowledge-base/rss-content/reuters-rss-feeds/
- BBC feed: https://feeder.co/knowledge-base/rss-content/bbc-rss-feeds/
- DW feed: https://feeder.co/ro/discover/site/dw.com
- France 24 feed: https://feeder.co/it/discover/fc5bfef4bb/en-rss
- ANSA feed: https://feeder.co/discover/site/ansa.it
- Euronews feed: https://rss.feedspot.com/euronews_rss_feeds/
- AllSides Reuters: https://allsides.com/news-source/reuters
- AllSides grafico v10: https://www.allsides.com/blog/brand-new-allsides-media-bias-chart-ahead-2024-election-version-10
- AllSides DW: https://www.allsides.com/news-source/deutsche-welle-media-bias
- MBFC DW, France 24, Euronews: https://mediabiasfactcheck.com/dw-news , https://mediabiasfactcheck.com/2019/12/20/daily-source-bias-check-france24/ , https://mediabiasfactcheck.com/euronews
- MBFC ANSA ed EFE: https://mediabiasfactcheck.com/agenzia-nazionale-stampa-associata-ansa/ , https://mediabiasfactcheck.com/agencia-efe-bias-and-credibility/
- Modello di somiglianza: https://huggingface.co/sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2
- Traduzione OPUS-MT: https://huggingface.co/Helsinki-NLP/opus-mt-tc-bible-big-deu_eng_fra_por_spa-itc
- GitHub Actions, calendario: https://cronuru.com/guides/github-actions-scheduled-workflows
- Periodic Background Sync: https://developer.chrome.com/docs/capabilities/periodic-background-sync
- Art. 43-bis LdA: https://www.avvocato.it/?p=389871
