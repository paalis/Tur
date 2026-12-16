const s = (kode) => ({ __skjult: kode });
// Innholdet i appen. Hemmelige tekster er tilslørt med s("...").
// Lag nye med:   node verktoy/skjul.mjs "din tekst"
// Se alle med:   node verktoy/skjul.mjs --vis-alt
// Tider er norsk tid. Ikke åpne denne fila foran henne :)

const INNHOLD = {
  til: "deg",
  fra: "meg",

  // Når destinasjonen avsløres og hva den er
  destinasjon: { fra: "2027-01-08T05:55", navn: s("PgcDCBSizg==") },

  avreise: "2027-01-08T06:25",
  hjemkomst: "2027-01-10T22:00",

  // Billetten øverst. «Til» fylles inn automatisk når destinasjonen avsløres.
  billett: [
    ["Passasjer", "Deg"],
    ["Reiser med", "Meg"],
    ["Fra", "Trondheim"],
    ["Til", null],
    ["Utreise", "Fredag 8. januar"],
    ["Hjemreise", "Søndag 10. januar"],
    ["Bagasje", "Koffert inkludert"],
    ["Sete", "Ved siden av meg"],
  ],

  // Står nederst på billetten
  holdAv: [
    "Ta fri fra jobb fredag 8. januar.",
    "Vi er hjemme igjen søndag kveld.",
  ],

  // Daglige hint (vises fra tidspunktet)
  hint: [
    { fra: "2026-12-26T09:00", tekst: s("PBxMFgwAGkVLXkkc") },
    { fra: "2027-01-02T09:00", tekst: s("LgBMCKTEVgpdQhBGXw4ZBQJHWVhFR1NeR1cYW0wzAg0SDEoSRFtSBhwLSw==") },
    { fra: "2027-01-05T09:00", tekst: s("PgcJRQMAEQBfEl1XUkoXDRcCQRkWXhJEXRhKPAICAg9WFUFTXldEShEZRRMTEwtKV0IS9c9VGAAJChNFXfGVHA==") },
    { fra: "2027-01-07T09:00", tekst: s("JhQIRQoOFAxBV14S1OrmTAESQR0KQF9VQBYeHABFpMRWEUwSXVNYDRBMBw4NEgBfHA==") },
  ],

  // Kort som låses opp underveis
  tidslinje: [
    { fra: "2027-01-07T18:00", tittel: s("I1UBChUGEwsNRllWWgMS"), tekst: s("PBAHDgITHQlCWVtTFhgcAgICE1YOQRwQAgJQRFlLRzcfRUlAUUAWAh8JCAoEEBdMEgAGDF9FTAoAQR0P7opCV0RKAQUJRze1w19cVUEYSjkJAgBBEBdMXxBZWqnTHgsCQR9FRkRVXlJGVQMCRw0TAkoSVFdRSgEFAQsIEUQNekZdREoDBUUUChcJARJW8ZMYVQgQRxcfEUgSXvGTGFUaDEcSAqaIQBBEUw5VCwQTBBhL") },
    { fra: "2027-01-08T05:55", tittel: s("PBxMFgwAGkVZW1wSYhgaARak2VdFz66Y"), tekst: s("PgcJRQMAEQBfElkSeAUHCAAJElY1TEBZQRaI9f9FCggSEQ1bEF/10gcHABMIEgQBEl1XUkoGBgQJEhNFS11CElgFBwgJHhJYRWteSVdCShKvwBVBRlMXAAUSUBgUTDOkxwQLSEEcElsPEUymzg9WCEheXF1bBhQCAQ4PEUkNXVcSQANVAAQJBRMXDVsQZkQFGB+m30FHVRcBBRw=") },
    { fra: "2027-01-08T10:35", tittel: s("PBAADggMGwBDEkRbWkohHgoKErXd"), tekst: s("IhAeRQwOGwhIQBBbWAwaTAoKQRkTSEBeU0IeHAICAg9WTWxbQlBYCFUAAAAGExYNW15cFhkQAgAVBF9L") },
    { fra: "2027-01-10T12:00", tittel: s("Ih8JCBUEHxZIElkSXRwQAAE="), tekst: s("LBkVABNBHg9IXxBV9c8HTFRfW0dQDVRCUxY+BwMIFKLOSQ1fVVYWqdwCRQoEGglCX1xTWA4cAgJJQSAMDVdCEkIDGQ4EDARWFe6XEGT1zAcCABRBRFcXAgAc") },
  ],

  pakkeliste: [
    { kategori: "Klær", ting: [
      "Ullundertøy – overdel og underdel",
      "Ullsokker (3 par)",
      "Varm genser eller fleece",
      "Varm vinterjakke",
      "Varm bukse / vindtett bukse",
      "Lue",
      "Hals eller buff",
      "Votter + tynne vanter under",
      "Gode vintersko med godt grep",
      "Brodder",
      "Et fint antrekk til middag ute",
      "Badetøy",
      "Pysj",
    ]},
    { kategori: "Toalettsaker", ting: [
      "Tannbørste og tannkrem",
      "Fuktighetskrem og leppepomade",
      "Sminke og hudpleie",
      "Medisiner",
    ]},
    { kategori: "Elektronikk", ting: [
      "Mobil og lader",
      "Powerbank (kulde tapper batteriet)",
      "Hodelykt",
      "Kamera",
    ]},
    { kategori: "Viktig", ting: [
      "Legitimasjon (førerkort eller pass)",
      "Bankkort",
    ]},
  ],

  // Forhåndsvisning for deg: ?forhand=2027-01-08T06:00&kode=...
  forhandsvisningHash: "a401a6376a6026c0f40fda0db1a5acb65af2667a129ae4204835dcaaf9a39e29",
};
