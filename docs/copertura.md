# Copertura della beta 0.2.0

Analisi statica di 257 riferimenti del pacchetto Android 5.13.2 (7402). I 73 nomi che terminano in `_page` o `_screen` sono associati qui alla destinazione più vicina. Gli altri 184 riguardano anche logica, servizi, componenti, animazioni o stato. Il criterio è basato sui nomi e non dimostra che l’elenco sia esaustivo.

Ogni destinazione è relativa a `app/src/main/assets/index.html`. Più riferimenti possono condividere la stessa vista. Tutte le schermate sono approssimazioni. Le verifiche automatiche controllano navigazione e contenuti della demo, senza attestare la parità con il prodotto originale.

| Riferimento | Destinazione | Limite o modalità |
|---|---|---|
| `absence_justify_page` | `#assenze/libretto` | Simulazione con dati inventati |
| `absence_justify_tab_page` | `#assenze/libretto` | Simulazione con dati inventati |
| `absences_page` | `#assenze` | Simulazione con dati inventati |
| `absences_tab_page` | `#assenze` | Simulazione con dati inventati |
| `account_page` | `#profilo` | Profili fittizi, nessuna autenticazione |
| `agenda_page` | `#agenda` | Vista locale |
| `agenda_search_page` | `#agenda` | Ricerca integrata in Agenda |
| `annotations_page` | `#note` | Vista locale |
| `associate_email_page` | `#accesso/associa` | Profili fittizi, nessuna autenticazione |
| `authenticated_wrapper_page` | `#oggi` | Solo destinazione dopo la scelta del profilo |
| `average_tab_page` | `#voti/materie` | Vista locale |
| `badge_page` | `#badge` | Facsimile, senza lettura reale |
| `barcode_fullscreen_page` | `#codice` | Facsimile, senza lettura reale |
| `camera_page` | `#scanner` | Facsimile, senza lettura reale |
| `canteen_page` | `#mensa` | Simulazione con dati inventati |
| `canteen_service_tab_page` | `#mensa/35` | Simulazione con dati inventati |
| `check_password_page` | `#accesso/controllo` | Profili fittizi, nessuna autenticazione |
| `communication_details_page` | `#avviso/42` | Simulazione con dati inventati |
| `dashboard_page` | `#oggi` | Vista locale |
| `data_space_page` | `#spazio` | Solo impostazioni o informazioni della demo |
| `didactic_tab_page` | `#materiali` | Vista locale |
| `disciplinary_page` | `#note/disciplinari` | Vista locale |
| `dismissal_faq_page` | `#migrazione/faq` | Contenuto di esempio, nessun servizio esterno |
| `dismissal_page` | `#migrazione` | Contenuto di esempio, nessun servizio esterno |
| `dynamic_splash_screen` | `#oggi` | Avvio condiviso, animazione ricostruita |
| `extra_page` | `#servizi` | Contenuto di esempio, nessun servizio esterno |
| `forgot_password_page` | `#accesso/recupero` | Profili fittizi, nessuna autenticazione |
| `forgot_password_web_page` | `#accesso/web` | Profili fittizi, nessuna autenticazione |
| `government_communication_details_page` | `#circolare/0` | Simulazione con dati inventati |
| `grades_tab_page` | `#voti` | Vista locale |
| `grading_meetings_page` | `#scrutini` | Simulazione con dati inventati |
| `home_page` | `#oggi` | Vista locale |
| `homework_detail_page` | `#consegna/30` | Dettaglio tramite la data del compito |
| `homework_tab_page` | `#compiti` | Vista locale |
| `hub_page` | `#menu` | Vista locale |
| `individual_talks_page` | `#colloqui` | Simulazione con dati inventati |
| `lesson_page` | `#lezioni` | Vista locale |
| `login_page` | `#accesso` | Profili fittizi, nessuna autenticazione |
| `mail_sent_check_password_page` | `#accesso/inviata` | Profili fittizi, nessuna autenticazione |
| `main_notes_page` | `#note` | Vista locale |
| `materials_homework_page` | `#didattica` | Vista locale |
| `meetings_page` | `#colloqui` | Simulazione con dati inventati |
| `no_mail_check_password_page` | `#accesso/noemail` | Profili fittizi, nessuna autenticazione |
| `no_phone_check_password_page` | `#accesso/notelefono` | Profili fittizi, nessuna autenticazione |
| `noticeboard_advanced_page` | `#bacheca/evoluta` | Simulazione con dati inventati |
| `noticeboard_details_page` | `#avviso/42` | Simulazione con dati inventati |
| `noticeboard_ministerial_page` | `#bacheca/ministero` | Simulazione con dati inventati |
| `noticeboard_page` | `#bacheca` | Simulazione con dati inventati |
| `notification_settings_page` | `#notifiche` | Solo impostazioni o informazioni della demo |
| `onboarding_check_password_page` | `#accesso/guida` | Profili fittizi, nessuna autenticazione |
| `overall_talks_page` | `#colloqui/generali` | Simulazione con dati inventati |
| `overview_grades_page` | `#medie` | Vista locale |
| `pagonline_page` | `#pagonline/0` | Simulazione con dati inventati |
| `payment_detail_page` | `#pagamento/0` | Simulazione con dati inventati |
| `payments_section_page` | `#pagamenti` | Simulazione con dati inventati |
| `pls_documents_page` | `#documenti` | Simulazione con dati inventati |
| `pls_page` | `#pls` | Simulazione con dati inventati |
| `plus_content_page` | `#lettura/0` | Contenuto di esempio, nessun servizio esterno |
| `privacy_page` | `#privacy` | Solo impostazioni o informazioni della demo |
| `registry_page` | `#registro` | Vista locale |
| `select_mail_check_password_page` | `#accesso/email` | Profili fittizi, nessuna autenticazione |
| `select_phone_check_password_page` | `#accesso/telefono` | Profili fittizi, nessuna autenticazione |
| `settings_page` | `#impostazioni` | Vista locale |
| `splash_screen` | `#oggi` | Avvio condiviso, animazione ricostruita |
| `statistics_tab_page` | `#assenze/stat` | Simulazione con dati inventati |
| `subject_grades_page` | `#materia/0` | Vista locale |
| `subject_grades_tab_page` | `#materia/0` | Vista locale |
| `term_page` | `#termine` | Solo impostazioni o informazioni della demo |
| `terms_manager_page` | `#termini` | Solo impostazioni o informazioni della demo |
| `theme_settings_page` | `#impostazioni` | Selettore integrato nelle impostazioni |
| `update_password_check_password_page` | `#accesso/aggiorna` | Profili fittizi, nessuna autenticazione |
| `updater_page` | `#versione` | Solo versione locale, nessun aggiornamento automatico |
| `webview_page` | `#web` | Contenuto di esempio, nessun servizio esterno |
