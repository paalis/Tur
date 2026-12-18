// Henter vær fra MET Norway og nordlysindeks (Kp) fra NOAA SWPC, og sender et lite sammendrag.
// Koordinatene kommer fra appen etter avsløringen, så ingenting hemmelig står i denne fila.
const MET = "https://api.met.no/weatherapi/locationforecast/2.0/compact";
const KP = "https://services.swpc.noaa.gov/products/noaa-planetary-k-index-forecast.json";
const HODER = { "User-Agent": "reiseapp/1.0 (privat prosjekt)", Accept: "application/json" };

const tall = (v) => (v == null || v === "" || Number.isNaN(Number(v)) ? null : Number(v));

async function hentMet(lat, lon) {
  const svar = await fetch(`${MET}?lat=${lat}&lon=${lon}`, { headers: HODER });
  if (!svar.ok) throw new Error("met " + svar.status);
  const serie = (await svar.json()).properties.timeseries.slice(0, 80);
  const symbol = (x) => (x.data.next_1_hours || x.data.next_6_hours || {}).summary?.symbol_code ?? null;
  const forst = serie[0];
  return {
    na: {
      tid: forst.time,
      temp: forst.data.instant.details.air_temperature,
      vind: forst.data.instant.details.wind_speed,
      symbol: symbol(forst),
    },
    timer: serie.map((x) => ({
      tid: x.time,
      temp: x.data.instant.details.air_temperature,
      sky: x.data.instant.details.cloud_area_fraction,
      symbol: symbol(x),
    })),
  };
}

// SWPC har levert både liste med overskriftsrad og liste med objekter; begge støttes
async function hentKp() {
  const svar = await fetch(KP, { headers: HODER });
  if (!svar.ok) throw new Error("kp " + svar.status);
  const data = await svar.json();
  const rader = Array.isArray(data[0]) ? data.slice(1).map(([time_tag, kp]) => ({ time_tag, kp })) : data;
  return rader
    .map((r) => ({ tid: String(r.time_tag).replace(" ", "T").replace(/(T\d\d:\d\d(:\d\d)?)$/, "$1Z"), kp: tall(r.kp ?? r.Kp) }))
    .filter((r) => r.kp != null && new Date(r.tid) > Date.now() - 6 * 36e5);
}

module.exports = async (req, res) => {
  const url = new URL(req.url, "http://x");
  const lat = Number(url.searchParams.get("lat")), lon = Number(url.searchParams.get("lon"));
  if (!(Math.abs(lat) <= 90 && Math.abs(lon) <= 180)) {
    res.statusCode = 400; return res.end(JSON.stringify({ feil: "Ugyldige koordinater" }));
  }
  const [met, kp] = await Promise.allSettled([hentMet(lat.toFixed(2), lon.toFixed(2)), hentKp()]);
  if (met.status !== "fulfilled") {
    res.statusCode = 502; res.setHeader("Content-Type", "application/json");
    return res.end(JSON.stringify({ feil: "Fikk ikke hentet været" }));
  }
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=1800, stale-while-revalidate=3600");
  res.end(JSON.stringify({ ...met.value, kp: kp.status === "fulfilled" ? kp.value : [] }));
};
