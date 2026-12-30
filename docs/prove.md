# scia - esito delle prove tecniche

Tre righe per prova: cosa funziona, cosa no, decisione. Si compila dopo i primi giri veri (istruzioni, sezione O).

## P1, Feed (3 giorni di giri veri)
- **Funziona**: 
- **Non funziona**: 
- **Decisione**: 

Dove guardare: `giro.json` (fonti riuscite e fallite), schermata Fonti dell'app, `fonti-stato.json`. Da verificare in particolare: ANSA cronaca ed economia, RSI, EFE, RTVE e la strada Google News (titolo senza testata, estratto assente, link via Google).

## P2, Motore (stessi 3 giorni)
- **Funziona**: 
- **Non funziona**: 
- **Decisione**: 

Foglio: Actions > prove > Run workflow, poi l'artefatto `fogli-di-controllo` > `foglio-P2-motore.csv`. Obiettivi: storie corrette almeno 90%, assegnazioni sicure corrette almeno 90%, incerte non oltre 15%.

Parametri tarati (`raccoglitore/parametri.json`):

| Parametro | Prima | Dopo |
|---|---|---|
| storie.soglia | 0,75 | |
| assegna.sotto_sicura | 0,70 | |
| assegna.sotto_incerta | 0,62 | |
| assegna.piu_filoni_min | 0,66 | |
| vivaio.coppia | 0,62 | |
| figli.soglia | 0,55 | tolta (0.4) |
| fusioni.soglia | 0,82 | |
| scarti.fuori_tema_min | 0,30 | 0,15 (0.4) |

## P3, Pubblicazione
- **Funziona**: 
- **Non funziona**: 
- **Decisione**: 

Da misurare: durata del giro (`giro.json`, `durata_s`; obiettivo sotto 4 minuti), ritardi del calendario (orari dei giri in Actions), peso dei file al giorno (`dati/giorni/`), comportamento di Pages con pubblicazioni ogni 15 minuti, minuti di Actions consumati.

## P4, Traduzione (23 dic 2026, 100 titoli per lingua)
- **Funziona**: francese (media 2,47 su 3) e spagnolo (2,34) con i quattro modelli usati fino al 23 dic.
- **Non funziona**: l'inglese (1,99) e il tedesco (2,20): il senso è sbagliato in 33 titoli inglesi e 25 tedeschi su 100, 84 su 400 in tutto (21,00%).
- **Decisione** [fatto]: un solo modello OPUS più grande, che dimezza gli errori; misure nella sezione qui sotto. Vale per le notizie nuove, quelle già pubblicate tengono la vecchia traduzione.

## Blocco 6 della 0.3, modelli alternativi (23 dic 2026)

Dati veri dal 24 nov al 22 dic 2026: 7.650 notizie, 5.332 storie. Nessuna modifica al motore. "Attuale" è il modello in uso durante le prove; per la traduzione, nello script e nei voti, `attuale` è il modello nuovo e `quattro-opus` sono quelli di prima. Script: `raccoglitore/strumenti/prova_modelli.py`; etichette e voti, tutti ricontrollabili: `raccoglitore/strumenti/prova-modelli/`.

### Esito

| | Conviene | Perché | Costo a giro |
|---|---|---|---|
| Traduzione | sì, `opus-mt-tc-bible-big-deu_eng_fra_por_spa-itc` [fatto] il 23 dic | titoli con il senso sbagliato dal 21,00% al 10,00% | circa 12 s in più |
| Somiglianza | probabile, `harrier-oss-v1-270m` accorciato a 384 numeri [proposto] | filone giusto dal 66,48% al 75,42%; vicende un po' meglio; stesso fatto uguale | circa 16 s in più, stesso peso dei file |

Le due sostituzioni sono indipendenti e vanno in blocchi a parte. La traduzione è la più semplice: cambia solo `modelli.py`, con effetto sulle notizie nuove. La somiglianza chiede di ritarare tutte le soglie sul coseno e di ricalcolare i vettori già salvati.

### Somiglianza: qualità

"Area" è la probabilità che una coppia giusta abbia un coseno più alto di una sbagliata: 0,50 è il caso, 1,00 la perfezione.

