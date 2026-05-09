import type { CountryDetails } from "../types/country";

const FIELDS = [
  "name",
  "cca2",
  "cca3",
  "flag",
  "flags",
  "capital",
  "region",
  "subregion",
  "languages",
  "currencies",
  "population",
  "area",
  "timezones",
  "latlng",
  "maps",
  "tld",
  "borders",
  "car",
  "startOfWeek",
].join(",");

const ALL_URL = `https://restcountries.com/v3.1/all?fields=${FIELDS}`;
const ALPHA_URL = (code: string) =>
  `https://restcountries.com/v3.1/alpha/${encodeURIComponent(code)}?fields=${FIELDS}`;

let allCache: CountryDetails[] | null = null;
let allInflight: Promise<CountryDetails[]> | null = null;
const byCode = new Map<string, CountryDetails>();

function indexCountry(c: CountryDetails) {
  if (c.cca2) byCode.set(c.cca2.toUpperCase(), c);
  if (c.cca3) byCode.set(c.cca3.toUpperCase(), c);
}

export function getAllCountries(): Promise<CountryDetails[]> {
  if (allCache) return Promise.resolve(allCache);
  if (allInflight) return allInflight;
  allInflight = fetch(ALL_URL)
    .then((res) => {
      if (!res.ok) throw new Error(`Failed to fetch countries: ${res.status}`);
      return res.json() as Promise<CountryDetails[]>;
    })
    .then((list) => {
      list.forEach(indexCountry);
      allCache = list;
      return list;
    })
    .finally(() => {
      allInflight = null;
    });
  return allInflight;
}

const inflightByCode = new Map<string, Promise<CountryDetails | null>>();

export function getCountryByCode(code: string): Promise<CountryDetails | null> {
  const key = code.toUpperCase();
  const cached = byCode.get(key);
  if (cached) return Promise.resolve(cached);

  const existing = inflightByCode.get(key);
  if (existing) return existing;

  const p = (async () => {
    if (!allCache) {
      try {
        await getAllCountries();
        const after = byCode.get(key);
        if (after) return after;
      } catch {
        // fall through to direct fetch
      }
    }
    try {
      const res = await fetch(ALPHA_URL(key));
      if (!res.ok) return null;
      const data = (await res.json()) as CountryDetails | CountryDetails[];
      const c = Array.isArray(data) ? data[0] : data;
      if (c) indexCountry(c);
      return c ?? null;
    } catch {
      return null;
    }
  })().finally(() => {
    inflightByCode.delete(key);
  });

  inflightByCode.set(key, p);
  return p;
}
