"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

type Plan = {
  id?: string;
  name: string;
  price: number | string;
  period: string;
  desc?: string;
  description?: string;
  features?: string[];
  highlighted?: boolean;
};

const FALLBACK: Plan[] = [
  {
    name: "Basic",
    price: 1500,
    period: "เดือน",
    desc: "เหมาะสำหรับผู้รับเหมารายย่อย",
    highlighted: true,
  },
  {
    name: "Pro",
    price: 3500,
    period: "เดือน",
    desc: "ทีมงานและโปรเจกต์ใหญ่ขึ้น",
  },
  {
    name: "Enterprise",
    price: 0,
    period: "ติดต่อ",
    desc: "องค์กร / กำหนดเอง",
  },
];

export default function PricingPage() {
  const [plans, setPlans] = useState<Plan[]>(FALLBACK);
  const [promo, setPromo] = useState<{
    enabled?: boolean;
    label?: string;
    discount_percent?: number;
  } | null>(null);

  useEffect(() => {
    const supabase = createClient();
    supabase
      .from("site_settings")
      .select("value")
      .eq("key", "pricing")
      .maybeSingle()
      .then(({ data }) => {
        if (data?.value?.plans?.length) {
          setPlans(data.value.plans);
        }
        if (data?.value?.promo) setPromo(data.value.promo);
      });
  }, []);

  return (
    <div className="min-h-screen bg-[#0B0F1A] text-white">
      <Navbar />
      <main className="pt-24 pb-16 px-4">
        <div className="max-w-5xl mx-auto text-center mb-12">
          <h1 className="text-3xl font-bold">แพ็กเกจและราคา</h1>
          <p className="text-slate-400 mt-2">เลือกแผนที่เหมาะกับงานของคุณ</p>
          {promo?.enabled && promo.label && (
            <div className="mt-4 inline-block px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm">
              {promo.label}
              {promo.discount_percent
                ? ` · ลด ${promo.discount_percent}%`
                : ""}
            </div>
          )}
        </div>

        <div className="max-w-5xl mx-auto grid md:grid-cols-3 gap-6">
          {plans.map((p) => {
            const priceNum = Number(p.price);
            const showPrice =
              !priceNum || Number.isNaN(priceNum)
                ? "ติดต่อ"
                : `฿${priceNum.toLocaleString()}`;
            return (
              <div
                key={p.id || p.name}
                className={`rounded-2xl border p-6 text-left ${
                  p.highlighted
                    ? "border-blue-500/50 bg-blue-500/5"
                    : "border-white/10 bg-white/[0.03]"
                }`}
              >
                <div className="text-lg font-semibold">{p.name}</div>
                <div className="mt-3 text-3xl font-bold">
                  {showPrice}
                  {priceNum > 0 && (
                    <span className="text-sm font-normal text-slate-400">
                      /{p.period || "เดือน"}
                    </span>
                  )}
                </div>
                <p className="text-sm text-slate-400 mt-2">
                  {p.desc || p.description || ""}
                </p>
                <Link
                  href="/register"
                  className="mt-6 inline-flex w-full justify-center py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-sm font-medium"
                >
                  สนใจแพ็กเกจนี้
                </Link>
              </div>
            );
          })}
        </div>
      </main>
      <Footer />
    </div>
  );
}
