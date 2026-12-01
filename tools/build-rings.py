"""Builds rings/index.html from map/index.html's head and theme tokens.
Run from the repo root: python tools/build-rings.py"""
src = open('map/index.html', encoding='utf8').read()
head = src[:src.index('<style>')]
head = (head.replace('Map of Middle-earth | Lineages', 'The Rings of Power | Lineages')
        .replace("An illustrated, zoomable map of Tolkien's Middle-earth in the Third Age. Zoom from the great regions down to cities, havens and ruins, and read about each place.",
                 "Every Ring of Power in Tolkien's Middle-earth: the Three, the Seven, the Nine and the One. Who made them, who bore them, and what each could do.")
        .replace('An illustrated, zoomable map of Middle-earth in the Third Age, from the Grey Havens to Mordor.',
                 'The Three, the Seven, the Nine and the One Ring: their makers, bearers and powers.')
        .replace('/map/', '/rings/')
        .replace('<meta name="twitter:card" content="summary">',
                 '<meta property="og:image" content="https://lineage-of-middle-earth.github.io/images/rings-all.webp"><meta name="twitter:card" content="summary_large_image">'))
css = src[src.index('<style>'):src.index('.mapsec{')]
css += '''.ringsec{display:flex;flex-direction:column;gap:14px;scroll-margin-top:16px}
.ringsec h2{font-family:var(--f-display);font-weight:400;font-size:clamp(24px,3.4vw,34px);margin:0;letter-spacing:.02em;display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 14px}
.ringsec h2 small{font-family:var(--f-label);font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:var(--c)}
.lede{margin:0;color:var(--muted);max-width:70ch}
.jumps{display:flex;flex-wrap:wrap;gap:8px}
.jumps a{display:inline-flex;align-items:center;gap:8px;height:38px;padding:0 15px;border:1px solid var(--rule);border-radius:999px;background:var(--panel);color:var(--ink);text-decoration:none;font:500 14px var(--f-body)}
.jumps a:hover{border-color:var(--c,var(--accent))}
.jumps a:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.jumps i{width:10px;height:10px;border-radius:50%;background:var(--c)}
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:14px}
.ring{background:var(--panel);border:1px solid var(--rule);border-top:3px solid var(--c);border-radius:12px;padding:16px 18px;display:flex;flex-direction:column;gap:8px}
.allrings{margin:0;display:flex;flex-direction:column;gap:8px}
.allrings img{display:block;width:100%;max-width:640px;height:auto;border-radius:12px;border:1px solid var(--rule)}
.allrings figcaption{font-size:14px;color:var(--muted);max-width:640px}
.art{display:block;width:100%;height:auto;max-height:130px;margin:0 0 4px}
.ring h3{margin:0;font-family:var(--f-display);font-weight:400;font-size:22px;line-height:1.2}
.ring .sub{font-family:var(--f-label);font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:var(--c)}
.ring p{margin:0;font-size:16px;line-height:1.45}
.ring dl{margin:0;display:grid;gap:6px}
.ring dt{font-family:var(--f-label);font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:var(--muted)}
.ring dd{margin:0;font-size:15.5px;line-height:1.4}
.ring ol{margin:0;padding-left:20px}
.ring ol li+li{margin-top:2px}
.one .cards{grid-template-columns:minmax(0,760px)}
.tbl{overflow-x:auto;border:1px solid var(--rule);border-radius:12px;background:var(--panel)}
.tbl table{border-collapse:collapse;width:100%;min-width:620px;font-size:15.5px}
.tbl th,.tbl td{text-align:left;padding:10px 14px;border-bottom:1px solid var(--rule);vertical-align:top}
.tbl tr:last-child td{border-bottom:0}
.tbl th{font-family:var(--f-label);font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);font-weight:700}
.note{margin:0;font-size:14px;color:var(--muted);max-width:75ch}
.three{--c:var(--elf)}.seven{--c:var(--dwa)}.nine{--c:var(--drk)}.one{--c:var(--accent)}
</style>
</head><body>
'''


