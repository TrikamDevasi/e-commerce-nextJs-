import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";

export async function GET() {
  try {
    const conn = await connectDB();
    return NextResponse.json({
      status: "ok",
      database: conn.connection.readyState === 1 ? "connected" : "connecting",
    });
  } catch (error) {
    return NextResponse.json(
      {
        status: "error",
        message: error instanceof Error ? error.message : "Database unavailable",
      },
      { status: 503 }
    );
  }
}
