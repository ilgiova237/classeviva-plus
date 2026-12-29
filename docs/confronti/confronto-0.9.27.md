# ClasseViva+ 0.9.27 e ClasseViva Android 5.13.2

**Le due app sono ancora distinguibili.** Il cambiamento più visibile è in Extra, dove l’originale presenta ClasseViva Extra e la beta mostra account e strumenti. La differenza più importante per una famiglia che usa solo SPID/CIE è che il registro interno non riceve i dati della sessione esterna.

La 0.9.27 aggiunge il riepilogo offline in **Demo → Profilo → Impostazioni → Versione applicazione → Confronto con l’originale** e corregge il vecchio numero 0.9.7. Le differenze elencate qui restano aperte. Non sono stati aggiunti permessi o servizi.

## Riscontri visivi

Il video di riferimento dura 3 minuti e 40 secondi, misura 1080 × 2340 e mostra il tema scuro. I tempi indicano campioni ogni cinque secondi, arrotondati. La versione 7402 è quella del pacchetto analizzato. Non è stato possibile dimostrare che la registrazione sia della stessa build. Le anteprime della beta contengono dati simulati. Il video, i fotogrammi e i dati personali restano fuori dalla repository.

| Tempo | Schermata originale | Differenze e riscontri nella beta |
|---|---|---|
| 00:08–00:28 | Oggi | Entrambe hanno la settimana in alto. Nell’originale i compiti si espandono e hanno una spunta a destra. Nel registro interno le righe aprono il dettaglio. Le azioni della testata differiscono. |
| 00:33–00:43 | Giorni e selettore data | L’originale mostra un calendario sopra la giornata. Il calendario del registro interno è dentro Agenda. |
| 00:48–01:03 | Valutazioni | Stessa struttura con schede e voto a sinistra. La beta aggiunge Statistiche e pulsanti di sincronizzazione. La densità delle righe è diversa. |
| 01:08 | Materie | Griglia a due colonne e medie circolari in entrambe. Il registro interno ha anche una barra per la media generale. La ripresa è già scorsa, quindi la parte alta non è confrontabile. |
| 01:13 | Dashboard | L’originale mostra riepiloghi e personalizzazione con matita. La demo ha la matita, il registro interno ha scorciatoie fisse. |
| 01:18–01:23 | Assenze | L’originale distingue eventi per stato e mostra punti mensili nelle statistiche. La demo usa un calendario e il registro interno conteggi per mese. |
| 01:28–01:43 | Funzioni | Originale con 13 riquadri su tre colonne. Beta con 12. Compiti e Materiali sono separati, mancano i collegamenti diretti a Bacheca Ministeriale e anno precedente. Nella demo c’è Shop al posto di ClasseViva Web. |
| 01:53 | Bacheca | Interruttore per le comunicazioni non attive presente nel registro interno. La demo espone tre schede. Icone, spaziatura e ricerca differiscono. |
| 01:58 | Scrutini | Nel video c’è uno stato vuoto illustrato. La demo ha un esempio di scrutinio. Il registro collega Pagelle e documenti. Un esempio con esito pubblicato manca. |
| 02:08 | Note | L’originale separa annotazioni e note disciplinari. La demo ha due schede, il registro ha una lista. |
| 02:13–02:18 | Agenda | Nell’originale la linea del tempo e i filtri sono subito visibili. Il registro aggiunge un calendario e dispone i filtri diversamente. |
| 02:28–02:33 | Lezioni | Nell’originale si vedono elenchi compatti. Nella beta il riepilogo della materia è in un pannello. Servono gli stessi dati per confrontare l’ordine. |
| 02:38–02:43 | Compiti e selezione mese | Il registro ha le due schede Compiti e Materiali. L’originale mostra anche il filtro Da fare e i mesi scolastici. Il selettore della beta dipende dai dati letti. |
| 02:48–02:53 | Materiali | Cartelle espandibili in entrambe. Il registro permette il raggruppamento per docente, ma il pulsante del portale cambia la composizione. |
| 02:58 | Bacheca Ministeriale | Nel video è visibile un errore, quindi non si può dedurre l’aspetto dell’elenco caricato. Nella demo è una scheda, nel registro non è stata trovata una vista separata. |
| 03:03 | Colloqui | Stato vuoto con illustrazione. Nel video compare un avviso di rete. Il registro aggiunge collegamenti ai docenti e al portale. Non è stata verificata la prenotazione. |
| 03:08 | PagoOnline | L’originale mostra tre schede. La demo ne mostra due, il registro offre una lista e un dettaglio. |
| 03:18 | Extra | Presentazione del servizio nell’originale, menu di strumenti e profili nella beta. |
| 03:33 | Account | Nell’originale ci sono Badge, scansione QR e assistenza. Nel registro interno ci sono profili, aspetto, servizi e sincronizzazione. La demo non prova una scansione reale. |

