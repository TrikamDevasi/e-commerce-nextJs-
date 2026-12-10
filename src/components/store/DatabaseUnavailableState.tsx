import Link from "next/link";
import { Database } from "lucide-react";

interface DatabaseUnavailableStateProps {
  title?: string;
}

export function DatabaseUnavailableState({
  title = "Database connection unavailable",
}: DatabaseUnavailableStateProps) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
      <div className="rounded-2xl border border-amber-200 bg-white p-8 text-center shadow-sm space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-800">
          <Database className="h-6 w-6" />
        </div>
        <h2 className="font-display text-2xl font-semibold text-stone-950">
          {title}
        </h2>
        <p className="text-sm leading-relaxed text-stone-600">
          This storefront requires a reachable MongoDB database. In your
          deployment settings, verify that{" "}
          <code className="rounded bg-stone-100 px-1.5 py-0.5 font-mono text-xs text-stone-900">
            MONGODB_URI
          </code>{" "}
          and{" "}
          <code className="rounded bg-stone-100 px-1.5 py-0.5 font-mono text-xs text-stone-900">
            AUTH_SECRET
          </code>{" "}
          are configured and your MongoDB network access allows connections.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            href="/api/health"
            className="rounded-lg bg-stone-900 px-4 py-2 text-xs font-medium text-white hover:bg-stone-800"
          >
            Check /api/health
          </Link>
          <Link
            href="/"
            className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-xs font-medium text-stone-900 hover:bg-stone-50"
          >
            Retry
          </Link>
        </div>
      </div>
    </div>
  );
}
