/** id | nome | cucina | pasti (B colazione, P pranzo, C cena) | minuti | attrezzi (f forno, a friggitrice ad aria, r frullatore, m microonde) | etichette
 *  > ingredienti per 1 porzione adulta
 *  > passaggi separati da " / "
 *  Cucine: it italiana, me mediterranea, as asiatica, mx messicana, in indiana, mo dal mondo */
export const RAW_RECIPES = `
porridge_banana|Porridge con banana e cannella|mo|B|10||leggero
avena 50, latte 200, banane 120, cannella 1, miele 8
Versa avena e latte in un pentolino e porta a leggero bollore. / Cuoci a fuoco dolce per 5 minuti, mescolando, finché è cremoso. / Taglia la banana a rondelle e uniscine metà nel porridge. / Servi con il resto della banana, cannella e miele.

overnight_frutti|Overnight oats ai frutti di bosco|mo|B|5||proteico,veloce,anticipo
avena 50, yogurt_greco 125, latte 100, semi_chia 8, frutti_bosco 80, miele 8
La sera prima mescola in un barattolo avena, yogurt, latte e semi di chia. / Aggiungi i frutti di bosco ancora surgelati. / Chiudi e lascia riposare in frigo per tutta la notte. / Al mattino mescola e completa con il miele.

yogurt_granola|Yogurt greco, granola e frutta|me|B|5||proteico,veloce
yogurt_greco 200, muesli 45, banane 80, miele 8
Metti lo yogurt in una ciotola. / Aggiungi granola e banana a rondelle. / Finisci con un filo di miele.

pancake_avena|Pancake proteici all'avena|mo|B|15|r|proteico
avena 60, uova 1, albume 100, banane 60, lievito 3, frutti_bosco 60, miele 10
Frulla avena, uovo, albume, banana e lievito fino a ottenere una pastella. / Scalda una padella antiaderente e versa un mestolino di pastella per volta. / Cuoci per 2 minuti, gira e cuoci ancora 1 minuto. / Impila i pancake e servi con frutti di bosco e miele.

toast_uova_avocado|Toast con avocado e uovo|mo|B|10||proteico
pancarre 66, avocado 75, uova 1, limoni 0.15, pepe 0.3, sale 1
Tosta il pane. / Schiaccia l'avocado con limone, sale e pepe. / Cuoci l'uovo in padella per 3 minuti. / Spalma l'avocado sul pane e adagiaci sopra l'uovo.

uova_strapazzate|Uova strapazzate e pane tostato|mo|B|10||proteico,veloce,economico
uova 2, latte 20, burro 5, pane 60, sale 1, pepe 0.3
Sbatti le uova con latte, sale e pepe. / Sciogli il burro in padella a fuoco basso. / Versa le uova e mescola piano per 3 minuti, finché sono cremose. / Servi con il pane tostato.

ricotta_miele|Pane, ricotta e miele con noci|it|B|5||veloce
pane 70, ricotta 100, miele 12, noci 12
Tosta leggermente il pane. / Spalma la ricotta. / Completa con miele e noci spezzettate.

fette_marmellata|Fette biscottate, confettura e latte|it|B|5||veloce,economico
fette_biscottate 45, marmellata 35, latte 220
Scalda il latte. / Spalma la confettura sulle fette biscottate. / Servi insieme.

frullato_proteico|Frullato banana e burro d'arachidi|mo|B|5|r|proteico,veloce
latte 250, banane 120, burro_arachidi 18, avena 30, proteine 25
Metti tutto nel frullatore. / Frulla per 1 minuto fino a una consistenza liscia. / Bevi subito, ben freddo.

yogurt_avena_mela|Yogurt con mela, avena e noci|me|B|5||proteico,veloce,economico
yogurt_greco 170, mele 120, avena 35, noci 12, cannella 1, miele 6
Taglia la mela a cubetti. / Mescola lo yogurt con avena e cannella. / Aggiungi mela, noci e miele.

porridge_avena_mela|Porridge vegano mela e mandorle|mo|B|12||leggero
avena 55, bevanda_avena 220, mele 120, mandorle 15, cannella 1
Cuoci l'avena nella bevanda d'avena per 5 minuti a fuoco dolce. / Unisci metà della mela a cubetti e cuoci ancora 2 minuti. / Servi con il resto della mela, mandorle tritate e cannella.

toast_arachidi|Toast banana e burro d'arachidi|mo|B|5||veloce,economico
pancarre 66, burro_arachidi 22, banane 100, cannella 0.5
Tosta il pane. / Spalma il burro d'arachidi. / Aggiungi la banana a rondelle e una spolverata di cannella.

toast_ricotta_fragole|Toast ricotta e fragole|mo|B|5||veloce
pancarre 66, ricotta 80, fragole 100, miele 8
Tosta il pane. / Spalma la ricotta e copri con le fragole a fettine. / Completa con il miele.

fiocchi_salmone|Toast con fiocchi di latte e salmone|mo|B|8||proteico,veloce
pancarre 66, fiocchi_latte 100, salmone_affumicato 50, limoni 0.1, pepe 0.3
Tosta il pane. / Distribuisci i fiocchi di latte. / Aggiungi salmone, qualche goccia di limone e pepe.

chia_cocco|Budino di chia al cocco|mo|B|5||veloce,anticipo
semi_chia 28, latte_cocco 60, bevanda_avena 150, frutti_bosco 80, miele 6
La sera prima mescola chia, latte di cocco e bevanda d'avena. / Dopo 10 minuti mescola di nuovo per evitare grumi. / Lascia in frigo tutta la notte. / Servi con frutti di bosco e miele.

carbonara|Spaghetti alla carbonara|it|PC|20||classico
spaghetti 85, guanciale 35, uova 1.25, pecorino 22, pepe 1, sale 2
Taglia il guanciale a listarelle e rosolalo a fuoco dolce per 8 minuti, senza olio. / Cuoci gli spaghetti in acqua poco salata per 9 minuti. / Sbatti le uova con pecorino e pepe. / Scola la pasta, uniscila al guanciale a fuoco spento con un mestolino di acqua di cottura. / Aggiungi le uova e mescola veloce finché la crema avvolge la pasta.

amatriciana|Bucatini all'amatriciana|it|PC|25||classico
spaghetti 85, guanciale 35, pelati 130, pecorino 18, vino_bianco 15, peperoncino 0.3, sale 2
Rosola il guanciale a listarelle per 6 minuti. / Sfuma con il vino e lascia evaporare. / Aggiungi pelati schiacciati e peperoncino, cuoci per 12 minuti. / Cuoci la pasta al dente e saltala nel sugo. / Manteca con il pecorino lontano dal fuoco.

cacio_pepe|Cacio e pepe|it|PC|15||classico,veloce
spaghetti 90, pecorino 45, pepe 1.5, sale 1
Cuoci gli spaghetti in poca acqua leggermente salata per 8 minuti. / Tosta il pepe in padella per 1 minuto. / Lavora il pecorino con poca acqua di cottura tiepida fino a una crema. / Salta la pasta con il pepe e un mestolo d'acqua. / Spegni, unisci la crema di pecorino e manteca.

pasta_pomodoro|Pasta al pomodoro e basilico|it|PC|20||economico,classico
penne 90, passata 150, aglio 0.5, basilico 4, olio 10, parmigiano 12, sale 2
Scalda l'olio con l'aglio schiacciato. / Aggiungi la passata, sala e cuoci per 12 minuti. / Cuoci la pasta al dente. / Saltala nel sugo e completa con basilico e parmigiano.

arrabbiata|Penne all'arrabbiata|it|PC|20||economico
penne 90, pelati 160, aglio 0.75, peperoncino 0.8, prezzemolo 3, olio 12, sale 2
Soffriggi aglio e peperoncino nell'olio per 1 minuto. / Unisci i pelati schiacciati e cuoci per 12 minuti. / Cuoci le penne al dente. / Salta tutto insieme e finisci con il prezzemolo.

pasta_ricotta_spinaci|Pasta cremosa ricotta e spinaci|it|PC|20||economico
penne 80, ricotta 85, spinaci 85, aglio 0.4, parmigiano 10, olio 6, sale 2, pepe 0.3
Cuoci la pasta. / Intanto appassisci gli spinaci con olio e aglio per 3 minuti. / Lavora la ricotta con parmigiano, pepe e un mestolo di acqua di cottura. / Unisci pasta, spinaci e crema di ricotta e mescola bene.

pasta_zucchine_salmone|Penne zucchine e salmone affumicato|it|PC|20||
penne 80, zucchine 130, salmone_affumicato 50, panna 50, cipolle 20, olio 6, sale 1
Rosola la cipolla tritata e le zucchine a rondelle nell'olio per 8 minuti. / Cuoci la pasta al dente. / Aggiungi panna e salmone a pezzi alle zucchine e scalda 1 minuto. / Manteca la pasta nel condimento.

pasta_tonno|Spaghetti tonno, olive e capperi|me|PC|15||veloce,economico
spaghetti 85, tonno 60, pelati 100, olive 15, capperi 4, aglio 0.5, olio 6, sale 1
Rosola l'aglio nell'olio. / Aggiungi pelati, olive e capperi e cuoci per 8 minuti. / Unisci il tonno sgocciolato. / Salta gli spaghetti al dente nel sugo.

pasta_pesto_fagiolini|Pasta al pesto, patate e fagiolini|it|PC|25||classico
spaghetti 75, pesto 32, fagiolini 70, patate 80, parmigiano 6, sale 2
Taglia le patate a cubetti e i fagiolini a metà. / Lessali in acqua salata per 6 minuti. / Aggiungi la pasta nella stessa pentola e cuoci per 9 minuti. / Scola tenendo un po' d'acqua e condisci con pesto e parmigiano.

pasta_ceci|Pasta e ceci|it|PC|30||economico,comfort
penne 60, ceci 120, passata 40, cipolle 25, aglio 0.4, rosmarino 1, olio 10, dado 3, sale 1
Rosola cipolla e aglio nell'olio con il rosmarino. / Aggiungi i ceci scolati e la passata, cuoci per 5 minuti. / Frulla o schiaccia un terzo dei ceci. / Aggiungi acqua calda e dado, porta a bollore e cuoci la pasta per 10 minuti direttamente nel fondo.

pasta_fagioli|Pasta e fagioli|it|PC|35||economico,comfort
penne 55, fagioli_borlotti 120, carote 30, sedano 25, cipolle 25, concentrato 8, olio 10, dado 3
Trita carota, sedano e cipolla e rosolali nell'olio per 5 minuti. / Unisci concentrato e fagioli scolati. / Copri con acqua e dado e cuoci per 12 minuti. / Schiaccia una parte dei fagioli, aggiungi la pasta e cuoci per 10 minuti.

pasta_melanzane|Pasta alla Norma|it|PC|35||classico
penne 85, melanzane 150, passata 140, ricotta 40, basilico 4, aglio 0.5, olio 15, sale 2
Taglia le melanzane a cubetti e rosolale nell'olio per 10 minuti. / Aggiungi aglio e passata e cuoci per 12 minuti. / Cuoci la pasta al dente e saltala nel sugo. / Servi con ricotta a fiocchi e basilico.

pasta_salsiccia_broccoli|Pasta salsiccia e broccoli|it|PC|30||comfort
penne 80, salsiccia 80, broccoli 160, aglio 0.5, peperoncino 0.3, olio 6, pecorino 8, sale 2
Lessa le cimette di broccoli per 6 minuti e tieni l'acqua. / Rosola la salsiccia sbriciolata con aglio e peperoncino per 7 minuti. / Unisci i broccoli e schiacciali leggermente. / Cuoci la pasta nell'acqua dei broccoli, poi saltala con il condimento e il pecorino.

pasta_int_verdure|Pasta integrale con verdure al forno|me|PC|35|f|leggero
pasta_int 80, zucchine 100, peperoni 80, pomodorini 80, olio 12, origano 1, feta 30, sale 2
Taglia le verdure a pezzi, condiscile con olio, sale e origano. / Inforna a 200°C per 22 minuti. / Cuoci la pasta integrale al dente. / Unisci pasta, verdure e feta sbriciolata.

lasagne_ragu|Lasagne al ragù veloci|it|PC|60|f|comfort,classico
lasagne 70, macinato_misto 90, passata 140, carote 20, cipolle 20, latte 100, burro 10, farina 10, parmigiano 18, olio 5, sale 2
Rosola cipolla e carota tritate con il macinato per 8 minuti. / Aggiungi la passata e cuoci per 20 minuti. / Prepara una besciamella con burro, farina e latte, mescolando per 5 minuti. / Alterna sfoglie, ragù, besciamella e parmigiano in una pirofila. / Cuoci in forno a 190°C per 25 minuti.

gnocchi_sorrentina|Gnocchi alla sorrentina|it|PC|25|f|comfort
gnocchi 200, passata 130, mozzarella 62, parmigiano 10, basilico 4, olio 6, sale 1
Cuoci la passata con olio e sale per 10 minuti. / Lessa gli gnocchi finché vengono a galla, circa 2 minuti. / Mescolali al sugo in una pirofila con mozzarella a cubetti e parmigiano. / Gratina in forno a 220°C per 8 minuti e servi con il basilico.

gnocchi_gorgonzola|Gnocchi gorgonzola e noci|it|C|15||veloce,comfort
gnocchi 200, gorgonzola 50, latte 40, noci 12, pepe 0.3, sale 1
Sciogli il gorgonzola nel latte a fuoco basso. / Lessa gli gnocchi per 2 minuti, finché salgono a galla. / Scolali nella crema e mescola. / Completa con noci e pepe.

risotto_zucca|Risotto alla zucca|it|C|35||comfort
riso 80, zucca 180, cipolle 25, burro 10, parmigiano 18, vino_bianco 30, dado 4, sale 1
Rosola la cipolla nel burro, aggiungi la zucca a cubetti e cuoci per 8 minuti. / Tosta il riso per 2 minuti e sfuma con il vino. / Aggiungi il brodo caldo un mestolo alla volta e cuoci per 16 minuti. / Spegni e manteca con parmigiano.

risotto_funghi|Risotto ai funghi|it|C|35||classico
riso 80, funghi 120, cipolle 25, burro 10, parmigiano 18, vino_bianco 30, dado 4, prezzemolo 3
Rosola i funghi affettati per 6 minuti e mettili da parte. / Soffriggi la cipolla nel burro, tosta il riso per 2 minuti e sfuma con il vino. / Cuoci con il brodo per 16 minuti, mescolando. / Unisci i funghi, manteca con parmigiano e finisci con il prezzemolo.

risotto_radicchio|Risotto radicchio e gorgonzola|it|C|30||
riso 80, radicchio 100, gorgonzola 35, cipolle 25, vino_bianco 30, dado 4, burro 6
Soffriggi la cipolla nel burro e aggiungi il radicchio a striscioline per 3 minuti. / Tosta il riso per 2 minuti e sfuma con il vino. / Cuoci con il brodo per 16 minuti. / Manteca con il gorgonzola.

tortellini_panna|Tortellini panna e prosciutto|it|PC|12||veloce,comfort
tortellini 125, panna 65, prosciutto_cotto 40, piselli 60, parmigiano 10
Cuoci i piselli in padella con poca acqua per 5 minuti. / Aggiungi prosciutto a dadini e panna. / Lessa i tortellini per 3 minuti. / Saltali nel condimento con il parmigiano.

minestrone_farro|Minestrone con farro|it|PC|35||leggero,economico
minestrone 250, farro 50, fagioli_cannellini 80, olio 10, parmigiano 12, dado 4
Porta a bollore acqua e dado con il minestrone surgelato. / Aggiungi il farro e cuoci per 25 minuti. / Unisci i cannellini scolati negli ultimi 5 minuti. / Servi con olio a crudo e parmigiano.

vellutata_zucca|Vellutata di zucca e ceci croccanti|it|C|35|fr|leggero,economico
zucca 250, patate 90, cipolle 30, ceci 80, paprika 1, olio 12, dado 4, pane 40
Condisci i ceci con metà olio e paprika e inforna a 200°C per 20 minuti. / Rosola la cipolla nel resto dell'olio, aggiungi zucca e patate a cubetti. / Copri con acqua e dado e cuoci per 20 minuti. / Frulla e servi con ceci e pane tostato.

pollo_limone|Petto di pollo al limone con patate|it|PC|35|f|proteico
petto_pollo 170, patate 220, limoni 0.5, rosmarino 1.5, olio 12, sale 2, pepe 0.3
Taglia le patate a spicchi, condiscile con metà olio, sale e rosmarino. / Inforna a 210°C per 28 minuti. / Rosola il pollo in padella con il resto dell'olio per 4 minuti per lato. / Sfuma con il succo di limone e fai restringere 1 minuto. / Servi con le patate.

pollo_cacciatora|Pollo alla cacciatora|it|C|50||classico,comfort
cosce_pollo 220, pelati 140, cipolle 35, carote 35, sedano 25, olive 15, vino_bianco 30, olio 8, pane 50, sale 2
Rosola il pollo nell'olio per 6 minuti. / Aggiungi cipolla, carota e sedano tritati. / Sfuma con il vino, unisci pelati e olive. / Copri e cuoci per 35 minuti a fuoco dolce. / Servi con il pane.

pollo_riso_broccoli|Pollo, riso e broccoli|mo|PC|25||proteico
petto_pollo 170, basmati 75, broccoli 200, olio 10, soia 10, aglio 0.4, sale 1
Cuoci il riso per 11 minuti. / Lessa o cuoci a vapore i broccoli per 6 minuti. / Rosola il pollo a strisce con olio e aglio per 7 minuti. / Aggiungi broccoli e salsa di soia e salta 1 minuto. / Servi sul riso.

pollo_forno_verdure|Sovracosce al forno con verdure|me|C|50|f|proteico
cosce_pollo 220, zucchine 120, peperoni 100, patate 150, olio 10, origano 1, paprika 1, sale 2
Taglia le verdure a pezzi e disponile in teglia. / Adagia il pollo, condisci con olio, origano, paprika e sale. / Cuoci in forno a 200°C per 40 minuti, girando a metà cottura.

pollo_air|Bocconcini di pollo croccanti|mo|PC|25|a|proteico
petto_pollo 170, pangrattato 30, uova 0.5, paprika 1, olio 6, insalata 60, carote 60, sale 1
Taglia il pollo a bocconi, passalo nell'uovo e poi nel pangrattato con la paprika. / Spruzza con l'olio e cuoci in friggitrice ad aria a 200°C per 12 minuti, girando a metà. / Servi con insalata e carote a julienne.

cotoletta_pollo|Cotoletta di pollo e insalata|it|PC|20||classico
petto_pollo 150, pangrattato 35, uova 0.5, olio_semi 15, insalata 75, pomodorini 80, olio 6, limoni 0.25, sale 1
Passa il pollo nell'uovo sbattuto e poi nel pangrattato. / Cuoci in padella con l'olio di semi per 4 minuti per lato. / Condisci insalata e pomodorini con olio e limone. / Servi la cotoletta ben calda.

saltimbocca|Saltimbocca alla romana|it|C|20||classico,proteico
fettine_manzo 150, prosciutto_crudo 35, burro 8, vino_bianco 40, rosmarino 1, fagiolini 150, pane 40
Lessa i fagiolini per 8 minuti. / Copri ogni fettina con prosciutto e aromi e ferma con uno stecchino. / Rosola nel burro 2 minuti per lato. / Sfuma con il vino e fai restringere 1 minuto. / Servi con fagiolini e pane.

tagliata_rucola|Straccetti di manzo rucola e grana|it|PC|15||proteico,veloce
fettine_manzo 160, rucola 50, pomodorini 100, parmigiano 15, aceto_bals 8, olio 10, pane 60, sale 1
Taglia la carne a striscioline. / Saltala in padella molto calda con metà olio per 3 minuti. / Disponi rucola e pomodorini nel piatto. / Aggiungi la carne, scaglie di parmigiano, balsamico, olio e pane.

polpette_sugo|Polpette al sugo|it|C|40||comfort,classico
macinato_misto 130, passata 160, pangrattato 15, uova 0.35, parmigiano 12, prezzemolo 4, aglio 0.3, olio 8, pane 50, sale 1
Impasta carne, pangrattato, uovo, parmigiano e prezzemolo. / Forma le polpette e rosolale nell'olio per 6 minuti. / Aggiungi passata e aglio e cuoci coperto per 20 minuti. / Servi con il pane per la scarpetta.

hamburger_patate|Hamburger al piatto con patate|mo|C|35|f|proteico
macinato_manzo 170, patate 220, insalata 50, pomodori 100, olio 10, senape 8, sale 2, pepe 0.3
Taglia le patate a bastoncini, condiscile con olio e sale e inforna a 210°C per 28 minuti. / Forma l'hamburger e cuocilo in padella per 4 minuti per lato. / Servi con patate, insalata, pomodoro e senape.

lonza_mele|Lonza di maiale con mele e senape|mo|C|25||
lonza 160, mele 100, cipolle 40, senape 10, patate 180, olio 10, sale 1
Lessa le patate a pezzi per 15 minuti. / Rosola la lonza nell'olio 3 minuti per lato e tienila in caldo. / Nella stessa padella cuoci cipolla e mele a fette per 6 minuti. / Aggiungi senape e poca acqua, rimetti la carne 1 minuto e servi con le patate.

salsiccia_lenticchie|Salsiccia e lenticchie|it|C|45||comfort
salsiccia 100, lenticchie 65, carote 40, sedano 25, cipolle 30, concentrato 8, olio 5, dado 3
Rosola carota, sedano e cipolla tritati nell'olio per 5 minuti. / Aggiungi la salsiccia a pezzi e falla dorare 5 minuti. / Unisci lenticchie, concentrato, dado e acqua a coprire. / Cuoci coperto per 30 minuti.

polenta_funghi|Polenta con funghi e scamorza|it|C|25||comfort
polenta 75, funghi 150, scamorza 60, aglio 0.4, prezzemolo 3, olio 10, sale 2
Salta i funghi con olio e aglio per 8 minuti. / Versa la polenta in acqua salata bollente e mescola per 5 minuti. / Aggiungi la scamorza a cubetti ai funghi per 1 minuto. / Servi i funghi filanti sulla polenta con prezzemolo.

tacchino_funghi|Scaloppine di tacchino ai funghi|it|PC|25||proteico
fesa_tacchino 170, funghi 130, farina 8, vino_bianco 30, prezzemolo 3, olio 10, pane 60, sale 1
Affetta i funghi e saltali in metà olio per 7 minuti. / Infarina le scaloppine e rosolale nel resto dell'olio 2 minuti per lato. / Sfuma con il vino, unisci i funghi e cuoci 2 minuti. / Servi con prezzemolo e pane.

bresaola_rucola|Bresaola, rucola e fiocchi di latte|it|P|5||proteico,veloce,leggero
bresaola 70, rucola 50, fiocchi_latte 100, pomodorini 80, limoni 0.25, olio 8, pane 70
Disponi rucola e pomodorini nel piatto. / Aggiungi bresaola e fiocchi di latte. / Condisci con olio e limone e servi con il pane.

salmone_patate|Salmone al forno con patate e zucchine|me|C|35|f|proteico
salmone 125, patate 200, zucchine 150, olio 8, limoni 0.3, prezzemolo 3, sale 2
Taglia patate e zucchine a fette sottili, condisci con olio e sale. / Inforna a 200°C per 18 minuti. / Aggiungi il salmone in teglia e cuoci ancora per 13 minuti. / Servi con limone e prezzemolo.

merluzzo_pomodorini|Merluzzo pomodorini, olive e capperi|me|C|25||leggero,proteico
merluzzo 200, pomodorini 130, olive 20, capperi 4, aglio 0.5, olio 10, pane 70, prezzemolo 3
Rosola l'aglio nell'olio e aggiungi i pomodorini tagliati per 4 minuti. / Unisci olive, capperi e merluzzo. / Copri e cuoci per 12 minuti. / Servi con prezzemolo e pane.

orata_finocchi|Orata al cartoccio con finocchi|me|C|30|f|leggero,proteico
orata 150, finocchi 180, olive 15, limoni 0.3, olio 10, pane 60, sale 1
Affetta sottilmente i finocchi e disponili su carta forno. / Adagia l'orata con olive, fettine di limone, olio e sale. / Chiudi il cartoccio e cuoci a 190°C per 20 minuti. / Servi con il pane.

cozze_marinara|Spaghetti con le cozze|me|C|30||classico
spaghetti 85, cozze 450, aglio 0.7, pomodorini 80, prezzemolo 5, vino_bianco 30, olio 10
Pulisci le cozze e falle aprire in padella coperta con il vino per 5 minuti. / Filtra il liquido e sguscia metà delle cozze. / Rosola l'aglio nell'olio con i pomodorini per 5 minuti. / Cuoci gli spaghetti molto al dente e finiscili in padella con il liquido e le cozze.

gamberi_zucchine|Risotto gamberi e zucchine|it|C|30||
riso 80, gamberi 120, zucchine 130, cipolle 25, vino_bianco 30, dado 4, olio 10, prezzemolo 3
Rosola cipolla e zucchine nell'olio per 5 minuti. / Tosta il riso per 2 minuti e sfuma con il vino. / Cuoci con il brodo per 13 minuti. / Aggiungi i gamberi e cuoci altri 4 minuti. / Completa con il prezzemolo.

frittata_zucchine|Frittata di zucchine|it|PC|25||economico,proteico
uova 2.5, zucchine 180, cipolle 30, parmigiano 12, olio 8, pane 70, sale 1
Rosola cipolla e zucchine nell'olio per 8 minuti. / Sbatti le uova con parmigiano e sale. / Versale in padella, copri e cuoci per 7 minuti a fuoco dolce. / Gira e cuoci altri 2 minuti. Servi con il pane.

frittata_spinaci|Frittata spinaci e feta|me|PC|20||proteico
uova 2.5, spinaci 100, feta 50, cipolle 25, olio 8, pane 70
Appassisci cipolla e spinaci nell'olio per 4 minuti. / Sbatti le uova e aggiungi la feta sbriciolata. / Versa in padella e cuoci coperto per 8 minuti. / Gira, cuoci 1 minuto e servi con il pane.

uova_purgatorio|Uova in purgatorio|it|C|20||economico,veloce
uova 2, pelati 200, aglio 0.5, peperoncino 0.4, olio 10, pane 90, basilico 3, sale 1
Rosola aglio e peperoncino nell'olio. / Aggiungi i pelati e cuoci per 10 minuti. / Rompi le uova nel sugo, copri e cuoci per 5 minuti. / Servi con basilico e pane tostato.

parmigiana|Parmigiana di melanzane leggera|it|C|50|f|comfort,classico
melanzane 280, passata 160, mozzarella 90, parmigiano 18, basilico 5, olio 12, pane 50, sale 2
Taglia le melanzane a fette, spennellale d'olio e cuocile in forno a 210°C per 18 minuti. / Scalda la passata con sale e basilico per 8 minuti. / Alterna melanzane, sugo, mozzarella e parmigiano in pirofila. / Gratina a 200°C per 20 minuti e servi con il pane.

caprese_pane|Caprese con pane tostato|it|P|8||veloce
mozzarella 125, pomodori 200, basilico 4, olio 10, origano 0.5, pane 80, sale 1
Taglia pomodori e mozzarella a fette. / Alternali nel piatto. / Condisci con olio, origano, sale e basilico. / Servi con il pane tostato.

pizza_casa|Pizza margherita in teglia|it|C|30|f|comfort
pasta_pizza 200, passata 80, mozzarella 90, basilico 3, olio 8, origano 0.5, sale 1
Stendi l'impasto in teglia. / Condisci la passata con olio, sale e origano e distribuiscila. / Inforna a 240°C per 10 minuti. / Aggiungi la mozzarella ben sgocciolata e cuoci altri 6 minuti. / Finisci con il basilico.

pizza_verdure|Pizza verdure grigliate e scamorza|it|C|35|f|
pasta_pizza 200, passata 70, scamorza 60, zucchine 80, melanzane 80, olio 10, origano 0.5
Taglia le verdure a fette sottili e grigliale per 6 minuti. / Stendi l'impasto e copri con la passata. / Inforna a 240°C per 9 minuti. / Aggiungi scamorza e verdure e cuoci altri 6 minuti.

piadina_crudo|Piadina crudo, stracchino e rucola|it|PC|8||veloce
piadina 120, prosciutto_crudo 50, stracchino 65, rucola 30
Scalda la piadina in padella per 1 minuto per lato. / Spalma lo stracchino. / Farcisci con prosciutto e rucola e chiudi a metà.

piadina_tacchino|Piadina tacchino e hummus|me|P|8||veloce,proteico
piadina 120, fesa_affettata 60, hummus 50, insalata 40, pomodori 75
Scalda la piadina per 1 minuto per lato. / Spalma l'hummus. / Aggiungi tacchino, insalata e pomodoro a fettine e arrotola.

torta_salata_spinaci|Torta salata ricotta e spinaci|it|PC|45|f|comfort
sfoglia 77, ricotta 85, spinaci_surg 130, uova 0.5, parmigiano 12, sale 1, pepe 0.3
Scongela gli spinaci in padella per 6 minuti e strizzali. / Mescolali con ricotta, uovo, parmigiano, sale e pepe. / Fodera una teglia con la sfoglia e versa il ripieno. / Cuoci a 190°C per 30 minuti.

torta_salata_porri|Quiche porri e pancetta|mo|C|45|f|comfort
sfoglia 77, porri 100, pancetta 40, uova 0.75, panna 65, parmigiano 8, pepe 0.3
Rosola pancetta e porri a rondelle per 8 minuti. / Sbatti uova, panna, parmigiano e pepe. / Stendi la sfoglia in teglia, distribuisci porri e pancetta e versa il composto. / Cuoci a 190°C per 30 minuti.

insalata_farro|Insalata di farro, feta e verdure|me|P|30||leggero,anticipo
farro 80, feta 45, pomodorini 100, cetrioli 100, olive 15, olio 10, basilico 3, sale 1
Cuoci il farro per 22 minuti, scolalo e raffreddalo. / Taglia pomodorini e cetrioli. / Unisci tutto con feta a cubetti e olive. / Condisci con olio e basilico.

insalata_ceci_tonno|Insalata di ceci e tonno|me|P|10||proteico,veloce,economico
ceci 160, tonno_nat 56, cipolla_rossa 30, pomodorini 100, prezzemolo 4, limoni 0.3, olio 12, pane 50
Scola e sciacqua i ceci. / Unisci tonno, cipolla affettata sottile e pomodorini. / Condisci con olio, limone e prezzemolo e servi con il pane.

greca_pollo|Insalata greca con pollo|me|P|20||proteico,leggero
petto_pollo 140, feta 50, cetrioli 125, pomodori 150, cipolla_rossa 25, olive 20, olio 10, origano 1, pane 50
Cuoci il pollo alla piastra 4 minuti per lato. / Taglia cetrioli, pomodori e cipolla. / Unisci olive e feta a cubetti. / Condisci con olio e origano, aggiungi il pollo a fette e servi con il pane.

pita_pollo|Pita con pollo e salsa allo yogurt|me|PC|20||proteico
pane_pita 80, petto_pollo 140, yogurt_greco 80, cetrioli 80, pomodori 80, insalata 30, limoni 0.2, paprika 1, olio 8, aglio 0.2
Rosola il pollo a strisce con olio e paprika per 7 minuti. / Mescola yogurt, cetriolo grattugiato, limone e aglio. / Scalda la pita per 1 minuto. / Farcisci con pollo, insalata, pomodoro e salsa.

couscous_verdure|Couscous con ceci e verdure|me|PC|20||economico
couscous 80, ceci 100, zucchine 100, carote 50, peperoni 60, curcuma 1, olio 10, prezzemolo 3, sale 1
Rosola carote, zucchine e peperoni a cubetti nell'olio per 9 minuti. / Aggiungi ceci e curcuma per 2 minuti. / Versa acqua bollente sul couscous, copri e lascia riposare per 5 minuti. / Sgrana e unisci alle verdure con il prezzemolo.

shakshuka|Shakshuka con feta|me|C|25||
uova 2, pelati 200, peperoni 100, cipolle 40, feta 35, cumino 1, paprika 1, olio 8, pane 80
Rosola cipolla e peperoni nell'olio per 7 minuti. / Aggiungi spezie e pelati e cuoci per 10 minuti. / Crea due incavi, rompi le uova, copri e cuoci per 5 minuti. / Sbriciola la feta e servi con il pane.

lenticchie_zuppa|Zuppa di lenticchie|me|C|40||economico,comfort
lenticchie 75, carote 50, sedano 30, cipolle 30, pelati 70, olio 10, dado 3, pane 50, rosmarino 1
Rosola carota, sedano e cipolla nell'olio per 5 minuti. / Aggiungi lenticchie, pelati, rosmarino, dado e acqua. / Cuoci coperto per 30 minuti. / Servi con pane tostato.

buddha_quinoa|Bowl di quinoa, edamame e avocado|mo|PC|25||leggero
quinoa 70, edamame 90, avocado 75, carote 60, cetrioli 80, soia 10, sesamo 5, limoni 0.2
Cuoci la quinoa per 14 minuti e raffreddala. / Lessa gli edamame per 4 minuti. / Taglia carote, cetrioli e avocado. / Componi la bowl e condisci con soia, limone e sesamo.

bowl_salmone|Poke bowl al salmone cotto|as|PC|25||proteico
basmati 75, salmone 125, edamame 70, cetrioli 80, avocado 50, soia 12, sesamo 5
Cuoci il riso per 11 minuti e fallo intiepidire. / Rosola il salmone a cubetti per 5 minuti e bagnalo con la soia. / Lessa gli edamame per 4 minuti. / Componi la bowl con cetrioli, avocado e sesamo.

pollo_mandorle|Pollo alle mandorle|as|PC|25||proteico
petto_pollo 150, mandorle 20, cipolle 40, zenzero 4, soia 18, farina 6, basmati 75, olio_semi 10
Cuoci il riso per 11 minuti. / Tosta le mandorle in padella per 2 minuti e tienile da parte. / Infarina il pollo a cubetti e rosolalo nell'olio con cipolla e zenzero per 7 minuti. / Aggiungi soia e poca acqua e fai addensare 2 minuti. / Unisci le mandorle e servi con il riso.

noodles_verdure|Noodles saltati con verdure|as|PC|20||
noodles 80, carote 60, zucchine 80, peperoni 70, uova 1, soia 18, zenzero 4, aglio 0.4, olio_semi 10
Lessa i noodles per 4 minuti. / Salta le verdure a julienne con olio, aglio e zenzero per 5 minuti. / Sposta le verdure, strapazza l'uovo nella stessa padella. / Unisci noodles e soia e salta tutto per 2 minuti.

riso_cantonese|Riso alla cantonese|as|PC|25||economico
basmati 80, uova 1, prosciutto_cotto 45, piselli 70, soia 10, olio_semi 10, cipolle 20
Cuoci il riso per 11 minuti e raffreddalo. / Strapazza l'uovo in padella e mettilo da parte. / Rosola cipolla, piselli e prosciutto nell'olio per 5 minuti. / Aggiungi riso, uovo e soia e salta per 3 minuti.

riso_gamberi|Spaghetti di riso ai gamberi|as|PC|20||
spaghetti_riso 75, gamberi 130, zucchine 80, carote 60, soia 18, zenzero 4, uova 0.5, olio_semi 10
Ammolla gli spaghetti di riso in acqua calda per 5 minuti. / Salta le verdure a julienne nell'olio con lo zenzero per 4 minuti. / Aggiungi i gamberi e cuoci per 4 minuti. / Unisci uovo, spaghetti e soia e salta per 2 minuti.

manzo_broccoli|Manzo saltato con broccoli|as|C|25||proteico
fettine_manzo 150, broccoli 170, soia 18, aglio 0.5, zenzero 4, farina 5, basmati 75, olio_semi 10
Cuoci il riso per 11 minuti. / Sbollenta i broccoli per 4 minuti. / Infarina il manzo a strisce e saltalo nell'olio con aglio e zenzero per 3 minuti. / Aggiungi broccoli, soia e poca acqua per 2 minuti. / Servi con il riso.

tofu_teriyaki|Tofu glassato con riso e broccoli|as|PC|25||
tofu 125, basmati 75, broccoli 160, soia 20, zucchero 5, zenzero 4, sesamo 5, olio_semi 10
Cuoci il riso per 11 minuti e i broccoli a vapore per 6 minuti. / Asciuga il tofu, taglialo a cubi e doralo nell'olio per 8 minuti. / Aggiungi soia, zucchero, zenzero e poca acqua e glassa per 2 minuti. / Servi con riso, broccoli e sesamo.

curry_pollo|Pollo al curry e cocco|in|C|30||comfort
petto_pollo 150, latte_cocco 130, cipolle 45, curry 4, zenzero 4, pomodori 60, basmati 75, olio_semi 8, sale 1
Cuoci il riso per 11 minuti. / Rosola cipolla e zenzero nell'olio per 4 minuti, unisci il curry. / Aggiungi il pollo a cubetti e rosola per 4 minuti. / Versa latte di cocco e pomodoro e cuoci per 10 minuti. / Servi con il riso.

curry_ceci|Curry di ceci e spinaci|in|PC|25||economico
ceci 150, latte_cocco 130, spinaci 80, cipolle 45, pelati 70, curry 4, basmati 75, olio_semi 8, sale 1
Cuoci il riso per 11 minuti. / Rosola la cipolla nell'olio con il curry per 4 minuti. / Aggiungi ceci, pelati e latte di cocco e cuoci per 10 minuti. / Unisci gli spinaci e cuoci ancora 2 minuti. / Servi con il riso.

dal_lenticchie|Dal di lenticchie rosse|in|C|30||economico,comfort
lenticchie_rosse 80, latte_cocco 90, cipolle 40, zenzero 4, aglio 0.4, curcuma 1, cumino 1, pelati 70, basmati 55, olio_semi 8, sale 1
Rosola cipolla, aglio e zenzero nell'olio con le spezie per 4 minuti. / Aggiungi lenticchie, pelati e il doppio del volume d'acqua. / Cuoci per 15 minuti. / Unisci il latte di cocco e cuoci altri 4 minuti. / Servi con il riso cotto a parte.

pollo_yogurt|Pollo speziato allo yogurt|in|C|35||proteico
petto_pollo 160, yogurt_greco 100, curry 4, paprika 1, limoni 0.2, basmati 75, cavolfiore 180, olio_semi 8, sale 1
Marina il pollo a cubetti con yogurt, spezie e limone per 10 minuti. / Cuoci il riso per 11 minuti e il cavolfiore a vapore per 9 minuti. / Rosola il pollo con la marinata nell'olio per 9 minuti. / Servi con riso e cavolfiore.

aloo_gobi|Curry di patate e cavolfiore|in|C|35||economico,leggero
patate 180, cavolfiore 220, cipolle 40, pelati 90, piselli 60, curry 4, curcuma 1, olio_semi 12, pane_pita 60, sale 1
Rosola la cipolla nell'olio con le spezie per 3 minuti. / Aggiungi patate e cavolfiore a pezzetti e mescola per 3 minuti. / Unisci pelati, piselli e poca acqua, copri e cuoci per 20 minuti. / Servi con la pita calda.

fajitas_pollo|Fajitas di pollo|mx|C|25||proteico
tortillas 80, petto_pollo 140, peperoni 130, cipolle 50, yogurt_greco 50, cumino 1, paprika 1, lime 0.3, olio_semi 8, sale 1
Rosola il pollo a strisce nell'olio con le spezie per 6 minuti. / Aggiungi peperoni e cipolla a listarelle e cuoci per 7 minuti. / Scalda le tortillas per 1 minuto. / Farcisci con pollo, verdure, yogurt e lime.

tacos_manzo|Tacos di manzo e fagioli neri|mx|C|25||
tortillas 80, macinato_manzo 110, fagioli_neri 80, insalata 40, pomodori 75, cheddar 25, cumino 1, paprika 1, lime 0.3, sale 1
Rosola il macinato con le spezie per 7 minuti. / Unisci i fagioli scolati e cuoci per 3 minuti. / Scalda le tortillas. / Farcisci con carne, insalata, pomodoro, cheddar e lime.

chili_manzo|Chili con carne|mx|C|40||comfort,proteico
macinato_manzo 120, fagioli_neri 120, pelati 160, cipolle 40, peperoni 60, cumino 1, paprika 1, peperoncino 0.4, basmati 60, olio_semi 5, sale 1
Rosola cipolla e peperone nell'olio per 5 minuti. / Aggiungi macinato e spezie e cuoci per 6 minuti. / Unisci pelati e fagioli e cuoci per 22 minuti. / Servi con il riso.

burrito_bowl|Burrito bowl vegetariana|mx|PC|25||economico
basmati 75, fagioli_neri 120, mais 70, avocado 50, pomodorini 80, lime 0.3, cumino 1, cheddar 25, olio 5, sale 1
Cuoci il riso per 11 minuti. / Scalda fagioli, mais e cumino nell'olio per 4 minuti. / Taglia avocado e pomodorini. / Componi la bowl con cheddar e succo di lime.

quesadilla|Quesadilla di pollo e mais|mx|PC|18||veloce
tortillas 80, petto_pollo 100, cheddar 45, mais 50, peperoni 50, paprika 1, olio_semi 5
Rosola il pollo a cubetti con peperone e paprika nell'olio per 7 minuti. / Distribuisci pollo, mais e cheddar su metà delle tortillas. / Chiudi e tosta in padella 2 minuti per lato.

tacos_pesce|Tacos di merluzzo e cavolo|mx|C|25||leggero
tortillas 80, merluzzo 170, insalata 50, yogurt_greco 60, lime 0.4, paprika 1, mais 40, olio 8, sale 1
Condisci il merluzzo con paprika e sale e rosolalo nell'olio per 8 minuti. / Mescola yogurt e lime. / Scalda le tortillas. / Farcisci con insalata, mais, pesce a pezzi e salsa.

riso_pollo_messicano|Riso alla messicana con pollo|mx|PC|30||proteico,economico
petto_pollo 130, basmati 75, passata 80, fagioli_neri 70, mais 50, peperoni 50, cipolle 30, cumino 1, paprika 1, olio_semi 8, sale 1
Rosola cipolla, peperone e pollo a cubetti nell'olio per 7 minuti. / Aggiungi spezie e riso e tosta 1 minuto. / Versa passata e il doppio del volume d'acqua, copri e cuoci per 12 minuti. / Unisci fagioli e mais e cuoci altri 3 minuti.

tofu_verdure_cocco|Curry di tofu e verdure|as|C|25||
tofu 125, latte_cocco 130, zucchine 100, peperoni 80, curry 4, zenzero 4, basmati 75, olio_semi 8, sale 1
Cuoci il riso per 11 minuti. / Dora il tofu a cubi nell'olio per 6 minuti. / Aggiungi verdure, zenzero e curry per 4 minuti. / Versa il latte di cocco e cuoci per 6 minuti. / Servi con il riso.

ribollita|Zuppa di cavolo nero e cannellini|it|C|40||economico,comfort,leggero
cavolo_nero 120, fagioli_cannellini 160, carote 40, cipolle 30, sedano 25, pelati 60, pane 70, olio 12, dado 3
Rosola carota, sedano e cipolla nell'olio per 5 minuti. / Aggiungi il cavolo nero a striscioline e i pelati. / Copri con acqua e dado e cuoci per 20 minuti. / Unisci i cannellini, schiacciandone metà, e cuoci altri 8 minuti. / Servi sul pane tostato.

asparagi_uova|Asparagi e uova con parmigiano|it|PC|20||proteico,leggero
asparagi 250, uova 2, parmigiano 18, burro 8, pane 70, sale 1, pepe 0.3
Lessa gli asparagi per 8 minuti. / Cuoci le uova nel burro per 3 minuti. / Adagia le uova sugli asparagi con parmigiano e pepe. / Servi con il pane.
`;