### Colori e risorse

Campione Funzioni a 92,5 secondi, confrontato con le schermate scure della demo e del registro interno. I valori sono i colori piatti dominanti dei fotogrammi decodificati, non una lettura dei valori di progetto.

| Area | Video | Beta |
|---|---|---|
| Testata | `#AF0000` | `#AD0000` |
| Sfondo | `#111111` | `#101010` |
| Riquadri | `#1F1F1F` | `#1E1E1E` |

La compressione e la conversione colore possono spiegare scarti di uno o due livelli. Conviene verificare prima con immagini PNG dello stesso dispositivo. Non abbiamo modificato i colori in base a questa sola misura.

Confronto SHA-256 per nome di file tra gli asset dei pacchetti. Coincidono 25 file di caratteri e icone, 3 anteprime dei temi e 2 illustrazioni di stato. Ciò non garantisce uso degli stessi glifi, pesi, margini o dimensioni. La licenza MIT del codice non copre automaticamente questi file.

## Verifiche REA e limiti

| Dato del manifest | Originale | ClasseViva+ |
|---|---|---|
| Pacchetto | eu.spaggiari.classevivafamiglia | it.classevivaplus.demo |
| Versione e codice | 5.13.2 (7402) | 0.9.27 (45) |
| SDK minimo / destinazione | 21 / 36 | 26 / 35 |
| Permessi dichiarati | 26 | 4 |
| Activity / servizi / receiver / provider | 13 / 14 / 7 / 7 | 3 / 2 / 0 / 0 |
| Interfaccia | Flutter, codice Dart compilato | WebView con HTML, CSS e JavaScript locali |

REA ha letto i manifest con JADX. Il certificato v2 coincide tra la base originale e gli split ARM64, italiano, inglese e xxhdpi. La beta ha la propria firma. Le differenze nei componenti Android non misurano il numero di funzioni. I quattro permessi della beta riguardano rete, stato della connessione, notifiche e riavvio.

Il rapporto REA `inspect_dart_aot` è riferito allo stesso SHA-256 dello split ARM64 locale. I 257 percorsi storici sono tutti presenti in libapp.so. Tra questi ci sono 185 riferimenti UI, 60 di dominio, 11 di libreria grafica e uno di navigazione. Estendendo la ricerca ai percorsi UI, componenti, temi e spaggiari_ui si trovano altri 77 percorsi, fra cui selettore di data, barra di navigazione, pannelli, schede dei compiti e badge dei voti. Non sono 77 nuove schermate.

Dei 73 nomi con suffisso page o screen, 72 compaiono anche nell’elenco URI di REA. Il riferimento a grading_meetings_page è stato verificato nei byte dello split. Uno dei 73, splash_screen, è sotto models ed è distinto da dynamic_splash_screen. La lista è un inventario di nomi recuperati, non il grafo completo delle schermate raggiungibili.

