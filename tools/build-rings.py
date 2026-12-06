"""Builds rings/index.html from map/index.html's head and theme tokens.
Run from the repo root: python tools/build-rings.py"""
from PIL import Image
src = open('map/index.html', encoding='utf8').read()
head = src[:src.index('<style>')]
head = (head.replace('Map of Middle-earth | Lineages', 'The Rings of Power | Lineages')
        .replace("An illustrated, zoomable map of Tolkien's Middle-earth in the Third Age. Zoom from the great regions down to cities, havens and ruins, and read about each place.",
                 "Every Ring of Power in Tolkien's Middle-earth: the Three, the Seven, the Nine and the One. Who made them, who bore them, and what each could do.")
        .replace('An illustrated, zoomable map of Middle-earth in the Third Age, from the Grey Havens to Mordor.',
                 'The Three, the Seven, the Nine and the One Ring: their makers, bearers and powers.')
        .replace('/map/', '/rings/')
        .replace('<meta name="twitter:card" content="summary">',
                 '<meta name="twitter:card" content="summary">'))
css = src[src.index('<style>'):src.index('.mapsec{')]
css += src[src.index('@media (min-width:640px){'):src.index('  .mapbar{')] + '}\n'
css += '''main.rwrap{display:flex;flex-direction:column;gap:18px;min-width:0}
.rhero{
  display:grid;gap:14px;padding:16px;border-radius:var(--r-card);
  background:radial-gradient(120% 100% at 0% 0%,color-mix(in srgb,var(--accent) 10%,var(--panel)),var(--panel) 65%);
  border:1px solid var(--rule);box-shadow:0 10px 26px -18px rgba(0,0,0,.35);
}
.rverse{margin:0;font-family:var(--f-display);font-size:clamp(14.5px,3.2vw,16.5px);line-height:1.55;color:var(--ink)}
.rverse cite{display:block;margin-top:6px;font-family:var(--f-body);font-style:normal;font-size:12px;color:var(--muted);letter-spacing:.04em}
.rtally{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.tstat{
  display:flex;align-items:center;gap:10px;padding:9px 11px;border-radius:11px;text-decoration:none;
  background:color-mix(in srgb,var(--surface) 60%,var(--panel));border:1px solid var(--rule);
  transition:border-color .15s,background .15s,transform .15s var(--e-out);
}
.tstat:hover{border-color:color-mix(in srgb,var(--c) 55%,var(--rule));background:color-mix(in srgb,var(--c) 9%,var(--panel));transform:translateY(-1px)}
.tstat b{font-family:var(--f-display);font-size:20px;line-height:1;color:var(--c);min-width:16px;text-align:center}
.tstat span{display:flex;flex-direction:column;font-size:12.5px;font-weight:600;color:var(--ink);line-height:1.2}
.tstat small{font-size:11px;font-weight:500;color:var(--muted)}
.rtools{display:flex;flex-direction:column;gap:8px;min-width:0}
.jumps{display:flex;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;gap:6px;padding:2px 0;min-width:0;max-width:100%}
.jumps::-webkit-scrollbar{display:none}
.jumps a{
  flex:none;display:inline-flex;align-items:center;gap:7px;height:36px;padding:0 13px;
  border:1px solid var(--rule);border-radius:999px;background:var(--panel);color:var(--muted);
  text-decoration:none;font:500 13px var(--f-body);white-space:nowrap;
  transition:border-color .15s,color .15s,background .15s,scale .14s var(--e-out);
}
.jumps a:hover,.jumps a[aria-current="true"]{color:var(--ink);border-color:color-mix(in srgb,var(--c,var(--accent)) 65%,transparent);background:color-mix(in srgb,var(--c,var(--accent)) 12%,var(--panel))}
.jumps a:active{scale:.96}
.jumps a:focus-visible,.lens button:focus-visible,.zoombtn:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.jumps i{width:8px;height:8px;border-radius:50%;background:var(--c)}
.lens{
  display:inline-flex;align-self:flex-start;padding:3px;gap:3px;border-radius:999px;
  background:var(--surface);border:1px solid var(--rule);max-width:100%;overflow-x:auto;
}
.lens button{
  height:30px;padding:0 12px;border:0;border-radius:999px;background:transparent;color:var(--muted);
  font:500 12.5px var(--f-body);white-space:nowrap;cursor:pointer;
  transition:background .15s,color .15s,box-shadow .15s;
}
.lens button[aria-pressed="true"]{background:var(--panel);color:var(--ink);box-shadow:0 2px 8px -2px rgba(0,0,0,.22)}
.ringsec{display:flex;flex-direction:column;gap:12px;scroll-margin-top:16px;min-width:0}
.sechead{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:6px 14px}
.ringsec h2{font-family:var(--f-display);font-weight:400;font-size:clamp(22px,4.5vw,30px);margin:0;letter-spacing:.02em;display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 12px}
.ringsec h2 small{font-family:var(--f-label);font-size:12px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:var(--c)}
.lede{margin:0;color:var(--muted);font-size:14.5px;line-height:1.55;max-width:68ch}
.cards{display:grid;grid-template-columns:1fr;gap:14px}
.ring{
  background:var(--panel);border:1px solid var(--rule);border-top:3px solid var(--c);
  border-radius:var(--r-card);padding:16px;display:flex;flex-direction:column;gap:10px;
  box-shadow:0 10px 26px -18px rgba(0,0,0,.35);
}
.art{
  position:relative;display:flex;justify-content:center;align-items:center;min-height:132px;padding:12px;
  border-radius:11px;border:1px solid color-mix(in srgb,var(--c) 16%,var(--rule));
  background:radial-gradient(circle at 50% 52%,color-mix(in srgb,var(--c) 15%,var(--surface)),color-mix(in srgb,var(--surface) 45%,transparent) 74%);
}
.art img{
  display:block;max-width:100%;max-height:118px;width:auto;height:auto;cursor:zoom-in;
  filter:drop-shadow(0 10px 18px rgba(0,0,0,.45));
  transition:transform .22s var(--e-out),filter .22s var(--e-out);
}
.art:not(.group):hover img{transform:translateY(-2px) scale(1.04)}
.art.group.g7{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px 10px;padding:12px 10px}
.art.group.g7 img{max-height:46px;flex:0 0 auto}
.art.group.g9{display:grid;grid-template-columns:repeat(3,1fr);gap:8px 10px;align-items:center;justify-items:center}
.art.group.g9 img{max-height:56px}
.art.group img:hover{transform:scale(1.12)}
.zoomhint{
  position:absolute;right:8px;bottom:7px;font-size:10.5px;font-weight:600;letter-spacing:.04em;
  color:var(--muted);background:color-mix(in srgb,var(--panel) 80%,transparent);
  border:1px solid var(--rule);border-radius:999px;padding:2px 8px;pointer-events:none;
}
.rhead{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px}
.ring .sub{font-size:11.5px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--c)}
.rstat{
  font-size:11px;font-weight:600;letter-spacing:.03em;padding:2px 8px;border-radius:999px;
  background:color-mix(in srgb,var(--c) 12%,var(--surface));color:var(--c);border:1px solid color-mix(in srgb,var(--c) 24%,var(--rule));
}
.ring h3{margin:0;font-family:var(--f-display);font-weight:400;font-size:22px;line-height:1.15}
.ring p{margin:0;font-size:14.5px;line-height:1.55;color:var(--ink)}
.ring dl{margin:4px 0 0;padding-top:10px;border-top:1px solid var(--rule);display:flex;flex-direction:column;gap:10px;flex:1}
.ring dt{font-size:11px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}
.ring dd{margin:2px 0 0;font-size:14px;line-height:1.5;color:var(--ink)}
.ring dd a{color:var(--ink);text-decoration-color:color-mix(in srgb,var(--c) 55%,var(--rule));text-underline-offset:3px}
.ring dd a:hover{color:var(--c);text-decoration-color:var(--c)}
.ring .srow{
  margin-top:auto;padding:9px 11px;border-radius:10px;
  background:color-mix(in srgb,var(--c) 8%,var(--surface));
  border:1px solid color-mix(in srgb,var(--c) 24%,var(--rule));
}
.ring .srow dt{color:var(--c)}
.ring ol{margin:4px 0 0;padding:0;list-style:none;counter-reset:b;display:grid;gap:6px}
.ring ol li{counter-increment:b;position:relative;padding-left:24px;font-size:13.5px;line-height:1.45}
.ring ol li::before{
  content:counter(b);position:absolute;left:0;top:2px;width:17px;height:17px;border-radius:50%;
  display:grid;place-items:center;font-size:10.5px;font-weight:700;
  background:color-mix(in srgb,var(--c) 16%,var(--surface));color:var(--c);
}
#ringsRoot[data-lens="lore"] .srow,#ringsRoot[data-lens="lore"] .rstat,#ringsRoot[data-lens="lore"] .tbl .col-series{display:none}
#ringsRoot[data-lens="series"] .lrow{display:none}
.tbl{border:1px solid var(--rule);border-radius:var(--r-card);background:var(--panel);overflow:hidden}
.tbl table{border-collapse:collapse;width:100%;font-size:14px}
.tbl thead{display:none}
.tbl tbody,.tbl tr,.tbl td{display:block;width:100%}
.tbl tr{padding:12px 14px;border-bottom:1px solid var(--rule);border-left:3px solid var(--c,var(--rule))}
.tbl tr:last-child{border-bottom:0}
.tbl td{padding:4px 0;text-align:left;line-height:1.45}
.tbl td:first-child{font-family:var(--f-display);font-size:17px;padding-bottom:6px;color:var(--ink)}
.tbl td[data-label]{display:grid;grid-template-columns:76px 1fr;gap:8px;align-items:baseline}
.tbl td[data-label]::before{content:attr(data-label);font-size:11px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
.note{margin:2px 0 0;font-size:13px;line-height:1.55;color:var(--muted);max-width:74ch}
.note a{color:var(--accent);text-underline-offset:3px}
.three{--c:var(--elf)}.seven{--c:var(--dwa)}.nine{--c:var(--drk)}.one{--c:var(--accent)}
dialog.rmodal{
  margin:auto;padding:0;width:min(92vw,440px);max-width:440px;border:1px solid var(--rule);
  border-radius:18px;background:var(--panel);color:var(--ink);box-shadow:0 24px 60px rgba(0,0,0,.55);
}
dialog.rmodal::backdrop{background:rgba(8,10,14,.72);backdrop-filter:blur(6px)}
.rm-in{padding:18px;display:flex;flex-direction:column;gap:12px}
.rm-top{display:flex;align-items:center;justify-content:space-between;gap:12px}
.rm-top h3{margin:0;font-family:var(--f-display);font-weight:400;font-size:21px}
.zoombtn{
  width:32px;height:32px;border-radius:999px;border:1px solid var(--rule);background:var(--surface);
  color:var(--ink);font-size:18px;line-height:1;cursor:pointer;display:grid;place-items:center;
}
.rm-stage{
  display:grid;place-items:center;min-height:200px;padding:18px;border-radius:12px;
  border:1px solid color-mix(in srgb,var(--c,var(--accent)) 22%,var(--rule));
  background:radial-gradient(circle at 50% 50%,color-mix(in srgb,var(--c,var(--accent)) 18%,var(--surface)),var(--surface) 74%);
}
.rm-stage img{max-width:100%;max-height:190px;width:auto;height:auto;filter:drop-shadow(0 14px 24px rgba(0,0,0,.5))}
.rm-meta{font-size:13.5px;line-height:1.5;color:var(--muted);margin:0}
@media (min-width:640px){
  .rtally{grid-template-columns:repeat(4,minmax(0,1fr))}
  .rtools{flex-direction:row;align-items:center;justify-content:space-between}
  .cards{grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
  .ring{padding:18px 20px}
  .one .cards{grid-template-columns:1fr}
  .one .ring{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px 24px;align-items:start}
  .one .ring .one-lead{display:flex;flex-direction:column;gap:10px}
  .one .ring dl{margin:0;padding-top:0;border-top:0;border-left:1px solid var(--rule);padding-left:22px;height:100%}
  .art.group.g7{gap:8px 14px}
  .art.group.g7 img{max-height:54px}
  .tbl thead{display:table-header-group}
  .tbl tbody,.tbl tr,.tbl td{width:auto}
  .tbl tbody{display:table-row-group}
  .tbl tr{display:table-row;padding:0;border-left:0;transition:background .15s}
  .tbl tbody tr:hover{background:color-mix(in srgb,var(--surface) 45%,var(--panel))}
  .tbl th,.tbl td,.tbl td[data-label]{display:table-cell;padding:12px 16px;border-bottom:1px solid var(--rule);vertical-align:top;text-align:left}
  .tbl tr:last-child td{border-bottom:0}
  .tbl td:first-child{font-family:var(--f-body);font-size:14.5px;padding-bottom:12px;white-space:nowrap}
  .tbl td[data-label]::before{display:none}
  .tbl th{font-size:11.5px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);font-weight:600;background:color-mix(in srgb,var(--surface) 45%,var(--panel))}
}
@media (min-width:940px){
  .rhero{grid-template-columns:minmax(0,1.05fr) minmax(0,1.25fr);align-items:center;gap:18px 24px}
  .three .cards,.nine .cards{grid-template-columns:repeat(3,minmax(0,1fr))}
}
</style>
</head><body>
'''


