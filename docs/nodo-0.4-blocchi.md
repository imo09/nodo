# nodo - lavoro rimasto dopo la 0.3 (23 dic 2026, aggiornato il 30 dic)

Riprende tutto ciò che la 0.3 lascia aperto, in blocchi e task. Ogni blocco è una chat a sé. Le misure di partenza sono nella sezione 4 di `docs/handoff-0.3.md`.

Legenda: **[fatto]** **[deciso]** **[proposto]** **[aperto]** **[da verificare]**. L'ordine e la divisione in blocchi sono [proposto].

## A. Quadro

| Blocco | Cosa | Chi | Stato |
|---|---|---|---|
| 8 | Collaudo | Simo sui telefoni veri; il resto con attività pianificate | in corso |
| 9 | Misure del 30 dic | proposte da decidere | [fatto] il 30 dic |
| 10 | Nuovo modello di somiglianza | - | [fatto] il 23 dic: provato, non si cambia |
| 11 | Primo avvio più leggero | - | [fatto] il 23 dic |
| 12 | Racconto nel tempo | - | [fatto] il 23 dic |
| 13 | Verso la 1.0 | criteri del punto 123 | in corso |
| 15 | Vicende miste | - | [fatto] il 25 dic; riletto il 30 dic, 13 miste su 30 |
| 16 | Prima pagina e giri ogni 30 minuti | fonti perse da contare | [fatto]; circa 52 giri al giorno |
| 14 | Passaggio a nodo.nautargo.com | Simo (dominio) e una chat, `docs/trasferimento.md` | dominio impostato il 25 dic; restano certificato e dispositivi |

1. **Ordine** [proposto]: 8 e 9 vanno avanti da soli; il 16 può partire subito (16.1 prima di tutto); poi il 15; poi 13.3; il 14 chiude.

## B. Blocco 8 - Collaudo della 0.3

2. **8.1 Telefoni veri** (Simo): iPhone e Android, dritti e girati; foglio trascinato e chiuso, grafico, tasto Indietro, app installata, margini con la tacca.
3. **8.2 Altri browser** [fatto in parte, 23 dic]: Firefox 153 e WebKitGTK 2.52 (il motore di Safari, non Safari) a 1440 e 500 px con i dati veri: apertura, maniglie, Riavvolgi, vicenda, nessun errore. Restano [da verificare] Safari su iPhone e il trascinamento delle righe.
4. **8.3 Giro ogni ora** (Simo): sezione E di `docs/nodo-0.3-blocchi.md`; dopo il trasferimento con `nodo` al posto di `test`. Il 21-23 dic i giri programmati sono arrivati ogni 4-8 ore.
5. **8.4 Storia d'uso** (Simo): il punto 4 della specifica per 5 mattine di fila.
6. **8.5 Difetti**: una chat corregge ciò che esce da 8.1-8.4.
7. **Fatto quando**: nessun difetto che blocchi l'uso; 24 giri in un giorno, tolti i ritardi di GitHub.

6 bis. **8.5 Collaudo emulato del 25 dic** [fatto]: Chromium con tocchi veri, iPhone 14 e Pixel 7 dritti e girati, 1440 px. Corretti: il foglio chiuso (trascinato, con la X o con Indietro della testata) non si riapre più con il tasto Indietro; telefono girato senza grafico, la presa del foglio si trascina; una riga trascinata e lasciata fuori non cambia la selezione; una storia non cade più su una categoria (spariva); margini di lato con la tacca a telefono girato. Corretti poi [fatto, 25 dic], con una voce di cronologia per menu e grafico: Indietro con un menu aperto chiude solo il menu; con il grafico a tutto schermo chiude il grafico. Restano [da verificare] sui telefoni veri: Safari, pressione lunga sulle righe, tacca vera, app installata. Bersagli sotto 44 px notati: presa del foglio 24, "Segna tutto come letto" 34, "Sposta" 36, selettori del grafico 30.
7 bis. **Controllo del 24 dic** [fatto]: 5 giri programmati su 5 riusciti, a intervalli fra 2 e 7 ore e 22 minuti; fuori tema a 0,15 confermato (15,30% delle notizie nuove); vicenda più grande 36, categoria diversa 18,72%. Fuori limite solo `albero.json`: 403,17 kB su 400. Correzione [fatto, 25 dic]: `ferme_giorni` da 14 a 7 (313,90 kB con i dati del 24 dic); da ricontrollare il 30 dic.

## C. Blocco 9 - Misure del 30 dic

