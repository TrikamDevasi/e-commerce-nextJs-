import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <p className="font-mono text-xs uppercase tracking-widest text-amber-800">
        404
      </p>
      <h1 className="mt-2 font-display text-3xl font-semibold text-stone-950">
        Page not found
      </h1>
      <p className="mt-2 max-w-md text-sm text-stone-600">
        The item or page you requested is unavailable or has moved.
      </p>
      <Link
        href="/"
        className="mt-6 rounded-lg bg-stone-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-stone-800 transition-colors"
      >
        Return to Storefront
      </Link>
    </div>
  );
}
