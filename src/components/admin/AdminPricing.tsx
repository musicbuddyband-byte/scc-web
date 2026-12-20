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
  desc?: string;
  highlights?: string[];
  cta_label?: string;
};

/** ฟีเจอร์เสริม ซื้อแยกจากแพ็กหลัก */
type Addon = {
  id: string;
  name: string;
  desc?: string;
  price_monthly: number;
  price_yearly: number;
  /** key ใน member_features ที่จะเปิดเมื่อซื้อ */
  feature_keys: string[];
  enabled: boolean;
  sort_order?: number;
};

type Pricing = {
  plans: Plan[];
  addons?: Addon[];
  promo?: {
    enabled: boolean;
    label: string;
    discount_percent: number;
  };
  trial_note?: string;
};

const DEFAULT_ADDONS: Addon[] = [
  {
    id: "cashflow",
    name: "Cash Flow & งวดงาน",
    desc: "วางแผนกระแสเงินสดและงวดงานก่อสร้าง",
    price_monthly: 490,
    price_yearly: 4900,
    feature_keys: ["cashflow"],
    enabled: true,
    sort_order: 1,
  },
  {
    id: "progress",
    name: "ความคืบหน้าโปรเจกต์",
    desc: "ติดตาม % งานและความคืบหน้ารายกิจกรรม",
    price_monthly: 390,
    price_yearly: 3900,
    feature_keys: ["project_progress"],
    enabled: true,
    sort_order: 2,
  },
  {
    id: "material_issue",
    name: "ควบคุมเบิกจ่ายวัสดุ",
    desc: "บันทึกเบิก-จ่ายวัสดุในไซต์งาน",
    price_monthly: 390,
    price_yearly: 3900,
    feature_keys: ["material_issue"],
    enabled: true,
    sort_order: 3,
  },
  {
    id: "tool_stock",
    name: "สต็อกเครื่องมือ · ไซต์",
    desc: "ติดตามเครื่องมือและอุปกรณ์ในไซต์",
    price_monthly: 290,
    price_yearly: 2900,
    feature_keys: ["tool_stock"],
    enabled: true,
    sort_order: 4,
  },
  {
    id: "labor",
    name: "แรงงาน & Work log",
    desc: "บันทึกแรงงานและชั่วโมงทำงาน",
    price_monthly: 390,
    price_yearly: 3900,
    feature_keys: ["labor_worklog"],
    enabled: true,
    sort_order: 5,
  },
  {
    id: "docs",
    name: "เอกสาร · สัญญา · รูป",
    desc: "เก็บเอกสารสัญญาและรูปหน้างาน",
    price_monthly: 290,
    price_yearly: 2900,
    feature_keys: ["documents"],
    enabled: true,
    sort_order: 6,
  },
];

const DEFAULT: Pricing = {
  plans: [
    {
      id: "basic",
      name: "พื้นฐาน",
      price_monthly: 1490,
      price_yearly: 14900,
      extra_seat_monthly: 290,
      extra_seat_yearly: 2900,
      included_seats: 1,
      desc: "BOQ ครบ + คลังวัสดุ + Export",
      highlights: [
        "โปรเจกต์ไม่จำกัด",
        "คลังวัสดุ + CSV",
        "Export Excel / PDF",
        "ทุกหมวดงานคำนวณ",
        "ที่นั่งในแพ็ก 1 คน",
      ],
      cta_label: "เริ่มใช้งาน",
    },
    {
      id: "pro",
      name: "มืออาชีพ",
      price_monthly: 3490,
      price_yearly: 34900,
      extra_seat_monthly: 490,
      extra_seat_yearly: 4900,
      included_seats: 3,
      desc: "Cash Flow · ความคืบหน้า · ต้นทุนวัสดุ",
      highlights: [
        "ทุกอย่างในพื้นฐาน",
        "Cash Flow & งวดงาน",
        "ความคืบหน้าโปรเจกต์",
        "คำนวณต้นทุนวัสดุ",
        "3 ที่นั่งในแพ็ก",
      ],
      cta_label: "เริ่มใช้งาน",
    },
    {
      id: "enterprise",
      name: "องค์กร",
      price_monthly: 0,
      price_yearly: 0,
      extra_seat_monthly: 0,
      extra_seat_yearly: 0,
      included_seats: 10,
      desc: "ครบทุกโมดูลไซต์งาน + กำหนดเอง",
      highlights: [
        "ทุกอย่างในมืออาชีพ",
        "เบิกจ่ายวัสดุ",
        "สต็อกเครื่องมือ",
        "แรงงาน & Work log",
        "เอกสาร · สัญญา",
        "ที่นั่งในแพ็ก 10 คน",
      ],
      cta_label: "ติดต่อฝ่ายขาย",
    },
  ],
  addons: DEFAULT_ADDONS,
  promo: { enabled: false, label: "", discount_percent: 0 },
  trial_note:
    "ทดลองใช้: สร้างโปรเจกต์ได้ 2 · คำนวณครบหมวด · PDF ได้ · ยังไม่รวม Export Excel และคลังนำเข้า",
};

