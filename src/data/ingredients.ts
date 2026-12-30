/**
 * Database ingredienti.
 * id | nome | reparto | unità | confezione | prezzo stimato € | kcal,prot,carb,grassi per 100 g | g per pezzo |
 * giorni dopo l'apertura | giorni da chiuso | etichette | alias | categoria Open Food Facts
 *
 * I prezzi sono stime di riferimento per il marchio del distributore: vengono corretti con
 * l'indice della catena, con i prezzi rilevati (Open Prices) e con quelli verificati dall'utente.
 */
import { RAW_EXTRA } from './ingredients.extra';

export type Dept = 'V' | 'C' | 'P' | 'S' | 'L' | 'F' | 'D' | 'G' | 'K';
export type Unit = 'g' | 'ml' | 'pz';

export interface Ingredient {
  id: string;
  name: string;
  dept: Dept;
  unit: Unit;
  /** quantità contenuta in una confezione (nell'unità base) */
  pack: number;
  /** prezzo stimato della confezione */
  price: number | null;
  kcal: number;
  prot: number;
  carb: number;
  fat: number;
  /** peso medio di un pezzo in grammi */
  gpp: number;
  /** giorni di durata dopo l'apertura */
  open: number;
  /** giorni di durata da chiuso */
  sealed: number;
  tags: string[];
  aliases: string[];
  off?: string;
  custom?: boolean;
}

export const DEPTS: Record<Dept, { name: string; emoji: string }> = {
  V: { name: 'Frutta e verdura', emoji: '🥬' },
  C: { name: 'Carne', emoji: '🥩' },
  P: { name: 'Pesce', emoji: '🐟' },
  S: { name: 'Salumi', emoji: '🥓' },
  L: { name: 'Latticini e uova', emoji: '🧀' },
  F: { name: 'Pane e forno', emoji: '🥖' },
  D: { name: 'Pasta, riso e scaffali', emoji: '🥫' },
  G: { name: 'Surgelati', emoji: '🧊' },
  K: { name: 'Spezie e condimenti', emoji: '🧂' },
};

