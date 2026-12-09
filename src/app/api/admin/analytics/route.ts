import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-utils";
import { requireApiAdmin } from "@/lib/auth";
import { getAdminDashboardMetrics } from "@/lib/services/admin";

export async function GET() {
  const auth = await requireApiAdmin();
  if (auth.error) return auth.error;

  try {
    const metrics = await getAdminDashboardMetrics();
    return NextResponse.json(metrics);
  } catch (error) {
    return handleApiError(error, "Unable to compute dashboard analytics");
  }
}
