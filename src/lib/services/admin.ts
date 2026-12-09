import { connectDB } from "@/lib/db";
import { ensureCatalogSeeded } from "@/lib/seed";
import { CategoryModel } from "@/models/Category";
import { OrderModel, type OrderStatus } from "@/models/Order";
import { ProductModel, type IProduct } from "@/models/Product";
import { UserModel } from "@/models/User";
import { serializeProduct } from "@/lib/services/catalog";

export interface AdminMetrics {
  totalRevenue: number;
  paidRevenue: number;
  totalOrders: number;
  pendingOrders: number;
  totalProducts: number;
  activeProducts: number;
  totalCategories: number;
  totalCustomers: number;
  lowStockCount: number;
  outOfStockCount: number;
  statusBreakdown: Record<OrderStatus, number>;
  dailySeries: { date: string; revenue: number; orders: number }[];
  recentOrders: {
    id: string;
    orderNumber: string;
    customerName: string;
    customerEmail: string;
    total: number;
    status: OrderStatus;
    paymentStatus: "pending" | "paid" | "refunded";
    createdAt: string;
  }[];
  lowStockProducts: ReturnType<typeof serializeProduct>[];
}

export async function getAdminDashboardMetrics(): Promise<AdminMetrics> {
  await connectDB();
  await ensureCatalogSeeded();

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setHours(0, 0, 0, 0);
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);

  const [
    revenueAgg,
    statusAgg,
    dailyAgg,
    totalProducts,
    activeProducts,
    totalCategories,
    totalCustomers,
    lowStockDocs,
    outOfStockCount,
    recentOrderDocs,
  ] = await Promise.all([
    OrderModel.aggregate<{
      _id: null;
      totalRevenue: number;
      paidRevenue: number;
      totalOrders: number;
    }>([
      { $match: { status: { $ne: "cancelled" } } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$total" },
          paidRevenue: {
            $sum: { $cond: [{ $eq: ["$paymentStatus", "paid"] }, "$total", 0] },
          },
          totalOrders: { $sum: 1 },
        },
      },
    ]),
    OrderModel.aggregate<{ _id: OrderStatus; count: number }>([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    OrderModel.aggregate<{ _id: string; revenue: number; orders: number }>([
      {
        $match: {
          createdAt: { $gte: sevenDaysAgo },
          status: { $ne: "cancelled" },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
          },
          revenue: { $sum: "$total" },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    ProductModel.countDocuments(),
    ProductModel.countDocuments({ isActive: true }),
    CategoryModel.countDocuments(),
    UserModel.countDocuments({ role: "customer" }),
    ProductModel.find({
      $expr: { $lte: ["$stock", "$lowStockThreshold"] },
    })
      .sort({ stock: 1 })
      .limit(8)
      .lean(),
    ProductModel.countDocuments({ stock: { $lte: 0 } }),
    OrderModel.find().sort({ createdAt: -1 }).limit(6).lean(),
  ]);

  const statusBreakdown: Record<OrderStatus, number> = {
    pending: 0,
    processing: 0,
    shipped: 0,
    delivered: 0,
    cancelled: 0,
  };
  for (const row of statusAgg) {
    statusBreakdown[row._id] = row.count;
  }

  const dailyMap = new Map(dailyAgg.map((d) => [d._id, d]));
  const dailySeries: { date: string; revenue: number; orders: number }[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(sevenDaysAgo);
    d.setDate(sevenDaysAgo.getDate() + i);
    const key = d.toISOString().slice(0, 10);
    const entry = dailyMap.get(key);
    dailySeries.push({
      date: key,
      revenue: entry ? Math.round(entry.revenue * 100) / 100 : 0,
      orders: entry ? entry.orders : 0,
    });
  }

  const rev = revenueAgg[0];
  const allOrdersCount = Object.values(statusBreakdown).reduce(
    (sum, val) => sum + val,
    0
  );

  return {
    totalRevenue: rev ? Math.round(rev.totalRevenue * 100) / 100 : 0,
    paidRevenue: rev ? Math.round(rev.paidRevenue * 100) / 100 : 0,
    totalOrders: allOrdersCount,
    pendingOrders: statusBreakdown.pending,
    totalProducts,
    activeProducts,
    totalCategories,
    totalCustomers,
    lowStockCount: lowStockDocs.length,
    outOfStockCount,
    statusBreakdown,
    dailySeries,
    recentOrders: recentOrderDocs.map((order) => ({
      id: order._id.toString(),
      orderNumber: order.orderNumber,
      customerName: order.customerName,
      customerEmail: order.customerEmail,
      total: order.total,
      status: order.status,
      paymentStatus: order.paymentStatus,
      createdAt: order.createdAt.toISOString(),
    })),
    lowStockProducts: lowStockDocs.map((p) => serializeProduct(p as IProduct)),
  };
}