const RAW = `
zucchine|Zucchine|V|g|200|0.50|16,1.3,1.4,0.1|200|6|6||zucchina,zucchini|en:zucchini
melanzane|Melanzane|V|g|350|0.80|18,1.1,2.6,0.4|350|5|6|melanzana|melanzana|en:aubergines
peperoni|Peperoni|V|g|200|0.62|22,0.9,4.2,0.3|200|5|7|peperoni|peperone,peperone rosso,peperone giallo|en:bell-peppers
pomodorini|Pomodorini|V|g|300|1.39|20,1,3.5,0.2|12|5|6|pomodoro|pomodori ciliegino,ciliegini,datterini,pomodorino|en:cherry-tomatoes
pomodori|Pomodori da insalata|V|g|150|0.35|17,1,2.8,0.2|150|4|6|pomodoro|pomodoro,pomodori ramati,pomodoro ramato|en:tomatoes
carote|Carote|V|g|1000|1.29|35,1.1,7.6,0.2|80|14|18||carota|en:carrots
cipolle|Cipolle dorate|V|g|1000|1.39|28,1,5.7,0.1|120|20|25||cipolla,cipolla dorata,cipolla bianca|en:onions
cipolla_rossa|Cipolla rossa|V|g|150|0.35|28,1,5.7,0.1|150|7|20||cipolle rosse,cipolla rossa di tropea,cipolle rosse di tropea|en:red-onions
aglio|Aglio|V|pz|10|0.79|41,0.9,8.4,0.6|5|20|40||spicchio di aglio,spicchi di aglio|en:garlic
sedano|Sedano|V|g|500|1.29|20,2.3,2.4,0.2|60|8|9|sedano|costa di sedano,coste di sedano|en:celery
patate|Patate|V|g|1500|2.19|77,2,17,0.1|180|20|21||patata|en:potatoes
spinaci|Spinaci freschi|V|g|250|1.79|23,2.9,1.5,0.4|0|2|5||spinacini,spinacino|en:fresh-spinachs
insalata|Insalata mista in busta|V|g|150|1.19|17,1.5,2,0.2|0|2|5||insalata,misticanza,lattughino|en:salads
rucola|Rucola|V|g|100|1.09|28,2.6,3.9,0.3|0|2|5||rughetta|en:arugula
broccoli|Broccoli|V|g|500|1.49|31,3,3.1,0.4|400|4|6||broccolo,cavolo broccolo|en:broccoli
cavolfiore|Cavolfiore|V|g|900|1.99|28,3.2,2.7,0.2|900|5|8||cavolfiori|en:cauliflowers
zucca|Zucca|V|g|600|1.39|20,1.1,3.5,0.1|600|4|15||zucca delica|en:pumpkins
funghi|Funghi champignon|V|g|300|1.59|21,3.1,1.5,0.4|15|3|5|funghi|champignon,funghi champignon,fungo|en:button-mushrooms
porri|Porri|V|g|250|0.75|31,2.1,5.2,0.1|250|6|9||porro|en:leeks
finocchi|Finocchi|V|g|300|0.75|15,1.2,1,0.2|300|5|8||finocchio|en:fennels
cetrioli|Cetrioli|V|g|250|0.55|14,0.7,1.8,0.5|250|4|7||cetriolo|en:cucumbers
avocado|Avocado|V|g|150|1.10|160,2,2,15|150|1|5|avocado|avocadi|en:avocados
cavolo_nero|Cavolo nero|V|g|300|1.79|35,3,4,0.7|0|3|5||cavolo toscano|en:kales
asparagi|Asparagi|V|g|500|2.99|24,3,3.3,0.2|20|3|5||asparago|en:asparagus
fagiolini|Fagiolini|V|g|500|1.99|25,2.1,2.4,0.1|0|4|6||fagiolino|en:green-beans
radicchio|Radicchio|V|g|250|0.99|16,1.4,1.6,0.1|250|5|8||radicchio rosso|en:radicchio
basilico|Basilico|V|g|30|1.29|39,3.1,5.1,0.8|0|3|5||foglie di basilico|en:basil
prezzemolo|Prezzemolo|V|g|40|0.79|30,3.7,0.6,0.6|0|5|6|||en:parsley
coriandolo|Coriandolo fresco|V|g|20|1.29|23,2.1,0.9,0.5|0|3|4|coriandolo|coriandolo|en:coriander-leaves
zenzero|Zenzero fresco|V|g|100|0.60|80,1.8,15.8,0.8|0|14|20||radice di zenzero,zenzero|en:ginger
limoni|Limoni|V|pz|4|1.29|29,1.1,2.8,0.3|100|8|20||limone,succo di limone,scorza di limone|en:lemons
lime|Lime|V|pz|2|0.99|30,0.7,8,0.2|70|6|14|||en:limes
mele|Mele|V|g|1000|1.99|52,0.3,12,0.2|180|14|20||mela|en:apples
banane|Banane|V|g|600|1.05|89,1.1,20,0.3|120|4|5||banana|en:bananas
frutti_bosco|Frutti di bosco surgelati|G|g|300|2.79|45,1,8,0.4|0|60|200||frutti di bosco,lamponi,more|en:frozen-berries
fragole|Fragole|V|g|250|1.99|27,0.9,5.3,0.4|15|2|4||fragola|en:strawberries
arance|Arance|V|g|1000|1.89|40,0.8,8,0.2|200|10|18||arancia,succo di arancia|en:oranges
petto_pollo|Petto di pollo a fette|C|g|400|5.19|110,23.5,0,1.5|120|1|4|carne,pollo|petto di pollo,pollo,fettine di pollo,bocconcini di pollo|en:chicken-breasts
cosce_pollo|Sovracosce di pollo|C|g|600|3.99|170,18,0,11|150|1|4|carne,pollo|cosce di pollo,sovracosce|en:chicken-thighs
macinato_manzo|Macinato di manzo|C|g|400|5.49|190,20,0,12|0|1|3|carne,manzo|carne macinata,manzo macinato,macinato,carne trita|en:ground-beef-meat
macinato_misto|Macinato misto|C|g|400|4.49|215,19,0,15|0|1|3|carne,manzo,maiale|macinato misto,maiale macinato,maiale|en:ground-meats
fettine_manzo|Fettine di manzo|C|g|300|5.99|125,21.5,0,4|100|1|3|carne,manzo|fettine di vitello,scaloppine,straccetti di manzo,manzo,vitello|en:beef-steaks
lonza|Lonza di maiale a fette|C|g|400|3.79|140,21,0,6|100|1|4|carne,maiale|lonza,arista,fettine di maiale|en:pork-loins
salsiccia|Salsiccia fresca|C|g|400|3.99|300,15,1,26|100|2|5|carne,maiale|salsicce,luganega|en:sausages
fesa_tacchino|Fesa di tacchino a fette|C|g|400|4.99|107,24,0,1.2|100|1|4|carne,pollo|tacchino,petto di tacchino|en:turkey-breasts
salmone|Filetto di salmone|P|g|250|6.49|205,20,0,13.5|125|1|3|pesce|salmone,tranci di salmone,salmone fresco|en:salmon-fillets
merluzzo|Filetti di merluzzo surgelati|G|g|400|5.49|75,17,0,0.6|130|1|180|pesce|merluzzo,nasello,filetti di merluzzo|en:cod-fillets
orata|Filetti di orata|P|g|250|6.29|120,20,0,4.2|125|1|2|pesce|orata,branzino,filetti di branzino|en:sea-breams
gamberi|Code di gambero surgelate|G|g|300|5.49|75,17,0.5,0.7|10|1|180|crostacei,solfiti|gamberi,gamberetti,mazzancolle,code di gambero|en:shrimps
cozze|Cozze|P|g|1000|3.49|22,3,0.9,0.7|0|1|2|crostacei|cozza|en:mussels
tonno|Tonno sott'olio|D|g|240|3.29|190,25,0,10|80|2|700|pesce|tonno,tonno in scatola,tonno sott'olio,tonno sgocciolato|en:canned-tunas
tonno_nat|Tonno al naturale|D|g|168|3.19|103,25,0,0.3|56|2|700|pesce|tonno al naturale|en:tunas-in-brine
sgombro|Sgombro sott'olio|D|g|125|1.99|210,22,0,14|0|2|700|pesce|sgombro,filetti di sgombro|en:canned-mackerels
acciughe|Acciughe sott'olio|D|g|80|2.29|200,26,0,11|4|21|300|pesce|acciuga,alici,filetti di acciuga|en:anchovies
salmone_affumicato|Salmone affumicato|P|g|100|3.29|170,23,0.5,9|0|2|15|pesce|salmone affumicato|en:smoked-salmons
guanciale|Guanciale|S|g|150|2.49|655,8,0.7,69|0|8|40|carne,maiale|guanciale di maiale|en:guanciale
pancetta|Pancetta a cubetti|S|g|150|1.89|330,15,0.5,30|0|4|30|carne,maiale|pancetta,pancetta affumicata|en:diced-bacon
prosciutto_cotto|Prosciutto cotto|S|g|120|2.29|130,20,1,5|0|3|15|carne,maiale|prosciutto cotto,cotto|en:cooked-hams
prosciutto_crudo|Prosciutto crudo|S|g|100|3.19|235,27,0,14|0|3|30|carne,maiale|prosciutto crudo,crudo|en:prosciutti
bresaola|Bresaola|S|g|100|3.99|151,32,0,2.6|0|3|30|carne,manzo||en:bresaola
fesa_affettata|Fesa di tacchino affettata|S|g|120|2.49|105,22,1.5,1.2|0|3|15|carne,pollo|affettato di tacchino,arrosto di tacchino|en:turkey-hams
uova|Uova|L|pz|6|1.99|128,12.4,0.5,8.7|55|15|21|uova,animale|uovo,tuorli,tuorlo,albumi,uova medie|en:chicken-eggs
albume|Albume in bottiglia|L|g|500|2.99|48,11,0.5,0.1|0|4|45|uova,animale|albume,albumi in brik|en:egg-whites
latte|Latte parzialmente scremato|L|ml|1000|1.39|46,3.3,4.9,1.6|0|4|10|latticini,animale|latte,latte intero,latte fresco|en:semi-skimmed-milks
yogurt_greco|Yogurt greco 0%|L|g|500|3.29|57,10,3.8,0|170|4|21|latticini,animale|yogurt greco,skyr|en:greek-style-yogurts
burro|Burro|L|g|250|2.79|750,0.7,0.5,83|0|30|60|latticini,animale||en:butters
parmigiano|Parmigiano Reggiano|L|g|200|4.99|392,32,0,29|0|25|90|latticini,formaggio,animale|parmigiano,grana padano,grana,parmigiano reggiano dop,parmigiano grattugiato,formaggio grattugiato|en:parmigiano-reggiano
pecorino|Pecorino Romano|L|g|200|4.19|390,26,0.2,32|0|25|90|latticini,formaggio,animale|pecorino,pecorino romano dop|en:pecorino-romano
mozzarella|Mozzarella|L|g|125|0.95|253,18.7,0.7,19.5|125|1|14|latticini,formaggio,animale|fiordilatte,mozzarella di bufala,mozzarelle|en:mozzarella
ricotta|Ricotta|L|g|250|1.49|146,8.8,3.5,10.9|0|3|14|latticini,formaggio,animale|ricotta vaccina|en:ricotta
feta|Feta|L|g|200|2.69|265,15,1.5,22|0|5|60|latticini,formaggio,animale|feta greca|en:feta
scamorza|Scamorza affumicata|L|g|250|2.79|334,25,1,25.6|0|7|30|latticini,formaggio,animale|scamorza,provola,provola affumicata,caciocavallo,provolone|en:scamorza
gorgonzola|Gorgonzola|L|g|150|2.19|324,19.4,1,27.1|0|6|30|latticini,formaggio,animale|gorgonzola dolce|en:gorgonzola
stracchino|Stracchino|L|g|200|2.19|300,18.5,0.5,25|0|3|18|latticini,formaggio,animale|crescenza|en:stracchino
formaggio_fresco|Formaggio fresco spalmabile|L|g|200|1.69|230,6,3.5,21|0|6|45|latticini,formaggio,animale|philadelphia,formaggio spalmabile,robiola|en:cream-cheeses
fiocchi_latte|Fiocchi di latte|L|g|200|1.49|98,11,3,4.3|0|3|18|latticini,formaggio,animale|cottage cheese|en:cottage-cheeses
panna|Panna da cucina|L|ml|200|0.99|200,2.5,4,19|0|3|120|latticini,animale|panna,panna liquida|en:cooking-creams
cheddar|Formaggio cheddar|L|g|150|2.19|400,24,1,33|0|10|45|latticini,formaggio,animale|cheddar,formaggio grattugiato misto|en:cheddar-cheeses
pane|Pane casereccio|F|g|500|1.99|265,8.5,53,1.5|50|3|3|glutine|pane,pane raffermo,fette di pane,pane integrale|en:breads
pancarre|Pane in cassetta integrale|F|g|400|1.59|250,9,43,3.5|33|6|20|glutine|pancarrè,pane in cassetta,pane per toast|en:sliced-breads
pangrattato|Pangrattato|F|g|400|0.99|350,11,70,2.5|0|60|200|glutine|pan grattato|en:breadcrumbs
piadina|Piadine all'olio|F|g|360|1.79|310,8,50,8.5|120|3|40|glutine|piadine,piadina romagnola|en:piadina
tortillas|Tortillas di frumento|F|g|320|1.99|310,8.5,50,7.5|40|3|60|glutine|tortilla,wrap|en:flour-tortillas
pane_pita|Pane pita|F|g|320|1.79|265,9,53,1.3|80|3|20|glutine|pita|en:pita-breads
pasta_pizza|Base per pizza fresca|F|g|250|1.29|260,8,49,3.5|250|1|15|glutine|impasto per pizza,pasta per pizza,base pizza|en:pizza-doughs
sfoglia|Pasta sfoglia|F|g|230|1.29|390,6,37,24|230|1|25|glutine|pasta sfoglia rotonda,sfoglia|en:puff-pastry-sheets
gnocchi|Gnocchi di patate|F|g|500|1.29|155,4,33,0.5|0|2|40|glutine||en:gnocchi
lasagne|Sfoglie fresche per lasagne|F|g|250|1.79|280,11,52,3|50|2|30|glutine,uova|lasagne,sfoglie per lasagne|en:lasagna-sheets
tortellini|Tortellini freschi|F|g|250|2.79|300,13,44,8|0|1|30|glutine,uova,latticini,carne,maiale,animale|tortellini|en:tortellini
spaghetti|Spaghetti|D|g|500|0.89|355,13,71,1.5|0|300|700|glutine|spaghetto,bucatini,linguine,tonnarelli|en:spaghetti
penne|Pasta corta (penne)|D|g|500|0.89|355,13,71,1.5|0|300|700|glutine|pasta,penne,rigatoni,fusilli,mezze maniche,paccheri,farfalle,anelli siciliani|en:penne
pasta_int|Pasta integrale|D|g|500|1.09|345,13.5,63,2.5|0|300|700|glutine|pasta integrale,penne integrali|en:whole-wheat-pastas
riso|Riso Carnaroli|D|g|1000|2.79|345,7,78,0.6|0|200|500||riso,riso arborio,riso carnaroli|en:rices
basmati|Riso basmati|D|g|500|1.99|350,8,77,0.8|0|200|500||riso basmati,riso thai|en:basmati-rices
farro|Farro perlato|D|g|500|1.89|335,14,62,2.5|0|200|400|glutine|farro|en:spelts
couscous|Couscous|D|g|500|1.29|360,12.5,72,1.5|0|200|400|glutine|cous cous|en:couscous
quinoa|Quinoa|D|g|400|2.99|365,14,58,6|0|200|400|||en:quinoa
avena|Fiocchi d'avena|D|g|500|1.29|370,13,59,7|0|120|300|glutine|avena,fiocchi di avena|en:rolled-oats
polenta|Farina per polenta istantanea|D|g|500|1.19|350,8,75,1.5|0|120|300||polenta,farina di mais|en:polenta
farina|Farina 00|D|g|1000|0.79|345,10,73,0.8|0|120|250|glutine,base|farina,farina 0,farina manitoba|en:wheat-flours
noodles|Noodles all'uovo|D|g|250|1.49|355,13,70,2.5|0|200|400|glutine,uova|noodles,spaghetti cinesi|en:noodles
spaghetti_riso|Spaghetti di riso|D|g|250|1.69|355,6.5,80,0.8|0|200|400||noodles di riso,vermicelli di riso|en:rice-noodles
passata|Passata di pomodoro|D|g|700|0.95|32,1.5,5,0.2|0|4|500||passata,salsa di pomodoro,sugo di pomodoro|en:tomato-purees
pelati|Pomodori pelati|D|g|400|0.69|22,1.2,3.5,0.1|0|3|500||pelati,polpa di pomodoro,pomodori pelati|en:peeled-tomatoes
concentrato|Concentrato di pomodoro|D|g|130|0.99|82,4.5,13,0.5|0|20|400||doppio concentrato|en:tomato-pastes
ceci|Ceci in scatola|D|g|240|0.65|120,7,15,2.5|0|3|700|legumi|ceci,ceci precotti|en:canned-chickpeas
fagioli_borlotti|Fagioli borlotti in scatola|D|g|240|0.65|95,7,13,0.5|0|3|700|legumi|fagioli,borlotti|en:canned-common-beans
fagioli_cannellini|Fagioli cannellini in scatola|D|g|240|0.65|90,6.5,12,0.5|0|3|700|legumi|cannellini,fagioli cannellini|en:canned-white-beans
fagioli_neri|Fagioli neri in scatola|D|g|240|0.95|100,7,14,0.5|0|3|700|legumi|fagioli neri|en:canned-black-beans
lenticchie|Lenticchie secche|D|g|500|1.99|325,24,50,1.2|0|200|500|legumi|lenticchia,lenticchie|en:lentils
lenticchie_rosse|Lenticchie rosse decorticate|D|g|400|2.19|340,25,55,1.5|0|200|500|legumi|lenticchie rosse|en:red-lentils
mais|Mais in scatola|D|g|285|0.99|86,2.7,16,1.2|0|3|600||mais dolce|en:canned-sweet-corn
olive|Olive nere denocciolate|D|g|150|1.29|180,1.3,4,18|4|10|400|olive|olive,olive nere,olive taggiasche|en:pitted-black-olives
capperi|Capperi|D|g|60|1.29|25,2.4,1.7,0.9|0|60|400||cappero|en:capers
pesto|Pesto alla genovese|D|g|190|1.99|450,5,6,45|0|5|200|latticini,formaggio,guscio,animale|pesto,pesto genovese|en:pesto-alla-genovese
latte_cocco|Latte di cocco|D|ml|400|1.79|180,1.7,2.5,18|0|3|400|cocco|latte di cocco|en:coconut-milks
marmellata|Confettura|D|g|340|1.99|240,0.4,58,0.1|0|30|400||marmellata,confettura|en:jams
burro_arachidi|Burro d'arachidi|D|g|350|2.99|620,25,14,50|0|90|300|arachidi|burro di arachidi|en:peanut-butters
miele|Miele|D|g|500|4.99|320,0.3,80,0|0|300|700|animale||en:honeys
noci|Noci sgusciate|D|g|150|2.79|680,15,6,65|0|40|200|guscio|noce,gherigli di noci|en:walnut-kernels
mandorle|Mandorle|D|g|200|2.99|600,21,7,52|0|60|250|guscio|mandorla,granella di mandorle|en:almonds
pinoli|Pinoli|D|g|40|2.99|630,24,9,57|0|40|200|guscio|pinolo|en:pine-nuts
semi_chia|Semi di chia|D|g|200|2.49|440,19,5,31|0|120|300||chia|en:chia-seeds
cioccolato|Cioccolato fondente|D|g|100|1.79|560,8,40,38|0|60|300||cioccolato,cioccolato fondente,gocce di cioccolato|en:dark-chocolates
cacao|Cacao amaro|D|g|75|2.19|355,20,12,22|0|200|500||cacao in polvere,cacao|en:cocoa-powders
muesli|Granola|D|g|375|2.79|440,9,62,16|0|40|250|glutine,guscio|granola,muesli|en:mueslis
fette_biscottate|Fette biscottate integrali|F|g|315|1.59|385,12,70,5|9|30|200|glutine|fetta biscottata|en:rusks
proteine|Proteine in polvere|D|g|500|14.90|385,78,7,5|30|120|400|latticini,animale|proteine whey,whey|en:protein-powders
tofu|Tofu|L|g|250|2.29|130,14,1.5,8|125|3|40|soia,tofu|tofu al naturale|en:tofu
bevanda_avena|Bevanda d'avena|D|ml|1000|1.69|45,0.8,7.5,1.4|0|4|200|glutine|latte di avena,latte vegetale|en:oat-based-drinks
hummus|Hummus|L|g|200|1.99|270,7,12,21|0|3|25|legumi,sesamo||en:hummus
piselli|Piselli surgelati|G|g|450|1.49|75,5.5,9.5,0.5|0|60|300|legumi|piselli,pisellini,piselli surgelati|en:frozen-peas
spinaci_surg|Spinaci surgelati|G|g|450|1.49|25,3,1.2,0.5|0|60|300||spinaci surgelati|en:frozen-spinachs
minestrone|Minestrone surgelato|G|g|750|2.19|40,2.2,6,0.4|0|60|300|legumi,sedano|minestrone,verdure miste|en:mixed-vegetables-for-soup
edamame|Edamame surgelati|G|g|400|2.99|120,11,7,5|0|60|300|soia,legumi||en:edamame
vino_bianco|Vino bianco da cucina|K|ml|500|1.19|70,0,0.5,0|0|20|400|solfiti|vino bianco,vino|en:white-wines
aceto|Aceto di vino|K|ml|500|0.79|20,0,0.6,0|0|400|900|base,solfiti|aceto|en:vinegars
aceto_bals|Aceto balsamico|K|ml|250|2.19|100,0.5,23,0|0|400|900|base,solfiti|aceto balsamico di modena,aceto balsamico|en:balsamic-vinegars
soia|Salsa di soia|K|ml|150|1.69|60,8,6,0|0|180|500|soia,glutine|salsa di soia|en:soy-sauces
senape|Senape|K|g|200|1.19|100,5,6,6|0|60|300|senape|senape di digione|en:mustards
maionese|Maionese|K|g|250|1.79|690,1,2,75|0|45|150|uova,animale,senape||en:mayonnaises
tahina|Tahina|K|g|200|3.29|620,19,14,54|0|90|300|sesamo|tahin,crema di sesamo|en:tahini
sesamo|Semi di sesamo|K|g|100|1.49|600,18,12,50|0|120|300|sesamo|semi di sesamo,sesamo|en:sesame-seeds
curry|Curry in polvere|K|g|40|1.49|325,13,30,14|0|400|700|senape|curry|en:curry-powders
curcuma|Curcuma|K|g|40|1.39|350,8,58,10|0|400|700|||en:turmeric
cumino|Cumino|K|g|40|1.49|375,18,34,22|0|400|700|||en:cumin
paprika|Paprika|K|g|40|1.39|280,14,20,13|0|400|700||paprica,paprika dolce,paprika affumicata|en:paprika
peperoncino|Peperoncino|K|g|20|1.29|320,12,30,17|0|400|700|piccante,base|peperoncino secco|en:chili-peppers
cannella|Cannella|K|g|30|1.39|250,4,27,1.2|0|400|700||cannella in polvere|en:cinnamon
origano|Origano|K|g|15|0.99|265,9,26,4|0|400|700|base|origano secco|en:oregano
rosmarino|Rosmarino|K|g|20|0.99|130,3.3,14,6|0|14|20|base|rametto di rosmarino|en:rosemary
zafferano|Zafferano|K|g|0.5|2.49|310,11,61,6|0|400|700||bustina di zafferano|en:saffron
dado|Dado vegetale|K|g|100|1.69|230,10,20,10|10|200|400|sedano|brodo vegetale,brodo,dado,brodo di carne|en:vegetable-bouillon-cubes
olio|Olio extravergine d'oliva|K|ml|1000|8.49|900,0,0,100|0|200|500|base|olio,olio di oliva,olio extravergine di oliva,olio evo|en:extra-virgin-olive-oils
olio_semi|Olio di semi|K|ml|1000|2.19|900,0,0,100|0|200|500|base|olio di semi,olio di semi di girasole,olio di arachidi|en:sunflower-oils
sale|Sale|K|g|1000|0.45|0,0,0,0|0|999|999|base|sale fino,sale grosso|en:salts
pepe|Pepe nero|K|g|50|1.79|250,10,39,3|0|400|900|base|pepe nero,pepe|en:black-peppers
zucchero|Zucchero|D|g|1000|1.19|392,0,98,0|0|900|900|base|zucchero semolato|en:sugars
lievito|Lievito per dolci|D|g|16|0.35|130,0,30,0|16|30|400|base|lievito in polvere|en:baking-powders
`;