# Cut-outs from the ring photo, kept in images/rings/ (single rings, or a group for the Seven and the Nine)
ART = {
    'Narya': ['narya'], 'Vilya': ['vilya'], 'Nenya': ['nenya'], 'The One Ring': ['one'],
    'The Seven Rings': [f's{i}' for i in range(1, 8)],
    'Durin’s Ring': ['s4'],
    'The Nine Rings': [f'n{i}' for i in range(1, 10)],
    'The Witch-king': ['n8'],
    'Khamûl': ['n1'],
}


RING_INFO = {
    'narya': ('Narya · Ring of Fire', 'Ruby set in Valinorian gold · Borne by Círdan in S2 and Gandalf in the Third Age.'),
    'vilya': ('Vilya · Ring of Air', 'Sapphire set in gold · Borne by High King Gil-galad in S2 and Elrond in Rivendell.'),
    'nenya': ('Nenya · Ring of Water', 'White adamant stone in mithril · Borne by Galadriel in S2 and across the Third Age.'),
    'one': ('The One Ring', 'Plain gold band forged in Orodruin · Not yet crafted in Seasons 1–2.'),
    's1': ('Dwarven Ring I · Crimson Ruby', 'Heavy Khuzdul-carved gold band forged by Celebrimbor & Annatar in Season 2.'),
    's2': ('Dwarven Ring II · Emerald', 'Heavy Khuzdul-carved gold band forged by Celebrimbor & Annatar in Season 2.'),
    's3': ('Dwarven Ring III · Amethyst', 'Heavy Khuzdul-carved gold band forged by Celebrimbor & Annatar in Season 2.'),
    's4': ('Durin’s Ring · Deep Sapphire', 'Worn by King Durin III in Season 2; passed down to Thrór and Thráin II.'),
    's5': ('Dwarven Ring V · Amber Topaz', 'Heavy Khuzdul-carved gold band forged by Celebrimbor & Annatar in Season 2.'),
    's6': ('Dwarven Ring VI · Diamond', 'Heavy Khuzdul-carved gold band forged by Celebrimbor & Annatar in Season 2.'),
    's7': ('Dwarven Ring VII · Citrine', 'Heavy Khuzdul-carved gold band forged by Celebrimbor & Annatar in Season 2.'),
    'n1': ('Khamûl’s Ring · Crimson Ruby', 'Spiky gold Mortal ring forged in Eregion in S2; later borne by the Black Easterling.'),
    'n2': ('Mortal Ring II · Sapphire', 'Ornate gold Mortal ring forged by Celebrimbor under Sauron’s illusion in Season 2.'),
    'n3': ('Mortal Ring III · Amethyst', 'Ornate gold Mortal ring forged by Celebrimbor under Sauron’s illusion in Season 2.'),
    'n4': ('Mortal Ring IV · Emerald', 'Thorny gold scrollwork Mortal ring forged in Eregion in Season 2.'),
    'n5': ('Mortal Ring V · Moonstone', 'Ornate gold Mortal ring forged by Celebrimbor under Sauron’s illusion in Season 2.'),
    'n6': ('Mortal Ring VI · Garnet', 'Ornate gold Mortal ring forged by Celebrimbor under Sauron’s illusion in Season 2.'),
    'n7': ('Mortal Ring VII · Amber', 'Thorny gold scrollwork Mortal ring forged in Eregion in Season 2.'),
    'n8': ('The Witch-king’s Ring · Black Obsidian', 'Spiky dark-gold Mortal ring; hidden by Galadriel at the end of S2 before reaching Angmar.'),
    'n9': ('Mortal Ring IX · Peridot', 'Ornate gold Mortal ring forged by Celebrimbor under Sauron’s illusion in Season 2.'),
}


