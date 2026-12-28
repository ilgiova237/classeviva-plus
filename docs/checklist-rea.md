# Checklist grafica · ClasseViva+ 0.9.70

Registro di lavoro per la build Android 7402. Comprende 208 nomi UI di ClasseViva e 60 della libreria grafica ricavati dall’[archivio REA](inventario-7402.md). I nomi sono identificatori di file, inclusi helper e comportamenti. Non rappresentano 268 pagine indipendenti.

| Stato | Numero | Significato |
|---|---:|---|
| Verificato | 219 | La funzione indicata nella riga è stata implementata e provata nella beta. |
| Parziale | 36 | Esiste un equivalente limitato, condiviso, simulato o ancora da confrontare. |
| Mancante | 0 | Nessun equivalente specifico confermato. |
| Esterno | 13 | La beta rimanda l’operazione al servizio ufficiale. |

Le verifiche riguardano il comportamento specificato, con dati simulati. Non certificano la corrispondenza pixel per pixel, i tempi delle animazioni o le operazioni scolastiche reali. I risultati non vanno convertiti in una percentuale di somiglianza.

## Riesame della 0.9.70

Delle 25 voci esterne della 0.9.60, quattro hanno una prova di lettura locale, otto sono parziali e tredici riguardano operazioni che l’utente esegue presso il servizio ufficiale. Le prove usano dati inventati. Il test di rientro non apre CieID e non contatta un gestore SPID reale. Le azioni per prenotare o giustificare aprono il portale, dove occorre scegliere la sezione e confermare.

## Riesame della 0.9.60

Sono stati ricontrollati tutti gli 81 riferimenti aperti. Dei 17 mancanti, 16 hanno una prova per la funzione descritta e uno resta parziale perché manca la traduzione inglese del resto del registro. Dei 64 già parziali, 37 hanno una verifica aggiuntiva e 27 restano parziali. Il totale comprende funzioni già disponibili nella beta precedente. Tutte le 17 voci hanno almeno un equivalente nella beta. La corrispondenza completa con l’app ufficiale resta da verificare.

Le funzioni demo sono provate con dati inventati. La fotocamera è facoltativa. Il test di apertura sull’emulatore e la decodifica di un QR sintetico non verificano la messa a fuoco su un telefono fisico. I promemoria in Oggi sono temporanei. Non usare dati personali nella conversazione di prova.

## Riesame della 0.9.55

Dei 195 riferimenti parziali della 0.9.50, 131 hanno ora una prova collegata per il comportamento indicato e 64 restano parziali. Il conteggio comprende anche verifiche di codice già presente. Una prova nella demo riguarda solo il comportamento locale. Prenotazioni, firme e invii dimostrativi non hanno effetto sulla scuola. Le 17 voci mancanti restano separate.

## Come aggiornare la checklist

Ogni identificatore compare una volta, senza il suffisso .dart. Per aggiornare una riga, indicare la funzione effettivamente controllata e la prova. I controlli principali sono [registro interno](../tests/live.cjs), [componenti](../tests/components.cjs), [demo](../tests/ui.cjs), [servizi](../tests/services.cjs), [destinazioni](../tests/parity.cjs) e [Android](../tests/android.py). Il [confronto con REA](../tests/catalog.py) accetta il catalogo SQLite e l’APK come argomenti. Verifica i 268 nomi nel catalogo e i codici dei glifi usati nel pacchetto. Il [controllo dell’inventario](../tests/checklist.cjs) verifica nomi e conteggi senza gli APK originali.

## Accesso

| Riferimento | Stato | Implementazione o limite |
|---|---|---|
| `check_password_page` | Esterno | Aiuto per l’accesso nella beta. Verifiche e modifiche dei dati di accesso sul sito ufficiale |
| `mail_sent_check_password_page` | Esterno | Aiuto per l’accesso nella beta. Verifiche e modifiche dei dati di accesso sul sito ufficiale |
| `no_mail_check_password_page` | Esterno | Aiuto per l’accesso nella beta. Verifiche e modifiche dei dati di accesso sul sito ufficiale |
| `no_phone_check_password_page` | Esterno | Aiuto per l’accesso nella beta. Verifiche e modifiche dei dati di accesso sul sito ufficiale |
| `onboarding_check_password_page` | Esterno | Aiuto per l’accesso nella beta. Verifiche e modifiche dei dati di accesso sul sito ufficiale |
| `select_mail_check_password_page` | Esterno | Aiuto per l’accesso nella beta. Verifiche e modifiche dei dati di accesso sul sito ufficiale |
| `select_phone_check_password_page` | Esterno | Aiuto per l’accesso nella beta. Verifiche e modifiche dei dati di accesso sul sito ufficiale |
| `update_password_check_password_page` | Esterno | Aiuto per l’accesso nella beta. Verifiche e modifiche dei dati di accesso sul sito ufficiale |

## Account

| Riferimento | Stato | Implementazione o limite |
|---|---|---|
| `account_page` | Verificato | Due schede profilo e apertura del catalogo degli allegati in Account · [tools](../tests/tools.cjs) |
| `associate_email_page` | Esterno | Aiuto per l’accesso nella beta. Verifiche e modifiche dei dati di accesso sul sito ufficiale |
| `badge_page` | Verificato | Apertura del badge di esempio con avvertenza e passaggio a schermo intero · [demo-sections](../tests/demo-sections.cjs) |
| `barcode_fullscreen_page` | Verificato | Apertura del facsimile a schermo intero, privo di validità · [demo-sections](../tests/demo-sections.cjs) |
| `forgot_password_page` | Esterno | Aiuto per l’accesso nella beta. Verifiche e modifiche dei dati di accesso sul sito ufficiale |
| `forgot_password_web_page` | Esterno | Aiuto per l’accesso nella beta. Verifiche e modifiche dei dati di accesso sul sito ufficiale |
| `privacy_page` | Parziale | Informativa della beta e stime dei dati caricati. Non sostituisce le informative ufficiali |
| `login_page` | Parziale | Accesso interno e rientro con [gestore simulato](../tests/android_identity.py). Da provare con SPID e CieID reali |
| `choice_account_sheet` | Verificato | Apertura del selettore profili, destinazione del secondo spazio e chiusura · [sections](../tests/sections.cjs) |
| `terms_widget` | Verificato | Consultazione delle condizioni della demo e persistenza della presa visione locale · [demo-sections](../tests/demo-sections.cjs) |