| Modello | Numeri per vettore | Area, stesso fatto | Area, stessa vicenda | Area, vicenda in lingue diverse | Categoria giusta | Filone giusto |
|---|---|---|---|---|---|---|
| attuale (MiniLM-L12) | 384 | 0,94 | 0,87 | 0,91 | 78,21% | 66,48% |
| multilingual-e5-small | 384 | 0,87 | 0,85 | 0,92 | 78,21% | 68,72% |
| gte-multilingual-base | 768 | 0,90 | 0,92 | 0,95 | 81,56% | 73,18% |
| harrier-oss-v1-270m | 640 | 0,94 | 0,92 | 0,95 | 82,68% | 73,74% |
| harrier accorciato | 384 | 0,93 | 0,91 | 0,95 | 83,24% | 75,42% |

- **Filoni**: rispetto all'attuale harrier accorciato ne indovina 23 in più e ne sbaglia 7 (p 0,01); harrier intero 20 e 7 (p 0,02), gte 19 e 7 (p 0,03), e5-small 17 e 13 (p 0,58, nessuna differenza).
- **Vicende**: il guadagno di harrier intero è fra 0,01 e 0,09 (intervallo al 95%), quello di harrier accorciato fra -0,01 e 0,08: probabile, non sicuro. Con i nomi in comune, come nel motore del blocco 2, il vantaggio si riduce: 0,88 l'attuale, 0,91 harrier intero, 0,90 accorciato.
- **Stesso fatto**: nessun modello fa meglio dell'attuale; e5-small fa peggio.
- **Scala diversa**: i coseni di harrier stanno in un intervallo circa 4 volte più stretto (soglia migliore per le vicende 0,81 invece di 0,63). Le soglie di `parametri.json` non si possono riusare.

### Somiglianza: tempo e peso

Tempo su Actions per un giro medio di dicembre (200 notizie da codificare), in secondi; il caricamento comprende lo scaricamento del modello. Per confronto, il giro del 22 dic dura 44,40 s.

| Modello | Caricamento | Prototipi | Notizie | Modello su disco | Vettore | File dei giorni |
|---|---|---|---|---|---|---|
| attuale | 10,09 | 0,55 | 2,90 | 458 MB | 384 byte | 15,37 MB |
| multilingual-e5-small | 7,98 | 0,73 | 3,08 | 471 MB | 384 byte | uguale |
| gte-multilingual-base | 10,01 | 2,67 | 14,19 | 599 MB | 768 byte | +6,92 MB (45,02%) |
| harrier-oss-v1-270m | 7,84 | 5,25 | 16,38 | 545 MB | 640 byte | +4,65 MB (30,25%) |
| harrier accorciato | come sopra | come sopra | come sopra | 545 MB | 384 byte | uguale |

### Traduzione

Voto da 1 (senso sbagliato) a 3 (buono), dato senza sapere quale modello avesse tradotto. Tempi su Actions per 56 notizie straniere, titolo ed estratto.

| Modello | EN | FR | ES | DE | Media | Senso sbagliato | Caricamento | Lavoro | Su disco |
|---|---|---|---|---|---|---|---|---|---|
| attuale (quattro OPUS) | 1,99 | 2,47 | 2,34 | 2,20 | 2,25 | 84 (21,00%) | 18,71 s | 21,33 s | 2.094 MB |
| OPUS grande (uno solo) | 2,57 | 2,68 | 2,64 | 2,51 | 2,60 | 40 (10,00%) | 11,13 s | 40,63 s | 854 MB |
| Hy-MT3-1.8B | 2,64 | 2,48 | 2,50 | 2,30 | 2,48 | 44 (11,00%) | 22,51 s | 147,62 s | 3.400 MB |

- **OPUS grande**: meglio dell'attuale in 137 titoli, peggio in 34.
- **Estratti**: 64 letti (16 per lingua), non votati. OPUS grande non ripete e non inventa; perde una frase in 2, i quattro modelli di prima in 7. Sbaglia ancora qualche nome ("La France insoumise" diventa "Francia insubordinata").
- **Hy-MT3**: meglio in 145 e peggio in 81; solo in inglese è alla pari con OPUS grande, ma impiega oltre il triplo del tempo. Scartato.

### Limiti

