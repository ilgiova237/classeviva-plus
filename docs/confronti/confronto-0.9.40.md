# Riscontri della 0.9.40

Il riferimento è l’[archivio della build 7402](../rea/inventario-7402.md) e la registrazione Android in tema scuro. Il confronto della [0.9.27](confronto-0.9.27.md) rimane come riferimento storico.

## Uso dell’archivio

La verifica delle impronte locali è seguita da una ricerca di termini dell’interfaccia nelle 177.498 righe delle 22 tabelle. L’analisi ha raggruppato per cartella 208 riferimenti UI e 60 riferimenti della libreria grafica. Si tratta di una ricerca automatica sull’intero indice. Non implica una revisione manuale di ogni metodo o la disponibilità del sorgente Flutter.

| Evidenza | Applicazione nella beta | Limite |
|---|---|---|
| Hub, riquadri e glifi dei font, video a 01:32 | Griglia a tre colonne con 13 accessi, icone, ordine ed etichette rivisti | Alcuni servizi restano esterni. I glifi sono scelti per somiglianza. |
| Extra, video a 03:17 | Tre telefoni illustrati su un disco rosso e presentazione del servizio | Illustrazione originale CSS. Il menu della beta rimane sotto la presentazione. |
| Account, video a 03:32 | Schede profilo e cinque azioni in elenco | Il lettore mostra il testo del codice, senza autenticare o aprire URL. Il badge scolastico non viene generato. |
| Calendario, schede dei compiti e testo espandibile | Selettore in Oggi, dettagli espandibili e stato del compito | Limitato alla finestra caricata. Non scrive sul portale. |
| Statistiche giornaliere e mensili, video a 01:22 | Punti per giorno, anni scolastici da settembre ad agosto, conteggi consultabili | Le indicazioni riflettono solo gli eventi disponibili. |
| Annotazioni e disciplinari, video a 02:08 | Due schede con indici originali per aprire il dettaglio corretto | Richiami e sanzioni condividono la scheda disciplinare. |
| PagoOnline, video a 03:07 | Tre schede, scadenze e versamenti anche parziali | Nessuna disposizione di pagamento. Il portale resta necessario per le erogazioni. |

## Cosa resta da confrontare

Restano da verificare su uno stesso dispositivo la geometria esatta delle viste, le animazioni, il tema chiaro e le varianti abilitate dalla scuola. Dashboard, Agenda, Bacheca, accesso e profili conservano differenze rispetto alla registrazione. I test su dati simulati verificano il comportamento della beta. Non attestano l’identità grafica né l’accesso a un registro reale tramite SPID/CIE.
