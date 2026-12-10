"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Boxes,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  ShoppingCart,
  Store,
  Users,
  X,
} from "lucide-react";
import { BrandMark } from "@/components/BrandMark";

const NAV_ITEMS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/products", label: "Products", icon: Package, exact: false },
  { href: "/admin/categories", label: "Categories", icon: FolderTree, exact: false },
  { href: "/admin/inventory", label: "Inventory", icon: Boxes, exact: false },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart, exact: false },
  { href: "/admin/users", label: "Users", icon: Users, exact: false },
];

export function AdminSidebar({
  adminName,
  adminEmail,
}: {
  adminName: string;
  adminEmail: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const navContent = (
    <div className="flex h-full flex-col justify-between">
      <div className="space-y-6">
        <div className="px-1">
          <BrandMark href="/admin" />
          <p className="mt-2 inline-block rounded-[4px] border border-[#374151] px-2 py-0.5 text-xs font-normal text-[#9E9EFF]">
            Admin Console
          </p>
        </div>

        <nav aria-label="Admin navigation" className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-[4px] px-3 py-2.5 text-[14.688px] font-normal transition-colors ${
                  active
                    ? "bg-[#FDFDFD] text-[#212121]"
                    : "text-[#A1A1AA] hover:text-[#FDFDFD] hover:bg-[#1A1A1A]"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 border-t border-[#374151] pt-4">
        <div className="px-1">
          <p className="text-xs font-medium text-[#FDFDFD] truncate">
            {adminName}
          </p>
          <p className="text-xs font-mono text-[#A1A1AA] truncate">
            {adminEmail}
          </p>
        </div>
        <Link href="/" className="btn-secondary w-full justify-start text-xs">
          <Store className="h-3.5 w-3.5" />
          Back to Storefront
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2 rounded-[4px] px-3 py-2 text-xs font-normal text-[#FF6B6B] hover:bg-[#1A1A1A] cursor-pointer transition-colors"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <>
      <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#374151] bg-[#212121] px-4 lg:hidden">
        <BrandMark href="/admin" />
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle admin menu"
          className="flex h-9 w-9 items-center justify-center rounded-[4px] border border-[#374151] text-[#FDFDFD] cursor-pointer"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-64 border-r border-[#374151] bg-[#212121] p-4">
            {navContent}
          </aside>
        </div>
      )}

      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:border-r lg:border-[#374151] lg:bg-[#212121] lg:p-5">
        <div className="sticky top-5 h-[calc(100vh-2.5rem)]">{navContent}</div>
      </aside>
    </>
  );
}
