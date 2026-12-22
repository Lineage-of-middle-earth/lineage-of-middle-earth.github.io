/* The family trees: names, parents, spouses and notes. Edit people here.
   n name, s subtitle, sp spouse, k key character, c children, nt note, j jump to tab, x series original, gap = abridged generations */
const EM={
 elves:'<path d="M12 2.5v19M2.5 12h19M5.3 5.3l13.4 13.4M18.7 5.3 5.3 18.7"/><circle cx="12" cy="12" r="3.2"/>',
 half:'<path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6z"/><path d="M4.5 16.5a9 6 0 0 0 15 0"/>',
 men:'<path d="M12 21V8"/><path d="M12 13 7.5 9.5M12 11l4.5-3.5M12 15.5l3.5-2.5"/><path d="M8.5 5.5 12 3l3.5 2.5"/><path d="M8 21h8"/>',
 rohan:'<path d="M4 19c2-5 4-8 8-9 2-.5 3-2 3.5-4l2 2-1 2c1.5 1 2.5 3 2.5 5"/><path d="M8 19v-4M15 19v-4"/>',
 hobbits:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="0.8" fill="currentColor"/><path d="M3.5 12h17M12 3.5v17" stroke-dasharray="1.5 2.5"/>',
 dwarves:'<path d="M2.5 20 9 9l3 4 3-6 6.5 13z"/><path d="M14 2.5h5M16.5 2.5V8"/>'
};
const em=(k,c)=>`<svg class="em" viewBox="0 0 24 24" style="--c:${c}" aria-hidden="true">${EM[k]}</svg>`;

