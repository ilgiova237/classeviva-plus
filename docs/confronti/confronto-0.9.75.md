# Registro 0.9.75 · Confronto HD

Acquisizioni in Chrome offline a 360 × 780 pixel CSS e densità 3× con dati inventati. La colonna precedente usa le risorse della 0.9.74. Seleziona un’immagine per aprirla a 1080 × 2340 pixel.

| Vista | 0.9.74 | 0.9.75 |
| --- | --- | --- |
| Mensa | [![Mensa 0.9.74](../screenshots/0.9.74/canteen.png)](../screenshots/0.9.74/canteen.png) | [![Mensa 0.9.75](../screenshots/0.9.75/canteen.png)](../screenshots/0.9.75/canteen.png) |
| Assenze | [![Assenze 0.9.74](../screenshots/0.9.74/absences.png)](../screenshots/0.9.74/absences.png) | [![Assenze 0.9.75](../screenshots/0.9.75/absences.png)](../screenshots/0.9.75/absences.png) |
| PagoOnline | [![PagoOnline 0.9.74](../screenshots/0.9.74/payments.png)](../screenshots/0.9.74/payments.png) | [![PagoOnline 0.9.75](../screenshots/0.9.75/payments.png)](../screenshots/0.9.75/payments.png) |
| Colloqui | [![Colloqui 0.9.74](../screenshots/0.9.74/talks.png)](../screenshots/0.9.74/talks.png) | [![Colloqui 0.9.75](../screenshots/0.9.75/talks.png)](../screenshots/0.9.75/talks.png) |
| Oggi | [![Oggi 0.9.74](../screenshots/0.9.74/today.png)](../screenshots/0.9.74/today.png) | [![Oggi 0.9.75](../screenshots/0.9.75/today.png)](../screenshots/0.9.75/today.png) |
| Valutazioni | [![Valutazioni 0.9.74](../screenshots/0.9.74/grades.png)](../screenshots/0.9.74/grades.png) | [![Valutazioni 0.9.75](../screenshots/0.9.75/grades.png)](../screenshots/0.9.75/grades.png) |
| Agenda | [![Agenda 0.9.74](../screenshots/0.9.74/agenda.png)](../screenshots/0.9.74/agenda.png) | [![Agenda 0.9.75](../screenshots/0.9.75/agenda.png)](../screenshots/0.9.75/agenda.png) |

I PNG di Oggi, Valutazioni e Agenda coincidono byte per byte fra le beta. Mensa aggiunge ricerca e conteggio. Le altre tre viste aggiungono un riepilogo espandibile. Il confronto riguarda le due beta, senza certificare l’identità con l’app ufficiale.

## Ricerca

Con 500 lezioni simulate, alternando due ricerche da 111 risultati, la mediana osservata per una chiamata JavaScript a `filterRows` è passata da 55 a 2 ms. Sono state misurate 30 chiamate dopo sei di riscaldamento. La prova locale esclude disegno dello schermo, rete e tempi di Android.
