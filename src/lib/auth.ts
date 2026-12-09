import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { jwtVerify, SignJWT } from "jose";
import { connectDB } from "@/lib/db";
import { UserModel, type ShippingAddress } from "@/models/User";

export const SESSION_COOKIE_NAME = "km_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface SessionPayload {
  userId: string;
  email: string;
  role: "customer" | "admin";
}

export interface SafeUser {
  id: string;
  name: string;
  email: string;
  role: "customer" | "admin";
  phone: string;
  shippingAddress: ShippingAddress;
  wishlist: string[];
  isActive: boolean;
  createdAt: string;
}

function getSecretKey(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error(
      "AUTH_SECRET environment variable must be configured with at least 16 characters."
    );
  }
  return new TextEncoder().encode(secret);
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({
    email: payload.email,
    role: payload.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.userId)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(getSecretKey());
}

export async function verifySessionToken(
  token: string
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (!payload.sub || typeof payload.email !== "string") {
      return null;
    }
    const role = payload.role === "admin" ? "admin" : "customer";
    return {
      userId: payload.sub,
      email: payload.email,
      role,
    };
  } catch {
    return null;
  }
}

export async function setSessionCookie(token: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function getCurrentUser(): Promise<SafeUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;

    const session = await verifySessionToken(token);
    if (!session) return null;

    await connectDB();
    const user = await UserModel.findById(session.userId)
      .select("-passwordHash")
      .lean();

    if (!user || !user.isActive) return null;

    return {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone ?? "",
      shippingAddress: {
        street: user.shippingAddress?.street ?? "",
        city: user.shippingAddress?.city ?? "",
        state: user.shippingAddress?.state ?? "",
        postalCode: user.shippingAddress?.postalCode ?? "",
        country: user.shippingAddress?.country ?? "United States",
      },
      wishlist: (user.wishlist ?? []).map((id) => id.toString()),
      isActive: user.isActive,
      createdAt: user.createdAt.toISOString(),
    };
  } catch {
    return null;
  }
}

export async function requireApiAuth(): Promise<
  { user: SafeUser; error?: never } | { user?: never; error: NextResponse }
> {
  const user = await getCurrentUser();
  if (!user) {
    return {
      error: NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      ),
    };
  }
  return { user };
}

export async function requireApiAdmin(): Promise<
  { user: SafeUser; error?: never } | { user?: never; error: NextResponse }
> {
  const authResult = await requireApiAuth();
  if (authResult.error) return authResult;

  if (authResult.user.role !== "admin") {
    return {
      error: NextResponse.json(
        { error: "Administrator privileges required" },
        { status: 403 }
      ),
    };
  }
  return { user: authResult.user };
}

/** Validates internal redirect targets to prevent open-redirect vulnerabilities. */
export function sanitizeRedirectPath(nextPath: string | null | undefined): string {
  if (!nextPath || !nextPath.startsWith("/") || nextPath.startsWith("//")) {
    return "/";
  }
  return nextPath;
}
