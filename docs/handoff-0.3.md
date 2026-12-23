# nodo - chiusura della versione 0.3

Stato al 23 dic 2026. Serve a chi apre la prossima sessione: prima `docs/scia-istruzioni.md` (v0.11), poi questo file, poi `docs/nodo-0.4-blocchi.md` con il lavoro rimasto. Come si è arrivati qui, blocco per blocco: `docs/handoff-0.3-avvio.md`.

Legenda: **[fatto]** **[deciso]** **[proposto]** **[aperto]** **[da verificare]**.

## 1. Cosa contiene la 0.3

1. **Ingresso** [fatto, blocco 1]: 14 fonti, rassegne e notiziari scartati, soglia dei fuori tema a 0,25, nuovo tentativo di pubblicazione.
2. **Motore** [fatto, blocco 2]: vicende strette, firma, bollettini, tappe, legami e peso.
3. **Aspetti e guscio** [fatto, blocco 3]: Bosco, Notte, Gomitolo; tre riquadri sul computer.
4. **Oggi, vicenda, albero** [fatto, blocco 4]: Oggi per peso, vicenda a tre tempi, albero di tutte le categorie.
5. **Telefono** [fatto, blocco 5]: sezione 2.
6. **Modelli** [fatto, blocco 6]: traduzione con un solo modello; somiglianza confrontata e non ancora cambiata.

## 2. Blocco 5 - telefono (23 dic 2026)

7. **Barra** [deciso]: Albero, Preferiti, Cerca. L'app si apre su Oggi.
8. **Ritorno a Oggi** [proposto]: dal logo e dal primo pulsante di Albero. Mentre si è in Oggi nessuna voce della barra è accesa.
9. **Albero a elenco** [fatto]: prende il posto di Seguiti e usa le stesse righe dell'albero del computer (`Motore.righe`), con filtri, finestre e "5 di 44". Categorie chiuse in apertura [proposto]. Il filtro Nuove della 0.2 non c'è più: restano le etichette sulle righe e Oggi.
10. **Cerca** [fatto]: è Esplora con un altro nome. Gli indirizzi `#/seguiti` ed `#/esplora` portano alle schermate nuove.
11. **Foglio** [fatto]: filone, vicenda, storia ed elenco completo salgono dal basso; sotto resta la schermata di partenza. Tre altezze, 24, 62 e 100 centesimi dello spazio [proposto], in `app.foglio` di `parametri.json`.
12. **Grafico** [fatto]: è il riquadro dell'albero del computer a tutto schermo. Girato, il dettaglio gli sta accanto; dritto, scorre di lato con i nomi in vista. Con il dettaglio aperto e il telefono girato restano solo filtro e Chiudi.
13. **Telefono girato** [fatto]: è largo più di 700 px e prima prendeva lo schermo del computer; ora sotto 501 px di altezza vale il telefono.
14. **Ridisegno** [fatto]: l'app non si ridisegna più quando cambia solo l'altezza (barra dell'indirizzo, tastiera), così una nota a metà non si perde.
15. **Tocco dopo il trascinamento** [fatto]: Chrome ignorava per circa un secondo il tocco dopo aver trascinato il foglio; corretto e provato con tocchi simulati.
16. **Guida** [fatto]: tolta la divisione della domenica, che è sospesa; testi su elenco, foglio e grafico.

## 3. Prove

17. **Automatiche** [fatto]: 21 dell'app (nuova: foglio e grafico, a mano e ruotando) e 47 del raccoglitore.
18. **Chromium con i dati veri del 23 dic** [fatto]: 360 x 640 e 390 x 844 con tocco, dritto e girato; 800, 1024 e 1440 px; tre aspetti; contrasti almeno 4,50:1, nessun testo fuori dallo schermo, nessun errore.
19. **Non provato** [da verificare]: telefoni veri, Safari e Firefox. Da guardare per primi: trascinamento del foglio, rotazione, margini su iPhone con la tacca, tasto Indietro di Android.

## 4. Misure dell'ultimo giro (23 dic, 08:29 UTC)

| Misura | Valore | Obiettivo |
|---|---|---|
| Fonti lette | 14 su 14 | tutte |
| Durata del giro | 45,80 s con 42 notizie nuove | - |
| Vicende | 638 | - |
| Vicenda più grande, storie | 36 | sotto 40 |
| Storie in una vicenda | 40,87% | almeno 40% |
| Categoria diversa dalla vicenda | 18,28% | sotto 20% |
| Nomi ripetuti | 0 | sotto 5 |
| Storie con più fonti, 30 giorni | 5,92% | 20% |
| `albero.json` | 356,74 kB | sotto 400 kB |
| File dei giorni al primo avvio | 19,74 MB | da ridurre |

20. **Traduzione a regime** [fatto]: con i modelli in cache il giro torna a 45,80 secondi, contro i 75,20 del primo giro con il modello nuovo (punto 62 di `docs/handoff-0.3-avvio.md`).
21. **Margini stretti** [da verificare]: la vicenda più grande e la quota di storie in una vicenda sono vicine al limite.

## 5. Punti aperti

22. **Oggi nella barra** [aperto]: (a) resta com'è; (b) quarta voce Oggi.
23. **Giro ogni ora** [aperto]: il 23 dic due avvii non programmati alle 07:28 e alle 08:28 UTC, nessuno alle 09:28: l'avvio esterno non risulta attivo.
24. **Indirizzo** [deciso]: nodo.nautargo.com, ancora da spostare (task 13.1 di `docs/nodo-0.4-blocchi.md`); oggi il file `CNAME` in radice dice test.nautargo.com.
25. **Il resto**: `docs/nodo-0.4-blocchi.md`.
