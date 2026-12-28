function otherScreen(page, id) {
  const view = (title, body, parent = "menu", tabs = []) => ({
    title,
    body,
    parent,
    tabs,
  });
  switch (page) {
    case "calendario":
      return view("Calendario mensa", monthPicker(id), "mensa");
    case "allegato":
      return view("Allegato", attachment(id), "materiali");
    case "risposta":
      return view("Risposta", previewReply(), "bacheca/evoluta");
    case "mensa":
      return view(
        "Mensa",
        canteen(id) +
          entry(
            +id > 31 ? "calendario/11" : "calendario/10",
            "Calendario mensile",
            "calendar-days",
          ),
      );
    case "pagamenti":
      return view("PagoOnline", id === "erogazioni"
        ? box("Erogazioni liberali", "Consulta le iniziative disponibili nel portale della scuola.")
        : payments(id === "storico"), "menu", [
        ["0", "Scadenze"],
        ["erogazioni", "Erogazioni liberali"],
        ["storico", "Pagamenti"],
      ]);
    case "pagamento":
      return view("Dettaglio pagamento", bill(id, false), "pagamenti");
    case "pagonline":
      return view("PagOnline · Demo", bill(id, true), "pagamenti");
    case "scrutini":
      return view(
        "Scrutini",
        entry(
          "documento/2",
          "Scrutinio finale",
          "graduation-cap",
          "Classe 2A · 2023/24",
        ) + box("Classe 3A", "Esito non ancora disponibile."),
      );
    case "documenti":
      return view("Documenti", schoolDocs("0"));
    case "documento":
      return view("Documento", documentPage(id), "documenti");
    case "pls":
      return view("Progettazione didattica", schoolDocs(id), "menu", [
        ["0", "Documenti"],
        ["firme", "Firme"],
      ]);
    case "circolare":
      return view(
        "Comunicazione",
        newsDetail(id === "1" ? 1 : 0) +
          (id === "1"
            ? entry(
                "risposta",
                "Risposta alla comunicazione",
                "pen-line",
                demo.get("reply")
                  ? "Partecipo"
                  : demo.get("declined")
                    ? "Non partecipo"
                    : "Nessuna risposta",
              )
            : ""),
        "bacheca",
      );
    case "medie":
      return view("Media voti", summaryGrades(), "voti");
    case "evento": {
      const item = events.find((e) => e[1] === +id);
      return view(
        "Dettaglio evento",
        item
          ? box(
              types[item[0]],
              `<p>${item[1]} ottobre 2024</p><p>${item[2] ? "Giustificato" : "Da giustificare"}</p>${action("assenze/libretto", "Libretto Web")}`,
            )
          : hint("Nessun evento"),
        "assenze",
      );
    }
    case "consegna":
      return view(
        "Dettaglio compito",
        tasks[+id]
          ? `<h2>${Number(id)} ottobre 2024</h2>` +
              homework(+id) +
              entry("materiali", "Materiale didattico", "folder")
          : hint("Compito non disponibile"),
        "compiti",
      );
    case "accesso":
      return view("Profili demo", demoAccess(id), "profilo");
    case "badge":
      return view("Badge", badgeView(false), "profilo");
    case "codice":
      return view("Badge · Demo", badgeView(true), "badge");
    case "scanner":
      return view(
        "Lettore",
        box(
          "Inquadra un codice",
          `<div class="scan">${icon("scan-line")}</div>${hint("Scatta una foto ravvicinata o scegli un’immagine. Il risultato viene mostrato solo su questo dispositivo. Il lettore non effettua accessi.")}<a class="action launch" href="cvplus://scan">Scansione dal vivo</a><a class="action outline launch" href="cvplus://photo">Scatta foto</a><a class="action launch outline" href="cvplus://pick">Scegli immagine</a>${action("codice", "Prova il badge di esempio")}`,
        ),
        "badge",
      );
    case "notifiche":
      return view("Notifiche", notificationView(), "impostazioni");
    case "spazio":
      return view("Dati e spazio", storageView(), "impostazioni");
    case "privacy":
      return view(
        "Privacy",
        box(
          "Informativa della demo",
          "I dati di esempio e le preferenze sono memorizzati sul dispositivo. La demo resta offline. Il mio registro usa Internet per collegarsi a web.spaggiari.eu. Con Mantieni l’accesso, Chiudi conserva la sessione. Menu → Esci la rimuove dal dispositivo. Rimuovendo i dati dell’app dalle impostazioni Android si azzerano le preferenze.",
        ) + entry("spazio", "Dati e spazio", "database"),
        "impostazioni",
      );
    case "termini":
      return view(
        "Termini e informative",
        entry("termine", "Condizioni della demo", "file-text") +
          entry("privacy", "Informativa privacy", "shield"),
        "impostazioni",
      );
    case "termine":
      return view(
        "Condizioni della demo",
        box(
          "Uso dimostrativo",
          "Questo progetto indipendente usa dati inventati. Le simulazioni non hanno effetto sulla frequenza, sulle prenotazioni scolastiche, sui documenti o sui pagamenti.",
        ) + toggle("terms", "Ho letto la nota informativa"),
        "termini",
      );
    case "confronto":
      return view(
        "Confronto",
        box("Confronto della 0.9.27", "Confronto con ClasseViva 5.13.2 per Android in tema scuro. La registrazione mostra solo alcune schermate.") +
          box("Funzioni", "Nell’originale ci sono 13 riquadri. Qui sono 12. Compiti e Materiali sono separati e manca la scorciatoia per l’anno precedente.") +
          box("Valutazioni e assenze", "Cambiano i filtri dei voti. Per le assenze, l’originale mostra una fila di punti per ogni mese. Il registro interno usa conteggi.") +
          box("Agenda e pagamenti", "L’originale mostra una linea del tempo e tre schede in PagoOnline. Qui trovi un calendario in Agenda e un elenco per i pagamenti.") +
          box("Account e accesso", "Extra e Account hanno contenuti diversi. SPID e CIE aprono il portale esterno. I dati di quella sessione non entrano nel registro interno.") +
          box("Come abbiamo verificato", "Abbiamo confrontato i pacchetti Android e le schermate del video. Le 61 destinazioni della demo sono state provate con dati inventati. Restano da verificare il tema chiaro originale e le animazioni sul telefono."),
        "versione",
      );
    case "inventario":
      return view(
        "Inventario REA",
        box("ClasseViva 5.13.2", "Build 7402 · Android ARM64<br><small>Pacchetto base e quattro split per architettura, lingue e grafica.</small>") +
          box("517 file verificati", "237 XML · 2 file DEX · 7 librerie native<br>1.440 identificatori di risorse Android") +
          box("4.038 percorsi Dart", "1.844 appartengono al pacchetto ClasseViva. Di questi, 208 riguardano l’interfaccia, 1.500 i domini dell’app, 132 il nucleo e 4 l’avvio e la configurazione.") +
          box("Interfaccia", "184 riferimenti nella cartella delle pagine e 24 in quella dei componenti. Sono riferimenti a file, non il numero delle schermate.") +
          box("Risorse grafiche", "25 font, 10 immagini SVG, 63 immagini PNG o WebP e 3 animazioni di avvio.") +
          box("Limiti della verifica", "L’inventario descrive i file disponibili. Schermate dopo l’accesso, contenuti remoti e comportamento delle animazioni richiedono prove sul dispositivo.") +
          entry("confronto", "Differenze osservate nel video", "list-checks"),
        "versione",
      );
    case "versione":
      return view(
        "Versione applicazione",
        box("ClasseViva+", demoVersion + " Beta · Android") +
          '<a class="action launch" href="cvplus://updates">Controlla aggiornamenti su GitHub</a>' +
          entry("inventario", "Inventario REA", "database") +
          entry("confronto", "Confronto con l’originale", "list-checks") +
          entry("migrazione", "Studenti e Famiglie", "info") +
          entry("web", "Risorse della demo", "book-open"),
        "impostazioni",
      );
    case "precedente":
      return view("Anno precedente web", box("Anno scolastico precedente",
        "La demo contiene un solo anno. Per consultare lo storico, apri il portale della scuola e scegli l’anno disponibile.") +
        '<a class="action" href="cvplus://digital">Apri il portale ufficiale</a>', "didattica");
    case "portale":
      return view("ClasseViva Web", box("Registro sul web", "Apri il portale ufficiale per consultare i servizi della scuola.") +
        '<a class="action" href="cvplus://digital">Apri il portale ufficiale</a>', "didattica");
    case "web":
      return view(
        "Risorse",
        box(
          "Guida offline",
          "Per modificare il Registro usa la matita in alto. Da Menu apri il profilo dimostrativo e le impostazioni del dispositivo.",
        ) + entry("migrazione/faq", "Domande frequenti", "info"),
        "servizi",
      );
    case "migrazione":
      return view(
        id === "faq" ? "Domande frequenti" : "Studenti e Famiglie",
        migration(id),
        "profilo",
      );
    case "extra":
      return view("ClasseViva Extra", extraView(id), "menu", [
        ["0", "In un minuto"],
        ["salvati", "Salvati"],
      ]);
    case "lettura":
      return view("In un minuto", tip(id), "extra");
    case "servizi":
      return view(
        "Altre funzionalità",
        entry("bacheca/ministero", "Bacheca Ministeriale", "mail") +
          entry("bacheca/evoluta", "Bacheca evoluta", "mail-open") +
          entry("pls", "Progettazione didattica", "file-text") +
          entry("colloqui/generali", "Colloqui generali", "users") +
          entry("web", "Guida offline", "info"),
      );
    default:
      return null;
  }
}
