# Julegave 🎁

En liten nettapp med nedtelling, hint og pakkeliste. Innholdet låses opp etter hvert.

- `js/innhold.js` – alt innhold (tekster, tider, pakkeliste). Hemmelige tekster er tilslørt.
- `verktoy/skjul.mjs` – lag og les tilslørte tekster:
  - `node verktoy/skjul.mjs "tekst"` gir `s("...")` som limes inn i `innhold.js`
  - `node verktoy/skjul.mjs --vis-alt` viser alt skjult innhold
- Avkrysningene i pakkelista lagres på telefonen hennes (localStorage).
- Avsløringen skjer på avgangstavla: en «hold inne»-knapp vises når tidspunktet er nådd, og appen bytter til nordlystema etterpå.
  Test den med forhåndsvisningslenken – der lagres ingenting, så du kan prøve om igjen.

Skills i `.claude/skills/`: `mobile-native`, `animate`, `find-animation-opportunities`, `break-ui` (emilkowalski/skills) og `redesign-existing-projects`.
