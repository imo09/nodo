# nodo - la 0.3 a blocchi (22 dic 2026)

Ogni blocco è una chat a sé, con la sua pull request unita in `main` a test verdi. Motivi e misure: `docs/nodo-0.3-analisi.md`. Per lo schermo valgono `docs/nodo-0.3-istruzioni.md` e i mock in `docs/mock-0.3/`, con le modifiche della sezione A qui sotto, che vincono.

Legenda: **[fatto]** **[deciso]** **[proposto]** **[aperto]** **[da verificare]**.

## A. Decisioni del 22 dic 2026

1. **Ordine** [deciso]: prima il motore, poi lo schermo, a blocchi.
2. **Prima schermata** [deciso]: sul computer l'albero, ridotto alle vicende vive nella finestra di tempo scelta; sul telefono Oggi. Oggi è ordinato per peso, non per ora.
3. **Vicenda** [deciso]: nell'interfaccia e nella Guida "vicenda" sostituisce "sotto-filone". Nei dati e nel codice resta `sotto`.
4. **Storia** [aperto]: Simo valuta anche "Storia" per la vicenda, pensando a brevi racconti da associarvi in futuro. Oggi "storia" è il singolo episodio (il pallino): (a) vicenda e storia come da punto 3 [proposto]; (b) "Storia" per la vicenda e "tappa" o "fatto" per l'episodio. Fino alla scelta vale (a); i testi passano da `70-guida.js` e da poche costanti, così il cambio resta piccolo.
5. **Cause** [deciso]: solo antefatti e collegamenti calcolati, senza testi generati (restano i punti 8 e 15 della specifica). Si chiamano "Com'è iniziata", "Da dove viene", "Cosa ne è nato", "Collegate": mai "causa".
6. **Fonti** [deciso]: se ne aggiungono, dopo verifica dei feed.
7. **Giri** [deciso]: uno ogni ora con avvio esterno (lo fa Simo, sezione E).

## B. Contratto dei dati fra motore e schermo [proposto]

Serve a far lavorare in parallelo i blocchi del motore e dello schermo. Chi lo cambia lo scrive qui nella stessa pull request.