def art(title):
    names = ART.get(title)
    if not names:
        return ''
    imgs = ''.join(
        f'<img src="/images/rings/{n}.webp?v=3" width="{Image.open(f"images/rings/{n}.webp").width}" '
        f'height="{Image.open(f"images/rings/{n}.webp").height}" alt="{RING_INFO[n][0]}" '
        f'data-ring="{n}" data-title="{RING_INFO[n][0]}" data-desc="{RING_INFO[n][1]}" loading="lazy">'
        for n in names
    )
    if len(names) == 1:
        cls = 'art'
    elif len(names) == 7:
        cls = 'art group g7'
    else:
        cls = 'art group g9'
    return f'<div class="{cls}">{imgs}<span class="zoomhint" aria-hidden="true">Tap to inspect</span></div>'


def ring(title, sub, desc, power, bearers, series=None, badge=None):
    b = ''.join(f'<li>{x}</li>' for x in bearers)
    sr = f'<div class="srow"><dt>In The Rings of Power series</dt><dd>{series}</dd></div>' if series else ''
    bd = f'<span class="rstat">{badge}</span>' if badge else ''
    return (f'<article class="ring">{art(title)}<div class="rhead"><div class="sub">{sub}</div>{bd}</div><h3>{title}</h3><p>{desc}</p>'
            f'<dl><div class="lrow"><dt>Power</dt><dd>{power}</dd></div>'
            f'<div class="lrow"><dt>Bearers, in turn</dt><dd><ol>{b}</ol></dd></div>{sr}</dl></article>')


