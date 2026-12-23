# nodo - lavoro rimasto dopo la 0.3 (23 dic 2026)

Riprende tutto ciò che la 0.3 lascia aperto, in blocchi e task. Ogni blocco è una chat a sé. Le misure di partenza sono nella sezione 4 di `docs/handoff-0.3.md`.

Legenda: **[fatto]** **[deciso]** **[proposto]** **[aperto]** **[da verificare]**. L'ordine e la divisione in blocchi sono [proposto].

## A. Quadro

| Blocco | Cosa | Dipende da | Chi | Stato |
|---|---|---|---|---|
| 8 | Collaudo della 0.3 | - | Simo, poi una chat per i difetti | da fare |
| 9 | Misure del 30 dic | 7 giorni di dati | una chat, senza codice | dal 30 dic |
| 10 | Nuovo modello di somiglianza | niente per iniziare; 9 prima di unire | una chat | da fare |
| 11 | Primo avvio più leggero | 10 | una chat | da fare |
| 12 | Racconto nel tempo | 8, scelte di Simo | una o due chat | da definire |
| 13 | Verso la 1.0 | 13.1, 13.2 e 13.4 da subito; il resto dopo 8, 10, 11 | Simo e una chat | da fare |

1. **Perché in quest'ordine**: il 9 fissa le misure prima di cambiare il motore; il 10 cambia i vettori, quindi l'11, che decide dove tenerli, viene dopo; il 13 chiede un'app già provata.

1 bis. **Sequenza e parallelo** [proposto]:

| Fase | In contemporanea | Condizione per passare oltre |
|---|---|---|
| 1, da subito | 13.1 indirizzo, poi 8.1-8.4 (Simo); 10 su un ramo, senza unirlo; 13.2 e 13.4 (ricerca, senza codice) | indirizzo spostato prima di installare l'app e di contare le 5 mattine |
| 2, dal 30 dic | 9 (misure); 8.5 difetti (solo app); il 10 continua sul suo ramo | misure del 9 scritte |
| 3 | 10 si unisce; 12.1 solo dopo l'8.5, perché tocca gli stessi file dell'app | un giro vero riuscito con il modello nuovo |
| 4 | 11 e 12.1 o 12.2 | - |
| 5 | 13.3 e 13.5 | i criteri del punto 123 |