function normalize(raw: any): Pricing {
  if (!raw?.plans?.length) return DEFAULT;
  return {
    plans: raw.plans.map((p: any, idx: number) => {
      const fallback = DEFAULT.plans[idx] || DEFAULT.plans[0];
      let highlights: string[] = fallback.highlights || [];
      if (Array.isArray(p.highlights)) {
        highlights = p.highlights.map(String).filter(Boolean);
      } else if (typeof p.highlights === "string") {
        highlights = p.highlights
          .split("\n")
          .map((s: string) => s.trim())
          .filter(Boolean);
      }
      return {
        id: p.id || fallback.id,
        name: p.name || fallback.name,
        price_monthly: Number(p.price_monthly ?? p.price ?? 0),
        price_yearly: Number(p.price_yearly ?? 0),
        extra_seat_monthly: Number(p.extra_seat_monthly ?? 0),
        extra_seat_yearly: Number(p.extra_seat_yearly ?? 0),
        included_seats: Number(p.included_seats ?? 1),
        desc: p.desc ?? fallback.desc ?? "",
        highlights,
        cta_label: p.cta_label || fallback.cta_label || "เริ่มใช้งาน",
      };
    }),
    addons: Array.isArray(raw.addons)
      ? raw.addons.map((a: any, i: number) => ({
          id: a.id || `addon_${i}`,
          name: a.name || "Add-on",
          desc: a.desc || "",
          price_monthly: Number(a.price_monthly ?? 0),
          price_yearly: Number(a.price_yearly ?? 0),
          feature_keys: Array.isArray(a.feature_keys)
            ? a.feature_keys.map(String)
            : typeof a.feature_keys === "string"
              ? a.feature_keys
                  .split(",")
                  .map((s: string) => s.trim())
                  .filter(Boolean)
              : [],
          enabled: a.enabled !== false,
          sort_order: Number(a.sort_order ?? i),
        }))
      : DEFAULT_ADDONS,
    promo: raw.promo || DEFAULT.promo,
    trial_note: raw.trial_note || DEFAULT.trial_note,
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
    const payload: Pricing = {
      ...data,
      plans: data.plans.map((p) => ({
        ...p,
        highlights: (p.highlights || [])
          .map((h) => String(h).trim())
          .filter(Boolean),
      })),
      addons: (data.addons || []).map((a) => ({
        ...a,
        feature_keys: (a.feature_keys || []).map(String).filter(Boolean),
      })),
    };
    const { error } = await supabase.from("site_settings").upsert({
      key: "pricing",
      value: payload,
      updated_at: new Date().toISOString(),
    });
    setLoading(false);
    setMsg(
      error
        ? error.message
        : "บันทึกแล้ว — หน้า /pricing อัปเดตทันที ไม่ต้อง deploy"
    );
  };

  const updatePlan = (index: number, patch: Partial<Plan>) => {
    setData((d) => ({
      ...d,
      plans: d.plans.map((p, i) => (i === index ? { ...p, ...patch } : p)),
    }));
  };

  const updateAddon = (index: number, patch: Partial<Addon>) => {
    setData((d) => ({
      ...d,
      addons: (d.addons || []).map((a, i) =>
        i === index ? { ...a, ...patch } : a
      ),
    }));
  };

  const addAddon = () => {
    setData((d) => ({
      ...d,
      addons: [
        ...(d.addons || []),
        {
          id: `addon_${Date.now()}`,
          name: "ฟีเจอร์เสริมใหม่",
          desc: "",
          price_monthly: 0,
          price_yearly: 0,
          feature_keys: [],
          enabled: true,
          sort_order: (d.addons || []).length + 1,
        },
      ],
    }));
  };

  const removeAddon = (index: number) => {
    setData((d) => ({
      ...d,
      addons: (d.addons || []).filter((_, i) => i !== index),
    }));
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-6">
      <div>
        <h2 className="font-semibold">ราคาแพ็กเกจ / โปรโมชัน</h2>
        <p className="text-xs text-slate-500 mt-1">
          แพ็กหลัก +{" "}
          <span className="text-sky-400">ฟีเจอร์เสริม (Add-on)</span> —
          บันทึกแล้วใช้ได้ทันที
        </p>
      </div>

      {/* ===== แพ็กหลัก ===== */}
      <p className="text-sm font-medium text-slate-300">แพ็กหลัก</p>
      {data.plans.map((p, i) => (
        <div
          key={p.id || i}
          className="border border-white/10 rounded-xl p-3 space-y-2"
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

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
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

          <div>
            <label className="text-[11px] text-slate-500">คำอธิบายสั้น</label>
            <input
              value={p.desc || ""}
              onChange={(e) => updatePlan(i, { desc: e.target.value })}
              className="w-full mt-0.5 px-2 py-1.5 rounded-lg bg-[#0B0F1A] border border-white/10 text-sm"
            />
          </div>

          <div>
            <label className="text-[11px] text-slate-500">
              รายการติ๊ก (หนึ่งบรรทัด = หนึ่งข้อ)
            </label>
            <textarea
              value={(p.highlights || []).join("\n")}
              onChange={(e) =>
                updatePlan(i, { highlights: e.target.value.split("\n") })
              }
              rows={4}
              className="w-full mt-0.5 px-2 py-1.5 rounded-lg bg-[#0B0F1A] border border-white/10 text-sm font-mono"
            />
          </div>

          <div>
            <label className="text-[11px] text-slate-500">ข้อความปุ่ม</label>
            <input
              value={p.cta_label || ""}
              onChange={(e) => updatePlan(i, { cta_label: e.target.value })}
              className="w-full mt-0.5 px-2 py-1.5 rounded-lg bg-[#0B0F1A] border border-white/10 text-sm"
            />
          </div>
        </div>
      ))}

      {/* ===== Add-ons ===== */}
      <div className="flex items-center justify-between pt-2">
        <div>
          <p className="text-sm font-medium text-slate-300">
            ฟีเจอร์เสริม (Add-on)
          </p>
          <p className="text-[11px] text-slate-500">
            ขายแยกจากแพ็กหลัก — สมาชิกซื้อเพิ่มได้ทีละชิ้น
          </p>
        </div>
        <button
          type="button"
          onClick={addAddon}
          className="text-xs px-3 py-1.5 rounded-lg border border-white/15 hover:bg-white/5"
        >
          + เพิ่ม Add-on
        </button>
      </div>

      {(data.addons || []).map((a, i) => (
        <div
          key={a.id || i}
          className="border border-violet-500/20 rounded-xl p-3 space-y-2 bg-violet-500/5"
        >
          <div className="flex items-center justify-between gap-2">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={a.enabled}
                onChange={(e) => updateAddon(i, { enabled: e.target.checked })}
              />
              แสดงบนหน้าเว็บ
            </label>
            <button
              type="button"
              onClick={() => removeAddon(i)}
              className="text-xs text-red-400 hover:underline"
            >
              ลบ
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] text-slate-500">ชื่อ</label>
              <input
                value={a.name}
                onChange={(e) => updateAddon(i, { name: e.target.value })}
                className="w-full mt-0.5 px-2 py-1.5 rounded-lg bg-[#0B0F1A] border border-white/10 text-sm"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-500">
                ID (ภาษาอังกฤษ)
              </label>
              <input
                value={a.id}
                onChange={(e) => updateAddon(i, { id: e.target.value })}
                className="w-full mt-0.5 px-2 py-1.5 rounded-lg bg-[#0B0F1A] border border-white/10 text-sm font-mono"
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] text-slate-500">คำอธิบาย</label>
            <input
              value={a.desc || ""}
              onChange={(e) => updateAddon(i, { desc: e.target.value })}
              className="w-full mt-0.5 px-2 py-1.5 rounded-lg bg-[#0B0F1A] border border-white/10 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] text-slate-500">รายเดือน (บาท)</label>
              <input
                type="number"
                value={a.price_monthly}
                onChange={(e) =>
                  updateAddon(i, { price_monthly: Number(e.target.value) })
                }
                className="w-full mt-0.5 px-2 py-1.5 rounded-lg bg-[#0B0F1A] border border-white/10 text-sm"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-500">รายปี (บาท)</label>
              <input
                type="number"
                value={a.price_yearly}
                onChange={(e) =>
                  updateAddon(i, { price_yearly: Number(e.target.value) })
                }
                className="w-full mt-0.5 px-2 py-1.5 rounded-lg bg-[#0B0F1A] border border-white/10 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] text-slate-500">
              Feature keys (คั่นด้วยจุลภาค) — ตรงกับ member_features
            </label>
            <input
              value={(a.feature_keys || []).join(", ")}
              onChange={(e) =>
                updateAddon(i, {
                  feature_keys: e.target.value
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
              placeholder="cashflow, project_progress"
              className="w-full mt-0.5 px-2 py-1.5 rounded-lg bg-[#0B0F1A] border border-white/10 text-sm font-mono"
            />
          </div>
        </div>
      ))}

      {/* trial + promo */}
      <div className="border border-white/10 rounded-xl p-3 space-y-2">
        <label className="text-[11px] text-slate-500">ข้อความแถบทดลองใช้</label>
        <textarea
          value={data.trial_note || ""}
          onChange={(e) =>
            setData((d) => ({ ...d, trial_note: e.target.value }))
          }
          rows={2}
          className="w-full px-2 py-1.5 rounded-lg bg-[#0B0F1A] border border-white/10 text-sm"
        />
      </div>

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
        <input
          value={data.promo?.label || ""}
          onChange={(e) =>
            setData((d) => ({
              ...d,
              promo: {
                enabled: d.promo?.enabled || false,
                label: e.target.value,
                discount_percent: d.promo?.discount_percent || 0,
              },
            }))
          }
          placeholder="ข้อความโปร"
          className="w-full px-2 py-1.5 rounded-lg bg-[#0B0F1A] border border-white/10 text-sm"
        />
        <div>
          <label className="text-[11px] text-slate-500">ส่วนลด %</label>
          <input
            type="number"
            value={data.promo?.discount_percent || 0}
            onChange={(e) =>
              setData((d) => ({
                ...d,
                promo: {
                  enabled: d.promo?.enabled || false,
                  label: d.promo?.label || "",
                  discount_percent: Number(e.target.value),
                },
              }))
            }
            className="w-full mt-0.5 px-2 py-1.5 rounded-lg bg-[#0B0F1A] border border-white/10 text-sm"
          />
        </div>
      </div>

      <button
        type="button"
        disabled={loading}
        onClick={() => void save()}
        className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-500 disabled:opacity-50"
      >
        {loading ? "กำลังบันทึก..." : "บันทึกราคาและรายละเอียด"}
      </button>
      {msg && <p className="text-xs text-slate-400">{msg}</p>}
    </div>
  );
}
