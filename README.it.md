# Planet Clock Card

[![HACS Custom](https://img.shields.io/badge/HACS-Custom-41BDF5.svg)](https://hacs.xyz)
[![GitHub release](https://img.shields.io/github/v/release/artech-lab/planet-clock-card)](https://github.com/artech-lab/planet-clock-card/releases)
[![Validate](https://github.com/artech-lab/planet-clock-card/actions/workflows/validate.yml/badge.svg)](https://github.com/artech-lab/planet-clock-card/actions/workflows/validate.yml)
[![Licenza: GPL-3.0](https://img.shields.io/badge/license-GPL--3.0-blue.svg)](LICENSE)

[English](README.md) | **Italiano**

Una card per le plance di Home Assistant che mostra a colpo d'occhio giorno, notte e luna. La Terra, vista da
sopra il polo, è il quadrante di un orologio di 24 ore: gli esagoni si rimpiccioliscono dove è notte, l'anello
ha i colori del cielo di casa tua e la luna percorre le ore in cui è sopra l'orizzonte. Trascina per vedere
qualsiasi altro momento. Niente da configurare, niente da scaricare, nessun cloud.

<img src="https://raw.githubusercontent.com/artech-lab/planet-clock-card/main/images/preview.png" alt="La card di pomeriggio con tema scuro, in italiano con tema chiaro e in una notte di luna piena" width="820">

<sub>Schermate realizzate con dati dimostrativi (Londra).</sub>

## Funzionalità

- **Nessuna configurazione**: posizione, fuso orario, lingua e colori arrivano da Home Assistant.
- **Una Terra viva**: coste e laghi reali su un mosaico di circa 3.600 esagoni, grandi alla luce e piccoli di
  notte, con i **colori primario e d'accento del tuo tema** (o due colori scelti da te).
- **Il cielo della tua giornata**: un anello di 24 ore sfumato con la luce di casa tua, ora per ora.
- **La luna com'è davvero**: fase e illuminazione reali, e un arco esterno sulle ore in cui è sopra
  l'orizzonte.
- **Da esplorare**: trascina l'anello su un'ora, o gira il globo per muoverti tra i giorni. La card torna al
  presente dopo un minuto, o con un tocco.
- **Quello che conta, a parole**: quanto manca alla prossima alba o al prossimo tramonto, e due riquadri per
  sole e luna.
- **La luce di oggi**, una sezione da aprire: prima e ultima luce, alba, mezzogiorno solare, tramonto, ora
  d'oro, durata del giorno e quanto è cambiata dal giorno prima, prossima luna piena e prossima luna nuova.
- **Ovunque sulla Terra**: l'emisfero sud è visto da sopra il Polo Sud; sole di mezzanotte e notte polare sono
  gestiti.
- **Italiano, inglese e tedesco**, con il formato dell'ora del tuo profilo.
- **Aspetto nativo**: colori del tema, modalità chiara e scura, layout a sezioni, uso da tastiera, editor
  visuale per ogni opzione.

<img src="https://raw.githubusercontent.com/artech-lab/planet-clock-card/main/images/details.png" alt="La sezione La luce di oggi aperta, tema scuro" width="380"> <img src="https://raw.githubusercontent.com/artech-lab/planet-clock-card/main/images/south-light.png" alt="Sydney vista da sopra il Polo Sud, tema chiaro" width="380">

## Requisiti

Home Assistant 2024.8 o successivo, con la posizione di casa impostata. Non serve nessuna integrazione;
l'integrazione **Luna** è facoltativa e aggiunge solo un'entità da aprire con un tocco.

## Installazione

### HACS (consigliata)

[![Apri la tua istanza di Home Assistant e apri questa repository in HACS.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=artech-lab&repository=planet-clock-card&category=plugin)

1. Premi il pulsante qui sopra, oppure in HACS apri ⋮ > **Repository personalizzati** e aggiungi
   `https://github.com/artech-lab/planet-clock-card` con tipo **Dashboard**.
2. Scarica **Planet Clock Card**.
3. Ricarica il browser (o riavvia l'app).

Da Home Assistant 2026.11 HACS è integrato come **Marketplace**: i passaggi sono gli stessi.
HACS registra da solo la risorsa della plancia. Se le tue plance sono in modalità YAML, aggiungi
`/local/community/planet-clock-card/planet-clock-card.js` come risorsa di tipo `module`.

### Manuale

1. Scarica `planet-clock-card.js` dall'[ultima release](https://github.com/artech-lab/planet-clock-card/releases/latest).
2. Copialo in `/config/www/planet-clock-card.js`.
3. Impostazioni > Plance > ⋮ > **Risorse** > Aggiungi risorsa: URL `/local/planet-clock-card.js`, tipo **Modulo JavaScript**.
4. Ricarica il browser.

## Uso

Modifica una plancia, aggiungi una card e scegli **Planet Clock Card**, oppure incolla:

```yaml
type: custom:planet-clock-card
```

Come si legge:

- La **lancetta** indica il presente sull'anello; la sua estremità interna è casa tua sul globo. In alto c'è il
  mezzogiorno solare, quindi le ore attorno all'anello si spostano un po' durante l'anno e con l'ora legale.
- **Esagoni**: grandi dove è giorno, piccoli dove è notte.
- **Arco esterno**: le ore della giornata in cui la luna è sopra il tuo orizzonte; la luna sta nella sua
  posizione attuale, con la sua fase attuale.
- **Trascina l'anello** per saltare a un'ora della giornata. **Gira il globo** per andare avanti o indietro: un
  giro completo è un giorno. Da tastiera: frecce ±10 minuti, Pag su / Pag giù ±1 ora, Home per tornare.
- Tocca un riquadro per aprire i dettagli del sole o della luna.

<img src="https://raw.githubusercontent.com/artech-lab/planet-clock-card/main/images/themes.png" alt="La card con un tema verde acqua e ambra e con un tema viola e rosa" width="700">

## Configurazione

Ogni opzione è disponibile nell'editor visuale. Sono tutte facoltative.

| Opzione | Predefinito | Descrizione |
| --- | --- | --- |
| `name` | "Terra e luna" | Titolo della card |
| `sea_color` | `primary` | Colore del mare: un nome di colore di Home Assistant o un colore CSS |
| `land_color` | `accent` | Colore delle terre |
| `show_moon` | `true` | Mostra la luna, il suo arco e il suo riquadro |
| `show_hours` | `true` | Mostra le ore attorno all'anello |
| `show_tiles` | `true` | Mostra i due riquadri di sole e luna |
| `show_details` | `true` | Mostra la sezione "La luce di oggi" |
| `details_open` | `false` | Sezione aperta quando si apre la card |
| `show_hint` | `true` | Mostra il suggerimento in basso |
| `auto_return` | `60` | Secondi prima di tornare al presente dopo aver spostato l'ora; `0` mai |
| `latitude`, `longitude` | casa | Mostra un altro luogo; l'orologio resta quello di Home Assistant |
| `entity` | `sun.sun` | Entità aperta dal riquadro del sole |
| `moon_entity` | integrazione Luna | Entità aperta dal riquadro della luna |

Un esempio completo è in [`examples/full.yaml`](examples/full.yaml).

## Precisione

Tutti i valori sono calcolati nel browser dalla posizione e dall'ora.

- Alba e tramonto usano la stessa definizione di Home Assistant, compresa l'altitudine di casa: nei test
  coincidono con i valori di riferimento entro un minuto. Prima e ultima luce sono il crepuscolo civile (sole
  6° sotto l'orizzonte). L'ora d'oro è quella serale, con il sole tra 6° sopra e 4° sotto.
- Le fasi lunari coincidono con le effemeridi astronomiche entro un'ora, il sorgere e il tramontare della luna
  entro cinque minuti.
- Montagne, edifici e meteo non sono considerati. Non usare la card per la navigazione o la sicurezza.

## Privacy

La card non fa nessuna richiesta di rete e non salva nulla. La tua posizione non esce mai dal browser.

## Lingue

La card segue la lingua del tuo profilo di Home Assistant: inglese, italiano e tedesco sono inclusi, ogni altra
lingua usa l'inglese. Per aggiungerne una, copia il blocco `en` di `PCC_I18N` in
[`dist/planet-clock-card.js`](dist/planet-clock-card.js), traduci i testi e apri una pull request: i test unitari
controllano che ci siano tutte le chiavi e i segnaposto.

## Risoluzione dei problemi

- **"Custom element doesn't exist: planet-clock-card"**: la risorsa manca o è in cache. Controlla Impostazioni >
  Plance > Risorse, poi ricarica la pagina svuotando la cache.
- **"Posizione di casa non disponibile"**: impostala in Impostazioni > Sistema > Generale, oppure scegli
  latitudine e longitudine nella card.
- **Le ore non sono simmetriche rispetto all'alto**: in alto c'è il mezzogiorno solare, non le 12:00. La
  differenza arriva a un paio d'ore, secondo la posizione nel fuso orario e l'ora legale.
- **Compare ancora la card vecchia**: se ne avevi installato una copia a mano, eliminala da Impostazioni >
  Plance > Risorse in modo che resti solo la risorsa di HACS. Con due copie la console del browser mostra un
  avviso che inizia con `PLANET-CLOCK-CARD`.

## Assistenza

Apri una [issue](https://github.com/artech-lab/planet-clock-card/issues) in questa repository.

## Sviluppo

La card è un unico file senza dipendenze, [`dist/planet-clock-card.js`](dist/planet-clock-card.js), senza passaggi di
build.

```bash
npm test             # test unitari: astronomia, mappa, traduzioni, editor, controllo dei dati personali (Node 20+)
npm install && npx playwright install chromium   # una volta, per i comandi seguenti
npm run test:e2e     # test nel browser con un Home Assistant simulato
npm run screenshots  # rigenera le immagini di questa pagina
```

`scripts/make-earth.cjs` ricostruisce la mappa dai dati di Natural Earth.

## Crediti

Coste e laghi: [Natural Earth](https://www.naturalearthdata.com), pubblico dominio.

## Licenza

Copyright © 2026 The planet-clock-card contributors. Rilasciata sotto la
[GNU General Public License v3.0 o successiva](LICENSE).
