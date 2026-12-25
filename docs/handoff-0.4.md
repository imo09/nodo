# nodo - stato della versione 0.4

Stato al 25 dic 2026. Serve a chi apre la prossima sessione: prima `docs/scia-istruzioni.md` (v0.14), poi questo file, poi `docs/nodo-0.4-blocchi.md`. La 0.3 è chiusa in `docs/handoff-0.3.md`.

Legenda: **[fatto]** **[deciso]** **[proposto]** **[aperto]** **[da verificare]**.

## 1. Cosa è cambiato

1. **Primo avvio** [fatto]: da 19,74 a 6,78 MB. Vettori in `dati/vettori/`, scaricati solo se ci sono correzioni da cui imparare; ogni storia in un solo riassunto giornaliero; Oggi parte dalle ultime 24 ore.
2. **Dati già pubblicati** [fatto]: il primo giro con questo codice riscrive i pezzi vecchi e crea `vettori/`, senza rifare le vicende: `ricostruzione.versione` resta 2 e gli identificativi non cambiano. L'app riscarica i riassunti una volta.
3. **Riavvolgi** [fatto]: cursore del tempo sull'albero, con riproduzione.
4. **Modello di somiglianza** [deciso]: resta l'attuale; harrier non riduce le vicende miste (`docs/prove.md`, blocco 10).
5. **Fuori tema** [fatto]: soglia da 0,25 a 0,15. Scartava 122 notizie su 671, quasi tutte serie. Nel giro di prova: 121 notizie nuove, 18 fuori tema.
6. **Figli della domenica** [fatto]: tolti dal codice.
7. **Indirizzo e feed** [fatto]: nodo.nautargo.com nel codice e nei documenti; "Aggiungi un feed" porta al repository da cui l'app è pubblicata.
7 bis. **Righe del telefono** [fatto]: titolo a tutta larghezza in tutte le schermate, dati e pulsanti su una riga loro (punto 73 bis della specifica). Dal collaudo su Android.
7 ter. **Antefatti e racconto** [fatto]: titoli veri di prima della prima storia, con link; racconto in Mesi e anni ed esportazione (punti 46 ter e 79).

## 2. Prove

8. **Automatiche** [fatto]: 26 dell'app e 52 del raccoglitore (25 dic; erano 25 e 51). Giro intero sui dati veri del 23 dic, con i feed raggiungibili: 42 secondi, vettori creati, nessuna vicenda persa.
9 bis. **Telefono dopo le righe nuove** [fatto]: Chromium a 320, 360 e 780 x 360 px, 14 schermate: nessun titolo più stretto di 150 px, salvo alcune categorie di Cerca a 320 px; nessuno sbordo.
9. **Browser con i dati veri** [fatto]: Chromium a 390, 800, 1024 e 1440 px; Firefox 153 e WebKitGTK 2.52 a 500 e 1440 px. Nessun errore, nessuno sbordo.
10. **Non provato** [da verificare]: telefoni veri e Safari.

10 bis. **Primo giro vero** [fatto, 23 dic 14:13 UTC]: 163,60 secondi, 245 notizie nuove, 30 fuori tema (quasi tutti giusti: cinema, sport, gatti), 13 fonti su 14 (Reuters: limite di Google News, errore 429). Riassunti dei giorni da 19,81 a 6,54 MB; vettori 3,06 MB; vicenda più grande 36; storie in una vicenda 41,22%; categoria diversa 18,14%; `albero.json` 371,05 kB. Pubblicazione riuscita al secondo tentativo automatico.

## 3. Decisioni di Simo del 23 dic

11. **Oggi nella barra del telefono** [deciso]: resta com'è, senza quarta voce.
12. **Marchi e diritti** [deciso]: nessuna verifica.
12 bis. **Archivio nel trasferimento** [deciso]: si copia anche il ramo `dati`.
12 ter. **Racconti brevi** [deciso]: solo titoli veri in fila, niente testi generati.
13. **Trasferimento in `nodo`** [deciso]: alla fine dei lavori, `docs/trasferimento.md`. In `test` la storia resta, i file spariscono.

## 4. Da tenere d'occhio

