import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { handleApiError, jsonError } from "@/lib/api-utils";
import { setSessionCookie, signSessionToken } from "@/lib/auth";
import { registerSchema } from "@/lib/validators/schemas";
import { UserModel } from "@/models/User";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const data = registerSchema.parse(body);

    await connectDB();

    const existing = await UserModel.findOne({ email: data.email }).lean();
    if (existing) {
      return jsonError("An account with this email already exists", 409);
    }

    const passwordHash = await bcrypt.hash(data.password, 12);

    const created = await UserModel.create({
      name: data.name,
      email: data.email,
      passwordHash,
      role: "customer",
      isActive: true,
    });

    const token = await signSessionToken({
      userId: created._id.toString(),
      email: created.email,
      role: created.role,
    });

    await setSessionCookie(token);

    return NextResponse.json(
      {
        user: {
          id: created._id.toString(),
          name: created.name,
          email: created.email,
          role: created.role,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error, "Unable to complete registration");
  }
}
