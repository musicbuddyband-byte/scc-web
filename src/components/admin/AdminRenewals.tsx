"use client";

import { useEffect, useState } from "react";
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
  email?: string | null;
  full_name?: string | null;
};

export default function AdminRenewals() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState("");

  const load = async () => {
    setLoading(true);
    setMsg("");
    const supabase = createClient();

    const { data, error } = await supabase
      .from("renewal_requests")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50);

    if (error) {
      setMsg(error.message);
      setRows([]);
      setLoading(false);
      return;
    }

    const list = (data || []) as Row[];
    const userIds = [...new Set(list.map((r) => r.user_id).filter(Boolean))];

    let profileMap: Record<string, { email: string | null; full_name: string | null }> = {};
    if (userIds.length > 0) {
      const { data: profiles } = await supabase
        .from("profiles")
        .select("id, email, full_name")
        .in("id", userIds);
      (profiles || []).forEach((p: any) => {
        profileMap[p.id] = { email: p.email, full_name: p.full_name };
      });
    }

    setRows(
      list.map((r) => ({
        ...r,
        email: profileMap[r.user_id]?.email || null,
        full_name: profileMap[r.user_id]?.full_name || null,
      }))
    );
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const review = async (
    id: string,
    userId: string,
    plan: string,
    status: "approved" | "rejected"
  ) => {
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
      const expiry = base.toISOString().slice(0, 10);

      await supabase
        .from("profiles")
        .update({
          plan,
          expiry_date: expiry,
          status: "approved",
        })
        .eq("id", userId);
    }

    setBusy(null);
    await load();
  };

  const pending = rows.filter((r) => r.status === "pending");
  const others = rows.filter((r) => r.status !== "pending");

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">คำขอต่ออายุ / ตรวจสอบสลิป</h2>
        <div className="flex items-center gap-3">
          <span className="text-sm text-slate-400">{pending.length} รอตรวจ</span>
          <button type="button" onClick={load} className="text-xs text-slate-400 hover:text-white">
            รีเฟรช
          </button>
        </div>
      </div>

      {msg && <p className="text-xs text-red-400">{msg}</p>}

      {loading ? (
        <p className="text-sm text-slate-500">กำลังโหลด...</p>
      ) : pending.length === 0 ? (
        <p className="text-sm text-slate-500">ไม่มีคำขอรอตรวจ</p>
      ) : (
        <div className="space-y-4">
          {pending.map((r) => (
            <div
              key={r.id}
              className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-4 space-y-3"
            >
              <div className="text-sm">
                <span className="font-medium text-white">
                  {r.full_name || r.email || r.user_id.slice(0, 8)}
                </span>
                {r.email && (
                  <span className="text-slate-400"> · {r.email}</span>
                )}
              </div>
              <div className="text-xs text-slate-400 flex flex-wrap gap-x-3 gap-y-1">
                <span>แพ็ก: {r.plan}</span>
                {r.amount != null && (
                  <span>{Number(r.amount).toLocaleString()} บาท</span>
                )}
                <span>
                  {r.created_at
                    ? new Date(r.created_at).toLocaleString("th-TH")
                    : ""}
                </span>
              </div>
              {r.note && (
                <p className="text-xs text-slate-500 whitespace-pre-wrap">{r.note}</p>
              )}
              {r.slip_url ? (
                <div className="space-y-2">
                  <a
                    href={r.slip_url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-blue-400 hover:underline"
                  >
                    เปิดสลิปเต็มจอ
                  </a>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={r.slip_url}
                    alt="สลิป"
                    className="max-h-56 rounded-lg border border-white/10 object-contain bg-black/30"
                  />
                </div>
              ) : (
                <p className="text-xs text-rose-400">ไม่มีไฟล์สลิป</p>
              )}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={busy === r.id}
                  onClick={() =>
                    review(r.id, r.user_id, r.plan, "approved")
                  }
                  className="px-3 py-1.5 rounded-lg text-sm bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50"
                >
                  {busy === r.id ? "..." : "อนุมัติ + ต่ออายุ 30 วัน"}
                </button>
                <button
                  type="button"
                  disabled={busy === r.id}
                  onClick={() =>
                    review(r.id, r.user_id, r.plan, "rejected")
                  }
                  className="px-3 py-1.5 rounded-lg text-sm bg-red-600/80 hover:bg-red-500 disabled:opacity-50"
                >
                  ปฏิเสธ
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {others.length > 0 && (
        <div className="pt-2 border-t border-white/5 space-y-1">
          <p className="text-xs text-slate-500">ล่าสุดที่ดำเนินการแล้ว</p>
          {others.slice(0, 5).map((r) => (
            <div
              key={r.id}
              className="text-xs text-slate-400 flex flex-wrap gap-2"
            >
              <span className="text-slate-300">
                {r.full_name || r.email || "—"}
              </span>
              <span>{r.plan}</span>
              <span
                className={
                  r.status === "approved" ? "text-emerald-400" : "text-rose-400"
                }
              >
                {r.status}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
