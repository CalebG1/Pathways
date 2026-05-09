import { useCallback, useMemo, useRef, useState } from "react";
import GlobeView, { type GlobeHandle } from "./components/GlobeView";
import CountryPanel from "./components/CountryPanel";
import SearchBar from "./components/SearchBar";
import Header from "./components/Header";
import { useGeoData } from "./hooks/useGeoData";
import { isoCodeFor } from "./lib/matchByISO";
import type { CountryFeature } from "./types/country";

export default function App() {
  const { features, loading: geoLoading, error: geoError } = useGeoData();
  const globeRef = useRef<GlobeHandle>(null);

  const [selected, setSelected] = useState<{
    iso: string;
    name: string;
  } | null>(null);

  const handleSelect = useCallback(
    (
      feature: CountryFeature,
      coords: { lat: number; lng: number }
    ) => {
      const iso = isoCodeFor(feature.properties);
      if (!iso) return;
      setSelected({ iso, name: feature.properties.ADMIN });
      globeRef.current?.flyTo(coords.lat, coords.lng, 1.4, 1200);
    },
    []
  );

  const handlePickFromSearch = useCallback((feature: CountryFeature) => {
    const iso = isoCodeFor(feature.properties);
    if (!iso) return;
    setSelected({ iso, name: feature.properties.ADMIN });
    const center = featureCenter(feature);
    if (center) {
      globeRef.current?.flyTo(center.lat, center.lng, 1.4, 1400);
    }
  }, []);

  const handleClose = useCallback(() => setSelected(null), []);

  const selectedIso = selected?.iso ?? null;

  const search = useMemo(
    () => <SearchBar features={features} onPick={handlePickFromSearch} />,
    [features, handlePickFromSearch]
  );

  return (
    <div className="relative h-full w-full overflow-hidden">
      <GlobeView
        ref={globeRef}
        features={features}
        selectedIso={selectedIso}
        panelOpen={selectedIso !== null}
        onSelect={handleSelect}
      />

      <Header search={search} panelOpen={selectedIso !== null} />

      <CountryPanel
        isoCode={selectedIso}
        fallbackName={selected?.name}
        onClose={handleClose}
      />

      {geoLoading && <LoadingOverlay />}
      {geoError && <ErrorOverlay message={geoError.message} />}
    </div>
  );
}

function LoadingOverlay() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none absolute inset-0 z-10 grid place-items-center"
    >
      <div className="flex items-center gap-3 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white backdrop-blur-md">
        <span className="h-2 w-2 animate-pulse rounded-full bg-sky-400" />
        Loading globe…
      </div>
    </div>
  );
}

function ErrorOverlay({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="absolute inset-0 z-10 grid place-items-center p-6"
    >
      <div className="max-w-sm rounded-xl border border-red-400/30 bg-red-500/10 p-4 text-sm text-red-100">
        <div className="mb-1 font-semibold">Failed to load globe data</div>
        <div className="text-red-200/80">{message}</div>
      </div>
    </div>
  );
}

/**
 * Compute a representative center for a polygon/multipolygon. Uses the bounding
 * box midpoint, which is good enough for camera-fly purposes (and far cheaper
 * than a real centroid).
 */
function featureCenter(f: CountryFeature): { lat: number; lng: number } | null {
  const geom = f.geometry;
  let minLat = Infinity,
    maxLat = -Infinity,
    minLng = Infinity,
    maxLng = -Infinity;

  const visit = (coords: number[]) => {
    const [lng, lat] = coords;
    if (lat < minLat) minLat = lat;
    if (lat > maxLat) maxLat = lat;
    if (lng < minLng) minLng = lng;
    if (lng > maxLng) maxLng = lng;
  };

  if (geom.type === "Polygon") {
    (geom.coordinates as number[][][]).forEach((ring) => ring.forEach(visit));
  } else if (geom.type === "MultiPolygon") {
    (geom.coordinates as number[][][][]).forEach((poly) =>
      poly.forEach((ring) => ring.forEach(visit))
    );
  } else {
    return null;
  }

  if (!isFinite(minLat) || !isFinite(minLng)) return null;
  return { lat: (minLat + maxLat) / 2, lng: (minLng + maxLng) / 2 };
}