8. **9.1 Più fonti**: storie con 2 e con 3 o più fonti, sui 30 giorni e sulle sole ultime 24 ore. Obiettivo 20%; il 23 dic era 5,92% sui 30 giorni.
9. **9.2 Regolarità delle fonti**: errori di askanews e limiti di Google News (429) su una settimana di giri.
10. **9.3 Crescita**: `albero.json` (356,74 kB, limite 400), vicende nate e ferme al giorno, vicenda più grande (36, limite 40), durata del giro.
11. **9.4 Campioni a mano**: 30 vicende per le miste (criterio 3 su 30, il 23 dic fra 3 e 5), 50 fuori tema scartati, 25 storie con più fonti.
12. **Fatto quando**: tabella con i valori del 23 e del 30 dic in un documento. Se le storie con più fonti restano sotto il 20%, una proposta con i motivi.
12 bis. **Esito** [fatto, 30 dic]: tabella e letture in `docs/prove.md`.
    - 9.1: storie con più fonti 7,85% sui 30 giorni (5,98% il 23 dic), 8,59% fra le nate e 15,36% fra le aggiornate nelle ultime 24 ore. Il 20% non si raggiunge; proposta di un obiettivo diverso.
    - 9.2: conteggio della settimana non possibile, le fonti fallite non restano scritte da nessuna parte; stima indiretta, un feed mancato in circa 17,27% dei giri.
    - 9.3: `albero.json` 366,23 kB, vicenda più grande 32, durata mediana 38,95 secondi; `dati/giorni` 10,45 MB, oltre i 10.
    - 9.4: miste 13 su 30, fuori tema 20 notizie serie su 50 scartate, storie con più fonti 19 giuste su 25.
    - Difetto nuovo [aperto]: 642 pagine di quotazioni di borsa di Reuters prese per notizie fra il 24 e il 28 dic, con 34 vicende false.

## D. Blocco 10 - Nuovo modello di somiglianza

13. **10.1 Etichette**: ricontrollare a campione le 200 coppie e i 200 filoni di `raccoglitore/strumenti/prova-modelli/`, lette una volta sola.
14. **10.2 Modello**: `harrier-oss-v1-270m` accorciato a 384 numeri in `modelli.py`; vettori dei 30 giorni ricalcolati; `ricostruzione.versione` alzata.
15. **10.3 Soglie del raccoglitore**: tutte quelle sul coseno in `parametri.json`; la scala è circa 4 volte più stretta.
16. **10.4 Soglia dell'app**: `app.impara_soglia` (0,75) lavora sugli stessi vettori e va ritarata. Le storie già sui dispositivi hanno i vettori vecchi: decidere se riscaricarle o non confrontarle.
17. **10.5 Fuori tema**: ritarare `fuori_tema_min`; oggi restano fuori titoli inglesi corti e seri.
18. **10.6 Figli della domenica**: riprovare `figli.attivi`, oppure toglierli per sempre.
19. **Fatto quando**: miste non oltre 3 su 30, nessuna misura oltre l'obiettivo. Se le miste non scendono, il modello non si cambia.
19 bis. **Esito** [fatto, 23 dic]: 9 miste su 60 contro 8 su 60, quindi il modello resta (`docs/prove.md`). 10.1 superato; 10.4 non serve; 10.5 `fuori_tema_min` da 0,25 a 0,15; 10.6 figli tolti dal codice.

## E. Blocco 11 - Primo avvio più leggero

20. **11.1 Vettori fuori dai file pubblicati**: il primo avvio scarica 19,74 MB; nel file del 23 dic i vettori sono 2,87 MB su 4,95. "Impara dalle correzioni" deve continuare a funzionare, per esempio scaricandoli solo per i rami corretti [da verificare].
21. **11.2 Peso di `albero.json`**: se il 9.3 mostra che cresce, più vicende nel file delle ferme.
22. **11.3 Oggi al primo avvio**: con i dati del 23 dic propone 131 vicende; valutare una partenza più corta [proposto].
23. **Esito** [fatto, 23 dic]: primo avvio da 19,74 a 6,78 MB. Vettori in `dati/vettori/`, scaricati solo se ci sono correzioni; ogni storia in un solo riassunto (erano 18.677 copie di 5.615 storie); Oggi parte da 24 ore e propone 99 vicende invece di 131. 11.2 resta al controllo del 30 dic.

## F. Blocco 12 - Racconto nel tempo

