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
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <p className="font-mono text-xs uppercase tracking-widest text-rose-700">
        Application Error
      </p>
      <h1 className="mt-2 font-display text-3xl font-semibold text-stone-950">
        Something went wrong
      </h1>
      <p className="mt-2 max-w-md text-sm text-stone-600">
        {error.message || "An unexpected error occurred while loading this page."}
      </p>
      {error.digest && (
        <p className="mt-2 font-mono text-xs text-stone-400">
          Digest: {error.digest}
        </p>
      )}
      <div className="mt-6 flex gap-3">
        <button
          type="button"
          onClick={reset}
          className="rounded-lg bg-stone-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-stone-800 cursor-pointer"
        >
          Try again
        </button>
        <Link
          href="/"
          className="rounded-lg border border-stone-300 bg-white px-5 py-2.5 text-sm font-medium text-stone-900 hover:bg-stone-50"
        >
          Go home
        </Link>
      </div>
    </div>
  );
}