- **Mai insieme**: 9 e unione del 10 (le misure del 30 dic non sarebbero confrontabili); 10 e 11 (stessi vettori); 8.5 e 12.1 (stessi file dell'app).
- **Unico contatto fra 10 e 8.5**: `app.impara_soglia` in `parametri.json`, sezione `app`; la tocca solo il 10.

## B. Blocco 8 - Collaudo della 0.3

2. **8.1 Telefoni veri** (Simo): iPhone e Android, dritti e girati; foglio trascinato e chiuso, grafico, tasto Indietro, app installata, margini con la tacca.
3. **8.2 Altri browser** (Simo): Safari e Firefox sul computer, con maniglie e trascinamento delle righe.
4. **8.3 Giro ogni ora** (Simo): sezione E di `docs/nodo-0.3-blocchi.md`.
5. **8.4 Storia d'uso** (Simo): il punto 4 della specifica per 5 mattine di fila.
6. **8.5 Difetti**: una chat corregge ciò che esce da 8.1-8.4.
7. **Fatto quando**: nessun difetto che blocchi l'uso; 24 giri in un giorno, tolti i ritardi di GitHub.

## C. Blocco 9 - Misure del 30 dic

8. **9.1 Più fonti**: storie con 2 e con 3 o più fonti, sui 30 giorni e sulle sole ultime 24 ore. Obiettivo 20%; il 23 dic era 5,92% sui 30 giorni.
9. **9.2 Regolarità delle fonti**: errori di askanews e limiti di Google News (429) su una settimana di giri.
10. **9.3 Crescita**: `albero.json` (356,74 kB, limite 400), vicende nate e ferme al giorno, vicenda più grande (36, limite 40), durata del giro.
11. **9.4 Campioni a mano**: 30 vicende per le miste (criterio 3 su 30, il 23 dic fra 3 e 5), 50 fuori tema scartati, 25 storie con più fonti.
12. **Fatto quando**: tabella con i valori del 23 e del 30 dic in un documento. Se le storie con più fonti restano sotto il 20%, una proposta con i motivi.

## D. Blocco 10 - Nuovo modello di somiglianza

13. **10.1 Etichette**: ricontrollare a campione le 200 coppie e i 200 filoni di `raccoglitore/strumenti/prova-modelli/`, lette una volta sola.
14. **10.2 Modello**: `harrier-oss-v1-270m` accorciato a 384 numeri in `modelli.py`; vettori dei 30 giorni ricalcolati; `ricostruzione.versione` alzata.
15. **10.3 Soglie del raccoglitore**: tutte quelle sul coseno in `parametri.json`; la scala è circa 4 volte più stretta.
16. **10.4 Soglia dell'app**: `app.impara_soglia` (0,75) lavora sugli stessi vettori e va ritarata. Le storie già sui dispositivi hanno i vettori vecchi: decidere se riscaricarle o non confrontarle.
17. **10.5 Fuori tema**: ritarare `fuori_tema_min`; oggi restano fuori titoli inglesi corti e seri.
18. **10.6 Figli della domenica**: riprovare `figli.attivi`, oppure toglierli per sempre.
19. **Fatto quando**, sullo stato vero ricostruito prima e dopo: miste non oltre 3 su 30; nessuna misura della sezione 4 dell'handoff peggiora oltre il suo obiettivo; giro entro i 45 minuti anche con la ricostruzione. Se le miste non scendono, il modello non si cambia.

## E. Blocco 11 - Primo avvio più leggero

20. **11.1 Vettori fuori dai file pubblicati**: il primo avvio scarica 19,74 MB; nel file del 23 dic i vettori sono 2,87 MB su 4,95. "Impara dalle correzioni" deve continuare a funzionare, per esempio scaricandoli solo per i rami corretti [da verificare].
21. **11.2 Peso di `albero.json`**: se il 9.3 mostra che cresce, più vicende nel file delle ferme.
22. **11.3 Oggi al primo avvio**: con i dati del 23 dic propone 131 vicende; valutare una partenza più corta [proposto].
23. **Fatto quando**: primo avvio sotto 10 MB [proposto] e correzioni che insegnano ancora.

## F. Blocco 12 - Racconto nel tempo

24. **12.1 Riavvolgi** [proposto]: cursore del tempo sull'albero.
25. **12.2 Antefatti prima del 27 nov** [aperto]: da dove prendere il passato delle vicende nate prima di nodo.
26. **12.3 Racconti brevi** [aperto]: contenuti brevi associati a una vicenda. I punti 8 e 15 della specifica escludono testi generati.
27. **Prima del codice**: Simo sceglie cosa tenere; poi i criteri.

## G. Blocco 13 - Verso la 1.0

28. **13.1 Indirizzo** [deciso: nodo.nautargo.com, ancora da spostare]: copia di sicurezza dall'app, record CNAME `nodo` verso `imo09.github.io` su Aruba, dominio su GitHub Pages (passi in `docs/guida-pubblicazione.md`, sezione C, con `nodo` al posto di `scia`), importazione della copia all'indirizzo nuovo. Poi una sessione aggiorna `CNAME`, `rete.user_agent` in `parametri.json`, specifica e guida. L'archivio del browser non passa da un indirizzo all'altro.
29. **13.2 Nome**: resta nodo [deciso]; i marchi registrati non sono verificati [da verificare].
30. **13.3 Criteri**: punto 123 della specifica, uno per uno.
31. **13.4 Diritti**: uso di titoli ed estratti prima di aprire al pubblico [da verificare].
32. **13.5 Aggiungi un feed**: nella versione pubblica diventa "Proponi una fonte"; oggi il pulsante porta a un repository `imo09/scia` da controllare, perché il codice sta in `imo09/test`.
33. **Fatto quando**: i sei criteri del punto 123 sono veri.

## H. Testo da incollare in ogni chat

34. **Modello**: "Lavoriamo a nodo, blocco N di docs/nodo-0.4-blocchi.md. Leggi CLAUDE.md e i documenti che indica. Realizza solo il blocco N. Prima di scrivere codice dimmi in breve cosa proponi. Alla fine aggiorna lo stato del blocco nella tabella e la specifica dove serve, apri la pull request, uniscila con i test verdi e dimmi per passi numerati cosa devo fare io."