# Hand-drawn SVG rings: (band light, band dark, gem colour or None, extra marks)
ART = {
    'Narya': ('#f0cf7a', '#9a6a1c', '#d62a2a', 'gem'),
    'Vilya': ('#efd88a', '#9a6a1c', '#3a7bd5', 'gem'),
    'Nenya': ('#f2f4f6', '#8f9aa6', '#f4fbff', 'gem'),
    'The Seven Rings': ('#f0cf7a', '#9a6a1c', '#e0a030', 'seven'),
    'Durin’s Ring': ('#f0cf7a', '#9a6a1c', '#c8c8d0', 'gem'),
    'The Nine Rings': ('#6b6b78', '#1c1c24', '#8a5ad0', 'nine'),
    'The Witch-king': ('#5a5a66', '#16161c', '#5a2a8a', 'gem'),
    'Khamûl': ('#5a5a66', '#16161c', '#7a3a4a', 'gem'),
    'The One Ring': ('#f6d56a', '#a8741a', None, 'fire'),
}
_n = 0


def art(title):
    global _n
    a = ART.get(title)
    if not a:
        return ''
    _n += 1
    lt, dk, gem, kind = a
    g = f'g{_n}'
    out = (f'<svg class="art" viewBox="0 0 120 90" role="img" aria-label="{title}" xmlns="http://www.w3.org/2000/svg">'
           f'<defs><linearGradient id="{g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{lt}"/><stop offset=".55" stop-color="{dk}"/><stop offset="1" stop-color="{lt}"/></linearGradient>'
           f'<radialGradient id="{g}h"><stop offset="0" stop-color="{gem or "#ff9a1a"}" stop-opacity=".55"/><stop offset="1" stop-color="{gem or "#ff9a1a"}" stop-opacity="0"/></radialGradient></defs>')
    if gem or kind == 'fire':
        out += f'<circle cx="60" cy="46" r="42" fill="url(#{g}h)"/>'
    out += (f'<ellipse cx="60" cy="52" rx="30" ry="25" fill="none" stroke="url(#{g})" stroke-width="9"/>'
            f'<ellipse cx="60" cy="52" rx="30" ry="25" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="1.5" transform="translate(-1 -3)"/>')
    if kind == 'gem':
        out += f'<path d="M60 11 71 21 60 33 49 21Z" fill="{gem}" stroke="{dk}" stroke-width="2"/><path d="M60 11 71 21 60 22 49 21Z" fill="#fff" fill-opacity=".45"/>'
    elif kind in ('seven', 'nine'):
        n = 7 if kind == 'seven' else 9
        import math
        for i in range(n):
            t = math.pi * (1.12 + .76 * i / (n - 1))
            out += f'<circle cx="{60 + 30 * math.cos(t):.1f}" cy="{52 + 25 * math.sin(t):.1f}" r="2.6" fill="{gem}" stroke="{dk}" stroke-width="1"/>'
    elif kind == 'fire':
        out += '<ellipse cx="60" cy="52" rx="30" ry="25" fill="none" stroke="#ff7a1a" stroke-width="2" stroke-dasharray="2 3" stroke-linecap="round"/>'
    return out + '</svg>'


def ring(title, sub, desc, power, bearers):
    b = ''.join(f'<li>{x}</li>' for x in bearers)
    return (f'<article class="ring">{art(title)}<div class="sub">{sub}</div><h3>{title}</h3><p>{desc}</p>'
            f'<dl><dt>Power</dt><dd>{power}</dd><dt>Bearers, in turn</dt><dd><ol>{b}</ol></dd></dl></article>')


