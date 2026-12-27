# Checklist grafica · ClasseViva+ 0.9.50

Registro di lavoro per la build Android 7402. Comprende 208 nomi UI di ClasseViva e 60 della libreria grafica ricavati dall’[archivio REA](inventario-7402.md). I nomi sono identificatori di file, inclusi helper e comportamenti. Non rappresentano 268 pagine indipendenti.

| Stato | Numero | Significato |
|---|---:|---|
| Verificato | 31 | La funzione indicata nella riga è stata implementata e provata nella beta. |
| Parziale | 195 | Esiste un equivalente limitato, condiviso, simulato o ancora da confrontare. |
| Mancante | 17 | Nessun equivalente specifico confermato. |
| Esterno | 25 | La beta rimanda l’operazione al servizio ufficiale. |

Le verifiche riguardano il comportamento specificato, con dati simulati. Non certificano la corrispondenza pixel per pixel, i tempi delle animazioni o le operazioni scolastiche reali. I risultati non vanno convertiti in una percentuale di somiglianza.

## Come aggiornare la checklist

Ogni identificatore compare una volta, senza il suffisso .dart. Per aggiornare una riga, indicare la funzione effettivamente controllata e la prova. I controlli principali sono [registro interno](../tests/live.cjs), [componenti](../tests/components.cjs), [demo](../tests/ui.cjs), [servizi](../tests/services.cjs), [destinazioni](../tests/parity.cjs) e [Android](../tests/android.py). Il [controllo dell’inventario](../tests/checklist.cjs) verifica nomi e conteggi senza gli APK originali.

## Accesso

| Riferimento | Stato | Implementazione o limite |
|---|---|---|
| `check_password_page` | Esterno | Recupero e verifica demandati al portale |
| `mail_sent_check_password_page` | Esterno | Recupero e verifica demandati al portale |
| `no_mail_check_password_page` | Esterno | Recupero e verifica demandati al portale |
| `no_phone_check_password_page` | Esterno | Recupero e verifica demandati al portale |
| `onboarding_check_password_page` | Esterno | Recupero e verifica demandati al portale |
| `select_mail_check_password_page` | Esterno | Recupero e verifica demandati al portale |
| `select_phone_check_password_page` | Esterno | Recupero e verifica demandati al portale |
| `update_password_check_password_page` | Esterno | Recupero e verifica demandati al portale |

## Account

| Riferimento | Stato | Implementazione o limite |
|---|---|---|
| `account_page` | Parziale | Profili locali e opzioni, badge dimostrativo |
| `associate_email_page` | Esterno | Accesso e recupero tramite il portale ufficiale |
| `badge_page` | Parziale | Profili locali e opzioni, badge dimostrativo |
| `barcode_fullscreen_page` | Parziale | Profili locali e opzioni, badge dimostrativo |
| `forgot_password_page` | Esterno | Accesso e recupero tramite il portale ufficiale |
| `forgot_password_web_page` | Esterno | Accesso e recupero tramite il portale ufficiale |
| `privacy_page` | Parziale | Profili locali e opzioni, badge dimostrativo |
| `login_page` | Esterno | Accesso e recupero tramite il portale ufficiale |
| `choice_account_sheet` | Parziale | Profili locali e opzioni, badge dimostrativo |
| `terms_widget` | Parziale | Profili locali e opzioni, badge dimostrativo |

## Altre viste

