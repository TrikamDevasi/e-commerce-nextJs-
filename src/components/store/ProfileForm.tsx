"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2 } from "lucide-react";
import type { SafeUser } from "@/lib/auth";

export function ProfileForm({ user }: { user: SafeUser }) {
  const router = useRouter();
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone);
  const [street, setStreet] = useState(user.shippingAddress.street);
  const [city, setCity] = useState(user.shippingAddress.city);
  const [state, setState] = useState(user.shippingAddress.state);
  const [postalCode, setPostalCode] = useState(user.shippingAddress.postalCode);
  const [country, setCountry] = useState(
    user.shippingAddress.country || "United States"
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSaved(false);

    try {
      const hasAnyAddress =
        street.trim() || city.trim() || state.trim() || postalCode.trim();

      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          ...(hasAnyAddress
            ? {
                shippingAddress: {
                  street,
                  city,
                  state,
                  postalCode,
                  country,
                },
              }
            : {}),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Unable to save profile");
        setSaving(false);
        return;
      }

      setSaved(true);
      router.refresh();
    } catch {
      setError("Network error while saving profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-stone-200 bg-white p-6 sm:p-8 space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-stone-950">
            Personal &amp; Shipping Information
          </h2>
          <p className="text-xs text-stone-500">
            Signed in as {user.email} ({user.role})
          </p>
        </div>
        {saved && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Changes saved
          </span>
        )}
      </div>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="profile-name"
            className="block text-xs font-medium text-stone-700 mb-1.5"
          >
            Full Name
          </label>
          <input
            id="profile-name"
            type="text"
            required
            minLength={2}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm focus:border-stone-900 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="profile-phone"
            className="block text-xs font-medium text-stone-700 mb-1.5"
          >
            Phone Number
          </label>
          <input
            id="profile-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+1 (555) 010-2400"
            className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm focus:border-stone-900 focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2 pt-2">
          <h3 className="font-display text-sm font-semibold text-stone-900">
            Default Shipping Address
          </h3>
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="profile-street"
            className="block text-xs font-medium text-stone-700 mb-1.5"
          >
            Street Address
          </label>
          <input
            id="profile-street"
            type="text"
            value={street}
            onChange={(e) => setStreet(e.target.value)}
            placeholder="Street and apartment"
            className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm focus:border-stone-900 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="profile-city"
            className="block text-xs font-medium text-stone-700 mb-1.5"
          >
            City
          </label>
          <input
            id="profile-city"
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm focus:border-stone-900 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="profile-state"
            className="block text-xs font-medium text-stone-700 mb-1.5"
          >
            State / Region
          </label>
          <input
            id="profile-state"
            type="text"
            value={state}
            onChange={(e) => setState(e.target.value)}
            className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm focus:border-stone-900 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="profile-postal"
            className="block text-xs font-medium text-stone-700 mb-1.5"
          >
            Postal Code
          </label>
          <input
            id="profile-postal"
            type="text"
            value={postalCode}
            onChange={(e) => setPostalCode(e.target.value)}
            className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm focus:border-stone-900 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="profile-country"
            className="block text-xs font-medium text-stone-700 mb-1.5"
          >
            Country
          </label>
          <input
            id="profile-country"
            type="text"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm focus:border-stone-900 focus:outline-none"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 rounded-lg bg-stone-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-stone-800 disabled:opacity-60 cursor-pointer transition-colors"
      >
        {saving && <Loader2 className="h-4 w-4 animate-spin" />}
        Save Changes
      </button>
    </form>
  );
}
