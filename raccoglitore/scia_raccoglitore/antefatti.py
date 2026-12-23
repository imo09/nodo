"""Antefatti: titoli veri, con link, usciti prima della prima storia che nodo ha di una vicenda."""
import pathlib, re
from datetime import timedelta
from urllib.parse import urlencode

import numpy as np

from .leggi import voci
from .util import da_b64, da_iso, scrivi_json, senza_accenti

CERCA = "https://news.google.com/rss/search?"


def indirizzo(nodo, inizio, pa):
    """Ricerca dei nomi della firma, solo nei siti delle fonti e solo prima dell'inizio."""
    siti = " OR ".join("site:" + s for s in pa["siti"].values())
    q = f"{' '.join(nodo['_fk'])} ({siti}) after:{(inizio - timedelta(days=pa['giorni'])).date()} before:{inizio.date()}"
    return CERCA + urlencode({"q": q, "hl": "it", "gl": "IT", "ceid": "IT:it"})


def scegli(nodo, trovate, motore, vettori, filtri, pa):
    """Fra i titoli trovati, quelli che nominano la vicenda e le somigliano; pochi, diversi e lontani nel tempo."""
    prima = nodo["tappe"][0]
    piatto = lambda t: re.sub(r"\W+", " ", senza_accenti(t.lower())).strip()
    visti, buone = {piatto(x[2]) for x in nodo["_vs"]} | {piatto(prima["t"])}, []
    for x in sorted(trovate, key=lambda x: x["d"]):
        x["t"], x["f"] = filtri.titolo(x["t"], [" - Ultima ora"]), next((f for f, s in pa["siti"].items() if x["_sito"].endswith(s)), None)
        p = piatto(x["t"])
        if x["f"] and x["d"] < prima["d"] and p not in visti and set(nodo["_fk"]) & set(p.split()) and not filtri.scarto(x["t"]):
            visti.add(p)
            buone.append(x)
    if not buone:
        return []
    v = np.stack(list(vettori.codifica([x["t"] + ". " for x in buone])))
    vicine = [i for i, s in enumerate(v @ motore.centro(nodo)) if s >= pa["somiglianza_min"]]
    if not vicine:
        return []
    inizio = next((da_b64(x[1]) for x in nodo["_vs"] if x[0] == prima["id"]), motore.centro(nodo))
    t = np.array([da_iso(buone[i]["d"]).timestamp() for i in vicine] + [da_iso(prima["d"]).timestamp()])
    scelte = motore.spaziate(np.vstack([v[vicine], inizio]), t, [len(vicine)], pa["max"] + 1)
    return [{k: buone[vicine[i]][k] for k in ("id", "t", "d", "f", "u")} for i in scelte[:-1]]


def cerca(dati, motore, vettori, lettore, filtri, ora, par, reg):
    """Per poche vicende a giro, le più in vista fra quelle mai cercate, scrive antefatti/ID.json. L'app lo scarica
    quando la vicenda si apre. Se la ricerca non risponde si riprova al giro dopo."""
    pa, cartella = par["antefatti"], pathlib.Path(dati) / "antefatti"
    con = {n["id"] for n in motore.s["nodi"].values() if n.get("ant")}
    for p in cartella.glob("*.json"):
        if p.stem not in con:
            p.unlink()
    attesa = [n for n in motore.sotto_attivi() if "ant" not in n and n.get("_fk") and n.get("tappe") and not n.get("serie")
              and len(n["_vs"]) >= pa["storie_min"] and motore._coesione(n) >= pa["coesione_min"]]
    reg["antefatti"] = {"in_attesa": len(attesa), "trovati": {}}
    for n in sorted(attesa, key=lambda n: (-n.get("peso", 0), -len(n["_vs"]), n["id"]))[:pa["per_giro"]]:
        try:
            contenuto = lettore.leggi(indirizzo(n, da_iso(n["tappe"][0]["d"]), pa))[1]
        except Exception as e:  # rete, limite di Google
            reg["antefatti"]["errore"] = str(e)[:160]
            break
        trovate = voci(contenuto, {"id": "", "nome": "", "lingue": ["it"]}, {"google": True, "siti": True}, ora, par)
        scelte = scegli(n, trovate, motore, vettori, filtri, pa)
        n["ant"] = len(scelte)
        if scelte:
            scrivi_json(cartella / f"{n['id']}.json", scelte)
            reg["antefatti"]["trovati"][n["nome"]] = [x["t"] for x in scelte]
