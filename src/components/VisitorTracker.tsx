"use client";

import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

function getVisitorId() {
  if (typeof window === "undefined") return "server";
  const key = "scc_vid";
  let id = localStorage.getItem(key);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(key, id);
  }
  return id;
}

export default function VisitorTracker() {
  useEffect(() => {
    const track = async () => {
      try {
        const supabase = createClient();
        await supabase.from("page_views").insert({
          path: window.location.pathname,
          visitor_id: getVisitorId(),
        });
      } catch {
        // ไม่ต้องทำอะไร ถ้าตารางยังไม่มีหรือ network พัง
      }
    };

    track();
  }, []);

  return null;
}
