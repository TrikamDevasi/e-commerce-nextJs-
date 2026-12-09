import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { handleApiError } from "@/lib/api-utils";
import { requireApiAuth } from "@/lib/auth";
import { profileUpdateSchema } from "@/lib/validators/schemas";
import { UserModel } from "@/models/User";

export async function GET() {
  const auth = await requireApiAuth();
  if (auth.error) return auth.error;
  return NextResponse.json({ user: auth.user });
}

export async function PATCH(request: Request) {
  const auth = await requireApiAuth();
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const data = profileUpdateSchema.parse(body);

    await connectDB();

    const updated = await UserModel.findByIdAndUpdate(
      auth.user.id,
      {
        $set: {
          name: data.name,
          phone: data.phone ?? "",
          ...(data.shippingAddress ? { shippingAddress: data.shippingAddress } : {}),
        },
      },
      { returnDocument: "after" }
    )
      .select("-passwordHash")
      .lean();

    if (!updated) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({
      user: {
        id: updated._id.toString(),
        name: updated.name,
        email: updated.email,
        role: updated.role,
        phone: updated.phone ?? "",
        shippingAddress: updated.shippingAddress,
      },
    });
  } catch (error) {
    return handleApiError(error, "Unable to update profile");
  }
}