- **Una sola lettura**: etichette e voti vengono da una lettura unica, non ricontrollata da una seconda persona.
- **Pochi casi positivi**: su 200 coppie 22 sono lo stesso fatto e 38 la stessa vicenda; 129 sono altro e 11 sono bollettini ricorrenti, esclusi dalle misure. Sui filoni le storie valutate sono 179: 21 sono fuori tema.
- **Coppie scelte dai modelli**: 168 su 200 sono i vicini proposti dai quattro modelli in parti uguali, il resto nomi rari in comune e coppie a caso; le aree servono al confronto, non dicono quanto sbaglia il motore.
- **Harrier accorciato**: aggiunto dopo aver visto i primi risultati, per non far crescere i file. Il suo vantaggio sull'intero (75,42% contro 73,74%) può essere un caso.
- **Non provato** [da verificare]: l'effetto sulle vicende intere, cioè grandezza, gruppi misti e tappe. Si vede solo ricostruendo lo stato con le soglie ritarate.

## Blocco 10 della 0.4, modello nuovo sulle vicende intere (23 dic 2026)

Stato vero del 23 dic (8.267 notizie, 30 giorni) ricostruito da capo, con il modello attuale e con `harrier-oss-v1-270m` accorciato a 384 numeri.

### Esito

- **Il modello non si cambia** [deciso dal criterio del blocco]: le vicende miste non scendono, 9 su 60 con harrier contro 8 su 60 con l'attuale.
- **Come si è deciso**: 19 combinazioni di soglie provate sulle misure automatiche; due lette a mano, 30 vicende a caso per volta, mescolate con quelle del modello attuale e giudicate senza sapere da quale venissero. La prima variante aveva 4 miste su 30 (non passa). La seconda 3 su 30, giusto al limite: per non fidarsi di un campione solo si è fissato prima il tetto di 6 su 60 e se ne sono lette altre 30, con 6 miste.
- **Dove è migliore**: filone giusto dal 64,00% al 65,20%, categoria dal 79,80% all'82,00%, coppie della stessa vicenda ritrovate 35 invece di 32 su 53 (ma 5 unioni sbagliate invece di 4). Differenze piccole, che non ripagano la ricodifica di tutto l'archivio.

| Misura | Attuale | Harrier, variante migliore | Obiettivo |
|---|---|---|---|
| Vicende | 653 | 598 | - |
| Vicenda più grande, storie | 28 | 31 | sotto 40 |
| Storie in una vicenda | 40,81% | 41,53% | almeno 40% |
| Categoria diversa dalla vicenda | 18,14% | 19,23% | sotto 20% |
| Storie con più fonti | 5,93% | 6,21% | 20% |
| Vicende miste, lettura cieca | 8 su 60 | 9 su 60 | 3 su 30 |

- **Per riprovarci**: i coseni di harrier, 4 volte più stretti, tornano su una scala simile a quella attuale togliendo la media dei prototipi e rinormalizzando; così quasi tutte le soglie restano valide.

### Fuori tema

671 notizie lette dal vivo dai feed raggiungibili (AGI, Adnkronos, RSI, RTVE e le fonti via Google News). La soglia 0,25 ne scartava 122 (18,18%), quasi tutte serie e in inglese o spagnolo: attacchi, voti di parlamenti, mercati, controlli sui chip. I prototipi esclusi ne fermano altre 52. Fra 0,15 e 0,25 circa 9 su 10 sono serie e per lo più nella categoria giusta; sotto 0,15 la categoria diventa casuale. Soglia nuova: **0,15**.

### Figli della domenica

Riaccesi sul modello attuale: vicenda più grande da 28 a 45, storie in una vicenda uguali (40,81%), categoria diversa dal 18,14% al 19,34%. Tolti dal codice.

### Limiti

- **Una sola lettura**: miste e fuori tema giudicati da una sola lettura; "mista" è un giudizio, non una misura.
- **Il modello attuale non rispetta il 3 su 30**: 17 su 90 contando anche la prima lettura. Il rimedio va cercato nel motore, non nel modello [proposto].
- **Feed non raggiunti dalla prova**: ANSA, askanews, BBC, France 24, DW, Euronews.

## Blocco 12.2 della 0.4 - Antefatti (23 dic 2026)

