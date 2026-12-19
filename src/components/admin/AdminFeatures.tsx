"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type CatalogItem = { key: string; label: string };

const STARTER: CatalogItem[] = [
  { key: "project_create", label: "สร้างโปรเจกต์" },
  { key: "material_csv_import", label: "นำเข้า CSV คลังวัสดุ" },
  { key: "material_excel_template", label: "ดาวน์โหลดแม่แบบ Excel" },
  { key: "material_csv_template", label: "แม่แบบ CSV" },
  { key: "material_from_central", label: "นำเข้าจากคลังกลาง" },
  { key: "material_add_item", label: "เพิ่มรายการวัสดุใหม่" },
  { key: "boq_export_excel", label: "Export Excel (BOQ รวม)" },
  { key: "boq_export_pdf", label: "ปริ้น PDF (BOQ รวม)" },
  { key: "calc_structure", label: "งานโครงสร้าง" },
  { key: "calc_roof", label: "หลังคา" },
  { key: "calc_architecture", label: "งานสถาปัตยกรรม" },
  { key: "calc_sanitary", label: "งานสุขาภิบาล" },
  { key: "calc_electrical", label: "งานไฟฟ้า" },
  { key: "cashflow", label: "Cash Flow & งวดงาน" },
  { key: "project_progress", label: "ความคืบหน้าโปรเจกต์" },
  { key: "material_issue", label: "ควบคุมเบิกจ่ายวัสดุ" },
  { key: "tool_stock", label: "สต็อกเครื่องมือ · ไซต์" },
  { key: "labor_worklog", label: "แรงงาน & Work log" },
  { key: "docs_contract", label: "เอกสาร · สัญญา · รูป" },
  { key: "material_costing", label: "คำนวณต้นทุนวัสดุ" },
];

type Profile = { id: string; email: string | null; full_name: string | null };
type Feat = { feature_key: string; enabled: boolean };

