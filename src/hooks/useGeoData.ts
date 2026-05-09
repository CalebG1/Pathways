import { useEffect, useState } from "react";
import type { CountryFeature } from "../types/country";

type GeoState = {
  features: CountryFeature[];
  loading: boolean;
  error: Error | null;
};

const GEOJSON_URL = "/geo/ne_110m_admin_0_countries.geojson";

let cache: CountryFeature[] | null = null;
let inflight: Promise<CountryFeature[]> | null = null;

function fetchFeatures(): Promise<CountryFeature[]> {
  if (cache) return Promise.resolve(cache);
  if (inflight) return inflight;
  inflight = fetch(GEOJSON_URL)
    .then((res) => {
      if (!res.ok) throw new Error(`Failed to load GeoJSON: ${res.status}`);
      return res.json();
    })
    .then((data: GeoJSON.FeatureCollection) => {
      // Filter Antarctica — it dominates the southern view and isn't useful here
      const features = (data.features as CountryFeature[]).filter(
        (f) => f.properties.ISO_A2 !== "AQ" && f.properties.ADMIN !== "Antarctica"
      );
      cache = features;
      return features;
    })
    .finally(() => {
      inflight = null;
    });
  return inflight;
}

export function useGeoData(): GeoState {
  const [state, setState] = useState<GeoState>({
    features: cache ?? [],
    loading: !cache,
    error: null,
  });

  useEffect(() => {
    let alive = true;
    fetchFeatures()
      .then((features) => {
        if (alive) setState({ features, loading: false, error: null });
      })
      .catch((error: Error) => {
        if (alive) setState({ features: [], loading: false, error });
      });
    return () => {
      alive = false;
    };
  }, []);

  return state;
}
