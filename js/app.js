(() => {
  "use strict";
  const C = INNHOLD;
  const NOKKEL = new TextEncoder().encode("julegave-2026");
  const LAGER = { pakket: "julegave-pakkeliste", sett: "julegave-sett", avslort: "julegave-avslort" };
  const reduser = matchMedia("(prefers-reduced-motion: reduce)");

  // ---------- hjelpere ----------
  const avslor = (kode) => {
    const b = Uint8Array.from(atob(kode), (c) => c.charCodeAt(0));
    return new TextDecoder().decode(b.map((x, i) => x ^ NOKKEL[i % NOKKEL.length]));
  };
  const tekst = (v) => (v && v.__skjult ? avslor(v.__skjult) : v);
  const tid = (iso) => new Date(/[zZ]|[+-]\d\d:\d\d$/.test(iso) ? iso : iso + "+01:00");
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const les = (k, std) => { try { return JSON.parse(localStorage.getItem(k)) ?? std; } catch { return std; } };
  const lagre = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

  const fmt = new Intl.DateTimeFormat("nb-NO", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Oslo" });

  // ---------- forhåndsvisning (kun for giveren) ----------
  let forskyvning = 0, forhand = false;
  async function sjekkForhand() {
    const p = new URLSearchParams(location.search);
    if (!p.get("forhand") || !p.get("kode") || !crypto.subtle) return;
    const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(p.get("kode")));
    const hex = [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, "0")).join("");
    if (hex === C.forhandsvisningHash) {
      forhand = true;
      forskyvning = tid(p.get("forhand")) - Date.now();
      document.body.dataset.forhand = "Forhåndsvisning: " + fmt.format(tid(p.get("forhand")));
    }
  }
  const na = () => new Date(Date.now() + forskyvning);
  const apen = (iso) => na() >= tid(iso);

  // I forhåndsvisning lagres ingenting, så du kan teste avsløringen om og om igjen
  const minne = { pakket: les(LAGER.pakket, {}), sett: les(LAGER.sett, []), avslort: les(LAGER.avslort, false) };
  const husk = (k) => { if (!forhand) lagre(LAGER[k], minne[k]); };

  // ---------- visning ----------
  const app = document.getElementById("app");
  let sistTilstand = "", forsteGang = true, venterPaAvsloring = false;

  const alleTing = C.pakkeliste.flatMap((k) => k.ting.map((t) => k.kategori + "/" + t));

  function tilstand() {
    const alle = [C.destinasjon.fra, C.avreise, C.hjemkomst, ...C.hint.map((h) => h.fra), ...C.tidslinje.map((t) => t.fra)];
    return alle.map((f) => (apen(f) ? 1 : 0)).join("");
  }

  const lås = (fra) =>
    `<div class="laast"><span aria-hidden="true">🔒</span><span>Låses opp ${esc(fmt.format(tid(fra)))}</span></div>`;

  // Ting som er låst opp siden sist får et «Nytt»-merke og en liten avduking
  let nyeDenneGangen = new Set(); // får merke resten av besøket
  let nyeNaSet = new Set();        // avdukes bare i den første tegningen
  const ny = (id) => (nyeNaSet.has(id) ? " ny" : "");
  const merke = (id) => (nyeDenneGangen.has(id) ? `<span class="merke">Nytt</span>` : "");

  function nedtelling() {
    const n = na();
    if (n >= tid(C.hjemkomst)) return `<p class="stor-tekst">Takk for turen ♥</p>`;
    if (n >= tid(C.avreise)) return `<p class="stor-tekst">Vi er på tur! ✈️</p>`;
    let ms = tid(C.avreise) - n;
    const d = Math.floor(ms / 864e5); ms -= d * 864e5;
    const t = Math.floor(ms / 36e5); ms -= t * 36e5;
    const m = Math.floor(ms / 6e4); ms -= m * 6e4;
    const sek = Math.floor(ms / 1e3);
    const boks = (v, l) => `<div class="tall"><span>${v}</span><small>${l}</small></div>`;
    return `<div class="nedtelling" role="timer">${boks(d, d === 1 ? "dag" : "dager")}${boks(t, "timer")}${boks(m, "min")}${boks(sek, "sek")}</div>`;
  }

  function overskrift(destApen) {
    if (!destApen) return `Du skal på <em>overraskelsestur</em>`;
    const navn = Array.from(tekst(C.destinasjon.navn))
      .map((b, i) => `<span class="bokstav" style="--i:${i}">${esc(b)}</span>`).join("");
    return `Vi skal til <em class="sted" aria-label="${esc(tekst(C.destinasjon.navn))}">${navn}</em>`;
  }

  function pakkStatus() {
    const ant = alleTing.filter((id) => minne.pakket[id]).length;
    const tall = document.getElementById("pakk-tall");
    const linje = document.getElementById("pakk-linje");
    if (tall) tall.textContent = ant === alleTing.length ? "Alt pakket! 🎉" : `${ant} av ${alleTing.length}`;
    if (linje) linje.style.transform = `scaleX(${ant / alleTing.length})`;
  }

  function tegn() {
    const destApen = apen(C.destinasjon.fra);
    venterPaAvsloring = destApen && !minne.avslort && !document.body.classList.contains("avslort");
    if (destApen && !venterPaAvsloring) document.body.classList.add("avslort");
    oppdaterTemafarge();

    // Hva er nytt siden sist?
    const apneIder = [
      ...C.hint.filter((h) => apen(h.fra)).map((h) => "hint:" + h.fra),
      ...C.tidslinje.filter((k) => apen(k.fra)).map((k) => "kort:" + k.fra),
    ];
    const nyeNa = apneIder.filter((id) => !minne.sett.includes(id));
    nyeNaSet = new Set(nyeNa);
    nyeNa.forEach((id) => nyeDenneGangen.add(id));
    if (nyeNa.length) { minne.sett.push(...nyeNa); husk("sett"); }

    const hint = C.hint.filter((h) => apen(h.fra));
    const nesteHint = C.hint.find((h) => !apen(h.fra));
    const kort = C.tidslinje.filter((k) => apen(k.fra)).reverse();
    const nesteKort = C.tidslinje.find((k) => !apen(k.fra));

    const underveis = `      <section class="kort blokk">
        <h2>Underveis</h2>
        ${kort.map((k) => `<article class="melding${ny("kort:" + k.fra)}"><h3>${esc(tekst(k.tittel))}${merke("kort:" + k.fra)}</h3><p>${esc(tekst(k.tekst))}</p></article>`).join("")}
        ${nesteKort ? lås(nesteKort.fra) : ""}
      </section>`;

    app.classList.toggle("inngang", forsteGang);
    app.innerHTML = `
      <header class="topp blokk">
        <p class="til">Til ${esc(C.til)}, fra ${esc(C.fra)}</p>
        <h1 class="${venterPaAvsloring ? "venter" : ""}">${overskrift(destApen)}</h1>
        <div id="nedtelling">${nedtelling()}</div>
        ${destApen ? "" : `<p class="under">til avreise. Hvor? Det får du vite når det skjer.</p>`}
      </header>

${kort.length ? underveis : ""}

      ${destApen ? "" : `
      <section class="kort blokk">
        <h2>Hold av</h2>
        <ul class="punkter">${C.holdAv.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
      </section>`}

      <section class="kort blokk">
        <h2>Hint</h2>
        ${hint.length ? `<ol class="hint">${hint.map((h) => `<li class="${ny("hint:" + h.fra).trim()}">${esc(tekst(h.tekst))}${merke("hint:" + h.fra)}</li>`).join("")}</ol>` : `<p class="dempet">Ingen hint ennå. Tålmodighet!</p>`}
        ${nesteHint ? lås(nesteHint.fra) : ""}
      </section>

      ${!kort.length && nesteKort ? underveis : ""}

      <section class="kort blokk">
        <div class="pakk-topp">
          <h2>Pakkeliste</h2>
          <span class="dempet" id="pakk-tall" aria-live="polite"></span>
        </div>
        <div class="fremdrift"><div id="pakk-linje"></div></div>
        ${C.pakkeliste.map((k) => `
          <h3 class="kategori">${esc(k.kategori)}</h3>
          <ul class="pakk">
            ${k.ting.map((t) => {
              const id = k.kategori + "/" + t;
              return `<li><label><input type="checkbox" data-id="${esc(id)}" ${minne.pakket[id] ? "checked" : ""}><span>${esc(t)}</span></label></li>`;
            }).join("")}
          </ul>`).join("")}
      </section>

      <footer class="bunn blokk">God jul ♥</footer>
    `;
    pakkStatus();
    forsteGang = false;
    if (venterPaAvsloring) visAvsloring();
  }

  // Avkrysning oppdateres på stedet, så overgangene får spille
  app.addEventListener("change", (e) => {
    const id = e.target.dataset && e.target.dataset.id;
    if (!id) return;
    minne.pakket[id] = e.target.checked;
    husk("pakket");
    pakkStatus();
  });

  function oppdaterTemafarge() {
    const farge = document.body.classList.contains("avslort") ? "#0b1026" : "#14112b";
    document.querySelector('meta[name="theme-color"]').setAttribute("content", farge);
  }

  // ---------- den store avsløringen ved gaten ----------
  let overlegg = null;
  function visAvsloring() {
    if (overlegg) return;
    overlegg = document.createElement("div");
    overlegg.className = "avsloring";
    overlegg.setAttribute("role", "dialog");
    overlegg.setAttribute("aria-modal", "true");
    overlegg.setAttribute("aria-label", "Avsløring");
    overlegg.innerHTML = `
      <div class="avsloring-innhold">
        <p class="til">Nå er det tid</p>
        <h2>Klar for å få vite hvor vi skal?</h2>
        <button class="hold" type="button">
          <span class="hold-tekst">Hold inne</span>
          <span class="hold-fyll" aria-hidden="true"><span class="hold-tekst">Hold inne</span></span>
        </button>
        <p class="dempet liten">Hold fingeren på knappen</p>
      </div>`;
    document.body.appendChild(overlegg);
    document.body.classList.add("laast-scroll");

    const knapp = overlegg.querySelector(".hold");
    const varighet = reduser.matches ? 900 : 2000;
    knapp.style.setProperty("--hold", varighet + "ms");
    let tidtaker = null;

    const start = (e) => {
      if (e.type === "pointerdown" && e.button !== 0) return;
      if (e.type === "keydown" && (e.repeat || (e.key !== " " && e.key !== "Enter"))) return;
      e.preventDefault();
      knapp.classList.add("holdes");
      if (navigator.vibrate) navigator.vibrate(10);
      clearTimeout(tidtaker);
      tidtaker = setTimeout(fullfor, varighet);
    };
    const stopp = () => { knapp.classList.remove("holdes"); clearTimeout(tidtaker); };

    knapp.addEventListener("pointerdown", start);
    knapp.addEventListener("keydown", start);
    ["pointerup", "pointerleave", "pointercancel", "keyup", "blur"].forEach((t) => knapp.addEventListener(t, stopp));
    knapp.addEventListener("contextmenu", (e) => e.preventDefault());
  }

  function fullfor() {
    if (navigator.vibrate) navigator.vibrate([30, 60, 30]);
    minne.avslort = true; husk("avslort");
    venterPaAvsloring = false;

    overlegg.classList.add("ut");
    document.body.classList.add("avslort");
    oppdaterTemafarge();
    const h1 = app.querySelector("h1");
    h1.classList.remove("venter");
    h1.classList.add("spill");

    const fjern = () => { overlegg?.remove(); overlegg = null; document.body.classList.remove("laast-scroll"); };
    overlegg.addEventListener("transitionend", fjern, { once: true });
    setTimeout(fjern, 800); // i tilfelle transitionend aldri kommer
  }

  // ---------- klokka ----------
  function tikk() {
    const t = tilstand();
    if (t !== sistTilstand) { sistTilstand = t; tegn(); }
    else { const el = document.getElementById("nedtelling"); if (el) el.innerHTML = nedtelling(); }
  }

  // Når appen hentes fram fra bakgrunnen, oppdater med en gang
  document.addEventListener("visibilitychange", () => { if (!document.hidden) tikk(); });

  sjekkForhand().finally(() => { tikk(); setInterval(tikk, 1000); });
})();
