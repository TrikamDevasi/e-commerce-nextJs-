import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login?next=/admin");
  }

  if (user.role !== "admin") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#212121] px-4 text-[#FDFDFD]">
        <div className="max-w-md ds-card p-8 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[4px] border border-[#FF6B6B]/60 text-[#FF6B6B]">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <h1 className="font-display text-4xl font-black text-[#FDFDFD]">
            Admin access required
          </h1>
          <p className="text-sm font-light text-[#A1A1AA]">
            Your account ({user.email}) is signed in as a customer and does not
            have administrator privileges.
          </p>
          <Link href="/" className="btn-primary">
            Return to Storefront
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#212121] text-[#FDFDFD]">
      <AdminSidebar adminName={user.name} adminEmail={user.email} />
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  );
}
