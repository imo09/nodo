"""Test della 0.3 (docs/nodo-0.3-blocchi.md, blocco 2): freno delle fusioni, firma, bollettini, maggioranza,
nomi unici, tappe, legami, peso, misure, campi pubblicati."""
from datetime import timedelta

import numpy as np

from test_raccoglitore import ORA, PAR, _motore, _storia, _vettore
from scia_raccoglitore.scrivi import pubblica_nodo
from scia_raccoglitore.util import iso


def _nodo(m, nid, storie, gen="giustizia.inchieste"):
    """Sotto-filone con le storie date: (id, vettore, giorni fa, titolo[, fonti[, filone]])."""
    n = m.s["nodi"][nid] = m._nodo(nid, "sotto", "", gen)
    for sid, v, giorni, titolo, *altro in storie:
        nf, fil = (altro + [1, gen][len(altro):])
        st = _storia(m, sid, v, giorni, titolo, nf=nf, fil=fil)
        st["s"] = [{"id": nid, "c": 0.9, "m": "sicura"}]
        m._entra(st, n, True, "incerta")
    n["nato"] = min(m.s["storie"][x[0]]["p"] for x in storie)
    return n


def _pronto(m):
    m._aggiorna_frequenze()
    for n in m.sotto_attivi():
        m._ricalcola_centro(n)
    m.nomi()
    m.racconta()


def _vicini(base, seme, k, rumore=0.6):
    return [_vettore(seme + i, base, rumore) for i in range(k)]


# --- firma, nomi, bollettini ----------------------------------------------------------------
def test_firma_e_nomi_unici():
    m = _motore()
    a = _vettore(1)
    titoli = ["Garbagnate, trovato un testimone", "Il sindaco di Garbagnate in procura", "Garbagnate, nuove carte del pm"]
    uno = _nodo(m, "n1", [(f"a{i}", v, 5 - i, titoli[i]) for i, v in enumerate(_vicini(a, 10, 3))])
    due = _nodo(m, "n2", [(f"b{i}", v, 5 - i, "Garbagnate, trovato un testimone") for i, v in enumerate(_vicini(_vettore(2), 20, 2))])
    _pronto(m)
    assert uno["firma"] == ["Garbagnate"] and "Garbagnate" in uno["nome"]
    assert uno["nome"].lower() != due["nome"].lower()
    assert len(uno["firma"]) <= PAR["firma"]["max"] and len(uno["nome"]) <= PAR["nomi"]["max_caratteri"] + 1


def test_bollettino_e_serie():
    m = _motore()
    n = _nodo(m, "n1", [(f"a{i}", v, 9 - 2 * i, f"Borsa: Milano apre in rialzo, +0,{i}%") for i, v in enumerate(_vicini(_vettore(1), 10, 4))], "economia.mercati")
    pochi = _nodo(m, "n2", [(f"b{i}", v, 1, f"Borsa: Tokyo chiude in calo, -0,{i}%") for i, v in enumerate(_vicini(_vettore(2), 20, 4))], "economia.mercati")
    _pronto(m)
    assert n["serie"] is True and n["nome"] == "Borsa"
    assert pochi["serie"] is False  # stesso giorno: non è un appuntamento


def test_filone_a_maggioranza():
    m = _motore()
    vs = _vicini(_vettore(1), 10, 5)
    n = _nodo(m, "n1", [(f"a{i}", v, 5 - i, "Il caso Valdani", 1, "politica.italia" if i > 1 else "giustizia.inchieste") for i, v in enumerate(vs)])
    _pronto(m)
    assert n["gen"] == "politica.italia"


# --- freno delle fusioni -----------------------------------------------------------------------
def test_fusioni_col_freno_e_con_la_firma():
    """Stessi vettori: due gruppi oltre la grandezza "grande" si uniscono solo se hanno la stessa firma."""
    for nomi, attesi in ((("Garbagnate", "Garbagnate"), 1), (("Garbagnate", "Valdani"), 2)):
        m = _motore()
        k = PAR["fusioni"]["grande"]
        for j, nome in enumerate(nomi):
            _nodo(m, f"n{j}", [(f"{j}s{i}", v, 5, f"{nome}, trovato il teste") for i, v in enumerate(_vicini(_vettore(1), 10 + 100 * j, k))])
        m._aggiorna_frequenze()
        for n in m.sotto_attivi():
            m._ricalcola_centro(n)
        m.fusioni()
        assert len(m.sotto_attivi()) == attesi, nomi


def test_un_gruppo_grande_attira_meno():
    m = _motore()
    a = _vettore(1)
    for nid, k in (("piccolo", 3), ("grande", 4 * PAR["fusioni"]["grande"])):
        _nodo(m, nid, [(nid + str(i), a, 3, "Storia di prova") for i in range(k)])
    punti = {n["id"]: p for p, n in m._punteggi([_storia(m, "x", a, 0)])[0]}
    assert abs(punti["piccolo"] - punti["grande"] - 2 * PAR["assegna"]["malus_grande"]) < 0.02


# --- tappe ----------------------------------------------------------------------------------------
def test_tappe_in_ordine_e_oltre_lo_stato():
    m = _motore()
    vs = [_vettore(10 + i) for i in range(9)]
    n = _nodo(m, "n1", [(f"a{i}", v, 20 - 2 * i, f"Garbagnate, giorno {i}", 4 if i == 4 else 1) for i, v in enumerate(vs)])
    _pronto(m)
    tappe = n["tappe"]
    assert len(tappe) == PAR["tappe"]["max"] and [t["d"] for t in tappe] == sorted(t["d"] for t in tappe)
    assert tappe[0]["id"] == "a0" and tappe[-1]["id"] == "a8" and "a4" in [t["id"] for t in tappe]  # inizio, fine, più fonti
    del m.s["storie"]["a0"]  # uscita dallo stato: la tappa resta
    m.racconta()
    assert n["tappe"][0] == tappe[0]
    m.s["via"] = ["a0"]  # storia tolta: la tappa se ne va
    m.racconta()
    assert n["tappe"][0]["id"] != "a0"


