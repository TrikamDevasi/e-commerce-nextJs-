import type { Metadata } from "next";
import { connectDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { serializeProduct } from "@/lib/services/catalog";
import { WishlistClient } from "@/components/store/WishlistClient";
import { ProductModel, type IProduct } from "@/models/Product";
import type { ProductDTO } from "@/types/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Saved Wishlist",
};

export default async function WishlistPage() {
  const user = await getCurrentUser();
  let initialProducts: ProductDTO[] = [];

  if (user && user.wishlist.length > 0) {
    try {
      await connectDB();
      const docs = await ProductModel.find({
        _id: { $in: user.wishlist },
        isActive: true,
      }).lean();
      initialProducts = docs.map((d) => serializeProduct(d as IProduct));
    } catch (error) {
      console.error("[WishlistPage] Failed to load wishlist:", error);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-8">
      <div className="space-y-1.5">
        <p className="text-xs font-semibold uppercase tracking-widest text-amber-800">
          Saved Items
        </p>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-stone-950">
          Your Wishlist
        </h1>
        <p className="text-sm text-stone-600">
          {user
            ? "Synced with your customer account across sessions."
            : "Saved locally in your browser. Sign in to sync across devices."}
        </p>
      </div>

      <WishlistClient
        initialProducts={initialProducts}
        isAuthenticated={Boolean(user)}
      />
    </div>
  );
}
