"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

/**
 * - อัปเดต last_seen (heartbeat)
 * - เช็ค single session
 * - ปิดแท็บ / ซ่อนหน้า → ปล่อย session ทันที เพื่อให้ login ใหม่ได้
 */
export default function LastSeenTracker() {
  const router = useRouter();
  const sessionIdRef = useRef<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    let intervalId: ReturnType<typeof setInterval> | null = null;

    const getSessionId = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session?.user) {
        sessionIdRef.current = null;
        return null;
      }
      const id = session.access_token.slice(-32);
      sessionIdRef.current = id;
      return { session, sessionId: id };
    };

    const releaseSession = () => {
      const sid = sessionIdRef.current;
      if (!sid) return;

      const payload = JSON.stringify({
        session_id: sid,
        action: "release",
      });

      // sendBeacon ทำงานได้ตอนปิดแท็บ
      if (navigator.sendBeacon) {
        const blob = new Blob([payload], { type: "application/json" });
        navigator.sendBeacon("/api/session", blob);
      } else {
        fetch("/api/session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payload,
          keepalive: true,
        }).catch(() => {});
      }
    };

    const tick = async () => {
      const result = await getSessionId();
      if (!result) return;

      const { session, sessionId } = result;

      // heartbeat ผ่าน API
      try {
        const res = await fetch("/api/session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ session_id: sessionId, action: "heartbeat" }),
        });
        const data = await res.json();

        if (data.valid === false && data.reason === "session_replaced") {
          await supabase.auth.signOut();
          alert(
            data.message ||
              "มีการเข้าสู่ระบบจากอุปกรณ์อื่น ระบบได้ออกจากระบบเครื่องนี้แล้ว"
          );
          router.push("/login");
          router.refresh();
          return;
        }
      } catch {
        // network error — อัปเดต last_seen ตรง ๆ เป็น fallback
        await supabase
          .from("profiles")
          .update({ last_seen: new Date().toISOString() })
          .eq("id", session.user.id);
      }
    };

    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        // ซ่อนแท็บนาน ๆ ไม่ปล่อยทันที — ปล่อยตอน pagehide เท่านั้น
      } else if (document.visibilityState === "visible") {
        tick();
      }
    };

    const onPageHide = () => {
      releaseSession();
    };

    tick();
    intervalId = setInterval(tick, 45 * 1000); // ทุก 45 วินาที

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", onPageHide);
    window.addEventListener("beforeunload", onPageHide);

    return () => {
      if (intervalId) clearInterval(intervalId);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", onPageHide);
      window.removeEventListener("beforeunload", onPageHide);
      // ตอน unmount component ก็ปล่อยด้วย
      releaseSession();
    };
  }, [router]);

  return null;
}