| Riferimento | Stato | Implementazione o limite |
|---|---|---|
| `agenda_page` | Parziale | Agenda · calendario e sequenza per giorno, su un solo mese caricato |
| `agenda_search_page` | Parziale | Agenda · calendario e sequenza per giorno, su un solo mese caricato |
| `agenda_filter_picker_sheet` | Verificato | Agenda · scelta della materia in un pannello e filtro combinato per attività |
| `filter_by_section_widget` | Verificato | Agenda · scelta della materia in un pannello e filtro combinato per attività |
| `authenticated_wrapper_page` | Parziale | Sessione interna con eventuale copia offline |
| `camera_barcode` | Parziale | Lettura locale da foto o immagine, non continua |
| `qr_scanner_overlay_shape` | Mancante | Manca il mirino in tempo reale |
| `camera_page` | Parziale | Lettura locale da foto o immagine, non continua |
| `dynamic_splash_screen` | Parziale | Animazione di avvio della demo, tempi non certificati |
| `extra_page` | Parziale | Illustrazione originale e menu della beta |
| `grading_meetings_page` | Esterno | Esiti ufficiali secondo disponibilità della scuola |
| `updater_page` | Parziale | Informazioni sulla versione, aggiornamento manuale |
| `webview_page` | Parziale | Accesso Web separato |
| `received_message` | Mancante | Manca la conversazione completa con editor |
| `sent_message` | Mancante | Manca la conversazione completa con editor |
| `files_dialog` | Parziale | Download e selezione demandati in parte ad Android |
| `description_item` | Parziale | Riga con titolo e descrizione nei dettagli |
| `homework_detail_card` | Parziale | Dettaglio del compito in un pannello condiviso |
| `homework_list_item` | Parziale | Elenco e stato ricevuto, senza invio delle modifiche |
| `lesson_item` | Parziale | Riga lezione e riepilogo della materia |
| `file_manager_image_modal` | Mancante | Manca il visualizzatore immagini dedicato |
| `grade_skill_card` | Mancante | Manca una scheda dedicata alle competenze |
| `grades_modal` | Verificato | Dettaglio voto con peso e media indicativa del periodo |
| `brand_logo_version_widget` | Parziale | Numero versione della beta nelle impostazioni |
| `download_generic_dialog` | Parziale | Download e selezione demandati in parte ad Android |
| `file_opener_handler_widget` | Parziale | Download e selezione demandati in parte ad Android |
| `lifecycle_detector` | Parziale | Gestione condivisa tramite Activity, WebView e componenti CSS |
| `mixin_basic_system_feedback` | Parziale | Gestione condivisa tramite Activity, WebView e componenti CSS |
| `mixin_modal_system_file_picker` | Parziale | Download e selezione demandati in parte ad Android |
| `preparation_widget` | Parziale | Gestione condivisa tramite Activity, WebView e componenti CSS |
| `refresh_success_snack` | Verificato | Conferma visiva dopo una lettura completa simulata |
| `selectable_animated_card_wrapper` | Parziale | Gestione condivisa tramite Activity, WebView e componenti CSS |
| `splash_screen_loading` | Parziale | Animazione di avvio della demo, tempi non certificati |
| `text_toolbar_button_items` | Mancante | Manca la conversazione completa con editor |
| `day_timeline` | Parziale | Oggi e Agenda · stati vuoti distinti dalle letture incomplete |
| `day_timeline_layout` | Parziale | Oggi e Agenda · stati vuoti distinti dalle letture incomplete |
| `empty_today_tile` | Parziale | Oggi e Agenda · stati vuoti distinti dalle letture incomplete |

## Assenze

| Riferimento | Stato | Implementazione o limite |
|---|---|---|
| `absence_justify_page` | Esterno | Giustificazioni reali sul portale, simulazione nella demo |
| `absence_justify_tab_page` | Esterno | Giustificazioni reali sul portale, simulazione nella demo |
| `absences_page` | Parziale | Eventi e statistiche, stato delle giustificazioni parziale |
| `absences_tab_page` | Parziale | Eventi e statistiche, stato delle giustificazioni parziale |
| `statistics_tab_page` | Verificato | Assenze · 12 mesi con indicatore per giorno |
| `absence_daily_stats_widget` | Parziale | Eventi e statistiche, stato delle giustificazioni parziale |
| `absence_denied_widget` | Mancante | Stato di rifiuto dedicato non verificato |
| `absence_justified_widget` | Parziale | Eventi e statistiche, stato delle giustificazioni parziale |
| `absence_justify_tile` | Esterno | Giustificazioni reali sul portale, simulazione nella demo |
| `absence_month_card` | Verificato | Assenze · 12 mesi con indicatore per giorno |
| `absence_tile` | Parziale | Eventi e statistiche, stato delle giustificazioni parziale |
| `absence_to_justified_widget` | Parziale | Eventi e statistiche, stato delle giustificazioni parziale |

## Bacheca