**Prove ripetibili.** Dalla radice del progetto con Chrome e playwright-core disponibili, eseguire `node tests/web/parity.cjs` e `node tests/web/live.cjs`. Il primo usa la [mappa storica](../rea/copertura.md) per controllare 61 destinazioni distinte a 320, 390 e 430 pixel CSS, contenuto, tema, larghezza e apertura del confronto. Il secondo naviga nel registro con dati fittizi. Sono prove della beta, non test eseguiti dentro l’originale.

**Ancora da verificare.** Il video non documenta il tema chiaro originale, la prima autenticazione, il rinnovo della sessione, ogni stato vuoto o di errore, tutte le operazioni scolastiche e la temporizzazione delle animazioni. Per confronti geometrici e temporali servono lo stesso schermo, la stessa scala, dati equivalenti e azioni sincronizzate. Non viene attribuita una percentuale di somiglianza.

## Mappa dei 73 riferimenti

Le associazioni sono interpretazioni di nomi e contenuti. La prima destinazione riguarda la demo, la seconda il registro interno. Il trattino indica che non è stata identificata una vista dedicata. Rispetto alla mappa storica, Funzioni, Extra e Compiti/Materiali sono riclassificati in base al contenuto. Gli indirizzi condivisi non rappresentano più schermate indipendenti.

