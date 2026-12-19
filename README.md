# RF Varetelling 1.1 - utviklingsprototype
Publiser innholdet i denne mappen på HTTPS (for eksempel GitHub Pages). Ta sikkerhetskopi fra gammel app før utskifting. Ikke test med ekte kundedata.

Implementert: flere kontroller, obligatorisk e-post og kontrollsted, lokalt varekatalogoppslag, direkte kameraknapp og bildeforhåndsvisning, rapportarkiv med utskriftsrapport, lokal sikkerhetskopi, enkel offline-cache.

**Ikke produksjonsklar.** OCR er kun knapp og fotoinnsamling, ingen tekstgjenkjenning. Strekkodeleser bruker BarcodeDetector og er ikke garantert på iPhone. Rapportarkivet lagrer HTML for utskrift til PDF, ikke ferdig PDF. Web Share med PDF-vedlegg er ikke implementert. Automatisk lagring av uferdige vareutkast, revisjonslogg, rapportversjoner, integritetskontroll, kryptering og komplett mobiltesting mangler. Appen har ikke vært funksjonstestet på mobil.

## Endring: foreslått PDF-filnavn
Ved avslutning settes rapporttittelen til `Varetellingskontroll Kundenavn` slik at nettleserens utskrift til PDF normalt foreslår `Varetellingskontroll Kundenavn.pdf`. Ved flere rapporter for samme kunde legges kontrolldato til. Filnavnet lagres også i rapportarkivet. Nettleseren bestemmer endelig navn i utskriftsdialogen. Dette er fortsatt HTML-utskrift, ikke ekte PDF-generering.