## Altre viste

| Riferimento | Stato | Implementazione o limite |
|---|---|---|
| `agenda_page` | Parziale | Navigazione per mese e selezione diretta con link Android. Ricerca estesa a più mesi non disponibile |
| `agenda_search_page` | Verificato | Ricerca nella descrizione attività, risultati e stato vuoto del mese caricato · [tools](../tests/tools.cjs) |
| `agenda_filter_picker_sheet` | Verificato | Agenda · scelta della materia in un pannello e filtro combinato per attività |
| `filter_by_section_widget` | Verificato | Agenda · scelta della materia in un pannello e filtro combinato per attività |
| `authenticated_wrapper_page` | Verificato | Ripresa dopo aggiornamento, rimozione della copia con sessione negata, dati simulati · [recent_upgrade.py](../tests/recent_upgrade.py) |
| `camera_barcode` | Parziale | Riconoscimento continuo QR e Code 128 su fotogrammi sintetici anche ruotati. Manca la verifica ottica sul telefono |
| `qr_scanner_overlay_shape` | Verificato | Apertura e chiusura del lettore Android con mirino e permesso facoltativo. Resa ottica da confrontare · [android_camera.py](../tests/android_camera.py) |
| `camera_page` | Verificato | Apertura e chiusura del lettore Android con mirino e permesso facoltativo. Resa ottica da confrontare · [android_camera.py](../tests/android_camera.py) |
| `dynamic_splash_screen` | Verificato | Avvio canvas, interruzione, salto alla riapertura e movimento ridotto · [motion](../tests/motion.cjs) |
| `extra_page` | Verificato | Apertura di Extra e visualizzazione della copertina · [tools](../tests/tools.cjs) |
| `grading_meetings_page` | Parziale | Filtro Scrutini e dettaglio, documento originale sul portale · [prova](../tests/services970.cjs) |
| `updater_page` | Parziale | Collegamento dalla pagina versione a GitHub Releases. Verifica e installazione manuali |
| `webview_page` | Parziale | Portale in WebView separata, sessione simulata. Nessun trasferimento SPID/CIE |
| `received_message` | Verificato | Bolle in entrata e uscita, editor con grassetto e corsivo per messaggi dimostrativi nella sessione. Nessun invio alla scuola · [tools](../tests/tools.cjs) |
| `sent_message` | Verificato | Bolle in entrata e uscita, editor con grassetto e corsivo per messaggi dimostrativi nella sessione. Nessun invio alla scuola · [tools](../tests/tools.cjs) |
| `files_dialog` | Verificato | Elenco allegati con origine, destinazioni di download e disattivazione offline · [tools](../tests/tools.cjs) |
| `description_item` | Verificato | Descrizione nel pannello e chiusura del dettaglio su 13 elenchi · [sections](../tests/sections.cjs) |
| `homework_detail_card` | Verificato | Descrizione e stato ricevuto del compito in lettura · [sections](../tests/sections.cjs) |
| `homework_list_item` | Verificato | Descrizione espandibile e stato svolto riportato dal registro in Oggi · [live](../tests/live.cjs) |
| `lesson_item` | Verificato | Ricerca di una lezione, apertura del dettaglio e riepilogo della materia · [live](../tests/live.cjs) |
| `file_manager_image_modal` | Verificato | Anteprima e lettura del QR nel dialogo nativo con foto sintetica · [android_camera.py](../tests/android_camera.py) |
| `grade_skill_card` | Verificato | Scheda dimostrativa della competenza nel dettaglio della valutazione · [tools](../tests/tools.cjs) |
| `grades_modal` | Verificato | Dettaglio voto con peso e media indicativa del periodo |
| `brand_logo_version_widget` | Verificato | Versione corrispondente a Gradle nelle impostazioni e nelle informazioni · [parity](../tests/parity.cjs) |
| `download_generic_dialog` | Parziale | Conferma e annullamento provati con un allegato simulato. Avanzamento, salvataggio e apertura di un documento reale da verificare |
| `file_opener_handler_widget` | Parziale | Conferma e annullamento provati con un allegato simulato. Avanzamento, salvataggio e apertura di un documento reale da verificare |
| `lifecycle_detector` | Parziale | Pausa e rilascio fotocamera e ripresa del registro. Da testare durante rotazione e interruzioni su dispositivo |
| `mixin_basic_system_feedback` | Parziale | Conferme e errori nativi per download, notifiche e fotocamera. Feedback tattile da confrontare |
| `mixin_modal_system_file_picker` | Parziale | Scelta tramite Android e anteprima locale. Da verificare con più fornitori di file |
| `preparation_widget` | Parziale | Avvio del registro e segnaposto dedicati. Prima lettura reale da confrontare |
| `refresh_success_snack` | Verificato | Conferma visiva dopo una lettura completa simulata |
| `selectable_animated_card_wrapper` | Parziale | Selezione e transizioni delle schede locali. Curve originali non confermate |
| `splash_screen_loading` | Verificato | Avvio canvas, interruzione, salto alla riapertura e movimento ridotto · [motion](../tests/motion.cjs) |
| `text_toolbar_button_items` | Verificato | Bolle in entrata e uscita, editor con grassetto e corsivo per messaggi dimostrativi nella sessione. Nessun invio alla scuola · [tools](../tests/tools.cjs) |
| `day_timeline` | Verificato | Selezione del giorno, scorrimento oltre il mese e assenza giornaliera nella demo · [ui](../tests/ui.cjs) |
| `day_timeline_layout` | Verificato | Selezione del giorno, scorrimento oltre il mese e assenza giornaliera nella demo · [ui](../tests/ui.cjs) |
| `empty_today_tile` | Verificato | Giorno senza attività distinto da lettura interrotta o parziale · [live](../tests/live.cjs) |

