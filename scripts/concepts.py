"""The object catalogue: notarial terms grouped into the objects drawn in the rooms.

Each concept groups the standardised terms (`ObjectStd`, normalised by common.norm_term) that
denote one drawable thing. `a4` names the Appendix 4 line(s) whose household-ownership figures
the site displays for that object, per sample year (the thesis numbers, verbatim).

Patterns are anchored regular expressions on the normalised term.
"""

C = []


def concept(id, en, nl, group, patterns, a4=None, note=None):
    C.append({"id": id, "en": en, "nl": nl, "group": group, "patterns": patterns,
              "a4": a4 or {}, "note": note})


# ------------------------------------------------------------------ seating
concept("chairs", "Chairs", "stoelen", "seating",
        [r"^stoel$", r"^stoel, kamer$", r"^stoelen$", r"^stoel, (riet|bies|matten|klein|eiken|mahonie)"],
        {"1835": ["stoel"], "1880": ["stoel"], "1912": ["stoel"]})
concept("armchair", "Armchairs", "fauteuils", "seating",
        [r"^fauteuil", r"^zetel", r"^stoel, arm", r"^stoel, leun"],
        {"1835": ["fauteuil"], "1880": ["fauteuil", "zetel"], "1912": ["fauteuil", "zetel"]})
concept("sofa", "Sofa", "sofa, canapé", "seating",
        [r"^sofa", r"^canap", r"^divan", r"^ottoman"],
        {"1835": ["canapé", "sofa"], "1880": ["sofa", "canapé"], "1912": ["sofa", "canapé"]})
concept("tabouret", "Footstools and tabourets", "tabouret", "seating",
        [r"^tabouret", r"^voetbank", r"^bank, voet", r"^stoof$"],
        {"1835": ["tabouret", "stoof"], "1880": ["tabouret", "stoof"]},
        note="A stoof is a foot-warmer, a small wooden box holding a dish of embers.")

# ------------------------------------------------------------------ tables
concept("table", "Table", "tafel", "tables",
        [r"^tafel$", r"^tafel, (coulis|coulisse|klein|rond|eet|ovaal|vierkant|plooi|toeslaand|uitschuif)"],
        {"1835": ["tafel"], "1880": ["tafel"], "1912": ["tafel"]})
concept("salontable", "Salon table", "salontafel, guéridon", "tables",
        [r"^tafel, (salon|gueridon|guéridon|thee|midden)", r"^gueridon", r"^guéridon"],
        {"1880": ["tafel, salon-", "tafel, thee-"], "1912": ["tafel, salon"]})
concept("cardtable", "Card table", "speeltafel", "tables",
        [r"^tafel, speel", r"^speeltafel"], {"1835": ["tafel, speel-"], "1880": ["tafel, speel-"]})
concept("worktable", "Work table", "werktafel, naaitafel", "tables",
        [r"^tafel, (werk|naai)"], {"1880": ["tafel, werk-"]})
concept("tablecloth", "Table carpet", "tafeltapijt, tafelkleed", "textiles",
        [r"^tapijt, tafel", r"^kleed, tafel", r"^tafel, tapijt", r"^tafelkleed", r"^tafeltapijt"],
        {"1835": ["tapijt, tafel-"], "1880": ["tapijt, tafel-", "kleed, tafel-"], "1912": ["tafel, tapijt"]})
concept("oilcloth", "Oilcloth", "toile cirée, wasdoek", "textiles",
        [r"^toile ciree", r"^toile cirée", r"^wasdoek", r"^doek, was$"],
        {"1880": ["toile ciree"], "1912": ["toile ciree"]})

# ------------------------------------------------------------------ storage and case furniture
concept("commode", "Chest of drawers", "commode", "storage",
        [r"^commode$", r"^commode, (lade|schuif)", r"^chiffon"], {"1835": ["commode"], "1880": ["commode"]})
concept("cupboard", "Cupboard", "kast, kleerkast", "storage",
        [r"^kast$", r"^kast, (kleer|kleding|hang|leg|linnen|hoek|eiken|eik)", r"^kleerkast", r"^garderobe", r"^armoire"],
        {"1835": ["kast", "kast, kleer-"], "1880": ["kast", "kast, kleer-"], "1912": ["kast", "kast, kleding", "kast, leg"]})