| Riferimento | Stato | Implementazione o limite |
|---|---|---|
| `noticeboard_details_page` | Parziale | Elenco, ricerca e dettaglio in lettura |
| `noticeboard_page` | Parziale | Elenco, ricerca e dettaglio in lettura |
| `noticeboard_search` | Parziale | Elenco, ricerca e dettaglio in lettura |
| `noticeboard_widget` | Parziale | Elenco, ricerca e dettaglio in lettura |

## Bacheca evoluta

| Riferimento | Stato | Implementazione o limite |
|---|---|---|
| `communication_details_page` | Parziale | Simulazione con dati di esempio |
| `communication_search` | Parziale | Simulazione con dati di esempio |
| `noticeboard_advanced_page` | Parziale | Simulazione con dati di esempio |
| `attachment_card` | Parziale | Simulazione con dati di esempio |
| `communication_item` | Parziale | Simulazione con dati di esempio |
| `custom_toggle_button` | Parziale | Simulazione con dati di esempio |
| `text_answer_card` | Parziale | Simulazione con dati di esempio |

## Bacheca ministeriale

| Riferimento | Stato | Implementazione o limite |
|---|---|---|
| `government_communication_details_page` | Esterno | Consultazione reale sul portale |
| `noticeboard_ministerial_page` | Esterno | Consultazione reale sul portale |
| `government_communication_item` | Esterno | Consultazione reale sul portale |

## Colloqui

| Riferimento | Stato | Implementazione o limite |
|---|---|---|
| `individual_talks_page` | Parziale | Consultazione e prenotazioni simulate nella demo |
| `meetings_page` | Parziale | Consultazione e prenotazioni simulate nella demo |
| `meetings_result_dialog` | Parziale | Consultazione e prenotazioni simulate nella demo |
| `booking_individual_talks_modal` | Esterno | Prenotazioni reali sul portale |
| `booking_overall_talks_modal` | Esterno | Prenotazioni reali sul portale |
| `individual_booked_talk_modal` | Parziale | Consultazione e prenotazioni simulate nella demo |
| `overall_booked_talk_modal` | Parziale | Consultazione e prenotazioni simulate nella demo |
| `overall_talks_page` | Parziale | Consultazione e prenotazioni simulate nella demo |
| `horizontal_month_selector_widget` | Parziale | Consultazione e prenotazioni simulate nella demo |
| `meetings_item` | Parziale | Consultazione e prenotazioni simulate nella demo |
| `teacher_notice_widget` | Parziale | Consultazione e prenotazioni simulate nella demo |

## Compiti e materiali

| Riferimento | Stato | Implementazione o limite |
|---|---|---|
| `didactic_tab_page` | Parziale | Liste, filtri, cartelle e allegati disponibili |
| `didactic_view` | Parziale | Liste, filtri, cartelle e allegati disponibili |
| `didactic_text_modal` | Parziale | Liste, filtri, cartelle e allegati disponibili |
| `didactic_folder_card` | Parziale | Liste, filtri, cartelle e allegati disponibili |
| `didactic_tile` | Parziale | Liste, filtri, cartelle e allegati disponibili |
| `homework_detail_page` | Parziale | Liste, filtri, cartelle e allegati disponibili |
| `homework_tab_page` | Parziale | Liste, filtri, cartelle e allegati disponibili |
| `file_list_tile` | Parziale | Liste, filtri, cartelle e allegati disponibili |
| `homework_filters_widget` | Parziale | Liste, filtri, cartelle e allegati disponibili |
| `homework_marked_done_listener` | Esterno | Stato ricevuto nel registro, modifica solo nella demo |
| `homework_subject_picker_modal` | Verificato | Compiti · selezione materia con conferma |
| `materials_homework_page` | Parziale | Liste, filtri, cartelle e allegati disponibili |

## Dati e spazio

| Riferimento | Stato | Implementazione o limite |
|---|---|---|
| `data_space_page` | Parziale | Demo e gestione della copia offline |
| `file_system_list` | Parziale | Demo e gestione della copia offline |
| `storage_card` | Parziale | Demo e gestione della copia offline |
| `storage_shimmer` | Parziale | Demo e gestione della copia offline |
| `storage_stats_card` | Parziale | Demo e gestione della copia offline |

