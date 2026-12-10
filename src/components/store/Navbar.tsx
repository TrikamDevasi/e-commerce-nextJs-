"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Heart,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { useStore } from "@/components/store/StoreProviders";
import type { CategoryDTO } from "@/types/store";

interface NavbarProps {
  categories: CategoryDTO[];
  user: {
    id: string;
    name: string;
    email: string;
    role: "customer" | "admin";
  } | null;
}

export function Navbar({ categories, user }: NavbarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { itemCount, wishlistIds, openDrawer, hydrated } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    if (trimmed) {
      router.push(`/products?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/products");
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setAccountMenuOpen(false);
    setMobileOpen(false);
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[#374151] bg-[#212121]">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center border border-[#374151] rounded-[4px] text-[#FDFDFD] hover:border-[#FDFDFD] lg:hidden cursor-pointer transition-colors"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
          <BrandMark />
        </div>

        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-7"
        >
          <Link
            href="/products"
            className={`text-[14.688px] font-normal transition-colors ${
              pathname === "/products"
                ? "text-[#9E9EFF]"
                : "text-[#FDFDFD] hover:text-[#9E9EFF]"
            }`}
          >
            All Objects
          </Link>
          {categories.slice(0, 4).map((cat) => {
            const active = pathname === `/categories/${cat.slug}`;
            return (
              <Link
                key={cat.id}
                href={`/categories/${cat.slug}`}
                className={`text-[14.688px] font-normal transition-colors ${
                  active
                    ? "text-[#9E9EFF]"
                    : "text-[#A1A1AA] hover:text-[#FDFDFD]"
                }`}
              >
                {cat.name}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label="Search catalog"
            className="inline-flex h-10 items-center gap-2 rounded-[4px] border border-[#374151] px-3 text-[14.688px] font-normal text-[#FDFDFD] hover:border-[#FDFDFD] cursor-pointer transition-colors"
          >
            <Search className="h-4 w-4" />
            <span className="hidden md:inline">Search</span>
          </button>

          <Link
            href="/wishlist"
            aria-label="Wishlist"
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-[4px] border border-[#374151] text-[#FDFDFD] hover:border-[#FDFDFD] transition-colors"
          >
            <Heart className="h-4 w-4" />
            {hydrated && wishlistIds.length > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-[4px] bg-[#9E9EFF] px-1 text-xs font-medium text-[#212121]">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={openDrawer}
            aria-label="Open shopping cart"
            className="inline-flex h-10 items-center gap-2 rounded-[4px] border border-[#374151] px-3 text-[14.688px] font-normal text-[#FDFDFD] hover:border-[#FDFDFD] cursor-pointer transition-colors"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="font-mono text-xs">
              {hydrated ? itemCount : 0}
            </span>
          </button>

          {user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setAccountMenuOpen((v) => !v)}
                aria-expanded={accountMenuOpen}
                className="inline-flex h-10 items-center gap-2 rounded-[4px] border border-[#374151] px-3 text-[14.688px] font-normal text-[#FDFDFD] hover:border-[#FDFDFD] cursor-pointer transition-colors"
              >
                <User className="h-4 w-4 text-[#9E9EFF]" />
                <span className="hidden sm:inline max-w-28 truncate">
                  {user.name.split(" ")[0]}
                </span>
              </button>

              {accountMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-[8px] border border-[#374151] bg-[#212121] py-2 z-50">
                  <div className="border-b border-[#374151] px-4 py-2.5">
                    <p className="text-sm font-medium text-[#FDFDFD] truncate">
                      {user.name}
                    </p>
                    <p className="text-xs text-[#A1A1AA] truncate">
                      {user.email}
                    </p>
                  </div>
                  <Link
                    href="/profile"
                    onClick={() => setAccountMenuOpen(false)}
                    className="block px-4 py-2 text-sm text-[#FDFDFD] hover:text-[#9E9EFF]"
                  >
                    Account &amp; Address
                  </Link>
                  <Link
                    href="/orders"
                    onClick={() => setAccountMenuOpen(false)}
                    className="block px-4 py-2 text-sm text-[#FDFDFD] hover:text-[#9E9EFF]"
                  >
                    Order History
                  </Link>
                  <Link
                    href="/wishlist"
                    onClick={() => setAccountMenuOpen(false)}
                    className="block px-4 py-2 text-sm text-[#FDFDFD] hover:text-[#9E9EFF]"
                  >
                    Saved Wishlist
                  </Link>
                  {user.role === "admin" && (
                    <Link
                      href="/admin"
                      onClick={() => setAccountMenuOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#9E9EFF] hover:underline"
                    >
                      <ShieldCheck className="h-4 w-4" />
                      Admin Console
                    </Link>
                  )}
                  <div className="mt-1 border-t border-[#374151] pt-1">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-[#FF6B6B] hover:bg-[#1A1A1A] cursor-pointer"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign out
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link href="/login" className="hidden sm:inline-flex btn-primary">
              Sign in
            </Link>
          )}
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-[#374151] bg-[#1A1A1A] px-4 py-3 sm:px-8">
          <form
            onSubmit={handleSearchSubmit}
            className="mx-auto flex max-w-3xl items-center gap-2.5"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A1A1AA]" />
              <input
                type="search"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search objects, materials, or SKU..."
                className="ds-input pl-10"
              />
            </div>
            <button type="submit" className="btn-primary">
              Search
            </button>
          </form>
        </div>
      )}

      {mobileOpen && (
        <div className="border-t border-[#374151] bg-[#212121] px-4 py-5 lg:hidden space-y-4">
          <form onSubmit={handleSearchSubmit} className="flex gap-2">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products..."
              className="ds-input flex-1"
            />
            <button type="submit" className="btn-primary min-w-16">
              Go
            </button>
          </form>
          <div className="space-y-1">
            <Link
              href="/products"
              onClick={() => setMobileOpen(false)}
              className="block py-2 text-[14.688px] text-[#FDFDFD] hover:text-[#9E9EFF]"
            >
              All Objects
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/categories/${cat.slug}`}
                onClick={() => setMobileOpen(false)}
                className="block py-2 text-[14.688px] text-[#A1A1AA] hover:text-[#FDFDFD]"
              >
                {cat.name}
              </Link>
            ))}
          </div>
          {!user && (
            <div className="flex gap-3 border-t border-[#374151] pt-4">
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="btn-secondary flex-1"
              >
                Sign in
              </Link>
              <Link
                href="/register"
                onClick={() => setMobileOpen(false)}
                className="btn-primary flex-1"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
