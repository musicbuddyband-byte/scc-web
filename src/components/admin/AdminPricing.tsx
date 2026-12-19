"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Plan = {
  id: string;
  name: string;
  price_monthly: number;
  price_yearly: number;
  extra_seat_monthly: number;
  extra_seat_yearly: number;
  included_seats: number;
  period_label_monthly?: string;
  period_label_yearly?: string;
  desc?: string;
};

type Pricing = {
  plans: Plan[];
  promo?: {
    enabled: boolean;
    label: string;
    discount_percent: number;
  };
};

const DEFAULT: Pricing = {
  plans: [
    {
      id: "basic",
      name: "Basic",
      price_monthly: 1500,
      price_yearly: 15000,
      extra_seat_monthly: 300,
      extra_seat_yearly: 3000,
      included_seats: 1,
      desc: "รายเดือน / รายปี + ที่นั่งเพิ่ม",
    },
    {
      id: "pro",
      name: "Pro",
      price_monthly: 3500,
      price_yearly: 35000,
      extra_seat_monthly: 500,
      extra_seat_yearly: 5000,
      included_seats: 3,
      desc: "ทีมงาน",
    },
    {
      id: "enterprise",
      name: "Enterprise",
      price_monthly: 0,
      price_yearly: 0,
      extra_seat_monthly: 0,
      extra_seat_yearly: 0,
      included_seats: 10,
      desc: "ติดต่อโดยตรง",
    },
  ],
  promo: { enabled: false, label: "", discount_percent: 0 },
};

function normalize(raw: any): Pricing {
  if (!raw?.plans?.length) return DEFAULT;
  return {
    plans: raw.plans.map((p: any) => ({
      id: p.id || p.name?.toLowerCase() || "plan",
      name: p.name || p.id,
      price_monthly: Number(p.price_monthly ?? p.price ?? 0),
      price_yearly: Number(p.price_yearly ?? 0),
      extra_seat_monthly: Number(p.extra_seat_monthly ?? 0),
      extra_seat_yearly: Number(p.extra_seat_yearly ?? 0),
      included_seats: Number(p.included_seats ?? 1),
      desc: p.desc || "",
    })),
    promo: raw.promo || DEFAULT.promo,
  };
}

