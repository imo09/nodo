/* 70-guida: testi delle nuvolette (pulsanti i) e della Guida. */
const INFO = {
  cerca: { t: 'Tutto quello che arriva dalle fonti, già in ordine. Segui un ramo per dargli più spazio in prima pagina.', g: 2 },
  preferiti: { t: 'La stella tiene a portata di mano vicende, filoni e storie, anche di rami che non segui.', g: 3 },
  linea: { titolo: "Come leggere l'albero degli eventi", legenda: true, g: 3 },
  parole: { t: 'Le storie poco sicure che contengono una di queste parole restano qui. nodo le ricava dai nomi nei titoli.', g: 4 },
  storia: { t: 'Notizie di fonti diverse sullo stesso fatto, raggruppate in automatico. Il titolo è sempre quello di una fonte.', g: 2 },
  aggiornamento: { t: "Le fonti si leggono a ogni giro su GitHub, più volte al giorno. Ad app chiusa, Android aggiorna quando può; iPhone all'apertura.", g: 5 },
  ora: { t: "È l'ora dell'ultimo giro su GitHub, che legge le fonti e sistema storie e vicende. L'app prende l'ultimo giro all'apertura e ogni tanto; tocca l'ora per controllare subito.", g: 5 },
  lingue: { t: 'Le lingue in originale restano come sono; le altre si traducono in automatico, sempre segnalate.', g: 5 },
  fonti: { t: 'Servizi pubblici e agenzie di stampa, con feed pubblici. Il giudizio di AllSides o Media Bias/Fact Check informa, non filtra.', g: 5 },
  togli: { t: 'Togli da qui toglie la storia solo da questa vicenda. nodo impara: le storie molto simili non entreranno più qui.', g: 4 }
};

const PAROLE = [
  { ico: 'colonnato', p: 'Categoria', t: 'Il grande tema: Politica, Mondo, Economia, Giustizia, Cronaca e altri ambiti seri, per tutti i paesi.' },
  { ico: 'ramo', p: 'Filone', t: 'Un\'area della categoria o un paese: Italia, Unione europea, Spagna, Guerra in Ucraina.' },
  { ico: '', p: 'Vicenda', t: 'Il filo che lega più storie nel tempo, come una singola inchiesta. Può contenere altre vicende.' },
  { ico: 'storia', p: 'Storia', t: 'Un singolo episodio della vicenda: le notizie di più fonti sullo stesso fatto. È il punto sull\'albero.' },
  { ico: 'notizia', p: 'Notizia', t: 'Il titolo di una fonte, con il link al suo articolo.' },
  { ico: 'fonte', p: 'Fonte', t: 'Una testata, letta attraverso i suoi feed pubblici.' }
];

