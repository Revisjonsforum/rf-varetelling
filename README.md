# RF Varetelling 1.5 – testprototype

Ny funksjon: PDF-generering og deling via mobilens delemeny. Velg Outlook i delemenyen, legg inn mottakerens e-postadresse og send. Appen kan ikke sende automatisk eller bekrefte faktisk sending. Manuell PDF-nedlasting er reserve.

**Viktig:** PDF-motoren html2pdf.js lastes fra CDN ved første bruk og krever internett. Full offline PDF-generering er ikke implementert. Deling krever mobilnettleser med Web Share API for filer, HTTPS og installert e-postapp. Noen nettlesere støtter ikke dette. Bilder og innhold rasteriseres ved PDF-generering, så kontroller resultatet. PDF-generering er ikke mobiltestet.

Versjon 1.4-funksjonene (pause/lagre, navn i oversikt, rapport uten avslutning) og OCR-forslag er beholdt. Lokal lagring synkroniseres ikke mellom enheter. Rapportarkivet lagrer fortsatt HTML-kilden; generert PDF kan deles eller lastes ned.

Ta sikkerhetskopi før oppdatering. Bruk bare fiktive kundeopplysninger under testing.