three = ''.join([
    ring('Narya', 'Ring of Fire · ruby',
         'The Red Ring. Hidden from Sauron with the other two, since he had not made them.',
         'Kindled hearts to courage and resistance, and kept weariness and despair at bay.',
         ['<b>Gil-galad</b>, who received it from Celebrimbor',
          '<b>Círdan</b> the Shipwright, who held it at the Grey Havens',
          '<b>Gandalf</b>, to whom Círdan gave it on his arrival; he bore it over the Sea in T.A. 3021']),
    ring('Vilya', 'Ring of Air · sapphire',
         'The Blue Ring, held to be the mightiest of the Three.',
         'Healing and preserving: it kept Rivendell fair and unspoiled by time.',
         ['<b>Gil-galad</b>, High King of the Noldor',
          '<b>Elrond</b> Half-elven, given it by Gil-galad before his death; lord of Rivendell',
          'Elrond bore it over the Sea at the end of the Third Age']),
    ring('Nenya', 'Ring of Water · mithril and white stone',
         'The Ring of Adamant, made of mithril and set with a white stone.',
         'Slowed the effects of time and sheltered Lothlórien from the Shadow.',
         ['<b>Galadriel</b>, lady of Lothlórien, who bore it from the Second Age',
          'Galadriel took it over the Sea in T.A. 3021']),
])

seven = ''.join([
    ring('The Seven Rings', 'Gifts to the Dwarf-lords',
         'Sauron gave the Seven to the lords of the Dwarves, hoping to ensnare them as he did the Men of the Nine. The Dwarves were too stubborn to be enslaved and never became wraiths.',
         'Their bearers grew rich and the gold-lust in them grew too, so that the Rings fed greed and wrath. They could not be bent to Sauron’s will.',
         ['One to each of the seven Dwarf-houses',
          'Four were consumed by dragon-fire',
          'Three were recovered by Sauron']),
    ring('Durin’s Ring', 'Of the Longbeards',
         'The only one of the Seven whose tale is told in any detail.',
         'Brought great wealth to Durin’s House, until its hoard drew dragons.',
         ['<b>Durin III</b>, who received it from Sauron',
          'Handed down the line of Durin’s Heirs to <b>Thrór</b>',
          'Thrór gave it to <b>Thráin II</b>, from whom Sauron took it in Dol Guldur in T.A. 2845']),
])

nine = ''.join([
    ring('The Nine Rings', 'Gifts to Men',
         'Sauron gave the Nine to mortal kings, sorcerers and warriors, the greatest of Men, and all nine were ensnared.',
         'Great power and long life, and sight of things unseen, while the bearer slowly faded into a wraith wholly bound to the One Ring and its master.',
         ['Nine Men of high rank in the Second Age',
          'They became the Nazgûl, the Ringwraiths, by about S.A. 2251',
          'Undone when the One Ring was destroyed in T.A. 3019']),
    ring('The Witch-king', 'Lord of the Nazgûl',
         'Chief of the Nine and once a king of Men. After Sauron’s fall he went north and founded Angmar.',
         'Terror: he could break the courage of armies and wield the Morgul-blade. No living man could slay him.',
         ['<b>The Witch-king of Angmar</b>, who destroyed the northern kingdom of Arnor and led the assault on Minas Tirith',
          'Slain on the Pelennor Fields by <b>Éowyn</b> and <b>Merry</b>, T.A. 3019']),
    ring('Khamûl', 'Second of the Nazgûl',
         'Called the Black Easterling. Once an Easterling king, he served as Sauron’s lieutenant at Dol Guldur.',
         'Led the Nazgûl’s hunt for the Ring in the Shire. The only one of the Nine, besides the Witch-king, with a title in the tales.',
         ['<b>Khamûl</b>, an Easterling king',
          'Ended when the One was destroyed']),
])

