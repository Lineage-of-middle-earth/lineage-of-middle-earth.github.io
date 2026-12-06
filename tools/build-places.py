"""Builds places.js: film and series stills for the map's places and regions, from the Lord of the Rings Wiki.

A still is taken from the article's images when its section or file name points at Peter Jackson's films
(t="movie") or The Rings of Power (t="series"); game, Rankin/Bass and map images are skipped. Images are
saved as images/places/<slug>-<n>.webp. Drop a bad pick by listing its file name in SKIP and re-running.

Usage: python tools/build-places.py
"""
import io, json, re, time, unicodedata, urllib.parse, urllib.request
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "images" / "places"
API = "https://lotr.fandom.com/api.php?format=json&formatversion=2&"
UA = {"User-Agent": "lineages-of-middle-earth/1.0 (map place stills)"}
PER = 3

# map label -> wiki article
PAGES = {
    "Grey Havens": "Grey Havens", "Hobbiton": "Hobbiton", "Bree": "Bree", "Weathertop": "Weathertop", "Rivendell": "Rivendell",
    "Moria": "Khazad-dûm", "Lothlórien": "Lothlórien", "Dol Guldur": "Dol Guldur", "Thranduil's Halls": "Elvenking's Halls",
    "Erebor": "Erebor", "Dale": "Dale", "Lake-town": "Lake-town", "Mount Gundabad": "Mount Gundabad", "Carn Dûm": "Carn Dûm",
    "Fornost": "Fornost Erain", "Annúminas": "Annúminas", "Tharbad": "Tharbad", "Isengard": "Isengard", "Helm's Deep": "Helm's Deep",
    "Edoras": "Edoras", "Minas Tirith": "Minas Tirith", "Osgiliath": "Osgiliath", "Minas Morgul": "Minas Morgul",
    "Cirith Ungol": "Cirith Ungol", "Black Gate": "Black Gate", "Mount Doom": "Mount Doom", "Barad-dûr": "Barad-dûr",
    "Pelargir": "Pelargir", "Dol Amroth": "Dol Amroth", "Umbar": "Umbar", "Fangorn": "Fangorn Forest", "Beorn's House": "Beorn's house",
    "Amon Hen": "Amon Hen",
    "LINDON": "Lindon", "ERIADOR": "Eriador", "DUNLAND": "Dunland", "ENEDWAITH": "Enedwaith", "FORODWAITH": "Forodwaith",
    "ANGMAR": "Angmar", "RHOVANION": "Rhovanion", "MIRKWOOD": "Mirkwood", "ROHAN": "Rohan", "GONDOR": "Gondor", "MORDOR": "Mordor",
    "HARAD": "Harad", "KHAND": "Khand", "RHÛN": "Rhûn", "DORWINION": "Dorwinion",
}
SKIP = set()

BAD = re.compile(r"lotro|online|bfme|battle for|video game|rankin|bass|map|location|game|shadow of|war in the north|conquest|"
                 r"emblem|banner|heraldry|fonstad|cavini|along|soundtrack|\.gif$|"
                 r"guardians|lego|tabletop|card|sbg|concept|artwork|painting| by |howe|lee|nasmith|hildebrandt|garland|"
                 r"giancola|zigo|čadil|cadil|velhagen|hickman|midgley|bmosig|tolkienart|vish|, rd", re.I)
SERIES = re.compile(r"rings of power|\btrop\b|trop\.|\brop\b|rop\.|amazon", re.I)
MOVIE = re.compile(r"film|jackson|fotr|ttt|rotk|\baij\b|\bauj\b|\bdos\b|botfa|desolation|unexpected|five armies|"
                   r"fellowship|two towers|return of the king|hobbit", re.I)


def get(q):
    with urllib.request.urlopen(urllib.request.Request(API + q, headers=UA), timeout=40) as r:
        return json.load(r)


def slug(s):
    s = unicodedata.normalize("NFD", s).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


def picks(text):
    """(file, type) candidates in article order, series and film sections first."""
    sec, found = "lead", []
    for line in text.split("\n"):
        m = re.match(r"^=+\s*(.+?)\s*=+\s*$", line)
        if m:
            sec = m.group(1)
            continue
        files = re.findall(r"(?:File|Image):([^|\]\n]+)", line)
        m = re.match(r"\s*\|\s*image\s*=\s*\[?\[?(?:File:|Image:)?([^|\]\n]+)", line)
        if m:
            files.append(m.group(1))
        for f in files:
            f = f.strip()
            if not re.search(r"\.(jpe?g|png|webp)$", f, re.I) or f in SKIP or BAD.search(f) or BAD.search(sec) and not SERIES.search(sec):
                continue
            # unlabelled files are mostly film stills on this wiki; they rank last and are checked by eye (SKIP)
            t = "series" if SERIES.search(sec) or SERIES.search(f) else "movie" if MOVIE.search(sec) or MOVIE.search(f) else "movie?"
            found.append((f, t))
    seen, out = set(), []
    for f, t in sorted(found, key=lambda x: {"series": 0, "movie": 1}.get(x[1], 2)):
        t = t.rstrip("?")
        if f not in seen:
            seen.add(f)
            out.append((f, t))
    # keep a mix: at most PER, at least one of each kind when both exist
    s = [x for x in out if x[1] == "series"][:1]
    return (s + [x for x in out if x not in s])[:PER]


def caption(f):
    c = re.sub(r"\.(jpe?g|png|webp)$", "", f, flags=re.I).replace("_", " ")
    return re.sub(r"\s+", " ", c).strip()


OUT.mkdir(parents=True, exist_ok=True)
result, names = {}, list(PAGES)
for i in range(0, len(names), 10):
    batch = names[i:i + 10]
    d = get("action=query&redirects=1&prop=revisions&rvprop=content&rvslots=main&titles="
            + urllib.parse.quote("|".join(PAGES[n] for n in batch)))
    q = d["query"]
    alias = {r["from"]: r["to"] for r in q.get("redirects", []) + q.get("normalized", [])}
    text = {p["title"]: p["revisions"][0]["slots"]["main"]["content"] for p in q["pages"] if "revisions" in p}
    for n in batch:
        t = PAGES[n]
        t = alias.get(alias.get(t, t), alias.get(t, t))
        cands = picks(text.get(t, ""))
        if not cands:
            continue
        info = get("action=query&prop=imageinfo&iiprop=url&iiurlwidth=1000&titles="
                   + urllib.parse.quote("|".join("File:" + f for f, _ in cands)))
        url = {p["title"][5:]: p["imageinfo"][0].get("thumburl") or p["imageinfo"][0]["url"]
               for p in info["query"]["pages"] if p.get("imageinfo")}
        norm = {x["from"][5:]: x["to"][5:] for x in info["query"].get("normalized", [])}
        items = []
        for k, (f, typ) in enumerate(cands):
            u = url.get(norm.get(f, f))
            if not u:
                continue
            with urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60) as r:
                im = Image.open(io.BytesIO(r.read())).convert("RGB")
            im.thumbnail((1000, 1000))
            name = f"{slug(n)}-{k + 1}.webp"
            im.save(OUT / name, "WEBP", quality=80, method=6)
            items.append({"f": "/images/places/" + name, "t": typ, "c": caption(f), "src": f})
        if items:
            result[n] = items
        print(n, [(x["t"], x["src"]) for x in items])
        time.sleep(0.5)

(ROOT / "places.js").write_text("/* generated by tools/build-places.py */\nconst PLACE_IMG=" + json.dumps(result, ensure_ascii=False) + ";\n", encoding="utf-8")
print(len(result), "of", len(PAGES), "with stills")
