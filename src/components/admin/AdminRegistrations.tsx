"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Row = {
  id: string;
  email: string | null;
  full_name: string | null;
  profession: string | null;
  registration_type: string | null;
  company_name: string | null;
  phone: string | null;
  status: string | null;
  created_at: string | null;
};

export default function AdminRegistrations({ initial }: { initial: Row[] }) {
  const [rows, setRows] = useState(initial);
  const [busy, setBusy] = useState<string | null>(null);

  const updateStatus = async (id: string, status: "approved" | "rejected") => {
    setBusy(id);
    const supabase = createClient();
    const { error } = await supabase
      .from("profiles")
      .update({ status })
      .eq("id", id);

    if (!error) {
      setRows((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status } : r))
      );
    } else {
      alert(error.message);
    }
    setBusy(null);
  };

  const pending = rows.filter((r) => r.status === "pending");

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold">ผู้สมัครรออนุมัติ</h2>
        <span className="text-sm text-slate-400">{pending.length} รายการ</span>
      </div>

      {pending.length === 0 ? (
        <p className="text-sm text-slate-500">ไม่มีคำขอรอดำเนินการ</p>
      ) : (
        <div className="space-y-3">
          {pending.map((r) => (
            <div
              key={r.id}
              className="rounded-xl border border-white/10 p-4 flex flex-wrap gap-3 justify-between"
            >
              <div className="text-sm space-y-1">
                <div className="font-medium text-white">
                  {r.full_name || "—"}{" "}
                  <span className="text-slate-400">({r.email})</span>
                </div>
                <div className="text-slate-400 text-xs">
                  {r.registration_type === "trial" ? "ทดลองใช้" : "สนใจโปรแกรม"}
                  {r.profession ? ` · ${r.profession}` : ""}
                  {r.company_name ? ` · ${r.company_name}` : ""}
                  {r.phone ? ` · ${r.phone}` : ""}
                </div>
                <div className="text-slate-500 text-xs">
                  {r.created_at
                    ? new Date(r.created_at).toLocaleString("th-TH")
                    : ""}
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  disabled={busy === r.id}
                  onClick={() => updateStatus(r.id, "approved")}
                  className="px-3 py-1.5 rounded-lg text-sm bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50"
                >
                  อนุมัติ
                </button>
                <button
                  disabled={busy === r.id}
                  onClick={() => updateStatus(r.id, "rejected")}
                  className="px-3 py-1.5 rounded-lg text-sm bg-red-600/80 hover:bg-red-500 disabled:opacity-50"
                >
                  ไม่อนุมัติ
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
