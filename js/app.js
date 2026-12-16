(() => {
  "use strict";
  const C = INNHOLD;
  const NOKKEL = new TextEncoder().encode("julegave-2026");
  const LAGER = "julegave-pakkeliste";

  // ---------- hjelpere ----------
  const avslor = (kode) => {
    const b = Uint8Array.from(atob(kode), (c) => c.charCodeAt(0));
    return new TextDecoder().decode(b.map((x, i) => x ^ NOKKEL[i % NOKKEL.length]));
  };
  const tekst = (v) => (v && v.__skjult ? avslor(v.__skjult) : v);
  const tid = (iso) => new Date(/[zZ]|[+-]\d\d:\d\d$/.test(iso) ? iso : iso + "+01:00");
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const fmt = new Intl.DateTimeFormat("nb-NO", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Oslo" });
  const visTid = (d) => fmt.format(d).replace(/^./, (c) => c.toUpperCase());

  // ---------- forhåndsvisning (kun for giveren) ----------
  let forskyvning = 0;
  async function sjekkForhand() {
    const p = new URLSearchParams(location.search);
    if (!p.get("forhand") || !p.get("kode") || !crypto.subtle) return;
    const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(p.get("kode")));
    const hex = [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, "0")).join("");
    if (hex === C.forhandsvisningHash) {
      forskyvning = tid(p.get("forhand")) - Date.now();
      document.body.dataset.forhand = "Forhåndsvisning: " + visTid(tid(p.get("forhand")));
    }
  }
  const na = () => new Date(Date.now() + forskyvning);
  const apen = (iso) => na() >= tid(iso);

  // ---------- pakkeliste ----------
  const hentPakket = () => { try { return JSON.parse(localStorage.getItem(LAGER)) || {}; } catch { return {}; } };
  let pakket = hentPakket();

  // ---------- visning ----------
  const app = document.getElementById("app");
  let sistTilstand = "";

  function tilstand() {
    // Endrer seg bare når noe låses opp, så vi slipper å tegne alt hvert sekund
    const alle = [C.destinasjon.fra, C.avreise, C.hjemkomst, ...C.hint.map((h) => h.fra), ...C.tidslinje.map((t) => t.fra)];
    return alle.map((f) => (apen(f) ? 1 : 0)).join("");
  }

  function lås(fra) {
    return `<div class="laast"><span class="lås" aria-hidden="true">🔒</span><span>Låses opp ${esc(fmt.format(tid(fra)))}</span></div>`;
  }

  function nedtelling() {
    const n = na();
    const av = tid(C.avreise), hjem = tid(C.hjemkomst);
    if (n >= hjem) return `<p class="stor-tekst">Takk for turen ♥</p>`;
    if (n >= av) return `<p class="stor-tekst">Vi er på tur! ✈️</p>`;
    let ms = av - n;
    const d = Math.floor(ms / 864e5); ms -= d * 864e5;
    const t = Math.floor(ms / 36e5); ms -= t * 36e5;
    const m = Math.floor(ms / 6e4); ms -= m * 6e4;
    const sek = Math.floor(ms / 1e3);
    const boks = (v, l) => `<div class="tall"><span>${v}</span><small>${l}</small></div>`;
    return `<div class="nedtelling">${boks(d, d === 1 ? "dag" : "dager")}${boks(t, "timer")}${boks(m, "min")}${boks(sek, "sek")}</div>`;
  }

  function tegn() {
    const destApen = apen(C.destinasjon.fra);
    document.body.classList.toggle("avslort", destApen);

    const hint = C.hint.filter((h) => apen(h.fra));
    const nesteHint = C.hint.find((h) => !apen(h.fra));
    const kort = C.tidslinje.filter((k) => apen(k.fra)).reverse();
    const nesteKort = C.tidslinje.find((k) => !apen(k.fra));

    const alleTing = C.pakkeliste.flatMap((k) => k.ting.map((t) => k.kategori + "/" + t));
    const antPakket = alleTing.filter((id) => pakket[id]).length;

    app.innerHTML = `
      <header class="topp">
        <p class="til">Til ${esc(C.til)}, fra ${esc(C.fra)}</p>
        <h1>${destApen ? `Vi skal til <em>${esc(tekst(C.destinasjon.navn))}</em>` : "Du skal på <em>overraskelsestur</em>"}</h1>
        <div id="nedtelling">${nedtelling()}</div>
        ${destApen ? "" : `<p class="under">til avreise. Hvor? Det får du vite når det skjer.</p>`}
      </header>

      ${kort.length || nesteKort ? `
      <section class="kort">
        <h2>Underveis</h2>
        ${kort.map((k) => `<article class="melding"><h3>${esc(tekst(k.tittel))}</h3><p>${esc(tekst(k.tekst))}</p></article>`).join("")}
        ${nesteKort ? lås(nesteKort.fra) : ""}
      </section>` : ""}

      ${destApen ? "" : `
      <section class="kort">
        <h2>Hold av</h2>
        <ul class="punkter">${C.holdAv.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
      </section>`}

      <section class="kort">
        <h2>Hint</h2>
        ${hint.length ? `<ol class="hint">${hint.map((h) => `<li>${esc(tekst(h.tekst))}</li>`).join("")}</ol>` : `<p class="dempet">Ingen hint ennå. Tålmodighet!</p>`}
        ${nesteHint ? lås(nesteHint.fra) : ""}
      </section>

      <section class="kort">
        <div class="pakk-topp">
          <h2>Pakkeliste</h2>
          <span class="dempet">${antPakket} av ${alleTing.length}</span>
        </div>
        <div class="fremdrift"><div style="width:${(antPakket / alleTing.length) * 100}%"></div></div>
        ${C.pakkeliste.map((k) => `
          <h3 class="kategori">${esc(k.kategori)}</h3>
          <ul class="pakk">
            ${k.ting.map((t) => {
              const id = k.kategori + "/" + t;
              return `<li><label><input type="checkbox" data-id="${esc(id)}" ${pakket[id] ? "checked" : ""}><span>${esc(t)}</span></label></li>`;
            }).join("")}
          </ul>`).join("")}
      </section>

      <footer class="bunn">God jul ♥</footer>
    `;
  }

  app.addEventListener("change", (e) => {
    const id = e.target.dataset && e.target.dataset.id;
    if (!id) return;
    pakket[id] = e.target.checked;
    localStorage.setItem(LAGER, JSON.stringify(pakket));
    const y = scrollY; tegn(); scrollTo(0, y);
  });

  function tikk() {
    const t = tilstand();
    if (t !== sistTilstand) { sistTilstand = t; tegn(); }
    else { const el = document.getElementById("nedtelling"); if (el) el.innerHTML = nedtelling(); }
  }

  sjekkForhand().finally(() => { tikk(); setInterval(tikk, 1000); });
})();
