import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { handleApiError } from "@/lib/api-utils";
import { requireApiAdmin } from "@/lib/auth";
import { OrderModel } from "@/models/Order";
import { UserModel } from "@/models/User";

export async function GET() {
  const auth = await requireApiAdmin();
  if (auth.error) return auth.error;

  try {
    await connectDB();
    const [users, orderCounts] = await Promise.all([
      UserModel.find().select("-passwordHash").sort({ createdAt: -1 }).lean(),
      OrderModel.aggregate<{ _id: string; count: number; spent: number }>([
        { $match: { status: { $ne: "cancelled" } } },
        {
          $group: {
            _id: { $toString: "$user" },
            count: { $sum: 1 },
            spent: { $sum: "$total" },
          },
        },
      ]),
    ]);

    const orderMap = new Map(orderCounts.map((o) => [o._id, o]));

    return NextResponse.json({
      users: users.map((u) => {
        const stats = orderMap.get(u._id.toString());
        return {
          id: u._id.toString(),
          name: u.name,
          email: u.email,
          role: u.role,
          isActive: u.isActive,
          orderCount: stats?.count ?? 0,
          totalSpent: stats ? Math.round(stats.spent * 100) / 100 : 0,
          createdAt: u.createdAt.toISOString(),
        };
      }),
    });
  } catch (error) {
    return handleApiError(error, "Unable to load users");
  }
}
