# nodo - analisi dello stato vero e direzione della 0.3 (22 dic 2026)

Analisi fatta sul ramo `dati` (giro del 22 dic 2026 alle 17:45 UTC, 30 giorni di stato), sulla cronologia dei giri in Actions e sull'app aperta in Chromium con i dati veri. Serve a spiegare perché la 0.3 cambia rotta; cosa fare, blocco per blocco, è in `docs/nodo-0.3-blocchi.md`.

Legenda: **[misurato]** numero letto dai dati. **[campione]** letto a mano su pochi casi, vale come ordine di grandezza. **[deciso]** scelto da Simo il 22 dic 2026. **[proposto]** da confermare. **[da verificare]**.

## A. Tesi

1. **Il limite non è lo schermo**: vicende, nomi e gerarchia sono ancora troppo sporchi per reggere un albero in prima pagina. La 0.3 progettata rifaceva solo l'interfaccia.
2. **Cosa manca all'idea**: nodo raggruppa per argomento, non racconta una progressione. Non esistono tappe, antefatti né legami fra vicende: presente, passato e cause non si leggono a colpo d'occhio.
3. **Direzione** [deciso]: al centro la vicenda con le sue tappe nel tempo; prima il motore, poi lo schermo; restano aspetti (Bosco, Notte, Gomitolo) e albero con i rami.

## B. Giri

4. **Frequenza** [misurato]: 73 giri dal 27 nov, 5 falliti. Dal 16 dic circa 3,90 al giorno (intervallo mediano 5,70 ore, massimo 16,50); dall'11 al 16 dic uno ogni 15,10 ore.
5. **Ritardo** [misurato]: fra l'uscita di una notizia e il giro che la raccoglie passano in mediana 3,40 ore, 8,00 nel 10% peggiore; RSI via Google News arriva a 29,50 ore.
6. **Costo** [misurato]: il giro lavora 69,10 secondi, circa 3 minuti con installazione e pubblicazione.

## C. Raggruppamenti

7. **Stesso fatto**: su 25 storie con più fonti lette, 25 corrette [campione]; sono però il 5,12% e quelle con 3 o più fonti sono 87 in 30 giorni [misurato].
8. **Fonti** [misurato]: ANSA è il 44,38% delle notizie (810 su 1.825 in 7 giorni) ed è l'unica fonte nazionale italiana: una storia italiana non può quasi mai avere due fonti.
9. **Fuori dalle vicende** [misurato]: 3.051 storie su 5.293 (57,64%) non stanno in nessun sotto-filone (2.138 in vivaio, 913 sciolte).
10. **Filone sbagliato**: su 60 storie recenti circa 16 (26,67%) sono in un filone chiaramente sbagliato [campione]: Garlasco in Criminalità organizzata, Armani e L'Oréal in Politica › Francia, bancomat esplosi in Banche e tassi. Il 45,30% delle storie di un sotto-filone ha una categoria diversa dalla sua, il 60,25% un filone diverso [misurato].
11. **Sotto-filoni grandi** [misurato]: i 9 con almeno 50 storie tengono il 24,40% delle storie raggruppate e sono argomenti, non vicende ("Meloni in Parlamento in vista": Le Pen, bilancio Ue, Ocasio-Cortez, veto su Epstein).
12. **Perché ricrescono** [misurato]: coesione fra 0,41 e 0,51, quindi la soglia di fusione (0,85 della coesione media) scende al minimo di 0,43, che sta fra il 95° percentile (0,38) e il 99° (0,49) della somiglianza fra storie prese a caso. Coesione media: 0,63 senza fusioni, 0,49 con 4 o più. La regola relativa premia chi è già grande e misto.
13. **Piccoli e medi** [campione]: su 30 circa 19 sono vicende vere (Crans-Montana, naufragio di Lampedusa, Starlink in Iran, Mercosur, El Niño), 6 mescolano fatti, 2 sono bollettini ricorrenti (Wall Street, petrolio), 3 contenitori per paese (Cuba, Messico, Cile).
14. **Nomi** [misurato]: 128 su 337 di una parola (37,98%); 30 nomi ripetuti (Italia 9 volte, Ue 9, Stati Uniti 5). Vicende vere con nome sbagliato: "Accordo Ue" per il Mercosur, "Brasile" per la settimana corta.
15. **Gerarchia** [misurato]: genitori sbagliati (Crans-Montana sotto Scienza › Spazio, "Russia" sotto Cronaca › Altri paesi, elezioni spagnole sotto Cronaca › Sicurezza); 51 figli che ripetono il genitore (39 storie in comune fra "Trump attacca Zelensky" e "Zelensky a Trump"; tre "Feijoo, 'governerò").
16. **Ingresso** [misurato]: scartato il 61,91% delle notizie viste in 7 giorni; nell'ultimo giro 163 fuori tema contro 128 tenute, senza esempi nel registro. Passano ancora rassegne e notiziari ("la settimana in immagini", "Europe Tonight", "News kompakt", "RG delle 7.00"), che mescolano temi e incollano gruppi diversi.
17. **Traduzione** [campione]: errori che cambiano il senso ("cayucos" in "alligatori", "despide" in "licenzia"); i nomi usati per raggruppare vengono dal titolo tradotto.
18. **Tempo** [misurato]: dati dal 27 nov; lo stato tiene 30 giorni, i file giornalieri 180. Di una vicenda non resta nulla di permanente: il passato remoto non ha dove stare.

## D. Interfaccia (0.2 con i dati veri)

19. **Oggi**: 74 schede in ordine di orario, quasi tutte "1 fonte", senza peso; percorsi come "Cronaca › In libertà l'edile del PP" sopra il patto fra PP e Vox.
20. **Albero**: pallini grigi senza testo, etichette troncate; una progressione si capisce solo cliccandoli uno a uno.
21. **Navigazione**: quattro livelli più i figli, 451 righe (9 categorie, 105 filoni di cui 66 paesi, 337 sotto-filoni). L'albero completo in apertura dei mock ne mostrava 9 scelte a mano.
22. **Peso**: il primo avvio scarica 30 giorni, circa 17,66 MB (0,59 MB al giorno, vettori compresi).

## E. Come si è misurato

23. **Dati**: `git fetch origin dati`, poi `stato/stato.json` (storie con `_cat`, `_fil`, `s`, `v`; nodi con `_vs`, `fuso_da`; `viste` con l'ora in cui ogni notizia è stata letta) e `dati/giro.json`.
24. **Giri**: `gh api repos/imo09/test/actions/workflows/giro.yml/runs`.
25. **Campioni**: 60 storie degli ultimi 7 giorni, i 9 sotto-filoni più grandi, 30 fra gli altri, 25 storie con più fonti, estratti a caso e letti a mano. Vanno rifatti dopo ogni cambio del motore, prima e dopo.
26. **App**: `node app/build.js`, `app/dist` più `dati/` serviti in locale, Chromium a 1440 e 390 px con l'orologio al 22 dic 2026.
27. **Non provato**: nuovi feed e nuovo modello (dalla sessione i siti delle testate e huggingface.co non erano raggiungibili); cause dei 5 giri falliti non ricontrollate.
