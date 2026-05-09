import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import type { CountryFeature } from "../types/country";

type Props = {
  features: CountryFeature[];
  onPick: (feature: CountryFeature) => void;
};

const MAX_RESULTS = 8;

export default function SearchBar({ features, onPick }: Props) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();

  // Cmd/Ctrl-K to focus search
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Close on outside click
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (!containerRef.current) return;
      if (!containerRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const sortedFeatures = useMemo(
    () =>
      [...features].sort((a, b) =>
        a.properties.ADMIN.localeCompare(b.properties.ADMIN)
      ),
    [features]
  );

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const scored: Array<{ f: CountryFeature; score: number }> = [];
    for (const f of sortedFeatures) {
      const name = f.properties.ADMIN.toLowerCase();
      const long = (f.properties.NAME_LONG || "").toLowerCase();
      const formal = (f.properties.FORMAL_EN || "").toLowerCase();
      const iso2 = (f.properties.ISO_A2 || "").toLowerCase();
      const iso3 = (f.properties.ISO_A3 || "").toLowerCase();
      let score = -1;
      if (name === q || iso2 === q || iso3 === q) score = 100;
      else if (name.startsWith(q)) score = 80;
      else if (long.startsWith(q) || formal.startsWith(q)) score = 70;
      else if (name.includes(q)) score = 50;
      else if (long.includes(q) || formal.includes(q)) score = 40;
      if (score >= 0) scored.push({ f, score });
    }
    scored.sort((a, b) => b.score - a.score || a.f.properties.ADMIN.localeCompare(b.f.properties.ADMIN));
    return scored.slice(0, MAX_RESULTS).map((s) => s.f);
  }, [query, sortedFeatures]);

  const pick = (f: CountryFeature) => {
    onPick(f);
    setQuery("");
    setOpen(false);
    inputRef.current?.blur();
  };

  const onInputKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((a) => Math.min(a + 1, Math.max(results.length - 1, 0)));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter") {
      if (results[active]) {
        e.preventDefault();
        pick(results[active]);
      }
    } else if (e.key === "Escape") {
      setOpen(false);
      setQuery("");
    }
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-md">
      <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2 text-sm text-white shadow-lg backdrop-blur-md focus-within:border-sky-400/40 focus-within:bg-white/[0.07] focus-within:ring-2 focus-within:ring-sky-400/30">
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-[var(--color-fg-muted)]"
          aria-hidden
        >
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
            setOpen(true);
          }}
          onFocus={() => query && setOpen(true)}
          onKeyDown={onInputKeyDown}
          placeholder="Search a country…"
          className="min-w-0 flex-1 bg-transparent text-white placeholder:text-[var(--color-fg-muted)] focus:outline-none"
          aria-label="Search countries"
          role="combobox"
          aria-expanded={open && results.length > 0}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={
            open && results[active]
              ? `${listboxId}-opt-${active}`
              : undefined
          }
        />
        <kbd className="hidden items-center gap-0.5 rounded border border-white/10 bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-[var(--color-fg-muted)] sm:inline-flex">
          ⌘K
        </kbd>
      </div>

      {open && results.length > 0 && (
        <ul
          id={listboxId}
          role="listbox"
          className="thin-scroll absolute left-0 right-0 top-full mt-2 max-h-80 overflow-y-auto rounded-2xl border border-white/10 bg-[rgba(10,12,18,0.92)] py-1 shadow-2xl backdrop-blur-xl"
        >
          {results.map((f, i) => {
            const iso2 = f.properties.ISO_A2;
            return (
              <li
                key={f.properties.ADMIN + (f.properties.ISO_A3 || i)}
                id={`${listboxId}-opt-${i}`}
                role="option"
                aria-selected={i === active}
                onMouseEnter={() => setActive(i)}
                onMouseDown={(e) => {
                  e.preventDefault();
                  pick(f);
                }}
                className={`flex cursor-pointer items-center gap-3 px-3 py-2 text-sm ${
                  i === active
                    ? "bg-sky-400/15 text-white"
                    : "text-[var(--color-fg)]"
                }`}
              >
                <span className="text-base" aria-hidden>
                  {iso2 && iso2 !== "-99" ? isoToFlagEmoji(iso2) : "🌐"}
                </span>
                <span className="flex-1 truncate">{f.properties.ADMIN}</span>
                <span className="font-mono text-[10px] text-[var(--color-fg-muted)]">
                  {f.properties.ISO_A3 && f.properties.ISO_A3 !== "-99"
                    ? f.properties.ISO_A3
                    : ""}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function isoToFlagEmoji(iso2: string): string {
  if (!/^[A-Za-z]{2}$/.test(iso2)) return "";
  const A = 0x1f1e6;
  const codes = iso2.toUpperCase().split("").map((c) => A + (c.charCodeAt(0) - 65));
  return String.fromCodePoint(...codes);
}
