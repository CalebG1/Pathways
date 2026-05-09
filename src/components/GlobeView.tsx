import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Globe, { type GlobeMethods } from "react-globe.gl";
import type { CountryFeature } from "../types/country";

type Props = {
  features: CountryFeature[];
  selectedIso: string | null;
  panelOpen: boolean;
  onSelect: (feature: CountryFeature, coords: { lat: number; lng: number }) => void;
};

export type GlobeHandle = {
  flyTo: (lat: number, lng: number, altitude?: number, ms?: number) => void;
};

const IDLE_RESUME_MS = 4500;
const AUTO_ROTATE_SPEED = 0.32;

const GlobeView = forwardRef<GlobeHandle, Props>(function GlobeView(
  { features, selectedIso, panelOpen, onSelect },
  ref
) {
  const globeRef = useRef<GlobeMethods | undefined>(undefined);
  const containerRef = useRef<HTMLDivElement>(null);
  const idleTimerRef = useRef<number | null>(null);

  const [size, setSize] = useState({ width: 0, height: 0 });
  const [hovered, setHovered] = useState<CountryFeature | null>(null);

  // Track size of the container so the globe fills it responsively
  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () =>
      setSize({ width: el.clientWidth, height: el.clientHeight });
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Configure controls + initial view once the globe is ready
  useEffect(() => {
    const g = globeRef.current;
    if (!g) return;
    const controls = g.controls();
    controls.autoRotate = true;
    controls.autoRotateSpeed = AUTO_ROTATE_SPEED;
    controls.enableZoom = true;
    controls.minDistance = 180;
    controls.maxDistance = 600;
    controls.enablePan = false;

    const onStart = () => {
      controls.autoRotate = false;
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
    };
    const onEnd = () => {
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = window.setTimeout(() => {
        controls.autoRotate = true;
      }, IDLE_RESUME_MS);
    };
    controls.addEventListener("start", onStart);
    controls.addEventListener("end", onEnd);

    g.pointOfView({ lat: 20, lng: 0, altitude: 2.4 }, 0);

    return () => {
      controls.removeEventListener("start", onStart);
      controls.removeEventListener("end", onEnd);
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
    };
  }, []);

  useImperativeHandle(
    ref,
    () => ({
      flyTo: (lat, lng, altitude = 1.4, ms = 1200) => {
        globeRef.current?.pointOfView({ lat, lng, altitude }, ms);
      },
    }),
    []
  );

  const polygonAltitude = useCallback(
    (d: object) => {
      const f = d as CountryFeature;
      if (selectedIso && isoOf(f) === selectedIso) return 0.06;
      if (f === hovered) return 0.04;
      return 0.008;
    },
    [hovered, selectedIso]
  );

  const polygonCapColor = useCallback(
    (d: object) => {
      const f = d as CountryFeature;
      if (selectedIso && isoOf(f) === selectedIso) return "rgba(125,211,252,0.95)";
      if (f === hovered) return "rgba(125,211,252,0.85)";
      return "rgba(120,180,255,0.45)";
    },
    [hovered, selectedIso]
  );

  const polygonSideColor = useCallback(
    (d: object) => {
      const f = d as CountryFeature;
      if (selectedIso && isoOf(f) === selectedIso) return "rgba(79,195,247,0.55)";
      if (f === hovered) return "rgba(79,195,247,0.45)";
      return "rgba(11,16,32,0.35)";
    },
    [hovered, selectedIso]
  );

  const polygonLabel = useMemo(
    () => (d: object) => {
      const { properties } = d as CountryFeature;
      const iso2 =
        properties.ISO_A2 && properties.ISO_A2 !== "-99" ? properties.ISO_A2 : "";
      const flag = iso2 ? isoToFlagEmoji(iso2) : "";
      return `<div><span style="margin-right:6px">${flag}</span><b>${properties.ADMIN}</b></div>`;
    },
    []
  );

  const handleHover = useCallback((d: object | null) => {
    setHovered(d as CountryFeature | null);
    if (containerRef.current) {
      containerRef.current.style.cursor = d ? "pointer" : "grab";
    }
  }, []);

  const handleClick = useCallback(
    (
      d: object,
      _evt: MouseEvent,
      coords: { lat: number; lng: number; altitude: number }
    ) => {
      const feature = d as CountryFeature;
      onSelect(feature, { lat: coords.lat, lng: coords.lng });
      const controls = globeRef.current?.controls();
      if (controls) {
        controls.autoRotate = false;
        if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
      }
      globeRef.current?.pointOfView(
        { lat: coords.lat, lng: coords.lng, altitude: 1.4 },
        1200
      );
    },
    [onSelect]
  );

  return (
    <div
      ref={containerRef}
      className={`absolute bottom-0 left-0 top-0 select-none transition-[right] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        panelOpen ? "right-0 md:right-[28rem]" : "right-0"
      }`}
      style={{ cursor: "grab" }}
      role="img"
      aria-label="Interactive 3D globe of the world. Drag to rotate, scroll to zoom, click a country to view details."
    >
      {size.width > 0 && size.height > 0 && (
        <Globe
          ref={globeRef}
          width={size.width}
          height={size.height}
          backgroundColor="rgba(0,0,0,0)"
          backgroundImageUrl="//unpkg.com/three-globe/example/img/night-sky.png"
          globeImageUrl="//unpkg.com/three-globe/example/img/earth-night.jpg"
          showAtmosphere
          atmosphereColor="#4fc3f7"
          atmosphereAltitude={0.22}
          polygonsData={features}
          polygonGeoJsonGeometry="geometry"
          polygonAltitude={polygonAltitude}
          polygonCapColor={polygonCapColor}
          polygonSideColor={polygonSideColor}
          polygonStrokeColor={() => "rgba(11,16,32,0.85)"}
          polygonLabel={polygonLabel}
          polygonsTransitionDuration={250}
          onPolygonHover={handleHover}
          onPolygonClick={handleClick}
        />
      )}
    </div>
  );
});

function isoOf(f: CountryFeature): string | null {
  const a3 = f.properties.ISO_A3;
  if (a3 && a3 !== "-99") return a3.toUpperCase();
  const adm = f.properties.ADM0_A3;
  if (adm && adm !== "-99") return adm.toUpperCase();
  return null;
}

function isoToFlagEmoji(iso2: string): string {
  if (!/^[A-Za-z]{2}$/.test(iso2)) return "";
  const A = 0x1f1e6;
  const codes = iso2.toUpperCase().split("").map((c) => A + (c.charCodeAt(0) - 65));
  return String.fromCodePoint(...codes);
}

export default GlobeView;