## Assenze

| Riferimento | Stato | Implementazione o limite |
|---|---|---|
| `absence_justify_page` | Parziale | Libretto Web con stati e dettaglio, giustificazione sul portale · [prova](../tests/services970.cjs) |
| `absence_justify_tab_page` | Parziale | Libretto Web con stati e dettaglio, giustificazione sul portale · [prova](../tests/services970.cjs) |
| `absences_page` | Parziale | Eventi e giustificazioni in lettura con rifiuto testuale. Codici numerici e invio reale da verificare |
| `absences_tab_page` | Verificato | Passaggio alle statistiche con 12 mesi e indicatore del ritardo · [live](../tests/live.cjs) |
| `statistics_tab_page` | Verificato | Assenze · 12 mesi con indicatore per giorno |
| `absence_daily_stats_widget` | Verificato | Passaggio alle statistiche con 12 mesi e indicatore del ritardo · [live](../tests/live.cjs) |
| `absence_denied_widget` | Verificato | Stato rifiutato con esempio nel Libretto e gruppo dedicato per rifiuti testuali espliciti · [tools](../tests/tools.cjs) |
| `absence_justified_widget` | Verificato | Selezione combinata di eventi giustificati, da giustificare e ritardi · [sections](../tests/sections.cjs) |
| `absence_justify_tile` | Parziale | Libretto Web con stati e dettaglio, giustificazione sul portale · [prova](../tests/services970.cjs) |
| `absence_month_card` | Verificato | Assenze · 12 mesi con indicatore per giorno |
| `absence_tile` | Verificato | Evento da giustificare filtrabile con data e dettaglio · [sections](../tests/sections.cjs) |
| `absence_to_justified_widget` | Verificato | Evento da giustificare filtrabile con data e dettaglio · [sections](../tests/sections.cjs) |

## Bacheca

| Riferimento | Stato | Implementazione o limite |
|---|---|---|
| `noticeboard_details_page` | Verificato | Elenco degli allegati e nomi trattati come testo nel dettaglio · [sections](../tests/sections.cjs) |
| `noticeboard_page` | Verificato | Filtro per lettura, attività e data con conteggio e ripristino · [live](../tests/live.cjs) |
| `noticeboard_search` | Verificato | Filtro per lettura, attività e data con conteggio e ripristino · [live](../tests/live.cjs) |
| `noticeboard_widget` | Verificato | Filtro per lettura, attività e data con conteggio e ripristino · [live](../tests/live.cjs) |

## Bacheca evoluta

| Riferimento | Stato | Implementazione o limite |
|---|---|---|
| `communication_details_page` | Verificato | Apertura della circolare demo e modifica della risposta locale · [services](../tests/services.cjs) |
| `communication_search` | Verificato | Ricerca testuale nella Bacheca evoluta della demo, esito positivo e nessun risultato · [tools](../tests/tools.cjs) |
| `noticeboard_advanced_page` | Verificato | Ricerca testuale nella Bacheca evoluta della demo, esito positivo e nessun risultato · [tools](../tests/tools.cjs) |
| `attachment_card` | Verificato | Elenco allegati con origine, destinazioni di download e disattivazione offline · [tools](../tests/tools.cjs) |
| `communication_item` | Verificato | Apertura della circolare demo e modifica della risposta locale · [services](../tests/services.cjs) |
| `custom_toggle_button` | Verificato | Risposta negativa e adesione simulate in Bacheca · [services](../tests/services.cjs) |
| `text_answer_card` | Verificato | Risposta negativa e adesione simulate in Bacheca · [services](../tests/services.cjs) |

## Bacheca ministeriale

| Riferimento | Stato | Implementazione o limite |
|---|---|---|
| `government_communication_details_page` | Verificato | Elenco e dettaglio delle comunicazioni identificate dalla categoria ministeriale della Bacheca · [prova](../tests/services970.cjs) |
| `noticeboard_ministerial_page` | Verificato | Elenco e dettaglio delle comunicazioni identificate dalla categoria ministeriale della Bacheca · [prova](../tests/services970.cjs) |
| `government_communication_item` | Verificato | Elenco e dettaglio delle comunicazioni identificate dalla categoria ministeriale della Bacheca · [prova](../tests/services970.cjs) |

## Colloqui