concept("wardrobe_mirror", "Mirrored wardrobe", "spiegelkast", "storage",
        [r"^kast, spiegel", r"^spiegelkast"], {"1912": ["kast, spiegel"]})
concept("glasscase", "Glazed cabinet", "glazen kast", "storage",
        [r"^kast, glaz", r"^kast, glas", r"^vitrine", r"^kast, vitrine"], {"1880": ["kast, glazen-"]})
concept("buffet", "Buffet", "buffet", "storage",
        [r"^buffet", r"^etagere, buffet", r"^étagère, buffet", r"^dressoir"],
        {"1835": ["buffet"], "1880": ["buffet", "étagère, buffet-"], "1912": ["buffet"]})
concept("secretaire", "Secretaire or desk", "secretaire, bureau, lessenaar", "storage",
        [r"^secretaire", r"^secrétaire", r"^bureau", r"^lessenaar"],
        {"1835": ["secretaire", "bureau", "lessenaar"], "1880": ["secretaire", "lessenaar"], "1912": ["secretaire", "bureau"]})
concept("shelves", "Étagère", "étagère", "storage",
        [r"^etagere$", r"^étagère$", r"^rek$", r"^rek, muziek", r"^etagere, (hang|hoek|muziek)", r"^étagère, (hang|hoek|muziek)"],
        {"1880": ["étagère"], "1912": ["etagere"]})
concept("chest", "Chest", "kist, koffer", "storage",
        [r"^kist$", r"^koffer$", r"^kist, (eiken|kleer)"], {"1835": ["kist", "koffer"], "1880": ["kist", "koffer"], "1912": ["koffer"]})

# ------------------------------------------------------------------ sleeping and washing
concept("bed", "Bed", "bed, bedbak", "bed",
        [r"^bak, (bed|slaap)", r"^bed$", r"^bed, (compleet|ijzer|kind|met)", r"^bed met", r"^ledikant",
         r"^troon", r"^lit", r"^bedstede", r"^ressort"],
        {"1835": ["bak, bed", "bed"], "1880": ["bak, bed-", "bed"], "1912": ["bed", "bed, met beddengoed"]})
concept("bedding", "Bedding", "matras, peuluw, sargie", "bed",
        [r"^matras", r"^peuluw", r"^sargie$", r"^zak, stro", r"^sprei", r"^laken, bed", r"^deken", r"^beddengoed",
         r"^goed, bed", r"^kussen, hoofd", r"^bed$"],
        {"1835": ["matras", "peuluw", "sargie"], "1880": ["matras", "peuluw", "sargie"], "1912": ["beddengoed", "bed, met beddengoed"]})
concept("bedcurtain", "Alcove or bed curtains", "alkoofgordijn, bedgordijn", "bed",
        [r"^gordijn, (alkoof|alcoof|bed)", r"^behangsel, bed", r"^hemel, bed", r"^troon en gordijn"],
        {"1835": ["gordijn, alkoof-", "gordijn, bed-"], "1880": ["gordijn, bed-", "hemel, bed-"]})
concept("cradle", "Cradle", "wieg", "bed", [r"^wieg"], {"1880": ["wieg"]})
concept("washstand", "Washstand", "lavabo, waskommode", "washing",
        [r"^lavabo", r"^commode, lavabo", r"^tafel, was", r"^stel, lavabo", r"^garnituur, lavabo", r"^lampet",
         r"^kom, (was|spoel)", r"^toilet$"],
        {"1835": ["lavabo", "lampet"], "1880": ["lavabo", "commode, lavabo-"], "1912": ["lavabo", "commode, lavabo"]})
concept("nightstand", "Night commode", "nachtcommode, nachttafel", "washing",
        [r"^commode, nacht", r"^tafel, nacht", r"^stoel, nacht", r"^kastje, nacht"],
        {"1835": ["commode, nacht-", "tafel, nacht-"], "1880": ["commode, nacht-", "tafel, nacht-"], "1912": ["commode, nacht", "tafel, nacht"]})

# ------------------------------------------------------------------ walls
concept("mirror", "Mirror", "spiegel", "walls",
        [r"^spiegel$", r"^spiegel, (schouw|haard|met|groot|hang|vergulde|trumeau|wand|tussen)", r"^spiegel met", r"^glace", r"^trumeau"],
        {"1835": ["spiegel"], "1880": ["spiegel"], "1912": ["spiegel", "spiegel, met lijst"]})
