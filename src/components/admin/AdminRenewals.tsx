"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Row = {
  id: string;
  user_id: string;
  plan: string;
  amount: number | null;
  slip_url: string | null;
  note: string | null;
  status: string;
  created_at: string;
  profiles?: { email: string | null; full_name: string | null } | null;
};

export default function AdminRenewals({ initial }: { initial: Row[] }) {
  const [rows, setRows] = useState(initial);
  const [busy, setBusy] = useState<string | null>(null);

  const review = async (id: string, userId: string, plan: string, status: "approved" | "rejected") => {
    setBusy(id);
    const supabase = createClient();

    const { error } = await supabase
      .from("renewal_requests")
      .update({
        status,
        reviewed_at: new Date().toISOString(),
      })
      .eq("id", id);

    if (error) {
      alert(error.message);
      setBusy(null);
      return;
    }

    if (status === "approved") {
      // ต่ออายุ 30 วันจากวันนี้ หรือจาก expiry เดิมถ้ายังไม่หมด
      const { data: profile } = await supabase
        .from("profiles")
        .select("expiry_date")
        .eq("id", userId)
        .single();

      let base = new Date();
      if (profile?.expiry_date) {
        const old = new Date(profile.expiry_date);
        if (old > base) base = old;
      }
      base.setDate(base.getDate() + 30);

      await supabase
        .from("profiles")
        .update({
          plan,
          expiry_date: base.toISOString(),
          status: "approved",
        })
        .eq("id", userId);
    }

    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    setBusy(null);
  };

  const pending = rows.filter((r) => r.status === "pending");

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold">คำขอต่ออายุ / ตรวจสอบสลิป</h2>
        <span className="text-sm text-slate-400">{pending.length} รอตรวจ</span>
      </div>

      {pending.length === 0 ? (
        <p className="text-sm text-slate-500">ไม่มีคำขอต่ออายุ</p>
      ) : (
        <div className="space-y-3">
          {pending.map((r) => (
            <div
              key={r.id}
              className="rounded-xl border border-white/10 p-4 space-y-2"
            >
              <div className="text-sm">
                <span className="font-medium">
                  {r.profiles?.full_name || r.profiles?.email || r.user_id}
                </span>
                <span className="text-slate-400"> · แพ็ก {r.plan}</span>
                {r.amount != null && (
                  <span className="text-slate-400">
                    {" "}
                    · {Number(r.amount).toLocaleString()} บาท
                  </span>
                )}
              </div>
              {r.note && (
                <p className="text-xs text-slate-500 whitespace-pre-wrap">{r.note}</p>
              )}
              {r.slip_url && (
                <a
                  href={r.slip_url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-blue-400 hover:underline"
                >
                  ดูสลิป
                </a>
              )}
              <div className="flex gap-2 pt-1">
                <button
                  disabled={busy === r.id}
                  onClick={() => review(r.id, r.user_id, r.plan, "approved")}
                  className="px-3 py-1.5 rounded-lg text-sm bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50"
                >
                  อนุมัติ + ต่ออายุ 30 วัน
                </button>
                <button
                  disabled={busy === r.id}
                  onClick={() => review(r.id, r.user_id, r.plan, "rejected")}
                  className="px-3 py-1.5 rounded-lg text-sm bg-red-600/80 hover:bg-red-500 disabled:opacity-50"
                >
                  ปฏิเสธ
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
