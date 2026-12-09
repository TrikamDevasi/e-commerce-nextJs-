import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { handleApiError, jsonError } from "@/lib/api-utils";
import { requireApiAdmin } from "@/lib/auth";
import { adminUserUpdateSchema } from "@/lib/validators/schemas";
import { UserModel } from "@/models/User";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAdmin();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return jsonError("Invalid user ID", 400);
    }

    const body = await request.json();
    const data = adminUserUpdateSchema.parse(body);

    if (id === auth.user.id) {
      if (data.role && data.role !== "admin") {
        return jsonError("You cannot remove your own admin role", 409);
      }
      if (data.isActive === false) {
        return jsonError("You cannot deactivate your own account", 409);
      }
    }

    await connectDB();
    const updateSet: Record<string, unknown> = {};
    if (data.role) updateSet.role = data.role;
    if (typeof data.isActive === "boolean") updateSet.isActive = data.isActive;

    const updated = await UserModel.findByIdAndUpdate(
      id,
      { $set: updateSet },
      { returnDocument: "after" }
    )
      .select("-passwordHash")
      .lean();

    if (!updated) {
      return jsonError("User not found", 404);
    }

    return NextResponse.json({
      user: {
        id: updated._id.toString(),
        name: updated.name,
        email: updated.email,
        role: updated.role,
        isActive: updated.isActive,
      },
    });
  } catch (error) {
    return handleApiError(error, "Unable to update user");
  }
}
