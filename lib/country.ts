/** ISO 3166-1 alpha-2 → regional-indicator flag emoji. */
export const codeToEmoji = (code: string | null | undefined) => {
  if (!code || code.length !== 2) return "🌍";
  return code
    .toUpperCase()
    .split("")
    .map((c) => String.fromCodePoint(0x1f1e6 + c.charCodeAt(0) - 65))
    .join("");
};

/** ISO 3166-1 alpha-2 → English country name. */
export const getCountryName = (code: string | null | undefined) => {
  if (!code) return "";
  if (code.length !== 2) return code;
  try {
    return new Intl.DisplayNames(["en"], { type: "region" }).of(code.toUpperCase()) ?? code;
  } catch {
    return code;
  }
};

/**
 * Capital-city coordinates, formatted for the rate ledger's "Coordinates"
 * column. Purely decorative — the ledger hides the column on small screens
 * and falls back to an em dash for codes not listed here.
 */
const COORDS: Record<string, string> = {
  GB: "51.5° N / 0.1° W",
  US: "38.9° N / 77.0° W",
  AE: "25.2° N / 55.3° E",
  SA: "24.7° N / 46.7° E",
  FR: "48.8° N / 2.3° E",
  CA: "45.4° N / 75.7° W",
  DE: "52.5° N / 13.4° E",
  NL: "52.4° N / 4.9° E",
  IT: "41.9° N / 12.5° E",
  ES: "40.4° N / 3.7° W",
  BE: "50.8° N / 4.4° E",
  SE: "59.3° N / 18.1° E",
  NO: "59.9° N / 10.8° E",
  DK: "55.7° N / 12.6° E",
  IE: "53.3° N / 6.3° W",
  CH: "46.9° N / 7.4° E",
  AT: "48.2° N / 16.4° E",
  AU: "35.3° S / 149.1° E",
  NZ: "41.3° S / 174.8° E",
  QA: "25.3° N / 51.5° E",
  KW: "29.4° N / 48.0° E",
  BH: "26.2° N / 50.6° E",
  OM: "23.6° N / 58.5° E",
  TR: "39.9° N / 32.9° E",
  MY: "3.1° N / 101.7° E",
  SG: "1.4° N / 103.8° E",
  CN: "39.9° N / 116.4° E",
  JP: "35.7° N / 139.7° E",
  PK: "33.7° N / 73.1° E",
  IN: "28.6° N / 77.2° E",
  ZA: "25.7° S / 28.2° E",
};

export const getCountryCoords = (code: string | null | undefined) =>
  code ? COORDS[code.toUpperCase()] ?? "—" : "—";