one = f'''<article class="ring">{art('The One Ring')}<div class="sub">The Ruling Ring · forged in Orodruin</div><h3>The One Ring</h3>
<p>Made secretly by Sauron in the fires of Orodruin in about S.A. 1600, after the Elven-smiths had made the Three. He poured his cruelty and his will to dominate all life into it. It bore the verse: “One Ring to rule them all, One Ring to find them, One Ring to bring them all and in the darkness bind them.”</p>
<dl><dt>Power</dt><dd>It controlled the other Rings and the wills of their bearers. On a mortal it conferred invisibility and a long, thinning life, and it slowly corrupted the wearer. In Sauron’s hand its power was nearly absolute, and it could be unmade only in the fire where it was forged.</dd>
<dt>Bearers, in turn</dt><dd><ol>
<li><b>Sauron</b>, from its making until the Last Alliance (S.A. 3441)</li>
<li><b>Isildur</b>, who cut it from Sauron’s hand; it was lost in the Gladden Fields (T.A. 2)</li>
<li><b>Déagol</b> found it in the river and was murdered for it by his friend <b>Sméagol</b></li>
<li><b>Gollum</b>, who held it for nearly five hundred years</li>
<li><b>Bilbo Baggins</b>, who found it in the Misty Mountains (T.A. 2941)</li>
<li><b>Frodo Baggins</b>, who carried it to Mount Doom</li>
<li><b>Gollum</b>, who seized it at the last and fell with it into the fire (T.A. 3019)</li></ol></dd></dl></article>'''

body = f'''<div class="wrap">
<nav class="crumbs"><a href="/">← Lineages of Middle-earth</a></nav>
<header><div class="age">The Second and Third Ages</div><h1>The Rings of Power</h1></header>
<p class="lede">Twenty Rings of Power were made: three for the Elves, seven for the Dwarf-lords, nine for mortal Men, and one to rule them all. Here is each Ring, who bore it, and what it could do.</p>
<nav class="jumps" aria-label="Sections"><a href="#three" style="--c:var(--elf)"><i></i>The Three</a><a href="#seven" style="--c:var(--dwa)"><i></i>The Seven</a><a href="#nine" style="--c:var(--drk)"><i></i>The Nine</a><a href="#one" style="--c:var(--accent)"><i></i>The One</a><a href="#compare" style="--c:var(--muted)"><i></i>Compared</a></nav>

<figure class="allrings"><img src="/images/rings-all.webp" width="1080" height="1080" alt="All twenty Rings of Power laid out on dark stone: nine ornate rings at the top, seven square-set Dwarf rings below them, the Three Elven rings in a row, and the plain gold One Ring at the bottom" fetchpriority="high">
<figcaption>All twenty Rings together. Top: the Nine. Middle: the Seven. Below them: the Three, Narya, Nenya and Vilya. At the bottom: the One. Image: <a href="https://elfenomeno.com" rel="noopener">elfenomeno.com</a>.</figcaption></figure>

<section class="ringsec three" id="three"><h2>The Three <small>Rings of the Elves</small></h2>
<p class="lede">Forged by Celebrimbor and the Elven-smiths of Eregion in the Second Age, without Sauron’s help. When Sauron put on the One, the Elves perceived him and hid their Rings; they remained untainted, but they were still bound to the One’s fate.</p>
<div class="cards">{three}</div></section>

<section class="ringsec seven" id="seven"><h2>The Seven <small>Rings of the Dwarf-lords</small></h2>
<p class="lede">Made by Sauron to ensnare the Dwarves. They did not become wraiths, but the Rings kindled in them an endless hunger for gold.</p>
<div class="cards">{seven}</div></section>

<section class="ringsec nine" id="nine"><h2>The Nine <small>Rings of Men</small></h2>
<p class="lede">The most corrupting of the Rings. Sauron gave them to the greatest mortals, and all nine fell under his spell and became the Nazgûl.</p>
<div class="cards">{nine}</div></section>

<section class="ringsec one" id="one"><h2>The One <small>The Ruling Ring</small></h2>
<div class="cards">{one}</div></section>

<section class="ringsec" id="compare"><h2>The Rings compared</h2>
<div class="tbl"><table><thead><tr><th>Rings</th><th>Made for</th><th>Made by</th><th>Effect on bearers</th><th>Fate</th></tr></thead><tbody>
<tr><td><b>The Three</b></td><td>Elves</td><td>Celebrimbor, without Sauron</td><td>Preservation, healing and protection from time; not corrupting</td><td>Borne over the Sea after the War of the Ring</td></tr>
<tr><td><b>The Seven</b></td><td>Dwarves</td><td>Sauron, with the Elven-smiths</td><td>Wealth and gold-lust; the Dwarves resisted domination</td><td>Four consumed by dragons, three taken back by Sauron</td></tr>
<tr><td><b>The Nine</b></td><td>Men</td><td>Sauron, with the Elven-smiths</td><td>Long life and power, then fading into a wraith under Sauron’s will</td><td>The Nazgûl, undone with the One</td></tr>
<tr><td><b>The One</b></td><td>Sauron</td><td>Sauron, in Orodruin</td><td>Mastery of the other Rings; invisibility; corruption of the bearer</td><td>Destroyed in the Cracks of Doom, T.A. 3019</td></tr>
</tbody></table></div>
<p class="note">Tolkien left some details open, such as the fate of the individual Seven. The published readings in The Lord of the Rings, its Appendices and The Silmarillion are given. When the One was destroyed, the Three lost their power and the Elves’ time in Middle-earth began to end.</p></section>
</div>
</body></html>'''

