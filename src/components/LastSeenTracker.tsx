"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

/**
 * - อัปเดต last_seen
 * - เช็ค single session (ถ้าโดน login จากเครื่องอื่น → บังคับ logout)
 */
export default function LastSeenTracker() {
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();
    let intervalId: ReturnType<typeof setInterval> | null = null;

    const tick = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.user) return;

      // อัปเดต last_seen
      await supabase
        .from("profiles")
        .update({ last_seen: new Date().toISOString() })
        .eq("id", session.user.id);

      // เช็ค session ยัง valid ไหม
      const sessionId = session.access_token.slice(-32);
      try {
        const res = await fetch(`/api/session?session_id=${encodeURIComponent(sessionId)}`);
        const data = await res.json();

        if (data.valid === false && data.reason === "session_replaced") {
          await supabase.auth.signOut();
          alert(
            data.message ||
              "มีการเข้าสู่ระบบจากอุปกรณ์อื่น ระบบได้ออกจากระบบเครื่องนี้แล้ว"
          );
          router.push("/login");
          router.refresh();
        }
      } catch {
        // network error — ข้ามไปก่อน
      }
    };

    tick();
    intervalId = setInterval(tick, 60 * 1000); // เช็คทุก 1 นาที

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [router]);

  return null;
}