24. **12.1 Riavvolgi** [fatto, 23 dic]: cursore del tempo sull'albero, computer e grafico del telefono (punto 78 della specifica).
25. **12.2 Antefatti prima del 27 nov** [proposto, prossimo blocco]: per ogni vicenda con una firma, una ricerca su Google News limitata alle fonti di nodo e alle date prima della nascita (`site:`, `before:`, `after:`). Prova del 23 dic con "Garlasco": 100 titoli da fine agosto a novembre, con data e testata. Entrano come tappe, con titolo vero e link, solo se somigliano alla vicenda; una vicenda per giro, per non superare i limiti di Google. Da misurare: quanti antefatti sbagliati su 30.
26. **12.3 Racconti brevi** [aperto]: (a) solo titoli veri, una riga per tappa, da leggere in fila o esportare; (b) testi generati, che i punti 8 e 15 della specifica escludono. Proposta: (a), dopo il 12.2.
27. **Prima del codice**: Simo sceglie cosa tenere; poi i criteri.
27 bis. **Esito** [fatto, 23 dic]: 12.2 in `antefatti.py`, 2 vicende per giro, 1 antefatto sbagliato e 3 deboli su 30 (`docs/prove.md`); 12.3 (a), il racconto in Mesi e anni e nell'esportazione.

## G. Blocco 13 - Verso la 1.0

28. **13.1 Indirizzo**: nel codice e nei documenti è nodo.nautargo.com [fatto, 23 dic]; il dominio vero e il file `CNAME` cambiano con il blocco 14.
29. **13.2 Nome**: resta nodo [deciso]. Nessuna verifica dei marchi [deciso].
30. **13.3 Criteri**: punto 123 della specifica, uno per uno.
31. **13.3 Esito del 25 dic**: (a) attende le 5 mattine di Simo; (b) attende 7 giorni di giri con l'avvio esterno (16.1); (c) era falso, corretto: l'ora dell'errore era "NaN:NaN" e un feed fermo su più d'uno non si vedeva, ora la riga è rossa in entrambi i casi, con un test; resta [da verificare] la fonte che risponde senza voci; (d) vero [fatto]: 5.670 coppie misurate nei tre aspetti a 390 e 1440 px, minimo 4,57:1 (Gomitolo, margine stretto); (e) vero [fatto] con i vettori di prova, percorso intero nell'interfaccia; con "Togli da" la storia simile resta senza vicenda; (f) vero [fatto]: nessun doppione in tre prove; corretto a lato il confronto che faceva vincere sempre la storia della copia su quella del dispositivo.
32. **13.5 Aggiungi un feed** [fatto, 23 dic]: il pulsante porta a `fonti.json` del repository da cui l'app è pubblicata, quindi segue da solo il trasferimento.
33. **Fatto quando**: i sei criteri del punto 123 sono veri.

## G bis. Blocco 14 - Trasferimento

33 bis. **Tutto in** `docs/trasferimento.md`: cosa si copia, chi fa cosa, pulizia di `test`. Si fa alla fine dei lavori [deciso].

33 bis bis. **Nome del repository** [fatto]: `test` è stato rinominato `nodo`, con storia, giri e ramo `dati`; il sito è ancora su test.nautargo.com. Restano il dominio e `CNAME` (`docs/trasferimento.md`); copia e pulizia non servono.

## G ter. Blocco 15 - Vicende miste

33 ter. **Perché** [proposto]: 17 vicende miste su 90, il criterio è 3 su 30. Il modello non le riduce (blocco 10): si lavora sulle regole del motore, dopo le misure del 30 dic. Prima il criterio e le letture alla cieca, poi il codice.

## G quater. Blocco 16 - Prima pagina e giri ogni 30 minuti

