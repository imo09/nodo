"""Prova di modelli alternativi per la somiglianza e per la traduzione (blocco 6 della 0.3).
Non cambia nulla del raccoglitore: legge i dati pubblicati e scrive in una cartella di lavoro.

  python raccoglitore/strumenti/prova_modelli.py coppie --dati DIR --lavoro DIR     coppie da etichettare, proposte da tutti i modelli
  python raccoglitore/strumenti/prova_modelli.py vettori --dati DIR --lavoro DIR    misure sulle coppie e sui filoni etichettati
  python raccoglitore/strumenti/prova_modelli.py traduci --dati DIR --lavoro DIR    traduzioni alla cieca, da votare
  python raccoglitore/strumenti/prova_modelli.py voti --lavoro DIR                  riepilogo dei voti
  python raccoglitore/strumenti/prova_modelli.py tempi --lavoro DIR                 durata per un giro medio

Etichette e voti in strumenti/prova-modelli/. Servono i pacchetti di requirements-giro.txt."""
import argparse, json, pathlib, random, sys, time
from collections import Counter
from datetime import timedelta

import numpy as np

QUI = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(QUI.parent))
from scia_raccoglitore.luoghi import Luoghi  # noqa: E402
from scia_raccoglitore.modelli import MODELLI_TRADUZIONE, MODELLO_VETTORI, TraduttoreVero  # noqa: E402
from scia_raccoglitore.motore import Motore, Prototipi  # noqa: E402
from scia_raccoglitore.util import configurazione, da_iso, leggi_json, senza_accenti  # noqa: E402

ETICHETTE = QUI / "prova-modelli"
# nome: (modello, testo da premettere come chiede la scheda del modello)
VETTORI = {
    "attuale": (MODELLO_VETTORI, ""),
    "e5-small": ("intfloat/multilingual-e5-small", "query: "),
    "gte-base": ("Alibaba-NLP/gte-multilingual-base", ""),
    "harrier-270m": ("microsoft/harrier-oss-v1-270m", "Instruct: Retrieve semantically similar text\nQuery: "),
}
# stessi modelli misurati anche accorciati: (nome in VETTORI, dimensioni tenute)
ACCORCIATI = {"harrier-270m a 384": ("harrier-270m", 384)}
OPUS_GRANDE = "Helsinki-NLP/opus-mt-tc-bible-big-deu_eng_fra_por_spa-itc"
HY_MT = "tencent/Hy-MT3-1.8B"
LINGUE = ("en", "fr", "es", "de")
SEME = 6


class Codificatore:
    """Stessa interfaccia di modelli.Vettori, per un modello qualsiasi."""

    def __init__(self, nome):
        from sentence_transformers import SentenceTransformer
        nome, dimensioni = ACCORCIATI.get(nome, (nome, None))
        modello, self.prima = VETTORI[nome]
        self.m = SentenceTransformer(modello, device="cpu", model_kwargs={"dtype": "float32"}, truncate_dim=dimensioni)
        self.m.max_seq_length = min(self.m.max_seq_length or 256, 256)

    def codifica(self, testi):
        return np.asarray(self.m.encode([self.prima + t for t in testi], batch_size=32, normalize_embeddings=True,
                                        show_progress_bar=False), dtype=np.float32)


class OpusGrande(TraduttoreVero):
    """Un solo modello per le quattro lingue: la lingua d'arrivo si indica nel testo."""

    def _modello(self, lingua):
        if not self.cache:
            from transformers import MarianMTModel, MarianTokenizer
            self.cache["m"] = (MarianTokenizer.from_pretrained(OPUS_GRANDE), MarianMTModel.from_pretrained(OPUS_GRANDE))
        return self.cache["m"]

    def traduci(self, testi, lingua):
        return super().traduci([">>ita<< " + t for t in testi], lingua)


class HyMt:
    def __init__(self):
        import torch
        from transformers import AutoModelForCausalLM, AutoTokenizer
        self.tok = AutoTokenizer.from_pretrained(HY_MT, padding_side="left")
        self.m = AutoModelForCausalLM.from_pretrained(HY_MT, dtype=torch.bfloat16)

    def traduci(self, testi, lingua):
        out = []
        for i in range(0, len(testi), 8):
            richieste = [[{"role": "user", "content": "Translate the following text into Italian. Note that you should only output the "
                           f"translated result without any additional explanation:\n\n{t}"}] for t in testi[i:i + 8]]
            b = self.tok.apply_chat_template(richieste, add_generation_prompt=True, padding=True, return_tensors="pt", return_dict=True)
            b.pop("token_type_ids", None)
            g = self.m.generate(**b, max_new_tokens=200, do_sample=False)
            out += [x.strip() for x in self.tok.batch_decode(g[:, b["input_ids"].shape[1]:], skip_special_tokens=True)]
        return out


