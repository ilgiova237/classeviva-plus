# Inventario statico di ClasseViva Android 5.13.2 (7402)

## Riesame della sincronizzazione · 0.9.73

Nel catalogo locale REA, la ricerca di `last_fetch` e `LastFetch` in `dart.normalized` individua il percorso `domains/shared_preferences/repositories/last_fetch_time_repository.dart`, il blocco `LastFetchBloc` e gli stati `PerformingLastFetchState`, `PerformedLastFetchState` ed `ErrorLastFetchState`. Sono presenti anche `RegistryRefreshableTileState` e la libreria `connectivity_plus`.

Questi riferimenti indicano che l’app distingue lo stato dell’aggiornamento e conserva un orario. Non provano la granularità, una durata della cache, un intervallo di sincronizzazione o una strategia di ritentativo. Gli orari per sezione e le regole di recupero della beta sono scelte del progetto. Nessuna nuova schermata è stata dedotta da questi nomi.

La beta 0.9.30 raccoglie in un unico indice i cinque pacchetti disponibili. Per la prossima modifica si può cercare direttamente nell’indice del PC. Nella demo, Profilo → Impostazioni → Versione applicazione → Inventario REA mostra la sintesi offline. Il [confronto visivo della 0.9.27](../confronti/confronto-0.9.27.md) resta separato.

## Perimetro verificato

| Parte | Voci ZIP | Byte decompressi | SHA-256 del pacchetto |
|---|---:|---:|---|
| arm64_v8a | 12 | 37194830 | `9f078f7f3ca034af7cd7a01cd33fdb0bb88ad58283f3cc22fd9e65c5855e44e3` |
| base | 437 | 27705261 | `2de2ccf168e994f30960a8a512b78700866032fc2b373c8201bc5b6193f1ddd5` |
| en | 6 | 33254 | `c8c15d3fcdd06706f2079579050fdeba20fb3c10f8a155a86e2b82a9e57af26b` |
| it | 6 | 10642 | `ab0b32efb743759db37bfd0f7c0b7b901047cc40a30e5cd24aace7afd457b457` |
| xxhdpi | 56 | 76227 | `c0033433ab6a05695e4a1f2e8a1976153abad1d793e4bc7e8aded7f29c4abe37` |

La lettura integrale ha verificato il CRC e calcolato SHA-256 per ciascuna delle 517 voci, per 65.020.214 byte decompressi. I cinque manifest identificano la stessa versione e REA riporta lo stesso certificato v2. La verifica riguarda questi file precisi. Non comprende altre architetture, lingue o densità.

## Che cosa contiene l’indice

| Ambito | Risultato |
|---|---|
| Android | 5 manifest. Nella base ci sono 41 componenti e 26 permessi dichiarati. |
| XML | 237 documenti decodificati, di cui 232 binari letti da AAPT2 e 5 testuali letti con un parser XML. |
| Risorse | 4 tabelle ARSC, 1.600 righe aggregate per pacchetto, 1.440 ID distinti. Le varianti restano associate alla riga. |
| DEX | 8.709 definizioni di classe nei due file, 44.553 metodi definiti e 35.737 campi definiti. I riferimenti esterni sono distinguibili dalle definizioni. |
| Librerie ARM64 | 7 ELF con 166 sezioni e 1.178 simboli con nome. REA ha esaminato dipendenze, note ed esportazioni di ciascuna. |
| Grafica | 25 font, 52 PNG, 11 WebP e 10 SVG. Tre composizioni di avvio da 1080 × 1920, 30 fps e 81 fotogrammi di progetto. |
| Dart AOT | REA segnala copertura completa per la raccolta delle stringhe con i limiti aumentati. 58.147 sequenze stampabili, 4.039 URI di pacchetto, 216 URI Dart e 18.981 candidati a nomi di classe. I candidati non sono classi confermate. |

**Due conteggi richiedono attenzione.** JADX riporta 7.597 classi nella sua vista del pacchetto. Il conteggio diretto delle definizioni nei DEX è 8.143 + 566, con nomi distinti. L’indice conserva entrambi i risultati. Per i percorsi Dart, 96 URI avevano caratteri in coda dopo l’estensione. L’indice conserva gli originali e la forma normalizzata. Una voce è un nome di pacchetto senza percorso. I restanti 4.038 percorsi coincidono come insieme con una seconda estrazione diretta da libapp.so.

## Distribuzione dei riferimenti

Tutti i 257 riferimenti della prima analisi sono presenti. Il pacchetto classeviva ha 1.844 percorsi, di cui 1.500 in domains, 208 in ui, 132 in core e 4 alla radice. I percorsi di altri pacchetti restano consultabili separatamente. La tabella suddivide i 208 riferimenti UI per cartella. I conteggi includono componenti, modelli di presentazione e altri file di supporto.

| Area UI | Riferimenti |
|---|---:|
| `pages/ (radice)` | 7 |
| `pages/absence` | 12 |
| `pages/account_pages` | 10 |
| `pages/agenda` | 4 |
| `pages/camera` | 2 |
| `pages/canteen` | 14 |
| `pages/check_password` | 8 |
| `pages/data_space` | 5 |
| `pages/dismissal` | 2 |
| `pages/grades` | 10 |
| `pages/home` | 43 |
| `pages/lessons` | 2 |
| `pages/materials_homework` | 12 |
| `pages/meetings` | 11 |
| `pages/notes` | 5 |
| `pages/noticeboard` | 4 |
| `pages/noticeboard_advanced` | 7 |
| `pages/noticeboard_ministerial` | 3 |
| `pages/pagonline` | 5 |
| `pages/pls` | 3 |
| `pages/plus_content` | 3 |
| `pages/settings` | 9 |
| `pages/terms_onboarding` | 3 |
| `widgets/ (radice)` | 2 |
| `widgets/chat_widget` | 2 |
| `widgets/items` | 4 |
| `widgets/modals` | 3 |
| `widgets/system_widget` | 10 |
| `widgets/timeline` | 3 |

## Riuso e limiti

Il catalogo SQLite e il lettore HTML rimangono in locale, fuori dal repository. Il [riepilogo JSON](inventario-7402.json) conserva le impronte e i conteggi pubblicabili. Per individuare una voce già analizzata basta interrogare il catalogo. Con una nuova build o un file diverso, verificare quali impronte cambiano prima di aggiornare le sole parti interessate.

L’inventario non ricostruisce il sorgente Dart, il significato di ogni istruzione, i contenuti restituiti dal server, una sessione scolastica o le transizioni osservabili solo in esecuzione. Non certifica la parità grafica o funzionale. In questa versione l’accesso SPID/CIE resta sul portale esterno.
