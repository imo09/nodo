"""Passi 6-8 e manutenzione dell'albero: storie, luoghi, categoria e filone, sotto-filoni,
vivaio, figli, fusioni, nomi. Nessuna rete, nessun dato dell'utente."""
import math, re
from collections import Counter
from datetime import timedelta

import numpy as np

from .luoghi import Luoghi
from .util import (LEGANTI, VUOTE, b64, configurazione, da_b64, da_iso, giorno, iso, nomi_maiuscoli, norm,
                   parole, senza_accenti, sha1, taglia)


# --- prototipi ---------------------------------------------------------------
class Prototipi:
    """Vettori di riferimento di filoni, categorie ed esclusi, più gli elenchi di parole."""

    def __init__(self, base, vettori):
        self.base = base
        self.filoni, self.cat_di, self.nomi = {}, {}, {}
        testi, chiavi = [], []
        for c in base["categorie"]:
            self.nomi[c["id"]] = c["nome"]
            for f in c["filoni"]:
                self.cat_di[f["id"]] = c["id"]
                self.nomi[f["id"]] = f["nome"]
                for t in [f["frase"]] + f["parole"]:
                    testi.append(t); chiavi.append(f["id"])
        for e in base["esclusi"]:
            for t in [e["frase"]] + e["parole"]:
                testi.append(t); chiavi.append("x:" + e["id"])
        m = vettori.codifica(testi)
        acc = {}
        for k, v in zip(chiavi, m):
            acc.setdefault(k, []).append(v)
        self.vet = {k: norm(np.mean(vs, axis=0)) for k, vs in acc.items()}
        self.esclusi = [k for k in self.vet if k.startswith("x:")]
        self.ids_filoni = [k for k in self.vet if not k.startswith("x:")]
        self.mat = np.stack([self.vet[k] for k in self.ids_filoni])
        self.matx = np.stack([self.vet[k] for k in self.esclusi])
        self.sezioni = {}
        for c in base["categorie"]:
            for s in c.get("sezioni", []):
                self.sezioni[s] = c["id"]
        self.elenchi = {k: [senza_accenti(x.lower()) for x in v] for k, v in base["elenchi"].items()}
        self.luoghi_di, self.elenco_di = {}, {}
        for c in base["categorie"]:
            for f in c["filoni"]:
                if f.get("luoghi"):
                    self.luoghi_di[f["id"]] = set(f["luoghi"])
                if f.get("elenco"):
                    self.elenco_di[f["id"]] = f["elenco"]

    def sim_categorie(self, v):
        s = self.mat @ v
        per_cat = {}
        for k, x in zip(self.ids_filoni, s):
            c = self.cat_di[k]
            per_cat[c] = max(per_cat.get(c, -1), float(x))
        return per_cat, float((self.matx @ v).max())

    def fuori_tema(self, v, minimo):
        per_cat, escl = self.sim_categorie(v)
        best = max(per_cat.values())
        return best < minimo or escl > best

    def assegna(self, v, testo, sezioni, par, codici=()):
        """Categoria e filone di una storia: 0,70 prototipi + 0,30 sezione, più elenchi e luoghi."""
        low = " " + senza_accenti(testo.lower()) + " "
        sim = dict(zip(self.ids_filoni, (self.mat @ v).tolist()))
        for f, cs in self.luoghi_di.items():
            if cs & set(codici):
                sim[f] += par["bonus_elenchi"]
        for f, el in self.elenco_di.items():
            if any(f" {p} " in low or f" {p}," in low for p in self.elenchi[el]):
                sim[f] += par["bonus_elenchi"]
        quota = Counter(self.sezioni.get(s) for s in sezioni if self.sezioni.get(s))
        tot = len(sezioni) or 1
        punti = {}
        for f, s in sim.items():
            c = self.cat_di[f]
            punti[c] = max(punti.get(c, -9), par["peso_prototipi"] * s + par["peso_sezione"] * quota.get(c, 0) / tot)
        cat = max(punti, key=punti.get)
        fil = max((f for f in sim if self.cat_di[f] == cat), key=lambda f: sim[f])
        return cat, fil, sim[fil]


# --- utilità di storia -----------------------------------------------------------
def titolo_it(storia, notizie):
    if storia.get("tl") == "it":
        return storia["t"]
    for nid in storia["n"]:
        n = notizie.get(nid)
        if n and n.get("it"):
            return n["it"]["t"]
    return storia["t"]


def presenze(insiemi, voc):
    """Matrice 0/1: riga per insieme di nomi, colonna per nome di voc (gli altri si ignorano)."""
    posto = {w: i for i, w in enumerate(voc)}
    m = np.zeros((len(insiemi), len(voc)), np.float32)
    for k, nomi in enumerate(insiemi):
        m[k, [posto[w] for w in nomi if w in posto]] = 1
    return m


def in_comune(righe, colonne):
    """Vero dove un insieme delle righe e uno delle colonne hanno almeno un nome in comune."""
    voc = sorted(set().union(*colonne))
    return presenze(righe, voc) @ presenze(colonne, voc).T > 0