TRADUTTORI = {"attuale": TraduttoreVero, "opus-grande": OpusGrande, "hy-mt3": HyMt}


def testo(n):
    return f"{n['t']}. {n['e']}"


def notizie(dati):
    out = {}
    for p in sorted((pathlib.Path(dati) / "giorni").glob("*.json")):
        out.update({n["id"]: n for n in leggi_json(p)["notizie"]})
    return out


def salva_righe(p, righe):
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text("[\n" + ",\n".join(json.dumps(r, ensure_ascii=False) for r in righe) + "\n]\n", "utf-8")


# --- somiglianza ---------------------------------------------------------------
def coppie(x):
    """200 coppie: per ogni modello i vicini di notizie estratte a caso (entro 36 ore e nei 30 giorni), più coppie
    con un nome raro in comune e coppie a caso. L'origine è nel campo "da", da non guardare mentre si etichetta."""
    tutte = notizie(x.dati)
    ids = sorted(tutte)
    rnd, scelte = random.Random(SEME), {}
    quando = {i: da_iso(tutte[i]["d"]) for i in ids}
    ore = np.array([quando[i].timestamp() / 3600 for i in ids])
    fonte = np.array([tutte[i]["f"] for i in ids])

    def aggiungi(a, b, da):
        k = tuple(sorted((a, b)))
        if a == b or k in scelte or tutte[a]["t"] == tutte[b]["t"]:
            return False
        scelte[k] = da
        return True

    for nome in VETTORI:
        p = pathlib.Path(x.lavoro) / f"vettori-{nome}.npy"
        if not p.exists():
            p.parent.mkdir(parents=True, exist_ok=True)
            np.save(p, Codificatore(nome).codifica([testo(tutte[i]) for i in ids]))
        m = np.load(p)
        for tipo, quante in (("vicine", 22), ("lontane", 20)):
            while quante:
                a = rnd.randrange(len(ids))
                s = m @ m[a]
                dt = abs(ore - ore[a])
                s[(dt > 36) | (fonte == fonte[a]) if tipo == "vicine" else dt <= 36] = -9
                s[a] = -9
                b = int(np.argsort(-s)[rnd.randrange(2 if tipo == "vicine" else 4)])
                quante -= s[b] > -9 and aggiungi(ids[a], ids[b], f"{nome} {tipo}")
    mot = motore_nomi(tutte)
    per_nome = {}
    for i in ids:
        for w in mot._nomi_notizia(tutte[i]):
            per_nome.setdefault(w, []).append(i)
    rari = sorted(w for w, v in per_nome.items() if 2 <= len(v) <= 12 and not w.startswith("@"))
    while len(scelte) < 190:
        aggiungi(*rnd.sample(per_nome[rnd.choice(rari)], 2), "nome raro")
    while len(scelte) < 200:
        aggiungi(*rnd.sample(ids, 2), "a caso")
    righe = [{"da": da, **{k: {c: tutte[i][c] for c in ("id", "f", "l", "d", "t", "e", "it") if c in tutte[i]} for k, i in zip("ab", ab)}}
             for ab, da in scelte.items()]
    rnd.shuffle(righe)
    salva_righe(pathlib.Path(x.lavoro) / "coppie.json", righe)


def motore_nomi(tutte):
    """Il motore senza stato, solo per i nomi e per il punteggio combinato; frequenze riportate a giorni_rari.
    Quanto un nome lega le storie (_legano) dipende dai vettori: qui è 1 per tutti, uguale per ogni modello."""
    m = Motore.__new__(Motore)
    m.par, m.luoghi = configurazione("parametri.json"), Luoghi(configurazione("luoghi.json"))
    m.comuni = {senza_accenti(w.lower()) for w in m.par["nomi"]["comuni"]}
    m._ovunque, m._legano = Counter(), {}
    m._minuscole = {w for n in tutte.values() for w in (n.get("it") or n)["t"].split() if w.islower()}
    m._ovunque = Counter(w for n in tutte.values() for w in m._nomi_notizia(n))
    conta = Counter(w for n in tutte.values() for w in m._nomi_notizia(n))
    m._freq_tot = {w: k * m.par["nomi"]["giorni_rari"] / 30 for w, k in conta.items()}
    return m


