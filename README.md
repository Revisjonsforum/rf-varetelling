# RF Varetelling 1.3 – OCR-testprototype

Bygger på 1.2 og legger til faktisk OCR-lesing av hyllelapp med Tesseract.js 5.1.1.

## Test
1. Ta sikkerhetskopi i appen før oppdatering.
2. Last opp alle fem filene til GitHub Pages i repository-roten.
3. Åpne appen på mobilen og kontroller at 1.3 vises.
4. Trykk «Les hyllelapp med kamera (OCR)». Ta et tydelig bilde.
5. Se gjennom varebeskrivelse, varenummer og prisforslag, og trykk «Godkjenn forslag og fyll inn feltene».
6. Kontroller verdiene og lagre varen.

## Viktige begrensninger
- Første OCR-kjøring krever internettilgang for å laste Tesseract.js og språkmodellene (norsk og engelsk) fra eksterne tjenester. Offline OCR er **ikke garantert** i denne versjonen.
- OCR er usikker og kan forveksle varenummer og priser. Den foreslår, men godkjenner aldri automatisk. Ved flere priser må riktig pris velges.
- OCR-bildet legges også til bildedokumentasjonen.
- Strekkodelesing, rapportarkiv og PDF/e-post har samme begrensninger som i 1.2.
- Dette er ikke produksjonsklar programvare. Test kun med fiktive kundeopplysninger.
