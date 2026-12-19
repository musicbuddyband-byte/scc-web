"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Row = {
  id: string;
  email: string;
  full_name: string | null;
  company_name: string | null;
  product_interest: string | null;
  contact_channel: string | null;
  contact_value: string | null;
  phone: string | null;
  profession: string | null;
  status: string;
  created_at: string;
};

export default function AdminQuotes() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const supabase = createClient();
    const { data } = await supabase
      .from("registration_requests")
      .select("*")
      .eq("registration_type", "interested")
      .order("created_at", { ascending: false })
      .limit(30);
    setRows((data as Row[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const pending = rows.filter((r) => r.status === "pending");
  const done = rows.filter((r) => r.status !== "pending");

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-semibold">คำขอใบเสนอราคา / สนใจผลิตภัณฑ์</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            ผู้สมัครที่เลือก &quot;สนใจโปรแกรม&quot; — ติดต่อกลับตามช่องทางที่ระบุ
          </p>
        </div>
        <button type="button" onClick={load} className="text-xs text-slate-400 hover:text-white">
          รีเฟรช
        </button>
      </div>

      {loading ? (
        <p className="text-sm text-slate-500">กำลังโหลด...</p>
      ) : rows.length === 0 ? (
        <p className="text-sm text-slate-500">ยังไม่มีคำขอใบเสนอราคา</p>
      ) : (
        <>
          {pending.length > 0 && (
            <div className="space-y-3">
              <p className="text-xs text-amber-400">รอติดต่อ {pending.length} รายการ</p>
              <div className="grid sm:grid-cols-2 gap-3">
                {pending.map((r) => (
                  <div
                    key={r.id}
                    className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 space-y-2"
                  >
                    <div className="text-sm font-medium text-white">
                      {r.full_name || "—"}
                    </div>
                    <div className="text-xs text-slate-400 space-y-1">
                      <div>อีเมลสมัคร: {r.email}</div>
                      {r.company_name && <div>บริษัท: {r.company_name}</div>}
                      {r.profession && <div>อาชีพ: {r.profession}</div>}
                      <div className="text-sky-300">
                        สนใจ: {r.product_interest || "—"}
                      </div>
                      <div className="text-emerald-300">
                        ติดต่อกลับ: {(r.contact_channel || "").toUpperCase()} —{" "}
                        {r.contact_value || "—"}
                      </div>
                      {r.phone && <div>โทร: {r.phone}</div>}
                      <div className="text-slate-500">
                        {new Date(r.created_at).toLocaleString("th-TH")}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {done.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs text-slate-500">ดำเนินการแล้ว / อื่น ๆ</p>
              {done.slice(0, 8).map((r) => (
                <div
                  key={r.id}
                  className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-400 flex flex-wrap gap-x-3 gap-y-1"
                >
                  <span className="text-slate-200">{r.full_name || r.email}</span>
                  <span>{r.product_interest}</span>
                  <span className="text-slate-500">{r.status}</span>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