def soglia_migliore(p, y):
    """Soglia con F1 più alto: (F1, soglia)."""
    return max((2 * (y & (p >= s)).sum() / ((p >= s).sum() + y.sum()), s) for s in np.unique(p))


def misura(p, y):
    """Area sotto la curva, e precisione e richiamo con la soglia scelta sull'altra metà delle coppie (100 divisioni)."""
    auc = np.mean([(a > b) + (a == b) / 2 for a in p[y] for b in p[~y]])
    rnd, pr = np.random.default_rng(SEME), []
    for _ in range(100):
        k = rnd.permutation(len(p))
        for a, b in ((k[::2], k[1::2]), (k[1::2], k[::2])):
            q = p[b] >= soglia_migliore(p[a], y[a])[1]
            pr.append(((q & y[b]).sum(), q.sum(), y[b].sum()))
    g, q, v = np.sum(pr, axis=0)
    return {"auc": auc, "precisione": g / q, "richiamo": g / v, "soglia": soglia_migliore(p, y)[1]}


def differenza(p, q, y):
    """Intervallo al 95% di AUC(p) - AUC(q) ricampionando le coppie: se contiene lo zero la differenza non è sicura."""
    rnd, d = np.random.default_rng(SEME), []
    auc = lambda s, v: np.mean(np.sign(s[v][:, None] - s[~v][None]) / 2 + 0.5)  # noqa: E731
    for _ in range(2000):
        k = rnd.integers(0, len(y), len(y))
        if 0 < y[k].sum() < len(k):
            d.append(auc(p[k], y[k]) - auc(q[k], y[k]))
    return [float(v) for v in np.percentile(d, (2.5, 97.5))]


def vettori(x):
    # i bollettini ricorrenti ("serie": borsa, gas, notiziari) si somigliano sempre e avranno una regola loro: fuori dalle misure
    cp, fl = [c for c in leggi_json(ETICHETTE / "coppie.json") if c["et"] != "serie"], leggi_json(ETICHETTE / "filoni.json")
    base, par, mot = configurazione("albero-base.json"), configurazione("parametri.json"), motore_nomi(notizie(x.dati))
    et = np.array([c["et"] for c in cp])
    entro = np.array([abs(da_iso(c["a"]["d"]) - da_iso(c["b"]["d"])) < timedelta(hours=36) for c in cp])
    lingue = np.array([c["a"]["l"] != c["b"]["l"] for c in cp])
    nomi = [(mot._nomi_notizia(c["a"]), mot._nomi_notizia(c["b"])) for c in cp]
    buone = [n for n in fl if n["giusto"] != ["x"]]
    out, giusti, cos_di, spread0 = {}, {}, {}, None
    for nome in [*VETTORI, *ACCORCIATI]:
        cod = Codificatore(nome)
        va, vb = (cod.codifica([testo(c[k]) for c in cp]) for k in "ab")
        cos = (va * vb).sum(1)
        vf, proto = cod.codifica([testo(n) for n in buone]), Prototipi(base, cod)
        sim = vf @ proto.mat.T
        spread = float(sim.std(axis=1).mean())
        spread0 = spread0 or spread
        k = spread / spread0  # i pesi fissi (nomi, elenchi, sezione) valgono per la scala del modello attuale
        storia, comb = (np.array([mot.combina(c / k, *n, b) for c, n in zip(cos, nomi)]) for b in (par["storie"]["bonus_nomi"], None))
        pa = {**par["assegna"], "peso_sezione": par["assegna"]["peso_sezione"] * k, "bonus_elenchi": par["assegna"]["bonus_elenchi"] * k}
        cat, fil = [], []
        for n, v in zip(buone, vf):
            c, f, _ = proto.assegna(v, testo(n), [n["sez"]], pa, mot.luoghi.trova(testo(n)))
            cat.append(c in {g.split(".")[0] for g in n["giusto"]})
            fil.append(any(f == g or "." not in g and c == g for g in n["giusto"]))
        giusti[nome] = {"categoria": np.array(cat), "filone": np.array(fil)}
        out[nome] = {"dimensioni": int(va.shape[1]), "scala": k,
                     "stesso_fatto": misura(cos[entro], (et == "fatto")[entro]), "stesso_fatto_nomi": misura(storia[entro], (et == "fatto")[entro]),
                     "vicenda": misura(cos, et != "altro"), "vicenda_nomi": misura(comb, et != "altro"),
                     "vicenda_altra_lingua": misura(cos[lingue], (et != "altro")[lingue]),
                     "categoria": np.mean(cat), "filone": np.mean(fil)}
        cos_di[nome] = cos
        out[nome]["fatto_differenza"] = differenza(cos[entro], cos_di["attuale"][entro], (et == "fatto")[entro])
        out[nome]["vicenda_differenza"] = differenza(cos, cos_di["attuale"], et != "altro")
        # differenza dal modello attuale: quante giuste in più e in meno
        out[nome]["filone_piu_meno"] = [int((giusti[nome]["filone"] & ~giusti["attuale"]["filone"]).sum()),
                                        int((~giusti[nome]["filone"] & giusti["attuale"]["filone"]).sum())]
        print(nome, json.dumps(out[nome], default=lambda v: round(float(v), 3)), flush=True)
    (pathlib.Path(x.lavoro) / "misure-vettori.json").write_text(json.dumps(out, indent=1, default=lambda v: round(float(v), 4)), "utf-8")