| Riferimento | Demo | Registro interno | Limite o modalità |
|---|---|---|---|
| `absence_justify_page` | `#assenze/libretto` | Servizi → portale | Giustificazione esterna |
| `absence_justify_tab_page` | `#assenze/libretto` | Servizi → portale | Giustificazione esterna |
| `absences_page` | `#assenze` | absences | Eventi in lettura |
| `absences_tab_page` | `#assenze` | absences | Eventi in lettura |
| `account_page` | `#profilo` | account | Gestione locale dei profili |
| `agenda_page` | `#agenda` | agenda | Calendario e filtri integrati |
| `agenda_search_page` | `#agenda` | agenda | Calendario e filtri integrati |
| `annotations_page` | `#note` | notes | Elenco unico |
| `associate_email_page` | `#accesso/associa` | — | Nessuna vista dedicata individuata |
| `authenticated_wrapper_page` | `#oggi` | today | Destinazione iniziale condivisa |
| `average_tab_page` | `#voti/materie` | subjects | Medie per materia |
| `badge_page` | `#badge` | — | Nessuna vista dedicata individuata |
| `barcode_fullscreen_page` | `#codice` | — | Nessuna vista dedicata individuata |
| `camera_page` | `#scanner` | — | Nessuna vista dedicata individuata |
| `canteen_page` | `#mensa` | Servizi → portale | Mensa esterna |
| `canteen_service_tab_page` | `#mensa/35` | Servizi → portale | Mensa esterna |
| `check_password_page` | `#accesso/controllo` | — | Nessuna vista dedicata individuata |
| `communication_details_page` | `#avviso/42` | board | Dettaglio in finestra |
| `dashboard_page` | `#oggi` | today | Destinazione iniziale condivisa |
| `data_space_page` | `#spazio` | — | Nessuna vista dedicata individuata |
| `didactic_tab_page` | `#materiali` | materials | Cartelle e allegati |
| `disciplinary_page` | `#note/disciplinari` | notes | Elenco unico |
| `dismissal_faq_page` | `#migrazione/faq` | — | Nessuna vista dedicata individuata |
| `dismissal_page` | `#migrazione` | — | Nessuna vista dedicata individuata |
| `dynamic_splash_screen` | `#oggi` | Avvio demo | Animazione da verificare |
| `extra_page` | `#menu` | menu | Contenuti differenti |
| `forgot_password_page` | `#accesso/recupero` | — | Nessuna vista dedicata individuata |
| `forgot_password_web_page` | `#accesso/web` | — | Nessuna vista dedicata individuata |
| `government_communication_details_page` | `#circolare/0` | — | Nessuna vista dedicata individuata |
| `grades_tab_page` | `#voti` | grades | Filtri e periodi |
| `grading_meetings_page` | `#scrutini` | reports | Documenti, equivalenza non provata |
| `home_page` | `#oggi` | today | Destinazione iniziale condivisa |
| `homework_detail_page` | `#consegna/30` | homework | Elenco e dettaglio |
| `homework_tab_page` | `#compiti` | homework | Elenco e dettaglio |
| `hub_page` | `#didattica` | didactics | Griglia Funzioni |
| `individual_talks_page` | `#colloqui` | talks | Elenco, prenotazione sul portale |
| `lesson_page` | `#lezioni` | lessons | Elenco e riepilogo |
| `login_page` | `#accesso` | Accesso separato | SPID/CIE esterno |
| `mail_sent_check_password_page` | `#accesso/inviata` | — | Nessuna vista dedicata individuata |
| `main_notes_page` | `#note` | notes | Elenco unico |
| `materials_homework_page` | `#compiti / #materiali` | homework / materials | Due schede |
| `meetings_page` | `#colloqui` | talks | Elenco, prenotazione sul portale |
| `no_mail_check_password_page` | `#accesso/noemail` | — | Nessuna vista dedicata individuata |
| `no_phone_check_password_page` | `#accesso/notelefono` | — | Nessuna vista dedicata individuata |
| `noticeboard_advanced_page` | `#bacheca/evoluta` | — | Nessuna vista dedicata individuata |
| `noticeboard_details_page` | `#avviso/42` | board | Dettaglio in finestra |
| `noticeboard_ministerial_page` | `#bacheca/ministero` | — | Nessuna vista dedicata individuata |
| `noticeboard_page` | `#bacheca` | board | Bacheca della scuola |
| `notification_settings_page` | `#notifiche` | sync | Controlli e impostazioni native |
| `onboarding_check_password_page` | `#accesso/guida` | — | Nessuna vista dedicata individuata |
| `overall_talks_page` | `#colloqui/generali` | talks | Elenco, prenotazione sul portale |
| `overview_grades_page` | `#medie` | stats | Riepilogo dei voti |
| `pagonline_page` | `#pagonline/0` | payments | Consultazione, pagamento esterno |
| `payment_detail_page` | `#pagamento/0` | payments | Consultazione, pagamento esterno |
| `payments_section_page` | `#pagamenti` | payments | Consultazione, pagamento esterno |
| `pls_documents_page` | `#documenti` | — | Nessuna vista dedicata individuata |
| `pls_page` | `#pls` | — | Nessuna vista dedicata individuata |
| `plus_content_page` | `#lettura/0` | — | Nessuna vista dedicata individuata |
| `privacy_page` | `#privacy` | — | Nessuna vista dedicata individuata |
| `registry_page` | `#registro` | register | Dashboard |
| `select_mail_check_password_page` | `#accesso/email` | — | Nessuna vista dedicata individuata |
| `select_phone_check_password_page` | `#accesso/telefono` | — | Nessuna vista dedicata individuata |
| `settings_page` | `#impostazioni` | preferences | Solo aspetto del registro |
| `splash_screen` | `#oggi` | — | Modello dati, escluso dalle viste |
| `statistics_tab_page` | `#assenze/stat` | attendance | Conteggi per mese |
| `subject_grades_page` | `#materia/0` | subject | Dettaglio per materia |
| `subject_grades_tab_page` | `#materia/0` | subject | Dettaglio per materia |
| `term_page` | `#termine` | — | Nessuna vista dedicata individuata |
| `terms_manager_page` | `#termini` | — | Nessuna vista dedicata individuata |
| `theme_settings_page` | `#impostazioni` | preferences | Solo aspetto del registro |
| `update_password_check_password_page` | `#accesso/aggiorna` | — | Nessuna vista dedicata individuata |
| `updater_page` | `#versione` | — | Nessuna vista dedicata individuata |
| `webview_page` | `#web` | Servizi → portale | Apertura del portale |
