
'use strict'
module.exports=html=>require('./patch.cjs')(html,({put,before})=>{
 for(const k of ['name="version" content="',html.includes('Dungeon Roguelike · Demo · ')?'Dungeon Roguelike · Demo · ':'Dungeon Roguelike · ',"release:'","ydNoticeVersion='","ydNotesVersion='","DEMO   /   ","PREVIEW   /   "])put(k+'0.39.8',k+'0.39.9')
 put('SAVE_VER = 1;','SAVE_VER = 2;\n  const compatible399=sv=>sv&&(sv.v===1&&sv.gv===65||sv.v===SAVE_VER&&sv.gv===LOG_VERSION);')
 put('const LOG_VERSION = 65;', 'const LOG_VERSION = 66;')
 put('canonical && sv.gv===LOG_VERSION','canonical && compatible399(sv)')
 put('!sv || sv.v!==SAVE_VER || !sv.run?.layout','!compatible399(sv) || !sv.run?.layout')
 put('!packet || packet.gv !== LOG_VERSION || packet.at !== sv.at','!packet || !compatible399(sv) || (packet.gv!==sv.gv && packet.gv!==LOG_VERSION) || packet.at !== sv.at')
 put('save.v === SAVE_VER && save.gv === LOG_VERSION && nat(save.at)','compatible399(save) && nat(save.at)')
 before("      ['Beta 0.39.8',[",`      ['Beta 0.39.9',[
      ['0.39.9',"map",L("Kto niesie Serce?","Who has the Heart?"),L("Na podzielonym ekranie rubinowa krawędź wskazuje widok z nosicielem. Strach zapełnia pierścień według odwagi każdego bohatera.","In split view the ruby edge marks the carrier’s camera. Fear fills the ring according to each hero’s courage.")],
      ['0.39.9',"map",L("Dwadzieścia sal badań","Twenty research halls"),L("Przełączaj się między Rodzinami i Lochem. Wyszukaj projekt po nazwie albo wróć do ostatnio odwiedzonych sal. Wydane korony i odblokowane projekty zostają z Tobą.","Switch between Families and Dungeon. Search by project name or return to recent halls. You keep your unlocked projects and credit for Crowns spent.")],
      ['0.39.9',"gallery",L("Rodziny po dziesięć projektów","Ten projects in each family"),L("Rozwiń własną strategię. Wypróbuj nowe pułapki, potwory, komnaty i klimaty. Odkrywaj ich karty, rozmowy i zlecenia.","Build your strategy with new traps, monsters, rooms and climates. Discover their cards, conversations and contracts.")],
      ['0.39.9',"map",L("Rozkaz odwrotu","Fall back"),L("Dowódca może zebrać drużynę w bezpiecznym miejscu. Po odpoczynku bohaterowie znów ruszą w głąb lochu.","Leaders can regroup in a safe room. Once rested, heroes will venture deeper into the dungeon.")],
      ['0.39.9',"gear",L("Budowa i obraz","Building and graphics"),L("Przenoszenie obiektów zachowuje gotowe fragmenty lochu. Jakość celuje w 30 FPS, Wydajność w 60 FPS. Oba tryby pozwalają na więcej klatek.","Moving objects reuses the rest of the dungeon. Quality targets 30 FPS, Performance targets 60 FPS. Both can run faster.")]
      ]],
`)
})