# link bearers to their character pages (internal links help both readers and search)
import re
SLUG = {'Gil-galad': 'gil-galad', 'Círdan': 'cirdan', 'Gandalf': 'gandalf', 'Elrond': 'elrond',
        'Galadriel': 'galadriel', 'Durin III': 'durin-iii', 'Thrór': 'thror', 'Thráin II': 'thrain-ii',
        'Sauron': 'sauron', 'Isildur': 'isildur', 'Bilbo Baggins': 'bilbo-baggins', 'Frodo Baggins': 'frodo-baggins',
        'The Witch-king of Angmar': 'witch-king-of-angmar', 'Khamûl': 'khamul', 'Éowyn': 'eowyn', 'Merry': 'meriadoc-merry-brandybuck'}
import os
for name, slug in SLUG.items():
    assert os.path.isdir(f'characters/{slug}'), slug
    body = re.sub(r'<b>' + re.escape(name) + r'</b>', f'<b><a href="/characters/{slug}/">{name}</a></b>', body)
body = body.replace('and <b>Merry</b>', 'and <b><a href="/characters/meriadoc-merry-brandybuck/">Merry</a></b>')

import json
ld = {'@context': 'https://schema.org', '@graph': [
    {'@type': 'WebPage', '@id': 'https://lineage-of-middle-earth.github.io/rings/', 'url': 'https://lineage-of-middle-earth.github.io/rings/',
     'name': 'The Rings of Power | Lineages of Middle-earth',
     'description': "Every Ring of Power in Tolkien's Middle-earth: the Three, the Seven, the Nine and the One, with their makers, bearers and powers.",
     'isPartOf': {'@type': 'WebSite', 'name': 'Lineages of Middle-earth', 'url': 'https://lineage-of-middle-earth.github.io/'}},
    {'@type': 'BreadcrumbList', 'itemListElement': [
        {'@type': 'ListItem', 'position': 1, 'name': 'Lineages of Middle-earth', 'item': 'https://lineage-of-middle-earth.github.io/'},
        {'@type': 'ListItem', 'position': 2, 'name': 'The Rings of Power', 'item': 'https://lineage-of-middle-earth.github.io/rings/'}]}]}
tag = '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False).replace('<', '\u003c') + '</script>\n'
css = css.replace('<style>', tag + '<style>', 1)

open('rings/index.html', 'w', encoding='utf8').write(head + css + body)
