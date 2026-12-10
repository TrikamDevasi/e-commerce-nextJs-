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
    <form onSubmit={handleSubmit} className="ds-card p-6 sm:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#374151] pb-4">
        <div>
          <h2 className="font-display text-2xl font-black text-[#FDFDFD]">
            Personal &amp; Shipping Information
          </h2>
          <p className="text-xs font-mono text-[#A1A1AA]">
            {user.email} ({user.role})
          </p>
        </div>
        {saved && (
          <span className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#9E9EFF] px-3 py-1 text-xs text-[#9E9EFF]">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Changes saved
          </span>
        )}
      </div>

      {error && (
        <div className="rounded-[4px] border border-[#FF6B6B] px-4 py-3 text-sm text-[#FF6B6B]">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="profile-name"
            className="block text-xs text-[#A1A1AA] mb-1.5"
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
            className="ds-input"
          />
        </div>

        <div>
          <label
            htmlFor="profile-phone"
            className="block text-xs text-[#A1A1AA] mb-1.5"
          >
            Phone Number
          </label>
          <input
            id="profile-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+1 (555) 010-2400"
            className="ds-input"
          />
        </div>

        <div className="sm:col-span-2 pt-2">
          <h3 className="text-sm font-medium text-[#FDFDFD]">
            Default Shipping Address
          </h3>
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="profile-street"
            className="block text-xs text-[#A1A1AA] mb-1.5"
          >
            Street Address
          </label>
          <input
            id="profile-street"
            type="text"
            value={street}
            onChange={(e) => setStreet(e.target.value)}
            placeholder="Street and apartment"
            className="ds-input"
          />
        </div>

        <div>
          <label
            htmlFor="profile-city"
            className="block text-xs text-[#A1A1AA] mb-1.5"
          >
            City
          </label>
          <input
            id="profile-city"
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="ds-input"
          />
        </div>

        <div>
          <label
            htmlFor="profile-state"
            className="block text-xs text-[#A1A1AA] mb-1.5"
          >
            State / Region
          </label>
          <input
            id="profile-state"
            type="text"
            value={state}
            onChange={(e) => setState(e.target.value)}
            className="ds-input"
          />
        </div>

        <div>
          <label
            htmlFor="profile-postal"
            className="block text-xs text-[#A1A1AA] mb-1.5"
          >
            Postal Code
          </label>
          <input
            id="profile-postal"
            type="text"
            value={postalCode}
            onChange={(e) => setPostalCode(e.target.value)}
            className="ds-input"
          />
        </div>

        <div>
          <label
            htmlFor="profile-country"
            className="block text-xs text-[#A1A1AA] mb-1.5"
          >
            Country
          </label>
          <input
            id="profile-country"
            type="text"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            className="ds-input"
          />
        </div>
      </div>

      <button type="submit" disabled={saving} className="btn-primary">
        {saving && <Loader2 className="h-4 w-4 animate-spin" />}
        Save Changes
      </button>
    </form>
  );
}
