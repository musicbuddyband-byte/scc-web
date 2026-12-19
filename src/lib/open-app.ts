"use client";

import { createClient } from "@/lib/supabase/client";

export function getAppBaseUrl() {
  return (
    process.env.NEXT_PUBLIC_APP_URL ||
    "https://as-estimate-git-main-iyara-studio.vercel.app"
  );
}

/**
 * เปิดแอปพร้อมส่ง session ปัจจุบันไปด้วย
 * เพื่อให้เข้าสู่ระบบด้วยบัญชีเดียวกับเว็บขาย
 */
export async function openAppWithSession() {
  const supabase = createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  const base = getAppBaseUrl();

  if (!session?.access_token || !session?.refresh_token) {
    window.location.href = "/login";
    return;
  }

  const hash = new URLSearchParams({
    access_token: session.access_token,
    refresh_token: session.refresh_token,
  }).toString();

  // ใช้ hash ไม่ใส่ query เพื่อลดโอกาสโผล่ใน server log
  window.location.href = `${base.replace(/\/$/, "")}/auth/handoff#${hash}`;
}
