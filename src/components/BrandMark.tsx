import Link from "next/link";

interface BrandMarkProps {
  href?: string;
  invert?: boolean;
}

export function BrandMark({ href = "/", invert = false }: BrandMarkProps) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-2.5 group focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 rounded-md"
    >
      <span
        className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-colors duration-200 ${
          invert
            ? "bg-stone-100 text-stone-950 border-stone-300"
            : "bg-stone-900 text-stone-50 border-stone-800 group-hover:bg-amber-700 group-hover:border-amber-700"
        }`}
      >
        <svg
          viewBox="0 0 24 24"
          className="h-4 w-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="M5 7h14l-1.5 11h-11L5 7Z" />
          <path d="M9 7V5a3 3 0 0 1 6 0v2" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`font-display text-lg font-semibold tracking-tight ${
            invert ? "text-stone-50" : "text-stone-950"
          }`}
        >
          Kanso Market
        </span>
        <span
          className={`text-[10px] uppercase tracking-[0.18em] ${
            invert ? "text-stone-400" : "text-stone-500"
          }`}
        >
          Everyday Objects
        </span>
      </span>
    </Link>
  );
}
