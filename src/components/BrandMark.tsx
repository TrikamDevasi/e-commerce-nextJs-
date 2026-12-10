import Link from "next/link";

interface BrandMarkProps {
  href?: string;
}

export function BrandMark({ href = "/" }: BrandMarkProps) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-3 group focus:outline-none focus-visible:ring-1 focus-visible:ring-[#9E9EFF]"
    >
      <span className="flex h-8 w-8 items-center justify-center border border-[#374151] bg-[#212121] text-[#FDFDFD] transition-colors duration-150 group-hover:border-[#9E9EFF] group-hover:text-[#9E9EFF]">
        <svg
          viewBox="0 0 24 24"
          className="h-4 w-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          aria-hidden="true"
        >
          <path d="M5 7h14l-1.5 11h-11L5 7Z" />
          <path d="M9 7V5a3 3 0 0 1 6 0v2" />
        </svg>
      </span>
      <span className="font-display text-2xl font-black tracking-tight leading-none text-[#FDFDFD]">
        Kanso Market
      </span>
    </Link>
  );
}
