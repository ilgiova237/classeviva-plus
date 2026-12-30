# ClasseViva+ per Android

Consulta compiti, voti, assenze e comunicazioni dal telefono. ClasseViva+ è un progetto indipendente e non ufficiale per studenti e famiglie. Puoi provare l’interfaccia senza account oppure collegare il registro della scuola.

**[Scarica l’APK firmato · 0.9.75 Beta](https://github.com/ilgiova237/classeviva-plus/releases/download/v0.9.75/ClasseVivaPlus-0.9.75.apk)** · [Tutte le versioni](https://github.com/ilgiova237/classeviva-plus/releases) · [Cronologia](CHANGELOG.md)

| Oggi | Valutazioni | Agenda |
| :---: | :---: | :---: |
| [![Compiti del giorno con spunte](docs/screenshots/0.9.75/today.png)](docs/screenshots/0.9.75/today.png) | [![Valutazioni per materia e periodo](docs/screenshots/0.9.75/grades.png)](docs/screenshots/0.9.75/grades.png) | [![Eventi e compiti lungo la linea del tempo](docs/screenshots/0.9.75/agenda.png)](docs/screenshots/0.9.75/agenda.png) |

*Registro della 0.9.75 in tema scuro, con dati inventati. Seleziona un’immagine per aprire il PNG a 1080 × 2340 pixel, acquisito in Chrome offline.*

[Installazione](#installazione) · [Accesso](#accesso) · [Registro](#registro) · [Privacy](#privacy) · [Problemi frequenti](#problemi-frequenti) · [Sviluppo](#sviluppo)

## Installazione

1. Da un telefono con **Android 8.0 o successivo**, scarica il file `ClasseVivaPlus-0.9.75.apk` dal link qui sopra.
2. Apri il file. Se Android lo richiede, autorizza l’installazione dalla sorgente usata per il download. Puoi revocare il permesso subito dopo.
3. Per aggiornare dalla 0.9.74 scegli **Aggiorna** e lascia installata la versione precedente. Disinstallare l’app cancella i dati locali.

La 0.9.75 usa lo stesso certificato della 0.9.74. Se avevi scelto di mantenere l’accesso, l’aggiornamento conserva la sessione salvata. La scuola o il gestore dell’identità possono comunque richiedere una nuova autenticazione.

<details>
<summary>Identificativo e verifica del download</summary>

- Pacchetto Android `it.classevivaplus.demo`
- Versione `0.9.75` · codice `56`
- SHA-256 dell’APK firmato

```text
3523075ca58eb685bbcb3de3ffca709bace588b5f001fa6d375e4fc4041059da
```

Per verificare il file su Windows, esegui `Get-FileHash .\ClasseVivaPlus-0.9.75.apk` nella cartella del download. Confronta il risultato con il valore qui sopra.

</details>

## Accesso

| Se vuoi… | Scegli nella schermata iniziale |
| --- | --- |
| Leggere il registro dentro ClasseViva+ con SPID o CIE | **SPID o CIE nel registro · Beta** sul profilo principale |
| Usare le credenziali scolastiche o riaprire una sessione salvata | **Dati reali · Apri registro** |
| Restare nell’app ufficiale o nel browser | **Scegli accesso ufficiale**. La sessione esterna rimane separata da ClasseViva+. |
| Esplorare le schermate senza collegarti alla scuola | **Esplora la demo con dati inventati**. La demo parte dal 30 ottobre 2024. |

### Se la scuola permette solo SPID o CIE

1. Scegli **SPID o CIE nel registro · Beta**. Su un dispositivo personale puoi selezionare **Mantieni l’accesso su questo telefono**.
2. Tocca **Continua con SPID o CIE**. Controlla il dominio del gestore prima di autenticarti e segui le indicazioni sullo schermo.
3. Quando torni su `web.spaggiari.eu`, seleziona lo studente e tocca **Apri il mio registro**.

La beta apre le pagine di accesso in una WebView dedicata. Il lettore usa la sessione sul telefono per consultare le sezioni consentite dalla scuola, senza un server intermedio di ClasseViva+ o Skoolio.

**Stato della prova** — Il flusso è stato provato con un gestore simulato. Il passaggio a CieID, i singoli gestori SPID e la lettura con una scuola reale restano da verificare.

## Registro

| Sezione | Cosa puoi fare nella 0.9.75 |
| --- | --- |
| **Oggi** | Cambia giorno, espandi un compito o tocca il titolo di una sezione per isolarla. Toccalo di nuovo per rivedere tutto. |
| **Dashboard** | Usa la matita per scegliere e riordinare i riquadri. La freccia circolare aggiorna il singolo riquadro. |
| **Funzioni** | Apri direttamente Scrutini, consulta Valutazioni e Assenze o cerca in Agenda. In Compiti trovi materia, mese e stato sulla stessa riga. |
| **Extra** | Gestisci i profili, aggiorna il registro e apri Sincronizzazione. |

Nelle pagine interne usa **Indietro** per tornare alla barra principale. La **lente** apre i filtri avanzati. In Agenda puoi cercare anche nel mese precedente e in quello successivo.

In **Account** trovi badge, QR, scuola, assistenza, selezione del profilo e tutti gli allegati disponibili. Bacheca e Materiali mostrano ciascuna i propri allegati. Il limite per file è di 8 MB.

Per giustificare un’assenza, prenotare un colloquio, firmare o pagare, completa l’operazione sul portale della scuola. Le azioni della demo rimangono locali. Il residuo di PagoOnline è una stima calcolata sugli importi disponibili.

### Sincronizzazione e uso offline

Apri **Extra → Sincronizzazione** per controllare quando il telefono ha letto ogni sezione. L’orario indica l’ultima lettura, che può essere successiva alla modifica fatta dalla scuola.

- **Copia offline** — Con l’accesso mantenuto puoi salvare sul dispositivo una copia cifrata dell’ultima lettura. La copia comprende il mese consultato.
- **Controlli in background** — Dopo aver salvato la copia, attiva la sincronizzazione e scegli le categorie di avvisi. Con rete disponibile, Android programma controlli a intervalli di circa 30 minuti e può rinviarli.
- **Lettura interrotta** — Controlla l’avviso e l’orario. La beta può mostrare i dati precedenti dello stesso profilo. Senza copia offline restano in memoria solo durante la sessione. Usa **Riprova** dove disponibile.

## Privacy

Chi può usare il telefono sbloccato può consultare i profili salvati. Da Android 9 puoi configurare due profili con sessioni, copie offline e preferenze separate. Android 8 supporta il profilo principale.

- **Chiudi** lascia disponibile la sessione mantenuta. **Extra → Esci e rimuovi** elimina la sessione e la copia offline del profilo aperto.
- Eliminare la copia offline disattiva anche i controlli in background. I file già esportati restano nella destinazione scelta.
- La fotocamera serve per la scansione dei QR. Le notifiche sono facoltative.

## Problemi frequenti

| Problema | Cosa controllare |
| --- | --- |
| Ho effettuato l’accesso ma vedo solo il sito | Se hai scelto l’accesso ufficiale esterno, torna al selettore e usa **SPID o CIE nel registro · Beta**. |
| Manca una voce | Verifica profilo, mese, filtri e stato della lettura. Controlla sul portale se la sezione è disponibile per il tuo account. |
| Android rifiuta l’aggiornamento | Verifica che il file provenga dalle Releases. Una build di debug può avere una firma diversa. Prima di disinstallare considera la perdita dei dati locali. |

Per [segnalare un problema](https://github.com/ilgiova237/classeviva-plus/issues), indica versione dell’app, versione Android, schermata e passaggi per riprodurlo. Usa dati dimostrativi e oscura nomi, voti, identificativi, QR e notifiche. Non pubblicare credenziali, cookie o codici di accesso.

## Verifiche della 0.9.75

- **Android 14** — [Accesso simulato](https://github.com/ilgiova237/classeviva-plus/actions/runs/52807947848), [scanner e avvisi](https://github.com/ilgiova237/classeviva-plus/actions/runs/52807957663) e [aggiornamento dalla 0.9.74](https://github.com/ilgiova237/classeviva-plus/actions/runs/52808253564) su emulatore con dati simulati.
- **Interfaccia** — [Confronto prima e dopo](docs/confronti/confronto-0.9.75.md) su sette viste in tema scuro a 1080 × 2340 pixel. Il riferimento visivo è una registrazione in tema scuro su Galaxy A55. Restano differenze nelle illustrazioni di Extra e nei comandi aggiuntivi.
- **REA** — L’[inventario della build 7402](docs/rea/inventario-7402.md) e la [checklist](docs/rea/checklist-rea.md) descrivono 268 riferimenti, inclusi componenti condivisi. Il conteggio non misura la somiglianza grafica.

## Sviluppo

| Percorso | Contenuto |
| --- | --- |
| [app/src/main/java](app/src/main/java) | Codice Android, accesso e sincronizzazione |
| [app/src/main/assets](app/src/main/assets) | Pagine HTML e cartelle per script, stili, font, immagini e licenze |
| [app/src/main/res](app/src/main/res) | Risorse native Android |
| [docs](docs) | [Confronti](docs/confronti), [analisi REA](docs/rea) e [schermate](docs/screenshots) |
| [tests](tests) | Prove [Android](tests/android), [web](tests/web) e [REA](tests/rea) |
| [.github/workflows](.github/workflows) | Compilazione e prove su emulatore |

Il progetto usa Java e WebView con HTML, CSS e JavaScript locali. Per compilare servono JDK 17, Android SDK 35 e Gradle 8.9. Dalla radice del repository esegui

```sh
gradle :app:assembleDebug
```

L’APK di sviluppo si trova in `app/build/outputs/apk/debug/app-debug.apk`. Per generare un APK release senza firma usa `gradle :app:assembleRelease`. Le beta firmate si trovano nelle [Releases](https://github.com/ilgiova237/classeviva-plus/releases).

Per esplorare la demo da PC apri [index.html](app/src/main/assets/index.html) dalla copia locale del progetto. Per eseguire i controlli principali con Node.js e Chrome installati usa

```sh
npm install --no-save --package-lock=false playwright-core
node tests/web/ui.cjs
node tests/web/live.cjs
node tests/web/registro.cjs
node tests/web/graphics971.cjs
node tests/web/services971.cjs
node tests/rea/checklist.cjs
```

Per rigenerare le tre immagini del README usa `node tests/web/screenshots.cjs`. Per le immagini della demo imposta la variabile di ambiente `SCREENSHOTS=1` ed esegui `node tests/web/ui.cjs` e `node tests/web/services.cjs`. Le acquisizioni usano densità 3×.

Le prove Android con portale simulato sono definite nel [workflow dell’emulatore](.github/workflows/emulator.yml).

## Licenza e crediti

Il codice originale di ClasseViva+ è distribuito con [licenza MIT](LICENSE). Marchi, loghi, font, icone, illustrazioni, schermate, dipendenze e altre risorse di terzi restano soggetti ai rispettivi diritti. La licenza non concede accesso ai servizi Spaggiari.

Grazie a **Federico Scutariu**, autore di [Skoolio](https://github.com/scootymadethis/media-voti), per il permesso di adattare il passaggio a CieID e il rientro nell’app. Dettagli nei [crediti](THIRD_PARTY.md).

Licenze incluse per [Poppins](app/src/main/assets/licenses/Poppins-LICENSE.txt), [Lucide](app/src/main/assets/licenses/Lucide-LICENSE.txt) e [ZXing](app/src/main/assets/licenses/ZXing-LICENSE.txt).
