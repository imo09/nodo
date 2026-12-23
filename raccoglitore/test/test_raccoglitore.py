"""Test del raccoglitore con feed finti e modelli di prova (python -m pytest raccoglitore/test)."""
import csv, json, pathlib, shutil, sys
from datetime import datetime, timedelta, timezone

import numpy as np
import pytest

QUI = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(QUI.parent))
sys.path.insert(0, str(QUI))

from scia_raccoglitore import giro, modelli, prove  # noqa: E402
from scia_raccoglitore.leggi import LettoreFile, pulisci_url, voci  # noqa: E402
from scia_raccoglitore.motore import Motore, gruppi_medi  # noqa: E402
from scia_raccoglitore.util import b64, configurazione, da_b64, da_iso, iso, nomi_maiuscoli, taglia  # noqa: E402
import simula  # noqa: E402

PAR = configurazione("parametri.json")
ORA = datetime(2026, 11, 27, 12, 0, tzinfo=timezone.utc)
VETT, TRAD = modelli.crea("prova", QUI / "modello-prova.json")


@pytest.fixture(scope="module")
def sim(tmp_path_factory):
    d = tmp_path_factory.mktemp("sim")
    registri = simula.simula(d)
    return d, registri


def _carica(d):
    notizie, storie = {}, {}
    for p in sorted((d / "dati" / "giorni").glob("*.json")) + sorted((d / "dati" / "ore").glob("*.json")):
        x = json.loads(p.read_text("utf-8"))
        notizie.update({n["id"]: n for n in x["notizie"]})
        storie.update({s["id"]: s for s in x["storie"]})
    nodi = {n["id"]: n for f in ("albero", "albero-vecchie") for n in json.loads((d / "dati" / f"{f}.json").read_text("utf-8"))["nodi"]}
    return notizie, storie, nodi


# --- normalizzazione --------------------------------------------------------------
def test_url_senza_tracciamento():
    u = pulisci_url("https://x.it/a/b.html?id=3&utm_source=rss&fbclid=zz#c", PAR["normalizza"]["parametri_tracciamento"])
    assert u == "https://x.it/a/b.html?id=3"


def test_estratto_tagliato_a_fine_parola():
    t = taglia("parola " * 60, 280)
    assert len(t) <= 281 and t.endswith("…") and not t[:-1].endswith(" ")


def test_voci_google_news_senza_testata():
    fonti = json.loads((QUI / "feed" / "fonti-prova.json").read_text("utf-8"))["fonti"]
    rsi = next(f for f in fonti if f["id"] == "rsi")
    cont = (QUI / "feed" / "rsi.xml").read_bytes()
    vs = voci(cont, rsi, rsi["feed"][0], ORA, PAR)
    assert vs and all("RSI Radiotelevisione" not in v["t"] for v in vs)
    assert all(v["e"] == "" for v in vs)  # l'estratto ripeteva il titolo


def test_voci_atom_rdf_e_date_utc():
    fonti = {f["id"]: f for f in json.loads((QUI / "feed" / "fonti-prova.json").read_text("utf-8"))["fonti"]}
    for fid, file in (("euronews", "euronews.atom"), ("dw", "dw.xml")):
        vs = voci((QUI / "feed" / file).read_bytes(), fonti[fid], fonti[fid]["feed"][0], ORA, PAR)
        assert vs and all(v["d"].endswith("Z") and v["l"] == fonti[fid]["lingue"][0] for v in vs)
        assert all("utm_" not in v["u"] for v in vs)


def test_nomi_maiuscoli():
    assert "Levante" in nomi_maiuscoli("Rinviata l'udienza per il porto di Levante")
    assert "Porto di Levante" in nomi_maiuscoli("Porto di Levante rinviata", inizio=True)


