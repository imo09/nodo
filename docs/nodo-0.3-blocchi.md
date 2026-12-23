# nodo - la 0.3 a blocchi (22 dic 2026)

Ogni blocco è una chat a sé, con la sua pull request unita in `main` a test verdi. Motivi e misure: `docs/nodo-0.3-analisi.md`. Per lo schermo valgono `docs/nodo-0.3-istruzioni.md` e i mock in `docs/mock-0.3/`, con le modifiche della sezione A qui sotto, che vincono.

Legenda: **[fatto]** **[deciso]** **[proposto]** **[aperto]** **[da verificare]**.

## A. Decisioni del 22 dic 2026

1. **Ordine** [deciso]: prima il motore, poi lo schermo, a blocchi.
2. **Prima schermata** [deciso]: sul computer l'albero, ridotto alle vicende vive nella finestra di tempo scelta; sul telefono Oggi. Oggi è ordinato per peso, non per ora.
3. **Vicenda** [deciso]: nell'interfaccia e nella Guida "vicenda" sostituisce "sotto-filone". Nei dati e nel codice resta `sotto`.
4. **Storia** [deciso, 17a]: "vicenda" è il filo, "storia" resta il singolo episodio (il pallino). L'idea di brevi racconti associati a una vicenda resta per dopo (blocco 7).
5. **Cause** [deciso]: solo antefatti e collegamenti calcolati, senza testi generati (restano i punti 8 e 15 della specifica). Si chiamano "Com'è iniziata", "Da dove viene", "Cosa ne è nato", "Collegate": mai "causa".
6. **Fonti** [deciso]: se ne aggiungono, dopo verifica dei feed.
7. **Giri** [deciso]: uno ogni ora con avvio esterno (lo fa Simo, sezione E).

## B. Contratto dei dati fra motore e schermo [proposto]

Serve a far lavorare in parallelo i blocchi del motore e dello schermo. Chi lo cambia lo scrive qui nella stessa pull request.

