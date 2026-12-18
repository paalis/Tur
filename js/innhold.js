const s = (kode) => ({ __skjult: kode });
// Innholdet i appen. Hemmelige tekster er tilslørt med s("...").
// Lag nye med:   node verktoy/skjul.mjs "din tekst"
// Se alle med:   node verktoy/skjul.mjs --vis-alt
// Tider er norsk tid. Ikke åpne denne fila foran henne :)

// Alle tider på ett sted. Endres flyene, er det bare her det må rettes:
// tekstene henter klokkeslett herfra med {navn}, f.eks. {videre}.
const TIDER = {
  vekking:   "2027-01-08T04:15",
  drar:      "2027-01-08T04:50", // vi drar hjemmefra
  flyplass:  "2027-01-08T05:20", // fremme på Værnes
  avreise:   "2027-01-08T06:25",
  avsloring: "2027-01-08T07:55", // 40 min før andre etappe
  videre:    "2027-01-08T08:35",
  landing:   "2027-01-08T10:35",
  hjemreise: "2027-01-10T18:15",
  hjemkomst: "2027-01-10T22:00",
};

const INNHOLD = {
  tider: TIDER,
  til: "deg",
  fra: "meg",

  // Når destinasjonen avsløres og hva den er
  // koord brukes til vær og nordlysvarsel etter avsløringen
  destinasjon: { fra: TIDER.avsloring, navn: s("PgcDCBSizg=="), koord: s("XExCU1NYQEkcCh4LA1xF") },

  // Hjemme: nedtelling og gavelapp, uten et ord om fly.
  // Flyplass: tavla og billetten dukker opp først når vi er på Værnes.
  drar: TIDER.drar,
  flyplass: TIDER.flyplass,
  avreise: TIDER.avreise,
  videre: TIDER.videre,
  hjemreise: TIDER.hjemreise,
  hjemkomst: TIDER.hjemkomst,

  // Gavelappen som vises hjemme. «Hvor» er sladdet.
  lapp: [
    ["Til", "Ingrid"],
    ["Fra", "Meg"],
    ["Når", "Fredag 8. – søndag 10. januar"],
    ["Hvor", null],
    ["Pakk", "Én koffert"],
  ],

  // Billetten på flyplassen. «Til» fylles inn automatisk når destinasjonen avsløres.
  billett: [
    ["Passasjer", "Ingrid"],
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
    "Vi er hjemme igjen søndag kveld.",
  ],

  // Daglige hint (vises fra tidspunktet)
  hint: [
    { fra: "2027-01-02T09:00", tekst: s("LgBMCKTEVgpdQhBGXw4ZBQJHWVhFR1NeR1cYW0wzAg0SDEoSRFtSBhwLSw==") },
    { fra: "2027-01-05T09:00", tekst: s("PgcJRQMAEQBfEl1XUkoXDRcCQRkWXhJEXRhKPAICAg9WFUFTXldEShEZRRMTEwtKV0IS9c9VGAAJChNFXfGVHA==") },
    { fra: "2027-01-07T09:00", tekst: s("JhQIRQoOFAxBV14S1OrmTAESQR0KQF9VQBYeHABFpMRWEUwSXVNYDRBMBw4NEgBfHA==") },
  ],

  // Kort som låses opp underveis
  tidslinje: [
    { fra: "2027-01-07T18:00", tittel: s("I1UBChUGEwsNRllWWgMS"), tekst: s("PBAHDgITHQlCWVtTFhgcAgICE1YOQRwQSUAPHgcMCQYLSw1kWRJSGBQeRQ8LEwhAV1ZAV0oOCBcGEwtLDX5VVVFKEx4ECkEdCe6UQlxTShxMDhEEGgEBEl9VFgYQCwJHBRMCDUZZVloDEk0=") },
    { fra: TIDER.flyplass, tittel: s("PBAADggMGwBDEkRbWkojr8MVDxMWDdCsutnS+g=="), tekst: s("JLbJRQwAGEVJRxBBU0oUGgIGDxEWWVNGXldKttQTAhMFEQMSeERZGFUaDEcSHQRBHhBU9c8HTAESQQAMWVcQQVgLBxhLRyYZAQ1GRUAX") },
    { fra: TIDER.avsloring, tittel: s("PBxMFgwAGkVZW1wSYhgaARak2VdFz66Y"), tekst: s("PgcJRQMAEQBfElkSeAUHCAAJElY1TEBZQRaI9f9FCggSEQ1bEF/10gcHABMIEgQBEl1XUkoGBgQJEhNFS11CElgFBwgJHhJYRWteSVdCSgMFAQITE0VK8ZVAFhEDBQECExMYDVRCUxYlBgAKS0EZAg1EWRJaCxsIABVBH0V5QF9fRanNTB4LABgBRFxXTxg=") },
    { fra: TIDER.landing, tittel: s("PBAADggMGwBDEkRbWkohHgoKErXd"), tekst: s("IhAeRQwOGwhIQBBbWAwaTAoKQRkTSEBeU0IeHAICAg9WTWxbQlBYCFUAAAAGExYNW15cFhkQAgAVBF9L") },
    { fra: "2027-01-10T12:00", tittel: s("Ih8JCBUEHxZIElkSXRwQAAE="), tekst: s("LBkVABNBHg9IXxBV9c8HTB4PCxMIX1dZQVMXVQoXBkEiF0JfQ/GORlUBAANBtcxDEl1XWgYaAQkGDxIMQ1UeEmADVQkXRxUfCU9TW1cWGrbJRTGi0BdDV0MSTQIfCQgMDhsWWU8e") },
  ],

  // Quiz før hver avsløring: på Værnes før tavla vises, og ved gaten før knappen.
  // riktig: indeks for riktig svar, -1 = alle svar er riktige. Se klartekst med --vis-alt.
  quiz: {
    flyplass: s("MQ5OFhcOBBZAU1wQDEgjBUUUFbXAXxJA8ZNKI6/DFQ8TFgMSeERZGBENC0cKGQhAV0ISQANVAxYUQQAMSVdCVwlIWU4WEQAERxdpEnpDBBEJFgsEEgAPHhJ0WhNXQEczDhFHARBjQlcYHk44S0MEDEZGWVUUUERARxUEAhEPCBJhUwYDCqbfDREAQVtXExY8HEwWDAAaRUteSRwUF1kXRxQRGRdeX1FeFFBXJBMGQRMXDVZVRhYcHAcRDgYFEUgSRlsWDR+v3RVBEKaVQBBEX0oSr8AVQRkIDVBfQFJVV0BHFBcXFw8IaxByGBwHDgITVg5MVFZXFEZXJw+k2QYAXxJDXFcJHh9HS0M9HF5BVUAWAgMJFwYPEhdIEBwQdwYBTAoRBARHcB4SQF8BAQUCRVtbVAEQQldCHldWRzUIHRFEVRBBQAsHTUVPIBoJSBJGU0RKBwUOEwgRAAMbEHz1z1UJF0cVFxNBUxBZWgsHQkcaPA=="),
    gate: s("MQ5OFhcOBBZAU1wQDEgzHgRHLgUJQggQWkADGQcACUEAAEQSQ1lXBlUaDFhDWkdeRFFAFFAuTjak2QRHARDzqkUeV0BHKQ4EAQ8eEmRTGQFOOEtDBAxGRllVFFBHQEcVBAIRDwgSfFkYEQMTAhNXRWFTXlVCShsDFwMOAABfHBJPGhFXHxUIEwUITF4SCBQiAw1FDAAaCUhBEEZfDhRMFaTEVhNEXERXRA8bTAukxARFXl1cUxYDHgcARwoZCEBXQhJZHBAeRQ8OBAxeXV5GUwRKTklFEgAEXxAKaRQnHAgLBhUCFl5dXBAaSDiv3RUKExFEVhIeFCgZr8ATCBsADx4SYlkGFB4WCAwbAF8QbR4UGBwHEQ4GVF8cHhJAUx4BTl9FLLXdX1lVRl8OVEwqAEEYpohAEFZTHlUJF0cMtd1fWUQeFgEUAkUPCBsISF5VXBYIEAscCQ8TRe6XEFZXBAYJRYXh0EdQHksQRRoaHhYKABpHFxBjW0UeEFZFDxcfCUZXXhJUE1UHBAsNExYN8Jt8WRgRCQsUQSYEX1tD8I1VV0BHFBcXFw8IaxB0BRGv3UVNVCtMQEZbXUhZTjEVDhsW7ooSHhQiFAEIAhMQAF5GEm8aSAcFDhMIEUcXABwQRA8BGEddQz0EQ0FbWFNKEQkRR4P2ww16X15SShwCCwJBHQtMQkBXWEoFr8BHFRcTQVMcEkWp0EwDpMQERUlHEEFACwcJEUlDCzg="),
  },

  pakkeliste: [
    { kategori: "Det må med", ting: [
      "Legitimasjon og bankkort",
      "Mobil og lader",
      "Varme klær – mye ull",
      "Gode vintersko",
      "Noe fint å ha på seg til middag",
      "Toalettsaker og sminke",
    ]},
    { kategori: "Det morsomme", ting: [
      "Badetøy – bare stol på meg",
      "Godt humør (obligatorisk)",
      "Snacks til turen",
      "Et kortspill vi kan krangle om",
      "Plass i kofferten til suvenirer",
      "Lyst på eventyr",
    ]},
  ],

  // Forhåndsvisning for deg: ?forhand=2027-01-08T06:00&kode=...
  forhandsvisningHash: "a401a6376a6026c0f40fda0db1a5acb65af2667a129ae4204835dcaaf9a39e29",
};
