#!/usr/bin/env python3
"""Build scene.json for Isang Pritong Manok Part 1 (FULL text, frames only).
Beat text is copied exactly from Railhie's Part 1; coverage is verified
against ~/workspace/your_files/isang-pritong-manok/story-part1-original.md.
cast entry: [who, x, z, act, expr]  (jay=kuya, patrick=tatay, jonathan=bunso)
hero: [x,y,z,radius] camera prop box or null. set: backdrop kind.
"""
import json, re, pathlib

J, P, N = 'jay', 'patrick', 'jonathan'
# text, caption, set, cast, hero, size
B = [
 ("Hi! Ako nga pala si Jay.", "AKO SI JAY", "barrio",
  [[J,0,-0.8,'wave','happy']], None, "MS"),
 ("Ang tatay ko naman ay si Patrick, at mayroon akong nakababatang kapatid na si Jonathan.",
  "SI PATRICK AT JONATHAN", "barrio",
  [[J,-0.95,-0.8,'present','happy'],[P,0,-0.85,'idle','neutral'],[N,0.9,-0.8,'wave','grin']], None, "FS"),
 ("Simple lang ang buhay namin. Hindi kami mayaman, at minsan nga ay kailangan pa naming magtipid para lang may maihain sa hapag-kainan araw-araw.",
  "SIMPLE LANG ANG BUHAY", "hapag",
  [[J,-1.05,-0.7,'idle','neutral'],[P,0.62,-1.95,'idle','neutral'],[N,1.25,-0.7,'idle','neutral']], [0,0.85,-1.55,0.55], "FS"),
 ("Si Papa ay isang construction worker. Araw-araw siyang nagtatrabaho sa ilalim ng mainit na sikat ng araw.",
  "CONSTRUCTION WORKER SI PAPA", "construction",
  [[J,-0.95,-0.8,'present','neutral'],[P,0.35,-0.85,'reach','tired']], None, "FS"),
 ("Mabigat ang kanyang trabaho, pero tinitiis niya ang lahat para lang may maipakain sa amin.",
  "TINITIIS NIYA ANG LAHAT", "construction",
  [[P,-0.2,-0.85,'push','tired'],[J,0.85,-0.8,'idle','worried'],[N,1.45,-0.75,'idle','sad']], None, "FS"),
 ("Sa kabila ng kanyang pagsisikap, hindi pa rin sapat ang kinikita niya dahil marami kaming kailangang gastusin.",
  "HINDI PA RIN SAPAT", "bayarin",
  [[P,-0.55,-0.8,'think','worried'],[J,0.65,-0.8,'idle','sad']], [0,1.9,-3.1,1.05], "FS"),
 ("May pambayad pa kami sa kuryente, tubig, renta sa bahay, at pambili ng pagkain.",
  "KURYENTE TUBIG RENTA", "bayarin",
  [[P,-0.7,-0.8,'point','worried'],[J,0.55,-0.8,'idle','neutral'],[N,1.25,-0.75,'idle','neutral']], [0,1.9,-3.1,1.05], "FS"),
 ("Kaya naman, madalas ay simpleng ulam lang ang kinakain namin.",
  "SIMPLENG ULAM LANG", "hapag",
  [[J,-1.05,-0.7,'idle','neutral'],[P,0.62,-1.95,'idle','neutral'],[N,1.25,-0.7,'idle','sad']], [0,0.85,-1.55,0.55], "FS"),
 ("Pero may isang bagay kaming magkapatid na matagal nang pinapangarap. Ang makakain ng isang buong pritong manok.",
  "ISANG BUONG PRITONG MANOK", "hapag_manok",
  [[J,-1.05,-0.7,'present','happy'],[N,1.05,-0.7,'cheer','grin']], [-0.25,1.05,-1.55,0.58], "FS"),
 ("Tuwing dumadaan kami sa tindahan ng mga lechon manok, palagi namin itong tinitingnan. Napapahinto kami dahil sa bango at itsura nito.",
  "NAPAPAHINTO KAMI SA BANGO", "tindahan_lechon",
  [[J,-0.85,-0.7,'idle','surprised'],[N,0.55,-0.7,'point','grin']], [0,2.0,-3.0,1.0], "FS"),
 ("Pero hanggang tingin lang kami dahil alam naming hindi namin kayang bilhin iyon.",
  "HANGGANG TINGIN LANG", "tindahan_lechon",
  [[J,-0.95,-0.7,'slump','sad'],[P,0.05,-0.85,'shrug','sad'],[N,0.95,-0.7,'idle','sad']], [0,2.0,-3.0,1.0], "FS"),
 ("Isang araw, habang naglalakad kaming tatlo pauwi mula sa palengke, napadaan na naman kami sa isang tindahan ng pritong manok.",
  "PAUWI MULA SA PALENGKE", "palengke",
  [[J,-1.0,-0.8,'walk','neutral'],[P,0,-0.9,'walk','neutral'],[N,0.95,-0.8,'walk','happy']], None, "FS"),
 ("Napatingin si Jonathan sa mga nakasabit na manok sa loob ng tindahan.",
  "MGA NAKASABIT NA MANOK", "tindahan_prito",
  [[J,-1.0,-0.7,'idle','neutral'],[P,-0.05,-0.85,'idle','neutral'],[N,0.9,-0.65,'point','surprised']], [0,2.0,-3.0,1.0], "FS"),
 ("Jonathan: Pa, ang sarap siguro kung makakakain tayo niyan.",
  "ANG SARAP SIGURO", "tindahan_prito",
  [[N,-0.55,-0.7,'talk','grin'],[P,0.55,-0.85,'idle','happy']], [0,2.0,-3.0,1.0], "FS"),
 ("Patrick: Oo naman, anak. Masarap talaga iyan.",
  "MASARAP TALAGA IYAN", "tindahan_prito",
  [[P,-0.45,-0.85,'talk','happy'],[N,0.6,-0.7,'idle','grin']], [0,2.0,-3.0,1.0], "FS"),
 ("Jonathan: Pa, kailan kaya tayo makakabili niyan? Kahit isa lang po.",
  "KAHIT ISA LANG PO", "tindahan_prito",
  [[J,-1.05,-0.7,'idle','sad'],[N,-0.05,-0.65,'talk','worried'],[P,0.95,-0.85,'idle','sad']], [0,2.0,-3.0,1.0], "FS"),
 ("Napahinto si Papa at ngumiti nang bahagya.",
  "NGUMITI NANG BAHAGYA", "tindahan_prito",
  [[P,0,-0.85,'idle','happy'],[N,0.9,-0.7,'idle','neutral'],[J,-0.95,-0.7,'idle','neutral']], [0,2.0,-3.0,1.0], "FS"),
 ("Patrick: Pasensya na, anak. Hindi pa kaya ng pera ni Tatay ngayon. Marami pa tayong kailangang bayaran sa bahay.",
  "HINDI PA KAYA NI TATAY", "tindahan_prito",
  [[P,-0.5,-0.85,'talk','sad'],[N,0.6,-0.7,'idle','sad'],[J,1.3,-0.7,'idle','sad']], [0,2.0,-3.0,1.0], "FS"),
 ("Jonathan: Kahit minsan lang po? Gusto ko rin po kasing matikman.",
  "GUSTO KO RING MATIKMAN", "tindahan_prito",
  [[N,-0.5,-0.65,'talk','worried'],[P,0.6,-0.85,'idle','sad']], [0,2.0,-3.0,1.0], "FS"),
 ("Patrick: Huwag kang mag-alala, anak. Kapag nakatanggap si Tatay ng bonus ngayong Pasko, susubukan nating bumili. Basta magtipid muna tayo, ha?",
  "BONUS NGAYONG PASKO", "tindahan_pasko",
  [[P,-0.55,-0.85,'talk','happy'],[N,0.55,-0.7,'idle','surprised'],[J,1.3,-0.7,'idle','happy']], [0,2.0,-3.0,1.0], "FS"),
 ("Jonathan: Talaga po, Pa? Patrick: Oo naman, anak. Pangako, gagawin ni Tatay ang lahat ng makakaya niya.",
  "PANGAKO NI TATAY", "tindahan_pasko",
  [[N,-0.55,-0.65,'bounce','grin'],[P,0.35,-0.85,'talk','proud']], [0,2.0,-3.0,1.0], "FS"),
 ("Masayang ngumiti si Jonathan sa sinabi ni Papa.",
  "MASAYANG NGUMITI", "tindahan_pasko",
  [[N,-0.35,-0.4,'cheer','grin'],[P,0.85,-0.85,'idle','happy'],[J,-0.95,-0.75,'idle','happy']], [0,2.0,-3.0,1.0], "FS"),
 ("Pero ako, nanatiling tahimik habang naglalakad. Nalulungkot ako.",
  "NANATILING TAHIMIK AKO", "daan",
  [[J,-0.35,-0.65,'tiredWalk','sad'],[P,0.75,-1.15,'walk','neutral'],[N,1.45,-1.1,'walk','happy']], None, "FS"),
 ("Hindi dahil sa hindi kami makakabili ng pritong manok, kundi dahil nakikita kong nahihirapan si Papa para lang maibigay sa amin ang mga pangunahing pangangailangan.",
  "NAHIHIRAPAN SI PAPA", "daan",
  [[J,-0.75,-0.65,'idle','sad'],[P,0.65,-0.9,'tiredWalk','tired']], None, "FS"),
 ("Araw-araw siyang nagpapagod sa construction site. Minsan, umuuwi siyang pagod na pagod, halos hindi na makakilos sa sakit ng kanyang katawan.",
  "PAGOD NA PAGOD SI PAPA", "uwi",
  [[P,-0.35,-0.8,'slump','tired'],[J,0.75,-0.75,'idle','worried']], None, "FS"),
 ("Pero kahit ganoon, kinabukasan ay papasok pa rin siya para kumita.",
  "PAPASOK PA RIN SIYA", "construction",
  [[P,0.1,-0.85,'walk','proud'],[J,-1.0,-0.8,'wave','happy'],[N,1.1,-0.75,'wave','happy']], None, "FS"),
 ("Alam kong gusto rin niyang ibigay sa amin ang mga bagay na gusto namin. Pero paano niya iyon magagawa kung halos lahat ng kanyang kinikita ay napupunta lang sa mga bayarin?",
  "NAPUPUNTA LANG SA BAYARIN", "bayarin",
  [[J,-0.8,-0.7,'think','sad'],[P,0.55,-0.85,'shrug','worried']], [0,1.9,-3.1,1.05], "FS"),
 ("Sa panahon ngayon, patuloy na tumataas ang presyo ng mga bilihin. Kahit ang simpleng pagkain ay kailangan pang pagkasyahin sa maliit na perang natitira.",
  "TUMATAAS ANG PRESYO", "palengke",
  [[J,-0.85,-0.75,'idle','worried'],[P,0.35,-0.9,'think','worried'],[N,1.2,-0.75,'idle','sad']], None, "FS"),
 ("Hindi namin hinihiling na makabili ng mamahaling pagkain. Hindi rin namin pinapangarap na magkaroon ng maraming bagay.",
  "HINDI MAMAHALING PAGKAIN", "hapag",
  [[J,-1.05,-0.7,'shrug','neutral'],[P,0.62,-1.95,'idle','neutral'],[N,1.25,-0.7,'shrug','neutral']], [0,0.85,-1.55,0.55], "FS"),
 ("Ang gusto lang naman namin ay makakain ng isang buong pritong manok.",
  "ISANG BUONG PRITONG MANOK", "hapag_manok",
  [[J,-1.05,-0.7,'present','happy'],[P,0.62,-1.95,'idle','happy'],[N,1.25,-0.7,'cheer','grin']], [-0.25,1.05,-1.55,0.58], "FS"),
 ("Kahit isang beses lang sa buong buhay namin.",
  "KAHIT ISANG BESES LANG", "hapag_manok",
  [[N,-0.6,-0.65,'point','grin'],[J,0.65,-0.7,'idle','happy']], [-0.25,1.05,-1.55,0.58], "FS"),
 ("At kung sakaling matupad man ang pangarap na iyon, ayos lang kahit hati-hati kaming tatlo ni Papa.",
  "HATI-HATI KAMING TATLO", "hapag_manok",
  [[J,-1.05,-0.7,'present','happy'],[P,0.62,-1.95,'present','happy'],[N,1.25,-0.7,'cheer','grin']], [-0.25,1.05,-1.55,0.58], "FS"),
 ("Dahil para sa amin, hindi mahalaga kung gaano karami ang pagkain sa aming hapag-kainan. Ang mahalaga, sama-sama kaming pamilya.",
  "SAMA-SAMA KAMING PAMILYA", "hapag_manok",
  [[J,-1.0,-0.7,'cheer','grin'],[P,0.62,-1.95,'cheer','grin'],[N,1.25,-0.7,'cheer','grin']], [-0.25,1.05,-1.55,0.58], "FS"),
]