class Motore:
    def __init__(self, stato, base, par, vettori, registro, ora, luoghi=None, temi=None, paesi_fonti=None):
        self.s, self.par, self.reg, self.ora = stato, par, registro, ora
        self.base = base
        self.proto = Prototipi(base, vettori)
        self.luoghi = Luoghi(luoghi or configurazione("luoghi.json"))
        temi = (temi or configurazione("temi.json"))["temi"]
        self.temi = [(t["nome"], [senza_accenti(p.lower()) for p in t["parole"]]) for t in temi]
        self.ricorrenti = {t["nome"] for t in temi if t.get("serie")}
        self.paesi_fonti = paesi_fonti or {}
        self.comuni = {senza_accenti(x.lower()) for x in par["nomi"]["comuni"]}
        self.per_paese = [c["id"] for c in base["categorie"] if c.get("per_paese")]
        self.cambiate, self._cache, self._nominati = set(), {}, {}
        self._ovunque, self._legano = Counter(), {}
        self._assicura_albero()
        self._ricalcola_frequenze()

    # --- albero ------------------------------------------------------------------
    def _assicura_albero(self):
        nodi = self.s.setdefault("nodi", {})
        # dalla 0.1: Esteri diventa Mondo, i suoi filoni per area confluiscono in Altri paesi, niente stati
        if "esteri" in nodi and not any(c["id"] == "esteri" for c in self.base["categorie"]):
            vecchi = {k for k, n in nodi.items() if k == "esteri" or n.get("gen") == "esteri"}
            for n in nodi.values():
                if n.get("gen") in vecchi and n["id"] not in vecchi:
                    n["gen"] = "mondo.altri"
            for st in self.s.get("storie", {}).values():
                st["s"] = [{**x, "id": "mondo.altri"} if x["id"] in vecchi else x for x in st.get("s", [])]
                if st.get("_fil") in vecchi:
                    st["_fil"], st["_cat"] = "mondo.altri", "mondo"
            for k in vecchi:
                del nodi[k]
        for n in nodi.values():
            if n.get("stato") != "archiviato":
                n["stato"] = "attivo"
            for k in ("chiuso_il", "riaperto_il", "ch"):
                n.pop(k, None)
        for c in self.base["categorie"]:
            nodi.setdefault(c["id"], self._nodo(c["id"], "categoria", c["nome"], None))
            for f in c["filoni"]:
                n = nodi.setdefault(f["id"], self._nodo(f["id"], "filone", f["nome"], c["id"]))
                n["parole"] = f["parole"][:8]
            if c.get("per_paese"):
                nodi.setdefault(c["id"] + ".altri", self._nodo(c["id"] + ".altri", "filone", "Altri paesi", c["id"]))

    def _nodo(self, id_, tipo, nome, gen):
        return {"id": id_, "tipo": tipo, "nome": nome, "gen": gen, "nato": iso(self.ora), "alias": [],
                "parole": [], "ns": 0, "ultima": None, "stato": "attivo"}

    def sotto_attivi(self):
        return [n for n in self.s["nodi"].values() if n["tipo"] == "sotto" and n["stato"] != "archiviato"]

    def centro(self, nodo):
        return da_b64(nodo["_c"]) if nodo.get("_c") else None

    def _ricalcola_centro(self, nodo):
        vs = nodo.get("_vs", [])[-self.par["centro"]["ultime"]:]
        if vs:
            nodo["_c"] = b64(norm(np.mean([da_b64(x[1]) for x in vs], axis=0)))
        self._firma(nodo)

    # --- passo 6: storie -------------------------------------------------------------
    def raggruppa(self, nuove, vett):
        """nuove: notizie con vettore in vett[id]. Le unisce alla storia più vicina o ne apre una."""
        storie, notizie = self.s["storie"], self.s["notizie"]
        soglia, fin = self.par["storie"]["soglia"], self.par["storie"]["finestra_ore"]
        aperte = [st for st in storie.values() if st.get("v")]
        # le frequenze dei nomi contano anche le notizie di questo giro, così al primo giro non tutto è raro
        self._ricalcola_frequenze()
        for n in nuove:
            self._freq_tot.update(self._nomi_notizia(n))
        self._storie_tot += len(nuove)
        for n in sorted(nuove, key=lambda x: x["d"]):
            v = vett[n["id"]]
            dn = da_iso(n["d"])
            nomi_n = self._nomi_notizia(n)
            best, bs = None, 0
            for st in aperte:
                if abs((dn - da_iso(st["u"])).total_seconds()) / 3600 >= fin:
                    continue
                cos = float(np.dot(v, da_b64(st["v"])))
                sim = self.combina(cos, nomi_n, set(st.get("_nm", [])), self.par["storie"]["bonus_nomi"])
                if (cos >= soglia or sim >= self.par["storie"]["soglia_nomi"]) and sim > bs:
                    best, bs = st, sim
            notizie[n["id"]] = {**{k: n[k] for k in ("id", "f", "l", "u", "t", "e", "d")}, **({"it": n["it"]} if n.get("it") else {}),
                               "_v": b64(v), "_sez": n.get("_sez", "")}
            if best is None:
                best = {"id": "s" + sha1(n["id"] + n["d"], 12), "t": n["t"], "tl": n["l"], "n": [], "nf": 0,
                        "p": n["d"], "u": n["d"], "v": b64(v), "s": []}
                storie[best["id"]] = best
                aperte.append(best)
                self.reg["storie"]["nuove"] += 1
            elif best["id"] not in self.cambiate:
                self.reg["storie"]["aggiornate"] += 1
            best["n"].append(n["id"])
            best["_nm"] = sorted(set(best.get("_nm", [])) | nomi_n)
            self._aggiorna_storia(best)
            self.cambiate.add(best["id"])

    def _aggiorna_storia(self, st):
        ns = [self.s["notizie"][i] for i in st["n"] if "_v" in self.s["notizie"].get(i, {})]
        vs = np.stack([da_b64(n["_v"]) for n in ns])
        c = norm(vs.mean(axis=0))
        st["v"] = b64(c)
        st["nf"] = len({n["f"] for n in ns})
        st["p"] = min(n["d"] for n in ns)
        st["u"] = max(n["d"] for n in ns)
        sims = vs @ c
        ordine = sorted(range(len(ns)), key=lambda i: (ns[i]["l"] != "it", -sims[i]))
        scelta = ns[ordine[0]]
        st["t"], st["tl"] = scelta["t"], scelta["l"]
        st["_sez"] = [n.get("_sez", "") for n in ns]

    # --- passo 7: categoria e filone ---------------------------------------------------
    def categoria_e_filone(self):
        pa = self.par["assegna"]
        for sid in self.cambiate:
            st = self.s["storie"][sid]
            ns = [self.s["notizie"][i] for i in st["n"] if i in self.s["notizie"]]
            st["dove"] = self.luoghi.dove(ns, self.paesi_fonti)
            testo = " ".join(n["t"] + " " + n["e"] for n in ns)
            codici = {c for n in ns for c in self.luoghi.trova(n["t"] + " " + n["e"])}
            cat, fil, sim = self.proto.assegna(da_b64(st["v"]), testo, st.get("_sez", []), pa, codici)
            st["cf"] = round(sim, 3)
            st["_cat"], st["_fil"] = cat, self._filone_per_paese(cat, fil, sim, st["dove"])
            if sim < pa["filone_min"]:
                self.reg["senza_posto"].append({"storia": sid, "titolo": st["t"], "filone_vicino": fil, "somiglianza": round(sim, 3)})

    def _filone_per_paese(self, cat, fil, sim, dove):
        """Ogni categoria vale per tutti i paesi: le storie di un paese estero vanno nel filone di quel paese
        (o in Altri paesi finché il filone non nasce). In Mondo restano nei temi se il tema è chiaro."""
        if dove == "ue" and cat == "politica":
            return "politica.ue"
        if cat not in self.per_paese or not dove or dove in ("it", "ue"):
            return fil
        if cat == "mondo" and sim >= self.par["assegna"]["tema_mondo_min"] and not fil.endswith(".altri"):
            return fil
        return f"{cat}.{dove}" if f"{cat}.{dove}" in self.s["nodi"] else f"{cat}.altri"

    def filoni_paese(self):
        """Nasce il filone di un paese quando in pochi giorni ci sono abbastanza storie (punto 129)."""
        pf = self.par["filoni"]
        limite = iso(self.ora - timedelta(days=pf["paese_giorni"]))
        conta = Counter((st["_cat"], st["dove"]) for st in self.s["storie"].values()
                        if str(st.get("_fil", "")).endswith(".altri") and st.get("dove") and st["p"] >= limite)
        for (cat, dove), k in conta.items():
            if k < pf["paese_min"]:
                continue
            fid, altri = f"{cat}.{dove}", f"{cat}.altri"
            self.s["nodi"][fid] = self._nodo(fid, "filone", self.luoghi.nome(dove), cat)
            mie = {st["id"] for st in self.s["storie"].values() if st.get("_fil") == altri and st.get("dove") == dove}
            for sid in mie:
                st = self.s["storie"][sid]
                st["_fil"] = fid
                st["s"] = [{**x, "id": fid} if x["id"] == altri else x for x in st["s"]]
                self.cambiate.add(sid)
            for n in self.sotto_attivi():
                ids = [x[0] for x in n.get("_vs", [])]
                if n["gen"] == altri and ids and sum(i in mie for i in ids) * 2 > len(ids):
                    n["gen"] = fid
            self.reg["filoni_nati"].append({"id": fid, "nome": self.luoghi.nome(dove), "storie": len(mie)})

    # --- nomi rari e punteggio combinato -------------------------------------------------
    def _gruppi(self, t):
        """Nomi propri di un titolo come liste di parole, senza luoghi né leganti: [["Jensen", "Huang"], ["Nvidia"]]."""
        pezzi = re.split(r"[:;,()|\"“”«»]", t or "")  # un nome non attraversa la punteggiatura ("Nogueras (Junts)")
        gruppi = [g for k, p in enumerate(pezzi) for g in nomi_maiuscoli("x " * (k > 0) + p, inizio=True)]
        prima = re.match(r"\W*([A-ZÀ-Ý][\wÀ-ÿ'’-]{2,})(\s*[,:])?", t or "")
        if prima and not any(g.startswith(parole(prima.group(1))[0]) for g in gruppi):
            p = prima.group(1)  # la prima parola è maiuscola comunque: vale come soggetto ("Macron, '...'") o se è già un nome altrove
            if prima.group(2) or self._ovunque[senza_accenti(p.lower())] > 1 and p.lower() not in self._minuscole:
                gruppi.insert(0, p)
        for g in gruppi:
            g = re.sub(r"['’]s\b|\b(?:[ldcsnm]|un|gl|qu|dell|all|dall|nell|sull)['’]", "", g, flags=re.I)  # "l'Iran": Iran
            for parte in re.split(r"\s+(?:e|ed|and|y|et|und)\s+", g):
                ws = [w for w in self.luoghi.senza_luoghi(parte.split()) if len(w) > 2 or w.lower() in LEGANTI]
                while ws and senza_accenti(ws[0].lower()) in VUOTE and (ws[0].islower() or len(ws) == 1 or ws[0].lower() in ("il", "la", "lo", "gli", "the", "les", "los", "una")):
                    ws.pop(0)
                while ws and senza_accenti(ws[-1].lower()) in VUOTE | LEGANTI:
                    ws.pop()
                if ws:
                    yield ws

    def _nomi_testo(self, t):
        """Nomi di un titolo: luoghi ricondotti al codice (@es); per ogni altro nome una sola chiave, l'ultima
        parola ("Jensen Huang" e "Huang" valgono huang), così un nome di più parole non conta doppio."""
        out = {"@" + c for c in self.luoghi.trova(t)} | {senza_accenti(ws[-1].lower()) for ws in self._gruppi(t)}
        out -= self.comuni
        out.update(re.findall(r"\d+(?:[.,]\d+)? (?:miliardi|milioni|arresti|morti|feriti|billion|million)", (t or "").lower()))
        return out

    def _nomi_notizia(self, n):
        """Nomi dal titolo italiano (tradotto se serve), così lo stesso nome in due lingue non conta due volte;
        i luoghi anche dall'originale."""
        if not n.get("it"):
            return self._nomi_testo(n["t"])
        return self._nomi_testo(n["it"]["t"]) | {w for w in self._nomi_testo(n["t"]) if w.startswith("@")}

    def _nomi_storia(self, st):
        if "_nm" in st:  # tenuti da raggruppa e dalla ricostruzione
            return set(st["_nm"])
        out = set()
        for nid in st["n"]:
            n = self.s["notizie"].get(nid)
            if n:
                out |= self._nomi_notizia(n)
        return out

    def _ricalcola_frequenze(self):
        tot = Counter()
        for d in self.s.get("freq", {}).values():
            tot.update(d)
        self._freq_tot = tot
        self._storie_tot = max(1, tot.get("#", 0))
        ora = iso(self.ora)  # in quante storie dello stato sta ogni nome
        storie = [st for st in self.s["storie"].values() if st.get("p", "") <= ora]
        self._ovunque = Counter(w for st in storie for w in st.get("_nm", []))
        self._minuscole = {w for st in storie for w in st.get("t", "").split() if w.islower()}

    def _aggiorna_frequenze(self):
        freq = self.s.setdefault("freq", {})
        oggi = freq.setdefault(giorno(self.ora), {})
        for sid in self.cambiate:
            if self.s["storie"][sid].get("_contata"):
                continue
            self.s["storie"][sid]["_contata"] = True
            oggi["#"] = oggi.get("#", 0) + 1
            for w in self._nomi_storia(self.s["storie"][sid]):
                oggi[w] = oggi.get(w, 0) + 1
        limite = giorno(self.ora - timedelta(days=self.par["nomi"]["giorni_rari"]))
        for g in [g for g in freq if g < limite]:
            del freq[g]
        self._ricalcola_frequenze()
        self._quanto_legano()

    def _quanto_legano(self):
        """Per ogni nome, quanto si somigliano fra loro le storie che lo citano: "Mercosur" o "Garlasco" tengono
        insieme una vicenda, "Trump" o "Bolzano" compaiono in fatti di ogni tipo. Da 0 a 1."""
        somme, ora = {}, iso(self.ora)
        for st in self.s["storie"].values():
            if st["p"] <= ora:
                v = da_b64(st["v"])
                for w in st.get("_nm", []):
                    if self._ovunque[w] >= self.par["nomi"]["lega_da"]:
                        somme[w] = somme[w] + v if w in somme else v
        lo, hi = self.par["nomi"]["lega_min"], self.par["nomi"]["lega_max"]
        for w, v in somme.items():
            k = self._ovunque[w]
            somme[w] = min(1.0, max(0.0, (float(v @ v - k) / (k * (k - 1)) - lo) / (hi - lo)))
        self._legano = somme

    def _firma(self, nodo):
        """Fino a 3 nomi o luoghi che tengono insieme il sotto-filone: in buona parte delle sue storie
        e poco altrove (quota delle storie che li citano, in tutto lo stato, che stanno qui)."""
        pf, storie = self.par["firma"], self.s["storie"]
        vs = nodo.get("_vs", [])
        conta = Counter(w for x in vs for w in (storie.get(x[0], {}).get("_nm") or self._nomi_testo(x[2])))
        punti = {}
        for w, k in conta.items():
            qui, sua = k / len(vs), k / max(k, self._ovunque.get(w, 0))
            if k > 1 and qui >= pf["quota"] and sua >= pf["sua"] and not w.startswith("@") and not w[0].isdigit():
                punti[w] = qui * sua
        nodo["_fk"] = sorted(punti, key=lambda w: (-punti[w], w))[:pf["max"]]

    def _filone_a_maggioranza(self, nodo):
        """Categoria e poi filone più frequenti fra le storie; a parità resta dov'è."""
        ora = self.s["nodi"][nodo["gen"]]
        if ora["tipo"] == "sotto":
            return
        storie = [st for x in nodo.get("_vs", []) if (st := self.s["storie"].get(x[0])) and st.get("_fil") in self.s["nodi"]]
        for campo, adesso in (("_cat", ora["gen"]), ("_fil", ora["id"])):
            conta = Counter(st[campo] for st in storie)
            if not conta:
                return
            scelto = max(conta, key=lambda c: (conta[c], c == adesso, c))
            storie = [st for st in storie if st[campo] == scelto]
        nodo["gen"] = scelto

    def peso(self, w):
        """1 per un nome raro, 0 per uno comune, in mezzo scende piano (punto 27)."""
        if w in self.comuni or w.lstrip("@") in self.comuni:
            return 0.0
        pn, f = self.par["nomi"], self._freq_tot.get(w, 0)
        lo, hi = pn["rari_max"], pn["comuni_min"]  # storie in giorni_rari: in numero, non in quota del totale
        p = 1.0 if f <= lo else max(0.0, (hi - f) / (hi - lo))
        return p * self._legano.get(w, 1) * (pn["peso_luoghi"] if w.startswith("@") else 1)

    def _rari(self, nomi):
        return {w for w in nomi if self.peso(w) >= 0.5 * (self.par["nomi"]["peso_luoghi"] if w.startswith("@") else 1)}

    def combina(self, cos, a, b, bonus=None):
        return float(self._combina(np.array([[cos]]), [a], [b], bonus)[0, 0])

    def _combina(self, cos, righe, colonne, bonus=None):
        """Coseno più i nomi in comune, pesati per rarità (punto 26); meno il malus se una delle due
        ha nomi rari e non c'è nessun nome in comune. Su tutta la matrice in una volta: righe e colonne sono
        gli insiemi di nomi."""
        pn = self.par["nomi"]
        # nella matrice servono solo i nomi che stanno in almeno due insiemi; gli altri dicono solo se c'è un nome raro
        conta = Counter(w for nomi in (righe if righe is colonne else [*righe, *colonne]) for w in nomi)
        voc = [w for w, k in conta.items() if k > 1]
        p = np.array([self.peso(w) for w in voc], np.float32)  # un nome comune (Ue, Italia) pesa 0: niente bonus
        proprio = np.array([not w.startswith("@") for w in voc], bool)
        rari = self._rari(conta)
        ra, rb = np.array([[bool(x & rari)] for x in righe]), np.array([bool(x & rari) for x in colonne])
        a, b = presenze(righe, voc), presenze(colonne, voc)
        malus = np.select([(a * ((p > 0) & proprio)) @ b.T > 0,
                           (ra | rb) & (a @ b.T == 0),
                           ~ra | ~rb],  # da una parte c'è solo il coseno: "Donna accoltellata, arrestato il compagno"
                          [0, pn["malus"], pn["malus_senza_nomi"]],
                          pn["malus_luoghi"])  # in comune solo luoghi o nomi comuni ("Brasile, il Pil" e "Brasile, il Pcc")
        return cos + (bonus or pn["bonus"]) * np.minimum((a * p) @ b.T, pn["bonus_max"]) - malus

    # --- passo 8: sotto-filoni ------------------------------------------------------------
    def _media(self, nodo):
        """Media non normalizzata dei vettori delle ultime storie: il prodotto con un vettore è la somiglianza
        media con quelle storie, il prodotto fra due medie quella fra due sotto-filoni. Una volta sola finché
        le storie non cambiano. Restituisce (media, numero di storie)."""
        vs = nodo.get("_vs", [])[-self.par["centro"]["ultime"]:]
        chiave = tuple((x[0], x[1][:16]) for x in vs)
        c = self._cache.get(nodo["id"])
        if not c or c[0] != chiave:
            c = self._cache[nodo["id"]] = (chiave, np.mean([da_b64(x[1]) for x in vs], axis=0), len(vs))
        return c[1:]

    def _nomi_nodo(self, nodo):
        """I nomi del sotto-filone che contano: quelli di una parte delle sue storie, non di una sola fra tante."""
        minimo = self.par["firma"]["quota_nomi"] * len(nodo.get("_vs", []))
        return {w for w, k in nodo.get("_nm", {}).items() if k >= minimo}

    def _punteggi(self, storie):
        """Per ogni storia, i sotto-filoni dal più vicino: somiglianza media con le ultime storie (non con il
        centro, che in un gruppo largo somiglia a tutto) più i nomi in comune, meno il malus per chi non porta la firma
        e uno che cresce a ogni raddoppio oltre la grandezza "grande", perché un gruppo largo attira."""
        attivi = [n for n in self.sotto_attivi() if n.get("_vs")]
        if not attivi or not storie:
            return [[] for _ in storie]
        cos = np.stack([da_b64(st["v"]) for st in storie]) @ np.stack([self._media(n)[0] for n in attivi]).T
        nomi = [self._nomi_storia(st) for st in storie]
        punti = self._combina(cos, nomi, [self._nomi_nodo(n) for n in attivi])
        ns = np.array([n["ns"] for n in attivi])
        punti = punti - self.par["firma"]["malus"] * ~in_comune(nomi, [n.get("_fk", []) for n in attivi]) \
            - self.par["assegna"]["malus_grande"] * np.log2(np.maximum(ns / self.par["fusioni"]["grande"], 1))
        punti = punti - self._freni(cos, [st.get("_cat") for st in storie], [self.categoria(n["id"]) for n in attivi])
        return [[(float(r[i]), attivi[i]) for i in np.argsort(-r)[:10]] for r in punti]

    def _freni(self, cos, righe, colonne):
        """I malus per categorie diverse (non vieta: una storia di giustizia può stare in una vicenda politica, chiede
        di più) e per testi troppo lontani: un nome in comune da solo non fa una vicenda."""
        pa = self.par["assegna"]
        return pa["malus_categoria"] * (np.array(righe, object)[:, None] != np.array(colonne, object)) + pa["malus_lontani"] * (cos < pa["cos_min"])

    def categoria(self, x):
        nodi = self.s["nodi"]
        while nodi[x].get("gen") in nodi:
            x = nodi[x]["gen"]
        return x

    def _parenti(self, a, b):
        nodi = self.s["nodi"]

        def antenati(x):
            out = set()
            while x:
                out.add(x)
                x = nodi.get(x, {}).get("gen")
            return out
        return a in antenati(b) or b in antenati(a)

    def assegna_sotto(self):
        pa = self.par["assegna"]
        storie = sorted((self.s["storie"][i] for i in self.cambiate), key=lambda st: st["p"])
        for st, punti in zip(storie, self._punteggi(storie)):
            vecchi = {x["id"] for x in st["s"] if x["m"] in ("sicura", "incerta")}
            nuovi = []
            if punti and punti[0][0] >= pa["sotto_incerta"]:
                p0, n0 = punti[0]
                nuovi.append({"id": n0["id"], "c": round(min(p0, 1), 3), "m": "sicura" if p0 >= pa["sotto_sicura"] else "incerta"})
                for p, n in punti[1:]:
                    if len(nuovi) >= pa["piu_filoni_max"] or p < pa["piu_filoni_min"]:
                        break
                    if any(self._parenti(n["id"], x["id"]) for x in nuovi):
                        continue
                    nuovi.append({"id": n["id"], "c": round(min(p, 1), 3), "m": "sicura" if p >= pa["sotto_sicura"] else "incerta"})
            if nuovi:
                st["s"] = nuovi
                st.pop("_viv", None)
                st.pop("_sc", None)
            elif not vecchi:
                st.setdefault("_viv", iso(self.ora))
                st["s"] = [{"id": st["_fil"], "c": round(punti[0][0], 3) if punti else 0, "m": "vivaio"}]
            for x in nuovi:
                self._entra(st, self.s["nodi"][x["id"]], x["id"] not in vecchi, x["m"])
            for vid in vecchi - {x["id"] for x in nuovi}:
                self._esce(st, vid)
        self._conta_filoni()

    def _entra(self, st, nodo, nuovo, modo):
        vs = nodo.setdefault("_vs", [])
        vs[:] = [x for x in vs if x[0] != st["id"]] + [[st["id"], st["v"], titolo_it(st, self.s["notizie"]), st["u"]]]
        vs.sort(key=lambda x: self.s["storie"].get(x[0], {}).get("p", ""))
        del vs[:-self.par["conserva"]["vettori_per_sotto"]]
        if nuovo:
            nodo["ns"] += 1
        nodo["ultima"] = max(nodo["ultima"] or st["u"], st["u"])
        nm = Counter(nodo.get("_nm", {}))
        nm.update(self._nomi_storia(st))
        nodo["_nm"] = dict(nm.most_common(30))
        self._ricalcola_centro(nodo)

    def _esce(self, st, nid):
        nodo = self.s["nodi"].get(nid)
        if not nodo:
            return
        nodo["_vs"] = [x for x in nodo.get("_vs", []) if x[0] != st["id"]]
        nodo["ns"] = max(0, nodo["ns"] - 1)
        self._ricalcola_centro(nodo)

    def _conta_filoni(self):
        conta = Counter(st.get("_fil") for st in self.s["storie"].values())
        for f, n in conta.items():
            if f in self.s["nodi"]:
                self.s["nodi"][f]["ns"] = n

    # --- vivaio -------------------------------------------------------------------------------
    def vivaio(self):
        """Prima i sotto-filoni esistenti, poi nascono sotto-filoni dai gruppi del vivaio (punti 29-30)."""
        pv = self.par["vivaio"]
        viv = [st for st in self.s["storie"].values() if st.get("_viv") and not st.get("_sc")]
        self._prova_esistenti(viv)
        viv = sorted((st for st in viv if st.get("_viv")), key=lambda x: x["p"])
        if viv:
            m = np.stack([da_b64(st["v"]) for st in viv])
            nomi = [self._nomi_storia(st) for st in viv]
            cat, cos = [st.get("_cat") for st in viv], m @ m.T
            sim = self._combina(cos, nomi, nomi) - self._freni(cos, cat, cat)
            for g in gruppi_medi(m, pv["gruppo"], sim):
                gruppo = [viv[i] for i in g]
                nucleo = sim[np.ix_(g, g)][np.triu_indices(len(g), 1)].max(initial=-1)  # le due storie più vicine
                if nucleo >= pv["coppia"] or gruppo[0]["nf"] >= pv["fonti"]:
                    self._nasce(gruppo, gen=Counter(x["_fil"] for x in gruppo).most_common(1)[0][0])
            self._prova_esistenti([st for st in viv if st.get("_viv")])  # anche nei sotto-filoni appena nati
        for st in self.s["storie"].values():
            if st.get("_viv") and not st.get("_sc") and (self.ora - da_iso(st["_viv"])).days >= pv["giorni"]:
                st["_sc"] = True
                st["s"] = [{"id": st["_fil"], "c": st["s"][0]["c"] if st["s"] else 0, "m": "sciolta"}]
                self.cambiate.add(st["id"])
        self.reg["vivaio"] = sum(1 for st in self.s["storie"].values() if st.get("_viv") and not st.get("_sc"))

    def _prova_esistenti(self, viv):
        pa = self.par["assegna"]
        for st, punti in zip(viv, self._punteggi(viv)):
            if punti and punti[0][0] >= pa["sotto_incerta"]:
                p0, n0 = punti[0]
                st.pop("_viv", None)
                st["s"] = [{"id": n0["id"], "c": round(min(p0, 1), 3), "m": "sicura" if p0 >= pa["sotto_sicura"] else "incerta"}]
                self._entra(st, n0, True, st["s"][0]["m"])
                self.cambiate.add(st["id"])

    def _nasce(self, gruppo, gen=None, figli=False):
        gen = gen or gruppo[0]["_fil"]
        nid = "n" + sha1(gruppo[0]["id"] + (gen if figli else ""), 10)
        nodo = self._nodo(nid, "sotto", "", gen)
        nodo["nato"] = iso(self.ora)
        self.s["nodi"][nid] = nodo
        vs = [da_b64(x["v"]) for x in gruppo]
        for k, st in enumerate(gruppo):
            if not figli:
                st.pop("_viv", None)
                st["s"] = []
            altri = [v for i, v in enumerate(vs) if i != k]  # fiducia senza la storia stessa (punto 33)
            p = round(float(np.dot(norm(np.mean(altri, axis=0)), vs[k])), 3) if altri else 1.0
            st["s"] = [x for x in st["s"] if x["id"] != nid] + [{"id": nid, "c": p, "m": "sicura"}]
            self._entra(st, nodo, True, "sicura")
            self.cambiate.add(st["id"])
        self._nomina(nodo)
        self.reg["sotto"]["figli" if figli else "nati"].append({"id": nid, "nome": nodo["nome"], "gen": gen, "storie": len(gruppo)})
        return nodo

    # --- figli (domenica) ---------------------------------------------------------------------
    def figli(self, forza=False):
        pf = self.par["figli"]
        oggi = giorno(self.ora)
        if not forza and (not pf["attivi"] or self.ora.weekday() != pf["giorno_settimana"] or self.s.get("figli_ultimo") == oggi):
            return
        self.s["figli_ultimo"] = oggi
        con_figli = {n["gen"] for n in self.s["nodi"].values() if n["tipo"] == "sotto"}
        for nodo in list(self.sotto_attivi()):
            vs = nodo.get("_vs", [])
            if nodo["id"] in con_figli or len(vs) < pf["min_storie"]:
                continue
            gruppi = gruppi_medi(np.stack([da_b64(x[1]) for x in vs]), pf["soglia"])
            grandi = [g for g in gruppi if len(g) >= pf["min_gruppo"]]
            if len(grandi) < pf["min_gruppi"]:
                continue
            for g in grandi:
                membri = [vs[i][0] for i in g]
                storie = [self.s["storie"][i] for i in membri if i in self.s["storie"]]
                if storie:
                    figlio = self._nasce(storie, gen=nodo["id"], figli=True)
                else:
                    figlio = self._nodo("n" + sha1(membri[0] + nodo["id"], 10), "sotto", "", nodo["id"])
                    self.s["nodi"][figlio["id"]] = figlio
                # storie uscite dallo stato del raccoglitore: l'app le ritrova con 'prime'
                figlio["prime"] = membri
                figlio["_vs"] = [vs[i] for i in g]
                figlio["ns"] = len(membri)
                date = [vs[i][3] for i in g if len(vs[i]) > 3]
                if date:
                    figlio["ultima"] = max(date)
                self._ricalcola_centro(figlio)
                self._nomina(figlio)

    # --- fusioni -----------------------------------------------------------------------------
    def fusioni(self):
        """Fusioni anche fra filoni e categorie diverse (punto 34), dalla coppia più vicina: resta il sotto-filone
        con più storie. Il freno sta sul gruppo che ne risulta e sulla coesione più alta delle due."""
        pf = self.par["fusioni"]
        limite = iso(self.ora - timedelta(days=pf["giorni"]))
        while True:
            attivi = [n for n in self.sotto_attivi() if n.get("_vs") and (n["ultima"] or "") >= limite]
            if len(attivi) < 2:
                return
            medie, k = zip(*map(self._media, attivi))
            legame, k = np.stack(medie) @ np.stack(medie).T, np.array(k, float)
            coes = np.array([self._coesione(n) for n in attivi])
            tot, q = k[:, None] + k, k * k * np.diag(legame)
            unita = (q[:, None] + q + 2 * k[:, None] * k * legame - tot) / (tot * (tot - 1))
            ns, firme = np.array([n["ns"] for n in attivi]), [n.get("_fk", []) for n in attivi]
            firma = in_comune(firme, firme)
            va_bene = (unita >= np.where(firma, pf["coesione_firma"], pf["coesione_min"])) \
                & (legame >= np.where(firma, pf["rapporto_firma"], pf["rapporto"]) * np.maximum(coes[:, None], coes)) \
                & (firma | (ns[:, None] + ns <= pf["grande"]))
            coppie = np.argwhere(np.triu(va_bene, 1))
            coppie = [(i, j) for i, j in coppie[np.argsort(-legame[tuple(coppie.T)])] if not self._parenti(attivi[i]["id"], attivi[j]["id"])]
            if not coppie:
                return
            self._fondi(*sorted((attivi[x] for x in coppie[0]), key=lambda n: (-n["ns"], n["nato"])))

    def _coesione(self, nodo):
        """Somiglianza media fra le storie dello stesso sotto-filone."""
        m, k = self._media(nodo)
        return float((k * (m @ m) - 1) / (k - 1)) if k > 1 else 1.0

    def _fondi(self, vecchio, giovane):
        nodi = self.s["nodi"]
        vecchio["alias"] = sorted(set(vecchio["alias"] + [giovane["id"]] + giovane["alias"]))
        vecchio["fuso_da"] = vecchio.get("fuso_da", []) + giovane.get("fuso_da", []) + [{"id": giovane["id"], "nome": giovane["nome"], "n": giovane["ns"],
                                                                                     "storie": [x[0] for x in giovane.get("_vs", [])]}]
        vecchio.pop("_nf", None)
        ids = {x[0] for x in vecchio.get("_vs", [])}
        vecchio["_vs"] = sorted(vecchio.get("_vs", []) + [x for x in giovane.get("_vs", []) if x[0] not in ids],
                                key=lambda x: self.s["storie"].get(x[0], {}).get("p", ""))[-self.par["conserva"]["vettori_per_sotto"]:]
        vecchio["ns"] += giovane["ns"]
        vecchio["ultima"] = max(filter(None, [vecchio["ultima"], giovane["ultima"]]), default=None)
        vecchio["prime"] = sorted(set(vecchio.get("prime", []) + giovane.get("prime", []))) or vecchio.get("prime")
        if not vecchio["prime"]:
            vecchio.pop("prime")
        nm = Counter(vecchio.get("_nm", {}))
        nm.update(giovane.get("_nm", {}))
        vecchio["_nm"] = dict(nm.most_common(30))
        self._ricalcola_centro(vecchio)
        for st in self.s["storie"].values():
            if any(x["id"] == giovane["id"] for x in st["s"]):
                visti, nuove = set(), []
                for x in st["s"]:
                    x = {**x, "id": vecchio["id"]} if x["id"] == giovane["id"] else x
                    if x["id"] not in visti:
                        visti.add(x["id"]); nuove.append(x)
                st["s"] = nuove
                self.cambiate.add(st["id"])
        for n in nodi.values():
            if n.get("gen") == giovane["id"]:
                n["gen"] = vecchio["id"]
        del nodi[giovane["id"]]
        self.reg["sotto"]["fusi"].append({"in": vecchio["id"], "da": giovane["id"], "nome": vecchio["nome"]})

    # --- nomi -------------------------------------------------------------------------------
    def nomi(self):
        for nodo in self.sotto_attivi():
            self._filone_a_maggioranza(nodo)
            segno = [x[0] for x in nodo.get("_vs", [])] + nodo.get("_fk", [])
            if self._nominati.get(nodo["id"]) != segno:  # solo se le storie o la firma sono cambiate
                self._nominati[nodo["id"]] = segno
                self._nomina(nodo)

    def _nomina(self, nodo):
        """Firma, bollettino, parole e, finché non è fisso, il nome a regole (punto 46): firma e tema, tema e luogo,
        firma di almeno due parole, altrimenti il titolo della storia più coperta. Mai il solo nome di un paese,
        mai un nome già preso da un altro sotto-filone."""
        vs = [x for x in nodo.get("_vs", []) if len(x) > 2 and x[2]]
        if not vs:
            nodo["nome"] = nodo["nome"] or "Senza nome"
            return
        pn, n, storie = self.par["nomi"], len(vs), self.s["storie"]
        temi, luoghi, forme = Counter(), Counter(), {}
        for x in vs:
            low = " " + senza_accenti(x[2].lower())
            temi.update(nome for nome, ps in self.temi if any(" " + p in low for p in ps))
            luoghi.update(set(self.luoghi.trova(x[2])) - {"ue"})
            for ws in self._gruppi(x[2]):
                propri = [w for w in ws if senza_accenti(w.lower()) not in self.comuni]  # "Caso De Gennaro": De Gennaro
                if propri:
                    forme.setdefault(senza_accenti(ws[-1].lower()), Counter())[" ".join(propri if len(propri) < 4 else propri[-1:])] += 1
        gen = self.s["nodi"].get(nodo.get("gen") or "", {})
        padre = set(parole(gen.get("nome", ""))) if gen.get("tipo") == "sotto" else set()
        minimo = max(min(n, 2), pn["quota_tema"] * n)
        ordine = [nome for nome, _ in self.temi]
        temi = sorted((t for t, k in temi.items() if k >= minimo and t not in padre), key=lambda t: (-temi[t], ordine.index(t)))
        luogo = max((c for c, k in luoghi.items() if k >= minimo), key=lambda c: (luoghi[c], c != "it"), default=None)
        firma = [max(forme[w], key=lambda f: (forme[w][f], len(f))) if w in forme else w.capitalize() for w in nodo.get("_fk", [])]
        giorni = {x[3][:10] for x in vs if len(x) > 3}
        serie = next((t for t in temi if t in self.ricorrenti), None) if len(giorni) >= pn["serie_giorni"] else None
        fisso = nodo.get("_nf") and bool(serie) == nodo.get("serie", False)
        nodo.update(firma=(firma + ([self.luoghi.nome(luogo)] if luogo not in (None, "it") else []))[:self.par["firma"]["max"]], serie=bool(serie))
        nodo["parole"] = list(dict.fromkeys(firma + [self.luoghi.nome(c) for c, k in luoghi.most_common(3) if k >= 2] + [t.lower() for t in temi[:2]]))[:6]
        if fisso:
            return
        tema = next((t for t in temi if senza_accenti(t.lower()) not in nodo.get("_fk", [])), None)
        prove = [serie]
        if padre:  # un figlio prende solo ciò che lo distingue dal genitore
            prove.append(tema)
        elif tema and firma:
            prove.append(f"{tema} {firma[0]}")
        elif tema and luogo:
            prove.append(f"{tema} {self.luoghi.preposizione(luogo)}")
        prove += [f for f in firma if " " in f] + [", ".join(firma[:2])] * (len(firma) > 1)
        c = self.centro(nodo)
        peso = lambda x: (any(w in senza_accenti(x[2].lower()) for w in nodo.get("_fk", [])), storie.get(x[0], {}).get("nf", 1), storie.get(x[0], {}).get("tl") == "it", float(c @ da_b64(x[1])))
        prove += [taglia(x[2], pn["max_caratteri"]) for x in sorted(vs, key=peso, reverse=True)]
        piatto = lambda x: senza_accenti((x or "").lower())
        presi = {piatto(x["nome"]) for x in self.sotto_attivi() if x is not nodo}
        nome = next((x for x in prove if x and piatto(x) not in presi), prove[-1])
        nodo["nome"] = nome[:1].upper() + nome[1:]
        nodo["_nf"] = n >= pn["fisso_dopo"]

    # --- tappe, legami, peso --------------------------------------------------------------------
    def racconta(self):
        """Il filo di ogni sotto-filone: tappe nel tempo, legami con gli altri, peso delle ultime ore."""
        for nodo in self.sotto_attivi():
            if nodo.get("_vs"):
                self._tappe(nodo)
                self._peso(nodo)
        self._legami()

    def _tappe(self, nodo):
        """Inizio, ultima storia e in mezzo quelle che aggiungono di più: diverse dalle tappe già scelte, lontane
        nel tempo, con più fonti. Quelle le cui storie non sono più nello stato restano fra le candidate."""
        pt, storie = self.par["tappe"], self.s["storie"]
        tutte = {x["id"]: x for x in nodo.get("tappe", [])}
        for x in nodo["_vs"]:
            st = storie.get(x[0])
            if st:
                tutte[x[0]] = {"id": x[0], "t": st["t"], "tl": st["tl"], "d": st["p"], "nf": st["nf"], **({"it": x[2]} if st["tl"] != "it" else {})}
        via = set(self.s.get("via", []))
        tutte = sorted((x for x in tutte.values() if x["id"] not in via), key=lambda x: (x["d"], x["id"]))
        nodo["tappe"] = []
        if not tutte:  # storie già uscite dallo stato prima che ci fossero le tappe
            return
        vett = {x[0]: da_b64(x[1]) for x in nodo["_vs"]}
        v = np.stack([vett.get(x["id"], np.zeros(384, np.float32)) for x in tutte])
        nuovo, t = 1 - v @ v.T, np.array([da_iso(x["d"]).timestamp() for x in tutte])
        lontano = abs(t[:, None] - t) / max(1.0, t[-1] - t[0])
        fonti = np.array([min(x["nf"], pt["fonti_piene"]) for x in tutte]) / pt["fonti_piene"]
        scelte = list(dict.fromkeys([0, len(tutte) - 1]))
        while len(scelte) < min(pt["max"], len(tutte)):
            diverso = nuovo[:, scelte].min(axis=1)
            punti = np.where(diverso >= pt["nuovo_min"], diverso + lontano[:, scelte].min(axis=1) + pt["peso_fonti"] * fonti, -1)
            punti[scelte] = -1
            if punti.max() < 0:
                break
            scelte.append(int(punti.argmax()))
        nodo["tappe"] = [tutte[i] for i in sorted(scelte)]

    def _peso(self, nodo):
        """Da 0 a 1: fonti, lingue e storie delle ultime ore, ognuna fino a un pieno."""
        pp, da = self.par["peso"], iso(self.ora - timedelta(hours=self.par["peso"]["ore"]))
        fresche = [st for x in nodo["_vs"] if (st := self.s["storie"].get(x[0])) and st["u"] >= da]
        ns = [n for st in fresche for i in st["n"] if (n := self.s["notizie"].get(i))]
        quanti = {"fonti": len({n["f"] for n in ns}), "lingue": len({n["l"] for n in ns}), "storie": len(fresche)}
        nodo["peso"] = round(sum(quota * min(1, quanti[k] / pieno) for k, (quota, pieno) in pp["voci"].items()), 3)

    def _legami(self):
        """Legami fra sotto-filoni con nomi in comune e storie vicine. Chi nasce mentre l'altro è già in corso, da una
        storia che gli somiglia, viene da quello (da, a); altrimenti sono collegati (con). La data è della storia ponte."""
        pl = self.par["legami"]
        nodi = [n for n in self.sotto_attivi() if n.get("tappe")]
        for n in nodi:
            n["legami"] = []
        if len(nodi) < 2:
            return
        medie = np.stack([self._media(n)[0] for n in nodi])
        nomi = [self._nomi_nodo(n) for n in nodi]
        voc = sorted({w for x in nomi for w in x if not w.startswith("@")})
        a = presenze(nomi, voc)
        vicini = medie @ medie.T
        punti = np.triu(np.where((vicini >= pl["somiglianza_min"]) & ((a * np.array([self.peso(w) for w in voc], np.float32)) @ a.T >= pl["nomi_min"]), vicini, 0), 1)
        coppie = np.argwhere(punti)
        for i, j in coppie[np.argsort(-punti[tuple(coppie.T)], kind="stable")]:
            prima, dopo = sorted((nodi[i], nodi[j]), key=lambda n: (n["tappe"][0]["d"], n["id"]))
            if self._parenti(prima["id"], dopo["id"]) or max(len(prima["legami"]), len(dopo["legami"])) >= pl["max"]:
                continue
            nascita = da_iso(dopo["tappe"][0]["d"])
            date = {x[0]: self.s["storie"].get(x[0], {}).get("p", x[3]) for n in (prima, dopo) for x in n["_vs"]}
            sim = np.stack([da_b64(x[1]) for x in prima["_vs"]]) @ np.stack([da_b64(x[1]) for x in dopo["_vs"]]).T
            primi = [k for k, x in enumerate(dopo["_vs"]) if da_iso(date[x[0]]) - nascita <= timedelta(days=pl["giorni_nascita"])]
            fonte = [k for k, x in enumerate(prima["_vs"]) if timedelta(0) <= nascita - da_iso(date[x[0]]) <= timedelta(days=pl["giorni_prima"])]
            nasce = fonte and primi and nascita - da_iso(prima["tappe"][0]["d"]) >= timedelta(days=pl["giorni_nascita"]) and sim[np.ix_(fonte, primi)].max() >= pl["ponte_min"]
            if nasce:
                ponte = prima["_vs"][fonte[int(sim[np.ix_(fonte, primi)].max(axis=1).argmax())]][0]
            else:
                k, h = divmod(int(sim.argmax()), sim.shape[1])
                ponte = max(prima["_vs"][k][0], dopo["_vs"][h][0], key=lambda x: date[x])
            prima["legami"].append({"id": dopo["id"], "tipo": "a" if nasce else "con", "d": date[ponte]})
            dopo["legami"].append({"id": prima["id"], "tipo": "da" if nasce else "con", "d": date[ponte]})

    # --- archivio -------------------------------------------------------------------------------
    def archivia(self):
        giorni = self.par["conserva"]["archivia_giorni"]
        for n in self.sotto_attivi():
            if n["ultima"] and (self.ora - da_iso(n["ultima"])).days >= giorni:
                n["stato"] = "archiviato"

    # --- ricostruzione -----------------------------------------------------------------------
    def ricostruisci(self, notizie=(), scarta=None):
        """Rifà il pregresso con le regole di adesso (punto 45 bis): toglie le non notizie, unisce le storie
        dello stesso fatto, ricalcola categoria e filone, poi rifà da zero i sotto-filoni a giri simulati.
        notizie: quelle pubblicate (testi e traduzioni delle storie più vecchie); scarta(notizia): motivo o None."""
        pr, fine = self.par["ricostruzione"], self.ora
        inizio = iso(fine - timedelta(days=pr["giorni"]))
        for n in notizie:  # solo per questo giro: pota_stato toglie poi quelle oltre i 7 giorni
            self.s["notizie"].setdefault(n["id"], n)
        tutte, storie, via = self.s["notizie"], self.s["storie"], self.s.setdefault("via", [])
        for st in list(storie.values()):
            ns = [tutte[i] for i in st["n"] if i in tutte]
            if st["p"] >= inizio and scarta and ns and all(scarta(n) for n in ns):
                del storie[st["id"]]
                via.append(st["id"])
                continue
            if ns:
                st["_nm"] = sorted(set().union(*map(self._nomi_notizia, ns)))
        self._unisci_storie([st for st in storie.values() if st["p"] >= inizio])
        self.cambiate = {sid for sid, st in storie.items() if st["p"] >= inizio}
        self.categoria_e_filone()
        self.filoni_paese()
        self.reg["senza_posto"] = []  # solo quelle del giro, non tutto il pregresso
        nodi = self.s["nodi"]
        tolti = [n for n in nodi.values() if n["tipo"] == "sotto" and (n["ultima"] or "") >= inizio]  # chi tace da prima resta com'è
        for n in tolti:
            del nodi[n["id"]]
        self.s["freq"], self.s["figli_ultimo"], self._cache = {}, None, {}
        ordine = sorted(storie.values(), key=lambda x: x["p"])
        for st in ordine:
            for k in ("_viv", "_sc", "_contata"):
                st.pop(k, None)
            vecchia = st["p"] < inizio
            st["s"] = [{"id": st["_fil"], "c": 0, "m": "sciolta"}] if vecchia else []
            if vecchia:
                st["_sc"] = True
        t = da_iso(inizio)
        while t < fine:
            self.ora = min(t + timedelta(hours=pr["ore_giro"]), fine)
            self.cambiate = {st["id"] for st in ordine if iso(t) <= st["p"] < iso(self.ora)}
            self._aggiorna_frequenze()
            self.assegna_sotto()
            self.vivaio()
            self.fusioni()
            self.figli()
            self.nomi()
            t = self.ora
        self.ora, self.cambiate = fine, set(storie)
        # le tappe di prima del pregresso passano al sotto-filone nuovo che ha più storie di quello vecchio
        di = {x[0]: n["id"] for n in self.sotto_attivi() for x in n.get("_vs", [])}
        for n in tolti:
            eredi = Counter(di[x[0]] for x in n.get("_vs", []) if x[0] in di)
            if eredi:
                erede = nodi[eredi.most_common(1)[0][0]]
                erede["tappe"] = erede.get("tappe", []) + [t for t in n.get("tappe", []) if t["d"] < inizio]
        self.s["ricostruito"] = pr["versione"]
        self.reg["ricostruito"] = {"versione": pr["versione"], "sotto": len(self.sotto_attivi()), "tolte_o_unite": len(via)}

    def _unisci_storie(self, elenco):
        """Storie dello stesso fatto nate separate (soglie del passo 6, fra storie invece che fra notizie):
        la più recente entra nella più vecchia, che prende notizie e fonti."""
        ps = self.par["storie"]
        elenco = sorted(elenco, key=lambda x: x["p"])
        if not elenco:
            return
        m = np.stack([da_b64(st["v"]) for st in elenco])
        tempi = np.array([da_iso(st["p"]).timestamp() for st in elenco])
        fine = np.array([da_iso(st["u"]).timestamp() for st in elenco])
        vive = np.ones(len(elenco), bool)
        minimo = ps["soglia_nomi"] - ps["bonus_nomi"] * self.par["nomi"]["bonus_max"]
        for i, st in enumerate(elenco):
            sim = m[:i] @ m[i]
            cand = np.flatnonzero(vive[:i] & (abs(tempi[i] - fine[:i]) < ps["finestra_ore"] * 3600) & (sim >= minimo))
            nomi, best, bs = self._nomi_storia(st), None, 0
            for j in cand:
                cos = float(sim[j])
                p = self.combina(cos, nomi, self._nomi_storia(elenco[j]), ps["bonus_nomi"])
                if (cos >= ps["soglia"] or p >= ps["soglia_nomi"]) and p > bs:
                    best, bs = j, p
            if best is None:
                continue
            a = elenco[best]
            pesi = np.array([len(a["n"]), len(st["n"])], float)
            m[best] = norm(pesi @ np.stack([m[best], m[i]]))
            a["n"] += [x for x in st["n"] if x not in a["n"]]
            a["v"], a["p"], a["u"] = b64(m[best]), min(a["p"], st["p"]), max(a["u"], st["u"])
            fine[best] = max(fine[best], fine[i])
            a["nf"] = len({self.s["notizie"][x]["f"] for x in a["n"] if x in self.s["notizie"]}) or max(a["nf"], st["nf"])
            a["_nm"] = sorted(set(a.get("_nm", [])) | set(st.get("_nm", [])))
            if a.get("tl") != "it" and st.get("tl") == "it":
                a["t"], a["tl"] = st["t"], "it"
            vive[i] = False
            del self.s["storie"][st["id"]]
            self.s["via"].append(st["id"])

    def misure(self):
        """Obiettivi della prova P2 bis, a ogni giro nel registro: grandezze, coesione, storie con più fonti."""
        sotto = [n for n in self.sotto_attivi() if n.get("_vs")]
        storie = self.s["storie"].values()
        coes = [self._coesione(n) for n in sotto if len(n["_vs"]) > 1]
        nomi = Counter(n["nome"] for n in sotto)
        ids = {n["id"] for n in sotto}
        poste = [(st, x["id"]) for st in storie for x in st["s"] if x["id"] in ids]
        self.reg["misure"] = {"sotto": len(sotto), "piu_grande": max((n["ns"] for n in sotto), default=0),
                              "da_due": sum(n["ns"] == 2 for n in sotto),
                              "poco_coesi": sum(c < self.par["fusioni"]["coesione_min"] for c in coes),
                              "coesione_media": round(float(np.mean(coes)), 3) if coes else None,
                              "storie_piu_fonti": round(sum(st["nf"] >= 2 for st in storie) / max(1, len(storie)), 4),
                              "tre_fonti": sum(st["nf"] >= 3 for st in storie),
                              "in_vicende": round(len({st["id"] for st, _ in poste}) / max(1, len(storie)), 4),
                              "nomi_ripetuti": sum(k > 1 for k in nomi.values()),
                              "categoria_diversa": round(sum(self.categoria(x) != st.get("_cat") for st, x in poste) / max(1, len(poste)), 4)}

    def esegui(self, nuove, vett, figli_forza=False):
        self.raggruppa(nuove, vett)
        self.categoria_e_filone()
        self.filoni_paese()
        self._aggiorna_frequenze()
        self.assegna_sotto()
        self.vivaio()
        self.fusioni()
        self.figli(figli_forza)
        self.nomi()
        self.racconta()
        self.archivia()
        self.misure()
        return self.cambiate