def test_tappe_senza_doppioni():
    m = _motore()
    n = _nodo(m, "n1", [(f"a{i}", _vettore(1), 6 - i, "Garbagnate, stessa notizia") for i in range(6)])
    _pronto(m)
    assert [t["id"] for t in n["tappe"]] == ["a0", "a5"]  # in mezzo niente di nuovo


def test_la_ricostruzione_conserva_le_tappe_vecchie():
    m = _motore()
    n = _nodo(m, "n1", [(f"a{i}", v, 12 - 2 * i, "Garbagnate, le carte") for i, v in enumerate(_vicini(_vettore(1), 10, 5))])
    _pronto(m)
    n["tappe"].insert(0, {"id": "vecchia", "t": "Garbagnate, l'inizio", "tl": "it", "d": iso(ORA - timedelta(days=60)), "nf": 2})
    m.ricostruisci()
    m.nomi()
    m.racconta()
    con = [x for x in m.sotto_attivi() if any(t["id"] == "vecchia" for t in x["tappe"])]
    assert len(con) == 1 and con[0]["ns"] == 5 and con[0]["tappe"][0]["id"] == "vecchia"


# --- legami -----------------------------------------------------------------------------------------
def _due_vicende(m, inizio_b):
    """Due vicende diverse che condividono un nome; un filo di somiglianza le avvicina."""
    comune = _vettore(1)
    va, vb = _vettore(2, comune, 0.7), _vettore(3, comune, 0.7)
    a = _nodo(m, "na", [(f"a{i}", v, 12 - 2 * i, "Garbagnate, le carte dell'inchiesta") for i, v in enumerate(_vicini(va, 20, 6, 0.3))])
    b = _nodo(m, "nb", [(f"b{i}", v, inizio_b - i, "Garbagnate, il processo in aula") for i, v in enumerate(_vicini(vb, 40, 3, 0.3))])
    _pronto(m)
    return a, b


def test_legami_da_a_e_con():
    a, b = _due_vicende(_motore(), 4)  # nasce mentre l'altra è in corso
    assert [(x["id"], x["tipo"]) for x in a["legami"]] == [("nb", "a")]
    assert [(x["id"], x["tipo"]) for x in b["legami"]] == [("na", "da")] and a["legami"][0]["d"] == b["legami"][0]["d"]
    a, b = _due_vicende(_motore(), 12)  # nate insieme
    assert a["legami"][0]["tipo"] == b["legami"][0]["tipo"] == "con"


def test_nessun_legame_senza_nomi_in_comune():
    m = _motore()
    v = _vettore(1)
    a = _nodo(m, "na", [(f"a{i}", x, 5 - i, "Garbagnate, le carte") for i, x in enumerate(_vicini(v, 20, 3))])
    b = _nodo(m, "nb", [(f"b{i}", x, 5 - i, "Valdani, le carte") for i, x in enumerate(_vicini(v, 40, 3))])
    _pronto(m)
    assert a["legami"] == b["legami"] == []


# --- peso, misure, campi pubblicati ---------------------------------------------------------------------
def test_peso():
    m = _motore()
    ora = _nodo(m, "n1", [("a", _vettore(1), 0, "Storia di prova")])
    ieri = _nodo(m, "n2", [("b", _vettore(2), 5, "Storia di prova")])
    _pronto(m)
    voci = PAR["peso"]["voci"]
    assert abs(ora["peso"] - sum(q / pieno for q, pieno in voci.values())) < 0.001 and ieri["peso"] == 0
    assert abs(sum(q for q, _ in voci.values()) - 1) < 1e-9


def test_misure_della_0_3():
    m = _motore()
    _nodo(m, "n1", [(f"a{i}", v, 3, "Garbagnate", 3) for i, v in enumerate(_vicini(_vettore(1), 10, 3))])
    _storia(m, "sola", _vettore(9), 1)["s"] = [{"id": "giustizia.inchieste", "c": 0.1, "m": "vivaio"}]
    m.s["storie"]["a0"]["_cat"] = "politica"
    m.misure()
    x = m.reg["misure"]
    assert x["in_vicende"] == 0.75 and x["tre_fonti"] == 3 and x["nomi_ripetuti"] == 0
    assert abs(x["categoria_diversa"] - 1 / 3) < 0.001


def test_campi_pubblicati():
    m = _motore()
    n = _nodo(m, "n1", [(f"a{i}", _vettore(i), 3 - i, "Garbagnate, le carte") for i in range(2)])
    _pronto(m)
    fuori = pubblica_nodo(n, m.s["storie"], PAR)
    assert "tappe" not in fuori and "serie" not in fuori and fuori["firma"] == ["Garbagnate"]
    assert not any(k.startswith("_") for k in fuori)
    del m.s["storie"]["a0"]
    assert len(pubblica_nodo(n, m.s["storie"], PAR)["tappe"]) == 2  # le storie non bastano più: tappe pubblicate


def test_freno_lontana_da_ogni_storia():
    """Blocco 15 della 0.4: chi non continua almeno una storia del sotto-filone paga come chi è lontano in media."""
    pa, m = PAR["assegna"], _motore()
    vicina = np.array([[pa["vicina_min"] - 0.01, pa["vicina_min"] + 0.01]])
    freni = m._freni(np.full((1, 2), pa["cos_min"] + 0.1), ["giustizia"], ["giustizia", "giustizia"], vicina)
    assert freni.tolist() == [[pa["malus_lontani"], 0]]
