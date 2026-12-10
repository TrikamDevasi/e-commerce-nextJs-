import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { ProfileForm } from "@/components/store/ProfileForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Customer Profile",
};

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?next=/profile");
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-8 space-y-[30px]">
      <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#374151] pb-5">
        <h1 className="font-display text-[48px] sm:text-[64px] font-black leading-[0.95] text-[#FDFDFD]">
          Customer Profile
        </h1>
        <Link href="/orders" className="btn-secondary">
          View Order History
        </Link>
      </div>

      <ProfileForm user={user} />
    </div>
  );
}