| Riferimento | Stato | Implementazione o limite |
|---|---|---|
| `individual_talks_page` | Verificato | Ricerca tra le disponibilità della demo e ripristino dei risultati · [demo-sections](../tests/demo-sections.cjs) |
| `meetings_page` | Parziale | Tipi, mese e messaggi disponibili nelle letture. Prenotazione e cancellazione solo dimostrative |
| `meetings_result_dialog` | Verificato | Conferma del colloquio individuale nella demo con indicazione della simulazione · [demo-sections](../tests/demo-sections.cjs) |
| `booking_individual_talks_modal` | Parziale | Scheda del colloquio, disponibilità e conferma sul portale · [prova](../tests/services970.cjs) |
| `booking_overall_talks_modal` | Parziale | Scheda del colloquio, disponibilità e conferma sul portale · [prova](../tests/services970.cjs) |
| `individual_booked_talk_modal` | Verificato | Apertura e chiusura dei due dettagli prenotazione con docente o aula nella demo · [demo-sections](../tests/demo-sections.cjs) |
| `overall_booked_talk_modal` | Verificato | Apertura e chiusura dei due dettagli prenotazione con docente o aula nella demo · [demo-sections](../tests/demo-sections.cjs) |
| `overall_talks_page` | Verificato | Passaggio alla scheda generale, prenotazione locale e verifica dell’aula · [demo-sections](../tests/demo-sections.cjs) |
| `horizontal_month_selector_widget` | Verificato | Filtro per mese del colloquio e ritorno a tutti i mesi · [sections](../tests/sections.cjs) |
| `meetings_item` | Verificato | Scelta orario, conferma e annullamento di un colloquio individuale dimostrativo · [ui](../tests/ui.cjs) |
| `teacher_notice_widget` | Verificato | Avviso nel dettaglio di un colloquio individuale · [sections](../tests/sections.cjs) |

## Compiti e materiali

| Riferimento | Stato | Implementazione o limite |
|---|---|---|
| `didactic_tab_page` | Verificato | Selezione del mese e della materia e passaggio tra materiali e compiti · [live](../tests/live.cjs) |
| `didactic_view` | Verificato | Ricerca mantenuta al passaggio da cartelle a docenti · [live](../tests/live.cjs) |
| `didactic_text_modal` | Verificato | Apertura di materiale in cartella e lettura dei nomi dei file · [sections](../tests/sections.cjs) |
| `didactic_folder_card` | Verificato | Ricerca mantenuta al passaggio da cartelle a docenti · [live](../tests/live.cjs) |
| `didactic_tile` | Verificato | Apertura di materiale in cartella e lettura dei nomi dei file · [sections](../tests/sections.cjs) |
| `homework_detail_page` | Verificato | Descrizione e stato ricevuto del compito in lettura · [sections](../tests/sections.cjs) |
| `homework_tab_page` | Verificato | Selezione del mese e della materia e passaggio tra materiali e compiti · [live](../tests/live.cjs) |
| `file_list_tile` | Verificato | Apertura di materiale in cartella e lettura dei nomi dei file · [sections](../tests/sections.cjs) |
| `homework_filters_widget` | Verificato | Selezione del mese e della materia e passaggio tra materiali e compiti · [live](../tests/live.cjs) |
| `homework_marked_done_listener` | Verificato | Avviso quando cambia lo stato ricevuto aggiornando lo stesso profilo. Modifica sul portale · [prova](../tests/services970.cjs) |
| `homework_subject_picker_modal` | Verificato | Compiti · selezione materia con conferma |
| `materials_homework_page` | Verificato | Selezione del mese e della materia e passaggio tra materiali e compiti · [live](../tests/live.cjs) |

## Dati e spazio

| Riferimento | Stato | Implementazione o limite |
|---|---|---|
| `data_space_page` | Verificato | Ripartizione delle chiavi della demo per categoria e peso in byte · [demo-sections](../tests/demo-sections.cjs) |
| `file_system_list` | Verificato | Elenco allegati con origine, destinazioni di download e disattivazione offline · [tools](../tests/tools.cjs) |
| `storage_card` | Verificato | Ripartizione delle chiavi della demo per categoria e peso in byte · [demo-sections](../tests/demo-sections.cjs) |
| `storage_shimmer` | Verificato | Segnaposto durante la lettura in Oggi e nello spazio dati · [tools](../tests/tools.cjs) |
| `storage_stats_card` | Verificato | Peso delle sezioni caricate in memoria, esclusi allegati e cifratura · [live](../tests/live.cjs) |

## Extra

| Riferimento | Stato | Implementazione o limite |
|---|---|---|
| `plus_content_page` | Verificato | Apertura della lettura e visualizzazione della soluzione nella demo · [tools](../tests/tools.cjs) |
| `attachment_action_buttons` | Verificato | Elenco allegati con origine, destinazioni di download e disattivazione offline · [tools](../tests/tools.cjs) |
| `attachment_field` | Verificato | Elenco degli allegati e nomi trattati come testo nel dettaglio · [sections](../tests/sections.cjs) |

## Impostazioni

| Riferimento | Stato | Implementazione o limite |
|---|---|---|
| `notification_settings_page` | Verificato | Scelta delle categorie di avviso e mantenimento dopo aggiornamento con registro simulato · [recent_upgrade.py](../tests/recent_upgrade.py) |
| `notification_settings_error_view` | Verificato | Avviso nativo quando le notifiche sono negate · [android_camera.py](../tests/android_camera.py) |
| `notification_settings_list` | Verificato | Sette categorie selezionabili nella demo · [demo-sections](../tests/demo-sections.cjs) |
| `notification_switch_card` | Verificato | Attivazione di una categoria demo e verifica dopo ricarica · [services](../tests/services.cjs) |
| `notification_system_disabled_banner` | Verificato | Banner e collegamento alle impostazioni Android con avvisi disattivati · [live](../tests/live.cjs) |
| `notification_type_tile` | Verificato | Attivazione di una categoria demo e verifica dopo ricarica · [services](../tests/services.cjs) |
| `settings_page` | Verificato | Anteprime disponibili, cambio tema e ritorno alle preferenze del registro · [live](../tests/live.cjs) |
| `theme_settings_page` | Verificato | Aspetto · caricamento delle anteprime e cambio tema testati |
| `theme_card` | Verificato | Aspetto · caricamento delle anteprime e cambio tema testati |

