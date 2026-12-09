"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/95 backdrop-blur-md">
      <div className="bg-stone-900 text-stone-200 text-xs">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5 sm:px-6">
          <span>Complimentary shipping on orders over $150</span>
          <span className="hidden sm:inline text-stone-400">
            Crafted objects • Transparent inventory
          </span>
        </div>
      </div>

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="inline-flex rounded-lg p-2 text-stone-700 hover:bg-stone-100 lg:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <BrandMark />
        </div>

        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-6"
        >
          <Link
            href="/products"
            className="text-sm font-medium text-stone-700 hover:text-stone-950 transition-colors"
          >
            All Objects
          </Link>
          {categories.slice(0, 4).map((cat) => (
            <Link
              key={cat.id}
              href={`/categories/${cat.slug}`}
              className="text-sm font-medium text-stone-600 hover:text-stone-950 transition-colors"
            >
              {cat.name}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label="Search catalog"
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm text-stone-700 hover:bg-stone-100 hover:text-stone-950 cursor-pointer transition-colors"
          >
            <Search className="h-4 w-4" />
            <span className="hidden md:inline text-xs font-medium">Search</span>
          </button>

          <Link
            href="/wishlist"
            aria-label="Wishlist"
            className="relative inline-flex items-center justify-center rounded-lg p-2 text-stone-700 hover:bg-stone-100 hover:text-stone-950 transition-colors"
          >
            <Heart className="h-4 w-4" />
            {hydrated && wishlistIds.length > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-700 px-1 text-[10px] font-semibold text-white">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={openDrawer}
            aria-label="Open shopping cart"
            className="relative inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-sm font-medium text-stone-900 hover:bg-stone-100 cursor-pointer transition-colors"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="text-xs font-semibold">
              {hydrated ? itemCount : 0}
            </span>
          </button>

          {user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setAccountMenuOpen((v) => !v)}
                aria-expanded={accountMenuOpen}
                className="inline-flex items-center gap-2 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-sm font-medium text-stone-800 hover:bg-stone-50 cursor-pointer transition-colors"
              >
                <User className="h-4 w-4 text-stone-600" />
                <span className="hidden sm:inline max-w-28 truncate">
                  {user.name.split(" ")[0]}
                </span>
              </button>

              {accountMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl border border-stone-200 bg-white py-2 shadow-lg z-50">
                  <div className="border-b border-stone-100 px-4 py-2">
                    <p className="text-sm font-medium text-stone-950 truncate">
                      {user.name}
                    </p>
                    <p className="text-xs text-stone-500 truncate">
                      {user.email}
                    </p>
                  </div>
                  <Link
                    href="/profile"
                    onClick={() => setAccountMenuOpen(false)}
                    className="block px-4 py-2 text-sm text-stone-700 hover:bg-stone-50"
                  >
                    Account &amp; Address
                  </Link>
                  <Link
                    href="/orders"
                    onClick={() => setAccountMenuOpen(false)}
                    className="block px-4 py-2 text-sm text-stone-700 hover:bg-stone-50"
                  >
                    Order History
                  </Link>
                  <Link
                    href="/wishlist"
                    onClick={() => setAccountMenuOpen(false)}
                    className="block px-4 py-2 text-sm text-stone-700 hover:bg-stone-50"
                  >
                    Saved Wishlist
                  </Link>
                  {user.role === "admin" && (
                    <Link
                      href="/admin"
                      onClick={() => setAccountMenuOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-amber-800 hover:bg-amber-50"
                    >
                      <ShieldCheck className="h-4 w-4" />
                      Admin Console
                    </Link>
                  )}
                  <div className="mt-1 border-t border-stone-100 pt-1">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-rose-700 hover:bg-rose-50 cursor-pointer"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign out
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/login"
              className="hidden sm:inline-flex items-center rounded-lg bg-stone-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-stone-800 transition-colors"
            >
              Sign in
            </Link>
          )}
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-stone-200 bg-stone-50 px-4 py-3 sm:px-6">
          <form
            onSubmit={handleSearchSubmit}
            className="mx-auto flex max-w-3xl items-center gap-2"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                type="search"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search lamps, kettles, leather folios, or SKU..."
                className="w-full rounded-lg border border-stone-300 bg-white py-2 pl-9 pr-3 text-sm text-stone-950 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-800 cursor-pointer"
            >
              Search
            </button>
          </form>
        </div>
      )}

      {mobileOpen && (
        <div className="border-t border-stone-200 bg-white px-4 py-4 lg:hidden">
          <form onSubmit={handleSearchSubmit} className="mb-4 flex gap-2">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products..."
              className="flex-1 rounded-lg border border-stone-300 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="rounded-lg bg-stone-900 px-3.5 py-2 text-sm font-medium text-white"
            >
              Go
            </button>
          </form>
          <div className="space-y-1">
            <Link
              href="/products"
              onClick={() => setMobileOpen(false)}
              className="block rounded-lg px-3 py-2 text-sm font-medium text-stone-900 hover:bg-stone-100"
            >
              All Objects
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/categories/${cat.slug}`}
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-3 py-2 text-sm text-stone-700 hover:bg-stone-100"
              >
                {cat.name}
              </Link>
            ))}
          </div>
          {!user && (
            <div className="mt-4 flex gap-2 border-t border-stone-200 pt-4">
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="flex-1 rounded-lg border border-stone-300 px-3 py-2 text-center text-sm font-medium text-stone-900"
              >
                Sign in
              </Link>
              <Link
                href="/register"
                onClick={() => setMobileOpen(false)}
                className="flex-1 rounded-lg bg-stone-900 px-3 py-2 text-center text-sm font-medium text-white"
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