- **Criterio**: non più di 3 antefatti sbagliati su 30, fissato prima di leggere. Ricerche vere su Google News, titoli letti uno per uno.
- **Prima prova** (29 vicende): sbagliati concentrati nelle vicende generiche (Inps, Stellantis, Nobel, Dolomiti), tutte con coesione sotto 0,50. Aggiunta quella soglia.
- **Seconda prova** (23 vicende nuove, somiglianza 0,65, 3 storie): almeno 6 sbagliati su 30, non passa. Quasi tutti sotto 0,70 o in vicende di 3 storie.
- **Terza prova** (24 vicende nuove, somiglianza 0,70, 4 storie): 1 sbagliato (un guasto dei servizi Apple in una causa fra OpenAI e Apple) e 3 deboli, stessa persona ma altro tema. Passa. Antefatti trovati per 13 vicende su 24.
- **Limite di Google**: errore 429 dopo circa 23 ricerche in 45 secondi. Due per giro restano lontane.
- **Limiti**: una sola lettura; solo fonti italiane; link di Google News, che portano all'articolo.

## Blocco 15 della 0.4 - Vicende miste (25 dic 2026)

Analisi senza modifiche al codice. Stato del giro del 24 dic 21:42 UTC; rifacimento con `ricostruisci` sullo stato vero (6.367 storie, 30 giorni). Un solo lettore, sui soli titoli.

- **Criterio usato**: il nucleo è il gruppo più numeroso di storie sullo stesso fatto o sulla stessa catena di fatti. Una vicenda è mista se le storie estranee sono almeno un quarto, oppure se nessun fatto raccoglie metà delle storie. Non sono miste le "larghe" (stesso tema preciso, stessi attori) e quelle "con intrusi" sotto un quarto. È più severo delle letture del 23 dic (17 su 90): i numeri non si confrontano.
- **Lettura 1** (60 vicende con almeno 3 storie, seme 15, 303 titoli): 30 miste, 22 buone, 5 larghe, 3 con intrusi. Cause delle miste: stessa persona 8, stesso ente o azienda 6, tema generico 6, stesso luogo 5, omonimia 3, deriva a catena 1, ignota 1. In 22 su 30 un nome in comune unisce fatti diversi.
- **Coppie** (30 vicende da 2 storie; sono 402 su 760): 13 miste, 4 dubbie, 13 buone. Nessuna soglia le separa: buone e miste hanno gli stessi coseni.
- **Regola responsabile**: con coseno di almeno 0,45 (`assegna.cos_min`) e un solo nome raro in comune (`nomi.bonus` 0,20) il punteggio supera sia la nascita (`vivaio.coppia` 0,53) sia l'assegnazione sicura (`assegna.sotto_sicura` 0,65). La storia entra per la somiglianza media con la vicenda, anche se non è vicina a nessuna delle sue storie: la più simile sta sotto 0,65 per 28 estranee su 36, contro 28 buone su 89.
- **Correzione candidata A**: nuovo `assegna.vicina_min` 0,65, la storia deve continuare almeno una storia della vicenda.

| Variante | Vicende | Più grande | In vicenda | Cat. diversa | Coppie vietate insieme | Coppie dovute insieme |
|---|---|---|---|---|---|---|
| Regole attuali | 752 | 25 | 40,11% | 19,09% | 188 | 330 |
| A: `vicina_min` 0,65 | 828 | 24 | 39,30% | 18,30% | 97 | 268 |
| B: `vicina_min` 0,68, `malus_lontani` 0,30 | 886 | 24 | 38,89% | 16,91% | 61 | 242 |
| `cos_min` 0,50 | 731 | 37 | 37,73% | 17,12% | 136 | 301 |
| Solo nascite, coseno minimo 0,50 | 707 | 30 | 38,67% | 18,55% | 173 | 330 |
| `lega_min` 0,35, `lega_max` 0,55, `lega_da` 2 | 702 | 33 | 37,14% | 18,67% | 122 | 275 |

