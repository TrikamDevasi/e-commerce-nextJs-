import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { handleApiError, jsonError } from "@/lib/api-utils";
import { requireApiAuth } from "@/lib/auth";
import { serializeProduct } from "@/lib/services/catalog";
import { ProductModel, type IProduct } from "@/models/Product";
import { UserModel } from "@/models/User";

export async function GET() {
  const auth = await requireApiAuth();
  if (auth.error) return auth.error;

  try {
    await connectDB();
    const user = await UserModel.findById(auth.user.id).select("wishlist").lean();
    const ids = user?.wishlist ?? [];
    const products = ids.length
      ? await ProductModel.find({ _id: { $in: ids }, isActive: true }).lean()
      : [];

    return NextResponse.json({
      wishlistIds: ids.map((id) => id.toString()),
      products: products.map((p) => serializeProduct(p as IProduct)),
    });
  } catch (error) {
    return handleApiError(error, "Unable to load wishlist");
  }
}

export async function POST(request: Request) {
  const auth = await requireApiAuth();
  if (auth.error) return auth.error;

  try {
    const body = (await request.json()) as { productId?: string };
    const productId = body.productId?.trim();
    if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
      return jsonError("Valid productId is required", 400);
    }

    await connectDB();
    const productExists = await ProductModel.exists({
      _id: productId,
      isActive: true,
    });
    if (!productExists) {
      return jsonError("Product not found", 404);
    }

    const user = await UserModel.findById(auth.user.id);
    if (!user) {
      return jsonError("User not found", 404);
    }

    const exists = user.wishlist.some((id) => id.toString() === productId);
    if (exists) {
      user.wishlist = user.wishlist.filter((id) => id.toString() !== productId);
    } else {
      user.wishlist.push(new mongoose.Types.ObjectId(productId));
    }
    await user.save();

    return NextResponse.json({
      added: !exists,
      wishlistIds: user.wishlist.map((id) => id.toString()),
    });
  } catch (error) {
    return handleApiError(error, "Unable to update wishlist");
  }
}