## Extra

| Riferimento | Stato | Implementazione o limite |
|---|---|---|
| `plus_content_page` | Parziale | Letture e allegati dimostrativi |
| `attachment_action_buttons` | Parziale | Letture e allegati dimostrativi |
| `attachment_field` | Parziale | Letture e allegati dimostrativi |

## Impostazioni

| Riferimento | Stato | Implementazione o limite |
|---|---|---|
| `notification_settings_page` | Parziale | Preferenze della beta e avvisi locali |
| `notification_settings_error_view` | Mancante | Manca una schermata di errore dedicata |
| `notification_settings_list` | Parziale | Preferenze della beta e avvisi locali |
| `notification_switch_card` | Parziale | Preferenze della beta e avvisi locali |
| `notification_system_disabled_banner` | Parziale | Avviso testuale nelle impostazioni di sincronizzazione |
| `notification_type_tile` | Parziale | Preferenze della beta e avvisi locali |
| `settings_page` | Parziale | Preferenze della beta e avvisi locali |
| `theme_settings_page` | Verificato | Aspetto · caricamento delle anteprime e cambio tema testati |
| `theme_card` | Verificato | Aspetto · caricamento delle anteprime e cambio tema testati |

## Informative

| Riferimento | Stato | Implementazione o limite |
|---|---|---|
| `web_term_sheet` | Parziale | Testi della beta, senza accettazione per il servizio ufficiale |
| `term_page` | Parziale | Testi della beta, senza accettazione per il servizio ufficiale |
| `terms_manager_page` | Parziale | Testi della beta, senza accettazione per il servizio ufficiale |

## Lezioni

| Riferimento | Stato | Implementazione o limite |
|---|---|---|
| `lesson_page` | Parziale | Lista, ricerca e riepilogo della materia |
| `lesson_modal` | Parziale | Lista, ricerca e riepilogo della materia |

## Libreria grafica · components