const CAPITOLI = [
  null,
  { n: '02', t: 'Come nodo mette in ordine le notizie', p: [
    ['A cosa serve', 'Seguire nel tempo le notizie serie senza ordinarle a mano: nodo raggruppa, assegna e dà un nome alle vicende da solo.'],
    ['Come funziona', 'Più volte al giorno un programma legge i feed delle fonti. Le notizie di fonti diverse sullo stesso fatto diventano una storia; la storia va nella vicenda più vicina, dentro una categoria e un filone. Quando due storie senza casa si somigliano, o una storia è raccontata da almeno 3 fonti, nasce una vicenda nuova.'],
    ['Opzioni', 'Puoi seguire o smettere di seguire qualsiasi ramo da Cerca o dal suo menu a tre puntini. I nomi si possono cambiare con Rinomina.'],
    ['Esempio', 'Tre testate raccontano il rinvio di un\'udienza: diventa una storia con 3 fonti, che entra nella vicenda Processo, dentro Porto di Levante.'],
    ['Attenzione', 'I titoli sono sempre quelli veri di una fonte: nodo non scrive riassunti. Gli antefatti vengono da una ricerca fra le fonti italiane e portano all\'articolo; non tutte le vicende li hanno. Il raggruppamento può sbagliare; il contorno tratteggiato segnala le storie messe in automatico con poca sicurezza.']
  ] },
  { n: '03', t: 'Seguiti, preferiti e letti', p: [
    ['A cosa serve', 'Tenere vicino ciò che ti interessa e sapere a colpo d\'occhio cosa è arrivato da quando hai guardato l\'ultima volta.'],
    ['Come funziona', 'Seguiti sono i rami che segui: in prima pagina hanno più rilievo, e con Seguiti al posto di Tutto restano solo loro. Una vicenda è nuova finché non la apri; il numero colorato accanto conta le storie arrivate dopo l\'ultima volta che l\'hai vista. La stella tiene vicini vicende, filoni e storie, anche di rami che non segui. Oggi, che sul computer si chiama Novità, parte dalle vicende più coperte nell\'ultima giornata e le divide in Si muove, Nuove e Riprese dopo una pausa. L\'albero degli eventi mostra tutte le categorie nel tempo: ogni ramo è una vicenda, con i titoli delle sue tappe sopra la linea. In apertura ci sono le più coperte; il numero accanto al filone, per esempio 5 di 44, le mostra tutte.'],
    ['Opzioni', 'Sul telefono Albero è un elenco: tocchi una categoria per aprirla, e il grafico con i rami compare ruotando il telefono o con il suo pulsante. Il filtro dell\'albero mostra Seguiti, Tutti o Preferiti. La finestra di tempo vale per l\'albero e per la vicenda aperta: Oggi copre 72 ore, Settimane 30 giorni, Mesi e anni il racconto: solo titoli veri in fila, dal primo antefatto a oggi. Riavvolgi mostra l\'albero com\'era in un altro giorno: trascini il cursore, o tocchi il triangolo per vederlo crescere fino a oggi; con un altro tocco su Riavvolgi torni a oggi. Segna tutto come letto è in Oggi; per una categoria sola apri il menu a tre puntini della sua riga. Con Seleziona scegli più righe dell\'albero e le sposti con Sposta in; sul computer anche con Ctrl o Cmd e Maiuscole, e trascinandole.'],
    ['Esempio', 'Nell\'albero vedi nascere un ramo da Medio Oriente: un clic sul ramo apre la vicenda, con cosa c\'era prima, com\'è iniziata, da dove viene e cosa ne è nato; sul computer le frecce passano al nodo precedente o successivo.'],
    ['Attenzione', 'Letti, spostamenti e unioni restano su questo dispositivo: tieni una copia di sicurezza.']
  ] },
  { n: '04', t: 'Correggere una storia', p: [
    ['A cosa serve', 'Rimettere a posto una storia finita nella vicenda sbagliata, con gesti piccoli.'],
    ['Come funziona', 'Sulla storia incerta, Giusto la rende sicura per te. Sposta la porta in un\'altra vicenda; sul computer puoi trascinarla su una riga dell\'albero. Togli da qui la toglie solo da quella vicenda. nodo impara sul dispositivo: una storia nuova molto simile a una che hai spostato va anche lei nel posto nuovo.'],
    ['Opzioni', 'Nel menu a tre puntini della vicenda: Rinomina, Unisci con, Sposta in, Segna come letto, Segui o Non seguire, Nascondi, Esporta in Markdown. Le parole della vicenda si possono modificare.'],
    ['Esempio', 'Sposti in Processo una storia sul patteggiamento: la prossima storia simile andrà da sola in Processo.'],
    ['Attenzione', 'Le correzioni restano su questo dispositivo. Per non perderle, esporta una copia di sicurezza ogni tanto.']
  ] },
  { n: '05', t: 'Lingue, fonti e aggiornamento', p: [
    ['A cosa serve', 'Leggere le stesse notizie da testate diverse, anche in altre lingue, sempre aggiornate.'],
    ['Come funziona', 'Italiano, inglese e spagnolo restano in originale; le altre lingue si traducono in italiano in automatico, con l\'etichetta "tradotto" e il titolo originale a un tocco. Le fonti sono servizi pubblici e agenzie di stampa; dove manca un feed ufficiale si usa Google News limitato al sito della testata. L\'app scarica solo ciò che manca, all\'apertura e ogni tanto.'],
    ['Opzioni', 'Cerca nuove storie: ogni 15 o 30 minuti, 1, 3 o 6 ore, oppure a mano; puoi anche scegliere se aggiornare all\'apertura. Lingue: scegli quali restano in originale e se le altre si traducono, restano in originale o si nascondono. Fonti: accendi o spegni ogni testata.'],
    ['Esempio', 'Una notizia di Deutsche Welle compare in italiano con "DE tradotto"; Mostra il titolo originale fa vedere il tedesco.'],
    ['Attenzione', 'Se una fonte non risponde lo vedi in Fonti, in rosso, con l\'ora dell\'ultimo errore. Su iPhone l\'archivio può essere svuotato dal sistema: tieni una copia di sicurezza.']
  ] },
  { n: '06', t: 'Aspetto e riquadri', p: [
    ['A cosa serve', 'Dare a nodo l\'aspetto che preferisci e, sul computer, lo spazio giusto a ciò che stai leggendo.'],
    ['Come funziona', 'Gli aspetti sono tre: Bosco, Notte e Gomitolo. Cambiano colori, caratteri, linee, forma dei punti e segno di nodo. Sul computer ci sono tre riquadri, albero, dettaglio e storia: trascini lo spazio fra l\'uno e l\'altro per cambiare le misure. Sul telefono il dettaglio sale dal basso in un foglio: trascini la sua testa per alzarlo, abbassarlo o chiuderlo, e sotto l\'elenco resta dov\'era.'],
    ['Opzioni', 'L\'aspetto si sceglie in Impostazioni; Come il dispositivo usa Notte se il dispositivo è scuro, altrimenti Bosco. I tre pulsanti nella testata mettono l\'albero in alto, la storia a tutta altezza a destra o l\'albero a tutta altezza a sinistra; ogni disposizione ricorda le sue misure. Doppio clic fra due riquadri riporta la misura di partenza.'],
    ['Esempio', 'Per leggere con calma porti il bordo dell\'albero fino in fondo: si chiude e resta una striscia con scritto Albero, che lo riapre.'],
    ['Attenzione', 'Con l\'albero stretto i comandi meno usati, come la scala del tempo, spariscono finché non torna lo spazio.']
  ] }
];

const PASSI_FEED = [
  'Apri il repository dell\'app su GitHub e il file raccoglitore/fonti.json.',
  'Tocca la matita (Modifica) in alto a destra.',
  'Copia un blocco di una fonte esistente e cambia id, nome, lingue e indirizzo del feed.',
  'In fondo tocca Commit changes: dal giro successivo la fonte compare qui, spenta o accesa come hai scritto in predefinita.'
];
