import { NextResponse } from "next/server";
import { getLatestRelease } from "@/lib/releases";

export const revalidate = 900;

export async function GET() {
  const result = await getLatestRelease();
  const statusCode =
    result.status === "ok" || result.status === "stale_cache"
      ? 200
      : result.status === "rate_limited"
      ? 429
      : result.status === "not_found"
      ? 404
      : 502;

  return NextResponse.json(result, {
    status: statusCode,
    headers: {
      "Cache-Control": "public, s-maxage=900, stale-while-revalidate=3600",
    },
  });
}