- **Lettura 2, alla cieca** (attuali e A mescolate, 138 vicende, 684 titoli): miste con almeno 3 storie 23 su 60 con le regole attuali, 17 su 60 con A; coppie 14 su 30 e 11 su 30. Con 60 letture la differenza può essere in parte un caso.
- **Costi di A**: storie in una vicenda al 39,30%, sotto il limite del 40%; tre vicende buone si spezzano (Petrolio, crittografia, Nvidia); le coppie salgono da 403 a 496; il rifacimento passa da 87 a circa 115 secondi. Senza alzare `ricostruzione.versione` vale solo per le storie nuove; alzandola cambiano gli identificativi e si perdono rinomine e spostamenti sulle vicende rifatte.
- **Esito**: il criterio di 3 su 30 non si raggiunge con le sole soglie. Simo il 25 dic [deciso]: A applicata accettando circa il 39% di storie in una vicenda; `ricostruzione.versione` a 3, quindi il primo giro rifà tutto e si perdono rinomine e spostamenti sulle vicende rifatte; le coppie restano come sono. Misura ripetuta sul codice unito: 828 vicende, più grande 24, 39,30%, 18,30%, 115 secondi. Test del raccoglitore: 52 su 52.
- **Non misurato**: B alla lettura; l'effetto di A sui giri incrementali; le due strade per le coppie (mostrarle come vicenda solo dalla terza storia; chiave del nome su nome e cognome per le omonimie).

## Blocco 9 della 0.4 - Misure del 30 dic 2026

Giro del 30 dic, 17:36 UTC (7.746 storie, 30 giorni), contro lo stato del 23 dic, 09:52 UTC (5.615 storie). Nessuna modifica al codice.

| Misura | 23 dic | 30 dic | Limite | Esito |
|---|---|---|---|---|
| Storie con 2 fonti, 30 giorni | 221 (3,94%) | 364 (4,70%) | - | - |
| Storie con 3 o più fonti, 30 giorni | 115 (2,05%) | 244 (3,15%) | - | - |
| Storie con più fonti, 30 giorni | 5,98% | 7,85% | 20% | non passa |
| Storie con più fonti, nate nelle ultime 24 ore | 9,58% | 8,59% | 20% | non passa |
| Storie con più fonti, aggiornate nelle ultime 24 ore | 14,22% | 15,36% | 20% | non passa |
| Notizie che stanno in storie con più fonti, 7 giorni | 23,93% | 36,11% | - | - |
| Storie nuove con 3 o più fonti, al giorno | 6,40 | 15,50 | - | - |
| Vicende | 644 | 1.118 | - | - |
| Vicende nate al giorno, ultimi 7 giorni | 20,86 | 52,00 | - | - |
| Vicende ferme al giorno, ultimi 7 giorni utili | 21,29 | 31,00 | - | - |
| Vicenda più grande, storie | 36 | 32 | 40 | passa |
| Storie in una vicenda | 40,98% | 40,65% | 39% | passa |
| Categoria diversa | 18,29% | 16,50% | 20% | passa |
| Nomi ripetuti | 0 | 0 | 5 | passa |
| `albero.json` | 360,44 kB | 366,23 kB | 400 kB | passa, in crescita |
| `dati/giorni` | 19,81 MB | 10,45 MB | 10 MB | non passa |
| Durata del giro, mediana | 78,35 s | 38,95 s | - | - |
| Durata del giro, massima | 198,70 s | 197,10 s | - | - |
| Vicende miste su 30 | circa 6 (17 su 90) | 13 | 3 | non passa, criteri diversi |

Durata: 14 giri dal 23 dic al 25 dic, 08:55 UTC, contro i 278 successivi. `dati/giorni` del 23 dic è prima dell'alleggerimento dello stesso giorno; il 24 dic era 7,22 MB. La settimana ha avuto un fatto enorme, l'attacco a Cuba del 28 dic: una parte dell'aumento delle storie con più fonti viene da lì.

### Giri

- **Esiti**: 292 dal 23 al 30 dic, tutti riusciti.
- **Intervalli**: fino al 25 dic mattina fra 45 minuti e 7 ore e 22 minuti. Dal 25 dic, 09:05 UTC, con l'avvio esterno: 278 giri, circa 52 al giorno, mai più di 60 minuti fra uno e l'altro (il massimo, 59,97, è un giro del 29 dic rimasto in coda su GitHub).
- **Criterio dei 7 giorni**: 5 giorni e 8 ore senza buchi; si compie il 1 gen 2027, 09:05 UTC.

### Fonti e limiti di Google News

