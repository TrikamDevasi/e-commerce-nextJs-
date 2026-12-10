"use client";

import Link from "next/link";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center bg-[#212121] px-4 text-center text-[#FDFDFD]">
      <h1 className="font-display text-5xl font-black text-[#FDFDFD]">
        Something went wrong
      </h1>
      <p className="mt-3 max-w-md text-[14.688px] font-light text-[#A1A1AA]">
        {error.message || "An unexpected error occurred while loading this page."}
      </p>
      {error.digest && (
        <p className="mt-2 font-mono text-xs text-[#A1A1AA]">
          Digest: {error.digest}
        </p>
      )}
      <div className="mt-6 flex gap-3">
        <button type="button" onClick={reset} className="btn-primary">
          Try again
        </button>
        <Link href="/" className="btn-secondary">
          Go home
        </Link>
      </div>
    </div>
  );
}