three = ''.join([
    ring('Narya', 'Ring of Fire · ruby',
         'The Red Ring. Hidden from Sauron with the other two, since he had not made them.',
         'Kindled hearts to courage and resistance, and kept weariness and despair at bay.',
         ['<b>Gil-galad</b>, who received it from Celebrimbor',
          '<b>Círdan</b> the Shipwright, who held it at the Grey Havens',
          '<b>Gandalf</b>, to whom Círdan gave it on his arrival; he bore it over the Sea in T.A. 3021'],
         'Forged in Eregion at the end of Season 1 from Valinorian gold and mithril; claimed by <b>Círdan</b> at the Grey Havens in Season 2.',
         'S2 · Círdan'),
    ring('Vilya', 'Ring of Air · sapphire',
         'The Blue Ring, held to be the mightiest of the Three.',
         'Healing and preserving: it kept Rivendell fair and unspoiled by time.',
         ['<b>Gil-galad</b>, High King of the Noldor',
          '<b>Elrond</b> Half-elven, given it by Gil-galad before his death; lord of Rivendell',
          'Elrond bore it over the Sea at the end of the Third Age'],
         'Forged in Eregion at the end of Season 1; worn by High King <b>Gil-galad</b> in Lindon across Season 2.',
         'S2 · Gil-galad'),
    ring('Nenya', 'Ring of Water · mithril',
         'The Ring of Adamant, made of mithril and set with a white stone.',
         'Slowed the effects of time and sheltered Lothlórien from the Shadow.',
         ['<b>Galadriel</b>, lady of Lothlórien, who bore it from the Second Age',
          'Galadriel took it over the Sea in T.A. 3021'],
         'Forged in Eregion from Finrod’s dagger and mithril; borne by <b>Galadriel</b> in Season 2 (briefly taken by <b>Adar</b> during the siege of Eregion).',
         'S2 · Galadriel'),
])

