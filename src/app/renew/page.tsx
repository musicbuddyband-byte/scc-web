"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Bank = {
  bank?: string;
  account_number?: string;
  account_name?: string;
  note?: string;
  qr_url?: string;
};

type Plan = { id: string; name: string; price: number };

const FALLBACK_PLANS: Plan[] = [
  { id: "basic", name: "Basic", price: 1500 },
  { id: "pro", name: "Pro", price: 3500 },
  { id: "enterprise", name: "Enterprise", price: 0 },
];

export default function RenewPage() {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [plans, setPlans] = useState<Plan[]>(FALLBACK_PLANS);
  const [plan, setPlan] = useState("basic");
  const [bank, setBank] = useState<Bank | null>(null);
  const [note, setNote] = useState("");
  const [slipFile, setSlipFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) {
        router.replace("/login?next=/renew");
        return;
      }
      setUserId(data.user.id);
      setEmail(data.user.email || "");
    });

    supabase
      .from("site_settings")
      .select("key, value")
      .in("key", ["bank_account", "pricing"])
      .then(({ data }) => {
        data?.forEach((row: { key: string; value: any }) => {
          if (row.key === "bank_account") setBank(row.value as Bank);
          if (row.key === "pricing" && row.value?.plans) {
            setPlans(
              (row.value.plans as any[]).map((p) => ({
                id: p.id,
                name: p.name,
                price: Number(p.price) || 0,
              }))
            );
          }
        });
      });
  }, [router]);

  const selected = plans.find((p) => p.id === plan);

  const onFile = (file: File | null) => {
    setSlipFile(file);
    if (preview) URL.revokeObjectURL(preview);
    if (file && file.type.startsWith("image/")) {
      setPreview(URL.createObjectURL(file));
    } else {
      setPreview(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;
    setError(null);

    if (!slipFile) {
      setError("กรุณาแนบรูปสลิปโอนเงินก่อนส่งคำขอ");
      return;
    }
    if (!slipFile.type.startsWith("image/") && slipFile.type !== "application/pdf") {
      setError("ไฟล์สลิปต้องเป็นรูปภาพหรือ PDF");
      return;
    }
    if (slipFile.size > 8 * 1024 * 1024) {
      setError("ไฟล์สลิปต้องไม่เกิน 8 MB");
      return;
    }

    setLoading(true);
    const supabase = createClient();

    const path = `slips/${userId}/${Date.now()}_${slipFile.name.replace(/[^\w.\-]/g, "_")}`;
    const { error: upErr } = await supabase.storage
      .from("payment-slips")
      .upload(path, slipFile, { upsert: true });

    if (upErr) {
      setError("อัปโหลดสลิปไม่สำเร็จ: " + upErr.message);
      setLoading(false);
      return;
    }

    const { data: pub } = supabase.storage.from("payment-slips").getPublicUrl(path);
    const slip_url = pub.publicUrl;

    const { error: insErr } = await supabase.from("renewal_requests").insert({
      user_id: userId,
      plan,
      amount: selected?.price ?? null,
      slip_url,
      note: note || null,
      status: "pending",
    });

    if (insErr) {
      setError(insErr.message);
      setLoading(false);
      return;
    }

    setSuccess(true);
    setLoading(false);
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 bg-[#0B0F1A]">
        <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-8 max-w-md text-center">
          <h2 className="text-xl font-bold text-white mb-2">ส่งคำขอต่ออายุแล้ว</h2>
          <p className="text-slate-400 text-sm mb-6">
            ระบบได้รับสลิปแล้ว สถานะยังเป็น &quot;รอตรวจสอบ&quot;
            แอดมินจะตรวจสลิปแล้วอนุมัติต่ออายุ — ยังไม่ถือว่าชำระสำเร็จจนกว่าแอดมินยืนยัน
          </p>
          <Link href="/account" className="text-blue-400 hover:underline">
            กลับหน้าบัญชี
          </Link>
        </div>
      </div>
    );
  }

  const inputCls =
    "w-full px-4 py-3 rounded-xl bg-[#0B0F1A] border border-white/10 text-white";

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-[#0B0F1A]">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-white">ต่ออายุการใช้งาน</h1>
          <p className="text-slate-400 mt-2 text-sm">
            สแกน QR หรือโอนเข้าบัญชี — ต้องแนบสลิปจริง แอดมินตรวจแล้วจึงต่ออายุ
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white/[0.03] border border-white/10 rounded-2xl p-8 space-y-4"
        >
          {error && (
            <div className="bg-red-500/10 border border-red-500/40 text-red-300 text-sm rounded-xl px-4 py-3">
              {error}
            </div>
          )}

          <div className="text-sm text-slate-400">
            อีเมลบัญชี: <span className="text-white">{email || "—"}</span>
          </div>

          <div>
            <label className="block text-sm text-slate-300 mb-1">แพ็กเกจ *</label>
            <select
              value={plan}
              onChange={(e) => setPlan(e.target.value)}
              className={inputCls}
            >
              {plans.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                  {p.price ? ` — ${p.price.toLocaleString()} บาท` : " — ติดต่อ"}
                </option>
              ))}
            </select>
          </div>

          {/* QR + บัญชี */}
          <div className="rounded-xl border border-white/15 bg-[#0B0F1A]/60 p-4 space-y-4">
            <p className="text-slate-200 font-medium text-sm">ช่องทางชำระเงิน</p>

            {bank?.qr_url ? (
              <div className="flex flex-col items-center gap-2 py-2">
                <p className="text-xs text-violet-300">สแกน QR เพื่อโอน</p>
                <img
                  src={bank.qr_url}
                  alt="QR ชำระเงิน"
                  className="h-48 w-48 object-contain rounded-xl border border-white/10 bg-white p-3"
                />
                <p className="text-[11px] text-slate-500 text-center">
                  โอนตามยอดแพ็กเกจด้านบน แล้วแนบสลิปด้านล่าง
                </p>
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                ยังไม่มี QR — ใช้โอนเข้าบัญชีด้านล่าง (แอดมินอัปโหลด QR ได้ที่ตั้งค่า)
              </p>
            )}

            <div className="border-t border-white/10 pt-3 text-sm text-slate-400 space-y-1">
              <p className="text-slate-300 font-medium text-xs uppercase tracking-wide">
                หรือโอนเข้าบัญชี
              </p>
              <p>ธนาคาร: {bank?.bank || "—"}</p>
              <p>เลขบัญชี: {bank?.account_number || "—"}</p>
              <p>ชื่อบัญชี: {bank?.account_name || "—"}</p>
              {bank?.note && <p className="text-xs text-slate-500">{bank.note}</p>}
            </div>
          </div>

          <div>
            <label className="block text-sm text-slate-300 mb-1">
              แนบสลิปโอนเงิน * (บังคับ)
            </label>
            <input
              type="file"
              accept="image/*,.pdf"
              required
              onChange={(e) => onFile(e.target.files?.[0] || null)}
              className="w-full text-sm text-slate-400"
            />
            {preview && (
              <img
                src={preview}
                alt="ตัวอย่างสลิป"
                className="mt-3 max-h-48 rounded-lg border border-white/10"
              />
            )}
            {!slipFile && (
              <p className="text-xs text-amber-400/90 mt-1">
                ยังไม่มีไฟล์ — ส่งคำขอไม่ได้จนกว่าจะแนบสลิป (แม้สแกน QR แล้ว)
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm text-slate-300 mb-1">หมายเหตุ</label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              className={inputCls}
              placeholder="เช่น โอนเมื่อเวลา ... / สแกน QR PromptPay"
            />
          </div>

          <button
            type="submit"
            disabled={loading || !userId || !slipFile}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 font-medium text-white disabled:opacity-50"
          >
            {loading ? "กำลังส่ง..." : "ส่งคำขอต่ออายุ (รอแอดมินตรวจสลิป)"}
          </button>
        </form>
      </div>
    </div>
  );
}
