# Character data

One JSON file per character in `characters/`. Edit these, never the generated `*.js` files in the project root.

```json
{
 "key": "Galadriel",              // name used by the site (matches the family tree)
 "details": {"s": "...", "f": [["Race","Elves"]], "u": "wiki url"},
 "gallery": [{"f": "images/g/x.webp", "c": "caption", "t": "art|movie|series|game"}],
 "portrait": "images/x.webp",
 "appear": {"w": ["lotr","rop"], "a": ["FA","SA"]}   // works + ages
}
```

Work codes: `sil` Silmarillion, `ut` Unfinished Tales, `hom` History of Middle-earth, `hob` Hobbit, `lotr` Lord of the Rings, `hobf` Hobbit films, `lotrf` LotR films, `rop` Rings of Power. Ages: `YT FA SA TA FO`.

After editing:

```
python tools/build-data.py      # regenerates details.js, gallery.js, portraits.js(on), appearances.js
node tools/build-seo.mjs        # regenerates characters/*, sitemap.xml, robots.txt
```

`python tools/build-appearances.py` re-derives `appear` for every character from the Lord of the Rings Wiki (overwrites hand edits to `appear`).

The family tree itself (names, parents, spouses, notes) lives in `tree-data.js`. `lineage.js` reads it and works out who is related to whom, for both the site and the build script. After editing either one, run `node tools/build-seo.mjs`.

## Shared header, footer and styles

`tools/chrome.mjs` holds the header, menu, phone tab bar and footer for every page. `node tools/build-seo.mjs` writes them between the `<!--chrome:...-->` markers in `index.html`, `map/index.html` and `rings/index.html`, so change them there and not in the pages. If you change any shared `.css` or `.js` file, raise `V` in `tools/chrome.mjs` so returning visitors get the new copy.

If the map or rings source changes, run `python tools/build-rings.py` first, then `node tools/build-seo.mjs`.

## Home page test

Visitors to `/` are split at random between two home pages, and each visitor keeps the one they got:

- **a**: the home page with one person's family in the middle
- **b**: the Characters page

To look at either one without being counted, open `/?home=a` or `/?home=b`. It lasts until you close the tab.

Google Analytics gets four events, each at most once per visitor (Reports > Engagement > Events, "Total users" column):

| Event | Meaning |
| --- | --- |
| `home_a_seen`, `home_b_seen` | saw that home page |
| `home_a_chose_character`, `home_b_chose_character` | then chose a character within 30 minutes: opened a profile or character page, or put someone in the middle of the family picture |

The better page has the higher `chose_character` / `seen`.

Microsoft Clarity gets the same four events, listed with its Smart events, and a custom tag `home_test` = `a` or `b` on every visit that sees a home page. Filter recordings, heatmaps or the dashboard by that tag to see one version at a time. Both versions share the address `/`, so an unfiltered heatmap of `/` mixes them.

To end it, set `SHARE_B` near the top of `index.html` to `0` (everyone gets a) or `1` (everyone gets b).

## Wizards, Species & Monsters, Sauron's Forms

The three trees live in `beings.json`, with each entry's About text in `beings-about.json`. Portraits for them are in `images/b/`.

```
python tools/build-beings.py       # builds beings.js, fetches missing portraits, writes data/characters/*.json
python tools/build-appearances.py  # re-derives "Appears in"; Sauron's Forms use fixed values from beings.json
python tools/build-data.py
node tools/build-seo.mjs
```

To add an entry, add a node to `beings.json` (`n`, `s`, optional `nt`, `k` for film characters, `w` for a different wiki title, `img` to reuse a local image) and a sentence in `beings-about.json`.
