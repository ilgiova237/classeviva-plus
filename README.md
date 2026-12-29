# ClasseViva+ per Android

Prototipo indipendente e non ufficiale dell’area studenti, con codice proprio e un adattamento da Skoolio. La demo offline si apre sul 30 ottobre 2024. Persone e dati della demo sono inventati. La sezione online è separata.

<img src="docs/oggi.png" width="30%" alt="Oggi"> <img src="docs/registro.png" width="30%" alt="Registro"> <img src="docs/materie.png" width="30%" alt="Materie">

## Licenza

Il codice sorgente originale di ClasseViva+ è distribuito con [licenza MIT](LICENSE). Sono esclusi marchi, loghi, font, icone, illustrazioni, schermate, dipendenze e altre risorse di terzi, che restano soggetti ai rispettivi diritti. La licenza non concede accesso ai servizi Spaggiari. Grazie a Federico Scutariu per il permesso di adattare il passaggio a CieID di [Skoolio](https://github.com/scootymadethis/media-voti). Vedi i [crediti](THIRD_PARTY.md).

## 0.9.74 Beta · Schermate del registro

- La barra in basso resta nelle quattro sezioni principali. Nelle pagine interne usa la freccia Indietro.
- In Oggi trovi Assistenza e puoi toccare il titolo di una sezione per isolarla. I controlli di aggiornamento e chiusura sono in Extra e Sincronizzazione.
- In Agenda trovi subito materia e mese. La lente apre i filtri avanzati e la ricerca su tre mesi. In Compiti le schede sono raggruppate per data con la spunta a destra.
- In Account trovi subito i comandi e una sola riga per il profilo. Scrutini si apre direttamente da Funzioni. Libretto Web è sotto l’elenco delle assenze.
- Righe più compatte in Valutazioni e Lezioni. Bacheca e Materiali mostrano solo i propri allegati. In Account trovi l’elenco completo.

[Scarica la beta](https://github.com/ilgiova237/classeviva-plus/releases/tag/v0.9.74) · [Confronto con la 0.9.73](docs/confronto-974.md)

## 0.9.73 Beta · Aggiornamento del registro

- In Sincronizzazione trovi l’ora di lettura per sezione. I riquadri mostrano l’ora dei propri dati. L’orario è quello del telefono, non l’ultima modifica della scuola.
- Se si interrompe una lettura, i dati precedenti dello stesso profilo possono restare visibili con un avviso anche senza copia offline. In questo caso rimangono in memoria solo durante la sessione. Per le sezioni supportate puoi riprovare singolarmente.
- Le richieste GET delle sezioni possono essere ripetute una volta in caso di errore di trasporto, entro tre tentativi extra complessivi. Una risposta 429 ferma i nuovi tentativi automatici del ciclo. Una sessione scaduta annulla le richieste in corso.

[Analisi statica REA](docs/inventario-7402.md) · [Test del lettore](tests/registro.cjs)

## 0.9.72 Beta

- Il pulsante di rientro rimane disattivato sulla pagina di login e in caso di errore HTTP. SPID e CieID reali restano da provare.
- Dopo un aggiornamento il registro segnala cambi di stato di giustificazioni e colloqui riconosciuti. Puoi filtrare i colloqui per tipo e stato.
- Mensa e progettazione didattica separano allegati e servizio. PagoOnline stima il residuo delle rate con dati disponibili.
- Il lettore prova anche i QR a colori invertiti nelle immagini. Migliorati i comandi in inglese.

Le operazioni di conferma si completano sul portale della scuola. [Checklist REA](docs/checklist-rea.md)

## 0.9.71 Beta · Agenda e servizi

- In Agenda cerca nel mese scelto, nel precedente e nel successivo. Sulla Dashboard aggiorna un riquadro alla volta.
- In Servizi trovi i riferimenti a mensa e progettazione didattica nei documenti caricati. Scrutini e colloqui mostrano i campi disponibili. Le azioni della scuola richiedono il portale.
- In Account controlla la privacy e le versioni pubblicate su GitHub. Gli allegati hanno un limite di 8 MB.
- In Aspetto puoi passare all’inglese per i comandi principali. Alcuni testi restano in italiano.

[Checklist REA aggiornata](docs/checklist-rea.md)

## 0.9.70 Beta · SPID e CIE nel registro

1. Dal selettore di accesso del profilo principale scegli **SPID o CIE nel registro · Beta**. Su un dispositivo personale puoi spuntare **Mantieni l’accesso su questo telefono**.
2. Tocca **Continua con SPID o CIE**. Scegli il metodo sul portale Spaggiari e controlla il dominio del gestore prima di proseguire.
3. Al rientro su **web.spaggiari.eu**, seleziona lo studente e tocca **Apri il mio registro**. Con una sessione valida e un profilo abilitato la beta prova a leggere i dati direttamente dal telefono.

Le pagine di accesso si aprono in una WebView dedicata che condivide la sessione Android dell’app con il lettore del registro. Nessun server intermedio di ClasseViva+ o Skoolio. La scuola o il gestore possono richiedere un nuovo accesso. Per uscire usa **Extra → Esci e rimuovi**. L’opzione **Accesso ufficiale** apre invece l’app o il browser esterno e non trasferisce la sessione. In **Dati reali → Aiuto per l’accesso** trovi indicazioni per il recupero dei dati di accesso.

La prova Android usa un gestore simulato. Restano da verificare i singoli gestori SPID, il passaggio a CieID e la lettura con una scuola reale.

- Il Libretto Web raggruppa le assenze per stato. I colloqui mostrano il tipo di incontro se disponibile. Per giustificare o prenotare apri la sezione corrispondente sul portale e conferma lì.
- Scrutini filtra le schede disponibili tra i documenti. La Bacheca ministeriale mostra solo gli avvisi riconoscibili dalla categoria ricevuta.
- Quando aggiorni il registro compare un avviso se un compito già caricato cambia stato.

[Checklist REA e limiti](docs/checklist-rea.md) · [Adattamento da Skoolio](THIRD_PARTY.md)

## 0.9.60 Beta · Scanner, allegati e strumenti locali

- In Badge → Lettore puoi inquadrare QR e codici a barre. La fotocamera è facoltativa. Il risultato viene mostrato come testo senza aprire collegamenti. Puoi anche scegliere una foto per vederne l’anteprima.
- In Account, Materiali e Bacheca trovi l’elenco degli allegati disponibili. Il download richiede conferma e consente di scegliere dove salvare il file. Offline rimangono i nomi già caricati.
- In Oggi puoi aggiungere un promemoria temporaneo per il giorno selezionato. Cambiando profilo o chiudendo la sessione lo perdi. In Agenda puoi scegliere direttamente il mese da caricare.
- Nella demo trovi una conversazione di prova con editor, una scheda competenze e una conferma prima della simulazione di pagamento. Non vengono inviati messaggi o pagamenti alla scuola.
- Gli strumenti locali hanno testi italiani e inglesi. La traduzione dell’intera app è ancora incompleta.
- La sessione SPID/CIE resta sul portale ufficiale. Le prove con dati simulati non attestano la sincronizzazione con una scuola reale.

[Checklist REA e limiti](docs/checklist-rea.md)

## 0.9.55 Beta · Filtri, Dashboard e colloqui

- Filtri avanzati nel registro con intervallo di date, criteri combinabili, conteggio dei risultati e azzeramento. In Oggi puoi isolare una sezione toccando il suo nome e ripristinare la vista completa con un secondo tocco.
- La matita della Dashboard apre anche la guida e la scelta delle scorciatoie per profilo. Le ultime valutazioni si espandono per mostrare gli altri voti disponibili.
- Colloqui individuali e generali distinti alle nuove letture, con selezione del mese. La disponibilità di un colloquio non conferma una prenotazione.
- Dettagli degli allegati, riepilogo dello spazio in memoria, selettore dei profili disponibili e collegamento alle impostazioni Android per gli avvisi disattivati.
- Nella demo puoi consultare i consumi mensa e il menù del giorno, vedere i dettagli delle prenotazioni e controllare il peso delle preferenze locali.
- SPID/CIE resta sul portale ufficiale. Le prove con dati simulati non attestano la sincronizzazione con una scuola reale.

[Checklist REA e limiti](docs/checklist-rea.md)

## 0.9.50 Beta · Dashboard e Agenda

- Nel registro interno tocca la matita nella Dashboard. Puoi riordinare i riquadri con la maniglia o le frecce, rimuoverli, aggiungerne altri e ripristinare la disposizione iniziale. Il telefono conserva solo l’ordine dei riquadri per spazio profilo.
- In Agenda puoi scegliere la materia e combinare il filtro con il tipo di attività. Oggi è evidenziato nella sequenza dei giorni.
- Il dettaglio del voto riporta peso e media indicativa della materia per il periodo, quando disponibili. La Bacheca distingue gli stati di lettura comunicati dal registro.
- Anteprime dei temi e conferma visiva dopo un aggiornamento completo. SPID/CIE resta sul portale esterno, senza importazione da quella sessione.

[Checklist dei 268 riferimenti grafici](docs/checklist-rea.md) · [Inventario REA](docs/inventario-7402.md)

## 0.9.40 Beta · Interfaccia Android

- Funzioni passa a 13 riquadri. Compiti e Materiali condividono l’accesso. Shop resta disponibile scorrendo Extra nella demo.
- Extra ha una nuova illustrazione. I collegamenti e la sincronizzazione restano più in basso. Account include la lettura locale di QR da foto o immagine, con conferma dell’utente.
- In Oggi, tocca il mese per scegliere una delle dieci date già caricate. I compiti lunghi si possono espandere. La spunta mostra lo stato ricevuto senza modificare il registro.
- Assenze raggruppa gli eventi e mostra i giorni per mese. Un punto grigio significa che non è stato letto alcun evento per quel giorno. I conteggi mensili restano disponibili.
- Nel registro interno Note separa le annotazioni dalle note disciplinari. PagoOnline mostra le scadenze e i versamenti rilevati, anche parziali. Le erogazioni rimandano al portale.
- Alcune voci, fra cui Bacheca Ministeriale, Badge e anno precedente, spiegano come consultare il servizio ufficiale. Non sono accessi diretti. SPID/CIE resta esterno e non importa dati nel registro interno.

[Verifiche e limiti del confronto](docs/confronto-0.9.40.md)

## 0.9.30 Beta · Inventario REA

[Inventario della build Android 7402](docs/inventario-7402.md) con le impronte dei cinque pacchetti e la copertura verificata. La sintesi è disponibile anche offline nella demo in Profilo → Impostazioni → Versione applicazione → Inventario REA.

## 0.9.27 Beta · Confronto con l’originale

[Leggi il confronto con ClasseViva 5.13.2](docs/confronto-0.9.27.md) per le differenze osservate nel video, la mappa dei 73 riferimenti e i limiti delle prove. Nella demo trovi la sintesi in Impostazioni → Versione applicazione → Confronto con l’originale. Corretto il numero versione nella demo.

## 0.9.26 Beta · Valutazioni

- Quando aggiorni il registro, la materia e il periodo restano selezionati anche se cambia l’ordine dei voti. Se la materia scompare, torni all’elenco.
- Oggi, Materie e Statistiche segnalano le letture interrotte. Colloqui e Pagamenti distinguono una lettura incompleta da una lista vuota.
- SPID/CIE resta sul portale esterno, senza importazione da quella sessione.

## 0.9.25 Beta · Letture incomplete

- Oggi e Agenda distinguono un periodo vuoto da una lettura incompleta. Se manca una sezione, le attività disponibili restano visibili.
- In caso di interruzione puoi riprovare dalla schermata interessata. Una risposta JSON troncata viene segnalata come lettura interrotta.
- L’accesso SPID/CIE resta nel portale esterno. Questa beta non importa i dati da quella sessione.

## 0.9.24 Beta · Lettura del registro interno

- Una sezione lenta ha un limite di tempo indipendente. Se le altre letture riescono, puoi consultare i risultati disponibili.
- Oggi richiede anche i tre giorni precedenti quando la settimana attraversa il cambio di mese o di anno.
- Agenda e Lezioni distinguono i dati del mese da quelli dei giorni vicini a oggi. Se uno dei due riepiloghi manca, restano visibili i dati disponibili con un avviso.
- Compiti e Colloqui segnalano una lettura parziale. Un elenco parziale non viene usato come riferimento per inviare notifiche di nuovi elementi.
- In Extra → Sincronizzazione trovi lo stato delle sezioni se hai attivato il mantenimento dell’accesso.

Puoi aggiornare sopra la 0.9.23. Verifiche con dati simulati. SPID e CIE restano sul portale ufficiale. Questa beta non importa dati o sessioni dal browser o dall’app ufficiale.

## 0.9.23 Beta · Sessioni del registro interno

Se il registro nega l’accesso al profilo, la beta interrompe il ripristino automatico e rimuove la copia offline. Il messaggio distingue il rifiuto dalla sessione scaduta. In caso di rete assente resta disponibile la copia locale già attivata.

Aggiornamento dalla 0.9.22 con dati di prova. Il portale SPID/CIE resta separato dal registro interno e non trasferisce dati alla beta.

## 0.9.22 Beta · Compiti, materiali e lezioni

- **0.9.20** Filtra i compiti per mese, materia e stato. Riviste le schermate senza colloqui o pagamenti disponibili.
- **0.9.21** Apri Materiali per consultare le cartelle o raggruppare i file per docente. Da una lezione scegli Riepilogo della materia. Nei dettagli di PagoOnline trovi gli importi disponibili.
- **0.9.22** La ricerca resta attiva quando cambi il raggruppamento dei materiali. Il riepilogo delle lezioni rispetta il mese selezionato. Aggiunta una prova di aggiornamento dalla 0.9.19 con dati simulati.

Installa sopra la 0.9.19 senza disinstallarla. Queste modifiche riguardano il registro interno. L’accesso SPID/CIE resta sul portale ufficiale e non trasferisce dati alla beta.

## 0.9.19 Beta · Dashboard, valutazioni e Agenda

La 0.9.18 riduce le scansioni ripetute delle liste, riutilizza i formati delle date e conserva la barra di navigazione quando la sezione resta la stessa. La schermata iniziale sospende la WebView quando passa in secondo piano e la libera alla chiusura.

La 0.9.19 dispone media e voti su due riquadri a tutta larghezza. In Valutazioni puoi scorrere tra i periodi disponibili. In Agenda trovi il filtro per materia e Torna a oggi nel mese corrente. Tocca la lente per cercare in Agenda, Valutazioni, Bacheca e Assenze.

Installa sopra la 0.9.17 senza disinstallarla. Modifiche al registro interno, verificate con dati simulati. SPID/CIE resta sul portale ufficiale. Nessuna importazione della sessione o sincronizzazione dal browser.

## 0.9.17 Beta · Registro interno

- **0.9.14** Compiti e Materiali condividono la stessa schermata. Riviste le liste di eventi, lezioni e comunicazioni.
- **0.9.15** Scorri a destra o sinistra tra le schede. Tornando indietro ritrovi la posizione nella lista.
- **0.9.16** In Extra → Sincronizzazione, con copia offline attiva, scegli gli avvisi per voti, assenze, compiti e circolari. Ogni profilo ha le sue preferenze. Compare anche l’orario dell’ultima copia in background. Se entrambe le letture dei colloqui si interrompono per un problema temporaneo, la beta può mostrare la copia precedente con la sua data.
- **0.9.17** Filtro per materia nei compiti, statistiche mensili delle assenze e medie per periodo nel dettaglio della materia quando la scuola consente le medie.

Installa direttamente sopra la 0.9.13. Prove con dati simulati. Le modifiche riguardano il registro interno. L’accesso SPID/CIE resta nel portale ufficiale e non sincronizza i dati nella beta.

## 0.9.13 Beta · Portale SPID e CIE

In Scegli accesso ufficiale → Portale web, il sito Spaggiari si apre in una scheda gestita dal browser Android, oppure nel browser normale se le Custom Tabs non sono disponibili. Puoi impostarlo come destinazione automatica e mantenere la scelta fatta nella beta precedente.

Con l’opzione esterna la sessione resta nel browser. Chiudere la scheda non disconnette l’account. Su un dispositivo condiviso usa Esci nel portale. La beta non riceve la sessione SPID/CIE e non importa questi dati nel registro interno. Nessun server intermedio di ClasseViva+ o Skoolio.

Prove con dati simulati. Accesso SPID/CIE reale non verificato.

## 0.9.12 Beta · Registro Android

Questa beta riunisce quattro aggiornamenti del registro interno.

- **0.9.9** Oggi e Dashboard con selettore del giorno circolare, intestazione compatta e riquadri affiancati.
- **0.9.10** Medie per materia sui voti disponibili quando la scuola consente le medie, Agenda per data con calendario espandibile, statistiche delle assenze e filtro per gli avvisi attivi.
- **0.9.11** Account, menu e aspetto del registro. Il tema scelto da Account vale fino alla chiusura del registro.
- **0.9.12** Transizioni tra pagine, movimento del giorno selezionato, indicazioni durante il trascinamento per aggiornare e caricamento in tema scuro.

Installa sopra la 0.9.8 senza disinstallarla. La demo separata mantiene i dati inventati. SPID e CIE restano esterni. Prove con dati simulati. La corrispondenza visiva con l’app ufficiale è parziale.

## 0.9.7 Beta · Accesso prima della demo

All’avvio puoi scegliere SPID o CIE tramite l’app ufficiale o il sito, aprire il registro interno o esplorare la demo separatamente. Le scelte di apertura automatica esistenti vengono mantenute. Per disattivare l’apertura esterna torna alla beta, tocca Scegli accesso ufficiale e poi Disattiva apertura.

La beta non riceve la sessione SPID/CIE e non legge dati dal browser o dall’app ufficiale. La durata dell’accesso è gestita dal servizio scelto.

## 0.9.6 Beta · Servizi e sincronizzazione

- Filtri per materia in voti e lezioni, per stato nei compiti, per tipo nelle assenze e per lettura, validità e allegati in bacheca.
- Con copia offline attiva, in caso di errori temporanei alcune sezioni possono mostrare gli ultimi dati dello stesso profilo. Espandi Dati non aggiornati per controllarne la data.
- Avvisi anche per nuovi compiti con identificativo disponibile. Da Sincronizzazione puoi silenziare gli avvisi del profilo mantenendo i controlli periodici. Toccando una notifica apri direttamente il registro del profilo.
- SPID e CIE restano esterni. L’accesso ufficiale non trasferisce la sessione nella beta. Gli avvisi dipendono dai controlli periodici Android e dalla sessione interna valida.

## 0.9.4 Beta · Accesso SPID e CIE

In Extra o in Account del profilo principale scegli **SPID o CIE · Accesso ufficiale**. Seleziona **Apri automaticamente all’avvio della beta**, poi **App ufficiale** o **Sito Spaggiari**. Per cambiare scelta torna alla beta con Indietro e riapri la stessa voce.

La beta memorizza solo la destinazione. L’autenticazione, la durata della sessione e il logout sono gestiti dal servizio esterno. Disattivare l’apertura non disconnette l’account. L’accesso esterno non alimenta il registro, le notifiche o le copie offline della beta. I due profili interni non separano gli account dell’app ufficiale o del browser.

## 0.9.3 Beta · Dettagli grafici

Il registro personale ha una nuova intestazione in Oggi con accesso ad Agenda e Account. La Dashboard mostra il tipo delle ultime valutazioni e il riepilogo delle assenze. Aggiornati i colori del tema scuro e la disposizione dei profili. Verifiche grafiche in Chrome con dati simulati.

## 0.9.2 Beta · Navigazione

La barra comprende Oggi, Dashboard, Funzioni ed Extra. In Extra trovi profili e sincronizzazione. Funzioni raggruppa i servizi su tre colonne. Oggi dà precedenza ai compiti. La Dashboard mostra la media indicativa del periodo dell’ultimo voto quando la scuola la consente. Il tema scuro e la disposizione seguono il riferimento Android. Restano differenze nelle schede, nella navigazione secondaria e nei servizi disponibili.

## 0.9.1 Beta · Temi e stati del registro

Le tre anteprime dei temi e le illustrazioni per pagine vuote e copia offline provengono dal pacchetto Android 7402 fornito per il confronto. I cinque SVG sono inclusi localmente. La disposizione dei componenti è ricostruita.

## 0.9.0 Beta · Due profili

Da Android 9, apri **Menu → Apri profilo 2** oppure usa il pulsante nella schermata di accesso. Accedi al secondo profilo e scegli se mantenere la sessione. **Chiudi** torna alla schermata precedente. Ogni profilo ha cookie, preferenze, chiave della copia offline, avvisi e sincronizzazione indipendenti. **Esci** agisce sul profilo aperto. Chi ha accesso al telefono sbloccato può aprire entrambi. Android 8 mantiene il profilo principale.

Con accesso mantenuto, **Menu → Sincronizzazione** mostra anche eventuali sezioni non disponibili. La prova Android con dati simulati copre l’aggiornamento fino alla 0.9.0 e la disconnessione separata.

## 0.8.0 Beta · Grafica e movimento

- Avvio a 30 fps su 81 fotogrammi. La composizione segue le tre fasce dell’immagine di riferimento 1080 × 1920 con il nome della beta e la dicitura indipendente.
- Barra di navigazione traslucida con due livelli di icone e deformazione della selezione, indicatore mobile per data e schede, transizioni direzionali, pannelli trascinabili, segnale di aggiornamento e caricamento del registro.
- Oggi mostra anche le assenze e le note disponibili del giorno. Menu, Registro e Servizi usano icone per sezione.

Con REA sono stati verificati l’APK 7402 e la libreria Flutter arm64. I riferimenti statici includono GsFrostedNavJellyDeform, GsFrostedNavOutsidePillClipper, GsDateStrip, GsBottomSheet, DashboardShimmer e GsRefreshIndicator. I tempi della sequenza iniziale sono ricavati dalle risorse animate. Per le interazioni sono state scelte durate e curve di ricostruzione. Manca un confronto visivo sincronizzato sullo stesso dispositivo.

## 0.7.0 Beta · Sincronizzazione e servizi

Installa sopra la beta precedente. Se hai attivato Mantieni l’accesso, apri **Menu → Sincronizzazione → Salva copia offline cifrata → Attiva sincronizzazione**. Autorizza le notifiche per gli avvisi generici su nuovi voti, assenze e circolari. Android programma un controllo ogni 30 minuti circa con rete disponibile. Il sistema può rimandarlo. La copia offline contiene anche i servizi disponibili e viene sostituita dall’ultima lettura. Disattiva la sincronizzazione dal medesimo pannello. Eliminare la copia o uscire disattiva anche il controllo.

**Menu → Servizi** raccoglie materiali, note, pagelle e documenti, docenti, colloqui e pagamenti. I dati dipendono da profilo, scuola e formato delle risposte. Bacheca e Materiali consentono di salvare allegati compatibili fino a 8 MB scegliendo la destinazione Android. I file esportati rimangono nella posizione scelta anche dopo l’uscita.

Dal pannello Servizi puoi aprire il portale con la stessa sessione. Seleziona lì il profilo o il servizio per giustificazioni, prenotazioni, firme, mensa, documenti e pagamenti. I siti esterni restano esclusi. Usa **Torna al registro e aggiorna** al termine. Non vengono memorizzati più account contemporaneamente.

Letture basate sulla [documentazione della community](https://github.com/open-viva/endpoints). L’indice documenti richiede una POST vuota. Nessuna risposta, firma, prenotazione o conferma di lettura viene inviata dal sincronizzatore. Le prove usano dati simulati.

## 0.5.0 Beta · Registro personale

Con **Mantieni l’accesso** attivo la beta riapre direttamente Oggi sul profilo della sessione valida. Chiudi torna alla demo. Aggiorna manualmente oppure torna nell’app dopo almeno cinque minuti dall’ultima lettura per aggiornare il registro.

- **Registro** include assenze, ritardi, uscite e statistiche per materia e periodo. Le medie indicative rispettano le opzioni disponibili della scuola. I voti annullati, non numerici o esclusi dalla media non contano.
- **Agenda** consente di sfogliare i mesi e scegliere un giorno. In **Didattica** trovi lezioni e compiti. **Menu** include Bacheca e Messaggi. I campi dipendono dalle risposte disponibili. Per allegati, firme e risposte usa il portale.
- **Menu → Sincronizzazione → Salva copia offline cifrata** è facoltativo e disponibile con accesso mantenuto. Chi può aprire l’app sul dispositivo può consultarla anche senza rete. Conserva solo l’ultima sincronizzazione, incluso il mese consultato, con chiave Android Keystore. Il cambio di profilo rilevato, la scadenza rilevata e l’uscita rimuovono la copia. È possibile eliminarla dal Menu.
- Riferimento per le letture GET [open-viva/endpoints](https://github.com/open-viva/endpoints). Test con risposte simulate, senza credenziali scolastiche. I messaggi diretti sono sperimentali.

## 0.4.1 Beta · Mantieni l’accesso

In **Menu → Il mio registro · Dati reali** seleziona **Mantieni l’accesso su questo telefono** prima di aprire il portale. Usalo solo su un dispositivo personale. Accedi e tocca **Leggi dati**.

- **Chiudi** o il tasto Indietro dalla pagina principale tornano alla demo. Alla riapertura di Il mio registro, l’app prova a leggere i dati con la sessione ancora valida.
- **Menu → Esci e rimuovi la sessione** cancella l’accesso locale. Sul portale usa **Esci**. Questa operazione non revoca eventuali sessioni su altri dispositivi.
- Lascia la casella vuota per usare una sessione temporanea. L’app non salva la password. La durata dipende dal portale e dalla gestione dei cookie della WebView. Dopo la scadenza o un riavvio può essere necessario autenticarsi di nuovo.

Restano supportati solo gli accessi che rimangono su web.spaggiari.eu. Nessuna modifica alle modalità di autenticazione di SPID o CIE.

## 0.4.0 Beta · Registro personale

Apri **Menu → Il mio registro · Dati reali → Apri web.spaggiari.eu**. Seleziona il profilo sul portale e tocca **Leggi dati**.

- In Registro trovi le ultime valutazioni, le materie, gli impegni e le lezioni.
- In Oggi puoi scegliere tra oggi e i sei giorni successivi. Didattica raggruppa materie e lezioni. Agenda mostra gli impegni della settimana.
- Cerca nei voti, nelle lezioni e in agenda. Tocca una voce per aprire il dettaglio. Usa Aggiorna o trascina verso il basso. Esci torna alla demo.
- La guida iniziale si può saltare e riaprire dal Menu. Le animazioni rispettano le preferenze di movimento ridotto.

Il registro personale usa una vista locale separata dalla demo. Nella 0.4.0 i voti non sono disponibili offline. La WebView del portale gestisce la sessione. Le altre funzioni della demo restano simulate. La lettura dipende dalle API web non ufficialmente documentate e dagli accessi supportati da web.spaggiari.eu. Test con dati fittizi, senza account scolastici reali.

Per ripetere i controlli del profilo personale con dati sintetici usa `node tests/live.cjs` con Playwright Core e Chrome. Per i casi di errore usa `node tests/registro.cjs`.

## 0.3.0 Beta · Il mio registro

Dal Menu tocca **Il mio registro · Dati reali** e poi **Apri web.spaggiari.eu**. Accedi sul portale, seleziona il profilo e tocca **Leggi dati**.

- Voti dell’anno, agenda e lezioni da oggi ai prossimi sei giorni.
- Aggiorna ripete la lettura. Esci chiude la sessione locale e riporta alla demo. La chiusura locale non revoca la sessione sul server.
- Le altre schede restano dimostrative. Le azioni eseguite nel portale hanno effetto reale.

È una beta indipendente. L’app richiede Internet. Il lettore usa richieste GET sul dominio di Spaggiari e non invia i dati a un server intermedio. Il portale gestisce la sessione in una WebView. Sono supportati solo accessi che restano su web.spaggiari.eu. Le API descritte dalla [community](https://github.com/open-viva/endpoints) possono cambiare. Verifica sperimentale con risposte simulate, senza account scolastici reali.

Per eseguire i test del lettore usa `node tests/registro.cjs`. Il workflow Prova Android sostituisce le risposte di rete con esempi locali solo nella copia temporanea dei sorgenti dell’emulatore.

## Beta 0.2.0

<img src="docs/menu.png" width="30%" alt="Menu"> <img src="docs/mensa.png" width="30%" alt="Mensa"> <img src="docs/pagamenti.png" width="30%" alt="Pagamenti">

- **Servizi**. Il Menu raccoglie mensa, pagamenti, scrutini, documenti, progettazione didattica, badge e contenuti Extra. Per la mensa di prova sono disponibili alcuni giorni tra ottobre e novembre 2024.
- **Didattica e registro**. Apri il dettaglio del compito dalla data, consulta le cartelle, le medie per materia e il calendario delle assenze.
- **Comunicazioni**. La Bacheca include le sezioni Scuola, Ministeriale ed Evoluta. Prova gli allegati, le risposte predefinite e i colloqui generali.
- **Profilo**. Le schermate di accesso mostrano profili e contatti fittizi. Non inserire dati reali. I promemoria e le scelte di notifica sono locali. Non vengono inviati messaggi.
- **Limiti**. La demo non contatta il registro, non apre la fotocamera e non produce badge validi, pagamenti o firme reali. La disposizione dei comandi e le funzioni abilitate per ciascuna scuola richiedono ancora un confronto diretto con l’app.

La [tabella di copertura](docs/copertura.md) elenca i 73 riferimenti di pagina individuati tra i 257 riferimenti statici. Alcuni condividono la stessa destinazione nella demo. I nomi delle classi non bastano a ricostruire gli stati o le schermate originali. Per ripetere i controlli locali aggiuntivi usa `node tests/services.cjs` dalla radice dopo aver installato Playwright Core.

## Prova

Dal telefono accedi a GitHub e apri [Releases](https://github.com/ilgiova237/classeviva-plus/releases). In Assets scarica il file APK firmato per Android 8 o successivo. La vecchia demo di debug usa una firma diversa e va rimossa prima di installare la prima beta. Le build automatiche di Actions producono file non firmati destinati allo sviluppo.

In Oggi scorri orizzontalmente sui giorni per cambiare settimana, sul contenuto per cambiare giorno e sulle valutazioni per sfogliare i voti. Puoi scorrere tra le schede di Valutazioni e Assenze.

Per vedere l’interfaccia da PC apri direttamente [index.html](app/src/main/assets/index.html) dalla copia locale. In Oggi cambia giorno e apri un compito. In Registro scegli Valutazioni, poi Materie e una singola materia. Per vedere gli eventi giornalieri torna al Registro e apri Assenze.

## Registro e compiti

<img src="docs/personalizza.png" width="30%" alt="Personalizzazione del registro"> <img src="docs/compiti.png" width="30%" alt="Filtro dei compiti"> <img src="docs/cerca.png" width="30%" alt="Ricerca in Agenda">

- Tocca la matita del Registro per scegliere quali schede mostrare, spostarle con frecce o maniglie e ripristinare l’ordine iniziale. Le sei schede sono Valutazioni, Assenze, Collegamenti, Compiti, Medie per materia e Prossimi colloqui.
- Segna come svolto un compito in Oggi o Agenda. In Didattica → Compiti puoi filtrare per stato e materia. L’elenco del Registro si aggiorna automaticamente.
- Cerca in Agenda, Bacheca e Lezioni. In Note puoi consultare le annotazioni e distinguere le note disciplinari.
- Le modifiche restano nella memoria locale della demo. Il calendario usa il 30 ottobre 2024 come giorno di riferimento.

Il progetto usa osservazioni statiche sulla versione Android 5.13.2, build 7402, per individuare funzioni e componenti. La presenza di nomi di schermate nel pacchetto non determina posizione, stile o disponibilità in ciascun profilo. L’ordine iniziale, la grafica e le interazioni della demo sono ricostruzioni indipendenti. Il repository non contiene il pacchetto di riferimento né le sue librerie.


## Copertura

- Oggi, Registro, Valutazioni e Assenze si basano sulle [anteprime Google Play](https://play.google.com/store/apps/details?id=eu.spaggiari.classevivafamiglia&hl=it). La corrispondenza con l’app installata resta da verificare su Android.
- Media aritmetica sui voti dimostrativi, tutti nel primo quadrimestre. Il secondo è vuoto.
- Agenda, materiali didattici e lezioni usano esempi locali. Bacheca, Colloqui, Shop e Libretto Web simulano azioni sul dispositivo. Dati di lettura, adesioni, prenotazioni, carrello e giustificazioni sono salvati nella WebView. Nessun acquisto o invio alla scuola.
- Mancano autenticazione, sincronizzazione, notifiche, scrittura sul registro reale e altre sezioni. Prima di aggiungere funzioni originali occorre confrontare ogni percorso con schermate Android prive di dati personali.

## Sviluppo

Il progetto usa una Activity Java con WebView e risorse HTML, CSS e JavaScript locali. Per compilare servono JDK 17, Android SDK 35 e Gradle 8.9.

    gradle :app:assembleRelease

Per verificare le interazioni in Chrome su tre larghezze con Node.js e Chrome installati, dalla radice del progetto esegui

    npm install --no-save --package-lock=false playwright-core
    node tests/ui.cjs

I test del browser non sostituiscono le prove dell’APK. Le licenze di Poppins e Lucide sono nella directory app/src/main/assets.



## Aspetto

In Menu → Impostazioni puoi selezionare Chiaro, Scuro o Sistema. La scelta resta sul dispositivo. L’introduzione può essere saltata con un tocco e rispetta la preferenza di movimento ridotto.

<img src="docs/scuro.png" width="30%" alt="Temi"> <img src="docs/oggi-scuro.png" width="30%" alt="Oggi in modalità scura"> <img src="docs/registro-scuro.png" width="30%" alt="Registro in modalità scura">

Il pacchetto base Android 5.13.2 (7402) indica tre anteprime di tema e animazioni di avvio da 81 fotogrammi a 30 fps. Il progetto ricrea questi riferimenti in CSS con grafica propria. L’interfaccia originale usa Flutter. Le schermate di questa demo WebView rimangono approssimative.