/* n name, s subtitle, sp spouse, k key character, c children, nt note, j jump to tab, gap = abridged generations */
const T={
elves:{label:"Elves",c:"var(--elf)",e:"elves",title:"The House of Finwë and the Sindar",
 intro:"Finwë led the Noldor to Valinor. His sons by two wives founded the three princely houses whose feuds and oaths drive the First Age. Beside them stand Thingol and Melian of Doriath, ancestors of the Half-elven.",
 roots:[
 {n:"Finwë",s:"High King of the Noldor · slain by Morgoth",sp:"Míriel Serindë (1st), Indis of the Vanyar (2nd)",c:[
  {n:"Fëanor",s:"son of Míriel · maker of the Silmarils",sp:"Nerdanel",nt:"His seven sons swore the Oath of Fëanor to recover the Silmarils.",c:[
   {n:"Maedhros",s:"the Tall"},{n:"Maglor",s:"the singer"},{n:"Celegorm",s:"the Fair"},{n:"Caranthir",s:"the Dark"},
   {n:"Curufin",s:"the Crafty",c:[{n:"Celebrimbor",s:"Lord of Eregion · forger of the Three Rings",k:1}]},
   {n:"Amrod"},{n:"Amras"}]},
  {n:"Fingolfin",s:"son of Indis · High King in exile",sp:"Anairë",c:[
   {n:"Fingon",s:"the Valiant · High King",c:[{n:"Ereinion Gil-galad",s:"last High King of the Noldor",k:1,nt:"Published Silmarillion makes him Fingon's son; Tolkien's late notes make him a son of Orodreth instead."}]},
   {n:"Turgon",s:"King of Gondolin",sp:"Elenwë",c:[{n:"Idril Celebrindal",sp:"Tuor, a Man",j:"half",c:[]}]},
   {n:"Aredhel",s:"the White Lady",sp:"Eöl the Dark Elf",c:[{n:"Maeglin",s:"betrayer of Gondolin"}]},
   {n:"Argon"}]},
  {n:"Findis",s:"daughter of Indis"},{n:"Írimë (Lalwen)",s:"daughter of Indis"},
  {n:"Finarfin",s:"son of Indis · King of the Noldor in Valinor",sp:"Eärwen of Alqualondë",c:[
   {n:"Finrod Felagund",s:"King of Nargothrond"},
   {n:"Orodreth",s:"King of Nargothrond",nt:"Later texts make Orodreth a son of Angrod instead.",c:[{n:"Finduilas"}]},
   {n:"Angrod"},
   {n:"Aegnor"},
   {n:"Galadriel",s:"Lady of Lothlórien · bearer of Nenya",k:1,sp:"Celeborn of Doriath",c:[
     {n:"Celebrían",sp:"Elrond Half-elven",j:"half",nt:"Mother of Elladan, Elrohir and Arwen."}]}]}
 ]},
 {n:"Elwë Singollo · Thingol",s:"King of Doriath",sp:"Melian the Maia",c:[{n:"Lúthien Tinúviel",sp:"Beren, son of Barahir",j:"half"}]},
 {n:"Elmo",s:"brother of Thingol",c:[{n:"Galadhon",c:[{n:"Celeborn",s:"Lord of Lothlórien",k:1,sp:"Galadriel"},{n:"Galathil",c:[{n:"Nimloth",sp:"Dior Eluchíl",j:"half"}]}]}]},
 {n:"Oropher",s:"King of the Woodland Realm",c:[{n:"Thranduil",s:"Elvenking of Mirkwood",k:1,c:[{n:"Legolas Greenleaf",s:"of the Fellowship",k:1}]}]},
 {n:"Círdan",s:"the Shipwright · Lord of the Grey Havens",k:1,nt:"Of the Teleri; no recorded children. Gave Narya to Gandalf."}
 ]},
half:{label:"Half-elven",c:"var(--half)",e:"half",title:"The Peredhil",
 intro:"Three unions of Elves and Men (Beren and Lúthien, Tuor and Idril, and their descendants) produced the Half-elven. Elrond and Elros were given the choice of kindred: Elrond chose the Elves, Elros the Men, and founded Númenor.",
 roots:[
 {n:"Beren Erchamion",s:"Man of the House of Bëor",sp:"Lúthien, daughter of Thingol",c:[
  {n:"Dior Eluchíl",s:"Thingol's Heir · held the Silmaril",sp:"Nimloth",c:[
   {n:"Eluréd",s:"lost as a child"},{n:"Elurín",s:"lost as a child"},
   {n:"Elwing the White",sp:"Eärendil the Mariner"}]}]},
 {n:"Tuor",s:"Man of the House of Hador",sp:"Idril, daughter of Turgon",c:[
  {n:"Eärendil the Mariner",s:"bears the Silmaril as a star",sp:"Elwing",c:[
   {n:"Elrond",s:"Lord of Rivendell · bearer of Vilya",k:1,sp:"Celebrían, daughter of Galadriel",c:[
     {n:"Elladan",k:1},{n:"Elrohir",k:1},
     {n:"Arwen Undómiel",s:"chose mortality",k:1,sp:"Aragorn II Elessar",j:"men"}]},
   {n:"Elros Tar-Minyatur",s:"first King of Númenor · d. S.A. 442",j:"men"}]}]}
 ]},
men:{label:"Men of the West",c:"var(--men)",e:"men",title:"Númenor, Arnor, Gondor",
 intro:"From Elros came the Kings of Númenor. Through the Lords of Andúnië the line passed to Elendil, who founded Arnor and Gondor. Isildur's heirs became the Chieftains of the Dúnedain, ending in Aragorn, who reunited both kingdoms.",
 roots:[
 {n:"Elros Tar-Minyatur",s:"1st King of Númenor",c:[
  {n:"Vardamir Nólimon",s:"2nd King",c:[{gap:"… Tar-Amandil, 3rd King …",c:[
   {n:"Tar-Elendil",s:"4th King",c:[
    {n:"Tar-Meneldur",s:"5th King · line of the later Kings",c:[{gap:"… down to …",c:[
      {n:"Ar-Pharazôn the Golden",s:"25th & last King · drowned with Númenor"}]}]},
    {n:"Silmariën",s:"his daughter",c:[{n:"Valandil",s:"1st Lord of Andúnië",c:[{gap:"… Lords of Andúnië …",c:[
     {n:"Amandil",s:"last Lord of Andúnië",c:[
      {n:"Elendil the Tall",s:"High King of Arnor & Gondor · d. S.A. 3441",c:[
       {n:"Isildur",s:"cut the Ring from Sauron's hand · d. T.A. 2",k:1,c:[
        {n:"Elendur, Aratan, Ciryon",s:"slain at the Gladden Fields"},
        {n:"Valandil of Arnor",s:"3rd King of Arnor",c:[{gap:"… Kings of Arnor, Arthedain, Chieftains …",c:[
         {n:"Arador",s:"14th Chieftain",c:[
          {n:"Arathorn II",s:"15th Chieftain",sp:"Gilraen",c:[
           {n:"Aragorn II Elessar",s:"King of the Reunited Kingdom · T.A. 2931 – F.A. 120",k:1,sp:"Arwen Undómiel",c:[
            {n:"Eldarion",s:"King after him"},{n:"daughters",s:"unnamed in the text"}]}]}]}]}]}]},
       {n:"Anárion",s:"co-king of Gondor · d. S.A. 3440",c:[{n:"Meneldil",s:"3rd King of Gondor",c:[{gap:"… thirty Kings of Gondor …",c:[
         {n:"Eärnur",s:"last King of Gondor · lost T.A. 2050",nt:"After him Gondor was ruled by the Ruling Stewards."}]}]}]}]}]}]}]}]}]}]}]}]},
 {n:"Húrin of Emyn Arnen",s:"Steward to King Minardil",nt:"Founder of the House of the Stewards.",c:[{gap:"… Ruling Stewards from Mardil …",c:[
  {n:"Ecthelion II",s:"25th Ruling Steward",c:[
   {n:"Denethor II",s:"26th & last Ruling Steward",k:1,sp:"Finduilas of Dol Amroth",c:[
    {n:"Boromir",s:"of the Fellowship",k:1},
    {n:"Faramir",s:"Prince of Ithilien",k:1,sp:"Éowyn of Rohan",j:"rohan",c:[{n:"Elboron",c:[{n:"Barahir",s:"author of the Tale of Aragorn and Arwen"}]}]}]}]}]}]},
 {n:"Adrahil",s:"Prince of Dol Amroth",c:[
  {n:"Imrahil",s:"Prince of Dol Amroth",k:1,c:[{n:"Elphir"},{n:"Erchirion"},{n:"Amrothos"},{n:"Lothíriel",sp:"Éomer King",j:"rohan"}]},
  {n:"Finduilas",sp:"Denethor II"}]}
 ]},
rohan:{label:"Rohan",c:"var(--men)",e:"rohan",title:"The Kings of the Mark",
 intro:"Eorl the Young rode to Gondor's aid in T.A. 2510 and was given Calenardhon, which became Rohan. Three lines of kings followed; the Third Line ended in Théoden, and passed through his sister to Éomer.",
 roots:[
 {n:"Eorl the Young",s:"1st King of the Mark",c:[{gap:"… First Line, to Helm Hammerhand (9th) …",c:[
  {n:"Fréaláf Hildeson",s:"10th King · nephew of Helm · begins Second Line",c:[{gap:"… Second Line …",c:[
   {n:"Fengel",s:"15th King",c:[
    {n:"Thengel",s:"16th King",sp:"Morwen of Lossarnach",c:[
     {n:"Théoden",s:"17th King · fell at the Pelennor",k:1,sp:"Elfhild",c:[{n:"Théodred",s:"Second Marshal · slain at the Isen"}]},
     {n:"Théodwyn",sp:"Éomund, Chief Marshal",c:[
      {n:"Éomer",s:"18th King · begins Third Line",k:1,sp:"Lothíriel of Dol Amroth",c:[{n:"Elfwine the Fair",s:"19th King"}]},
      {n:"Éowyn",s:"Lady of the Shield-arm · slew the Witch-king",k:1,sp:"Faramir of Gondor",j:"men"}]},
     {n:"other daughters",s:"Théodwyn was the youngest of five"}]}]}]}]}]}]}
 ]},
hobbits:{label:"Hobbits",c:"var(--hob)",e:"hobbits",title:"Bagginses, Tooks, Brandybucks & Gamgees",
 intro:"The Shire families are tangled together. Bilbo and Frodo were both grandchildren of the Old Took through their mothers' lines; Merry and Pippin were cousins through Adalgrim Took; Sam's daughter married Pippin's son.",
 roots:[
 {n:"Gerontius 'the Old Took'",s:"Thain · 1190–1320 S.R. · lived 130 years",c:[
  {n:"Isengrim III",s:"Thain"},{n:"Isumbras IV",s:"Thain"},
  {n:"Hildigrim",sp:"Rosa Baggins",c:[{n:"Adalgrim",c:[
   {n:"Paladin II",s:"Thain",sp:"Eglantine Banks",c:[
    {n:"Pearl"},{n:"Pimpernel"},{n:"Pervinca"},
    {n:"Peregrin 'Pippin' Took",s:"of the Fellowship · Thain · b. 1390 S.R.",k:1,sp:"Diamond of Long Cleeve",c:[
     {n:"Faramir Took",sp:"Goldilocks Gamgee"}]}]},
   {n:"Esmeralda",sp:"Saradoc Brandybuck",nt:"Mother of Merry: this is why Merry and Pippin are first cousins."}]}]},
  {n:"Belladonna",sp:"Bungo Baggins",c:[{n:"Bilbo Baggins",s:"Ring-bearer · b. 1290 S.R.",k:1}]},
  {n:"Mirabella",sp:"Gorbadoc 'Broadbelt' Brandybuck",c:[
   {n:"Rorimac 'Old Rory'",s:"Master of Buckland",sp:"Menegilda Goold",c:[
    {n:"Saradoc 'Scattergold'",s:"Master of Buckland",sp:"Esmeralda Took",c:[
     {n:"Meriadoc 'Merry' Brandybuck",s:"of the Fellowship · Master of Buckland · b. 1382 S.R.",k:1,sp:"Estella Bolger"}]},
    {n:"Merimac",c:[{n:"Berilac"}]}]},
   {n:"Primula",sp:"Drogo Baggins",c:[{n:"Frodo Baggins",s:"Ring-bearer · b. 1368 S.R.",k:1,nt:"Orphaned when his parents drowned; adopted by Bilbo, his cousin on both sides."}]},
   {n:"Saradas",c:[{n:"Seredic"}]},{n:"Dodinas"},{n:"Dinodas"},{n:"Asphodel"}]},
  {n:"Donnamira",sp:"Hugo Boffin"},{n:"Isembold"},{n:"Hildifons"},{n:"Isengar"}]},
 {n:"Balbo Baggins",sp:"Berylla Boffin",c:[
  {n:"Mungo",sp:"Laura Grubb",c:[
   {n:"Bungo",sp:"Belladonna Took",c:[{n:"Bilbo Baggins",s:"Ring-bearer",k:1}]},
   {n:"Belba",sp:"Rudigar Bolger"},
   {n:"Longo",sp:"Camellia Sackville",c:[{n:"Otho Sackville-Baggins",sp:"Lobelia Bracegirdle",k:1,c:[{n:"Lotho 'Pimple'",s:"Chief of the Shire, 1418–19",k:1}]}]},
   {n:"Linda",sp:"Bodo Proudfoot",c:[{n:"Odo Proudfoot",c:[{n:"Olo",c:[{n:"Sancho"}]}]}]},
   {n:"Bingo",sp:"Chica Chubb",c:[{n:"Falco Chubb-Baggins"}]}]},
  {n:"Pansy",sp:"Fastolph Bolger"},{n:"Ponto",c:[{n:"Posco",c:[{n:"Angelica"}]},{n:"Porto"},{n:"Peony"}]},
  {n:"Largo",sp:"Tanta Hornblower",c:[{n:"Fosco",sp:"Ruby Bolger",c:[
   {n:"Dora"},{n:"Drogo",sp:"Primula Brandybuck",c:[{n:"Frodo Baggins",s:"Ring-bearer",k:1}]},{n:"Dudo",c:[{n:"Daisy"}]}]}]},
  {n:"Lily",sp:"Togo Goodbody"}]},
 {n:"Hamfast 'the Gaffer' Gamgee",s:"gardener at Bag End",k:1,sp:"Bell Goodchild",c:[
  {n:"Hamson"},{n:"Halfred"},{n:"Daisy"},{n:"May"},
  {n:"Samwise Gamgee",s:"Ring-bearer · Mayor of the Shire · b. 1380 S.R.",k:1,sp:"Rose 'Rosie' Cotton",nt:"Thirteen children, in order of birth.",c:[
   {n:"Elanor the Fair"},{n:"Frodo Gardner"},{n:"Rose"},{n:"Merry"},{n:"Pippin"},{n:"Goldilocks",sp:"Faramir Took"},
   {n:"Hamfast"},{n:"Daisy"},{n:"Primrose"},{n:"Bilbo"},{n:"Ruby"},{n:"Robin"},{n:"Tolman (Tom)"}]},
  {n:"Marigold",sp:"Tom Cotton"}]}
 ]},
dwarves:{label:"Dwarves",c:"var(--dwa)",e:"dwarves",title:"The House of Durin",
 intro:"Durin the Deathless was the eldest of the Seven Fathers of the Dwarves. His heirs ruled Khazad-dûm until the Balrog, then Erebor. Thorin's Company in The Hobbit was largely made up of his kin, and Gimli descends from a cadet branch.",
 roots:[
 {n:"Durin I 'the Deathless'",s:"Eldest of the Seven Fathers",c:[{gap:"… Durin II to VI; the Balrog wakes in T.A. 1980 …",c:[
  {n:"Thráin I",s:"founds the Kingdom under the Mountain, T.A. 1999",c:[{gap:"… to …",c:[
  {n:"Náin II",c:[
   {n:"Dáin I",s:"slain by a cold-drake, T.A. 2589",c:[
    {n:"Thrór",s:"King under the Mountain · slain in Moria",c:[
     {n:"Thráin II",s:"lost the last of the Seven Rings",c:[
      {n:"Thorin II Oakenshield",s:"King under the Mountain · d. Battle of Five Armies",k:1},
      {n:"Frerin",s:"slain at Azanulbizar"},
      {n:"Dís",s:"the only dwarf-woman named in the legendarium",c:[{n:"Fíli",k:1},{n:"Kíli",k:1}]}]}]},
    {n:"Frór",s:"slain by a cold-drake"},
    {n:"Grór",s:"Lord of the Iron Hills",c:[{n:"Náin",s:"slain by Azog at Azanulbizar",c:[
     {n:"Dáin II Ironfoot",s:"King under the Mountain after Thorin",k:1,c:[{n:"Thorin III Stonehelm",s:"King after him"}]}]}]}]},
   {n:"Borin",s:"younger son of Náin II",c:[{n:"Farin",c:[
    {n:"Fundin",c:[{n:"Balin",s:"Lord of Moria, died there",k:1},{n:"Dwalin",k:1}]},
    {n:"Gróin",c:[{n:"Óin",s:"died in Moria",k:1},{n:"Glóin",k:1,c:[{n:"Gimli Elf-friend",s:"of the Fellowship · Lord of the Glittering Caves",k:1}]}]}]}]}]}]}]}]}]},
 {n:"Other members of Thorin's Company",s:"not of Durin's direct line",nt:"Bifur, Bofur and Bombur were from Moria-dwarf families of other lineage; Dori, Nori and Ori were distantly related to Thorin, but Tolkien gives no tree for them.",c:[
  {n:"Bifur"},{n:"Bofur",c:[]},{n:"Bombur",s:"brother of Bofur"},{n:"Dori"},{n:"Nori"},{n:"Ori",s:"kept the Book of Mazarbul"}]}
 ]}
};
const ALIAS={"Valandil (series)":"Valandil (The Rings of Power)","Rowan of Tirharad":"Rowan (Southlands)","Thrain (series)":"Thrain (The Rings of Power)","Damrod (series)":"Damrod (The Rings of Power)","Nori Brandyfoot":"Elanor Brandyfoot","Tar-Míriel":"Tar-Míriel","Elwë Singollo · Thingol":"Thingol","Ereinion Gil-galad":"Gil-galad","Peregrin 'Pippin' Took":"Peregrin Took","Meriadoc 'Merry' Brandybuck":"Meriadoc Brandybuck","Gimli Elf-friend":"Gimli","Lúthien Tinúviel":"Lúthien","Beren Erchamion":"Beren","Dior Eluchíl":"Dior","Eärendil the Mariner":"Eärendil","Elros Tar-Minyatur":"Elros","Idril Celebrindal":"Idril","Finrod Felagund":"Finrod","Elendil the Tall":"Elendil","Arwen Undómiel":"Arwen","Legolas Greenleaf":"Legolas","Elwing the White":"Elwing","Ar-Pharazôn the Golden":"Ar-Pharazôn","Hamfast 'the Gaffer' Gamgee":"Hamfast Gamgee","Gerontius 'the Old Took'":"Gerontius Took","Lotho 'Pimple'":"Lotho Sackville-Baggins","Elfwine the Fair":"Elfwine","Durin I 'the Deathless'":"Durin the Deathless","Thorin II Oakenshield":"Thorin II"};
const SKIP=new Set(["Merry","Pippin","Rose","Hamfast","Daisy","May","Bilbo","Ruby","Robin","Primrose","Goldilocks","Tolman (Tom)","daughters","other daughters","Other members of Thorin's Company","Pearl","Pimpernel","Pervinca","Finduilas","Frodo Gardner","Hamson","Halfred","Marigold","Dora","Dudo","Peony","Porto","Posco"]);
const wt=n=>SKIP.has(n)?null:(ALIAS[n]||n.replace(/['‘][^'’]*['’]/g,"").split("·")[0].replace(/\s+/g," ").trim());
/* portraits: film and series stills saved locally in images/ (see portraits.js) */
const ORDER=["elves","half","men","rohan","hobbits","dwarves"];
EM.rop='<circle cx="12" cy="13.5" r="6.5"/><circle cx="12" cy="13.5" r="2.4"/><path d="M9.5 7 12 3l2.5 4"/>';
T.rop={label:"Rings of Power",c:"var(--accent)",e:"rop",title:"The Rings of Power: the Second Age",
 intro:"The people of Amazon's series, set in the Second Age. Book characters appear with their series roles; those marked Series original were created for the show. Relationships follow the series and can differ from Tolkien's books.",
 roots:[
 {gap:"Elves of Lindon & Eregion",c:[
  {n:"Gil-galad",s:"High King of the Elves in Lindon",k:1,j:"elves"},
  {n:"Galadriel",s:"Commander of the Northern Armies",k:1,j:"elves"},
  {n:"Elrond",s:"envoy of Gil-galad · friend of Durin IV",k:1,j:"half"},
  {n:"Celebrimbor",s:"Lord Smith of Eregion · forger of the Rings",k:1,j:"elves"},
  {n:"Círdan",s:"Shipwright of the Grey Havens",k:1}]},
 {gap:"The Southlands",c:[
  {n:"Arondir",s:"Silvan Elf · captain of the watch",x:1},
  {n:"Médhor",s:"Silvan Elf · watched over the Men of the Southlands",x:1},
  {n:"Bronwyn",s:"healer of Tirharad",x:1,c:[{n:"Theo",s:"her son",x:1}]},
  {n:"Rowan of Tirharad",s:"Southlander of Tirharad",x:1}]},
 {gap:"Númenor",c:[
  {n:"Tar-Palantir",s:"24th King of Númenor",c:[{n:"Tar-Míriel",s:"his daughter · last rightful heir of Númenor"}]},
  {n:"Ar-Pharazôn",s:"25th and last King of Númenor",c:[{n:"Kemen",s:"his son",x:1}]},
  {n:"Elendil",s:"Lord of Andúnië · father of Isildur and Anárion",k:1,j:"men",c:[
   {n:"Isildur",s:"his son · cut the Ring from Sauron's hand",k:1,j:"men"},
   {n:"Anárion",s:"his younger son",j:"men"},
   {n:"Eärien",s:"his daughter in the series",x:1}]},
  {n:"Valandil (series)",s:"Man of Númenor · friend of Isildur",x:1},
  {n:"Ontamo",s:"Man of Númenor · friend of Isildur and Valandil",sp:"Mairen (fiancée)",x:1}]},
 {gap:"Harfoots & Stoors",c:[
  {n:"Largo Brandyfoot",s:"Harfoot",sp:"Rose (1st, d.), Marigold (2nd)",x:1,c:[
   {n:"Nori Brandyfoot",s:"Elanor Kellamark · Harfoot who befriends the Stranger",x:1},
   {n:"Dilly Brandyfoot",s:"Nori's sister",x:1}]},
  {n:"Rose Brandyfoot",s:"Largo's first wife · mother of Nori and Dilly",x:1},
  {n:"Marigold Brandyfoot",s:"Largo's second wife",x:1},
  {n:"Poppy Proudfellow",s:"Nori's friend",x:1},
  {n:"Sadoc Burrows",s:"Trailfinder who led the Harfoot village",x:1},
  {n:"Malva Meadowgrass",s:"Harfoot ancestor · lived in Rhovanion",x:1},
  {n:"Miles Brightapple",s:"Harfoot lost in the mountain snows",x:1},
  {n:"Gundabale Earthauler",s:"Stoor who led a village in western Rhûn",x:1}]},
 {gap:"Dwarves of Khazad-dûm",c:[
  {n:"Durin III",s:"King of Durin's Folk · bearer of the Dwarf-ring",c:[
   {n:"Durin IV",s:"King of Khazad-dûm · friend of Elrond",sp:"Disa",c:[]},
   {n:"Thrain (series)",s:"brother of Durin IV",x:1}]},
  {n:"Disa",s:"Dwarven princess · wife of Durin IV",x:1},
  {n:"Narvi",s:"Dwarf of Khazad-dûm · friend of Celebrimbor"}]},
 {gap:"Sauron & his servants",c:[
  {n:"Sauron",s:"the Dark Lord · the Lord of the Rings",k:1,nt:"Appears in the series under the name Halbrand.",c:[
   {n:"Halbrand",s:"the guise Sauron wears in the series",x:1}]},
  {n:"Adar",s:"Lord-father of the Orcs",x:1,c:[
   {n:"Waldreg",s:"barkeep of Tirharad turned commander in Adar's forces",x:1},
   {n:"Hagen",s:"Southlander who swore to serve Adar",x:1},
   {n:"Damrod (series)",s:"hill-troll in Adar's host",x:1}]}]},
 {gap:"The wider world",c:[
  {n:"Tom Bombadil",s:"Master of wood, water and hill",k:1,sp:"Goldberry"},
  {n:"Goldberry",s:"the River-daughter",k:1}]}
 ]};
Object.assign(ALIAS,BEINGS_ALIAS);Object.assign(T,BEINGS);ORDER.push("wizards","species","villain");
EM.wizards='<path d="M12 2.5 6.5 16h11z"/><path d="M3.5 18.5h17"/><path d="M9 21.5h6"/>';
EM.species='<path d="M4 18c1-5 3-9 6-10 2-.6 3-2 3.5-4l2.5 3-1 2c2 1 3.500 4 3.500 9"/><path d="M8 18l1.500-3 1.500 3 1.500-3L14 18"/>';
EM.villain='<path d="M2.500 12s3.500-6.500 9.500-6.500S21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><ellipse cx="12" cy="12" rx="1.600" ry="4"/>';
ORDER.push("rop");
const KD={"Gil-galad": "elves", "Galadriel": "elves", "Celebrimbor": "elves", "Círdan": "elves", "Arondir": "elves", "Médhor": "elves", "Elrond": "half", "Bronwyn": "men", "Theo": "men", "Rowan of Tirharad": "men", "Tar-Palantir": "men", "Tar-Míriel": "men", "Ar-Pharazôn": "men", "Kemen": "men", "Elendil": "men", "Isildur": "men", "Anárion": "men", "Eärien": "men", "Valandil (series)": "men", "Ontamo": "men", "Waldreg": "men", "Hagen": "men", "Largo Brandyfoot": "hobbits", "Nori Brandyfoot": "hobbits", "Dilly Brandyfoot": "hobbits", "Rose Brandyfoot": "hobbits", "Marigold Brandyfoot": "hobbits", "Poppy Proudfellow": "hobbits", "Sadoc Burrows": "hobbits", "Malva Meadowgrass": "hobbits", "Miles Brightapple": "hobbits", "Gundabale Earthauler": "hobbits", "Durin III": "dwarves", "Durin IV": "dwarves", "Thrain (series)": "dwarves", "Disa": "dwarves", "Narvi": "dwarves"};
(function w(l){for(const o of l){if(o.n)o.kd=KD[o.n]||"other";w(o.c||[])}})(T.rop.roots);

