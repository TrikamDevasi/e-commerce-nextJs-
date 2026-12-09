import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { handleApiError, jsonError } from "@/lib/api-utils";
import { setSessionCookie, signSessionToken } from "@/lib/auth";
import { loginSchema } from "@/lib/validators/schemas";
import { UserModel } from "@/models/User";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const data = loginSchema.parse(body);

    await connectDB();

    const user = await UserModel.findOne({ email: data.email });
    if (!user) {
      return jsonError("Invalid email or password", 401);
    }

    if (!user.isActive) {
      return jsonError(
        "This account has been deactivated. Contact store support.",
        403
      );
    }

    const isPasswordValid = await bcrypt.compare(data.password, user.passwordHash);
    if (!isPasswordValid) {
      return jsonError("Invalid email or password", 401);
    }

    const token = await signSessionToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    await setSessionCookie(token);

    return NextResponse.json({
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    return handleApiError(error, "Unable to sign in");
  }
}