| Riferimento | Stato | Implementazione o limite |
|---|---|---|
| `app_bar` | Parziale | Componente Web equivalente nella beta, comportamento esatto non verificato |
| `gs_badge` | Parziale | Badge per voti e assenze con colori adattati |
| `gs_chip` | Parziale | Componente Web equivalente nella beta, comportamento esatto non verificato |
| `gs_vote_badge` | Parziale | Badge per voti e assenze con colori adattati |
| `gs_auth_provider_button` | Esterno | Autenticazione demandata al portale ufficiale |
| `gs_button` | Parziale | Componente Web equivalente nella beta, comportamento esatto non verificato |
| `gs_fab` | Parziale | Agenda · pulsante per tornare a oggi |
| `gs_icon_button` | Parziale | Componente Web equivalente nella beta, comportamento esatto non verificato |
| `gs_date_strip` | Verificato | Oggi · navigazione giornaliera e apertura calendario |
| `gs_account_slider` | Parziale | Account · schede per i due profili disponibili |
| `gs_card` | Parziale | Componente Web equivalente nella beta, comportamento esatto non verificato |
| `gs_card_tile` | Parziale | Componente Web equivalente nella beta, comportamento esatto non verificato |
| `gs_expandable_text` | Verificato | Oggi · espansione e chiusura di compiti lunghi |
| `gs_folder_card` | Verificato | Materiali · apertura e raggruppamento per docente |
| `gs_info_card` | Parziale | Componente Web equivalente nella beta, comportamento esatto non verificato |
| `gs_sub_info` | Parziale | Componente Web equivalente nella beta, comportamento esatto non verificato |
| `gs_dialog` | Parziale | Componente Web equivalente nella beta, comportamento esatto non verificato |
| `gs_loader` | Parziale | Componente Web equivalente nella beta, comportamento esatto non verificato |
| `gs_progress_dialog` | Parziale | Componente Web equivalente nella beta, comportamento esatto non verificato |
| `gs_refresh_indicator` | Verificato | Indicatore e conferma di aggiornamento nella simulazione |
| `gs_snackbar` | Verificato | Indicatore e conferma di aggiornamento nella simulazione |
| `gs_radio` | Verificato | Aspetto e Bacheca · controlli verificati |
| `gs_switch` | Verificato | Aspetto e Bacheca · controlli verificati |
| `gs_field_toolbar` | Mancante | Nessun equivalente specifico verificato |
| `gs_otp_sheet` | Esterno | Autenticazione demandata al portale ufficiale |
| `gs_reactive_checkbox_list` | Parziale | Componente Web equivalente nella beta, comportamento esatto non verificato |
| `gs_reactive_date_time_picker` | Parziale | Selettore di data limitato alla finestra caricata |
| `gs_reactive_dropdown` | Parziale | Componente Web equivalente nella beta, comportamento esatto non verificato |
| `gs_reactive_email_field` | Mancante | Nessun equivalente specifico verificato |
| `gs_reactive_password_field` | Esterno | Autenticazione demandata al portale ufficiale |
| `gs_reactive_text_field` | Parziale | Componente Web equivalente nella beta, comportamento esatto non verificato |
| `gs_bottom_sheet` | Verificato | Pannelli · apertura e chiusura anche con trascinamento |
| `gs_page_layout` | Parziale | Componente Web equivalente nella beta, comportamento esatto non verificato |
| `gs_frosted_nav_bar` | Parziale | Componente Web equivalente nella beta, comportamento esatto non verificato |
| `gs_frosted_nav_bar_geometry` | Parziale | Componente Web equivalente nella beta, comportamento esatto non verificato |
| `gs_frosted_nav_bar_motion` | Parziale | Componente Web equivalente nella beta, comportamento esatto non verificato |
| `gs_frosted_nav_bar_style` | Parziale | Componente Web equivalente nella beta, comportamento esatto non verificato |
| `gs_frosted_nav_capsule` | Parziale | Componente Web equivalente nella beta, comportamento esatto non verificato |
| `gs_frosted_nav_icon_row` | Verificato | Quattro voci e indicatore attivo verificati |
| `gs_frosted_nav_jelly` | Parziale | Componente Web equivalente nella beta, comportamento esatto non verificato |
| `gs_frosted_nav_pill` | Parziale | Componente Web equivalente nella beta, comportamento esatto non verificato |
| `gs_frosted_nav_spring` | Parziale | Componente Web equivalente nella beta, comportamento esatto non verificato |
| `gs_nav_bar_item` | Verificato | Quattro voci e indicatore attivo verificati |
| `gs_tab_bar` | Verificato | Funzioni e schede · navigazione verificata |
| `gs_icon_tile` | Verificato | Funzioni e schede · navigazione verificata |
| `gs_tile_card` | Parziale | Componente Web equivalente nella beta, comportamento esatto non verificato |
| `gs_tile_empty_state` | Parziale | Componente Web equivalente nella beta, comportamento esatto non verificato |
| `gs_tile_loading` | Mancante | Nessun equivalente specifico verificato |

## Libreria grafica · foundation

| Riferimento | Stato | Implementazione o limite |
|---|---|---|
| `gs_color_palette` | Parziale | Componente Web equivalente nella beta, comportamento esatto non verificato |
| `gs_colors` | Parziale | Componente Web equivalente nella beta, comportamento esatto non verificato |
| `gs_context_extensions` | Mancante | Nessun equivalente specifico verificato |
| `gs_render_budget` | Mancante | Nessun equivalente specifico verificato |
| `gs_spacing` | Parziale | Componente Web equivalente nella beta, comportamento esatto non verificato |
| `gs_status_colors` | Parziale | Componente Web equivalente nella beta, comportamento esatto non verificato |
| `gs_glyph_icon` | Parziale | Glifi verificati nel catalogo, associazione visiva |
| `gs_localizations` | Parziale | Interfaccia italiana, senza catalogo multilingue |
| `gs_localizations_en` | Mancante | Nessuna interfaccia inglese completa |
| `gs_localizations_it` | Parziale | Interfaccia italiana, senza catalogo multilingue |

## Libreria grafica · theme

| Riferimento | Stato | Implementazione o limite |
|---|---|---|
| `gs_color_extension` | Parziale | Componente Web equivalente nella beta, comportamento esatto non verificato |
| `gs_theme` | Parziale | Componente Web equivalente nella beta, comportamento esatto non verificato |

## Mensa