concept("prints", "Prints", "prenten, platen", "walls",
        [r"^print", r"^plaat$", r"^platen", r"^oleografie", r"^chromo", r"^prent", r"^lijst$", r"^schets"],
        {"1835": ["print", "plaat"], "1880": ["print", "plaat"]})
concept("engravings", "Engravings", "gravures", "walls",
        [r"^gravure", r"^gravuur", r"^etsen", r"^ets$"], {"1880": ["gravure"], "1912": ["gravure"]})
concept("paintings", "Paintings", "schilderijen", "walls",
        [r"^schilderij", r"^tableau", r"^landschap", r"^stilleven", r"^portret$", r"^portret, (familie|olie)"],
        {"1835": ["schilderij", "portret"], "1880": ["schilderij", "portret"], "1912": ["schilderij", "portret"]})
concept("photos", "Photographs", "portretten, foto's", "walls",
        [r"^portret, foto", r"^foto", r"^album"], {"1880": ["foto"]})
concept("barometer", "Barometer", "barometer", "walls", [r"^barometer"], {"1835": ["barometer"], "1880": ["barometer"]})

# ------------------------------------------------------------------ time
concept("pendule", "Mantel clock", "pendule", "time",
        [r"^pendule", r"^regulateur", r"^horloge, (hangend|muur|schouw)", r"^klok"],
        {"1835": ["pendule"], "1880": ["pendule"], "1912": ["pendule", "regulateur"]})
concept("longcase", "Longcase clock", "staande horloge", "time",
        [r"^horloge, staand", r"^horloge$"], {"1835": ["horloge, staand"]},
        note="In the 1835 inventories horloge without qualification is usually a standing clock.")

# ------------------------------------------------------------------ mantelpiece and decoration
concept("garniture", "Mantel garniture", "schouwgarnituur", "mantel",
        [r"^garnituur, (schouw|haard)", r"^garnituur$", r"^stuk, schouw", r"^pendule en kandelaber"],
        {"1880": ["garnituur"], "1912": ["garnituur, schouw"]})
concept("vases", "Vases", "vazen", "mantel",
        [r"^vaas", r"^vazen", r"^coupe", r"^jardini", r"^cachepot", r"^pot, cache", r"^theater, bloem"],
        {"1835": ["vaas", "vaas, bloem-"], "1880": ["vaas", "vaas, bloem-"], "1912": ["vaas", "vaas, bloem"]})
concept("figurines", "Figurines and statuettes", "beelden, figuren", "mantel",
        [r"^beeld$", r"^beeld, (stand|groep|buste|borst|brons)", r"^figuur", r"^standbeeld", r"^postuur", r"^groep, beeld",
         r"^statuet", r"^buste", r"^piedestal", r"^voet met beeld", r"^terracotta", r"^chasseur", r"^snuisterij", r"^bibelot"],
        {"1880": ["beeld", "figuur"], "1912": ["beeld", "postuur"]})
concept("plants", "Flower pots", "bloempotten", "mantel",
        [r"^pot, bloem", r"^bloem", r"^houder, bloem", r"^voet met bloem"], {"1835": ["pot, bloem-"], "1880": ["pot, bloem-"], "1912": ["pot, bloem"]})
concept("birdcage", "Bird cage", "vogelkooi", "mantel",
        [r"^kooi", r"^huis, vogel", r"^vogelkooi"], {"1835": ["huis, vogel-"], "1880": ["kooi, vogel-"]})

# ------------------------------------------------------------------ devotion
concept("crucifix", "Crucifix", "kruisbeeld", "devotion",
        [r"^crucifix", r"^kruis$", r"^beeld, (kruis|christus)", r"^voet, kruis", r"^kruisvoet", r"^kruisbeeld"],
        {"1835": ["crucifix", "voet, kruis-", "beeld, Christus-"], "1880": ["crucifix"]})
concept("madonna", "Statue of the Virgin or a saint", "beeld (O.L.Vrouw, heilige)", "devotion",
        [r"^beeld, (olv|o l v|maria|heilig|religi|onze|sint|anthon|jozef|christus en)", r"^beeld, christusenmaria"],
        {"1835": ["beeld, religieus"], "1880": ["beeld, religie"], "1912": ["beeld, religieus"]})
