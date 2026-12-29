# ChefHub

App Android in italiano per pianificare i pasti della settimana: crea il menù su misura, scrive la lista della spesa, tiene il conto del budget e fa in modo che ciò che apri venga finito.

**Scarica l'APK:** [ultima release](https://github.com/Nannu01/ChefHub/releases/latest). Serve Android 8 o successivo.

## Cosa fa

- **Wizard iniziale**: persone, supermercato, pasti e giorni, stile (mantenimento, dieta, crescita muscolare), budget, allergie, cibi sgraditi, attrezzi, tempo e gusti.
- **Menù della settimana** da 99 ricette con ingredienti, passaggi, calorie, proteine e costo. Puoi cambiare o bloccare i singoli piatti.
- **Confezioni aperte**: il piano simula giorno per giorno cosa apri e quanto dura, e rimette gli avanzi nei pasti successivi prima che scadano.
- **Spesa a confezioni intere**, divisa per reparto, con confronto fra Esselunga, Carrefour, Conad e Coop.
- **Dispensa e frigo** sempre aggiornati quando segni un pasto come cucinato.
- **Fotografa il frigo** e **importa una ricetta** da testo, foto, siti, Instagram e TikTok.
- **Aggiornamenti dall'app** quando esce una nuova release.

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
4. Crea la release: `gh release create v1.1.0 release/ChefHub-1.1.0.apk --notes "Novità"`, oppure dal sito di GitHub con tag `v1.1.0` e l'APK allegato.

L'app controlla l'ultima release, scarica l'APK, ne verifica l'impronta SHA-256 e apre l'installazione. Il repository deve essere pubblico, e la chiave di firma sempre la stessa: se si perde, chi ha l'app deve disinstallarla per aggiornare.

## Crediti

Foto da Wikimedia Commons, ridimensionate e ritagliate. Autori e licenze sono in [`src/data/photos.json`](src/data/photos.json) e nell'app, in **Profilo › Crediti e fonti**. Icone [Lucide](https://lucide.dev), carattere Plus Jakarta Sans.

I valori nutrizionali sono indicativi e non sostituiscono il parere di un medico. Controlla sempre le etichette per gli allergeni.
