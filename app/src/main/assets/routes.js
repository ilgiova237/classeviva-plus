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
      return view("Pagamenti", payments(id === "storico"), "menu", [
        ["0", "Da pagare"],
        ["storico", "Pagati"],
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
          `<div class="scan">${icon("scan-line")}</div>${hint("Scatta una foto ravvicinata o scegli un’immagine. Il risultato viene mostrato solo su questo dispositivo. Il lettore non effettua accessi.")}<a class="action launch" href="cvplus://photo">Scatta foto</a><a class="action launch outline" href="cvplus://pick">Scegli immagine</a>${action("codice", "Prova il badge di esempio")}`,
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
    case "versione":
      return view(
        "Versione applicazione",
        box("ClasseViva+", "0.9.0 Beta · Android") +
          entry("migrazione", "Studenti e Famiglie", "info") +
          entry("web", "Risorse della demo", "book-open"),
        "impostazioni",
      );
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
