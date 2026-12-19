"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Plan = {
  id: string;
  name: string;
  price: number;
  period: string;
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
    { id: "basic", name: "Basic", price: 1500, period: "เดือน", desc: "" },
    { id: "pro", name: "Pro", price: 3500, period: "เดือน", desc: "" },
    { id: "enterprise", name: "Enterprise", price: 0, period: "ติดต่อ", desc: "" },
  ],
  promo: { enabled: false, label: "", discount_percent: 0 },
};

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
        if (row?.value?.plans) {
          setData({
            plans: row.value.plans,
            promo: row.value.promo || DEFAULT.promo,
          });
        }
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
    setMsg(error ? error.message : "บันทึกราคาแล้ว — หน้า /pricing และ /renew ใช้ค่าใหม่ทันที");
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
          แก้แล้วกดบันทึก ไม่ต้อง push หรือ deploy ใหม่
        </p>
      </div>

      {data.plans.map((p, i) => (
        <div
          key={p.id}
          className="grid grid-cols-2 md:grid-cols-4 gap-2 border border-white/10 rounded-xl p-3"
        >
          <div>
            <label className="text-[11px] text-slate-500">ชื่อ</label>
            <input
              value={p.name}
              onChange={(e) => updatePlan(i, { name: e.target.value })}
              className="w-full mt-0.5 px-2 py-1.5 rounded-lg bg-[#0B0F1A] border border-white/10 text-sm"
            />
          </div>
          <div>
            <label className="text-[11px] text-slate-500">ราคา (บาท) 0 = ติดต่อ</label>
            <input
              type="number"
              value={p.price}
              onChange={(e) => updatePlan(i, { price: Number(e.target.value) })}
              className="w-full mt-0.5 px-2 py-1.5 rounded-lg bg-[#0B0F1A] border border-white/10 text-sm"
            />
          </div>
          <div>
            <label className="text-[11px] text-slate-500">รอบบิล</label>
            <input
              value={p.period}
              onChange={(e) => updatePlan(i, { period: e.target.value })}
              className="w-full mt-0.5 px-2 py-1.5 rounded-lg bg-[#0B0F1A] border border-white/10 text-sm"
            />
          </div>
          <div>
            <label className="text-[11px] text-slate-500">คำอธิบายสั้น</label>
            <input
              value={p.desc || ""}
              onChange={(e) => updatePlan(i, { desc: e.target.value })}
              className="w-full mt-0.5 px-2 py-1.5 rounded-lg bg-[#0B0F1A] border border-white/10 text-sm"
            />
          </div>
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
            placeholder="ข้อความโปร เช่น ลด 20%"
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
