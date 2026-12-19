"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

type Plan = {
  id?: string;
  name: string;
  price?: number;
  price_monthly?: number;
  price_yearly?: number;
  extra_seat_monthly?: number;
  extra_seat_yearly?: number;
  included_seats?: number;
  period?: string;
  desc?: string;
};

const FALLBACK: Plan[] = [
  {
    name: "Basic",
    price_monthly: 1500,
    price_yearly: 15000,
    included_seats: 1,
    extra_seat_monthly: 300,
    desc: "ใช้งานรายเดือนหรือรายปี",
  },
  {
    name: "Pro",
    price_monthly: 3500,
    price_yearly: 35000,
    included_seats: 3,
    extra_seat_monthly: 500,
    desc: "ทีมงาน",
  },
  {
    name: "Enterprise",
    price_monthly: 0,
    price_yearly: 0,
    included_seats: 10,
    desc: "ติดต่อโดยตรง",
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
        if (data?.value?.plans?.length) setPlans(data.value.plans);
        if (data?.value?.promo) setPromo(data.value.promo);
      });
  }, []);

  return (
    <div className="min-h-screen bg-[#0B0F1A] text-white">
      <Navbar />
      <main className="pt-24 pb-16 px-4">
        <div className="max-w-5xl mx-auto text-center mb-12">
          <h1 className="text-3xl font-bold">แพ็กเกจและราคา</h1>
          <p className="text-slate-400 mt-2">
            เช่ารายเดือน · รายปี · เพิ่มที่นั่งสมาชิกได้
          </p>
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
            const monthly = Number(p.price_monthly ?? p.price ?? 0);
            const yearly = Number(p.price_yearly ?? 0);
            return (
              <div
                key={p.id || p.name}
                className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-left"
              >
                <div className="text-lg font-semibold">{p.name}</div>
                <div className="mt-4 space-y-1">
                  <div className="text-2xl font-bold">
                    {monthly > 0 ? `฿${monthly.toLocaleString()}` : "ติดต่อ"}
                    {monthly > 0 && (
                      <span className="text-sm font-normal text-slate-400">
                        /เดือน
                      </span>
                    )}
                  </div>
                  {yearly > 0 && (
                    <div className="text-sm text-emerald-400">
                      หรือ ฿{yearly.toLocaleString()}/ปี
                    </div>
                  )}
                </div>
                <p className="text-sm text-slate-400 mt-3">{p.desc || ""}</p>
                <ul className="mt-4 text-xs text-slate-400 space-y-1">
                  {p.included_seats != null && (
                    <li>ที่นั่งในแพ็ก: {p.included_seats} คน</li>
                  )}
                  {(p.extra_seat_monthly ?? 0) > 0 && (
                    <li>
                      ที่นั่งเพิ่ม: ฿
                      {Number(p.extra_seat_monthly).toLocaleString()}/เดือน
                      {(p.extra_seat_yearly ?? 0) > 0 &&
                        ` หรือ ฿${Number(p.extra_seat_yearly).toLocaleString()}/ปี`}
                    </li>
                  )}
                </ul>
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
