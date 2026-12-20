import { NextResponse } from "next/server";
import { isProvince } from "@/lib/provinces";
import { wardsOf } from "@/lib/wards";
import { getCurrentUser } from "@/server/auth/guard";

/** Commune-level units of one province, for the admin "Khu vực" select. GET ?province=Lào Cai */
export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) return new NextResponse(null, { status: 401 });
  if (user.role !== "ADMIN") return new NextResponse(null, { status: 403 });

  const province = new URL(request.url).searchParams.get("province");
  if (!isProvince(province)) return NextResponse.json({ error: "UNKNOWN_PROVINCE" }, { status: 400 });

  return NextResponse.json(
    { province, wards: wardsOf(province) },
    { headers: { "Cache-Control": "private, max-age=86400" } },
  );
}