# --- giro completo sui feed finti --------------------------------------------------
def test_scarti(sim):
    _, registri = sim
    sc = {k: sum(r["notizie"]["scartate"][k] for r in registri) for k in ("percorso", "fuori_tema")}
    assert sc["percorso"] >= 3          # opinione, sport, diretta
    # fuori tema solo il cinema: nessuna notizia seria, e gli esempi finiscono nel registro
    assert sc["fuori_tema"] == 1
    assert [t for r in registri for t in r["esempi_scarti"].get("fuori_tema", [])] == ["Festival de cinéma : le film italien primé"]
    notizie, _, _ = _carica(sim[0])
    titoli = " ".join(n["t"] for n in notizie.values())
    for parola in ("Juventus", "Champions", "cinéma", "commento", "Live"):
        assert parola not in titoli


def test_stesso_fatto_in_quattro_lingue(sim):
    notizie, storie, _ = _carica(sim[0])
    st = next(s for s in storie.values() if "terza udienza" in s["t"])
    lingue = {notizie[i]["l"] for i in st["n"]}
    assert lingue == {"it", "de", "en", "fr"} and st["nf"] == 4 and st["tl"] == "it"


def test_traduzioni_segnalate(sim):
    notizie, _, _ = _carica(sim[0])
    estere = [n for n in notizie.values() if n["l"] != "it"]
    assert estere and all(n.get("it", {}).get("t") for n in estere)
    assert all("it" not in n for n in notizie.values() if n["l"] == "it")


def test_sotto_filoni_senza_stati(sim):
    _, storie, nodi = _carica(sim[0])
    sotto = [n for n in nodi.values() if n["tipo"] == "sotto"]
    assert all(n.get("stato", "attivo") in ("attivo", "archiviato") for n in nodi.values())
    assert all(not ({"chiuso_il", "riaperto_il", "ch"} & set(n)) for n in nodi.values())
    assert all("ch" not in s for s in storie.values())


def test_storia_incerta_e_vivaio(sim):
    _, storie, _ = _carica(sim[0])
    modi = {x["m"] for s in storie.values() for x in s["s"]}
    assert {"sicura", "incerta"} <= modi  # "sciolta" in test_vivaio_coppia_e_tre_fonti: qui nessuna aspetta tanto
    assert any(x["m"] == "vivaio" for s in storie.values() for x in s["s"])


def test_formati_sezione_f(sim):
    d = sim[0] / "dati"
    ind = json.loads((d / "indice.json").read_text("utf-8"))
    assert set(ind) >= {"v", "giro", "ore", "giorni", "albero", "albero_vecchie", "fonti"}
    assert len((d / "indice.json").read_bytes()) < 20000
    for e in ind["ore"] + ind["giorni"]:
        assert len(e["sha"]) == 12
    vecchie = json.loads((d / "albero-vecchie.json").read_text("utf-8"))["nodi"]
    limite = iso(da_iso(ind["giro"]) - timedelta(days=PAR["conserva"]["ferme_giorni"]))
    assert vecchie and all(n["tipo"] == "sotto" and n["ultima"] < limite for n in vecchie)
    assert all(n["tipo"] != "sotto" or n["ultima"] >= limite for n in json.loads((d / "albero.json").read_text("utf-8"))["nodi"])
    notizie, storie, nodi = _carica(sim[0])
    for n in notizie.values():
        assert set(n) <= {"id", "f", "l", "u", "t", "e", "it", "d"} and len(n["e"]) <= 281
    for s in storie.values():
        assert set(s) <= {"id", "t", "tl", "n", "nf", "p", "u", "s", "cf", "dove"}
        assert len(da_b64(json.loads((d / "vettori" / f"{s['p'][:10]}.json").read_text("utf-8"))[s["id"]])) == modelli.DIM
        for x in s["s"]:
            assert x["m"] in ("sicura", "incerta", "vivaio", "sciolta") and x["id"] in nodi
    for n in nodi.values():
        assert n["tipo"] in ("categoria", "filone", "sotto")
        assert not any(k.startswith("_") for k in n)
    giro_ = json.loads((d / "giro.json").read_text("utf-8"))
    assert {"ora", "fonti", "notizie", "storie", "sotto", "durata_s"} <= set(giro_)
    assert len(nodi) >= 9 + 40