seven = ''.join([
    ring('The Seven Rings', 'Gifts to the Dwarf-lords',
         'Sauron gave the Seven to the lords of the Dwarves, hoping to ensnare them as he did the Men of the Nine. The Dwarves were too stubborn to be enslaved and never became wraiths.',
         'Their bearers grew rich and the gold-lust in them grew too, so that the Rings fed greed and wrath. They could not be bent to Sauron’s will.',
         ['One to each of the seven Dwarf-houses',
          'Four were consumed by dragon-fire',
          'Three were recovered by Sauron'],
         'Forged in Season 2 by <b>Celebrimbor</b> and <b>Annatar</b> (Sauron) using mithril; heavy faceted bands set with colored gemstones.',
         'S2 · Forged in Eregion'),
    ring('Durin’s Ring', 'Of the Longbeards',
         'The only one of the Seven whose tale is told in any detail.',
         'Brought great wealth to Durin’s House, until its hoard drew dragons.',
         ['<b>Durin III</b>, who received it from Sauron',
          'Handed down the line of Durin’s Heirs to <b>Thrór</b>',
          'Thrór gave it to <b>Thráin II</b>, from whom Sauron took it in Dol Guldur in T.A. 2845'],
         'Worn by King <b>Durin III</b> in Season 2 (blue-gemstone Dwarven ring); reveals hidden veins of light and mithril before amplifying his greed and awakening the Balrog, when he tears it off and names <b>Durin IV</b> king.',
         'S2 · Durin III'),
])

