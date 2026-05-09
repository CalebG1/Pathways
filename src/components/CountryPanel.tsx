import { AnimatePresence, motion } from "framer-motion";
import { useEffect } from "react";
import { useCountry } from "../hooks/useCountries";
import type { CountryDetails } from "../types/country";

type Props = {
  isoCode: string | null;
  fallbackName?: string;
  onClose: () => void;
};

export default function CountryPanel({ isoCode, fallbackName, onClose }: Props) {
  const { data, loading, error } = useCountry(isoCode);

  // Close on Escape
  useEffect(() => {
    if (!isoCode) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isoCode, onClose]);

  return (
    <AnimatePresence>
      {isoCode && (
        <motion.aside
          key="panel"
          initial={{ x: "100%", opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: "100%", opacity: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 30 }}
          className="pointer-events-auto absolute right-0 top-0 z-30 flex h-full w-full max-w-md flex-col border-l border-white/10 bg-[var(--color-panel)] shadow-2xl backdrop-blur-xl md:max-w-md"
          aria-label={`Details for ${data?.name.common ?? fallbackName ?? "country"}`}
          role="complementary"
        >
          <PanelHeader
            data={data}
            fallbackName={fallbackName}
            loading={loading}
            onClose={onClose}
          />
          <div className="thin-scroll flex-1 overflow-y-auto px-6 pb-8">
            {error && (
              <div className="rounded-lg border border-red-400/30 bg-red-500/10 p-3 text-sm text-red-200">
                Couldn't load details for this country. {error.message}
              </div>
            )}
            {loading && !data && <PanelSkeleton />}
            {data && <PanelBody data={data} />}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}

function PanelHeader({
  data,
  fallbackName,
  loading,
  onClose,
}: {
  data: CountryDetails | null;
  fallbackName?: string;
  loading: boolean;
  onClose: () => void;
}) {
  const name = data?.name.common ?? fallbackName ?? "…";
  const official = data?.name.official;
  return (
    <header className="sticky top-0 z-10 flex items-start gap-4 border-b border-white/10 bg-[var(--color-panel)] px-6 py-5 backdrop-blur-xl">
      <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-md bg-white/5 ring-1 ring-white/10">
        {data?.flags?.svg ? (
          <img
            src={data.flags.svg}
            alt={data.flags.alt ?? `Flag of ${name}`}
            className="h-full w-full object-cover"
            loading="eager"
          />
        ) : (
          <span className="text-2xl" aria-hidden>
            {data?.flag ?? (loading ? "…" : "")}
          </span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <h2 className="truncate text-xl font-semibold text-white">{name}</h2>
        {official && official !== name && (
          <p className="truncate text-sm text-[var(--color-fg-muted)]">{official}</p>
        )}
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="Close country details"
        className="rounded-md p-2 text-[var(--color-fg-muted)] transition hover:bg-white/5 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/60"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>
    </header>
  );
}

function PanelBody({ data }: { data: CountryDetails }) {
  const langs = data.languages ? Object.values(data.languages) : [];
  const currencies = data.currencies
    ? Object.entries(data.currencies).map(([code, c]) => ({
        code,
        name: c.name,
        symbol: c.symbol,
      }))
    : [];
  const native =
    data.name.nativeName && Object.values(data.name.nativeName)[0]?.common;

  return (
    <div className="space-y-6 pt-6">
      {native && native !== data.name.common && (
        <div>
          <Label>Native name</Label>
          <Value>{native}</Value>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <Stat
          label="Population"
          value={data.population ? formatNumber(data.population) : "—"}
        />
        <Stat
          label="Area"
          value={data.area ? `${formatNumber(data.area)} km²` : "—"}
        />
        <Stat label="Region" value={data.region ?? "—"} />
        <Stat label="Subregion" value={data.subregion ?? "—"} />
      </div>

      <Section title="Capital">
        {data.capital && data.capital.length > 0 ? (
          <ChipGroup items={data.capital} />
        ) : (
          <Empty>No capital</Empty>
        )}
      </Section>

      <Section title="Languages">
        {langs.length > 0 ? <ChipGroup items={langs} /> : <Empty>No data</Empty>}
      </Section>

      <Section title="Currencies">
        {currencies.length > 0 ? (
          <ul className="space-y-1.5">
            {currencies.map((c) => (
              <li
                key={c.code}
                className="flex items-baseline justify-between gap-3 text-sm"
              >
                <span className="text-white">
                  {c.name}
                  {c.symbol ? (
                    <span className="ml-2 text-[var(--color-fg-muted)]">
                      {c.symbol}
                    </span>
                  ) : null}
                </span>
                <span className="font-mono text-xs text-[var(--color-fg-muted)]">
                  {c.code}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <Empty>No data</Empty>
        )}
      </Section>

      {data.timezones && data.timezones.length > 0 && (
        <Section title="Timezones">
          <ChipGroup items={data.timezones.slice(0, 12)} />
          {data.timezones.length > 12 && (
            <p className="mt-2 text-xs text-[var(--color-fg-muted)]">
              + {data.timezones.length - 12} more
            </p>
          )}
        </Section>
      )}

      {data.tld && data.tld.length > 0 && (
        <Section title="Top-level domain">
          <ChipGroup items={data.tld} mono />
        </Section>
      )}

      {data.maps?.googleMaps && (
        <a
          href={data.maps.googleMaps}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white transition hover:border-sky-400/40 hover:bg-sky-400/10"
        >
          Open in Google Maps
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <path d="M7 17L17 7" />
            <path d="M8 7h9v9" />
          </svg>
        </a>
      )}
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <Label>{title}</Label>
      <div className="mt-2">{children}</div>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-white/5 bg-white/[0.03] px-3 py-2.5">
      <div className="text-[11px] uppercase tracking-wider text-[var(--color-fg-muted)]">
        {label}
      </div>
      <div className="mt-0.5 truncate text-sm font-medium text-white">
        {value}
      </div>
    </div>
  );
}

function ChipGroup({ items, mono = false }: { items: string[]; mono?: boolean }) {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {items.map((it) => (
        <li
          key={it}
          className={`rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-white ${mono ? "font-mono" : ""}`}
        >
          {it}
        </li>
      ))}
    </ul>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <div className="text-[11px] uppercase tracking-[0.14em] text-[var(--color-fg-muted)]">
      {children}
    </div>
  );
}
function Value({ children }: { children: React.ReactNode }) {
  return <div className="mt-1 text-sm text-white">{children}</div>;
}
function Empty({ children }: { children: React.ReactNode }) {
  return <div className="text-sm text-[var(--color-fg-muted)]">{children}</div>;
}

function PanelSkeleton() {
  return (
    <div className="space-y-4 pt-6">
      <div className="h-3 w-24 animate-pulse rounded bg-white/10" />
      <div className="grid grid-cols-2 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-14 animate-pulse rounded-lg bg-white/5"
            style={{ animationDelay: `${i * 80}ms` }}
          />
        ))}
      </div>
      <div className="h-20 animate-pulse rounded-lg bg-white/5" />
      <div className="h-32 animate-pulse rounded-lg bg-white/5" />
    </div>
  );
}

function formatNumber(n: number) {
  return new Intl.NumberFormat("en-US").format(n);
}
