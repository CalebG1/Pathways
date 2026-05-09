import type { ReactNode } from "react";

type Props = {
  search: ReactNode;
  panelOpen: boolean;
};

export default function Header({ search, panelOpen }: Props) {
  return (
    <header
      className={`pointer-events-none absolute left-0 top-0 z-20 flex items-center justify-between gap-4 px-4 py-4 transition-[right] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:px-6 ${
        panelOpen ? "right-0 md:right-[28rem]" : "right-0"
      }`}
    >
      <div className="pointer-events-auto flex items-center gap-2 text-white">
        <Logo />
        <span className="text-base font-semibold tracking-tight">Atlas</span>
        <span className="hidden text-xs text-[var(--color-fg-muted)] sm:inline">
          / Spin the world
        </span>
      </div>
      <div className="pointer-events-auto flex-1">
        <div className="mx-auto w-full max-w-md">{search}</div>
      </div>
      <div className="pointer-events-auto hidden text-xs text-[var(--color-fg-muted)] md:flex md:items-center md:gap-3">
        <Hint icon={<DragIcon />}>Drag to spin</Hint>
        <Hint icon={<ScrollIcon />}>Scroll to zoom</Hint>
      </div>
    </header>
  );
}

function Logo() {
  return (
    <span
      aria-hidden
      className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-sky-400/30 to-indigo-500/30 ring-1 ring-white/10"
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="text-sky-300"
      >
        <circle cx="12" cy="12" r="9" />
        <ellipse cx="12" cy="12" rx="9" ry="3.5" />
        <path d="M3 12h18" />
        <path d="M12 3c2.5 3 2.5 15 0 18" />
        <path d="M12 3c-2.5 3-2.5 15 0 18" />
      </svg>
    </span>
  );
}

function Hint({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1">
      {icon}
      {children}
    </span>
  );
}

function DragIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M5 9l-3 3 3 3" />
      <path d="M9 5l3-3 3 3" />
      <path d="M15 19l-3 3-3-3" />
      <path d="M19 9l3 3-3 3" />
      <path d="M2 12h20" />
      <path d="M12 2v20" />
    </svg>
  );
}

function ScrollIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <rect x="6" y="3" width="12" height="18" rx="6" />
      <line x1="12" y1="7" x2="12" y2="11" />
    </svg>
  );
}