## Informative

| Riferimento | Stato | Implementazione o limite |
|---|---|---|
| `web_term_sheet` | Verificato | Pannello informativo sulle condizioni del portale, senza invio di consensi · [demo-sections](../tests/demo-sections.cjs) |
| `term_page` | Verificato | Consultazione delle condizioni della demo e persistenza della presa visione locale · [demo-sections](../tests/demo-sections.cjs) |
| `terms_manager_page` | Verificato | Consultazione delle condizioni della demo e persistenza della presa visione locale · [demo-sections](../tests/demo-sections.cjs) |

## Lezioni

| Riferimento | Stato | Implementazione o limite |
|---|---|---|
| `lesson_page` | Verificato | Ricerca di una lezione, apertura del dettaglio e riepilogo della materia · [live](../tests/live.cjs) |
| `lesson_modal` | Verificato | Ricerca di una lezione, apertura del dettaglio e riepilogo della materia · [live](../tests/live.cjs) |

## Libreria grafica · components

| Riferimento | Stato | Implementazione o limite |
|---|---|---|
| `app_bar` | Verificato | Navigazione della testata, accesso ad Account e ritorno · [live](../tests/live.cjs) |
| `gs_badge` | Verificato | Visualizzazione del voto con segno nel dettaglio della demo · [components](../tests/components.cjs) |
| `gs_chip` | Verificato | Selezione di un criterio, combinazione con la data e azzeramento · [sections](../tests/sections.cjs) |
| `gs_vote_badge` | Verificato | Visualizzazione del voto con segno nel dettaglio della demo · [components](../tests/components.cjs) |
| `gs_auth_provider_button` | Parziale | Accesso interno e rientro con [gestore simulato](../tests/android_identity.py). Da provare con SPID e CieID reali |
| `gs_button` | Verificato | Azzera filtri ripristina le righe nella vista corrente · [sections](../tests/sections.cjs) |
| `gs_fab` | Verificato | Ritorno a oggi e ripristino delle attività in Agenda · [live](../tests/live.cjs) |
| `gs_icon_button` | Verificato | Matita di modifica della Dashboard e apertura editor · [live](../tests/live.cjs) |
| `gs_date_strip` | Verificato | Oggi · navigazione giornaliera e apertura calendario |
| `gs_account_slider` | Verificato | Due schede profilo e apertura del catalogo degli allegati in Account · [tools](../tests/tools.cjs) |
| `gs_card` | Verificato | Schede dei promemoria e metadati degli allegati, con i valori del registro resi come testo · [tools](../tests/tools.cjs) |
| `gs_card_tile` | Verificato | Aggiunta, rimozione e ripristino dei riquadri dalla Dashboard · [live](../tests/live.cjs) |
| `gs_expandable_text` | Verificato | Oggi · espansione e chiusura di compiti lunghi |
| `gs_folder_card` | Verificato | Materiali · apertura e raggruppamento per docente |
| `gs_info_card` | Verificato | Schede dei promemoria e metadati degli allegati, con i valori del registro resi come testo · [tools](../tests/tools.cjs) |
| `gs_sub_info` | Verificato | Schede dei promemoria e metadati degli allegati, con i valori del registro resi come testo · [tools](../tests/tools.cjs) |
| `gs_dialog` | Verificato | Descrizione nel pannello e chiusura del dettaglio su 13 elenchi · [sections](../tests/sections.cjs) |
| `gs_loader` | Verificato | Indicatore testuale presente durante la lettura e rimosso al termine · [sections](../tests/sections.cjs) |
| `gs_progress_dialog` | Parziale | Conferma e annullamento provati con un allegato simulato. Avanzamento, salvataggio e apertura di un documento reale da verificare |
| `gs_refresh_indicator` | Verificato | Indicatore e conferma di aggiornamento nella simulazione |
| `gs_snackbar` | Verificato | Indicatore e conferma di aggiornamento nella simulazione |
| `gs_radio` | Verificato | Aspetto e Bacheca · controlli verificati |
| `gs_switch` | Verificato | Aspetto e Bacheca · controlli verificati |
| `gs_field_toolbar` | Verificato | E-mail nella demo con barra di inserimento e controllo di validità prima di proseguire · [tools](../tests/tools.cjs) |
| `gs_otp_sheet` | Esterno | Aiuto per l’accesso nella beta. Verifiche e modifiche dei dati di accesso sul sito ufficiale |
| `gs_reactive_checkbox_list` | Verificato | Selezione di un criterio, combinazione con la data e azzeramento · [sections](../tests/sections.cjs) |
| `gs_reactive_date_time_picker` | Verificato | Scelta di data e ora nel giorno del promemoria e selettore del mese in Agenda · [tools](../tests/tools.cjs) |
| `gs_reactive_dropdown` | Verificato | Ricerca testuale e selettori di tipo e materia con risultati filtrati · [live](../tests/live.cjs) |
| `gs_reactive_email_field` | Verificato | E-mail nella demo con barra di inserimento e controllo di validità prima di proseguire · [tools](../tests/tools.cjs) |
| `gs_reactive_password_field` | Esterno | Aiuto per l’accesso nella beta. Verifiche e modifiche dei dati di accesso sul sito ufficiale |
| `gs_reactive_text_field` | Verificato | Ricerca testuale e selettori di tipo e materia con risultati filtrati · [live](../tests/live.cjs) |
| `gs_bottom_sheet` | Verificato | Pannelli · apertura e chiusura anche con trascinamento |
| `gs_page_layout` | Verificato | Controllo della larghezza durante la navigazione su 149 percorsi demo a 320, 390 e 430 pixel · [services](../tests/services.cjs) |
| `gs_frosted_nav_bar` | Verificato | Indicatore allineato alla scheda attiva dopo cinque cambi con e senza movimento · [components](../tests/components.cjs) |
| `gs_frosted_nav_bar_geometry` | Verificato | Indicatore allineato alla scheda attiva dopo cinque cambi con e senza movimento · [components](../tests/components.cjs) |
| `gs_frosted_nav_bar_motion` | Verificato | Sfocatura, estensione transitoria della capsula, arrivo sulla scheda e movimento ridotto · [motion](../tests/motion.cjs) |
| `gs_frosted_nav_bar_style` | Verificato | Sfocatura, estensione transitoria della capsula, arrivo sulla scheda e movimento ridotto · [motion](../tests/motion.cjs) |
| `gs_frosted_nav_capsule` | Verificato | Indicatore allineato alla scheda attiva dopo cinque cambi con e senza movimento · [components](../tests/components.cjs) |
| `gs_frosted_nav_icon_row` | Verificato | Quattro voci e indicatore attivo verificati |
| `gs_frosted_nav_jelly` | Verificato | Sfocatura, estensione transitoria della capsula, arrivo sulla scheda e movimento ridotto · [motion](../tests/motion.cjs) |
| `gs_frosted_nav_pill` | Verificato | Indicatore allineato alla scheda attiva dopo cinque cambi con e senza movimento · [components](../tests/components.cjs) |
| `gs_frosted_nav_spring` | Verificato | Sfocatura, estensione transitoria della capsula, arrivo sulla scheda e movimento ridotto · [motion](../tests/motion.cjs) |
| `gs_nav_bar_item` | Verificato | Quattro voci e indicatore attivo verificati |
| `gs_tab_bar` | Verificato | Funzioni e schede · navigazione verificata |
| `gs_icon_tile` | Verificato | Funzioni e schede · navigazione verificata |
| `gs_tile_card` | Verificato | Aggiunta, rimozione e ripristino dei riquadri dalla Dashboard · [live](../tests/live.cjs) |
| `gs_tile_empty_state` | Verificato | Stato senza colloqui distinto da lettura parziale · [live](../tests/live.cjs) |
| `gs_tile_loading` | Verificato | Segnaposto durante la lettura in Oggi e nello spazio dati · [tools](../tests/tools.cjs) |

