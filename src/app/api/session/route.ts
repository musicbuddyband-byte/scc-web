import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  const realIp = request.headers.get("x-real-ip");
  if (realIp) return realIp;
  return "unknown";
}

/** ถือว่ายังออนไลน์อยู่ ถ้า last_seen ภายในกี่นาที */
const ONLINE_MINUTES = 10;

/**
 * POST /api/session
 * - ถ้ามีคนใช้อยู่ (last_seen ใหม่) → ปฏิเสธ ไม่ให้เข้า
 * - ถ้าไม่มีคนใช้อยู่ → บันทึก session ใหม่ได้
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { session_id, force } = body;

    if (!session_id) {
      return NextResponse.json({ error: "session_id required" }, { status: 400 });
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const ip = getClientIp(request);

    const { data: profile } = await supabase
      .from("profiles")
      .select("active_session_id, last_seen, last_ip")
      .eq("id", user.id)
      .single();

    // มี session อื่น และยังออนไลน์อยู่ → บล็อก
    if (profile?.active_session_id && profile.active_session_id !== session_id) {
      const lastSeen = profile.last_seen ? new Date(profile.last_seen).getTime() : 0;
      const minutesAgo = (Date.now() - lastSeen) / 60000;

      if (!force && minutesAgo <= ONLINE_MINUTES) {
        return NextResponse.json(
          {
            error: "user_in_use",
            message:
              "ผู้ใช้นี้กำลังใช้งานอยู่บนอุปกรณ์อื่น กรุณาลองใหม่ภายหลัง หรือให้ออกจากระบบที่เครื่องเดิมก่อน",
            last_seen: profile.last_seen,
            last_ip: profile.last_ip,
          },
          { status: 409 }
        );
      }
    }

    const { error } = await supabase
      .from("profiles")
      .update({
        active_session_id: session_id,
        last_ip: ip,
        last_seen: new Date().toISOString(),
      })
      .eq("id", user.id);

    if (error) {
      console.error("session update error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, ip });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const session_id = searchParams.get("session_id");

    if (!session_id) {
      return NextResponse.json({ valid: false, reason: "no_session_id" });
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ valid: false, reason: "not_logged_in" });
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("active_session_id")
      .eq("id", user.id)
      .single();

    if (!profile) {
      return NextResponse.json({ valid: false, reason: "no_profile" });
    }

    if (
      profile.active_session_id &&
      profile.active_session_id !== session_id
    ) {
      return NextResponse.json({
        valid: false,
        reason: "session_replaced",
        message: "เซสชันนี้ไม่ถูกต้อง กรุณาเข้าสู่ระบบใหม่",
      });
    }

    return NextResponse.json({ valid: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ valid: false, reason: "error" });
  }
}
