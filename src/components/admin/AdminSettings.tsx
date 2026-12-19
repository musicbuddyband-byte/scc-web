"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Bank = {
  bank: string;
  account_number: string;
  account_name: string;
  note: string;
};

export default function AdminSettings() {
  const [bank, setBank] = useState<Bank>({
    bank: "",
    account_number: "",
    account_name: "",
    note: "",
  });
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    supabase
      .from("site_settings")
      .select("value")
      .eq("key", "bank_account")
      .maybeSingle()
      .then(({ data }) => {
        if (data?.value) {
          setBank({
            bank: data.value.bank || "",
            account_number: data.value.account_number || "",
            account_name: data.value.account_name || "",
            note: data.value.note || "",
          });
        }
      });
  }, []);

  const save = async () => {
    setLoading(true);
    setMsg("");
    const supabase = createClient();
    const { error } = await supabase.from("site_settings").upsert({
      key: "bank_account",
      value: bank,
      updated_at: new Date().toISOString(),
    });
    setLoading(false);
    setMsg(error ? error.message : "บันทึกบัญชีธนาคารแล้ว — หน้าต่ออายุจะใช้ค่านี้ทันที");
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-3">
      <h2 className="font-semibold">ตั้งค่าบัญชีธนาคาร (หน้าต่ออายุ)</h2>
      <p className="text-xs text-slate-500">
        แก้แล้วกดบันทึก ไม่ต้อง deploy ใหม่ — หน้า /renew อ่านค่าจากตรงนี้
      </p>
      {(
        [
          ["bank", "ธนาคาร"],
          ["account_number", "เลขบัญชี"],
          ["account_name", "ชื่อบัญชี"],
          ["note", "หมายเหตุ"],
        ] as const
      ).map(([key, label]) => (
        <div key={key}>
          <label className="text-xs text-slate-400">{label}</label>
          <input
            value={bank[key]}
            onChange={(e) => setBank((b) => ({ ...b, [key]: e.target.value }))}
            className="w-full mt-1 px-3 py-2 rounded-lg bg-[#0B0F1A] border border-white/10 text-sm"
          />
        </div>
      ))}
      <button
        type="button"
        onClick={save}
        disabled={loading}
        className="px-4 py-2 rounded-lg bg-blue-600 text-sm disabled:opacity-50"
      >
        {loading ? "..." : "อัปเดตบัญชีธนาคาร"}
      </button>
      {msg && <p className="text-xs text-emerald-400">{msg}</p>}
    </div>
  );
}