concept("holywater", "Holy-water stoup", "wijwatervat", "devotion",
        [r"^vat, wijwater", r"^wijwatervat"], {"1835": ["vat, wijwater-"], "1880": ["wijwatervat"]})

# ------------------------------------------------------------------ heating
concept("stove", "Stove", "kachel, stoof", "heating",
        [r"^kachel", r"^stoof, vuur", r"^vuur$", r"^cuisini", r"^fornuis", r"^poel", r"^stoof, kolom", r"^kachel, kolom",
         r"^leuvense", r"^vuur, (leuvens|ijzer|kolom)"],
        {"1835": ["kachel", "cuisinière"], "1880": ["kachel", "vuur", "cuisinière"], "1912": ["vuur", "cuisiniere", "fornuis"]})
concept("openfire", "Open fire", "open vuur, haard", "heating",
        [r"^vuur, open", r"^haard", r"^foyer", r"^schouw", r"^stel, vuur", r"^vuur, gas", r"^cheminee", r"^cheminée"],
        {"1880": ["vuur, open", "haard"], "1912": ["foyer", "vuur, gas"]})
concept("coalscuttle", "Coal scuttle", "kolenbak", "heating",
        [r"^bak, kool", r"^bak, kolen", r"^kolenbak", r"^emmer, kool"], {"1835": ["bak, kool-"], "1880": ["bak, kool-"]})
concept("screen", "Fire screen", "scherm", "heating", [r"^scherm", r"^paravent"], {"1835": ["scherm"]})

# ------------------------------------------------------------------ lighting
concept("candlesticks", "Candlesticks", "kandelaars", "lighting",
        [r"^kandelaar", r"^blaker"],
        {"1835": ["kandelaar", "blaker"], "1880": ["kandelaar"], "1912": ["kandelaar"]})
concept("candelabra", "Candelabra", "kandelabers", "lighting",
        [r"^kandelaber", r"^girandole", r"^branche"], {"1880": ["kandelaber"], "1912": ["kandelaber"]})
concept("lamp", "Oil lamp", "lamp, quinquet", "lighting",
        [r"^lamp$", r"^quinquet", r"^lamp, (carcel|moderateur|olie|tafel|staand|staan|petrol|petroleum)", r"^staander, olie"],
        {"1835": ["lamp", "quinquet"], "1880": ["lamp", "lamp, petrol-", "lamp, carcel-"], "1912": ["lamp"]})
concept("hanginglamp", "Hanging lamp", "hanglamp, suspensie", "lighting",
        [r"^lamp, (suspension|hang)", r"^suspens", r"^lamp, suspensie"],
        {"1880": ["lamp, suspension-", "lamp, hangende"]})
concept("chandelier", "Chandelier", "luster, luchter", "lighting",
        [r"^luster", r"^kroon$", r"^luchter$", r"^luchter, (kristal|brons|koper|kaars)", r"^kroonluchter", r"^lustre"],
        {"1835": ["luster", "kroon"], "1880": ["luster"], "1912": ["luchter"]})
concept("gaslight", "Gas light", "gasluchter", "lighting",
        [r"^luchter, gas", r"^gas", r"^lamp, gas", r"^suspensie, gas", r"^suspension, gas", r"^bek, gas"],
        {"1912": ["luchter, gas"]})

# ------------------------------------------------------------------ floor and window
concept("carpet", "Carpet", "tapijt, karpet", "textiles",
        [r"^tapijt$", r"^tapijt, (voet|vloer|kamer|groot)", r"^karpet", r"^carpet", r"^vloertapijt", r"^kleed, vloer",
         r"^loper$", r"^tapijt, (wandkleed|gordijn)"],
        {"1835": ["tapijt", "tapijt, vloer-", "carpet"], "1880": ["tapijt", "tapijt, voet-", "karpet"], "1912": ["tapijt"]})
concept("linoleum", "Linoleum", "linoleum", "textiles", [r"^linoleum"], {"1912": ["linoleum"]})
concept("rug", "Mat", "mat", "textiles", [r"^mat$", r"^matje", r"^voetmat"], {"1835": ["mat"], "1880": ["mat"]})
concept("curtains", "Window curtains", "venstergordijnen, stores", "textiles",
        [r"^gordijn$", r"^gordijn, (venster|store|raam)", r"^gordijnen", r"^store", r"^rideau", r"^behangsel, venster",
         r"^garnituur, (venster|raam)", r"^tapijt, gordijn"],
        {"1835": ["gordijn, venster-", "gordijn"], "1880": ["gordijn, -store", "gordijn, venster-", "garnituur, venster-"],
         "1912": ["garnituur, raam", "gordijn", "store"]})
