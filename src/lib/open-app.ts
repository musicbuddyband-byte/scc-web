"use client";

import { createClient } from "@/lib/supabase/client";

export function getAppBaseUrl() {
  let base =
    process.env.NEXT_PUBLIC_APP_URL ||
    "https://as-estimate-git-main-iyara-studio.vercel.app";

  base = base.replace(/\/$/, "");
  base = base.replace(/\/login$/i, "");

  return base;
}

/**
 * เปิดแอปพร้อมส่ง session ปัจจุบันไปด้วย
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

  // ส่งทั้ง query + hash (กัน hash หายตอน redirect ของ Vercel / browser)
  const params = new URLSearchParams({
    access_token: session.access_token,
    refresh_token: session.refresh_token,
  });

  const url = `${base}/auth/handoff?${params.toString()}#${params.toString()}`;
  window.location.assign(url);
}