## Libreria grafica · foundation

| Riferimento | Stato | Implementazione o limite |
|---|---|---|
| `gs_color_palette` | Verificato | Valori attivi per i due temi, colori di stato e spaziatura compatta a 320 pixel · [motion](../tests/motion.cjs) |
| `gs_colors` | Verificato | Valori attivi per i due temi, colori di stato e spaziatura compatta a 320 pixel · [motion](../tests/motion.cjs) |
| `gs_context_extensions` | Verificato | Contesto condiviso per lingua, tema, larghezza ridotta e animazioni · [motion](../tests/motion.cjs) |
| `gs_render_budget` | Verificato | Elenco di 85 allegati in blocchi di massimo 30 elementi con limite temporale per fotogramma · [tools](../tests/tools.cjs) |
| `gs_spacing` | Verificato | Valori attivi per i due temi, colori di stato e spaziatura compatta a 320 pixel · [motion](../tests/motion.cjs) |
| `gs_status_colors` | Verificato | Valori attivi per i due temi, colori di stato e spaziatura compatta a 320 pixel · [motion](../tests/motion.cjs) |
| `gs_glyph_icon` | Parziale | 59 associazioni controllate tra font e codici nel pacchetto con [catalog.py](../tests/catalog.py). Corrispondenza visiva da confermare |
| `gs_localizations` | Parziale | Catalogo italiano e inglese per gli strumenti locali. Manca la traduzione integrale del registro |
| `gs_localizations_en` | Parziale | Catalogo italiano e inglese per gli strumenti locali. Manca la traduzione integrale del registro |
| `gs_localizations_it` | Verificato | Testi italiani dei nuovi controlli e cambio lingua nella demo · [tools](../tests/tools.cjs) |

## Libreria grafica · theme

| Riferimento | Stato | Implementazione o limite |
|---|---|---|
| `gs_color_extension` | Verificato | Valori attivi per i due temi, colori di stato e spaziatura compatta a 320 pixel · [motion](../tests/motion.cjs) |
| `gs_theme` | Verificato | Passaggio al tema scuro e ripristino del tema iniziale · [live](../tests/live.cjs) |

## Mensa