def test_ogni_storia_in_un_solo_giorno(sim):
    giorni = [json.loads(p.read_text("utf-8")) for p in sorted((sim[0] / "dati" / "giorni").glob("*.json"))]
    ids = [s["id"] for g in giorni for s in g["storie"]]
    assert len(ids) == len(set(ids)) > 0


def test_dopo_la_ricostruzione(sim, tmp_path):
    """Il pregresso si aggiorna nei pezzi già pubblicati, i vettori di prima spariscono e l'indice lo dice all'app."""
    shutil.copytree(sim[0], tmp_path, dirs_exist_ok=True)
    d, sp = tmp_path / "dati", tmp_path / "stato" / "stato.json"
    stato = json.loads(sp.read_text("utf-8"))
    sp.write_text(json.dumps({**stato, "ricostruito": 0}), "utf-8")
    (d / "vettori" / "2020-01-01.json").write_text('{"vecchia": "AA=="}', "utf-8")
    giro.esegui(d, tmp_path / "stato", feed_cartella=QUI / "feed", fonti_file=QUI / "feed" / "fonti-prova.json",
                ora=simula.FINE + timedelta(minutes=15), simula=True, vettori=VETT, traduttore=TRAD)
    stato, ind = (json.loads(p.read_text("utf-8")) for p in (sp, d / "indice.json"))
    assert ind["ricostruito"] == PAR["ricostruzione"]["versione"] and "2020-01-01" not in [x["id"] for x in ind["vettori"]]
    pubblicate = {s["id"]: s for p in (d / "giorni").glob("*.json") for s in json.loads(p.read_text("utf-8"))["storie"]}
    assert set(stato["storie"]) <= set(pubblicate) and not set(stato["via"]) & set(pubblicate)
    assert all(pubblicate[i]["s"] == s["s"] for i, s in stato["storie"].items())


def test_dati_di_prima_dei_vettori_a_parte(sim, tmp_path):
    """Senza cartella vettori il giro riscrive i pezzi pubblicati e la crea per tutte le storie, senza rifare le vicende."""
    shutil.copytree(sim[0], tmp_path, dirs_exist_ok=True)
    d, sp = tmp_path / "dati", tmp_path / "stato" / "stato.json"
    stato = json.loads(sp.read_text("utf-8"))
    prima = {n for n, x in stato["nodi"].items() if x["tipo"] == "sotto"}
    sp.write_text(json.dumps({**stato, "viste": {}}), "utf-8")  # le notizie recenti tornano nuove: il giro ha storie da scrivere
    shutil.rmtree(d / "vettori")
    vecchio = min((d / "giorni").glob("*.json"))
    pezzo = json.loads(vecchio.read_text("utf-8"))
    vecchio.write_text(json.dumps({**pezzo, "storie": [{**s, "v": "AA=="} for s in pezzo["storie"]]}), "utf-8")
    giro.esegui(d, tmp_path / "stato", feed_cartella=QUI / "feed", fonti_file=QUI / "feed" / "fonti-prova.json",
                ora=simula.FINE + timedelta(minutes=15), simula=True, vettori=VETT, traduttore=TRAD)
    stato = json.loads(sp.read_text("utf-8"))
    assert {i for p in (d / "vettori").glob("*.json") for i in json.loads(p.read_text("utf-8"))} == set(stato["storie"])
    assert '"v":' not in vecchio.read_text("utf-8") and prima <= set(stato["nodi"])


def test_fonte_che_fallisce_non_ferma_il_giro(tmp_path):
    fonti = json.loads((QUI / "feed" / "fonti-prova.json").read_text("utf-8"))
    fonti["fonti"][2]["feed"] = [{"url": "prova:non-esiste.xml", "lingua": "en", "sezione": ""}]
    fp = tmp_path / "fonti.json"
    fp.write_text(json.dumps(fonti), "utf-8")
    reg = giro.esegui(tmp_path / "dati", tmp_path / "stato", feed_cartella=QUI / "feed", fonti_file=fp,
                      ora=ORA, simula=True, vettori=VETT, traduttore=TRAD)
    assert reg["esito"] == "ok" and any(f["id"] == "bbc" for f in reg["fonti"]["fallite"])
    stato = json.loads((tmp_path / "dati" / "fonti-stato.json").read_text("utf-8"))
    assert stato["bbc"]["ok"] is False and "non trovato" in stato["bbc"]["errore"]


