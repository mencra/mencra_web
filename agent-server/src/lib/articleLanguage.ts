/** Which language the customer asked the article to be written in (from the `language` argument, else the request's own words). */
const NAMES: [string, RegExp][] = [
  ["Arabic", /\barabic\b|عربي|بالعربية/i], ["Hindi", /\bhindi\b|हिन्दी|हिंदी/i], ["French", /\bfrench\b|fran[cç]ais/i],
  ["Urdu", /\bin urdu\b|اردو/i], ["Spanish", /\bin spanish\b|español/i],
];

export function articleLanguage(explicit: unknown, ...texts: unknown[]): string | null {
  const given = typeof explicit === "string" ? explicit.trim() : "";
  if (given) return /^english$/i.test(given) ? null : given;
  const all = texts.filter((t) => typeof t === "string").join(" ");
  return NAMES.find(([, re]) => re.test(all))?.[0] ?? null;
}

/** The same model call, told to write in that language. */
export function inLanguage<F extends (prompt: string, ...rest: any[]) => Promise<string>>(complete: F, language: string | null): F {
  if (!language) return complete;
  return ((prompt: string, ...rest: any[]) =>
    complete(`Write all article text in ${language}. Keep JSON keys, markdown markers and URLs exactly as they are.\n\n${prompt}`, ...rest)) as F;
}