scene = {
  "title": "Isang Pritong Manok — Part 1",
  "ground": "dirt",
  "sky": ["#2f66c4", "#77aae6", "#ffe3b8"],
  "cloud": "rgba(255,238,218,.9)", "fog": "#f1d9b8", "sun": "#ffd59a",
  "sunI": 2.3, "ambI": 0.16, "hemiI": 0.85,
  "beats": [{"text": t, "caption": c, "set": s, "cast": cast, "hero": hero, "size": size}
            for t, c, s, cast, hero, size in B],
  "items": [
    {"type": "big_tree"}, {"type": "grass"}, {"type": "flowers"},
    {"type": "house", "p": [-5.2, 0, -6], "ry": 0.45},
    {"type": "house", "p": [6, 0, -8.5], "ry": -0.45},
    {"type": "palm", "p": [-3.4, 0, -8], "ry": 0.45},
    {"type": "palm", "p": [4.6, 0, -9.5], "ry": -0.5},
    {"type": "bench", "p": [2.6, 0, -3.3]},
    {"type": "jar", "p": [3.4, 0, -3.8]},
    {"type": "clothesline", "p": [-5, 0, -2.9]},
    {"type": "pump", "p": [-2.9, 0, -3.5]},
  ],
}
out = pathlib.Path(__file__).with_name("scene.json")
out.write_text(json.dumps(scene, ensure_ascii=False, indent=1))

# coverage check vs original
orig = pathlib.Path.home().joinpath(
    "workspace/your_files/isang-pritong-manok/story-part1-original.md").read_text()
body = orig.split("PART 1", 1)[1].split("**END OF PART 1**")[0]
norm = lambda s: re.sub(r"[^a-z0-9 ]", " ", s.lower().replace("**", " ")).split()
# speaker labels in original are bold names; beat text uses "Jonathan:" form
o, b = norm(body), norm(" ".join(x[0] for x in B))
print("beats", len(B), "orig words", len(o), "beat words", len(b))
print("coverage exact word sequence:", o == b)
if o != b:
    for i, (x, y) in enumerate(zip(o, b)):
        if x != y:
            print("first diff at", i, o[max(0,i-6):i+6], "||", b[max(0,i-6):i+6]); break
    print("orig tail", o[-8:], "beat tail", b[-8:])
print("est duration s @2wps +0.6/beat:", round(len(b)/2 + 0.6*len(B), 1))
