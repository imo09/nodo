# nodo - trasferimento da `test` al repository `nodo`

Da fare alla fine dei lavori [deciso]. Raccolto il 23 dic 2026: ricontrollare i numeri prima di partire.

Legenda: **[deciso]** **[proposto]** **[aperto]** **[da verificare]**.

## 1. Com'è oggi

1. **`imo09/test`**: codice in `main`, dati nel ramo `dati` (un solo commit riscritto a ogni giro, circa 39 MB), sito su test.nautargo.com.
2. **`imo09/nodo`**: pubblico, contiene solo `README.md`, un commit.
3. **Il codice non sa dove si trova**: workflow, collegamento a `fonti.json` e percorsi dell'app usano il repository in cui girano. Da cambiare a mano c'è solo `CNAME`.

## 2. Cosa si copia

4. **Codice** [proposto]: `main` con tutta la storia, così restano i motivi delle scelte. Le pull request non si trasferiscono: restano leggibili in `test`.
5. **Archivio delle notizie** [aperto]: (a) copiare anche il ramo `dati`, scelta consigliata; (b) ripartire da zero. Con (b) il primo giro prende solo le ultime 72 ore, e le vicende dal 27 nov 2026 si perdono: i feed non le danno più.
6. **Dati dell'app** [deciso]: niente esportazione. L'archivio del browser non passa da un indirizzo all'altro: si perdono stelle, letti, correzioni, rinomine e note. Le notizie si riscaricano da sole (circa 6,80 MB).

## 3. Passi, nell'ordine

7. **Chat**: chiedere l'accesso in scrittura a `imo09/nodo`; copiare `main` e, con 5 (a), `dati`; mettere `nodo.nautargo.com` in `CNAME`; togliere le frasi su `test` da `CLAUDE.md`, specifica e guida.
8. **Simo, GitHub `nodo`**: Settings > Actions > General > Workflow permissions > Read and write permissions. Settings > Pages > Source: GitHub Actions.
9. **Simo, Aruba**: record CNAME `nodo` con valore `imo09.github.io`.
10. **Simo, GitHub `nodo`**: Settings > Pages > Custom domain: `nodo.nautargo.com`; a controllo verde, Enforce HTTPS.
11. **Primo giro**: Actions > giro > Run workflow. Controllare `https://nodo.nautargo.com/dati/giro.json`: fonti riuscite, nessun errore dei modelli, numero di vicende vicino a quello di `test`.
12. **Simo, giro ogni ora**: token "fine-grained" limitato a `imo09/nodo`, Actions in lettura e scrittura; su cron-job.org POST ogni ora a `https://api.github.com/repos/imo09/nodo/actions/workflows/giro.yml/dispatches`, intestazioni `Authorization: Bearer TOKEN` e `Accept: application/vnd.github+json`, corpo `{"ref":"main"}`. Il token non va scritto nel repository né in chat.
13. **Simo, dispositivi**: togliere la vecchia app e installare quella di nodo.nautargo.com.

## 4. Pulizia di `test`, solo dopo un giorno di giri riusciti in `nodo`

14. **Fermare i giri**: togliere `.github/workflows/giro.yml` e `prove.yml`, e il vecchio lavoro su cron-job.org se esiste. Fino a quel momento i due repository girano insieme senza disturbarsi.
15. **Svuotare i file** [deciso]: un commit che toglie tutto da `main`; la storia resta nei commit e nelle pull request. Resta un `README.md` che dice che nodo è in `imo09/nodo`.
16. **Rami**: eliminare `dati` e i rami già uniti. Con `dati` sparisce la copia di riserva dell'archivio: prima controllare il punto 11.
17. **Congedo della vecchia app** [proposto]: chi ha aperto test.nautargo.com ha un service worker che continuerebbe a mostrare nodo al posto delle app nuove. Pubblicare per qualche settimana un `sw.js` che svuota le sue cache e si disinstalla.
18. **Dominio**: test.nautargo.com resta a `test` per le app nuove.

## 5. Se qualcosa va storto

19. **Ritorno indietro**: fino alla sezione 4 `test` è intatto e funziona; basta continuare a usare test.nautargo.com.