def test_modello_che_fallisce(tmp_path, monkeypatch):
    def rotto(*a, **k):
        raise RuntimeError("niente rete verso Hugging Face")
    monkeypatch.setattr(modelli, "crea", rotto)
    reg = giro.esegui(tmp_path / "dati", tmp_path / "stato", modello="vero", feed_cartella=QUI / "feed",
                      fonti_file=QUI / "feed" / "fonti-prova.json", ora=ORA, simula=True)
    assert reg["esito"] == "modello non disponibile" and (tmp_path / "dati" / "giro.json").exists()


def test_traduzione_che_fallisce(tmp_path):
    class Rotto(modelli.Traduttore):
        nome = "rotto"

        def traduci(self, testi, lingua):
            raise RuntimeError("modello de-it assente")
    reg = giro.esegui(tmp_path / "dati", tmp_path / "stato", feed_cartella=QUI / "feed", fonti_file=QUI / "feed" / "fonti-prova.json",
                      ora=ORA, simula=True, vettori=VETT, traduttore=Rotto())
    assert reg["esito"] == "ok" and any("traduzione" in e for e in reg["modelli"]["errori"])


# --- motore con vettori costruiti a mano ----------------------------------------------------
def _motore(stato=None):
    stato = stato or {"viste": {}, "fonti": {}, "notizie": {}, "storie": {}, "nodi": {}}
    reg = giro.registro_vuoto(ORA)
    m = Motore(stato, configurazione("albero-base.json"), PAR, VETT, reg, ORA)
    return m


def _vettore(seme, base=None, rumore=0.0):
    r = np.random.default_rng(seme)
    v = r.normal(size=384) if base is None else base + rumore * r.normal(size=384) / np.sqrt(384)
    return v / np.linalg.norm(v)


def _storia(m, sid, v, giorno, titolo="Storia di prova", fil="giustizia.inchieste", nf=1):
    d = iso(ORA - timedelta(days=giorno))
    st = {"id": sid, "t": titolo, "tl": "it", "n": [sid + "n"], "nf": nf, "p": d, "u": d, "v": b64(v), "s": [],
          "_fil": fil, "_cat": fil.split(".")[0]}
    m.s["notizie"][sid + "n"] = {"id": sid + "n", "f": "ansa", "l": "it", "u": "u", "t": titolo, "e": "", "d": d, "_v": b64(v)}
    m.s["storie"][sid] = st
    return st


def test_raggruppamento_medio():
    a, b = _vettore(1), _vettore(2)
    m = np.stack([_vettore(10 + i, a, 0.5) for i in range(6)] + [_vettore(20 + i, b, 0.5) for i in range(6)])
    gruppi = gruppi_medi(m, PAR["vivaio"]["gruppo"])
    assert sorted(sorted(g) for g in gruppi) == [list(range(6)), list(range(6, 12))]


def test_fusione_conserva_alias():
    m = _motore()
    a = _vettore(5)
    for k, giorno in (("na", 10), ("nb", 2)):
        n = m._nodo(k, "sotto", k, "giustizia.processi" if k == "na" else "cronaca.fatti")
        n["nato"] = iso(ORA - timedelta(days=giorno))
        m.s["nodi"][k] = n
        st = _storia(m, "s" + k, _vettore(50 + giorno, a, 0.05), giorno, f"Porto di Levante, Moretti e Valdani {k}", fil="giustizia.processi" if k == "na" else "cronaca.fatti")
        st["s"] = [{"id": k, "c": 0.9, "m": "sicura"}]
        m._entra(st, n, True, "incerta")
    m.fusioni()
    assert "nb" not in m.s["nodi"] and "nb" in m.s["nodi"]["na"]["alias"]
    assert m.s["storie"]["snb"]["s"][0]["id"] == "na"