| Riferimento | Stato | Implementazione o limite |
|---|---|---|
| `canteen_page` | Parziale | Solo demo locale, servizi reali sul portale |
| `canteen_service_tab_page` | Parziale | Solo demo locale, servizi reali sul portale |
| `canteen_booking_phase_extensions` | Parziale | Solo demo locale, servizi reali sul portale |
| `canteen_meal_status_extensions` | Parziale | Solo demo locale, servizi reali sul portale |
| `canteen_day_sheet` | Parziale | Solo demo locale, servizi reali sul portale |
| `canteen_file_menu_note_sheet` | Parziale | Solo demo locale, servizi reali sul portale |
| `canteen_legend_sheet` | Parziale | Solo demo locale, servizi reali sul portale |
| `canteen_balances_section` | Parziale | Solo demo locale, servizi reali sul portale |
| `canteen_booking_time_banner` | Parziale | Solo demo locale, servizi reali sul portale |
| `canteen_file_menu_card` | Parziale | Solo demo locale, servizi reali sul portale |
| `canteen_month_calendar` | Parziale | Solo demo locale, servizi reali sul portale |
| `canteen_month_summary` | Parziale | Solo demo locale, servizi reali sul portale |
| `canteen_period_navigator` | Parziale | Solo demo locale, servizi reali sul portale |
| `canteen_week_days` | Parziale | Solo demo locale, servizi reali sul portale |

## Migrazione

| Riferimento | Stato | Implementazione o limite |
|---|---|---|
| `dismissal_faq_page` | Parziale | Informazioni dimostrative |
| `dismissal_page` | Parziale | Informazioni dimostrative |

## Note

| Riferimento | Stato | Implementazione o limite |
|---|---|---|
| `annotations_page` | Parziale | Due schede, dettagli condivisi |
| `disciplinary_page` | Parziale | Due schede, dettagli condivisi |
| `main_notes_page` | Parziale | Due schede, dettagli condivisi |
| `notes_modal` | Parziale | Dettaglio in un pannello condiviso |
| `note_item` | Parziale | Due schede, dettagli condivisi |

## Oggi e Dashboard