8. **Nodo `sotto` in `albero.json`** (o in `albero-vecchie.json`, stessa forma, se non ha storie da 14 giorni), campi nuovi, tutti facoltativi (l'app deve funzionare anche senza):
    - `firma`: fino a 3 parole (nomi rari o luoghi) che tengono insieme la vicenda;
    - `serie`: `true` per un bollettino ricorrente (borsa, petrolio, spread);
    - `tappe`: elenco in ordine di tempo di `{id, t, tl, it, d, nf}` (storia, titolo, lingua, titolo italiano se tradotto, data, fonti); la prima è l'inizio, l'ultima la più recente; al massimo `tappe.max` di `parametri.json`; resta anche quando le storie escono dai file. Se manca, bastano le storie nei file: si pubblica da `tappe.da_storie` tappe (3) in su, oppure appena una sua storia esce dallo stato;
    - `legami`: elenco di `{id, tipo, d}` con `tipo` `da` (questa vicenda viene da quella), `a` (ne è nata quella), `con` (collegata), e la data della storia che fa da ponte;
    - `peso`: numero fra 0 e 1 per ordinare Oggi (fonti, lingue e storie delle ultime 24 ore).
    - I campi vuoti non si scrivono: `serie` assente vale `false`, `legami` assente vale nessuno.
9. **`giro.json`, `misure`**, voci nuove: `in_vicende` (quota di storie in un sotto-filone), `nomi_ripetuti`, `tre_fonti` (storie con 3 o più fonti in 30 giorni), `categoria_diversa` (quota di storie con categoria diversa dal sotto-filone); `esempi_scarti.fuori_tema`.

## C. Blocchi

Ogni blocco è pensato per riempire una chat senza traboccare. In parallelo da subito: 1, 2, 3 e 6. Poi il 4 (dopo 2 e 3), poi il 5.

### Blocco 1 - Ingresso e fonti (raccoglitore)

10. **Cosa**: verifica dei feed e aggiunta di 3-5 agenzie o servizi pubblici (candidati: AGI, Adnkronos, Rai News, askanews, AP; criteri del punto 94 della specifica); 10 esempi dei fuori tema nel registro e controllo di 50 scarti letti; filtro per rassegne e notiziari ("la settimana in immagini", "Europe Tonight", "News kompakt", "RG delle"); nuovo tentativo del solo passo di pubblicazione in `giro.yml`; ritardo delle fonti lette via Google News (RSI, EFE, RTVE) e alternative.
11. **File**: `raccoglitore/fonti.json`, `esclusioni.json`, `scia_raccoglitore/giro.py`, `filtri.py`, `leggi.py`, `.github/workflows/giro.yml`, test. Non tocca `motore.py`.
12. **Fatto quando**: feed nuovi letti senza errori in una prova vera; nessun falso positivo su 50 scarti letti; storie con più fonti rimisurate una settimana dopo (obiettivo 20%).
13. **Serve**: abilitare nella chat i siti delle testate (la chat mostra la richiesta).
14. **Stato**: [fatto] il 23 dic 2026, tranne due voci in fondo.
    - **Fonti** [fatto]: aggiunte AGI, Adnkronos, askanews (feed diretti), Rai News e AP (Google News, i siti non erano raggiungibili dalla sessione); RSI passa al feed diretto; EFE, RTVE e Reuters cercano solo l'ultimo giorno (`when:1d`). In una prova vera sullo stato del 22 dic, con ANSA, BBC, France 24, DW ed Euronews non raggiungibili, le storie con più fonti nelle ultime 24 ore passano dal 7,30% al 13,90%; su 64 lette circa 55 giuste [campione].
    - **Rassegne** [fatto]: 162 titoli in più scartati su 7.650 dei 30 giorni, letti tutti, nessun falso positivo; 70 erano "Latest news bulletin" di Euronews.
    - **Fuori tema** [fatto]: esempi nel registro; la lettura ha mostrato che con 0,36 erano notizie serie 101 scarti su 173 letti (naufragio di Lampedusa, chip e Cina): soglia a 0,25. Di quelle 101 ne restano fuori 45, in gran parte AP in inglese senza estratto: il criterio "nessun falso positivo su 50" vale per i filtri sul titolo, non per i fuori tema. La soglia resta 0,25 [deciso] finché non cambia il modello di somiglianza, poi va ritarata.
    - **Pubblicazione** [fatto]: i 5 giri falliti avevano la stessa causa (artefatto non ancora visibile dopo 1 secondo); ora si riprova dopo 60 secondi.
    - **Da rifare** [da verificare]: storie con più fonti il 30 dic (obiettivo 20%); regolarità di askanews e dei limiti di Google News (429) su Actions.

### Blocco 2 - Motore delle vicende, tappe e legami (raccoglitore)

15. **Vicende**: fusioni con freno (soglia sulla coesione del gruppo che ne risulta e sulla più alta delle due, non sulla media; oltre una grandezza serve la firma in comune); firma della vicenda e ingresso più severo per chi non la porta; bollettini come `serie`; niente vicende con il nome del proprio filone paese; categoria e filone della vicenda presi a maggioranza dalle sue storie; figli domenicali sospesi; nomi (firma più tema, altrimenti titolo della storia più coperta, unici fra fratelli).
16. **Tappe e legami**: `tappe`, `legami` e `peso` del punto 8, calcolati a ogni giro e nella ricostruzione; le tappe restano nel nodo per sempre.
17. **Misure e dati**: voci nuove del punto 9; `ricostruzione.versione` alzata; `python raccoglitore/test/simula.py` e copia di `dati` in `app/test/dati`.
18. **File**: `scia_raccoglitore/motore.py`, `scrivi.py`, `parametri.json` (ogni soglia nuova), test, `app/test/dati`.
19. **Fatto quando**, sullo stato vero rifatto in locale e con i campioni della sezione E dell'analisi letti prima e dopo: il più grande sotto 40 storie; nessun grande misto su 9 letti; misti non oltre 3 su 30; nomi ripetuti sotto 5; nomi di una parola sotto il 15%; `categoria_diversa` sotto il 20%; `in_vicende` non sotto il 40%; su 10 vicende vere le tappe raccontano la progressione; su 20 legami almeno 16 sensati; `albero.json` sotto 400 kB.
20. **Stato**: [fatto] il 23 dic 2026, tranne i misti (fra 3 e 5 su 30, criterio 3); misure, scelte e limiti nella sezione 12 di `docs/handoff-0.3-avvio.md`.

### Blocco 3 - Schermo: aspetti e guscio (app)

21. **Cosa**: punti (a), (b) e (f) dell'ordine nell'handoff di avvio: tre aspetti da `docs/mock-0.3/temi.json`, segno per aspetto, primo avvio dal tema del sistema; testata e griglia dei tre riquadri con maniglie, chiusura e disposizioni salvate; via la colonna di sinistra (i suoi comandi passano provvisoriamente nell'albero attuale); regole dei tasti; parola "vicenda" in interfaccia e Guida.
22. **File**: `app/src/style.css`, `50-icone.js`, `60-ui.js`, `70-guida.js`, `80-app.js`, `app/marchio`, `parametri.json` solo sezione `app`, test. Non tocca `30-motore.js` né `40-albero.js` oltre il necessario.
23. **Fatto quando**: prove in jsdom verdi e Chromium a 390 e 1440 px nei tre aspetti senza contrasti sotto 4,5:1; nessuna funzione della 0.2 persa.
24. **Stato**: [fatto] il 23 dic 2026; scelte e limiti nella sezione 10 di `docs/handoff-0.3-avvio.md`.

### Blocco 4 - Schermo: Oggi, vicenda, albero (app, dopo 2 e 3)

25. **Cosa**: Oggi per `peso` con sezioni Si muove, Nuove, Riprese dopo una pausa, e per ogni scheda titolo di oggi, filo in miniatura dei 30 giorni, giorno della vicenda e tappa precedente; pagina della vicenda a tre tempi (Oggi 72 ore, Settimane 30 giorni, Mesi e anni solo tappe) con "Com'è iniziata", "Da dove viene", "Cosa ne è nato"; albero con i rami come nei mock, ridotto alle vicende vive nella finestra, titolo sulle tappe, clic fissato con indirizzo, frecce, stelle, filtro che riduce, selezione e menu sulle righe, `serie` su una riga sola; "dall'ultima visita N tappe nuove".
26. **File**: `30-motore.js` (senza DOM), `40-albero.js`, `60-ui.js`, `80-app.js`, `style.css`, test.
27. **Fatto quando**: la storia d'uso del punto 4 della specifica riesce con i dati veri; l'albero in apertura sta in non più di 60 righe con il filtro Seguiti e la finestra Settimane.
28. **Stato**: [fatto] il 23 dic 2026; con i dati veri l'albero apre a 60 righe con Seguiti e Settimane. Scelte e limiti nella sezione 15 di `docs/handoff-0.3-avvio.md`.

### Blocco 5 - Telefono e chiusura della 0.3 (app, dopo il 4)

29. **Cosa**: sezione E delle istruzioni 0.3 (elenco a pulsanti, foglio dal basso, barra Albero, Preferiti, Cerca, grafico ruotando) con Oggi come apertura; specifica `docs/scia-istruzioni.md` alla v0.8 con tutto ciò che i blocchi hanno deciso; handoff della 0.3.
30. **Stato**: [fatto] il 23 dic 2026; scelte, prove e limiti in `docs/handoff-0.3.md`. La specifica è alla v0.11, perché i blocchi 2-4 l'avevano già portata alla v0.10.

### Blocco 6 - Prove: modello e traduzione (nessuna modifica al motore)

31. **Cosa**: confronto fra il modello attuale e 2-3 modelli multilingue più recenti di taglia vicina, sugli stessi 30 giorni: 200 coppie di storie etichettate a mano (stesso fatto, stessa vicenda, altro) e 200 storie con il filone giusto; tempo per giro su Actions; peso dei vettori. Lo stesso per la traduzione su 100 titoli per lingua. Esito in `docs/prove.md`; la sostituzione, se conviene, è un blocco a parte.
32. **File**: `docs/prove.md`, script in `raccoglitore/strumenti/`.
33. **Serve**: abilitare huggingface.co nella chat.
34. **Stato**: [fatto] il 23 dic 2026; esito, misure e limiti in `docs/prove.md`. Traduzione sostituita lo stesso giorno [fatto] (errori dal 21,00% al 10,00%); somiglianza da valutare in un blocco a parte [proposto] (filone giusto dal 66,48% al 75,42%).

### Cambio della traduzione (raccoglitore, dopo il 6)

34 bis. **Cosa**: un solo modello OPUS per inglese, francese, spagnolo e tedesco al posto di quattro. Le notizie già tradotte restano come sono, `ricostruzione.versione` non cambia.
34 ter. **File**: `scia_raccoglitore/modelli.py`, `raccoglitore/strumenti/prova_modelli.py` e i suoi voti. Non tocca motore, parametri, app né il modello di somiglianza.
34 quater. **Stato**: [fatto] il 23 dic 2026; primo giro vero senza errori, 75,20 secondi. Misure e durata a regime nella sezione 14 di `docs/handoff-0.3-avvio.md`.

### Blocco 7 - Dopo

Superato da `docs/nodo-0.4-blocchi.md`, che riprende questi punti insieme al resto del lavoro rimasto.

35. **Riavvolgi** [proposto]: cursore del tempo sull'albero.
36. **Antefatti prima del 27 nov** [aperto]: da dove prendere il passato delle vicende nate prima di nodo.
37. **Primo avvio più leggero** [proposto]: vettori fuori dai file pubblicati, se "impara dalle correzioni" può farne a meno [da verificare].
38. **Racconti brevi** [aperto]: contenuti brevi associati a una vicenda.

## D. Testo da incollare in ogni chat

39. **Modello**: "Lavoriamo alla 0.3 di nodo, blocco N. Leggi CLAUDE.md, docs/handoff-0.3-avvio.md, docs/nodo-0.3-analisi.md e docs/nodo-0.3-blocchi.md. Realizza solo il blocco N, rispettando il contratto della sezione B. Prima di scrivere codice dimmi in breve cosa proponi. Alla fine aggiorna lo stato del blocco in docs/nodo-0.3-blocchi.md e la specifica dove serve, apri la pull request, uniscila con i test verdi e dimmi per passi numerati cosa devo fare io."
40. **Blocchi in parallelo**: ogni chat tocca solo i file del suo blocco e, in questo documento, solo la riga Stato del suo blocco; prima di unire incorpora `main`. In `parametri.json` il blocco 1 tocca solo `scarti` e `rete`, il 2 il resto del raccoglitore, il 3 solo `app`. `ricostruzione.versione` la alza il blocco 2; il blocco 1 la alza solo se il 2 è già unito.

## E. Cosa fa Simo

41. **Giro ogni ora**: su GitHub crea un token "fine-grained" limitato a `imo09/test` con Actions in lettura e scrittura; su cron-job.org un lavoro ogni ora, metodo POST, indirizzo `https://api.github.com/repos/imo09/test/actions/workflows/giro.yml/dispatches`, intestazioni `Authorization: Bearer TOKEN` e `Accept: application/vnd.github+json`, corpo `{"ref":"main"}`. Il token non va mai scritto nel repository né in chat.
42. **Chat**: apre le chat dei blocchi 1, 2, 3 e 6 quando vuole, anche insieme; poi il 4, poi il 5.
