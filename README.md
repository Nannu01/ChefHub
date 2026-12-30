# ChefHub

App Android in italiano per pianificare i pasti della settimana: crea il menù su misura, scrive la lista della spesa, tiene il conto del budget e fa in modo che ciò che apri venga finito.

![Le schermate di ChefHub: oggi, settimana, spesa e ricettario](docs/schermate.webp)

**Scarica l'APK:** cartella [`release/`](release) di questo repository, il file con il numero più alto. Serve Android 8 o successivo.

## Cosa fa

- **Wizard iniziale**: persone, supermercato, pasti e giorni, stile (mantenimento, dieta, crescita muscolare), budget, allergie, cibi sgraditi, attrezzi, tempo e gusti.
- **Oltre 1200 ricette da 77 paesi**, dalle più semplici alle più creative, con ingredienti da supermercato italiano. Si filtrano per pasto, paese, stagione, tempo, costo, proteine e altro.
- **Menù della settimana** calcolato su budget, calorie, gusti e stagione. Puoi cambiare o fissare i singoli piatti.
- **Confezioni aperte**: il piano simula giorno per giorno cosa apri e quanto dura, e rimette gli avanzi nei pasti successivi prima che scadano. Non c'è un inventario da tenere: basta dire se hai cucinato.
- **Spesa a confezioni intere**, divisa per reparto, con verifica guidata dei prezzi e confronto fra Esselunga, Carrefour, Conad e Coop.
- **Fotografa il frigo**, **importa una ricetta** da testo, foto, siti, Instagram e TikTok, oppure tocca **Sorprendimi**.
- **Aggiornamenti dall'app** quando esce una nuova versione.

## I prezzi, onestamente

Nessuna delle quattro catene pubblica i prezzi con un servizio aperto. ChefHub usa quindi, in quest'ordine:

1. **Verificato**: il prezzo che confermi tu. Dalla lista apri il sito del supermercato dentro l'app e tocchi il prezzo.
2. **Rilevato**: prezzi reali raccolti nei negozi della stessa catena da [Open Prices](https://prices.openfoodfacts.org) (licenza ODbL). In Italia sono ancora pochi.
3. **Stima**: prezzo medio corretto con l'indice della catena.

Ogni prezzo mostra da dove viene.

## AI sul PC di casa

Serve per le foto e per i testi disordinati. Il resto funziona senza.

1. Installa [Ollama](https://ollama.com) sul PC.
2. Scarica un modello che legge le immagini: `ollama pull qwen2.5vl:7b` (con poca memoria video, `gemma3:4b`).
3. Rendi Ollama raggiungibile dalla rete di casa: "Expose Ollama to the network" nelle impostazioni, oppure `OLLAMA_HOST=0.0.0.0`.
4. In ChefHub: **Profilo › AI locale**, scrivi l'indirizzo IP del PC.

Telefono e PC devono stare sulla stessa rete. Va bene anche LM Studio, o un altro server compatibile con OpenAI. Non esporre il server su Internet: non ha password.

## Sviluppo

Servono Node 24, JDK 21 e Android SDK 37.

```bash
npm install
npm run dev      # nel browser
npm test         # test
```

## Pubblicare una nuova versione

1. Alza `version` in `package.json` (per esempio `1.1.0`).
2. Metti `chefhub-release.jks` e `keystore.properties` nella cartella del progetto. Non vanno mai caricati su GitHub.
3. `npm run apk` crea `release/ChefHub-1.1.0.apk`, già firmato.
4. Scrivi le novità in `release/NOVITA.md` prima del passo 3: lo script crea anche `release/latest.json`, la scheda che l'app legge per trovare gli aggiornamenti.
5. Carica la cartella `release/` sul ramo `main`. Da quel momento l'app propone l'aggiornamento.
6. Se vuoi anche una release nella pagina GitHub: tag `v1.1.0`, ramo `main`, APK allegato. L'app controlla entrambe e usa la più nuova.

L'app scarica l'APK, ne verifica l'impronta SHA-256 e apre l'installazione. Il repository deve essere pubblico, e la chiave di firma sempre la stessa: se si perde, chi ha l'app deve disinstallarla per aggiornare.

## Crediti

- **Ricette**: 347 tradotte e adattate dal [Cookbook di Wikibooks](https://en.wikibooks.org/wiki/Cookbook:Table_of_Contents), dei contributori di Wikibooks, con licenza [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.it); le versioni in [`src/data/ricette`](src/data/ricette) con la fonte indicata in [`src/data/fonti.json`](src/data/fonti.json) restano sotto la stessa licenza. Altre 93 vengono da [Public Domain Recipes](https://publicdomainrecipes.com). Le rimanenti sono scritte per ChefHub.
- **Foto**: Wikimedia Commons, ridimensionate e ritagliate. Autori e licenze sono in [`src/data/photos.json`](src/data/photos.json) e nell'app, in **Profilo › Crediti e fonti**.
- **Icone**: [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) di Microsoft (MIT) e [Lucide](https://lucide.dev). Carattere [Nunito](https://github.com/googlefonts/nunito) (OFL).

I valori nutrizionali sono indicativi e non sostituiscono il parere di un medico. Controlla sempre le etichette per gli allergeni.