| Riferimento | Stato | Implementazione o limite |
|---|---|---|
| `absence_section` | Parziale | Oggi · sezioni basate sui dati disponibili |
| `agenda_section` | Parziale | Oggi · sezioni basate sui dati disponibili |
| `grade_section` | Parziale | Oggi · sezioni basate sui dati disponibili |
| `homework_section` | Parziale | Oggi · sezioni basate sui dati disponibili |
| `lesson_section` | Parziale | Oggi · sezioni basate sui dati disponibili |
| `note_section` | Parziale | Oggi · sezioni basate sui dati disponibili |
| `plus_content_item` | Parziale | Letture dimostrative solo in Extra |
| `plus_section` | Parziale | Letture dimostrative solo in Extra |
| `dasboard_shimmer` | Mancante | Manca la variante dedicata in Oggi |
| `dashboard_content` | Parziale | Oggi · contenuto giornaliero e barra inferiore |
| `dashboard_page` | Parziale | Oggi · contenuto giornaliero e barra inferiore |
| `absence_item_dashboard` | Parziale | Oggi · sezioni basate sui dati disponibili |
| `add_content_button` | Mancante | Manca la variante dedicata in Oggi |
| `logo_dashboard` | Parziale | Oggi · marchio della beta |
| `home_page` | Parziale | Oggi · contenuto giornaliero e barra inferiore |
| `hub_page` | Verificato | Funzioni · 13 accessi nella demo e nel registro |
| `svg_icon_tile` | Verificato | Funzioni · 13 accessi nella demo e nel registro |
| `notification_handler` | Parziale | Avvisi locali del registro |
| `registry_page` | Parziale | Dashboard · 12 tipi configurabili, griglia e dimensioni diverse |
| `absence_summary_tile_renderer` | Verificato | Riepilogo assenze verificato nel registro |
| `grades_average_tile_renderer` | Verificato | Dashboard · riepilogo, media e apertura voto verificati con dati simulati |
| `grades_list_tile_renderer` | Parziale | Valutazioni · elenco completo separato dalla Dashboard |
| `grades_preview_tile_renderer` | Verificato | Dashboard · riepilogo, media e apertura voto verificati con dati simulati |
| `grading_meetings_tile_renderer` | Parziale | Dashboard · documenti disponibili, senza esiti strutturati |
| `homeworks_tile_renderer` | Verificato | Dashboard · aggiunta di Compiti in scadenza verificata |
| `meetings_tile_renderer` | Parziale | Dashboard · anteprima unica per colloqui individuali e generali |
| `registry_refreshable_tile_state` | Parziale | Aggiornamento dell’intero registro |
| `registry_tile_context` | Parziale | Dashboard · 12 tipi configurabili, griglia e dimensioni diverse |
| `subject_averages_tile_renderer` | Parziale | Dashboard · griglia materie facoltativa |
| `tile_renderer_factory` | Parziale | Dashboard · 12 tipi configurabili, griglia e dimensioni diverse |
| `booked_individual_talk_card` | Parziale | Dashboard · anteprima unica per colloqui individuali e generali |
| `booked_overall_talk_card` | Parziale | Dashboard · anteprima unica per colloqui individuali e generali |
| `draggable_tile_card` | Parziale | Editor · presa laterale e frecce, da confrontare sul dispositivo |
| `next_booked_talks_widget` | Parziale | Dashboard · anteprima unica per colloqui individuali e generali |
| `registry_grade_item` | Verificato | Dashboard · riepilogo, media e apertura voto verificati con dati simulati |
| `registry_grid` | Parziale | Dashboard · 12 tipi configurabili, griglia e dimensioni diverse |
| `registry_grid_builder` | Parziale | Dashboard · 12 tipi configurabili, griglia e dimensioni diverse |
| `registry_grid_config` | Verificato | Dashboard · ordine, rimozione, aggiunta e ripristino in tests/live.cjs |
| `registry_tutorial` | Parziale | Istruzioni nell’editor e guida nella demo |
| `remove_badge` | Verificato | Dashboard · ordine, rimozione, aggiunta e ripristino in tests/live.cjs |
| `tile_catalog_sheet` | Verificato | Dashboard · ordine, rimozione, aggiunta e ripristino in tests/live.cjs |
| `wobble_animation` | Parziale | Editor · oscillazione CSS breve, disattivata con movimento ridotto |
| `shortcut_tile_config` | Parziale | Blocco spostabile, collegamenti interni fissi |

## PagoOnline

| Riferimento | Stato | Implementazione o limite |
|---|---|---|
| `pagonline_page` | Parziale | Visualizzazione di scadenze e importi disponibili |
| `payment_detail_page` | Parziale | Visualizzazione di scadenze e importi disponibili |
| `payments_section_page` | Parziale | Visualizzazione di scadenze e importi disponibili |
| `payment_widget` | Parziale | Visualizzazione di scadenze e importi disponibili |
| `scuola_pay_warning_modal` | Mancante | Manca il messaggio specifico del servizio |

## Progettazione

| Riferimento | Stato | Implementazione o limite |
|---|---|---|
| `pls_documents_page` | Parziale | Documenti e firme di esempio |
| `pls_page` | Parziale | Documenti e firme di esempio |
| `pls_document_card` | Parziale | Documenti e firme di esempio |

## Valutazioni

| Riferimento | Stato | Implementazione o limite |
|---|---|---|
| `average_tab_page` | Parziale | Voti, periodi e medie in lettura |
| `grades_tab_page` | Parziale | Voti, periodi e medie in lettura |
| `overview_grades_page` | Parziale | Voti, periodi e medie in lettura |
| `subject_grades_page` | Parziale | Voti, periodi e medie in lettura |
| `subject_grades_tab_page` | Parziale | Voti, periodi e medie in lettura |
| `average_item` | Parziale | Voti, periodi e medie in lettura |
| `average_period_grade_detail_widget` | Parziale | Voti, periodi e medie in lettura |
| `grade_item` | Parziale | Voti, periodi e medie in lettura |
| `overview_grades_detail_widget` | Parziale | Voti, periodi e medie in lettura |
| `stroke_text_linear_percent_indicator` | Parziale | Voti, periodi e medie in lettura |
