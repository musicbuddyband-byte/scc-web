import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  const realIp = request.headers.get("x-real-ip");
  if (realIp) return realIp;
  return "unknown";
}

/**
 * ถือว่ายังออนไลน์อยู่ ถ้า last_seen ภายในกี่นาที
 * ลดเหลือ 2 นาที เพื่อไม่ล็อกคนที่ปิดแท็บแล้วเปิดใหม่
 */
const ONLINE_MINUTES = 2;

/**
 * POST /api/session
 * body: { session_id, action?: "claim" | "release" | "heartbeat" }
 */
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const { session_id, action = "claim" } = body as {
      session_id?: string;
      action?: "claim" | "release" | "heartbeat";
    };

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // ปล่อย session (ตอนปิดแท็บ / logout)
    if (action === "release") {
      const { data: profile } = await supabase
        .from("profiles")
        .select("active_session_id")
        .eq("id", user.id)
        .single();

      // ปล่อยเฉพาะ session ของตัวเอง
      if (
        !session_id ||
        !profile?.active_session_id ||
        profile.active_session_id === session_id
      ) {
        await supabase
          .from("profiles")
          .update({
            active_session_id: null,
            last_seen: new Date(Date.now() - 5 * 60 * 1000).toISOString(), // ย้อนหลัง 5 นาที
          })
          .eq("id", user.id);
      }

      return NextResponse.json({ success: true, released: true });
    }

    if (!session_id) {
      return NextResponse.json({ error: "session_id required" }, { status: 400 });
    }

    const ip = getClientIp(request);

    const { data: profile } = await supabase
      .from("profiles")
      .select("active_session_id, last_seen, last_ip")
      .eq("id", user.id)
      .single();

    // heartbeat — อัปเดต last_seen อย่างเดียว ถ้าเป็น session เดียวกัน
    if (action === "heartbeat") {
      if (
        profile?.active_session_id &&
        profile.active_session_id !== session_id
      ) {
        return NextResponse.json({
          valid: false,
          reason: "session_replaced",
          message: "มีการเข้าสู่ระบบจากอุปกรณ์อื่น",
        });
      }

      await supabase
        .from("profiles")
        .update({ last_seen: new Date().toISOString(), last_ip: ip })
        .eq("id", user.id);

      return NextResponse.json({ success: true, valid: true });
    }

    // claim — ขอเข้า session ใหม่
    if (profile?.active_session_id && profile.active_session_id !== session_id) {
      const lastSeen = profile.last_seen
        ? new Date(profile.last_seen).getTime()
        : 0;
      const minutesAgo = (Date.now() - lastSeen) / 60000;

      if (minutesAgo <= ONLINE_MINUTES) {
        return NextResponse.json(
          {
            error: "user_in_use",
            message:
              "ผู้ใช้นี้กำลังใช้งานอยู่บนอุปกรณ์อื่น กรุณาลองใหม่ใน 2–3 นาที หรือกดออกจากระบบที่เครื่องเดิมก่อน",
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
      .select("active_session_id, last_seen")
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
