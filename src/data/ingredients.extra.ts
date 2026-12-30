/** Secondo blocco del database ingredienti (stesso formato di ingredients.ts). */
export const RAW_EXTRA = `
patate_dolci|Patate dolci|V|g|600|1.99|86,1.6,17,0.1|200|10|15||patata dolce,batata,batate|en:sweet-potatoes
cavolo_cappuccio|Cavolo cappuccio|V|g|900|1.49|25,1.3,4,0.1|0|10|15||cavolo bianco,cappuccio|en:white-cabbages
cavolo_viola|Cavolo viola|V|g|800|1.59|31,1.4,5.2,0.2|0|10|15||cavolo rosso,cappuccio viola|en:red-cabbages
verza|Verza|V|g|900|1.59|27,2,3.6,0.1|0|8|12||cavolo verza|en:savoy-cabbages
cavoletti|Cavolini di Bruxelles|V|g|500|1.99|43,3.4,5.2,0.3|15|5|7||cavoletti di bruxelles,cavolini|en:brussels-sprouts
cavolo_cinese|Cavolo cinese|V|g|700|2.29|15,1.3,1.8,0.2|0|7|10||pak choi,bok choy,cavolo pechinese|en:chinese-cabbages
bietole|Bietole|V|g|500|1.69|19,1.8,2.1,0.2|0|3|5||bieta,erbette,coste|en:chards
cicoria|Cicoria|V|g|500|1.69|17,1.7,1.7,0.2|0|3|5||catalogna|en:chicory
cime_rapa|Cime di rapa|V|g|500|1.99|25,3,2.8,0.3|0|3|5||friarielli,broccoletti|en:turnip-greens
carciofi|Carciofi|V|pz|4|2.79|47,3,5,0.2|90|3|6||carciofo|en:artichokes
sedano_rapa|Sedano rapa|V|g|700|2.29|42,1.5,7,0.3|0|7|18|sedano|sedano di verona|en:celeriac
barbabietola|Barbabietole precotte|V|g|500|1.49|44,1.7,8,0.2|120|4|30||barbabietola,rapa rossa,rape rosse|en:cooked-beetroots
ravanelli|Ravanelli|V|g|200|0.99|16,0.7,2,0.1|12|4|6||ravanello|en:radishes
cipollotti|Cipollotti|V|g|200|1.19|32,1.8,4.7,0.2|25|5|7||cipollotto,cipolla fresca,cipollina|en:spring-onions
scalogno|Scalogno|V|g|250|1.49|72,2.5,14,0.1|25|20|25||scalogni|en:shallots
erba_cipollina|Erba cipollina|V|g|15|1.19|30,3.3,1.9,0.7|0|4|5|||en:chives
menta|Menta fresca|V|g|20|1.19|44,3.3,5,0.7|0|4|5||foglie di menta|en:mint
aneto|Aneto|V|g|15|1.19|43,3.5,5,1.1|0|4|5|||en:dill
salvia|Salvia fresca|V|g|20|1.09|130,4,20,4|0|8|10||foglie di salvia|en:sage
timo|Timo|K|g|15|1.09|100,5,15,2|0|14|200|base|timo fresco,timo secco|en:thyme
alloro|Alloro|K|g|10|0.99|300,7,49,8|0|200|400|base|foglie di alloro,foglia di alloro|en:bay-leaves
lattuga|Lattuga romana|V|g|400|1.39|17,1.2,2,0.3|0|4|6||lattuga romana,cuori di lattuga,iceberg|en:romaine-lettuces
valeriana|Valeriana|V|g|100|1.29|21,2,2,0.4|0|2|5||songino,soncino|en:lambs-lettuces
germogli_soia|Germogli di soia|V|g|250|1.49|30,3,4,0.2|0|2|5|soia|germogli|en:mung-bean-sprouts
peperoncino_fresco|Peperoncini freschi|V|g|50|0.99|40,1.9,7,0.4|10|8|10|piccante|peperoncino rosso fresco|en:fresh-chili-peppers
mango|Mango|V|g|400|1.99|60,0.8,13.5,0.4|400|3|5|||en:mangoes
ananas|Ananas|V|g|1200|1.99|50,0.5,12,0.1|0|3|5|||en:pineapples
pere|Pere|V|g|800|2.19|57,0.4,12.5,0.1|180|6|8||pera|en:pears
pesche|Pesche|V|g|800|2.29|39,0.9,8.5,0.2|150|3|5||pesca,nettarine|en:peaches
albicocche|Albicocche|V|g|500|2.19|48,1.4,9,0.4|40|3|5||albicocca|en:apricots
uva|Uva|V|g|500|1.79|69,0.7,16,0.2|0|5|7|||en:grapes
kiwi|Kiwi|V|g|500|1.99|61,1.1,11.5,0.5|90|7|12|||en:kiwis
melograno|Melograno|V|g|350|1.69|75,1.5,15,1|350|4|15||melagrana,chicchi di melograno|en:pomegranates
fichi|Fichi|V|g|400|2.49|74,0.9,16,0.3|45|2|3||fico|en:figs
prugne|Prugne|V|g|500|1.99|46,0.7,10,0.3|50|4|6||prugna,susine|en:plums
ciliegie|Ciliegie|V|g|500|3.49|63,1.1,14,0.2|0|3|4||ciliegia|en:cherries
melone|Melone|V|g|1200|2.29|34,0.8,7.5,0.2|0|3|6|||en:melons
anguria|Anguria|V|g|1500|2.29|30,0.6,7.2,0.2|0|3|6||cocomero|en:watermelons
mirtilli|Mirtilli freschi|V|g|125|1.99|57,0.7,12,0.3|0|3|6|||en:blueberries
pompelmo|Pompelmo rosa|V|g|350|0.85|42,0.8,9,0.1|350|5|12|||en:grapefruits
funghi_porcini|Funghi porcini surgelati|G|g|300|5.99|26,3.9,1,0.5|0|60|300|funghi|porcini,funghi porcini|en:frozen-porcini
funghi_misti|Misto funghi surgelato|G|g|450|2.69|24,2.5,2,0.4|0|60|300|funghi|funghi misti,finferli,pleurotus|en:frozen-mushrooms
funghi_secchi|Funghi porcini secchi|D|g|20|2.49|290,25,30,3|0|90|300|funghi|porcini secchi|en:dried-porcini
ali_pollo|Ali di pollo|C|g|700|3.29|200,18,0,14|90|1|4|carne,pollo|alette di pollo|en:chicken-wings
fusi_pollo|Fusi di pollo|C|g|600|3.29|160,19,0,9|100|1|4|carne,pollo|cosce di pollo intere|en:chicken-drumsticks
macinato_pollo|Macinato di pollo|C|g|400|4.29|140,19,0,7|0|1|3|carne,pollo|macinato di tacchino,pollo macinato|en:ground-chicken
hamburger_manzo|Hamburger di manzo|C|g|200|3.29|210,18,1,15|100|1|4|carne,manzo|hamburger,burger di manzo|en:beef-burgers
bistecca|Controfiletto di manzo|C|g|250|6.49|170,21,0,9.5|250|1|4|carne,manzo|entrecote,tagliata,controfiletto,bistecca di manzo|en:beef-steaks
spezzatino_manzo|Spezzatino di manzo|C|g|500|7.49|150,21,0,7|0|1|4|carne,manzo|spezzatino,bocconcini di manzo,polpa di manzo,brasato|en:beef-stew-meat
spezzatino_maiale|Polpa di maiale a cubetti|C|g|500|4.49|160,20,0,9|0|1|4|carne,maiale|spezzatino di maiale,coppa di maiale,spalla di maiale|en:pork-shoulders
costine|Costine di maiale|C|g|700|4.99|275,17,0,23|0|1|4|carne,maiale|puntine,spuntature|en:pork-ribs
filetto_maiale|Filetto di maiale|C|g|450|5.99|120,21.5,0,3.8|450|1|4|carne,maiale|filettino di maiale|en:pork-tenderloins
agnello|Costolette di agnello|C|g|400|7.49|230,18,0,17|60|1|4|carne,agnello|agnello,costine di agnello,abbacchio|en:lamb-chops
macinato_agnello|Macinato di agnello|C|g|350|5.99|235,17,0,18|0|1|3|carne,agnello|agnello macinato|en:ground-lamb
wurstel|Würstel|S|g|250|1.49|270,12,2,24|50|3|40|carne,maiale|wurstel,frankfurter|en:frankfurter-sausages
speck|Speck a fette|S|g|100|2.49|300,28,0.5,20|0|4|30|carne,maiale|speck alto adige|en:speck
salame|Salame a fette|S|g|100|1.99|400,26,1,32|0|4|40|carne,maiale|salame milano,soppressata|en:salami
salame_piccante|Salame piccante|S|g|100|1.99|430,23,1,37|0|4|40|carne,maiale,piccante|spianata,chorizo,nduja,ventricina|en:spicy-salami
mortadella|Mortadella|S|g|120|1.69|290,15,1,25|0|2|15|carne,maiale,guscio|mortadella bologna|en:mortadella
bacon|Bacon a fette|S|g|120|1.99|330,15,0.5,30|15|4|40|carne,maiale|pancetta a fette,pancetta tesa|en:bacon
tonno_fresco|Trancio di tonno|P|g|250|6.99|140,24,0,4.9|125|1|2|pesce|tonno fresco|en:tuna-steaks
spada|Trancio di pesce spada|P|g|250|6.49|144,20,0,6.7|125|1|2|pesce|pesce spada|en:swordfish-steaks
alici|Alici fresche|P|g|400|3.99|100,17,0,3|10|1|1|pesce|acciughe fresche,sardine,sarde|en:fresh-anchovies
trota|Filetti di trota|P|g|250|4.29|120,20,0,4.5|125|1|2|pesce|trota salmonata|en:trout-fillets
platessa|Filetti di platessa surgelati|G|g|400|5.29|80,16.5,0,1.4|100|1|200|pesce|sogliola|en:plaice-fillets
baccala|Baccalà ammollato surgelato|G|g|400|6.99|80,18,0,0.6|0|1|200|pesce|baccalà,stoccafisso|en:salted-cods
calamari|Anelli di calamaro surgelati|G|g|400|5.49|78,14,1.5,1.5|0|1|200|crostacei|calamari,totani,seppie,calamaro|en:squid-rings
polpo|Polpo surgelato|G|g|800|10.99|70,13,1.4,1|0|1|200|crostacei|polipo|en:octopus
vongole|Vongole veraci|P|g|700|8.99|25,4,0.8,0.5|0|1|2|crostacei|vongola|en:clams
misto_mare|Misto mare surgelato|G|g|400|4.99|70,13,1.5,1|0|1|200|crostacei,pesce|frutti di mare,misto scoglio|en:seafood-mixes
surimi|Surimi|P|g|250|2.29|95,8,13,1|17|2|30|pesce,crostacei,uova,glutine|bastoncini di granchio|en:surimi
bastoncini|Bastoncini di merluzzo|G|g|450|3.99|200,12,18,9|30|60|300|pesce,glutine|bastoncini di pesce|en:fish-fingers
yogurt|Yogurt bianco intero|L|g|500|1.69|65,3.6,4.8,3.6|125|4|21|latticini,animale|yogurt naturale,yogurt bianco intero|en:plain-yogurts
kefir|Kefir|L|ml|500|1.79|55,3.4,4.2,3|0|4|20|latticini,animale|latticello|en:kefir
mascarpone|Mascarpone|L|g|250|2.29|430,5,4,44|0|4|30|latticini,formaggio,animale||en:mascarpone
panna_fresca|Panna fresca|L|ml|200|1.59|335,2.2,3,35|0|3|14|latticini,animale|panna da montare,panna liquida fresca|en:fresh-creams
burrata|Burrata|L|g|125|2.29|250,12,2,22|125|1|10|latticini,formaggio,animale|stracciatella|en:burrata
fontina|Fontina|L|g|200|3.29|343,24.5,0.8,27|0|8|30|latticini,formaggio,animale|fontal|en:fontina
asiago|Asiago|L|g|250|3.19|360,24,0.8,29|0|8|30|latticini,formaggio,animale|montasio,latteria|en:asiago
taleggio|Taleggio|L|g|200|2.79|315,19,0.9,26|0|6|25|latticini,formaggio,animale||en:taleggio
emmental|Emmental|L|g|250|2.79|380,28,0.5,30|0|10|40|latticini,formaggio,animale|emmenthal,gruyère,groviera,svizzero|en:emmentaler
brie|Brie|L|g|200|2.29|330,18,0.5,28|0|6|25|latticini,formaggio,animale|camembert|en:brie
caprino|Caprino fresco|L|g|150|2.29|245,13,2,20|0|4|25|latticini,formaggio,animale|formaggio di capra,formaggio caprino|en:goat-cheeses
halloumi|Halloumi|L|g|225|3.99|320,22,2,25|0|3|90|latticini,formaggio,animale|formaggio da grigliare|en:halloumi
primo_sale|Primo sale|L|g|250|2.99|270,18,2,21|0|4|20|latticini,formaggio,animale|paneer,tomino,formaggio primo sale|en:primo-sale
sottilette|Fette di formaggio fuso|L|g|200|1.49|290,14,7,23|20|8|90|latticini,formaggio,animale|sottilette|en:processed-cheese-slices
tofu_affumicato|Tofu affumicato|L|g|200|2.69|160,17,1.5,9.5|0|3|40|soia,tofu||en:smoked-tofu
tempeh|Tempeh|L|g|200|3.29|190,19,5,10|0|3|30|soia,tofu||en:tempeh
seitan|Seitan|L|g|200|3.19|130,24,4,2|0|3|30|glutine,soia,tofu||en:seitan
burger_vegetale|Burger vegetali|L|g|200|2.99|180,14,10,9|100|2|20|soia,glutine|burger veg,burger di soia|en:veggie-burgers
bevanda_soia|Bevanda di soia|D|ml|1000|1.69|39,3.3,2.5,1.8|0|4|200|soia|latte di soia|en:soy-drinks
bevanda_mandorla|Bevanda di mandorla|D|ml|1000|1.79|24,0.5,3,1.1|0|4|200|guscio|latte di mandorla|en:almond-drinks
panna_vegetale|Panna vegetale da cucina|D|ml|200|1.09|170,1,4,17|0|3|200|soia|panna di soia,panna di avena|en:plant-based-creams
yogurt_soia|Yogurt di soia bianco|L|g|400|2.29|50,4,2.3,2.4|125|4|25|soia|yogurt vegetale|en:soy-yogurts
latte_condensato|Latte condensato|D|g|397|2.69|325,8,55,8|0|10|300|latticini,animale||en:condensed-milks
panini_burger|Panini per hamburger|F|g|300|1.69|275,9,48,4.5|75|3|20|glutine,sesamo|panini,bun,panino per hamburger|en:hamburger-buns
baguette|Baguette|F|g|250|0.99|270,9,55,1.3|250|1|2|glutine|filone|en:baguettes
focaccia|Focaccia|F|g|250|1.99|290,8,45,9|0|2|3|glutine|pizza bianca,schiacciata|en:focaccia
ciabatta|Ciabatta|F|g|300|1.29|265,9,53,1.5|100|2|3|glutine|panino,rosetta,panini rustici|en:ciabatta
pane_segale|Pane di segale|F|g|500|1.99|220,6.5,42,1.2|45|6|20|glutine|pane nero,pumpernickel|en:rye-breads
naan|Naan|F|g|240|2.49|290,9,50,6|120|3|30|glutine,latticini,animale|pane naan|en:naan
gallette|Gallette di riso|F|g|130|1.29|385,8,82,2.8|8|15|200||gallette di mais|en:rice-cakes
cracker|Cracker integrali|F|g|500|1.79|430,10,66,13|0|15|200|glutine|crackers,grissini|en:crackers
friselle|Friselle|F|g|400|1.99|350,11,71,2|60|20|120|glutine|frisa,freselle|en:friselle
brisee|Pasta brisée|F|g|230|1.29|420,6,42,25|230|1|25|glutine|pasta brisè|en:shortcrust-pastry
frolla|Pasta frolla|F|g|230|1.49|440,5.5,55,21|230|1|25|glutine,uova,latticini,animale||en:sweet-pastry
fillo|Pasta fillo|F|g|250|2.29|300,8,62,2|0|2|30|glutine|pasta phyllo|en:filo-pastry
tagliatelle|Tagliatelle all'uovo|D|g|250|1.69|370,14,68,4.5|0|200|500|glutine,uova|fettuccine,pappardelle,tagliolini|en:tagliatelle
orecchiette|Orecchiette|D|g|500|1.29|350,12.5,71,1.3|0|300|700|glutine|cavatelli,strascinati|en:orecchiette
pastina|Pasta per minestre|D|g|500|0.95|355,12.5,71,1.5|0|300|700|glutine|ditalini,stelline,risoni,orzo pasta|en:pastina
fregola|Fregola sarda|D|g|500|2.49|355,12,72,1.5|0|200|500|glutine|fregula|en:fregola
ravioli|Ravioli ricotta e spinaci|F|g|250|2.49|260,11,34,8.5|0|1|30|glutine,uova,latticini,animale|agnolotti,tortelli|en:ravioli
tagliatelle_fresche|Tagliatelle fresche|F|g|250|1.79|285,11,53,2.8|0|2|30|glutine,uova|pasta fresca all'uovo|en:fresh-tagliatelle
riso_int|Riso integrale|D|g|1000|2.49|350,7.5,73,2.6|0|200|400||riso integrale|en:brown-rices
riso_venere|Riso Venere|D|g|500|2.99|350,9,72,2.8|0|200|400||riso nero|en:black-rices
riso_insalate|Riso parboiled|D|g|1000|2.29|350,7.5,78,0.8|0|200|500||riso ribe,riso per insalate|en:parboiled-rices
riso_sushi|Riso per sushi|D|g|500|2.49|350,6.5,79,0.5|0|200|500||riso originario,riso glutinoso|en:sushi-rices
bulgur|Bulgur|D|g|500|1.79|345,12,63,1.7|0|200|400|glutine|burghul|en:bulgur
orzo|Orzo perlato|D|g|500|1.29|340,10,66,1.4|0|200|400|glutine||en:pearl-barley
saraceno|Grano saraceno|D|g|400|2.49|340,12.5,62,3.4|0|200|400|||en:buckwheat
farina_int|Farina integrale|D|g|1000|1.19|330,12,60,2|0|90|200|glutine||en:whole-wheat-flours
farina_ceci|Farina di ceci|D|g|500|1.99|350,22,47,6|0|90|250|legumi||en:chickpea-flours
farina_mandorle|Farina di mandorle|D|g|200|2.99|610,22,6,54|0|60|200|guscio|mandorle tritate|en:almond-flours
semola|Semola rimacinata|D|g|1000|1.29|345,12.5,70,1.5|0|120|250|glutine|semolino,semola|en:semolina
maizena|Amido di mais|D|g|250|1.19|350,0.3,87,0.1|0|200|500||fecola,fecola di patate,maizena|en:corn-starch
carta_riso|Carta di riso|D|g|200|2.29|340,3,82,0.5|10|200|500||fogli di riso|en:rice-paper
udon|Noodles udon precotti|D|g|200|1.79|150,4.5,31,0.8|200|2|150|glutine|udon|en:udon
soba|Noodles soba|D|g|250|2.69|345,13,69,1.5|0|200|400|glutine||en:soba
ramen|Noodles per ramen|D|g|250|1.79|350,11,71,2|0|200|400|glutine|ramen|en:ramen
panko|Panko|D|g|200|1.99|360,11,72,3|0|60|200|glutine|pangrattato panko|en:panko
taco_shell|Gusci per tacos|D|g|150|2.29|480,6.5,58,24|13|7|200||taco shell|en:taco-shells
nachos|Nachos di mais|D|g|200|1.79|490,7,60,24|0|5|150||tortilla chips,totopos|en:tortilla-chips
crauti|Crauti in vaso|D|g|680|1.79|19,1,2.5,0.1|0|6|400||crauti,sauerkraut|en:sauerkraut
nori|Alga nori|D|g|25|2.79|300,40,40,4|2.5|60|400||alghe nori,nori|en:nori-seaweeds
fagioli_rossi|Fagioli rossi in scatola|D|g|240|0.75|100,7,14,0.6|0|3|700|legumi|kidney beans|en:canned-red-beans
lenticchie_scatola|Lenticchie in scatola|D|g|240|0.75|85,6.5,12,0.5|0|3|700|legumi|lenticchie precotte|en:canned-lentils
fave|Fave surgelate|G|g|450|2.19|70,6,8,0.5|0|60|300|legumi|fava,fave fresche|en:frozen-broad-beans
pomodori_secchi|Pomodori secchi sott'olio|D|g|180|2.29|210,4,14,14|8|20|400||pomodoro secco|en:sun-dried-tomatoes
carciofini|Carciofini sott'olio|D|g|180|2.49|120,1.8,4,11|15|14|400||cuori di carciofo|en:artichoke-hearts
olive_verdi|Olive verdi|D|g|160|1.29|145,1,1.5,15|5|14|400|olive|olive verdi denocciolate|en:green-olives
cetriolini|Cetriolini sott'aceto|D|g|180|1.29|20,0.8,2.5,0.2|8|30|500|senape|cetrioli sott'aceto,sottaceti|en:pickles
jalapeno|Jalapeño a fette|D|g|110|1.69|25,1,3.5,0.5|0|20|400|piccante|jalapeno|en:pickled-jalapenos
ketchup|Ketchup|K|g|450|1.79|105,1.3,24,0.1|0|60|400|||en:ketchup
salsa_bbq|Salsa barbecue|K|g|250|1.69|150,1,35,0.5|0|60|300|senape|salsa bbq|en:barbecue-sauces
salsa_piccante|Salsa sriracha|K|ml|150|2.49|110,1.5,24,0.8|0|180|400|piccante|sriracha,tabasco,salsa piccante|en:hot-sauces
worcester|Salsa Worcester|K|ml|140|1.99|90,1,21,0.1|0|200|500|pesce,glutine|worcestershire|en:worcestershire-sauce
salsa_pesce|Salsa di pesce|K|ml|150|2.79|50,8,4,0|0|180|500|pesce|fish sauce,nuoc mam,nam pla|en:fish-sauces
salsa_ostriche|Salsa di ostriche|K|ml|150|2.49|110,3,24,0.3|0|90|400|crostacei,glutine|oyster sauce|en:oyster-sauces
hoisin|Salsa hoisin|K|ml|150|2.49|210,3,44,2.5|0|90|400|soia,glutine,sesamo|salsa hoisin|en:hoisin-sauces
teriyaki|Salsa teriyaki|K|ml|150|2.29|140,5,28,0.2|0|90|400|soia,glutine||en:teriyaki-sauces
agrodolce|Salsa agrodolce|K|ml|200|1.99|150,0.4,36,0.2|0|45|300||sweet chili,salsa agrodolce|en:sweet-and-sour-sauces
curry_rosso|Pasta di curry rosso|K|g|100|2.79|130,3,14,6|0|45|400|piccante,crostacei|curry rosso|en:red-curry-pastes
curry_verde|Pasta di curry verde|K|g|100|2.79|120,2.5,13,6|0|45|400|piccante,crostacei|curry verde|en:green-curry-pastes
miso|Miso|K|g|200|3.99|190,12,22,6|0|180|400|soia,glutine|pasta di miso|en:miso
gochujang|Gochujang|K|g|200|3.99|230,5,46,2|0|180|400|piccante,soia,glutine|pasta di peperoncino coreana|en:gochujang
harissa|Harissa|K|g|100|2.29|110,3,12,5|0|45|400|piccante||en:harissa
aceto_riso|Aceto di riso|K|ml|250|2.19|30,0,6,0|0|400|900|||en:rice-vinegars
aceto_mele|Aceto di mele|K|ml|500|1.19|20,0,0.8,0|0|400|900|solfiti||en:apple-cider-vinegars
olio_sesamo|Olio di sesamo|K|ml|150|3.49|900,0,0,100|0|180|400|sesamo||en:sesame-oils
sciroppo_acero|Sciroppo d'acero|D|ml|250|5.49|270,0,67,0|0|120|600||maple syrup,sciroppo di agave|en:maple-syrups
zucchero_canna|Zucchero di canna|D|g|500|1.79|385,0,96,0|0|900|900||zucchero grezzo|en:cane-sugar
zucchero_velo|Zucchero a velo|D|g|125|0.89|390,0,97,0|0|600|900|||en:icing-sugars
vaniglia|Estratto di vaniglia|K|ml|60|3.49|290,0,13,0|0|400|700||vanillina,bacca di vaniglia|en:vanilla-extracts
lievito_birra|Lievito di birra secco|D|g|21|1.29|325,40,30,7|7|20|300||lievito di birra fresco,lievito secco|en:baker-s-yeast
bicarbonato|Bicarbonato|D|g|500|0.79|0,0,0,0|0|600|900|base||en:sodium-bicarbonate
cocco_rape|Cocco rapé|D|g|200|1.69|660,6,7,64|0|60|300|cocco|farina di cocco,cocco grattugiato|en:grated-coconut
arachidi|Arachidi tostate|D|g|200|1.69|600,26,12,50|0|40|200|arachidi|noccioline|en:peanuts
anacardi|Anacardi|D|g|150|2.99|580,18,27,46|0|40|200|guscio|anacardo|en:cashew-nuts
pistacchi|Pistacchi sgusciati|D|g|100|3.99|580,20,17,46|0|40|200|guscio|pistacchio,granella di pistacchi|en:pistachios
nocciole|Nocciole|D|g|150|2.99|650,15,7,62|0|40|200|guscio|nocciola,granella di nocciole|en:hazelnuts
semi_zucca|Semi di zucca|D|g|150|1.99|570,28,10,47|0|60|250|||en:pumpkin-seeds
semi_girasole|Semi di girasole|D|g|200|1.49|590,21,12,50|0|60|250|||en:sunflower-seeds
semi_lino|Semi di lino|D|g|250|1.69|500,19,3,40|0|60|250|||en:flax-seeds
uvetta|Uvetta|D|g|200|1.49|300,2.5,70,0.5|0|60|300|solfiti|uva passa,uva sultanina|en:raisins
datteri|Datteri|D|g|250|2.49|280,2.2,65,0.3|8|40|200||dattero|en:dates
prugne_secche|Prugne secche|D|g|250|2.49|240,2.2,55,0.4|8|40|200|solfiti|prugne denocciolate|en:prunes
albicocche_secche|Albicocche secche|D|g|200|2.79|240,3.4,52,0.5|8|40|200|solfiti||en:dried-apricots
mirtilli_rossi|Mirtilli rossi secchi|D|g|125|1.99|320,0.2,78,1.2|0|60|300|solfiti|cranberry|en:dried-cranberries
crema_nocciole|Crema di nocciole e cacao|D|g|400|3.49|540,6,57,31|0|90|300|guscio,latticini,soia,animale|nutella|en:hazelnut-spreads
crema_mandorle|Crema di mandorle|D|g|200|4.99|620,22,8,54|0|90|300|guscio|burro di mandorle|en:almond-butters
cornflakes|Corn flakes|D|g|375|1.69|378,7.5,83,0.9|0|30|250|glutine|cereali|en:corn-flakes
caffe|Caffè macinato|D|g|250|4.29|2,0.1,0,0|0|30|300|base|caffè espresso,caffè|en:ground-coffees
matcha|Tè matcha|D|g|30|6.99|300,28,38,5|0|90|300||matcha|en:matcha
birra|Birra chiara|D|ml|660|1.49|35,0.3,2.6,0|0|1|200|glutine||en:lagers
vino_rosso|Vino rosso da cucina|K|ml|500|1.29|75,0,0.5,0|0|20|400|solfiti||en:red-wines
marsala|Marsala|K|ml|250|2.99|150,0,12,0|0|200|700|solfiti||en:marsala
patatine|Patatine surgelate da forno|G|g|750|1.99|150,2.5,24,4.5|0|60|300||patate fritte,patatine fritte|en:frozen-french-fries
wok_verdure|Verdure per wok surgelate|G|g|450|2.19|35,2,5,0.4|0|60|300|soia|misto wok,verdure orientali|en:frozen-stir-fry-vegetables
carciofi_surg|Cuori di carciofo surgelati|G|g|450|3.29|35,2.7,2.5,0.3|0|60|300||carciofi surgelati|en:frozen-artichokes
broccoli_surg|Broccoli surgelati|G|g|450|1.49|28,3,2,0.4|0|60|300||broccoli surgelati|en:frozen-broccoli
mango_surg|Mango surgelato|G|g|300|2.79|62,0.8,14,0.4|0|60|300||mango surgelato|en:frozen-mango
gyoza|Gyoza surgelati|G|g|300|3.99|190,8,26,5.5|20|60|200|glutine,soia,sesamo,carne,pollo|ravioli cinesi,dumpling|en:gyoza
gelato|Gelato alla vaniglia|G|g|500|2.99|200,3.5,24,10|0|40|200|latticini,uova,animale||en:vanilla-ice-creams
garam_masala|Garam masala|K|g|40|2.29|350,13,42,14|0|400|700|||en:garam-masala
coriandolo_semi|Coriandolo macinato|K|g|30|1.49|300,12,22,17|0|400|700||semi di coriandolo|en:ground-coriander
cardamomo|Cardamomo|K|g|15|2.49|310,11,45,7|0|400|700|||en:cardamom
chiodi_garofano|Chiodi di garofano|K|g|20|1.69|320,6,32,13|0|400|700||garofano|en:cloves
noce_moscata|Noce moscata|K|g|20|1.79|520,6,29,36|0|400|700|base||en:nutmeg
semi_finocchio|Semi di finocchio|K|g|30|1.39|340,16,12,15|0|400|700||finocchietto|en:fennel-seeds
paprika_aff|Paprika affumicata|K|g|40|1.79|280,14,20,13|0|400|700||pimenton|en:smoked-paprika
zenzero_polv|Zenzero in polvere|K|g|30|1.49|330,9,58,4|0|400|700|||en:ground-ginger
aglio_polv|Aglio in polvere|K|g|50|1.29|330,17,63,1|0|400|700|||en:garlic-powder
papavero|Semi di papavero|K|g|50|1.69|520,18,9,42|0|200|400||semi di papavero|en:poppy-seeds
erbe_provenza|Erbe di Provenza|K|g|20|1.49|270,9,30,8|0|400|700||maggiorana,erbe aromatiche|en:herbes-de-provence
rafano|Rafano in crema|K|g|100|1.99|120,1.5,9,8|0|60|300||cren,wasabi|en:horseradish-sauces
`;
