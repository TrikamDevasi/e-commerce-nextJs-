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
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8 space-y-[30px]">
      <div className="space-y-2 border-b border-[#374151] pb-5">
        <h1 className="font-display text-[48px] sm:text-[64px] font-black leading-[0.95] text-[#FDFDFD]">
          Saved Wishlist
        </h1>
        <p className="text-sm font-light text-[#A1A1AA]">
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
