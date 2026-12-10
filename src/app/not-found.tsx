import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center bg-[#212121] px-4 text-center text-[#FDFDFD]">
      <span className="font-display text-[64px] font-black leading-none text-[#9E9EFF]">
        404
      </span>
      <h1 className="mt-2 font-display text-4xl font-black text-[#FDFDFD]">
        Page not found
      </h1>
      <p className="mt-2 max-w-md text-[14.688px] font-light text-[#A1A1AA]">
        The item or route you requested is unavailable or has moved.
      </p>
      <Link href="/" className="btn-primary mt-6">
        Return to Storefront
      </Link>
    </div>
  );
}