# --- traduzione ----------------------------------------------------------------
def traduci(x):
    """100 titoli per lingua. Le traduzioni di ogni titolo sono in ordine casuale; la chiave sta in un altro file."""
    tutte, rnd = notizie(x.dati), random.Random(SEME)
    lav = pathlib.Path(x.lavoro)
    campione = [n for l in LINGUE for n in rnd.sample(sorted((n for n in tutte.values() if n["l"] == l), key=lambda n: n["id"]), 100)]
    trad = {}
    for nome in TRADUTTORI:
        p = lav / f"traduzioni-{nome}.json"
        if not p.exists():
            t, out = TRADUTTORI[nome](), []
            for l in LINGUE:
                out += t.traduci([n["t"] for n in campione if n["l"] == l], l)
            salva_righe(p, out)
        trad[nome] = leggi_json(p)
    righe, chiave = [], []
    for i, n in enumerate(campione):
        ordine = rnd.sample(sorted(TRADUTTORI), len(TRADUTTORI))
        chiave.append(ordine)
        righe.append({"id": n["id"], "l": n["l"], "t": n["t"], "trad": [trad[k][i] for k in ordine]})
    salva_righe(lav / "titoli.json", righe)
    salva_righe(lav / "titoli-chiave.json", chiave)


def voti(x):
    v = leggi_json(ETICHETTE / "traduzioni.json")
    for l in LINGUE + ("tutte",):
        for nome in TRADUTTORI:
            p = np.array([r["voti"][nome] for r in v if l in (r["l"], "tutte")])
            print(l, nome, f"media {p.mean():.2f}", *(f"voto {k}: {(p == k).sum()}" for k in (3, 2, 1)))


# --- tempi ---------------------------------------------------------------------
def tempi(x):
    """Un giro medio di dicembre 2026 (4 al giorno): 200 notizie da codificare più i prototipi, 56 da tradurre (titolo ed estratto)."""
    fl = leggi_json(ETICHETTE / "filoni.json")
    straniere = {l: [n for n in fl if n["l"] == l] for l in LINGUE}
    out = {}
    for nome in VETTORI:
        t = time.time(); cod = Codificatore(nome); carica = time.time() - t
        t = time.time(); Prototipi(configurazione("albero-base.json"), cod); proto = time.time() - t
        t = time.time(); cod.codifica([testo(n) for n in fl]); lavoro = time.time() - t
        out["vettori " + nome] = [carica, proto, lavoro]
        print("vettori", nome, *(f"{v:.2f}" for v in out["vettori " + nome]), flush=True)
    for nome, T in TRADUTTORI.items():
        t = time.time(); tr = T()
        for l in LINGUE:
            tr.traduci(["prova"], l)
        carica = time.time() - t
        t = time.time()
        for l, quante in zip(LINGUE, (19, 9, 25, 3)):
            ns = straniere[l][:quante]
            tr.traduci([n["t"] for n in ns] + [n["e"] for n in ns if n["e"]], l)
        out["traduzione " + nome] = [carica, time.time() - t]
        print("traduzione", nome, *(f"{v:.2f}" for v in out["traduzione " + nome]), flush=True)
    pathlib.Path(x.lavoro).mkdir(parents=True, exist_ok=True)
    (pathlib.Path(x.lavoro) / "tempi.json").write_text(json.dumps(out, indent=1), "utf-8")


if __name__ == "__main__":
    a = argparse.ArgumentParser()
    a.add_argument("cosa", choices=["coppie", "vettori", "traduci", "voti", "tempi"])
    a.add_argument("--dati")
    a.add_argument("--lavoro", default="lavoro")
    x = a.parse_args()
    {"coppie": coppie, "vettori": vettori, "traduci": traduci, "voti": voti, "tempi": tempi}[x.cosa](x)