- **Cosa si sa**: `giro.json` tiene solo l'ultimo giro, il ramo `dati` non conserva i giri precedenti e il registro di Actions non elenca le fonti fallite. Per askanews e per gli errori 429 non esiste quindi un conteggio della settimana.
- **Visti**: errori 429 nei giri letti il 23 dic (Reuters, antefatti) e il 24 dic (RTVE); nessun errore nei giri del 29 dic, 09:06, e del 30 dic, 17:36. askanews ha funzionato in tutti quelli letti.
- **Stima indiretta**: in 48 giri su 278 (17,27%) le notizie lette sono almeno 80 in meno della mediana dei 6 giri vicini, più o meno un feed di Google News mancato. Il giro dopo di solito le recupera.

### Pagine di quotazioni prese per notizie

- **Difetto trovato**: 642 voci di Reuters su 1.113 in memoria (57,68%) sono pagine di borsa, "Stock Price & Latest News", arrivate da Google News fra il 24 e il 28 dic. Il 23 dic erano 0.
- **Effetto**: 34 vicende false per 168 storie e 24,47 kB di `albero.json`; la vicenda più grande, 32 storie, è una di queste. Senza, la più grande ne ha 31.
- **Peso sulla misura principale**: piccolo, le storie con più fonti passano dal 7,85% all'8,08%.

### Letture a mano

Un solo lettore, sui titoli, campioni a caso.

- **Vicende miste** (30, seme 30; criterio scritto del blocco 15, più severo di quello del 23 dic): 13 miste, 1 dubbia, 15 buone, 1 con una storia sola. Fra le coppie 10 su 20, fra le vicende da 3 storie in su 3 su 9. Il 25 dic, stesso criterio e stesse regole: 11 su 30 e 17 su 60. Differenza compatibile con il caso. Due miste sono pagine di quotazioni.
- **Storie con più fonti** (25, dalle ultime notizie in memoria): 19 giuste, 1 con un intruso, 3 dubbie, 2 sbagliate (tregua e pace in Ucraina con sette fatti diversi; presidenziali francesi con la politica spagnola a Natale).
- **Fuori tema** (50 su 114 scartate da 722, lette dal vivo; mancavano ANSA, BBC, France 24, DW, Euronews, non raggiungibili dalla prova): 27 scarti giusti, 3 dubbi, 20 notizie serie. Fra le serie: l'ONU sugli attacchi a Cuba, la Corea del Nord, 41 morti in Nigeria, un duplice omicidio. Tutte e 20 cadono per la soglia 0,15, nessuna per i temi esclusi; 19 sono in inglese o spagnolo. Il giudizio del 24 dic, soglia confermata, poggiava su 8 titoli: questo campione lo corregge.

### Perché il 20% non si raggiunge

- **Notizie di una fonte sola**: per 3 storie su 4 fra quelle con una fonte (75,70%) nessun'altra testata ha, entro 36 ore, una storia simile almeno 0,65. Sono fatti locali, servizi, approfondimenti.
- **Unioni mancate**: ci sono, circa 5 su 15 fra 0,70 e 0,76, 2 su 15 fra 0,65 e 0,70 e 2 su 15 fra 0,60 e 0,65. Anche recuperandole tutte si arriverebbe a circa il 15% sui 7 giorni, contro il 10,56% di oggi, e le altre coppie delle stesse fasce sono fatti diversi: abbassare la soglia le unirebbe.
- **Esempi mancati**: il fulmine sul campo di calcio in Sudafrica, le Maldive senza Natale, le frane in Ecuador; stesso fatto in lingue diverse o con parole diverse.

### Proposte

1. **Obiettivo diverso** [proposto]: al posto del 20% delle storie, almeno il 30% delle notizie in storie con più fonti sui 7 giorni (oggi 36,11%), da confermare in una settimana senza un fatto come Cuba. Dice meglio quanto l'app confronta le testate; il 20% conta anche migliaia di notizie locali che nessun altro riprende.
2. **Quotazioni** [proposto]: scartare i titoli con "Stock Price & Latest News" con una voce in `esclusioni.json`, e togliere le vicende già nate.
3. **Fuori tema** [proposto]: provare 0,10 e una soglia più bassa per le lingue diverse dall'italiano, con 50 scarti e 50 recuperi letti prima di scegliere.
4. **Registro delle fonti** [proposto]: scrivere le fonti fallite nella riga finale del giro, così la prossima settimana si conta.
5. **`dati/giorni`** [proposto]: cresce di circa 0,55 MB al giorno e si conservano 180 giorni; rivedere il limite di 10 MB o la durata.