| Riferimento | Stato | Implementazione o limite |
|---|---|---|
| `canteen_page` | Parziale | Calendario, menù, saldo e stato nella demo. Dati mensa e documenti ufficiali non integrati |
| `canteen_service_tab_page` | Parziale | Calendario, menù, saldo e stato nella demo. Dati mensa e documenti ufficiali non integrati |
| `canteen_booking_phase_extensions` | Verificato | Banner della mensa dimostrativa per prenotazioni aperte e chiuse · [tools](../tests/tools.cjs) |
| `canteen_meal_status_extensions` | Verificato | Stato chiuso e prenotato e apertura della legenda nella demo · [demo-sections](../tests/demo-sections.cjs) |
| `canteen_day_sheet` | Verificato | Pannello della giornata con portate, note e prenotazioni chiuse nella demo · [demo-sections](../tests/demo-sections.cjs) |
| `canteen_file_menu_note_sheet` | Verificato | Pannello della giornata con portate, note e prenotazioni chiuse nella demo · [demo-sections](../tests/demo-sections.cjs) |
| `canteen_legend_sheet` | Verificato | Stato chiuso e prenotato e apertura della legenda nella demo · [demo-sections](../tests/demo-sections.cjs) |
| `canteen_balances_section` | Verificato | Riepilogo del mese e saldo dopo prenotazione e annullamento locali · [services](../tests/services.cjs) |
| `canteen_booking_time_banner` | Verificato | Banner della mensa dimostrativa per prenotazioni aperte e chiuse · [tools](../tests/tools.cjs) |
| `canteen_file_menu_card` | Parziale | Calendario, menù, saldo e stato nella demo. Dati mensa e documenti ufficiali non integrati |
| `canteen_month_calendar` | Verificato | Calendario demo con passaggio fra ottobre e novembre e selezione del giorno · [demo-sections](../tests/demo-sections.cjs) |
| `canteen_month_summary` | Verificato | Riepilogo del mese e saldo dopo prenotazione e annullamento locali · [services](../tests/services.cjs) |
| `canteen_period_navigator` | Verificato | Calendario demo con passaggio fra ottobre e novembre e selezione del giorno · [demo-sections](../tests/demo-sections.cjs) |
| `canteen_week_days` | Verificato | Calendario demo con passaggio fra ottobre e novembre e selezione del giorno · [demo-sections](../tests/demo-sections.cjs) |

## Migrazione

| Riferimento | Stato | Implementazione o limite |
|---|---|---|
| `dismissal_faq_page` | Verificato | Passaggio dalla presentazione dei due profili demo alle risposte espandibili · [demo-sections](../tests/demo-sections.cjs) |
| `dismissal_page` | Verificato | Passaggio dalla presentazione dei due profili demo alle risposte espandibili · [demo-sections](../tests/demo-sections.cjs) |

## Note

| Riferimento | Stato | Implementazione o limite |
|---|---|---|
| `annotations_page` | Verificato | Passaggio fra le schede e separazione dei rispettivi eventi · [live](../tests/live.cjs) |
| `disciplinary_page` | Verificato | Passaggio fra le schede e separazione dei rispettivi eventi · [live](../tests/live.cjs) |
| `main_notes_page` | Verificato | Passaggio fra le schede e separazione dei rispettivi eventi · [live](../tests/live.cjs) |
| `notes_modal` | Verificato | Lettura separata dei dettagli di annotazioni e note disciplinari · [sections](../tests/sections.cjs) |
| `note_item` | Verificato | Lettura separata dei dettagli di annotazioni e note disciplinari · [sections](../tests/sections.cjs) |

## Oggi e Dashboard

| Riferimento | Stato | Implementazione o limite |
|---|---|---|
| `absence_section` | Verificato | Sezioni giornaliere con selezione e ripristino della vista completa · [live](../tests/live.cjs) |
| `agenda_section` | Verificato | Sezioni giornaliere con selezione e ripristino della vista completa · [live](../tests/live.cjs) |
| `grade_section` | Verificato | Apertura delle ultime valutazioni e dati del periodo · [live](../tests/live.cjs) |
| `homework_section` | Verificato | Sezioni giornaliere con selezione e ripristino della vista completa · [live](../tests/live.cjs) |
| `lesson_section` | Verificato | Sezioni giornaliere con selezione e ripristino della vista completa · [live](../tests/live.cjs) |
| `note_section` | Verificato | Sezioni giornaliere con selezione e ripristino della vista completa · [live](../tests/live.cjs) |
| `plus_content_item` | Verificato | Salvataggio di una lettura e recupero dai preferiti nella demo · [services](../tests/services.cjs) |
| `plus_section` | Verificato | Salvataggio di una lettura e recupero dai preferiti nella demo · [services](../tests/services.cjs) |
| `dasboard_shimmer` | Verificato | Segnaposto durante la lettura in Oggi e nello spazio dati · [tools](../tests/tools.cjs) |
| `dashboard_content` | Verificato | Cambio giorno, selezione attività e navigazione fra le quattro destinazioni · [live](../tests/live.cjs) |
| `dashboard_page` | Verificato | Cambio giorno, selezione attività e navigazione fra le quattro destinazioni · [live](../tests/live.cjs) |
| `absence_item_dashboard` | Verificato | Selezione del giorno, scorrimento oltre il mese e assenza giornaliera nella demo · [ui](../tests/ui.cjs) |
| `add_content_button` | Verificato | Promemoria di sessione in Oggi con data, ora, rimozione e isolamento al cambio profilo · [tools](../tests/tools.cjs) |
| `logo_dashboard` | Parziale | Marchio della beta nella testata, differente dal marchio ufficiale |
| `home_page` | Verificato | Cambio giorno, selezione attività e navigazione fra le quattro destinazioni · [live](../tests/live.cjs) |
| `hub_page` | Verificato | Funzioni · 13 accessi nella demo e nel registro |
| `svg_icon_tile` | Verificato | Funzioni · 13 accessi nella demo e nel registro |
| `notification_handler` | Verificato | Notifica generata dalla sincronizzazione in background con dati di prova · [android.py](../tests/android.py) |
| `registry_page` | Verificato | Composizione dei 12 riquadri, ordine e cambio profilo · [dashboard](../tests/dashboard.cjs) |
| `absence_summary_tile_renderer` | Verificato | Riepilogo assenze verificato nel registro |
| `grades_average_tile_renderer` | Verificato | Dashboard · riepilogo, media e apertura voto verificati con dati simulati |
| `grades_list_tile_renderer` | Verificato | Espansione degli altri tre voti dopo i primi quattro · [dashboard](../tests/dashboard.cjs) |
| `grades_preview_tile_renderer` | Verificato | Dashboard · riepilogo, media e apertura voto verificati con dati simulati |
| `grading_meetings_tile_renderer` | Parziale | Riquadro con i documenti disponibili. Esiti strutturati degli scrutini non disponibili |
| `homeworks_tile_renderer` | Verificato | Dashboard · aggiunta di Compiti in scadenza verificata |
| `meetings_tile_renderer` | Verificato | Riquadro con prossimi colloqui e distinzione del tipo sulla nuova lettura · [tools](../tests/tools.cjs) |
| `registry_refreshable_tile_state` | Parziale | Aggiornamento del registro intero. I riquadri non dispongono di una richiesta indipendente |
| `registry_tile_context` | Verificato | Composizione dei 12 riquadri, ordine e cambio profilo · [dashboard](../tests/dashboard.cjs) |
| `subject_averages_tile_renderer` | Verificato | Griglia delle medie e apertura della materia selezionata · [dashboard](../tests/dashboard.cjs) |
| `tile_renderer_factory` | Verificato | Composizione dei 12 riquadri, ordine e cambio profilo · [dashboard](../tests/dashboard.cjs) |
| `booked_individual_talk_card` | Parziale | Scheda demo con tipo, materia, data e ora. Stato di prenotazione reale non confermato |
| `booked_overall_talk_card` | Verificato | Colloquio generale prenotato nella demo visibile nel Registro · [services](../tests/services.cjs) |
| `draggable_tile_card` | Verificato | Trascinamento, annullamento e ripristino dell’ordine · [dashboard](../tests/dashboard.cjs) |
| `next_booked_talks_widget` | Verificato | Colloquio generale prenotato nella demo visibile nel Registro · [services](../tests/services.cjs) |
| `registry_grade_item` | Verificato | Dashboard · riepilogo, media e apertura voto verificati con dati simulati |
| `registry_grid` | Verificato | Composizione dei 12 riquadri, ordine e cambio profilo · [dashboard](../tests/dashboard.cjs) |
| `registry_grid_builder` | Verificato | Composizione dei 12 riquadri, ordine e cambio profilo · [dashboard](../tests/dashboard.cjs) |
| `registry_grid_config` | Verificato | Dashboard · ordine, rimozione, aggiunta e ripristino in tests/live.cjs |
| `registry_tutorial` | Verificato | Guida espandibile a scorciatoie, rimozione, ripristino e salvataggio · [dashboard](../tests/dashboard.cjs) |
| `remove_badge` | Verificato | Dashboard · ordine, rimozione, aggiunta e ripristino in tests/live.cjs |
| `tile_catalog_sheet` | Verificato | Dashboard · ordine, rimozione, aggiunta e ripristino in tests/live.cjs |
| `wobble_animation` | Verificato | Oscillazione iniziale delle schede nell’editor ed esclusione con movimento ridotto · [motion](../tests/motion.cjs) |
| `shortcut_tile_config` | Verificato | Scorciatoie selezionabili e separate per spazio profilo · [dashboard](../tests/dashboard.cjs) |

