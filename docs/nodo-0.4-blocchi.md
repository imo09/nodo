# nodo - lavoro rimasto dopo la 0.3 (23 dic 2026)

Riprende tutto ciò che la 0.3 lascia aperto, in blocchi e task. Ogni blocco è una chat a sé. Le misure di partenza sono nella sezione 4 di `docs/handoff-0.3.md`.

Legenda: **[fatto]** **[deciso]** **[proposto]** **[aperto]** **[da verificare]**. L'ordine e la divisione in blocchi sono [proposto].

## A. Quadro

| Blocco | Cosa | Chi | Stato |
|---|---|---|---|
| 8 | Collaudo | Simo sui telefoni veri; il resto con attività pianificate | in corso |
| 9 | Misure del 30 dic | attività pianificata, senza codice | dal 30 dic |
| 10 | Nuovo modello di somiglianza | - | [fatto] il 23 dic: provato, non si cambia |
| 11 | Primo avvio più leggero | - | [fatto] il 23 dic |
| 12 | Racconto nel tempo | - | [fatto] il 23 dic |
| 13 | Verso la 1.0 | criteri del punto 123 | in corso |
| 15 | Vicende miste | una chat, dopo le misure del 30 dic | [proposto] |
| 14 | Trasferimento nel repository `nodo` | Simo e una chat, `docs/trasferimento.md` | per ultimo |

1. **Ordine** [proposto]: 8 e 9 vanno avanti da soli; poi il 15; poi 13.3; il 14 chiude.

## B. Blocco 8 - Collaudo della 0.3

2. **8.1 Telefoni veri** (Simo): iPhone e Android, dritti e girati; foglio trascinato e chiuso, grafico, tasto Indietro, app installata, margini con la tacca.
3. **8.2 Altri browser** [fatto in parte, 23 dic]: Firefox 153 e WebKitGTK 2.52 (il motore di Safari, non Safari) a 1440 e 500 px con i dati veri: apertura, maniglie, Riavvolgi, vicenda, nessun errore. Restano [da verificare] Safari su iPhone e il trascinamento delle righe.
4. **8.3 Giro ogni ora** (Simo): sezione E di `docs/nodo-0.3-blocchi.md`; dopo il trasferimento con `nodo` al posto di `test`. Il 21-23 dic i giri programmati sono arrivati ogni 4-8 ore.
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
32. **13.5 Aggiungi un feed** [fatto, 23 dic]: il pulsante porta a `fonti.json` del repository da cui l'app è pubblicata, quindi segue da solo il trasferimento.
33. **Fatto quando**: i sei criteri del punto 123 sono veri.

## G bis. Blocco 14 - Trasferimento

33 bis. **Tutto in** `docs/trasferimento.md`: cosa si copia, chi fa cosa, pulizia di `test`. Si fa alla fine dei lavori [deciso].

## G ter. Blocco 15 - Vicende miste

33 ter. **Perché** [proposto]: 17 vicende miste su 90, il criterio è 3 su 30. Il modello non le riduce (blocco 10): si lavora sulle regole del motore, dopo le misure del 30 dic. Prima il criterio e le letture alla cieca, poi il codice.

## H. Testo da incollare in ogni chat

34. **Modello**: "Lavoriamo a nodo, blocco N di docs/nodo-0.4-blocchi.md. Leggi CLAUDE.md e i documenti che indica. Realizza solo il blocco N. Prima di scrivere codice dimmi in breve cosa proponi. Alla fine aggiorna lo stato del blocco nella tabella e la specifica dove serve, apri la pull request, uniscila con i test verdi e dimmi per passi numerati cosa devo fare io."