14. **Effetto del fuori tema a 0,15** [da verificare]: vicenda più grande (limite 40), categoria diversa (limite 20%), `albero.json` (limite 400 kB), durata del giro. Se una misura esce, la prima cosa da provare è 0,20.
15. **Vicende miste** [aperto]: 17 su 90 nelle letture del 23 dic, oltre il criterio di 3 su 30. Il cambio di modello non le riduce: serve lavorare sul motore.
16. **Giri** [aperto]: programmati ogni 4-8 ore invece di 15 minuti; l'avvio esterno ogni ora non è attivo.
16 bis. **Antefatti** [da verificare]: errori 429 in `giro.json` (`antefatti.errore`); il 23 dic 132 vicende in attesa, 2 per giro. Primo giro con gli antefatti (23 dic 14:59 UTC, 54,80 secondi, 14 fonti su 14): 1 vicenda trovata, la seconda ricerca rifiutata con 429 e da riprovare. Se si ripete spesso, `antefatti.per_giro` a 1.

16 ter. **`albero.json`** [fatto, 25 dic]: era 403,17 kB, oltre il limite di 400; `ferme_giorni` da 14 a 7. Da ricontrollare il 30 dic.
16 quater. **Prima pagina** [fatto, 25 dic]: Oggi è diventata la Prima pagina, impaginata per rilevanza sul computer e a sezioni sul telefono, con Tutto o Seguiti (punti 69 e 74 bis della specifica). Giri ogni 30 minuti dal Worker `nodo-avvio`, fermo finché Simo non mette il token fra i suoi segreti. Esito al punto 33 undecies di `docs/nodo-0.4-blocchi.md`.
16 quinquies. **Repository** [fatto]: rinominato `imo09/nodo`; sito su nodo.nautargo.com dal 25 dic (`docs/trasferimento.md`).

16 sexies. **Collaudo emulato e criteri della 1.0** [fatto, 25 dic]: 8 difetti corretti (Fonti, copia, Indietro dopo la chiusura del foglio, presa a telefono girato, trascinamenti, tacca); criteri (d), (e), (f) veri, (c) corretto. Dettagli ai punti 6 bis e 31 di `docs/nodo-0.4-blocchi.md`. Prove: 25 dell'app, verdi; Chromium soltanto.
16 septies. **Indietro con menu o grafico aperti** [fatto, 25 dic]: una voce di cronologia per menu e grafico; provato in Chromium con iPhone 14 emulato.
16 octies. **Vicende miste** [fatto, 25 dic]: una storia entra in una vicenda solo se ne continua almeno una (`assegna.vicina_min` 0,65); nelle letture le miste scendono da 23 a 17 su 60, le storie in una vicenda dal 40,11% al 39,30% (limite portato al 39% [deciso]). `ricostruzione.versione` a 3: il primo giro dopo l'unione rifà tutte le vicende (circa 10 minuti in più), cambiano gli identificativi e si perdono rinomine e spostamenti sulle vicende rifatte. Il criterio di 3 su 30 resta lontano (`docs/prove.md`).

16 novies. **Azioni di Simo del 25 dic** [fatto]: token di GitHub "fine-grained" limitato a `imo09/nodo`, Actions in lettura e scrittura; segreto `GITHUB_TOKEN` nel Worker `nodo-avvio` (Cloudflare, presente dalle 08:40 UTC); record CNAME `nodo` su Aruba; dominio `nodo.nautargo.com` in Settings > Pages. Da ricordare: se il token scade o viene revocato i giri tornano ogni 2-8 ore, e va rifatto e rimesso nel Worker; test.nautargo.com non mostra più nodo.
16 decies. **Verifiche del 25 dic** [fatto]: il Worker avvia i giri (09:05 e 09:35 UTC, evento `workflow_dispatch`, riusciti); il sito su nodo.nautargo.com in http ha la Prima pagina. Giro di ricostruzione alla versione 3 (09:36 UTC): 197,10 secondi, 14 fonti su 14, nessun errore 429; 819 vicende, più grande 32, categoria diversa 18,28%, `albero.json` 268,80 kB. Storie in una vicenda 38,70%, sotto il 39% accettato (in locale 39,30%): da rivedere il 30 dic.
16 undecies. **Ancora [da verificare]**: alle 09:55 UTC https di nodo.nautargo.com non rispondeva e il controllo DNS di GitHub era rosso, benché il nome punti a `imo09.github.io` (test.nautargo.com non si risolve più). Rimedio indicato a Simo: "Check again", poi togliere e rimettere il dominio in Settings > Pages; a certificato pronto, Enforce HTTPS. Poi app reinstallata sui dispositivi con la copia importata.

## 5. Attività pianificate

17. **24 dic, 18:40** [fatto, eseguita: punto 16 ter]: effetto del fuori tema a 0,15, limiti e regolarità dei giri.
18. **29 dic, 10:20** [fatto, creata]: esito del collaudo sui telefoni e delle 5 mattine d'uso.
19. **30 dic, 18:40** [fatto, creata]: misure del blocco 9, scritte in `docs/prove.md`.