## PagoOnline

| Riferimento | Stato | Implementazione o limite |
|---|---|---|
| `pagonline_page` | Parziale | Avviso, riepilogo, simulazione e ricevuta demo. Pagamento vero sul portale |
| `payment_detail_page` | Verificato | Scadenza, importo e versamento parziale nel dettaglio · [sections](../tests/sections.cjs) |
| `payments_section_page` | Verificato | Tre schede con versamenti parziali mantenuti nelle scadenze · [live](../tests/live.cjs) |
| `payment_widget` | Verificato | Scadenza, importo e versamento parziale nel dettaglio · [sections](../tests/sections.cjs) |
| `scuola_pay_warning_modal` | Verificato | Conferma informativa prima del pagamento simulato · [services](../tests/services.cjs) |

## Progettazione

| Riferimento | Stato | Implementazione o limite |
|---|---|---|
| `pls_documents_page` | Verificato | Spostamento di un documento demo da Firme a Documenti dopo la simulazione · [services](../tests/services.cjs) |
| `pls_page` | Parziale | Documenti e firma dimostrativi. Nessuna firma valida viene inviata alla scuola |
| `pls_document_card` | Verificato | Spostamento di un documento demo da Firme a Documenti dopo la simulazione · [services](../tests/services.cjs) |

## Valutazioni

| Riferimento | Stato | Implementazione o limite |
|---|---|---|
| `average_tab_page` | Verificato | Media per materia e periodo, aggiornamento e ritorno alla griglia · [live](../tests/live.cjs) |
| `grades_tab_page` | Verificato | Filtro per periodo, apertura del voto e media indicativa · [live](../tests/live.cjs) |
| `overview_grades_page` | Verificato | Filtro per periodo, apertura del voto e media indicativa · [live](../tests/live.cjs) |
| `subject_grades_page` | Verificato | Media per materia e periodo, aggiornamento e ritorno alla griglia · [live](../tests/live.cjs) |
| `subject_grades_tab_page` | Verificato | Media per materia e periodo, aggiornamento e ritorno alla griglia · [live](../tests/live.cjs) |
| `average_item` | Verificato | Media per materia e periodo, aggiornamento e ritorno alla griglia · [live](../tests/live.cjs) |
| `average_period_grade_detail_widget` | Verificato | Media per materia e periodo, aggiornamento e ritorno alla griglia · [live](../tests/live.cjs) |
| `grade_item` | Verificato | Filtro per periodo, apertura del voto e media indicativa · [live](../tests/live.cjs) |
| `overview_grades_detail_widget` | Verificato | Filtro per periodo, apertura del voto e media indicativa · [live](../tests/live.cjs) |
| `stroke_text_linear_percent_indicator` | Parziale | Barra del voto in decimi e valore numerico. Contorno del testo da confrontare |
