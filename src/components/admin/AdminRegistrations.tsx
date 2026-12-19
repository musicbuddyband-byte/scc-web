"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  approveRegistration,
  rejectRegistration,
} from "@/app/admin/actions";

type Row = {
  id: string;
  email: string;
  full_name: string | null;
  profession: string | null;
  registration_type: string | null;
  company_name: string | null;
  org_role: string | null;
  product_interest: string | null;
  contact_channel: string | null;
  contact_value: string | null;
  phone: string | null;
  status: string;
  created_at: string;
};

export default function AdminRegistrations() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState("");

  const load = async () => {
    setLoading(true);
    const supabase = createClient();
    const { data, error } = await supabase
      .from("registration_requests")
      .select("*")
      .eq("status", "pending")
      .order("created_at", { ascending: false });

    if (error) {
      setMsg(error.message);
      setRows([]);
    } else {
      setRows((data as Row[]) || []);
      setMsg("");
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const approve = async (id: string) => {
    setBusy(id);
    const res = await approveRegistration(id);
    setMsg(res.message);
    setBusy(null);
    if (res.success) await load();
    else alert(res.message);
  };

  const reject = async (id: string) => {
    if (!confirm("ปฏิเสธคำขอนี้?")) return;
    setBusy(id);
    const res = await rejectRegistration(id);
    setMsg(res.message);
    setBusy(null);
    if (res.success) await load();
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold">ผู้สมัครรออนุมัติ</h2>
        <button
          type="button"
          onClick={load}
          className="text-xs text-slate-400 hover:text-white"
        >
          รีเฟรช
        </button>
      </div>

      {msg && <p className="text-xs text-slate-400 mb-3">{msg}</p>}

      {loading ? (
        <p className="text-sm text-slate-500">กำลังโหลด...</p>
      ) : rows.length === 0 ? (
        <p className="text-sm text-slate-500">ไม่มีคำขอรอดำเนินการ</p>
      ) : (
        <div className="space-y-3">
          {rows.map((r) => (
            <div
              key={r.id}
              className="rounded-xl border border-white/10 p-4 space-y-2"
            >
              <div className="text-sm font-medium text-white">
                {r.full_name || "—"}{" "}
                <span className="text-slate-400 font-normal">({r.email})</span>
              </div>
              <div className="text-xs text-slate-400 space-y-0.5">
                <div>
                  {r.registration_type === "trial"
                    ? "ทดลองใช้ (อนุมัติแล้วได้ 14 วัน)"
                    : "สนใจโปรแกรม / ขอใบเสนอราคา"}
                  {r.profession ? ` · ${r.profession}` : ""}
                </div>
                <div>
                  บริษัท: {r.company_name || "—"}
                  {r.org_role ? ` · บทบาท ${r.org_role}` : ""}
                </div>
                {r.product_interest && (
                  <div>ผลิตภัณฑ์: {r.product_interest}</div>
                )}
                {r.contact_channel && (
                  <div>
                    ติดต่อกลับ: {r.contact_channel} — {r.contact_value}
                  </div>
                )}
                {r.phone && <div>โทร: {r.phone}</div>}
                <div className="text-slate-500">
                  {r.created_at
                    ? new Date(r.created_at).toLocaleString("th-TH")
                    : ""}
                </div>
              </div>
              <div className="flex gap-2 pt-1">
                <button
                  disabled={busy === r.id}
                  onClick={() => approve(r.id)}
                  className="px-3 py-1.5 rounded-lg text-sm bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50"
                >
                  {busy === r.id ? "..." : "อนุมัติ"}
                </button>
                <button
                  disabled={busy === r.id}
                  onClick={() => reject(r.id)}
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
