# ClasseViva+ per Android

Prototipo indipendente e non ufficiale dell’area studenti, scritto da zero. La demo offline riproduce la settimana dal 27 ottobre al 2 novembre 2024. Persone e dati sono inventati. Non richiede credenziali né il permesso Internet.

<img src="docs/oggi.png" width="30%" alt="Oggi"> <img src="docs/registro.png" width="30%" alt="Registro"> <img src="docs/materie.png" width="30%" alt="Materie">

## Prova

Apri [Actions](https://github.com/ilgiova237/classeviva-plus/actions/workflows/android.yml) e scegli una compilazione Android riuscita. Estrai app-debug.apk dall’archivio ClasseVivaPlus. È una build di sviluppo per Android 8 o successivo. Ogni runner può generare una chiave di debug diversa.

Per vedere l’interfaccia da PC apri direttamente [index.html](app/src/main/assets/index.html) dalla copia locale. In Oggi cambia giorno e apri un compito. In Registro scegli Valutazioni, poi Materie e una singola materia. Per vedere gli eventi giornalieri torna al Registro e apri Assenze.

## Copertura

- Oggi, Registro, Valutazioni e Assenze si basano sulle [anteprime Google Play](https://play.google.com/store/apps/details?id=eu.spaggiari.classevivafamiglia&hl=it). La corrispondenza con l’app installata resta da verificare su Android.
- Media aritmetica sui voti dimostrativi, tutti nel primo quadrimestre. Il secondo è vuoto.
- Agenda, Didattica, Menu, profilo, lezioni e bacheca sono bozze. Shop, Colloqui e Libretto Web mostrano soltanto lo stato vuoto.
- Mancano autenticazione, sincronizzazione, notifiche, operazioni di scrittura e altre sezioni. Prima di aggiungere funzioni originali occorre confrontare ogni percorso con schermate Android prive di dati personali.

## Sviluppo

Il progetto usa una Activity Java con WebView e risorse HTML, CSS e JavaScript locali. Per compilare servono JDK 17, Android SDK 35 e Gradle 8.9.

    gradle :app:assembleDebug

Per verificare le interazioni in Chrome su tre larghezze con Node.js e Chrome installati, dalla radice del progetto esegui

    npm install --no-save --package-lock=false playwright-core
    node tests/ui.cjs

I test del browser non sostituiscono le prove dell’APK. Le licenze di Poppins e Lucide sono nella directory app/src/main/assets.
