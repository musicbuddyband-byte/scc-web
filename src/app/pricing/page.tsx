"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Sparkles } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

type Plan = {
  id?: string;
  name: string;
  price_monthly?: number;
  price_yearly?: number;
  extra_seat_monthly?: number;
  extra_seat_yearly?: number;
  included_seats?: number;
  desc?: string;
  highlights?: string[];
  cta_label?: string;
};

type Addon = {
  id: string;
  name: string;
  desc?: string;
  price_monthly: number;
  price_yearly: number;
  feature_keys?: string[];
  enabled?: boolean;
};

const FALLBACK: Plan[] = [
  {
    id: "basic",
    name: "พื้นฐาน",
    price_monthly: 1490,
    price_yearly: 14900,
    included_seats: 1,
    extra_seat_monthly: 290,
    desc: "BOQ ครบ + คลังวัสดุ + Export",
    highlights: [
      "โปรเจกต์ไม่จำกัด",
      "คลังวัสดุ + CSV",
      "Export Excel / PDF",
      "ทุกหมวดงานคำนวณ",
    ],
  },
  {
    id: "pro",
    name: "มืออาชีพ",
    price_monthly: 3490,
    price_yearly: 34900,
    included_seats: 3,
    extra_seat_monthly: 490,
    desc: "Cash Flow · ความคืบหน้า · ต้นทุนวัสดุ",
    highlights: [
      "ทุกอย่างในพื้นฐาน",
      "Cash Flow & งวดงาน",
      "ความคืบหน้าโปรเจกต์",
      "คำนวณต้นทุนวัสดุ",
      "3 ที่นั่งในแพ็ก",
    ],
  },
  {
    id: "enterprise",
    name: "องค์กร",
    price_monthly: 0,
    price_yearly: 0,
    included_seats: 10,
    desc: "ครบทุกโมดูลไซต์งาน",
    highlights: [
      "ทุกอย่างในมืออาชีพ",
      "เบิกจ่ายวัสดุ",
      "สต็อกเครื่องมือ",
      "แรงงาน & Work log",
      "เอกสาร · สัญญา",
    ],
  },
];

