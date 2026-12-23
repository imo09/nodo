# nodo - avvio della versione 0.3

**La 0.3 è chiusa**: stato finale in `docs/handoff-0.3.md`, lavoro rimasto in `docs/nodo-0.4-blocchi.md`. Questo file resta come storia dei blocchi 1-4 e 6.

Stato al 22 dic 2026, sera. **Cambio di rotta** [deciso]: la 0.3 non è più una sola sessione sull'interfaccia. L'analisi dello stato vero (`docs/nodo-0.3-analisi.md`) mostra che il limite è nei raggruppamenti: si lavora a blocchi, prima il motore e poi lo schermo, come in `docs/nodo-0.3-blocchi.md`, che vince su questo file e sulle istruzioni 0.3 dove divergono (sezioni 5 e 8 qui sotto sono superate).

Serve a chi apre la prossima sessione per scrivere la 0.3. Prima di tutto: `docs/scia-istruzioni.md` (v0.7, riferimento generale), `docs/nodo-0.3-istruzioni.md` (cosa fare nella 0.3) e questo file. Gli handoff precedenti (`handoff-0.2.md`, sezioni 7 e 8) raccontano come ci si è arrivati.

Legenda: **[fatto]** **[deciso]** **[proposto]** **[aperto]** **[da verificare]**.

## 1. Dove siamo

