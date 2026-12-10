import { BrandMark } from "@/components/BrandMark";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-[#212121] text-[#FDFDFD]">
      <header className="border-b border-[#374151] bg-[#212121]">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-8">
          <BrandMark />
          <p className="text-xs font-light text-[#A1A1AA] hidden sm:block">
            Encrypted session access
          </p>
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-md">{children}</div>
      </main>
    </div>
  );
}
