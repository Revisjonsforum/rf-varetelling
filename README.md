# RF Varetelling - utviklingsprototype

Statisk PWA uten byggetrinn. Publiser filene på en HTTPS-server. Åpne index.html via nettadressen, og legg appen på hjemskjermen. Første besøk krever nett. Test deretter i flymodus.

## Implementert
Flere kontroller, obligatorisk lagersted og adresse, lokal IndexedDB, manuell vare, kamera-foto, kontrollretning, antall/avvik, pris, utskriftsrapport som kan lagres som PDF, JSON-eksport/import, grunnleggende Service Worker.

## Gjenstående før produksjonsbruk
- Strekkodelesing er foreløpig basert på BarcodeDetector, som ikke støttes i alle iPhone-nettlesere. Erstatt med lokalt bundlet ZXing.
- PDF er via nettleserens utskriftsdialog, ikke automatisk pdf-lib-generering.
- Sikkerhetskopi mangler kryptering og integritetskontroll.
- Endringslogg, full automatisk utkastlagring, bildekomprimering, revisjonsspor og robust datavalidering mangler.
- Installerbare ikoner, iOS/Android QA, tilgjengelighet og lagringsgrenser må testes.
- Ikke legg reelle kundeopplysninger inn før sikkerhetsgjennomgang og akseptansetesting.
