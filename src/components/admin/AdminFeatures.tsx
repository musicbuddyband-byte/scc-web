"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

const DEFAULT_FEATURES = [
  { key: "boq_basic", label: "BOQ พื้นฐาน" },
  { key: "boq_export", label: "ส่งออก BOQ" },
  { key: "master_items", label: "คลังวัสดุ" },
  { key: "reports", label: "รายงาน" },
  { key: "multi_project", label: "หลายโปรเจกต์" },
  { key: "api_access", label: "API" },
];

type Profile = { id: string; email: string | null; full_name: string | null };
type Feat = { feature_key: string; enabled: boolean; expires_at: string | null };

export default function AdminFeatures() {
  const [members, setMembers] = useState<Profile[]>([]);
  const [userId, setUserId] = useState("");
  const [feats, setFeats] = useState<Record<string, Feat>>({});
  const [msg, setMsg] = useState("");
  const [q, setQ] = useState("");

  useEffect(() => {
    const supabase = createClient();
    supabase
      .from("profiles")
      .select("id, email, full_name")
      .eq("status", "approved")
      .order("email")
      .then(({ data }) => setMembers((data as Profile[]) || []));
  }, []);

  const loadFeatures = async (id: string) => {
    setUserId(id);
    setMsg("");
    const supabase = createClient();
    const { data } = await supabase
      .from("member_features")
      .select("feature_key, enabled, expires_at")
      .eq("user_id", id);

    const map: Record<string, Feat> = {};
    DEFAULT_FEATURES.forEach((f) => {
      map[f.key] = { feature_key: f.key, enabled: false, expires_at: null };
    });
    (data || []).forEach((row: Feat) => {
      map[row.feature_key] = row;
    });
    setFeats(map);
  };

  const toggle = async (key: string, enabled: boolean) => {
    if (!userId) return;
    const supabase = createClient();
    const { error } = await supabase.from("member_features").upsert(
      {
        user_id: userId,
        feature_key: key,
        enabled,
      },
      { onConflict: "user_id,feature_key" }
    );
    if (error) {
      setMsg(error.message);
      return;
    }
    setFeats((prev) => ({
      ...prev,
      [key]: { ...prev[key], feature_key: key, enabled },
    }));
    setMsg("บันทึกแล้ว");
  };

  const filtered = members.filter((m) => {
    const s = q.trim().toLowerCase();
    if (!s) return true;
    return (
      (m.email || "").toLowerCase().includes(s) ||
      (m.full_name || "").toLowerCase().includes(s)
    );
  });

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-4">
      <div>
        <h2 className="font-semibold">เปิด/ปิดฟีเจอร์แอปรายสมาชิก</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          เลือกสมาชิกแล้วติ๊กฟีเจอร์ — แอปต้องอ่านตาราง member_features ตอนใช้งาน
        </p>
      </div>

      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="ค้นหาอีเมล / ชื่อ"
        className="w-full px-3 py-2 rounded-lg bg-[#0B0F1A] border border-white/10 text-sm"
      />

      <select
        value={userId}
        onChange={(e) => loadFeatures(e.target.value)}
        className="w-full px-3 py-2 rounded-lg bg-[#0B0F1A] border border-white/10 text-sm"
      >
        <option value="">-- เลือกสมาชิก --</option>
        {filtered.map((m) => (
          <option key={m.id} value={m.id}>
            {(m.full_name || "—") + " · " + (m.email || "")}
          </option>
        ))}
      </select>

      {userId && (
        <div className="grid sm:grid-cols-2 gap-2">
          {DEFAULT_FEATURES.map((f) => (
            <label
              key={f.key}
              className="flex items-center justify-between gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm"
            >
              <span>{f.label}</span>
              <input
                type="checkbox"
                checked={!!feats[f.key]?.enabled}
                onChange={(e) => toggle(f.key, e.target.checked)}
              />
            </label>
          ))}
        </div>
      )}
      {msg && <p className="text-xs text-emerald-400">{msg}</p>}
    </div>
  );
}