def test_assegnazione_sicura_incerta_vivaio_e_piu_filoni():
    m = _motore()
    a, b = _vettore(7), _vettore(8)
    for k, v, fil in (("n1", a, "giustizia.processi"), ("n2", b, "politica.italia")):
        n = m._nodo(k, "sotto", k, fil)
        m.s["nodi"][k] = n
        st = _storia(m, "base" + k, v, 5, "Il caso Valdani in aula", fil=fil)
        m._entra(st, n, True, "incerta")
    mix = (a + b) / np.linalg.norm(a + b)       # somiglianza ~0,71 con entrambi, più il nome in comune
    lontana = _vettore(99)
    for sid, v, t in (("mista", mix, "Nuove carte sul caso Valdani"), ("sola", lontana, "Storia di prova")):
        _storia(m, sid, v, 0, t)
        m.cambiate.add(sid)
    m.assegna_sotto()
    mista = {x["id"]: x["m"] for x in m.s["storie"]["mista"]["s"]}
    assert mista == {"n1": "sicura", "n2": "sicura"}
    assert m.s["storie"]["sola"]["s"][0]["m"] == "vivaio"


def test_vivaio_coppia_e_tre_fonti():
    m = _motore()
    a = _vettore(11)
    _storia(m, "v1", _vettore(12, a, 0.6), 2, "Il caso Valdani in aula")["_viv"] = iso(ORA)
    _storia(m, "v2", _vettore(13, a, 0.6), 1, "Nuove carte sul caso Valdani")["_viv"] = iso(ORA)
    _storia(m, "v3", _vettore(14), 1, nf=3)["_viv"] = iso(ORA)
    _storia(m, "v4", _vettore(15), 9)["_viv"] = iso(ORA - timedelta(days=PAR["vivaio"]["giorni"] + 1))
    m.s["storie"]["v4"]["s"] = [{"id": "giustizia.inchieste", "c": 0.1, "m": "vivaio"}]
    m.vivaio()
    nati = m.reg["sotto"]["nati"]
    assert len(nati) == 2 and sorted(x["storie"] for x in nati) == [1, 2]
    assert m.s["storie"]["v4"]["s"][0]["m"] == "sciolta"


def test_nomi_dei_sotto_filoni(sim):
    _, _, nodi = _carica(sim[0])
    nomi = [n["nome"] for n in nodi.values() if n["tipo"] == "sotto"]
    assert any("Porto di Levante" in n for n in nomi)
    assert any(n.startswith("Legge elettorale") for n in nomi)
    assert len(set(nomi)) == len(nomi) and not any(n in ("Processo", "Riforma") for n in nomi)  # unici, mai il solo tema
    assert not any("'" in n and n.split("'")[0][-1:].islower() and n.split("'")[1][:1].islower() for n in nomi)
    assert all(n and n != "Senza nome" for n in nomi)


# --- fogli di controllo ------------------------------------------------------------------
def test_fogli_p2_p4(sim, tmp_path):
    prove.foglio_p2(sim[0] / "dati", tmp_path / "p2.csv")
    prove.foglio_p4(sim[0] / "dati", tmp_path / "p4.csv")
    raw = (tmp_path / "p2.csv").read_bytes()
    assert raw.startswith(b"\xef\xbb\xbf")
    righe = list(csv.reader((tmp_path / "p2.csv").read_text("utf-8-sig").splitlines(), delimiter=";"))
    assert righe[0][-4:] == ["giusto", "sbagliato", "dubbio", "nota"]
    fid = [r[8] for r in righe[1:] if r[0] == "assegnazione"]
    assert fid and all("," in x and "." not in x for x in fid)
    p4 = list(csv.reader((tmp_path / "p4.csv").read_text("utf-8-sig").splitlines(), delimiter=";"))
    assert {r[0] for r in p4[1:]} <= {"EN", "FR", "ES", "DE"} and len(p4) > 5