/** "animale" si deduce dagli altri tag: dimenticarlo metterebbe la pasta all'uovo in un menù vegano */
const withAnimal = (t: string[]) => (t.includes('animale') || !t.some((x) => ['uova', 'latticini', 'carne', 'pesce', 'crostacei'].includes(x)) ? t : [...t, 'animale']);
export const INGREDIENTS: Ingredient[] = (RAW.trim() + '\n' + RAW_EXTRA.trim())
  .split('\n')
  .map((l) => {
    const [id, name, dept, unit, pack, price, nut, gpp, open, sealed, tags, aliases, off] = l.split('|');
    const [kcal, prot, carb, fat] = nut.split(',').map(Number);
    const split = (s: string) => (s ? s.split(',').map((x) => x.trim()) : []);
    return {
      id, name, dept: dept as Dept, unit: unit as Unit, pack: +pack, price: +price,
      kcal, prot, carb, fat, gpp: +gpp, open: +open, sealed: +sealed,
      tags: withAnimal(split(tags)), aliases: split(aliases), off,
    };
  });

export const ING: Record<string, Ingredient> = Object.fromEntries(INGREDIENTS.map((i) => [i.id, i]));

/** Condimenti e spezie che non tutti hanno già: vanno messi in lista */
const BUY = new Set(('vino_bianco vino_rosso marsala soia zafferano tahina dado sesamo ketchup salsa_bbq salsa_piccante worcester salsa_pesce salsa_ostriche hoisin teriyaki agrodolce ' +
  'curry_rosso curry_verde miso gochujang harissa aceto_riso olio_sesamo vaniglia garam_masala coriandolo_semi cardamomo papavero rafano maionese').split(' '));

/** Ingrediente di base che quasi tutti hanno in casa (olio, sale, pepe…) */
export const isStaple = (i: Ingredient) => i.tags.includes('base') || (i.dept === 'K' && !BUY.has(i.id));
/** Una volta aperto va finito in fretta */
export const isPerishable = (i: Ingredient) => i.open <= 7;