8. **Nodo `sotto` in `albero.json`**, campi nuovi, tutti facoltativi (l'app deve funzionare anche senza):
    - `firma`: fino a 3 parole (nomi rari o luoghi) che tengono insieme la vicenda;
    - `serie`: `true` per un bollettino ricorrente (borsa, petrolio, spread);
    - `tappe`: elenco in ordine di tempo di `{id, t, tl, it, d, nf}` (storia, titolo, lingua, titolo italiano se tradotto, data, fonti); la prima è l'inizio, l'ultima la più recente; al massimo `tappe.max` di `parametri.json`; resta anche quando le storie escono dai file;
    - `legami`: elenco di `{id, tipo, d}` con `tipo` `da` (questa vicenda viene da quella), `a` (ne è nata quella), `con` (collegata), e la data della storia che fa da ponte;
    - `peso`: numero fra 0 e 1 per ordinare Oggi (fonti, lingue e storie delle ultime 24 ore).
9. **`giro.json`, `misure`**, voci nuove: `in_vicende` (quota di storie in un sotto-filone), `nomi_ripetuti`, `tre_fonti` (storie con 3 o più fonti in 30 giorni), `categoria_diversa` (quota di storie con categoria diversa dal sotto-filone); `esempi_scarti.fuori_tema`.

## C. Blocchi

Dipendenze in breve: 1, 2, 4 e 7 possono partire subito e in parallelo. 3 dopo 2. 5 dopo 3 e 4. 6 dopo 5. 8 dopo 5.

### Blocco 1 - Ingresso e fonti (raccoglitore)

10. **Cosa**: verifica dei feed e aggiunta di 3-5 agenzie o servizi pubblici (candidati: AGI, Adnkronos, Rai News, askanews, AP; criteri del punto 94 della specifica); 10 esempi dei fuori tema nel registro; filtro per rassegne e notiziari ("la settimana in immagini", "Europe Tonight", "News kompakt", "RG delle"); nuovo tentativo del solo passo di pubblicazione nel flusso `giro.yml`.
11. **File**: `raccoglitore/fonti.json`, `esclusioni.json`, `scia_raccoglitore/giro.py`, `filtri.py`, `.github/workflows/giro.yml`, test.
12. **Fatto quando**: feed nuovi letti senza errori in una prova vera; storie con più fonti misurate una settimana dopo (obiettivo 20%, punto 6 dell'handoff); nessun falso positivo su 50 scarti letti.
13. **Serve**: abilitare nella chat i siti delle testate (la chat mostra la richiesta).
14. **Stato**: da fare.

### Blocco 2 - Motore delle vicende (raccoglitore)

15. **Cosa**: fusioni con freno (soglia sulla coesione del gruppo che ne risulta e sulla più alta delle due, non sulla media; oltre una grandezza serve la firma in comune); firma della vicenda e ingresso più severo per chi non la porta; bollettini come `serie`; niente vicende con il nome del proprio filone paese; categoria e filone della vicenda presi a maggioranza dalle sue storie; figli domenicali sospesi; nomi (firma più tema, altrimenti titolo della storia più coperta, unici fra fratelli); misure nuove del punto 9; `ricostruzione.versione` alzata.
16. **File**: `scia_raccoglitore/motore.py`, `parametri.json` (ogni soglia nuova), test, `raccoglitore/test/copia-2026-11-27`.
17. **Fatto quando**, sullo stato vero rifatto in locale e con i campioni della sezione E dell'analisi letti prima e dopo: il più grande sotto 40 storie; nessun sotto-filone grande misto su 9 letti; misti non oltre 3 su 30; nomi ripetuti sotto 5; nomi di una parola sotto il 15%; `categoria_diversa` sotto il 20%; `in_vicende` non sotto il 40%.
18. **Stato**: da fare.

### Blocco 3 - Tappe e legami (raccoglitore, dopo il 2)

19. **Cosa**: `tappe`, `legami` e `peso` del punto 8, calcolati a ogni giro e nella ricostruzione; le tappe restano nel nodo per sempre.
20. **File**: `motore.py`, `scrivi.py`, `parametri.json`, test; `python raccoglitore/test/simula.py` e copia di `dati` in `app/test/dati`.
21. **Fatto quando**: su 10 vicende vere lette, le tappe raccontano la progressione senza buchi evidenti; su 20 legami letti almeno 16 sensati; `albero.json` sotto 400 kB.
22. **Stato**: da fare.

### Blocco 4 - Schermo: aspetti e guscio (app, in parallelo ai blocchi 1-3)

23. **Cosa**: punti (a), (b) e (f) dell'ordine nell'handoff di avvio: tre aspetti da `docs/mock-0.3/temi.json`, segno per aspetto, primo avvio dal tema del sistema; testata e griglia dei tre riquadri con maniglie e disposizioni salvate; via la colonna di sinistra; regole dei tasti; parola "vicenda" nei testi (punto 3).
24. **File**: `app/src/style.css`, `50-icone.js`, `60-ui.js`, `70-guida.js`, `80-app.js`, `parametri.json` sezione `app`, test.
25. **Fatto quando**: prove in jsdom verdi e Chromium a 390 e 1440 px nei tre aspetti senza contrasti sotto 4,5:1; nessuna funzione della 0.2 persa.
26. **Stato**: da fare.

### Blocco 5 - Schermo: Oggi, vicenda, albero (app, dopo 3 e 4)

27. **Cosa**: Oggi per `peso` con sezioni Si muove, Nuove, Riprese dopo una pausa, e per ogni scheda titolo di oggi, filo in miniatura dei 30 giorni, giorno della vicenda e tappa precedente; pagina della vicenda a tre tempi (Oggi 72 ore, Settimane 30 giorni, Mesi e anni solo tappe) con "Com'è iniziata", "Da dove viene", "Cosa ne è nato"; albero con i rami come nei mock, ridotto alle vicende vive nella finestra, titolo sulle tappe, clic fissato, stelle, filtro che riduce, selezione e menu sulle righe, `serie` su una riga sola; "dall'ultima visita N tappe nuove".
28. **File**: `30-motore.js` (senza DOM), `40-albero.js`, `60-ui.js`, `80-app.js`, test.
29. **Fatto quando**: la storia d'uso del punto 4 della specifica riesce con i dati veri; l'albero in apertura sta in non più di 60 righe con il filtro Seguiti e la finestra Settimane.
30. **Stato**: da fare.

### Blocco 6 - Telefono (app, dopo il 5)

31. **Cosa**: sezione E delle istruzioni 0.3 (elenco a pulsanti, foglio dal basso, barra Albero, Preferiti, Cerca, grafico ruotando), con Oggi come apertura.
32. **Stato**: da fare.

### Blocco 7 - Prove: modello e traduzione (in parallelo, nessuna modifica al motore)

33. **Cosa**: confronto fra il modello attuale e 2-3 modelli multilingue più recenti di taglia vicina, sugli stessi 30 giorni: 200 coppie di storie etichettate a mano (stesso fatto, stessa vicenda, altro) e 200 storie con il filone giusto; tempo per giro su Actions; peso dei vettori. Lo stesso per la traduzione su 100 titoli per lingua. Esito in `docs/prove.md`; la sostituzione, se conviene, è un blocco a parte.
34. **Serve**: abilitare huggingface.co nella chat.
35. **Stato**: da fare.

### Blocco 8 - Dopo

36. **Riavvolgi** [proposto]: cursore del tempo sull'albero.
37. **Antefatti prima del 27 nov** [aperto]: da dove prendere il passato delle vicende nate prima di nodo.
38. **Primo avvio più leggero** [proposto]: vettori fuori dai file pubblicati, se "impara dalle correzioni" può farne a meno [da verificare].

## D. Testo da incollare in ogni chat

39. **Modello**: "Lavoriamo alla 0.3 di nodo, blocco N. Leggi CLAUDE.md, docs/handoff-0.3-avvio.md, docs/nodo-0.3-analisi.md e docs/nodo-0.3-blocchi.md. Realizza solo il blocco N, rispettando il contratto della sezione B. Prima di scrivere codice dimmi in breve cosa proponi. Alla fine aggiorna lo stato del blocco in docs/nodo-0.3-blocchi.md e la specifica dove serve, apri la pull request, uniscila con i test verdi e dimmi per passi numerati cosa devo fare io."
40. **Blocchi in parallelo**: ogni chat tocca solo i file del suo blocco e, nei documenti, solo la riga Stato del suo blocco; se `main` è cambiato, prima di unire lo si incorpora.

## E. Cosa fa Simo

41. **Giro ogni ora**: su GitHub crea un token "fine-grained" limitato a `imo09/test` con Actions in lettura e scrittura; su cron-job.org un lavoro ogni ora, metodo POST, indirizzo `https://api.github.com/repos/imo09/test/actions/workflows/giro.yml/dispatches`, intestazioni `Authorization: Bearer TOKEN` e `Accept: application/vnd.github+json`, corpo `{"ref":"main"}`. Il token non va mai scritto nel repository né in chat.
42. **Chat**: apre le chat dei blocchi 1, 2, 4 e 7 quando vuole, anche insieme; poi 3, 5, 6.
43. **Parola Storia**: sceglie fra (a) e (b) del punto 4 prima del blocco 5.
