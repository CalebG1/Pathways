export type CountryFeature = {
  type: "Feature";
  properties: CountryProps;
  geometry: GeoJSON.Polygon | GeoJSON.MultiPolygon;
};

export type CountryProps = {
  ADMIN: string;
  NAME: string;
  NAME_LONG: string;
  FORMAL_EN: string | null;
  ISO_A2: string;
  ISO_A3: string;
  ADM0_A3: string;
  CONTINENT?: string;
  REGION_UN?: string;
  SUBREGION?: string;
  POP_EST?: number;
  GDP_MD_EST?: number;
  [key: string]: unknown;
};

export type CountryDetails = {
  cca2: string;
  cca3: string;
  name: {
    common: string;
    official: string;
    nativeName?: Record<string, { common: string; official: string }>;
  };
  flag: string;
  flags: { svg: string; png: string; alt?: string };
  capital?: string[];
  region?: string;
  subregion?: string;
  languages?: Record<string, string>;
  currencies?: Record<string, { name: string; symbol?: string }>;
  population?: number;
  area?: number;
  timezones?: string[];
  latlng?: [number, number];
  maps?: { googleMaps?: string; openStreetMaps?: string };
  tld?: string[];
  borders?: string[];
  car?: { side?: "left" | "right" };
  startOfWeek?: string;
};
