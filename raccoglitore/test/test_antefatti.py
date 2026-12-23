"""Antefatti (blocco 12.2 della 0.4): una ricerca per vicenda, titoli veri di prima dell'inizio."""
import json
from urllib.parse import parse_qs, urlsplit

import numpy as np

from test_raccoglitore import ORA, PAR, _motore, _vettore
from test_03 import _nodo, _pronto, _vicini
from scia_raccoglitore import antefatti
from scia_raccoglitore.filtri import Filtri
from scia_raccoglitore.giro import registro_vuoto
from scia_raccoglitore.util import configurazione

VOCE = "<item><title>{} - ANSA</title><link>https://news.google.com/rss/articles/{}</link><pubDate>{} 2026 08:00:00 GMT</pubDate><source url=\"https://www.{}\">X</source></item>"
VOCI = [("Garlasco, il primo ricorso della difesa Stasi", "01 Sep", "ansa.it"), ("Garlasco, nuova perizia chiesta dal pm", "05 Oct", "agi.it"),
        ("Un altro caso che non la nomina mai", "06 Oct", "ansa.it"), ("Garlasco, sagra del riso in piazza domenica", "07 Oct", "ansa.it"),
        ("Garlasco, articolo di un altro sito qualunque", "08 Oct", "altro.it"), ("Garlasco, titolo uscito dopo la prima storia", "26 Nov", "ansa.it")]


class Lettore:
    def __init__(self, errore=False):
        self.errore, self.chiesti = errore, []

    def leggi(self, url, *_):
        self.chiesti.append(url)
        if self.errore:
            raise OSError("HTTP Error 429: Too Many Requests")
        return 200, f"<rss version='2.0'><channel>{''.join(VOCE.format(t, i, g, s) for i, (t, g, s) in enumerate(VOCI))}</channel></rss>".encode(), None, None


def _cerca(tmp_path, lettore):
    m, base = _motore(), _vettore(1)
    n = _nodo(m, "n1", [(f"s{i}", v, 4 - i, f"Garlasco, novità numero {i} sul caso Stasi") for i, v in enumerate(_vicini(base, 10, 4, 0.3))])
    _pronto(m)

    class Vettori:
        def codifica(self, testi):
            return np.stack([_vettore(50 + i, None if "sagra" in t else base, 0.8) for i, t in enumerate(testi)])
    reg = registro_vuoto(ORA)
    antefatti.cerca(tmp_path, m, Vettori(), lettore, Filtri(configurazione("esclusioni.json"), 5), ORA, PAR, reg)
    return m, n, reg


def test_solo_titoli_di_prima_della_vicenda(tmp_path):
    lettore = Lettore()
    m, n, reg = _cerca(tmp_path, lettore)
    q = parse_qs(urlsplit(lettore.chiesti[0]).query)["q"][0]
    assert "garlasco" in q and "site:ansa.it" in q and f"before:{n['tappe'][0]['d'][:10]}" in q
    trovati = json.loads((tmp_path / "antefatti" / "n1.json").read_text("utf-8"))
    assert [(x["t"], x["f"]) for x in trovati] == [(VOCI[0][0], "ansa"), (VOCI[1][0], "agi")]
    assert n["ant"] == 2 and all(x["u"].startswith("https://") and x["d"] < n["tappe"][0]["d"] for x in trovati)
    antefatti.cerca(tmp_path, m, None, lettore, None, ORA, PAR, reg)
    assert len(lettore.chiesti) == 1, "una vicenda si cerca una volta sola"
    del m.s["nodi"]["n1"]
    antefatti.cerca(tmp_path, m, None, lettore, None, ORA, PAR, reg)
    assert not list((tmp_path / "antefatti").glob("*.json")), "il file sparisce con la vicenda"


def test_ricerca_rifiutata_si_riprova(tmp_path):
    _, n, reg = _cerca(tmp_path, Lettore(errore=True))
    assert "ant" not in n and "429" in reg["antefatti"]["errore"]
