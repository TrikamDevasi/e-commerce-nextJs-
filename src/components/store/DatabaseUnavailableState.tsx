import Link from "next/link";
import { Database } from "lucide-react";

interface DatabaseUnavailableStateProps {
  title?: string;
}

export function DatabaseUnavailableState({
  title = "Database connection unavailable",
}: DatabaseUnavailableStateProps) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:px-8">
      <div className="rounded-[8px] border border-[#374151] bg-[#212121] p-8 text-center space-y-5">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[4px] border border-[#374151] text-[#9E9EFF]">
          <Database className="h-5 w-5" />
        </div>
        <h2 className="font-display text-3xl font-black text-[#FDFDFD]">
          {title}
        </h2>
        <p className="text-[14.688px] font-light leading-relaxed text-[#A1A1AA]">
          This storefront requires a reachable MongoDB database. Verify that{" "}
          <code className="rounded-[4px] border border-[#374151] bg-[#1A1A1A] px-1.5 py-0.5 font-mono text-xs text-[#FDFDFD]">
            MONGODB_URI
          </code>{" "}
          and{" "}
          <code className="rounded-[4px] border border-[#374151] bg-[#1A1A1A] px-1.5 py-0.5 font-mono text-xs text-[#FDFDFD]">
            AUTH_SECRET
          </code>{" "}
          are configured in your environment settings.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link href="/api/health" className="btn-primary">
            Check /api/health
          </Link>
          <Link href="/" className="btn-secondary">
            Retry
          </Link>
        </div>
      </div>
    </div>
  );
}