def gruppi_medi(m, soglia, sim=None):
    """Raggruppamento gerarchico a collegamento medio sulla somiglianza del coseno.
    Si fermano le unioni quando la somiglianza media fra gruppi scende sotto la soglia: per questo due elementi
    possono finire insieme solo se li collega una catena di coppie sopra la soglia, e si lavora isola per isola."""
    sim = (m @ m.T if sim is None else sim).astype(np.float64)
    np.fill_diagonal(sim, -np.inf)
    gruppi, restano = [], np.ones(len(sim), bool)
    for primo in range(len(sim)):
        if not restano[primo]:
            continue
        isola, bordo = [primo], [primo]
        restano[primo] = False
        while bordo:
            bordo = np.flatnonzero((sim[bordo] >= soglia).any(axis=0) & restano).tolist()
            restano[bordo] = False
            isola += bordo
        isola.sort()
        s, parti = sim[np.ix_(isola, isola)], [[i] for i in isola]
        while len(parti) > 1:
            a, b = sorted(divmod(int(np.argmax(s)), len(parti)))
            if s[a, b] < soglia:
                break
            na, nb = len(parti[a]), len(parti[b])
            s[a] = s[:, a] = (s[a] * na + s[b] * nb) / (na + nb)
            s[a, a] = -np.inf
            s = np.delete(np.delete(s, b, 0), b, 1)
            parti[a] += parti.pop(b)
        gruppi += parti
    return sorted(gruppi)