nine = ''.join([
    ring('The Nine Rings', 'Gifts to Men',
         'Sauron gave the Nine to mortal kings, sorcerers and warriors, the greatest of Men, and all nine were ensnared.',
         'Great power and long life, and sight of things unseen, while the bearer slowly faded into a wraith wholly bound to the One Ring and its master.',
         ['Nine Men of high rank in the Second Age',
          'They became the Nazgûl, the Ringwraiths, by about S.A. 2251',
          'Undone when the One Ring was destroyed in T.A. 3019'],
         'Forged in Season 2 by <b>Celebrimbor</b> under Sauron’s illusion using mithril and Sauron’s own blood. Entrusted to <b>Galadriel</b> as Eregion falls, before reaching mortal kings.',
         'S2 · Hidden from Sauron'),
    ring('The Witch-king', 'Lord of the Nazgûl',
         'Chief of the Nine and once a king of Men. After Sauron’s fall he went north and founded Angmar.',
         'Terror: he could break the courage of armies and wield the Morgul-blade. No living man could slay him.',
         ['<b>The Witch-king of Angmar</b>, who destroyed the northern kingdom of Arnor and led the assault on Minas Tirith',
          'Slain on the Pelennor Fields by <b>Éowyn</b> and <b>Merry</b>, T.A. 3019'],
         'Not yet revealed by the end of Season 2, as the Nine Rings were hidden away from Sauron during the fall of Eregion.',
         'Awaits mortal bearer'),
    ring('Khamûl', 'Second of the Nazgûl',
         'Called the Black Easterling. Once an Easterling king, he served as Sauron’s lieutenant at Dol Guldur.',
         'Led the Nazgûl’s hunt for the Ring in the Shire. The only one of the Nine, besides the Witch-king, with a title in the tales.',
         ['<b>Khamûl</b>, an Easterling king',
          'Ended when the One was destroyed'],
         'Not yet revealed by the end of Season 2, awaiting the future distribution of the Nine to mortal rulers.',
         'Awaits mortal bearer'),
])

one = f'''<article class="ring"><div class="one-lead">{art('The One Ring')}<div class="rhead"><div class="sub">The Ruling Ring · forged in Orodruin</div><span class="rstat">Not yet forged in S1–S2</span></div><h3>The One Ring</h3>
<p>Made secretly by Sauron in the fires of Orodruin in about S.A. 1600, after the Elven-smiths had made the Three. He poured his cruelty and his will to dominate all life into it. It bore the verse: “One Ring to rule them all, One Ring to find them, One Ring to bring them all and in the darkness bind them.”</p></div>
<dl><div class="lrow"><dt>Power</dt><dd>It controlled the other Rings and the wills of their bearers. On a mortal it conferred invisibility and a long, thinning life, and it slowly corrupted the wearer. In Sauron’s hand its power was nearly absolute, and it could be unmade only in the fire where it was forged.</dd></div>
<div class="lrow"><dt>Bearers, in turn</dt><dd><ol>
<li><b>Sauron</b>, from its making until the Last Alliance (S.A. 3441)</li>
<li><b>Isildur</b>, who cut it from Sauron’s hand; it was lost in the Gladden Fields (T.A. 2)</li>
<li><b>Déagol</b> found it in the river and was murdered for it by his friend <b>Sméagol</b></li>
<li><b>Gollum</b>, who held it for nearly five hundred years</li>
<li><b>Bilbo Baggins</b>, who found it in the Misty Mountains (T.A. 2941)</li>
<li><b>Frodo Baggins</b>, who carried it to Mount Doom</li>
<li><b>Gollum</b>, who seized it at the last and fell with it into the fire (T.A. 3019)</li></ol></dd></div>
<div class="srow"><dt>In The Rings of Power series</dt><dd>Not yet forged in Seasons 1–2; still to be crafted by <b>Sauron</b> alone in Orodruin after the forging of the Three, Seven and Nine.</dd></div></dl></article>'''

