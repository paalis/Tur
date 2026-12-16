# Julegave 🎁

En liten nettapp med nedtelling, hint og pakkeliste. Innholdet låses opp etter hvert.

- `js/innhold.js` – alt innhold (tekster, tider, pakkeliste). Hemmelige tekster er tilslørt.
- `verktoy/skjul.mjs` – lag og les tilslørte tekster:
  - `node verktoy/skjul.mjs "tekst"` gir `s("...")` som limes inn i `innhold.js`
  - `node verktoy/skjul.mjs --vis-alt` viser alt skjult innhold
- Avkrysningene i pakkelista lagres på telefonen hennes (localStorage).
- Avsløringen av reisemålet er en «hold inne»-knapp som vises når tidspunktet er nådd.
  Test den med forhåndsvisningslenken – der lagres ingenting, så du kan prøve om igjen.

Skills i `.claude/skills/` (fra emilkowalski/skills): `mobile-native` og `animate`.