concept("portiere", "Door curtain", "portière, deurgordijn", "textiles",
        [r"^portiere", r"^portière", r"^gordijn, deur"])
concept("pelmet", "Pelmet and valance", "galerie, val", "textiles",
        [r"^galerie", r"^val$", r"^baguet"], {"1880": ["galerie", "val"]})

# ------------------------------------------------------------------ the table laid
concept("coffee", "Coffee service", "koffieservies", "tableware",
        [r"^servies, koffie", r"^servies, thee", r"^pot, (koffie|thee|melk|suiker)", r"^tas", r"^kop", r"^roomer$",
         r"^servies$", r"^bouilloire", r"^cabaret$", r"^dienblad", r"^plateau"],
        {"1835": ["servies, koffie-", "pot, koffie-", "cabaret"], "1880": ["servies, koffie-", "pot, koffie-", "cabaret"],
         "1912": ["servies, koffie", "plateau"]})
concept("glassware", "Carafe and glasses", "karaf, glazen", "tableware",
        [r"^karaf", r"^glas", r"^roomer, (wijn|likeur|champagne)", r"^kelder, likeur", r"^stel, (likeur|karaf)", r"^werk, glas",
         r"^fles"],
        {"1835": ["karaf", "glas", "kelder, likeur-"], "1880": ["karaf", "glas", "kelder, likeur-"], "1912": ["glas", "werk, glas"]})
concept("plates", "Plates and dishes", "talloren, schotels", "tableware",
        [r"^talloor", r"^telloor", r"^schotel", r"^bord", r"^schaal", r"^porselein", r"^werk, aarde", r"^servies, tafel"],
        {"1835": ["talloor", "schotel"], "1880": ["telloor", "porselein"], "1912": ["porselein", "servies, tafel"]})
concept("silver", "Silver", "zilverwerk", "tableware",
        [r"^lepel", r"^vork", r"^couvert", r"^bestek", r"^zilver"],
        {"1835": ["lepel", "vork"], "1880": ["lepel", "vork"], "1912": ["lepel", "vork"]})

# ------------------------------------------------------------------ occupations of the room
concept("piano", "Piano", "piano", "pastimes", [r"^piano", r"^klavier", r"^harmonium"], {"1835": [], "1880": ["piano"], "1912": ["piano"]})
concept("books", "Books", "boeken", "pastimes", [r"^boek", r"^bibliothe", r"^kast, bibliothe"],
        {"1835": ["boek"], "1880": ["boek", "bibliotheek"], "1912": ["boek"]})
concept("billiard", "Billiard table", "biljart", "pastimes", [r"^biljart", r"^billard"])
concept("counter", "Bar counter", "toog", "work", [r"^toog"], {"1880": ["toog"], "1912": ["toog"]})
concept("priedieu", "Prie-dieu", "bidstoel", "devotion", [r"^stoel, (kerk|bid)", r"^bidstoel", r"^prie"])
concept("sewing", "Sewing machine", "naaimachine", "work", [r"^machine, naai", r"^naaimachine"],
        {"1880": ["machine, naai-"], "1912": ["machine, naai"]})
concept("spinning", "Spinning wheel", "spinnewiel", "work", [r"^spinnewiel", r"^wiel, spin"], {"1835": ["spinnewiel"]})
concept("coffeemill", "Coffee mill", "koffiemolen", "work", [r"^molen, koffie"], {"1835": ["molen, koffie-"], "1880": ["molen, koffie-"]})
concept("umbrella", "Umbrella", "paraplu", "work", [r"^paraplu"], {"1835": ["paraplu"], "1880": ["paraplu"]})
concept("coatrack", "Coat stand", "kapstok", "work", [r"^kapstok", r"^porte manteau"], {"1835": ["kapstok"], "1880": ["kapstok"], "1912": ["kapstok"]})
concept("ironing", "Iron", "strijkijzer", "work", [r"^ijzer, strijk", r"^strijkijzer"], {"1835": ["strijkijzer"]})

CONCEPTS = C