export default function AdminPricing() {
  const [data, setData] = useState<Pricing>(DEFAULT);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    supabase
      .from("site_settings")
      .select("value")
      .eq("key", "pricing")
      .maybeSingle()
      .then(({ data: row }) => {
        if (row?.value) setData(normalize(row.value));
      });
  }, []);

  const save = async () => {
    setLoading(true);
    setMsg("");
    const supabase = createClient();
    const { error } = await supabase.from("site_settings").upsert({
      key: "pricing",
      value: data,
      updated_at: new Date().toISOString(),
    });
    setLoading(false);
    setMsg(error ? error.message : "บันทึกราคาแล้ว — ใช้ได้ทันทีโดยไม่ต้อง deploy");
  };

  const updatePlan = (index: number, patch: Partial<Plan>) => {
    setData((d) => ({
      ...d,
      plans: d.plans.map((p, i) => (i === index ? { ...p, ...patch } : p)),
    }));
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-4">
      <div>
        <h2 className="font-semibold">ราคาแพ็กเกจ / โปรโมชัน</h2>
        <p className="text-xs text-slate-500 mt-1">
          รายเดือน · รายปี · ที่นั่งสมาชิกเพิ่ม — แก้แล้วกดบันทึก ไม่ต้อง push
        </p>
      </div>

      {data.plans.map((p, i) => (
        <div
          key={p.id}
          className="space-y-2 border border-white/10 rounded-xl p-3"
        >
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] text-slate-500">ชื่อแพ็ก</label>
              <input
                value={p.name}
                onChange={(e) => updatePlan(i, { name: e.target.value })}
                className="w-full mt-0.5 px-2 py-1.5 rounded-lg bg-[#0B0F1A] border border-white/10 text-sm"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-500">ที่นั่งรวมในแพ็ก</label>
              <input
                type="number"
                value={p.included_seats}
                onChange={(e) =>
                  updatePlan(i, { included_seats: Number(e.target.value) })
                }
                className="w-full mt-0.5 px-2 py-1.5 rounded-lg bg-[#0B0F1A] border border-white/10 text-sm"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            <div>
              <label className="text-[11px] text-slate-500">รายเดือน (บาท)</label>
              <input
                type="number"
                value={p.price_monthly}
                onChange={(e) =>
                  updatePlan(i, { price_monthly: Number(e.target.value) })
                }
                className="w-full mt-0.5 px-2 py-1.5 rounded-lg bg-[#0B0F1A] border border-white/10 text-sm"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-500">รายปี (บาท)</label>
              <input
                type="number"
                value={p.price_yearly}
                onChange={(e) =>
                  updatePlan(i, { price_yearly: Number(e.target.value) })
                }
                className="w-full mt-0.5 px-2 py-1.5 rounded-lg bg-[#0B0F1A] border border-white/10 text-sm"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-500">ที่นั่งเพิ่ม / เดือน</label>
              <input
                type="number"
                value={p.extra_seat_monthly}
                onChange={(e) =>
                  updatePlan(i, { extra_seat_monthly: Number(e.target.value) })
                }
                className="w-full mt-0.5 px-2 py-1.5 rounded-lg bg-[#0B0F1A] border border-white/10 text-sm"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-500">ที่นั่งเพิ่ม / ปี</label>
              <input
                type="number"
                value={p.extra_seat_yearly}
                onChange={(e) =>
                  updatePlan(i, { extra_seat_yearly: Number(e.target.value) })
                }
                className="w-full mt-0.5 px-2 py-1.5 rounded-lg bg-[#0B0F1A] border border-white/10 text-sm"
              />
            </div>
          </div>
          <input
            value={p.desc || ""}
            onChange={(e) => updatePlan(i, { desc: e.target.value })}
            placeholder="คำอธิบายสั้น"
            className="w-full px-2 py-1.5 rounded-lg bg-[#0B0F1A] border border-white/10 text-sm"
          />
        </div>
      ))}

      <div className="border border-white/10 rounded-xl p-3 space-y-2">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={!!data.promo?.enabled}
            onChange={(e) =>
              setData((d) => ({
                ...d,
                promo: {
                  enabled: e.target.checked,
                  label: d.promo?.label || "",
                  discount_percent: d.promo?.discount_percent || 0,
                },
              }))
            }
          />
          เปิดโปรโมชัน
        </label>
        <div className="grid grid-cols-2 gap-2">
          <input
            placeholder="ข้อความโปร"
            value={data.promo?.label || ""}
            onChange={(e) =>
              setData((d) => ({
                ...d,
                promo: {
                  enabled: !!d.promo?.enabled,
                  label: e.target.value,
                  discount_percent: d.promo?.discount_percent || 0,
                },
              }))
            }
            className="px-2 py-1.5 rounded-lg bg-[#0B0F1A] border border-white/10 text-sm"
          />
          <input
            type="number"
            placeholder="% ส่วนลด"
            value={data.promo?.discount_percent || 0}
            onChange={(e) =>
              setData((d) => ({
                ...d,
                promo: {
                  enabled: !!d.promo?.enabled,
                  label: d.promo?.label || "",
                  discount_percent: Number(e.target.value),
                },
              }))
            }
            className="px-2 py-1.5 rounded-lg bg-[#0B0F1A] border border-white/10 text-sm"
          />
        </div>
      </div>

      <button
        type="button"
        onClick={save}
        disabled={loading}
        className="px-4 py-2 rounded-lg bg-blue-600 text-sm disabled:opacity-50"
      >
        {loading ? "..." : "บันทึกราคา"}
      </button>
      {msg && <p className="text-xs text-emerald-400">{msg}</p>}
    </div>
  );
}