1. **In produzione** [fatto]: la 0.2 con i raggruppamenti rivisti (pull request #6 dell'11 dic): ingresso e fusioni sulla somiglianza media con le storie, nomi rari in numero, malus senza nomi, ricostruzione del pregresso, filtri estesi, pulsante i accanto all'ora dell'ultimo giro.
2. **Progetto della 0.3** [fatto]: richieste, scelte e mock (pull request #7 e #8). Nessuna riga di codice della 0.3 è ancora scritta.
3. **Giri** [fatto]: dall'11 al 22 dic 36 giri, circa 3 al giorno (GitHub non rispetta i 15 minuti chiesti). 4 sono falliti solo nel passo deploy-pages ("No artifacts named github-pages"): i dati del giro sono salvati e il giro dopo pubblica.
4. **Misure del 22 dic** (`dati/giro.json`, ramo `dati`): 337 sotto-filoni, il più grande 124 storie, 92 da 2 storie, 3 poco coesi, coesione media 0,60, storie con più fonti 5,12%.

## 2. Da verificare prima o insieme alla 0.3

5. **Sotto-filoni che ricrescono** [da verificare]: il più grande era 83 storie l'11 dic, ora 124 ("Meloni in Parlamento in vista", 16 fusioni); "Russia" 87 storie con 26 fusioni. La fusione relativa (0,85 della coesione, mai sotto 0,43) sembra concatenarsi nel tempo. Rimedio da provare sullo stato vero: limite di grandezza per le fusioni o coesione del gruppo risultante, con un campione letto a mano (come nella sezione 7 di `handoff-0.2.md`).
6. **Storie con più fonti** [da verificare]: 5,12%, obiettivo 20%. Abbassare le soglie unisce fatti diversi (1 coppia su 5 fra 0,80 e 0,85); il limite sembra nelle fonti.
7. **Nomi deboli** [aperto]: nomi come "Italia", "Natale", "Governo" o l'inizio del titolo; alcuni sotto-filoni hanno lo stesso nome.

## 3. Cosa contiene la 0.3

8. **Elenco completo**: `docs/nodo-0.3-istruzioni.md`, sezioni B-H. In breve: albero con i rami come prima schermata; niente colonna di sinistra; riquadri albero, dettaglio e storia ridimensionabili e disponibili a piacere (trascinati fino in fondo si chiudono); clic fissato con dettaglio sotto e storia a destra; frecce fra i nodi; stelle sulle righe; filtro che riduce l'albero; Novità con pulsante per tornarci; selezione e menu sulle righe; telefono a elenco con foglio dal basso e grafico ruotando; barra Albero, Preferiti, Cerca.
9. **Aspetti** [deciso]: Bosco, Notte, Gomitolo, scelti in Impostazioni, ognuno con il suo segno; al primo avvio Notte se il dispositivo è scuro, altrimenti Bosco. Valori in `docs/mock-0.3/temi.json`.
10. **Tasti** [deciso]: testo sempre dentro, su una riga; icona e parola dove c'è spazio, solo icona dove non c'è; i comandi meno usati spariscono invece di andare a capo.
11. **Nomi** [deciso]: resta nodo; node e knot messi da parte.

## 4. Mock

12. **Canvas**: "nodo - mock 0.3 albero in apertura", privato di Simo. Tre tessere dello stile, sei schermate del computer a 1440 x 900 in combinazioni diverse, tre telefoni e il telefono girato. Interattivi: maniglie, disposizioni, filtri, stelle, frecce, Novità, impostazioni, foglio del telefono.
13. **Sorgenti** [fatto]: `docs/mock-0.3/`. `comune.py` (dati, aspetti, segno, icone), `schermo.py`, `telefono.py`, `tessera.py`, `esempi.py`; `dati.json` sono storie vere dell'11 dic; `project/` è ciò che sta nel canvas. Ogni script rigenera il suo file in `project/`.
14. **Riuso nella 0.3** [proposto]: la logica dell'albero di `schermo.py` (righe, linee e gomiti in HTML, punti per numero di fonti, frecce, filtro) è il modello per `app/src/40-albero.js`; i valori di `temi.json` diventano variabili CSS in `app/src/style.css`, uno per aspetto, come oggi chiaro e scuro.

## 5. Ordine di lavoro proposto per la 0.3

15. **Una sessione, in quest'ordine** [proposto]:
    - (a) aspetti: variabili CSS dei tre aspetti, segno con i colori dell'aspetto, scelta in Impostazioni, primo avvio dal tema del sistema;
    - (b) guscio del computer: testata, griglia dei tre riquadri, maniglie con chiusura, tre disposizioni salvate; via il navigatore di sinistra;
    - (c) albero di tutti i nodi con i rami, filtro che riduce, stelle e menu sulle righe, selezione multipla, Novità;
    - (d) clic fissato: indirizzo con nodo e storia, dettaglio sotto con le frecce, storia a destra;
    - (e) telefono: elenco a pulsanti, foglio trascinabile, barra in basso, grafico in orizzontale;
    - (f) tasti e testi secondo il punto 10; prove in jsdom e Chromium a 390 e 1440 px nei tre aspetti;
    - (g) specifica `docs/scia-istruzioni.md` alla v0.8 e handoff della 0.3.
16. **Riserva**: se la sessione si allunga, si consegna dopo (d) e il telefono va in una seconda sessione.

## 6. Note tecniche

17. **Ricostruzione**: alzare `ricostruzione.versione` in `raccoglitore/parametri.json` rifà il pregresso al giro dopo (circa 9 minuti su Actions; limite del giro 45 minuti).
18. **Canvas dei mock**: i valori calcolati non arrivano negli attributi dei disegni vettoriali (`d`, `viewBox`, `stroke`): per questo rami e colori del segno passano da elementi HTML e variabili CSS. Lo stile di un componente importato va tutto in linea.
19. **Chiavi interne**: archivio, chiavi del browser e indirizzo restano `scia`.

## 7. Punti aperti

20. **Giri più frequenti** [aperto]: un servizio esterno gratuito (cron-job.org) può chiedere un giro ogni ora con un token di Simo (Actions in lettura e scrittura solo su questo repository); il repository è pubblico, i minuti non si pagano. Non ancora fatto.
21. **Indirizzo** [aperto]: scia.nautargo.com o nodo.nautargo.com (cambiare origine svuota l'archivio del browser: serve prima la copia).
22. **Errori di deploy-pages** [aperto]: errore temporaneo di GitHub; se diventano frequenti, un nuovo tentativo del solo passo di pubblicazione.

## 8. Cosa fa Simo

23. **Nuova chat**: apre una nuova sessione su questo repository e incolla il testo che ha ricevuto alla fine della chat del 22 dic (inizia con "Lavoriamo alla versione 0.3 di nodo").
24. **Facoltativo**: il giro ogni ora (punto 20), quando vuole.

## 9. Sessione del 22 dic 2026, sera: analisi e blocchi

25. **Analisi** [fatto]: `docs/nodo-0.3-analisi.md`, con giri, raggruppamenti e interfaccia misurati sui dati veri. Il punto 5 è confermato: i 9 sotto-filoni più grandi hanno coesione fra 0,41 e 0,51 e la soglia di fusione resta al minimo di 0,43.
26. **Decisioni** [deciso]: prima il motore; sul computer albero ridotto alle vicende vive, sul telefono Oggi, ordinato per peso; "vicenda" al posto di "sotto-filone" nell'interfaccia; antefatti e collegamenti calcolati, senza testi generati; fonti nuove dopo verifica; giro ogni ora con avvio esterno.
27. **Blocchi** [fatto]: sette blocchi (1, 2, 3 e 6 in parallelo, poi 4, poi 5) con dipendenze, criteri "fatto quando", contratto dei dati e testo da incollare in ogni chat, in `docs/nodo-0.3-blocchi.md`.
28. **Parole** [deciso]: "vicenda" per il filo, "storia" per il singolo episodio.
29. **Cosa fa Simo**: sezione E di `docs/nodo-0.3-blocchi.md`.

## 10. Blocco 3 - aspetti e guscio (23 dic 2026)

30. **Aspetti** [fatto]: Bosco, Notte e Gomitolo come variabili in `app/src/style.css`, segno e caratteri compresi (0,44 MB di woff2). Scelta in Impostazioni; "Come il dispositivo" resta come quarta voce ed è la predefinita [deciso]. Chiaro passa a Bosco, Scuro a Notte.
31. **Colori corretti** [deciso]: in `temi.json` scuriti di poco i colori sotto 4,50:1 (Bosco: Economia e Mondo; Gomitolo: cinque categorie e il bottone) e aggiunti quelli delle quattro categorie mancanti.
32. **Guscio** [fatto]: testata e tre riquadri con maniglie, chiusura a striscia, tre disposizioni con misure proprie salvate (`app.riquadri` di `parametri.json`); via la colonna di sinistra; Impostazioni, Fonti, Guida e Dati in un pannello sopra i riquadri.
33. **Albero provvisorio** [deciso]: una categoria alla volta, con i pulsanti per cambiarla. Stella, menu, selezione, Sposta in, Unisci, Segna come letti e trascinamento sono sulle righe. Il blocco 4 lo sostituisce con l'albero di tutte le categorie.
34. **Seguiti nella testata** [proposto]: resta come pulsante, per non perdere i filtri Tutti e Nuove finché non arrivano quelli dell'albero (blocco 4).
35. **Vicenda** [fatto]: in interfaccia e Guida; nei dati resta `sotto`.
36. **Limite noto**: una vicenda non si trascina in un'altra categoria, perché l'albero ne mostra una sola; c'è Sposta in. Si risolve con il blocco 4.
37. **Prove** [fatto]: 17 dell'app (nuove: aspetti e contrasti, riquadri) e 33 del raccoglitore; Chromium sui dati veri del 22 dic a 390 e 1440 px nei tre aspetti, più 800 e 1024 px, senza contrasti sotto 4,50:1 né tasti a capo.
38. **Su dispositivi veri** [da verificare]: iPhone e Android, Safari e Firefox non sono stati provati.
39. **Per il blocco 4**: il riquadro dell'albero è `albero(cat)` in `40-albero.js`; `S.vista` è la schermata sotto il pannello, `S.catAlbero` la categoria mostrata.

## 11. Blocco 1 - ingresso e fonti (23 dic 2026)

40. **Fatto** [fatto]: esito e misure nella riga Stato del blocco 1 di `docs/nodo-0.3-blocchi.md`; fonti, scarti, registro e pubblicazione nei punti 35, 36, 50, 51 e 95 della specifica.
41. **Per il blocco 2**: `fuori_tema_min` a 0,25 fa entrare più storie con punteggio di filone basso (`cf`); le rassegne già salvate spariscono quando il blocco 2 alza `ricostruzione.versione`.
42. **Fuori tema** [deciso, 0,25]: titoli inglesi corti senza estratto (AP, Reuters) restano sotto soglia anche se seri. Con soglia 0 entrerebbe quasi tutto (3 persi su 101), ma sotto 0,25 la categoria è quasi a caso. Si ritara quando cambia il modello di somiglianza, insieme alle altre soglie (`docs/prove.md`, blocco 6).
43. **Prove** [fatto]: 34 del raccoglitore e 17 dell'app; un giro vero in locale con i modelli veri sullo stato del 22 dic, senza ANSA, BBC, France 24, DW ed Euronews (siti non raggiungibili dalla sessione).

## 12. Blocco 2 - motore delle vicende, tappe e legami (23 dic 2026)

Misure sullo stato vero del 22 dic, ricostruito in locale (30 giorni, circa 5.200 storie):

| Misura | Prima | Dopo | Criterio |
|---|---|---|---|
| Vicende | 338 | 600 | - |
| Vicenda più grande, storie | 124 | 26 | sotto 40 |
| Vicende da due storie | 94 | 316 | - |
| Nomi ripetuti | 32 | 0 | sotto 5 |
| Nomi di una parola | 38,80% | 0,50% | sotto 15% |
| Categoria diversa | 45,50% | 18,08% | sotto 20% |
| Storie in una vicenda | 42,50% | 40,41% | almeno 40% |
| Coesione media | 0,60 | 0,64 | - |
| `albero.json` | - | 380 kB | sotto 400 kB |

44. **Letture a campione** [fatto]: 9 grandi, nessuno misto ma tre larghi (Nato e Russia, G20, politica spagnola dopo il voto); 10 vicende, le tappe raccontano la progressione, con una tappa fuori posto in due; 20 legami, circa 16 sensati; 30 a caso, fra 3 e 5 miste secondo il campione.
45. **Criterio non raggiunto** [deciso]: le miste sono quasi tutte coppie unite da un nome o da un tema generico. Alzare le soglie le toglie, ma porta le storie in una vicenda sotto il 40%. Le soglie restano così; si riprova con il cambio del modello di somiglianza (punto 55).
46. **Scelte** [proposto]: una storia dubbia resta nel vivaio (ora 21 giorni) invece di allargare un gruppo; un nome comune (capi di governo, istituzioni, città) non unisce; i figli della domenica sono sospesi (`figli.attivi`); l'unione delle notizie in storie tiene il vecchio bonus dei nomi (`storie.bonus_nomi`), ma i malus più alti valgono anche lì.
47. **Test cambiati** [proposto]: nella copia del 27 nov un gruppo atteso deve avere almeno metà delle storie nella stessa vicenda (prima tutte, in al più due), e solo dopo la ricostruzione. Le coppie vietate restano tutte vietate, anche sui dati veri. Le prove con i figli e "Processo" seguono i figli sospesi.
48. **Prove** [fatto]: 47 del raccoglitore (nuovo `test_03.py`) e 17 dell'app con i dati di prova rigenerati.
49. **Primo giro vero** [fatto]: riuscito il 23 dic alle 02:54 UTC con i modelli veri, ricostruzione compresa in 198,70 secondi. Vicende 627, la più grande 37 storie, nessun nome ripetuto, categoria diversa 18,38%, storie in una vicenda 40,76%, coesione media 0,63: criteri confermati, tranne il peso di `albero.json` (punto 50).
50. **Peso di `albero.json`** [fatto nel blocco 4, punto 65]: 413 kB al primo giro vero, sopra i 400 kB del criterio, e cresce: nascono circa 20 vicende al giorno e quelle senza storie recenti restano. Da decidere nel blocco 4 o 5 se spostare le vecchie in un file a parte.
51. **Storie già mescolate** [aperto]: una storia dello stato unisce quattro notizie diverse (allerta meteo e sondaggio Youtrend) e trascina con sé la sua vicenda. È un difetto della 0.2 e scade con i 30 giorni.
52. **Per il blocco 4**: i campi nuovi mancano se vuoti (sezione B di `docs/nodo-0.3-blocchi.md`); senza `tappe` si usano le storie della vicenda; Borsa, Petrolio e gli altri bollettini hanno `serie` e conviene tenerli fuori da Oggi [proposto].

## 13. Blocco 6 - prove su modelli e traduzione (23 dic 2026)

53. **Fatto** [fatto]: confronto di quattro modelli di somiglianza e tre di traduzione sui dati veri, tempi misurati su Actions; esito, tabelle e limiti in `docs/prove.md`. Nessuna modifica al motore.
54. **Traduzione** [fatto]: vedi la sezione 14.
55. **Somiglianza** [proposto]: un blocco a parte per `harrier-oss-v1-270m` accorciato a 384 numeri: vettori dei 30 giorni ricalcolati, soglie sul coseno ritarate (scala circa 4 volte più stretta), poi le misure della sezione 12 prima e dopo. Risponde ai punti 42 e 45 solo se quelle misure migliorano [da verificare].
56. **Etichette** [da verificare]: una sola lettura; 200 coppie, 200 filoni e 400 titoli in `raccoglitore/strumenti/prova-modelli/`, da ricontrollare a campione prima di sostituire la somiglianza.
57. **Prove** [fatto]: 47 del raccoglitore e 17 dell'app dopo aver incorporato i blocchi 1, 2 e 3; le misure sulla somiglianza sono rifatte con il motore del blocco 2.

## 14. Traduzione con un solo modello (23 dic 2026)

58. **Fatto** [fatto]: `modelli.py` usa `opus-mt-tc-bible-big-deu_eng_fra_por_spa-itc` per inglese, francese, spagnolo e tedesco. Stesse traduzioni di quelle votate nel blocco 6 su 64 titoli; 64 estratti letti. I quattro modelli di prima restano solo in `raccoglitore/strumenti/prova_modelli.py`, per rifare il confronto.
59. **Notizie già pubblicate** [deciso]: non si ritraducono; escono dai 30 giorni da sole.
60. **Misura corretta** [fatto]: il valore con i nomi in comune del modello di somiglianza attuale, in `docs/prove.md`, è 0,88 e non 0,89; la prima misura era senza le frequenze dei nomi. Ora lo script si ferma se non trova notizie.
61. **Primo giro vero** [fatto]: riuscito il 23 dic alle 07:28 UTC, `modelli.errori` vuoto, nessun `>>ita<<` nelle traduzioni. `durata_s` 75,20 con 59 notizie nuove; era 44,40 con 50 nel giro del 22 dic alle 22:33, l'ultimo senza ricostruzione. Dei 30,80 secondi in più, circa 14 vengono prima della traduzione (tre fonti in più, modello di somiglianza riscaricato) e circa 17 da traduzione e motore del blocco 2 insieme, scaricamento del modello nuovo compreso.
62. **Durata a regime** [da verificare]: con i modelli in cache, al prossimo giro programmato.

## 15. Blocco 4 - Oggi, vicenda, albero (23 dic 2026)

63. **Fatto** [fatto]: punto 25 di `docs/nodo-0.3-blocchi.md`; specifica ai punti 53, 58, 67, 69, 74, 77-79 e 84.
64. **Albero** [deciso]: con i dati veri le vicende seguite vive in 30 giorni sono 529, quindi in apertura si vedono le più coperte fino a 60 righe; "5 di 44" accanto al filone le mostra tutte. Il disegno è in HTML e non in SVG: si adatta alla larghezza senza ricalcoli e si ridisegna in circa 0,10 secondi.
65. **Peso** [fatto]: sui dati veri del 23 dic `albero.json` passa da 413,10 a 353,00 kB; `albero-vecchie.json` pesa 60,07 kB (149 vicende) e si riscarica solo quando cambia. `albero.json` torna a crescere se nascono più vicende di quante si fermano [da verificare].
66. **Tolti**: le scale Adatta, Giorni, Mesi, Anni [deciso]; il trascinamento nel tempo e il pulsante Oggi dell'albero, senza più uso con finestre che finiscono sempre a oggi [proposto]. Le scelte salvate diventano la finestra più vicina.
67. **Scelte** [proposto]: un ramo senza spazio per i titoli mostra solo il nome a sinistra; i bollettini hanno punti piccoli e niente titoli; una vicenda aperta fuori dalle 60 righe entra nell'albero finché resta aperta; sul computer aprire una vicenda mostra a destra la sua ultima storia e la segna come letta.
68. **Dall'ultima visita** [proposto]: conta le tappe arrivate dopo la visita precedente, o le storie se di tappe nuove non ce ne sono; alla prima visita non compare.
69. **Per il blocco 5**: il telefono ha già Oggi a sezioni, la vicenda a tre tempi e l'albero di categoria con il disegno nuovo; barra e Seguiti sono quelli di prima.
70. **Guida, capitolo 2** [aperto]: dice che la domenica le vicende grandi si dividono, ma i figli sono sospesi (punto 46).
71. **Prove** [fatto]: 47 del raccoglitore e 20 dell'app; Chromium con i dati veri a 390, 800, 1024 e 1440 px nei tre aspetti, contrasti almeno 4,50:1. Su dispositivi veri [da verificare].
