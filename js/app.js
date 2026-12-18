(() => {
  "use strict";
  const C = INNHOLD;
  const NOKKEL = new TextEncoder().encode("julegave-2026");
  const LAGER = { pakket: "julegave-pakkeliste", sett: "julegave-sett", avslort: "julegave-avslort", quiz: "julegave-quiz" };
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

  const oslo = { timeZone: "Europe/Oslo" };
  const fmtLang = new Intl.DateTimeFormat("nb-NO", { ...oslo, weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
  const fmtDag = new Intl.DateTimeFormat("nb-NO", { ...oslo, day: "numeric", month: "short" });
  const fmtKort = new Intl.DateTimeFormat("nb-NO", { ...oslo, weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  const fmtKlokke = new Intl.DateTimeFormat("nb-NO", { ...oslo, hour: "2-digit", minute: "2-digit" });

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
      document.body.dataset.forhand = "Forhåndsvisning: " + fmtLang.format(tid(p.get("forhand")));
    }
  }
  const na = () => new Date(Date.now() + forskyvning);
  const apen = (iso) => na() >= tid(iso);

  // I forhåndsvisning lagres ingenting, så avsløringen kan testes om igjen
  const minne = { pakket: les(LAGER.pakket, {}), sett: les(LAGER.sett, []), avslort: les(LAGER.avslort, false), quiz: les(LAGER.quiz, {}) };
  const husk = (k) => { if (!forhand) lagre(LAGER[k], minne[k]); };

  // Alt som låses opp ved eller etter avsløringstidspunktet holdes skjult til hun har holdt inne knappen
  const destTid = () => tid(C.destinasjon.fra);
  const erAvslort = () => apen(C.destinasjon.fra) && (minne.avslort || avsloringFerdig);
  const venter = () => apen(C.destinasjon.fra) && !erAvslort();
  // Quiz før hver avsløring: på Værnes før tavla, og ved gaten før knappen
  const QUIZ = { flyplass: JSON.parse(tekst(C.quiz.flyplass)), gate: JSON.parse(tekst(C.quiz.gate)) };
  const quizFerdig = (navn) => (minne.quiz[navn] || 0) >= QUIZ[navn].length;
  const flyplassQuiz = () => apen(C.flyplass) && !quizFerdig("flyplass");
  const synlig = (iso) => apen(iso)
    && (tid(iso) < tid(C.flyplass) || quizFerdig("flyplass"))
    && (tid(iso) < destTid() || erAvslort());
  let avsloringFerdig = false;

  // Ruter i destinasjonsfeltet: minst 8, flere hvis stedsnavnet er lengre
  const FLAPPER = Math.max(8, Array.from(tekst(C.destinasjon.navn)).length);
  let nettoppAvslort = false; // spiller av stempel og avsladding én gang

  const alleTing = C.pakkeliste.flatMap((k) => k.ting.map((t) => k.kategori + "/" + t));
  const app = document.getElementById("app");
  let sistTilstand = "";

  function tilstand() {
    const alle = [C.flyplass, C.drar, C.destinasjon.fra, C.avreise, C.hjemkomst, ...C.hint.map((h) => h.fra), ...C.tidslinje.map((t) => t.fra)];
    return alle.map((f) => (synlig(f) ? 1 : 0)).join("") + (venter() ? "v" : "") + (erAvslort() ? "a" : "")
      + (flyplassQuiz() ? "q" : "") + (quizFerdig("gate") ? "g" : "");
  }

  // ---------- tavla ----------
  const flapper = (ord, n) => {
    const tegn = Array.from(ord.toUpperCase()).slice(0, n);
    while (tegn.length < n) tegn.push(" ");
    return tegn.map((t) => `<span class="flap">${t === " " ? "&nbsp;" : esc(t)}</span>`).join("");
  };

  const nedtellingTil = (iso) => {
    let ms = tid(iso) - na();
    const d = Math.floor(ms / 864e5); ms -= d * 864e5;
    const t = Math.floor(ms / 36e5); ms -= t * 36e5;
    const m = Math.floor(ms / 6e4); ms -= m * 6e4;
    const s = Math.floor(ms / 1e3);
    return (d > 0 ? [`${d} d`, `${t} t`, `${m} min`] : t > 0 ? [`${t} t`, `${m} min`, `${s} s`] : [`${m} min`, `${s} s`]).join(" ");
  };

  // Tavla følger reisen: Værnes først, så mellomlandingen i Oslo
  const forsteEtappe = () => na() < tid(C.avreise);

  function merknad() {
    const n = na();
    if (n >= tid(C.hjemkomst)) return "Hjemme igjen";
    if (n >= tid(C.videre)) return "Avgått";
    if (venter()) return quizFerdig("gate") ? "Gå til gate" : "Gå til gate. Svar på quizen under tavla";
    if (erAvslort()) return "Boarding";
    if (forsteEtappe()) return "Avgang om " + nedtellingTil(C.avreise);
    return "Mellomlanding. Neste avgang om " + nedtellingTil(C.videre);
  }

  // ---------- andre avganger: gjør tavla levende ----------
  // Fast rutetabell per dag (samme hver gang hun åpner appen), status følger klokka.
  const STEDER = ["København", "Amsterdam", "London", "Stockholm", "Bergen", "Stavanger", "Gran Canaria",
    "Alicante", "Helsinki", "Kristiansand", "Ålesund", "Málaga", "Reykjavik", "Paris", "Berlin"];
  const fmtDato = new Intl.DateTimeFormat("sv-SE", { ...oslo, year: "numeric", month: "2-digit", day: "2-digit" });
  function rutetabell(dato) {
    let frø = [...dato].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
    const tilfeldig = () => ((frø = (frø * 1664525 + 1013904223) >>> 0) / 2 ** 32);
    const liste = [];
    for (let min = 5 * 60 + 40; min < 23 * 60; min += 14 + Math.floor(tilfeldig() * 22)) {
      liste.push({
        tid: new Date(`${dato}T${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}:00+01:00`),
        sted: STEDER[Math.floor(tilfeldig() * STEDER.length)],
        gate: 2 + Math.floor(tilfeldig() * 34),
      });
    }
    return liste;
  }
  function andreAvganger(antall = 4) {
    const n = na();
    const idag = fmtDato.format(n), imorgen = fmtDato.format(new Date(n.getTime() + 864e5));
    return [...rutetabell(idag), ...rutetabell(imorgen)].filter((a) => a.tid > n).slice(0, antall).map((a) => {
      const igjen = (a.tid - n) / 6e4;
      const status = igjen < 10 ? "Gate stengt" : igjen < 20 ? "Siste opprop" : igjen < 35 ? "Boarding" : `Gate ${a.gate}`;
      return { ...a, status, klokke: fmtKlokke.format(a.tid).replace(".", ":") };
    });
  }
  const andreNokkel = () => andreAvganger().map((a) => a.klokke + a.status).join("|");

  // Vendebokstaver som snurrer gjennom alfabetet og lander én etter én
  const ABC = "ABCDEFGHIJKLMNOPRSTUVWYZÆØÅ";
  function snurr(ruter, mal, { forste = 400, mellom = 120, ferdig } = {}) {
    if (reduser.matches || !ruter.length) {
      ruter.forEach((r, i) => { r.textContent = mal[i] === " " ? "\u00a0" : mal[i]; });
      return ferdig && ferdig();
    }
    let landet = 0;
    ruter.forEach((r, i) => {
      const stopp = forste + i * mellom, start = performance.now();
      const steg = () => {
        r.classList.remove("vend"); void r.offsetWidth; r.classList.add("vend");
        if (performance.now() - start >= stopp) {
          r.textContent = mal[i] === " " ? "\u00a0" : mal[i];
          if (++landet === ruter.length && ferdig) ferdig();
          return;
        }
        r.textContent = mal[i] === " " || mal[i] === ":" ? mal[i].replace(" ", "\u00a0") : ABC[Math.floor(Math.random() * ABC.length)];
        setTimeout(steg, 70);
      };
      setTimeout(steg, i * 30);
    });
  }

  function andreRader() {
    return andreAvganger().map((a) => `
      <li><span class="a-tid">${a.klokke}</span><span class="a-sted">${esc(a.sted)}</span><span class="a-status${a.status === "Gate stengt" ? " stengt" : a.status === "Siste opprop" ? " opprop" : ""}">${esc(a.status)}</span></li>`).join("");
  }

  function tavle() {
    // Avgangstiden vises først når hun får beskjed om å stå opp tidlig
    const tidVises = apen(C.tidslinje[0].fra);
    const avgangTid = forsteEtappe() ? C.avreise : C.videre;
    const avgang = tidVises ? fmtKlokke.format(tid(avgangTid)).replace(".", ":") : "--:--";
    const dest = erAvslort() ? tekst(C.destinasjon.navn) : "Hemmelig";
    return `
      <section class="tavle" aria-label="Avgangstavle">
        <div class="tavle-topp">
          <h2>Din avgang</h2>
          <span class="klokke" id="klokke">${fmtKlokke.format(na()).replace(".", ":")}</span>
        </div>
        <div class="tavle-rad">
          <div><span class="tavle-etikett">Tid</span><div class="flapper" style="--n:5">${flapper(avgang, 5)}</div></div>
          <div><span class="tavle-etikett">Til</span><div class="flapper" id="dest" style="--n:${FLAPPER}" aria-label="${esc(dest)}">${flapper(dest, FLAPPER)}</div></div>
        </div>
        <p class="tavle-merknad" id="merknad" aria-live="off">${esc(merknad())}</p>
        ${venter() && quizFerdig("gate") ? `
          <button class="hold" type="button">
            <span class="hold-tekst">Hold inne for å se hvor vi skal</span>
            <span class="hold-fyll" aria-hidden="true"><span class="hold-tekst">Hold inne for å se hvor vi skal</span></span>
          </button>` : ""}
        <div class="andre">
          <h3>Andre avganger</h3>
          <ul id="andre">${andreRader()}</ul>
        </div>
      </section>`;
  }

  // ---------- hjemme: nedtelling og gavelapp, ingenting om fly ----------
  const paFlyplass = () => apen(C.flyplass) && quizFerdig("flyplass");

  // ---------- quiz ----------
  function quizSporsmal(navn) {
    const i = Math.min(minne.quiz[navn] || 0, QUIZ[navn].length - 1);
    const q = QUIZ[navn][i];
    return `
      <div class="quiz-steg" id="quiz-steg">
        <div class="quiz-topp">
          <span class="quiz-nr">Spørsmål ${i + 1} av ${QUIZ[navn].length}</span>
          <span class="quiz-prikker" aria-hidden="true">${QUIZ[navn].map((_, j) => `<i class="${j < i ? "ok" : j === i ? "na" : ""}"></i>`).join("")}</span>
        </div>
        <h2 class="quiz-sp">${esc(q.sporsmal)}</h2>
        <div class="quiz-svar">${q.svar.map((s, j) => `<button type="button" data-quiz="${navn}" data-svar="${j}">${esc(s)}</button>`).join("")}</div>
        <p class="quiz-tilbake" aria-live="polite"></p>
      </div>`;
  }
  const quizKort = (navn, tittel) => `
      <section class="quiz" aria-label="Quiz">
        <p class="quiz-etikett">${tittel}</p>
        ${quizSporsmal(navn)}
      </section>`;

  const FEIL = ["Nesten! Prøv en gang til.", "Neida. Prøv igjen!", "Godt forsøk, men nei."];
  app.addEventListener("click", (e) => {
    const knapp = e.target.closest("[data-svar]");
    if (!knapp || knapp.disabled) return;
    const navn = knapp.dataset.quiz;
    const i = minne.quiz[navn] || 0, q = QUIZ[navn][i];
    const j = Number(knapp.dataset.svar);
    const steg = knapp.closest(".quiz-steg"), tilbake = steg.querySelector(".quiz-tilbake");
    if (q.riktig !== -1 && j !== q.riktig) {
      knapp.disabled = true; knapp.classList.add("feil");
      tilbake.textContent = FEIL[steg.querySelectorAll(".feil").length % FEIL.length];
      if (navigator.vibrate) navigator.vibrate([20, 40, 20]);
      return;
    }
    steg.querySelectorAll("[data-svar]").forEach((b) => { b.disabled = true; });
    knapp.classList.add("rett");
    tilbake.textContent = q.rett; tilbake.classList.add("rett");
    if (navigator.vibrate) navigator.vibrate(15);
    setTimeout(() => {
      minne.quiz = { ...minne.quiz, [navn]: i + 1 }; husk("quiz");
      if (!quizFerdig(navn)) {
        steg.classList.add("ut");
        setTimeout(() => { steg.outerHTML = quizSporsmal(navn); }, reduser.matches ? 0 : 220);
      } else { sistTilstand = ""; tikk(); }
    }, reduser.matches ? 900 : 1900);
  });

  function nedtellingDeler() {
    let ms = Math.max(0, tid(C.drar) - na());
    const d = Math.floor(ms / 864e5); ms -= d * 864e5;
    const t = Math.floor(ms / 36e5); ms -= t * 36e5;
    const m = Math.floor(ms / 6e4); ms -= m * 6e4;
    const deler = [[d, d === 1 ? "dag" : "dager"], [t, t === 1 ? "time" : "timer"], [m, "min"], [Math.floor(ms / 1e3), "sek"]];
    return d > 0 ? deler : deler.slice(1); // siste døgn: bare timer, min og sek
  }
  const nedtellingHtml = () => nedtellingDeler()
    .map(([n, e]) => `<div><span class="tall">${String(n).padStart(2, "0")}</span><span class="enhet">${e}</span></div>`).join("");

  function nedtelling() {
    const pavei = apen(C.drar);
    return `
      <section class="nedtelling" aria-label="Nedtelling">
        <p class="nt-etikett">${pavei ? "Nå er vi på vei" : "Vi drar om"}</p>
        ${pavei ? `<p class="nt-pavei">God tur!</p>` : `<div class="nt-tall" id="nedtelling" role="timer" style="--deler:${nedtellingDeler().length}">${nedtellingHtml()}</div>`}
        <p class="nt-dato">${esc(fmtLang.format(tid(C.drar)))}</p>
      </section>`;
  }

  function gavelapp() {
    const felt = C.lapp.map(([etikett, verdi]) => `
      <div class="felt${etikett === "Når" ? " bred" : ""}"><dt>${esc(etikett)}</dt><dd class="${verdi === null ? "hemmelig" : ""}">${esc(verdi ?? "Hemmelig")}</dd></div>`).join("");
    return `
      <section class="lapp" aria-label="Gavelapp">
        <svg class="snor" viewBox="0 0 120 90" aria-hidden="true"><path d="M62 52 C 40 42, 36 16, 12 2 M62 52 C 42 64, 22 60, 8 88"/></svg>
        <div class="lapp-kort">
          <dl class="felter">${felt}</dl>
          <ul class="lapp-bunn">${C.holdAv.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
        </div>
      </section>`;
  }

  // ---------- resten av siden ----------
  function billett() {
    const felt = C.billett.map(([etikett, verdi]) => {
      const v = verdi ?? (erAvslort() ? tekst(C.destinasjon.navn) : "Hemmelig");
      const hemmelig = verdi === null && !erAvslort();
      const avsladd = verdi === null && nettoppAvslort;
      const klasse = hemmelig ? "hemmelig" : avsladd ? "avsladd" : "";
      return `<div class="felt"><dt>${esc(etikett)}</dt><dd class="${klasse}">${esc(v)}</dd></div>`;
    }).join("");
    const stempel = erAvslort()
      ? `<div class="stempel${nettoppAvslort ? " sett-ned" : ""}" style="--len:${Array.from(tekst(C.destinasjon.navn)).length}" aria-hidden="true">
           <span>${esc(tekst(C.destinasjon.navn))}</span><small>${esc(fmtDag.format(tid(C.avreise)))}</small>
         </div>` : "";
    return `
      <section class="billett" aria-label="Reisebevis">
        ${stempel}
        <dl class="felter">${felt}</dl>
        <div class="perforering" aria-hidden="true"></div>
        <div class="stubb">
          <ul>${C.holdAv.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
          ${strekkode()}
        </div>
      </section>`;
  }

  // Ting som venter på avsløringen har et tidspunkt som allerede er passert
  // Strekkode som på et boardingkort (fast mønster, ikke en ekte kode)
  function strekkode() {
    let x = 0, frø = 20260108, streker = "";
    while (x < 92) {
      frø = (frø * 1103515245 + 12345) >>> 0;
      const b = 1 + (frø >>> 16) % 3, mellomrom = 1 + (frø >>> 20) % 3;
      streker += `<rect x="${x}" width="${b}" height="44"/>`;
      x += b + mellomrom;
    }
    return `<svg class="strekkode" viewBox="0 0 92 44" aria-hidden="true">${streker}</svg>`;
  }

  const nesteLinje = (tekstFor, fra) => apen(fra)
    ? `<p class="neste">${tekstFor} ${flyplassQuiz() || !quizFerdig("gate") ? "når du har svart på quizen" : "når du har holdt inne knappen på tavla"}.</p>`
    : `<p class="neste">${tekstFor} ${esc(fmtLang.format(tid(fra)))}.</p>`;

  function tegn() {
    const avslort = erAvslort();
    document.body.classList.toggle("nordlys", avslort);
    oppdaterTemafarge();

    const hint = C.hint.filter((h) => synlig(h.fra));
    const nesteHint = C.hint.find((h) => !synlig(h.fra));
    const kort = C.tidslinje.filter((k) => synlig(k.fra));
    const nesteKort = C.tidslinje.find((k) => !synlig(k.fra));

    // Nytt siden sist får en liten prikk
    const synligeIder = [...hint.map((h) => "hint:" + h.fra), ...kort.map((k) => "kort:" + k.fra)];
    const nye = new Set(synligeIder.filter((id) => !minne.sett.includes(id)));
    tegn.nye = new Set([...(tegn.nye || []), ...nye]);
    if (nye.size) { minne.sett.push(...nye); husk("sett"); }
    const prikk = (id) => (tegn.nye.has(id) ? `<span class="ny" title="Nytt">Ny</span>` : "");

    const flyplass = paFlyplass();
    document.body.classList.toggle("hjemme", !flyplass);
    const tittel = avslort ? `Vi skal til ${esc(tekst(C.destinasjon.navn))}.` : "God jul! Du skal ut og reise.";
    const ingress = avslort
      ? "Tre dager, bare oss to. Her finner du alt du trenger underveis."
      : flyplass
        ? "Hvor vi skal, får du vite snart. Til da følger tavla oss, og pakkelista ligger nederst."
        : "Hvor vi skal, er en hemmelighet en stund til. Her kommer det beskjeder underveis, og pakkelista ligger nederst.";

    app.innerHTML = `
      ${flyplassQuiz() ? quizKort("flyplass", "Velkommen! Først en liten quiz") : flyplass ? tavle() : nedtelling()}
      ${venter() && !flyplassQuiz() && !quizFerdig("gate") ? quizKort("gate", "Før du får vite det: tre spørsmål") : ""}
      <header class="intro">
        <h1>${tittel}</h1>
        <p>${ingress}</p>
      </header>
      ${flyplass ? billett() : gavelapp()}

      <section class="seksjon">
        <h2>Beskjeder</h2>
        ${hint.length ? `<ol class="beskjeder">${hint.map((h) => `
          <li><time>${esc(fmtDag.format(tid(h.fra)))}</time><span>${esc(tekst(h.tekst))}${prikk("hint:" + h.fra)}</span></li>`).join("")}
        </ol>` : ""}
        ${nesteHint ? nesteLinje(hint.length ? "Neste beskjed kommer" : "Første beskjed kommer", nesteHint.fra) : ""}
      </section>

      ${kort.length || nesteKort ? `
      <section class="seksjon">
        <h2>Underveis</h2>
        ${kort.length ? `<ol class="tidslinje">${kort.map((k) => `
          <li><time>${esc(fmtKort.format(tid(k.fra)))}</time><h3>${esc(tekst(k.tittel))}${prikk("kort:" + k.fra)}</h3><p>${esc(tekst(k.tekst))}</p></li>`).join("")}
        </ol>` : ""}
        ${nesteKort ? nesteLinje("Neste kommer", nesteKort.fra) : ""}
      </section>` : ""}

      <section class="seksjon">
        <div class="pakk-topp">
          <h2>Pakkeliste</h2>
          <span id="pakk-tall" aria-live="polite"></span>
        </div>
        <div class="fremdrift" aria-hidden="true"><div id="pakk-linje"></div></div>
        ${C.pakkeliste.map((k) => `
          <h3 class="kategori">${esc(k.kategori)}</h3>
          <ul class="pakk">
            ${k.ting.map((t) => {
              const id = k.kategori + "/" + t;
              return `<li><label><input type="checkbox" data-id="${esc(id)}" ${minne.pakket[id] ? "checked" : ""}><span>${esc(t)}</span></label></li>`;
            }).join("")}
          </ul>`).join("")}
      </section>

      <footer class="bunn">God tur, og god jul.</footer>
    `;
    pakkStatus();
    if (venter() && quizFerdig("gate")) kobleHoldKnapp();
    // Tavla snurrer inn første gang den vises i hver økt
    if (flyplass && !tegn.vist) { tegn.vist = true; snurrInn(); }
    sistAndre = andreNokkel();
    nettoppAvslort = false;
  }

  // Når appen åpnes, snurrer tavla inn: hennes rad først, så de andre avgangene
  function snurrInn() {
    const egne = [...app.querySelectorAll(".tavle-rad .flap")];
    snurr(egne, egne.map((r) => r.textContent.replace("\u00a0", " ")), { forste: 250, mellom: 60 });
    app.querySelectorAll("#andre li").forEach((li, i) => {
      li.style.setProperty("--i", i); li.classList.add("inn");
    });
  }
  let sistAndre = "";

  function pakkStatus() {
    const ant = alleTing.filter((id) => minne.pakket[id]).length;
    const tall = document.getElementById("pakk-tall");
    const linje = document.getElementById("pakk-linje");
    const alt = ant === alleTing.length;
    if (tall) { tall.textContent = alt ? "Alt er pakket" : `${ant} av ${alleTing.length} pakket`; tall.classList.toggle("alt", alt); }
    if (linje) linje.style.transform = `scaleX(${ant / alleTing.length})`;
  }

  app.addEventListener("change", (e) => {
    const id = e.target.dataset && e.target.dataset.id;
    if (!id) return;
    minne.pakket[id] = e.target.checked;
    husk("pakket");
    pakkStatus();
  });

  function oppdaterTemafarge() {
    document.querySelector('meta[name="theme-color"]').setAttribute("content", erAvslort() ? "#08202b" : "#0a1230");
  }

  // ---------- avsløringen ved gaten ----------
  function kobleHoldKnapp() {
    const knapp = app.querySelector(".hold");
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
      tidtaker = setTimeout(() => fullfor(knapp), varighet);
    };
    const stopp = () => { knapp.classList.remove("holdes"); clearTimeout(tidtaker); };
    knapp.addEventListener("pointerdown", start);
    knapp.addEventListener("keydown", start);
    ["pointerup", "pointerleave", "pointercancel", "keyup", "blur"].forEach((t) => knapp.addEventListener(t, stopp));
    knapp.addEventListener("contextmenu", (e) => e.preventDefault());
  }

  // Vendebokstavene snurrer gjennom alfabetet og lander én etter én
  function fullfor(knapp) {
    if (navigator.vibrate) navigator.vibrate([30, 60, 30]);
    knapp.disabled = true;
    knapp.classList.add("ferdig");
    const mal = Array.from(tekst(C.destinasjon.navn).toUpperCase().padEnd(FLAPPER, " ")).slice(0, FLAPPER);
    const ruter = [...document.querySelectorAll("#dest .flap")];
    snurr(ruter, mal, {
      forste: 500, mellom: 140,
      ferdig: () => {
        minne.avslort = true; husk("avslort");
        avsloringFerdig = true;
        nettoppAvslort = true;
        sistTilstand = "";
        setTimeout(tikk, reduser.matches ? 0 : 700); // la tavla stå et øyeblikk før nordlyset kommer
      },
    });
  }

  // ---------- klokka ----------
  function tikk() {
    const t = tilstand();
    if (t !== sistTilstand) { sistTilstand = t; tegn(); return; }
    const nt = document.getElementById("nedtelling"); if (nt) nt.innerHTML = nedtellingHtml();
    const m = document.getElementById("merknad"); if (m) m.textContent = merknad();
    const k = document.getElementById("klokke"); if (k) k.textContent = fmtKlokke.format(na()).replace(".", ":");
    const nokkel = andreNokkel();
    if (nokkel !== sistAndre) {
      sistAndre = nokkel;
      const ul = document.getElementById("andre");
      if (ul) { ul.innerHTML = andreRader(); ul.querySelectorAll("li").forEach((li, i) => { li.style.setProperty("--i", i); li.classList.add("inn"); }); }
    }
  }

  document.addEventListener("visibilitychange", () => { if (!document.hidden) tikk(); });
  sjekkForhand().finally(() => { tikk(); setInterval(tikk, 1000); });
})();
