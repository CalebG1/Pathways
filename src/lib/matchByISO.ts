/**
 * Natural Earth's ISO_A3 is sometimes "-99" for disputed/unrecognised regions
 * (Kosovo, N. Cyprus, Somaliland, etc.). Fall back to ADM0_A3 when that
 * happens, then to a manual lookup table for a few known cases. Returns the
 * ISO 3166-1 alpha-3 code we should query the REST Countries API with, or
 * `null` if we have no good mapping.
 */
import type { CountryProps } from "../types/country";

const FALLBACK_BY_NAME: Record<string, string> = {
  Kosovo: "XKX",
  "N. Cyprus": "CYP",
  "Northern Cyprus": "CYP",
  Somaliland: "SOM",
  "Republic of Serbia": "SRB",
  "United States of America": "USA",
  "Republic of the Congo": "COG",
  "Democratic Republic of the Congo": "COD",
  "Ivory Coast": "CIV",
  "Falkland Islands": "FLK",
};

export function isoCodeFor(props: CountryProps): string | null {
  const a3 = props.ISO_A3 && props.ISO_A3 !== "-99" ? props.ISO_A3 : null;
  if (a3) return a3.toUpperCase();
  const adm = props.ADM0_A3 && props.ADM0_A3 !== "-99" ? props.ADM0_A3 : null;
  if (adm) return adm.toUpperCase();
  const fallback =
    FALLBACK_BY_NAME[props.ADMIN] || FALLBACK_BY_NAME[props.NAME];
  return fallback ?? null;
}