export default function PricingPage() {
  const [plans, setPlans] = useState<Plan[]>(FALLBACK);
  const [addons, setAddons] = useState<Addon[]>([]);
  const [billing, setBilling] = useState<"monthly" | "yearly">("monthly");
  const [promo, setPromo] = useState<{
    enabled?: boolean;
    label?: string;
    discount_percent?: number;
  } | null>(null);
  const [trialNote, setTrialNote] = useState(
    "ทดลองใช้: สร้างโปรเจกต์ได้ 2 · คำนวณครบหมวด · PDF ได้ · ยังไม่รวม Export Excel และคลังนำเข้า"
  );

  useEffect(() => {
    const supabase = createClient();
    supabase
      .from("site_settings")
      .select("value")
      .eq("key", "pricing")
      .maybeSingle()
      .then(({ data }) => {
        if (data?.value?.plans?.length) {
          const merged = data.value.plans.map((p: Plan, idx: number) => {
            const fb = FALLBACK[idx] || FALLBACK[0];
            const highlights =
              Array.isArray(p.highlights) && p.highlights.length
                ? p.highlights
                : fb.highlights || [];
            return {
              ...fb,
              ...p,
              highlights,
            };
          });
          setPlans(merged);
        }
        if (Array.isArray(data?.value?.addons)) {
          setAddons(
            data.value.addons.filter(
              (a: Addon) => a && a.enabled !== false
            )
          );
        }
        if (data?.value?.promo) setPromo(data.value.promo);
        if (data?.value?.trial_note) setTrialNote(data.value.trial_note);
      });
  }, []);

  return (
    <div className="min-h-screen bg-[#0B0F1A] text-white">
      <Navbar />

      {/* glow background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-32 left-1/2 h-96 w-[40rem] -translate-x-1/2 rounded-full bg-blue-600/20 blur-[100px]" />
        <div className="absolute top-1/3 right-0 h-72 w-72 rounded-full bg-violet-600/15 blur-[90px]" />
      </div>

      <main className="relative pt-24 pb-20 px-4">
        <div className="max-w-5xl mx-auto text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/10 bg-white/5 text-xs text-slate-300 mb-4">
            <Sparkles size={12} className="text-amber-300" />
            Smart Cost Code · มาตรฐานองค์กรก่อสร้าง
          </div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
            แพ็กเกจและราคา
          </h1>
          <p className="text-slate-400 mt-3 max-w-2xl mx-auto text-sm md:text-base">
            เลือกแผนตามขนาดทีม — ได้ทั้งประมาณราคา คุมไซต์ เงิน คน และรายงานภาพรวมบริษัท
            · เช่ารายเดือนหรือรายปี · เพิ่มที่นั่งได้เมื่อทีมขยาย
          </p>

          {promo?.enabled && promo.label && (
            <div className="mt-5 inline-flex px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm">
              {promo.label}
              {promo.discount_percent
                ? ` · ลด ${promo.discount_percent}%`
                : ""}
            </div>
          )}

          {/* billing toggle */}
          <div className="mt-8 inline-flex p-1 rounded-2xl border border-white/10 bg-white/[0.03]">
            <button
              type="button"
              onClick={() => setBilling("monthly")}
              className={`px-5 py-2 rounded-xl text-sm font-medium transition ${
                billing === "monthly"
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-500/25"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              รายเดือน
            </button>
            <button
              type="button"
              onClick={() => setBilling("yearly")}
              className={`px-5 py-2 rounded-xl text-sm font-medium transition ${
                billing === "yearly"
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-500/25"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              รายปี
              <span className="ml-1.5 text-[10px] text-emerald-300">ประหยัดกว่า</span>
            </button>
          </div>
        </div>

        <div className="max-w-5xl mx-auto grid md:grid-cols-3 gap-5 md:gap-6">
          {plans.map((p, idx) => {
            const monthly = Number(p.price_monthly ?? 0);
            const yearly = Number(p.price_yearly ?? 0);
            const price =
              billing === "monthly" ? monthly : yearly;
            const isContact = !price || price <= 0;
            const popular = p.id === "pro" || idx === 1;
            const highlights = p.highlights?.length
              ? p.highlights
              : [];

            return (
              <div
                key={p.id || p.name}
                className={`relative rounded-3xl border p-6 md:p-7 flex flex-col ${
                  popular
                    ? "border-blue-500/50 bg-gradient-to-b from-blue-500/10 to-white/[0.03] shadow-xl shadow-blue-500/10 scale-[1.02]"
                    : "border-white/10 bg-white/[0.03]"
                }`}
              >
                {popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-blue-600 text-[11px] font-medium">
                    แนะนำ
                  </div>
                )}

                <div className="text-lg font-semibold">{p.name}</div>
                <p className="text-sm text-slate-400 mt-1 min-h-[40px]">
                  {p.desc || ""}
                </p>

                <div className="mt-5">
                  {isContact ? (
                    <div className="text-3xl font-bold">ติดต่อเรา</div>
                  ) : (
                    <>
                      <div className="text-3xl font-bold tracking-tight">
                        ฿{price.toLocaleString()}
                        <span className="text-sm font-normal text-slate-400">
                          /{billing === "monthly" ? "เดือน" : "ปี"}
                        </span>
                      </div>
                      {billing === "yearly" && monthly > 0 && (
                        <p className="text-xs text-slate-500 mt-1">
                          เทียบรายเดือน ฿
                          {Math.round(yearly / 12).toLocaleString()}
                        </p>
                      )}
                    </>
                  )}
                </div>

                <ul className="mt-6 space-y-2.5 flex-1">
                  {highlights.map((h) => (
                    <li key={h} className="flex gap-2 text-sm text-slate-300">
                      <Check
                        size={16}
                        className="text-emerald-400 shrink-0 mt-0.5"
                      />
                      <span>{h}</span>
                    </li>
                  ))}
                  {p.included_seats != null && (
                    <li className="flex gap-2 text-sm text-slate-300">
                      <Check
                        size={16}
                        className="text-emerald-400 shrink-0 mt-0.5"
                      />
                      <span>ที่นั่งในแพ็ก {p.included_seats} คน</span>
                    </li>
                  )}
                  {(p.extra_seat_monthly ?? 0) > 0 && (
                    <li className="flex gap-2 text-sm text-slate-400">
                      <Check
                        size={16}
                        className="text-slate-500 shrink-0 mt-0.5"
                      />
                      <span>
                        ที่นั่งเพิ่ม ฿
                        {Number(
                          billing === "monthly"
                            ? p.extra_seat_monthly
                            : p.extra_seat_yearly || p.extra_seat_monthly
                        ).toLocaleString()}
                        /{billing === "monthly" ? "เดือน" : "ปี"}
                      </span>
                    </li>
                  )}
                </ul>

                <Link
                  href={
                    isContact
                      ? "/contact"
                      : `/register?plan=${p.id || "basic"}`
                  }
                  className={`mt-8 inline-flex w-full justify-center py-3 rounded-2xl text-sm font-medium transition ${
                    popular
                      ? "bg-gradient-to-r from-blue-500 to-violet-600 hover:from-blue-400 hover:to-violet-500 shadow-lg shadow-blue-500/20"
                      : "bg-white/5 hover:bg-white/10 border border-white/10"
                  }`}
                >
                  {p.cta_label ||
                    (isContact ? "ติดต่อฝ่ายขาย" : "เริ่มใช้งาน")}
                </Link>
              </div>
            );
          })}
        </div>

        {/* trial card */}
        <div className="max-w-5xl mx-auto mt-10">
          <div className="rounded-3xl border border-dashed border-white/15 bg-white/[0.02] p-6 md:flex md:items-center md:justify-between gap-6">
            <div>
              <h2 className="font-semibold text-lg">ทดลองใช้งาน</h2>
              <p className="text-sm text-slate-400 mt-1 max-w-2xl">
                {trialNote}
              </p>
              <p className="text-xs text-slate-500 mt-2">
                * ลบโปรเจกต์แล้วไม่คืนโควต้า เพื่อกันการรีเซ็ตสิทธิ์
              </p>
            </div>
            <Link
              href="/register?type=trial"
              className="mt-4 md:mt-0 shrink-0 inline-flex px-5 py-2.5 rounded-xl border border-white/15 text-sm hover:bg-white/5 transition"
            >
              ขอทดลองใช้
            </Link>
          </div>
        </div>

        {/* Add-ons */}
        {addons.length > 0 && (
          <div className="max-w-5xl mx-auto mt-16">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-semibold">ฟีเจอร์เสริม</h2>
              <p className="text-sm text-slate-400 mt-2">
                ซื้อเพิ่มทีละชิ้นได้ โดยไม่ต้องอัปเกรดทั้งแพ็ก
              </p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {addons.map((a) => {
                const price =
                  billing === "monthly"
                    ? Number(a.price_monthly || 0)
                    : Number(a.price_yearly || 0);
                return (
                  <div
                    key={a.id}
                    className="rounded-2xl border border-violet-500/20 bg-violet-500/5 p-5 flex flex-col"
                  >
                    <h3 className="font-semibold text-white">{a.name}</h3>
                    <p className="text-sm text-slate-400 mt-1 min-h-[40px]">
                      {a.desc || ""}
                    </p>
                    <div className="mt-4 text-2xl font-bold">
                      {price > 0 ? (
                        <>
                          ฿{price.toLocaleString()}
                          <span className="text-sm font-normal text-slate-400">
                            /{billing === "monthly" ? "เดือน" : "ปี"}
                          </span>
                        </>
                      ) : (
                        <span className="text-lg">ติดต่อสอบถาม</span>
                      )}
                    </div>
                    <Link
                      href={`/contact?subject=${encodeURIComponent(
                        `สนใจฟีเจอร์เสริม: ${a.name}`
                      )}&addon=${encodeURIComponent(a.id)}`}
                      className="mt-5 inline-flex w-full justify-center py-2.5 rounded-xl text-sm font-medium border border-violet-500/40 text-violet-200 hover:bg-violet-500/10 transition"
                    >
                      สนใจ / ขอใบเสนอราคา
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
