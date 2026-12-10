import type { Metadata } from "next";
import {
  AdminUsersClient,
  type AdminUserRow,
} from "@/components/admin/AdminUsersClient";
import { getCurrentUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { OrderModel } from "@/models/Order";
import { UserModel } from "@/models/User";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Users",
};

export default async function AdminUsersPage() {
  await connectDB();
  const [currentUser, userDocs, orderAgg] = await Promise.all([
    getCurrentUser(),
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

  const statsMap = new Map(orderAgg.map((o) => [o._id, o]));
  const users: AdminUserRow[] = userDocs.map((u) => {
    const stats = statsMap.get(u._id.toString());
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
  });

  return (
    <div className="space-y-[30px]">
      <div className="border-b border-[#374151] pb-5">
        <h1 className="font-display text-[48px] font-black leading-[0.98] text-[#FDFDFD]">
          Users
        </h1>
      </div>

      <AdminUsersClient
        initialUsers={users}
        currentAdminId={currentUser?.id ?? ""}
      />
    </div>
  );
}