33 quater. **Cosa** [deciso, 25 dic]: la schermata Oggi diventa la Prima pagina. Sul computer un'impaginazione da prima pagina di giornale, dove spazio e posizione seguono la rilevanza della vicenda; sul telefono restano la gerarchia e le sezioni di oggi (punto 74 della specifica), migliorate. I giri passano ad almeno uno ogni 30 minuti.
33 quinquies. **16.1 Giri ogni 30 minuti**: il flusso è già programmato ogni 15 minuti, ma GitHub lo avvia ogni 2-8 ore; serve un avvio esterno. (a) cron-job.org ogni 30 minuti, come al punto 12 di `docs/trasferimento.md`; (b) un Worker di Cloudflare a tempo che chiama `dispatches`, con il token fra i suoi segreti. Da misurare prima: durata del giro (fra 54,80 e 162,50 secondi), limiti di Google News con il doppio dei giri (errori 429: Reuters, RTVE, antefatti), pubblicazioni di Pages al giorno. Se i 429 crescono, le fonti lette da Google News e gli antefatti si leggono un giro sì e uno no, con un parametro.
33 sexies. **16.2 Rilevanza** [aperto]: da cosa dipende il posto in pagina. Proposta: il `peso` che già ordina Oggi (punto 69), più numero di fonti diverse e freschezza; tutto in `parametri.json`, calcolo in `30-motore.js` senza DOM. Da decidere se la Prima pagina mostra solo i rami seguiti, come Oggi (punto 22), o tutto ciò che arriva.
33 septies. **16.3 Impaginazione sul computer**: griglia a colonne con un'apertura, due o tre spalle, poi fasce per categoria; titoli veri, fonte e ora, nessun testo generato (punti 8 e 15 della specifica) e nessuna immagine, salvo decisione diversa. Prima il mock in `docs/`, poi il codice. Prove a 1024 e 1440 px nei tre aspetti.
33 octies. **16.4 Telefono**: le sezioni Si muove, Nuove, Riprese dopo una pausa restano; dentro ogni sezione l'ordine e la misura del titolo seguono la rilevanza. Prove a 360 e 390 px, dritto e girato.
33 novies. **16.5 Nome e accesso**: "Prima pagina" al posto di "Oggi" in barra, logo e testi, oppure un interruttore dentro Oggi [aperto].
33 decies. **Fatto quando**: per 2 giorni almeno 40 giri al giorno senza fonti perse per i limiti; Prima pagina letta in un colpo d'occhio a 1440 px (apertura riconoscibile, nessuno sbordo, contrasti sopra 4,5:1); telefono senza regressioni; test dell'app verdi, specifica aggiornata.

33 undecies. **Esito del 25 dic** [fatto]:
    - 16.1: Worker di Cloudflare `nodo-avvio` pubblicato, ai minuti 4 e 34 di ogni ora (`avvio/`). Finché manca il segreto `GITHUB_TOKEN` ogni chiamata è rifiutata da GitHub e i giri restano quelli di prima. Da misurare con il token: giri al giorno, errori 429 di Google News, pubblicazioni di Pages.
    - 16.2: rilevanza nel motore (`app.prima`): peso 0,50, fonti 0,20, freschezza 0,20, ramo seguito 0,10. Mostra tutto, con l'interruttore Tutto e Seguiti (risposta "25 b più a").
    - 16.3: apertura, 2 titoli sotto, 3 spalle, fasce per categoria; provata con i dati veri del 24 dic (128 vicende) a 800, 1024 e 1440 px nelle tre disposizioni, senza sbordi. Nessun mock a parte: si è lavorato sull'app vera.
    - 16.4: sul telefono le tre sezioni, ordine e misura del titolo per rilevanza; provata a 360 x 640, 390 x 844 e 780 x 360.
    - 16.5 [proposto, Simo non ha risposto]: "Prima pagina" sostituisce "Oggi" e "Novità" in testata, albero e guida; l'indirizzo resta `#/oggi`.
    - Contrasti della pagina nuova misurati nei tre aspetti a 1440 e 390 px: nessuno sotto 4,5:1 (minimo 4,88). Non provato: Firefox e Safari, telefoni veri.

33 duodecies. **Blocco 15, analisi del 25 dic** [fatto]: criterio scritto, 60 letture più 30 coppie, causa trovata (un nome in comune basta), correzione candidata misurata: miste da 23 a 17 su 60, storie in una vicenda dal 40,11% al 39,30%. Tutto in `docs/prove.md`. Decisioni di Simo [deciso, 25 dic]: correzione applicata (`assegna.vicina_min` 0,65) accettando circa il 39% di storie in una vicenda, quindi il limite scende dal 40% al 39%; `ricostruzione.versione` a 3, tutto rifatto al primo giro; coppie come oggi. [proposto] per dopo, non misurato: chiave su nome e cognome per le omonimie (3 miste su 30). [da verificare] il 30 dic: miste rilette sullo stato vero rifatto, durata del giro, `albero.json`.

## H. Testo da incollare in ogni chat

34. **Modello**: "Lavoriamo a nodo, blocco N di docs/nodo-0.4-blocchi.md. Leggi CLAUDE.md e i documenti che indica. Realizza solo il blocco N. Prima di scrivere codice dimmi in breve cosa proponi. Alla fine aggiorna lo stato del blocco nella tabella e la specifica dove serve, apri la pull request, uniscila con i test verdi e dimmi per passi numerati cosa devo fare io."
