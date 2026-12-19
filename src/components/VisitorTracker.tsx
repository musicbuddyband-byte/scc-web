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
    const supabase = createClient();
    const path = window.location.pathname;
    supabase
      .from("page_views")
      .insert({ path, visitor_id: getVisitorId() })
      .then(() => {})
      .catch(() => {});
  }, []);

  return null;
}