topbar = src[src.index('<div class="topbar">'):src.index('<section class="mapsec"')]
topbar = (topbar.replace('The Third Age', 'The Second and Third Ages')
          .replace('Map of Middle-earth', 'The Rings of Power')
          .replace('Zoom from regions down to cities, havens and ruins. Tap any place to read.',
                   'Twenty Rings of Power: three for the Elves, seven for the Dwarves, nine for Men, and the One.')
          .replace('<a class="maplink" href="/map/" aria-current="page">', '<a class="maplink" href="/map/">')
          .replace('<a class="maplink" href="/rings/">', '<a class="maplink" href="/rings/" aria-current="page">'))
theme_js = src[src.index('<script>\nconst thBtn'):src.index('<script src="/places.js">')]

body = f'''<div class="wrap">
{topbar}
<main class="rwrap" id="ringsRoot" data-lens="all">
<section class="rhero" aria-label="Ring summary">
  <blockquote class="rverse">“Three Rings for the Elven-kings under the sky, Seven for the Dwarf-lords in their halls of stone, Nine for Mortal Men doomed to die, One for the Dark Lord on his dark throne…”<cite>The Ring Verse · J. R. R. Tolkien</cite></blockquote>
  <div class="rtally">
    <a class="tstat" href="#three" style="--c:var(--elf)"><b>3</b><span>The Three<small>Elves · Untainted</small></span></a>
    <a class="tstat" href="#seven" style="--c:var(--dwa)"><b>7</b><span>The Seven<small>Dwarves · S2 Mithril</small></span></a>
    <a class="tstat" href="#nine" style="--c:var(--drk)"><b>9</b><span>The Nine<small>Men · S2 Eregion</small></span></a>
    <a class="tstat" href="#one" style="--c:var(--accent)"><b>1</b><span>The One<small>Ruling Ring · Future</small></span></a>
  </div>
</section>

<div class="rtools">
  <nav class="jumps" aria-label="Sections"><a href="#three" style="--c:var(--elf)"><i></i>The Three</a><a href="#seven" style="--c:var(--dwa)"><i></i>The Seven</a><a href="#nine" style="--c:var(--drk)"><i></i>The Nine</a><a href="#one" style="--c:var(--accent)"><i></i>The One</a><a href="#compare" style="--c:var(--muted)"><i></i>Compared</a></nav>
  <div class="lens" role="group" aria-label="Focus view">
    <button type="button" data-set-lens="all" aria-pressed="true">All</button>
    <button type="button" data-set-lens="lore" aria-pressed="false">Books &amp; Lore</button>
    <button type="button" data-set-lens="series" aria-pressed="false">Series (S1–S2)</button>
  </div>
</div>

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
<div class="tbl"><table><thead><tr><th>Rings</th><th>Made for</th><th>Made by</th><th class="col-series">In the series (S1–S2)</th><th>Effect on bearers</th><th>Fate</th></tr></thead><tbody>
<tr style="--c:var(--elf)"><td><b>The Three</b></td><td data-label="Made for">Elves</td><td data-label="Made by">Celebrimbor, without Sauron</td><td class="col-series" data-label="Series">Forged with mithril; borne by Galadriel, Gil-galad &amp; Círdan</td><td data-label="Effect">Preservation, healing and protection from time; not corrupting</td><td data-label="Fate">Borne over the Sea after the War of the Ring</td></tr>
<tr style="--c:var(--dwa)"><td><b>The Seven</b></td><td data-label="Made for">Dwarves</td><td data-label="Made by">Sauron, with the Elven-smiths</td><td class="col-series" data-label="Series">Forged by Celebrimbor &amp; Annatar; Durin III wears a blue-gem ring</td><td data-label="Effect">Wealth and gold-lust; the Dwarves resisted domination</td><td data-label="Fate">Four consumed by dragons, three taken back by Sauron</td></tr>
<tr style="--c:var(--drk)"><td><b>The Nine</b></td><td data-label="Made for">Men</td><td data-label="Made by">Sauron, with the Elven-smiths</td><td class="col-series" data-label="Series">Forged with Sauron’s blood; carried off by Galadriel as Eregion falls</td><td data-label="Effect">Long life and power, then fading into a wraith under Sauron’s will</td><td data-label="Fate">The Nazgûl, undone with the One</td></tr>
<tr style="--c:var(--accent)"><td><b>The One</b></td><td data-label="Made for">Sauron</td><td data-label="Made by">Sauron, in Orodruin</td><td class="col-series" data-label="Series">Not yet forged in Seasons 1–2</td><td data-label="Effect">Mastery of the other Rings; invisibility; corruption of the bearer</td><td data-label="Fate">Destroyed in the Cracks of Doom, T.A. 3019</td></tr>
</tbody></table></div>
<p class="note">Ring renders showcase each ring of power (inspired by <a href="https://elfenomeno.com" rel="noopener">elfenomeno.com</a>). Published lore from The Lord of the Rings, its Appendices and The Silmarillion is paired with how each set is forged and used in Amazon’s <i>The Rings of Power</i> (Seasons 1–2). When the One was destroyed, the Three lost their power and the Elves’ time in Middle-earth began to end.</p></section>
</main>
</div>
<dialog class="rmodal" id="ringModal" aria-labelledby="rmTitle">
  <div class="rm-in">
    <div class="rm-top"><h3 id="rmTitle"></h3><button type="button" class="zoombtn" id="rmClose" aria-label="Close">×</button></div>
    <div class="rm-stage"><img id="rmImg" src="" alt=""></div>
    <p class="rm-meta" id="rmDesc"></p>
  </div>
</dialog>
{theme_js}<script>
const root=document.getElementById("ringsRoot"),lensBtns=[...document.querySelectorAll("[data-set-lens]")];
lensBtns.forEach(btn=>btn.addEventListener("click",()=>{{
  const v=btn.dataset.setLens;
  root.dataset.lens=v;
  lensBtns.forEach(b=>b.setAttribute("aria-pressed",b===btn));
}}));
const secs=[...document.querySelectorAll(".ringsec[id]")],jLinks=[...document.querySelectorAll(".jumps a")];
if("IntersectionObserver"in window&&secs.length){{
 const io=new IntersectionObserver(es=>{{for(const e of es)if(e.isIntersecting){{const id="#"+e.target.id;jLinks.forEach(a=>a.setAttribute("aria-current",a.getAttribute("href")===id))}}}},{{rootMargin:"-25% 0px -65% 0px"}});
 secs.forEach(s=>io.observe(s));
}}
const modal=document.getElementById("ringModal"),rmTitle=document.getElementById("rmTitle"),rmImg=document.getElementById("rmImg"),rmDesc=document.getElementById("rmDesc");
document.addEventListener("click",e=>{{
  const img=e.target.closest(".art img");
  if(!img)return;
  const sec=img.closest(".ringsec");
  modal.style.setProperty("--c",sec?getComputedStyle(sec).getPropertyValue("--c"):"var(--accent)");
  rmTitle.textContent=img.dataset.title||img.alt||"Ring of Power";
  rmImg.src=img.src;rmImg.alt=img.alt||"";
  rmDesc.textContent=img.dataset.desc||"";
  modal.showModal();
}});
document.getElementById("rmClose").addEventListener("click",()=>modal.close());
modal.addEventListener("click",e=>{{if(e.target===modal)modal.close()}});
</script>
</body></html>'''

# link bearers to their character pages (internal links help both readers and search)
import re
SLUG = {'Gil-galad': 'gil-galad', 'Círdan': 'cirdan', 'Gandalf': 'gandalf', 'Elrond': 'elrond',
        'Galadriel': 'galadriel', 'Durin III': 'durin-iii', 'Durin IV': 'durin-iv', 'Thrór': 'thror', 'Thráin II': 'thrain-ii',
        'Sauron': 'sauron', 'Annatar': 'annatar', 'Celebrimbor': 'celebrimbor', 'Adar': 'adar',
        'Isildur': 'isildur', 'Bilbo Baggins': 'bilbo-baggins', 'Frodo Baggins': 'frodo-baggins',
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