export default function AdminFeatures() {
  const [catalog, setCatalog] = useState<CatalogItem[]>(STARTER);
  const [newKey, setNewKey] = useState("");
  const [newLabel, setNewLabel] = useState("");
  const [catalogMsg, setCatalogMsg] = useState("");

  const [members, setMembers] = useState<Profile[]>([]);
  const [userId, setUserId] = useState("");
  const [feats, setFeats] = useState<Record<string, boolean>>({});
  const [msg, setMsg] = useState("");
  const [q, setQ] = useState("");

  useEffect(() => {
    const supabase = createClient();
    supabase
      .from("site_settings")
      .select("value")
      .eq("key", "feature_catalog")
      .maybeSingle()
      .then(({ data }) => {
        if (Array.isArray(data?.value) && data.value.length) {
          // support both string[] and {key,label}[]
          const items = data.value.map((x: any) =>
            typeof x === "string"
              ? { key: x, label: x }
              : { key: x.key, label: x.label || x.key }
          );
          setCatalog(items);
        }
      });

    supabase
      .from("profiles")
      .select("id, email, full_name")
      .order("email")
      .then(({ data }) => setMembers((data as Profile[]) || []));
  }, []);

  const saveCatalog = async () => {
    setCatalogMsg("");
    const supabase = createClient();
    const { error } = await supabase.from("site_settings").upsert({
      key: "feature_catalog",
      value: catalog,
      updated_at: new Date().toISOString(),
    });
    setCatalogMsg(error ? error.message : "บันทึกรายการฟีเจอร์แล้ว");
  };

  const addCatalogItem = () => {
    const key = newKey.trim().toLowerCase().replace(/\s+/g, "_");
    const label = newLabel.trim();
    if (!key || !label) return;
    if (catalog.some((c) => c.key === key)) {
      setCatalogMsg("key ซ้ำ");
      return;
    }
    setCatalog((c) => [...c, { key, label }]);
    setNewKey("");
    setNewLabel("");
  };

  const removeCatalogItem = (key: string) => {
    setCatalog((c) => c.filter((x) => x.key !== key));
  };

  const loadFeatures = async (id: string) => {
    setUserId(id);
    setMsg("");
    const supabase = createClient();
    const { data } = await supabase
      .from("member_features")
      .select("feature_key, enabled")
      .eq("user_id", id);

    const map: Record<string, boolean> = {};
    catalog.forEach((f) => {
      map[f.key] = false;
    });
    (data || []).forEach((row: Feat) => {
      map[row.feature_key] = !!row.enabled;
    });
    setFeats(map);
  };

  const toggle = async (key: string, enabled: boolean) => {
    if (!userId) return;
    const supabase = createClient();
    const { error } = await supabase.from("member_features").upsert(
      { user_id: userId, feature_key: key, enabled },
      { onConflict: "user_id,feature_key" }
    );
    if (error) {
      setMsg(error.message);
      return;
    }
    setFeats((prev) => ({ ...prev, [key]: enabled }));
    setMsg("บันทึกสิทธิ์สมาชิกแล้ว");
  };

  const filtered = members.filter((m) => {
    const s = q.trim().toLowerCase();
    if (!s) return true;
    return (
      (m.email || "").toLowerCase().includes(s) ||
      (m.full_name || "").toLowerCase().includes(s)
    );
  });

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-6">
      <div>
        <h2 className="font-semibold">กำหนดรายการฟีเจอร์ทั้งระบบ</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          กำหนดก่อนว่ามีฟีเจอร์อะไรบ้าง แล้วค่อยเปิด/ปิดทีละสมาชิกด้านล่าง
        </p>
      </div>

      <ul className="space-y-2">
        {catalog.map((c) => (
          <li
            key={c.key}
            className="flex items-center gap-2 text-sm border border-white/10 rounded-lg px-3 py-2"
          >
            <span className="font-mono text-xs text-slate-500 w-36 shrink-0">
              {c.key}
            </span>
            <span className="flex-1 text-slate-200">{c.label}</span>
            <button
              type="button"
              onClick={() => removeCatalogItem(c.key)}
              className="text-xs text-rose-400"
            >
              ลบ
            </button>
          </li>
        ))}
      </ul>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <input
          value={newKey}
          onChange={(e) => setNewKey(e.target.value)}
          placeholder="key เช่น boq_export_pdf"
          className="px-2 py-1.5 rounded-lg bg-[#0B0F1A] border border-white/10 text-sm"
        />
        <input
          value={newLabel}
          onChange={(e) => setNewLabel(e.target.value)}
          placeholder="ชื่อที่แสดง เช่น PDF / พิมพ์"
          className="px-2 py-1.5 rounded-lg bg-[#0B0F1A] border border-white/10 text-sm"
        />
        <button
          type="button"
          onClick={addCatalogItem}
          className="px-3 py-1.5 rounded-lg bg-white/10 text-sm"
        >
          เพิ่มฟีเจอร์
        </button>
      </div>
      <button
        type="button"
        onClick={saveCatalog}
        className="px-4 py-2 rounded-lg bg-blue-600 text-sm"
      >
        บันทึกรายการฟีเจอร์
      </button>
      {catalogMsg && <p className="text-xs text-emerald-400">{catalogMsg}</p>}

      <div className="border-t border-white/10 pt-5 space-y-3">
        <h3 className="font-medium text-sm">เปิด/ปิดให้สมาชิกรายคน</h3>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="ค้นหาอีเมล / ชื่อ"
          className="w-full px-3 py-2 rounded-lg bg-[#0B0F1A] border border-white/10 text-sm"
        />
        <select
          value={userId}
          onChange={(e) => loadFeatures(e.target.value)}
          className="w-full px-3 py-2 rounded-lg bg-[#0B0F1A] border border-white/10 text-sm"
        >
          <option value="">-- เลือกสมาชิก --</option>
          {filtered.map((m) => (
            <option key={m.id} value={m.id}>
              {(m.full_name || "—") + " · " + (m.email || "")}
            </option>
          ))}
        </select>

        {userId && (
          <div className="grid sm:grid-cols-2 gap-2">
            {catalog.map((f) => (
              <label
                key={f.key}
                className="flex items-center justify-between gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm"
              >
                <span>{f.label}</span>
                <input
                  type="checkbox"
                  checked={!!feats[f.key]}
                  onChange={(e) => toggle(f.key, e.target.checked)}
                />
              </label>
            ))}
          </div>
        )}
        {msg && <p className="text-xs text-emerald-400">{msg}</p>}
      </div>
    </div>
  );
}
