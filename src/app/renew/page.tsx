"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const PLANS = [
  { id: "basic", label: "Basic", amount: 1500 },
  { id: "pro", label: "Pro", amount: 3500 },
  { id: "enterprise", label: "Enterprise", amount: 0 },
];

export default function RenewPage() {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [plan, setPlan] = useState("basic");
  const [note, setNote] = useState("");
  const [slipFile, setSlipFile] = useState<File | null>(null);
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
  }, [router]);

  const selected = PLANS.find((p) => p.id === plan);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;
    setLoading(true);
    setError(null);

    const supabase = createClient();
    let slip_url: string | null = null;

    if (slipFile) {
      const path = `slips/${userId}/${Date.now()}_${slipFile.name}`;
      const { error: upErr } = await supabase.storage
        .from("payment-slips")
        .upload(path, slipFile, { upsert: true });

      if (upErr) {
        // ถ้ายังไม่มี bucket ให้บันทึกโดยไม่มีไฟล์ + แจ้งใน note
        console.warn("upload slip failed:", upErr.message);
      } else {
        const { data: pub } = supabase.storage.from("payment-slips").getPublicUrl(path);
        slip_url = pub.publicUrl;
      }
    }

    const { error: insErr } = await supabase.from("renewal_requests").insert({
      user_id: userId,
      plan,
      amount: selected?.amount ?? null,
      slip_url,
      note:
        note +
        (slipFile && !slip_url
          ? "\n[อัปโหลดสลิปไม่สำเร็จ — รอตรวจสอบด้วยมือ]"
          : ""),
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
            แอดมินจะตรวจสอบสลิปและอนุมัติการต่ออายุ ระบบจะอัปเดตวันหมดอายุให้เมื่ออนุมัติแล้ว
          </p>
          <Link href="/account" className="text-blue-400 hover:underline">
            กลับหน้าบัญชี
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-[#0B0F1A]">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-white">ต่ออายุการใช้งาน</h1>
          <p className="text-slate-400 mt-2 text-sm">
            สำหรับสมาชิกที่มีบัญชีแล้ว — ผู้ใช้ใหม่{" "}
            <Link href="/register" className="text-blue-400 hover:underline">
              สมัครที่นี่
            </Link>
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
            <label className="block text-sm text-slate-300 mb-1">แพ็กเกจที่ต้องการต่อ *</label>
            <select
              value={plan}
              onChange={(e) => setPlan(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-[#0B0F1A] border border-white/10 text-white"
            >
              {PLANS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                  {p.amount ? ` — ${p.amount.toLocaleString()} บาท` : " — ติดต่อ"}
                </option>
              ))}
            </select>
          </div>

          <div className="rounded-xl border border-dashed border-white/20 p-4 text-sm text-slate-400 space-y-1">
            <p className="text-slate-300 font-medium">โอนเงินเข้าบัญชี</p>
            <p>ธนาคาร: กสิกรไทย</p>
            <p>เลขบัญชี: 000-0-00000-0</p>
            <p>ชื่อบัญชี: Smart Cost Code</p>
            <p className="text-xs text-slate-500 pt-1">
              * แก้เลขบัญชีจริงในโค้ดหน้านี้ หรือย้ายไปเก็บใน env ภายหลัง
            </p>
          </div>

          <div>
            <label className="block text-sm text-slate-300 mb-1">แนบสลิปโอนเงิน</label>
            <input
              type="file"
              accept="image/*,.pdf"
              onChange={(e) => setSlipFile(e.target.files?.[0] || null)}
              className="w-full text-sm text-slate-400"
            />
          </div>

          <div>
            <label className="block text-sm text-slate-300 mb-1">หมายเหตุ</label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              className="w-full px-4 py-3 rounded-xl bg-[#0B0F1A] border border-white/10 text-white"
              placeholder="เช่น โอนเมื่อเวลา ..."
            />
          </div>

          <button
            type="submit"
            disabled={loading || !userId}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 font-medium text-white disabled:opacity-50"
          >
            {loading ? "กำลังส่ง..." : "ส่งคำขอต่ออายุ"}
          </button>
        </form>
      </div>
    </div>
  );
}
