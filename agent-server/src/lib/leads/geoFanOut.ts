/** More Google Maps results per run, without lowering the bar for a lead: ask for each kind of buyer in the country's main cities too.
 *
 *  One Maps query returns at most a screenful (6-16 places live), and every gate after it throws most of them away: a run asked for 25 and
 *  found 9 after looking at 104. "manufacturing companies in United Arab Emirates" is ONE list; the same words with Dubai, Abu Dhabi and
 *  Sharjah are three different lists with little overlap. Pure and offline: no network, no database. */

/** Main business cities per country. Only countries listed here fan out; any other place (a city, a region, an unknown country) is searched
 *  exactly as before, because guessing cities for a place we do not know would send the search somewhere the customer never asked for. */
const COUNTRIES: { names: string[]; cities: string[] }[] = [
  { names: ["united arab emirates", "uae", "emirates"], cities: ["Dubai", "Abu Dhabi", "Sharjah", "Ajman"] },
  { names: ["india"], cities: ["Mumbai", "Delhi", "Bengaluru", "Hyderabad", "Chennai"] },
  { names: ["pakistan"], cities: ["Karachi", "Lahore", "Islamabad"] },
  { names: ["bangladesh"], cities: ["Dhaka", "Chattogram"] },
  { names: ["saudi arabia", "ksa"], cities: ["Riyadh", "Jeddah", "Dammam"] },
  { names: ["qatar"], cities: ["Doha"] },
  { names: ["egypt"], cities: ["Cairo", "Alexandria"] },
  { names: ["turkey", "turkiye"], cities: ["Istanbul", "Ankara", "Izmir"] },
  { names: ["united kingdom", "uk", "great britain", "england"], cities: ["London", "Manchester", "Birmingham", "Leeds"] },
  { names: ["united states", "united states of america", "usa", "us", "america"], cities: ["New York", "Los Angeles", "Chicago", "Houston"] },
  { names: ["canada"], cities: ["Toronto", "Vancouver", "Calgary"] },
  { names: ["australia"], cities: ["Sydney", "Melbourne", "Brisbane"] },
  { names: ["germany"], cities: ["Berlin", "Munich", "Hamburg", "Frankfurt"] },
  { names: ["malaysia"], cities: ["Kuala Lumpur", "Penang", "Johor Bahru"] },
  { names: ["nigeria"], cities: ["Lagos", "Abuja"] },
  { names: ["south africa"], cities: ["Johannesburg", "Cape Town", "Durban"] },
];

/** How many cities are searched in addition to the country itself. */
const CITIES_PER_COUNTRY = 3;

/** The places to search for one geo: the geo itself first, then the main cities when it is a country we know. No geo means one search with no place. */
export function expandGeo(geo: string | null | undefined, maxCities = CITIES_PER_COUNTRY): (string | null)[] {
  const g = String(geo ?? "").trim();
  if (!g) return [null];
  const key = g.toLowerCase().replace(/[.,]/g, "").replace(/\s+/g, " ");
  const hit = COUNTRIES.find((c) => c.names.includes(key));
  return hit ? [g, ...hit.cities.slice(0, Math.max(0, maxCities))] : [g];
}

/** "iso consultants in UAE" -> "iso consultants". Segment terms arrive already tied to the geo, and tying them twice searched "... in UAE in UAE". */
export function withoutGeo(term: string, geo: string | null | undefined): string {
  const t = String(term ?? "").replace(/\s+/g, " ").trim();
  const g = String(geo ?? "").trim();
  if (!g) return t;
  const esc = g.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return t.replace(new RegExp(`\\s+(?:in|near)\\s+${esc}$`, "i"), "").trim() || t;
}

/** How many Maps queries one call may send, so a run's cost stays in the same order as before. LEADS_MAPS_QUERIES overrides it (1-20). */
export function maxMapsQueries(env: Record<string, string | undefined> = process.env): number {
  const n = Number(env.LEADS_MAPS_QUERIES);
  return Number.isFinite(n) && n >= 1 ? Math.min(20, Math.floor(n)) : 9;
}

/** The Maps queries for a search: the places outermost, so the first few queries already cover different cities, then each term. */
export function mapsQueries(terms: readonly string[], geo: string | null | undefined, cap = maxMapsQueries()): string[] {
  const bases = [...new Set(terms.map((t) => withoutGeo(t, geo)).filter(Boolean))];
  const out: string[] = [];
  const seen = new Set<string>();
  for (const place of expandGeo(geo)) {
    for (const base of bases) {
      const q = place ? `${base} in ${place}` : base;
      const k = q.toLowerCase();
      if (seen.has(k)) continue;
      seen.add(k);
      out.push(q);
      if (out.length >= cap) return out;
    }
  }
  return out;
}
