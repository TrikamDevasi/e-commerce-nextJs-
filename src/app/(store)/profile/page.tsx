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
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-amber-800">
            Account
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-stone-950">
            Customer Profile
          </h1>
        </div>
        <Link
          href="/orders"
          className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-xs font-medium text-stone-900 hover:bg-stone-50"
        >
          View Order History
        </Link>
      </div>

      <ProfileForm user={user} />
    </div>
  );
}
