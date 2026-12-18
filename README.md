# Julegave 🎁

En liten nettapp med nedtelling, hint og pakkeliste. Innholdet låses opp etter hvert.

- `js/innhold.js` – alt innhold (tekster, tider, pakkeliste). Hemmelige tekster er tilslørt.
  Alle klokkeslett står i `TIDER` øverst; tekstene henter dem med `{navn}`, så flyendringer rettes ett sted.
- `verktoy/skjul.mjs` – lag og les tilslørte tekster:
  - `node verktoy/skjul.mjs "tekst"` gir `s("...")` som limes inn i `innhold.js`
  - `node verktoy/skjul.mjs --vis-alt` viser alt skjult innhold
- Avkrysningene i pakkelista lagres på telefonen hennes (localStorage).
- Avsløringen skjer på avgangstavla: en «hold inne»-knapp vises når tidspunktet er nådd, og appen bytter til nordlystema etterpå.
  Test den med forhåndsvisningslenken – der lagres ingenting, så du kan prøve om igjen.
- Før hver avsløring kommer en liten quiz (også tilslørt i `innhold.js`).
- `api/vaer.js` – Vercel-funksjon som henter vær (MET Norway) og Kp-indeks (NOAA SWPC) etter avsløringen.
- `sw.js` – lagrer appen på telefonen så den virker uten nett. Øk `VERSJON` hvis lista over filer endres.
- `fonter/` – skriftene ligger lokalt (SIL Open Font License).

Skills i `.claude/skills/`: `mobile-native`, `animate`, `find-animation-opportunities`, `break-ui` (emilkowalski/skills) og `redesign-existing-projects`.
