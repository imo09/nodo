# nodo - passaggio a nodo.nautargo.com

Il repository `test` è stato rinominato `nodo` il 24 dic 2026 [fatto]: codice, storia, pull request, giri e ramo `dati` sono già lì, senza copie. Resta da cambiare l'indirizzo del sito. Aggiornato il 25 dic 2026.

Legenda: **[fatto]** **[deciso]** **[proposto]** **[aperto]** **[da verificare]**.

## 1. Com'è oggi

1. **`imo09/nodo`**: codice in `main`, dati nel ramo `dati`, sito ancora su test.nautargo.com.
2. **Il codice non sa dove si trova**: workflow, collegamento a `fonti.json` e percorsi dell'app usano il repository in cui girano. Da cambiare a mano c'è solo `CNAME`.
3. **Avvio dei giri**: il Worker `nodo-avvio` chiama già `imo09/nodo` (punto 29 bis della specifica).

## 2. Passi, nell'ordine

4. **Simo, Aruba**: record CNAME `nodo` con valore `imo09.github.io`.
5. **Simo, GitHub**: Settings > Pages > Custom domain: `nodo.nautargo.com`; a controllo verde, Enforce HTTPS.
6. **Chat**: `nodo.nautargo.com` in `CNAME`, nello stesso momento del passo 5.
7. **Controllo**: `https://nodo.nautargo.com/dati/giro.json` con fonti riuscite e nessun errore dei modelli.
8. **Simo, dispositivi**: togliere la vecchia app e installare quella di nodo.nautargo.com.

## 3. Cosa si perde

9. **Dati dell'app** [deciso]: l'archivio del browser non passa da un indirizzo all'altro: stelle, letti, correzioni, rinomine e note si portano con Esporta e Importa (Dati, copia di sicurezza); le notizie si riscaricano da sole (circa 6,80 MB).

## 4. Dopo

10. **Congedo della vecchia app** [proposto]: chi ha aperto test.nautargo.com ha un service worker che continuerebbe a mostrare nodo a quell'indirizzo. Se test.nautargo.com serve ad altro, pubblicarvi per qualche settimana un `sw.js` che svuota le sue cache e si disinstalla.
11. **Rami**: eliminare i rami già uniti.

## 5. Se qualcosa va storto

12. **Ritorno indietro**: togliere il dominio nuovo da Settings > Pages e rimettere `test.nautargo.com`; il record di Aruba può restare.
