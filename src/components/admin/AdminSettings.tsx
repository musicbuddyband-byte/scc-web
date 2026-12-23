"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Bank = {
  bank: string;
  account_number: string;
  account_name: string;
  note: string;
  /** URL รูป QR พร้อมเพย์ / โอน (อัปโหลดจากแอดมิน) */
  qr_url: string;
};

const emptyBank: Bank = {
  bank: "",
  account_number: "",
  account_name: "",
  note: "",
  qr_url: "",
};

export default function AdminSettings() {
  const [bank, setBank] = useState<Bank>(emptyBank);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [qrUploading, setQrUploading] = useState(false);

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
            qr_url: data.value.qr_url || "",
          });
        }
      });
  }, []);

  const save = async (next?: Bank) => {
    setLoading(true);
    setMsg("");
    const payload = next || bank;
    const supabase = createClient();
    const { error } = await supabase.from("site_settings").upsert({
      key: "bank_account",
      value: payload,
      updated_at: new Date().toISOString(),
    });
    setLoading(false);
    if (error) {
      setMsg(error.message);
      return false;
    }
    setMsg("บันทึกแล้ว — หน้า /renew ใช้ค่านี้ทันที (บัญชี + QR)");
    return true;
  };

  const onQrFile = async (file: File | null) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setMsg("ไฟล์ QR ต้องเป็นรูปภาพ (PNG / JPG / WEBP)");
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setMsg("รูป QR ต้องไม่เกิน 4 MB");
      return;
    }

    setQrUploading(true);
    setMsg("");
    const supabase = createClient();
    const path = `payment-qr/qr_${Date.now()}.${file.name.split(".").pop() || "png"}`;

    const { error: upErr } = await supabase.storage
      .from("payment-slips")
      .upload(path, file, { upsert: true, contentType: file.type });

    if (upErr) {
      setQrUploading(false);
      setMsg(
        "อัปโหลด QR ไม่สำเร็จ: " +
          upErr.message +
          " — ตรวจว่า bucket payment-slips อนุญาตอัปโหลด (หรือสร้าง policy ให้แอดมิน)"
      );
      return;
    }

    const { data: pub } = supabase.storage.from("payment-slips").getPublicUrl(path);
    const next = { ...bank, qr_url: pub.publicUrl };
    setBank(next);
    setQrUploading(false);
    await save(next);
  };

  const clearQr = async () => {
    const next = { ...bank, qr_url: "" };
    setBank(next);
    await save(next);
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-4">
      <div>
        <h2 className="font-semibold">ตั้งค่าชำระเงิน (หน้าต่ออายุ)</h2>
        <p className="text-xs text-slate-500 mt-1">
          บัญชีธนาคาร + รูป QR — แก้แล้วกดบันทึก ไม่ต้อง deploy ใหม่ · หน้า /renew อ่านจากตรงนี้
        </p>
      </div>

      {(
        [
          ["bank", "ธนาคาร"],
          ["account_number", "เลขบัญชี"],
          ["account_name", "ชื่อบัญชี"],
          ["note", "หมายเหตุ (แสดงใต้บัญชี)"],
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

      <div className="rounded-xl border border-violet-500/25 bg-violet-500/5 p-4 space-y-3">
        <div>
          <p className="text-sm font-medium text-violet-200">QR สแกนโอน (PromptPay / ธนาคาร)</p>
          <p className="text-xs text-slate-500 mt-0.5">
            อัปโหลดรูป QR ที่ลูกค้าสแกนได้ — ยังต้องแนบสลิปหลังโอนเหมือนเดิม แอดมินเป็นคนอนุมัติ
          </p>
        </div>

        {bank.qr_url ? (
          <div className="flex flex-col sm:flex-row gap-4 items-start">
            <img
              src={bank.qr_url}
              alt="QR ชำระเงิน"
              className="h-40 w-40 object-contain rounded-xl border border-white/10 bg-white p-2"
            />
            <div className="space-y-2 text-xs text-slate-400 flex-1">
              <p className="break-all text-[10px] text-slate-600">{bank.qr_url}</p>
              <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-white/15 cursor-pointer hover:bg-white/5">
                <span>{qrUploading ? "กำลังอัปโหลด..." : "เปลี่ยนรูป QR"}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  disabled={qrUploading}
                  onChange={(e) => onQrFile(e.target.files?.[0] || null)}
                />
              </label>
              <button
                type="button"
                onClick={clearQr}
                className="block text-rose-400 hover:text-rose-300"
              >
                ลบ QR ออกจากหน้าต่ออายุ
              </button>
            </div>
          </div>
        ) : (
          <label className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 py-8 cursor-pointer hover:border-violet-500/40 hover:bg-violet-500/5 transition">
            <span className="text-sm text-slate-300">
              {qrUploading ? "กำลังอัปโหลด..." : "เลือกไฟล์รูป QR"}
            </span>
            <span className="text-[11px] text-slate-500">PNG / JPG ไม่เกิน 4 MB</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              disabled={qrUploading}
              onChange={(e) => onQrFile(e.target.files?.[0] || null)}
            />
          </label>
        )}
      </div>

      <button
        type="button"
        onClick={() => save()}
        disabled={loading}
        className="px-4 py-2 rounded-lg bg-blue-600 text-sm disabled:opacity-50"
      >
        {loading ? "..." : "บันทึกบัญชีธนาคาร"}
      </button>
      {msg && (
        <p className={`text-xs ${msg.includes("สำเร็จ") || msg.includes("บันทึก") ? "text-emerald-400" : "text-amber-300"}`}>
          {msg}
        </p>
      )}
    </div>
  );
}
