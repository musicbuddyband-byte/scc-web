"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type CatalogItem = { key: string; label: string };

const STARTER: CatalogItem[] = [
  // ── โปรเจกต์ / ประมาณราคา ──
  { key: "project_create", label: "สร้างโปรเจกต์" },
  { key: "calc_structure", label: "งานโครงสร้าง" },
  { key: "calc_roof", label: "หลังคา" },
  { key: "calc_architecture", label: "งานสถาปัตยกรรม" },
  { key: "calc_sanitary", label: "งานสุขาภิบาล" },
  { key: "calc_electrical", label: "งานไฟฟ้า" },
  { key: "boq_view", label: "ดู BOQ รวม" },
  { key: "boq_export_excel", label: "Export Excel (BOQ รวม)" },
  { key: "boq_export_pdf", label: "ปริ้น PDF (BOQ รวม)" },
  { key: "boq_price_lock", label: "ล็อค / อัปเดตราคา BOQ" },

  // ── คุมไซต์ · การเงิน · เอกสาร (โปรเจกต์) ──
  { key: "site_ops", label: "ควบคุมหน้างาน (Site Ops)" },
  { key: "site_progress", label: "ความคืบหน้า / งานหน้างาน" },
  { key: "site_finance", label: "งานการเงินโครงการ" },
  { key: "project_docs", label: "เอกสารโครงการ (ตรวจรับ · สเปค · เซอร์วิส · แบบ)" },

  // ── องค์กร ──
  { key: "org_master", label: "คลังวัสดุบริษัท" },
  { key: "org_master_std", label: "ออกแบบต้นทุนบริษัท (มาตรฐาน)" },
  { key: "org_overview", label: "ภาพรวมบริษัท" },
  { key: "org_payroll", label: "การเงิน · ค่าแรง (นักบัญชี)" },
  { key: "org_people", label: "จัดการสมาชิกบริษัท" },

  // ── ทีม / เข้างาน ──
  { key: "attendance", label: "เข้างานวันนี้" },
  { key: "my_tasks", label: "งานของฉัน" },
  { key: "labor_worklog", label: "แรงงาน & Work log" },

  // ── คลังวัสดุ (รายละเอียด) ──
  { key: "material_csv_import", label: "นำเข้า CSV คลังวัสดุ" },
  { key: "material_excel_template", label: "ดาวน์โหลดแม่แบบ Excel" },
  { key: "material_csv_template", label: "แม่แบบ CSV" },
  { key: "material_from_central", label: "นำเข้าจากคลังกลาง" },
  { key: "material_add_item", label: "เพิ่มรายการวัสดุใหม่" },
  { key: "material_costing", label: "คำนวณต้นทุนวัสดุ" },
  { key: "material_issue", label: "ควบคุมเบิกจ่ายวัสดุ" },
  { key: "tool_stock", label: "สต็อกเครื่องมือ · ไซต์" },
];

type Profile = { id: string; email: string | null; full_name: string | null };
type Feat = { feature_key: string; enabled: boolean };

type MemberAddon = {
  id: string;
  addon_id: string;
  name: string;
  expires_at: string | null;
  status: string;
};

type PricingAddon = {
  id: string;
  name: string;
  feature_keys: string[];
  enabled?: boolean;
};

function daysLeft(expiresAt: string | null): number | null {
  if (!expiresAt) return null;
  const t = new Date(expiresAt).getTime();
  if (Number.isNaN(t)) return null;
  return Math.ceil((t - Date.now()) / (1000 * 60 * 60 * 24));
}

function isExpired(expiresAt: string | null): boolean {
  const d = daysLeft(expiresAt);
  return d !== null && d < 0;
}

export default function AdminFeatures() {
  const [catalog, setCatalog] = useState<CatalogItem[]>(STARTER);
  const [newKey, setNewKey] = useState("");
  const [newLabel, setNewLabel] = useState("");
  const [catalogMsg, setCatalogMsg] = useState("");

  const [members, setMembers] = useState<Profile[]>([]);
  const [userId, setUserId] = useState("");
  const [feats, setFeats] = useState<Record<string, boolean>>({});
  const [addons, setAddons] = useState<MemberAddon[]>([]);
  const [pricingAddons, setPricingAddons] = useState<PricingAddon[]>([]);
  const [msg, setMsg] = useState("");
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);

  // ฟอร์มเพิ่มแพ็กเสริม
  const [pickAddonId, setPickAddonId] = useState("");
  const [grantDays, setGrantDays] = useState(30);
  const [grantExpiry, setGrantExpiry] = useState("");

  useEffect(() => {
    const supabase = createClient();
    supabase
      .from("site_settings")
      .select("value")
      .eq("key", "feature_catalog")
      .maybeSingle()
      .then(({ data }) => {
        if (Array.isArray(data?.value) && data.value.length) {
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

    supabase
      .from("site_settings")
      .select("value")
      .eq("key", "pricing")
      .maybeSingle()
      .then(({ data }) => {
        const list = data?.value?.addons;
        if (Array.isArray(list)) {
          setPricingAddons(
            list.map((a: any) => ({
              id: a.id,
              name: a.name,
              feature_keys: Array.isArray(a.feature_keys)
                ? a.feature_keys
                : [],
              enabled: a.enabled !== false,
            }))
          );
        }
      });
  }, []);

  /** ปิดฟีเจอร์ที่ผูกกับแพ็กเสริมที่หมดอายุ */
  const syncExpiredAddons = async (uid: string, rows: MemberAddon[]) => {
    const supabase = createClient();
    const expired = rows.filter(
      (a) => a.status === "active" && isExpired(a.expires_at)
    );
    if (!expired.length) return rows;

    for (const a of expired) {
      const keys =
        pricingAddons.find((p) => p.id === a.addon_id)?.feature_keys || [];
      // อัปเดตสถานะแพ็กเสริม
      await supabase
        .from("member_addons")
        .update({ status: "expired", updated_at: new Date().toISOString() })
        .eq("id", a.id);

      // ปิดฟีเจอร์ที่ผูก
      for (const key of keys) {
        await supabase.from("member_features").upsert(
          { user_id: uid, feature_key: key, enabled: false },
          { onConflict: "user_id,feature_key" }
        );
      }
    }

    const { data } = await supabase
      .from("member_addons")
      .select("id, addon_id, name, expires_at, status")
      .eq("user_id", uid)
      .order("created_at", { ascending: false });
    return (data as MemberAddon[]) || [];
  };

  const loadFeatures = async (id: string) => {
    if (!id) {
      setUserId("");
      setFeats({});
      setAddons([]);
      return;
    }
    setUserId(id);
    setMsg("");
    const supabase = createClient();

    let { data: addonRows } = await supabase
      .from("member_addons")
      .select("id, addon_id, name, expires_at, status")
      .eq("user_id", id)
      .order("created_at", { ascending: false });

    let list = (addonRows as MemberAddon[]) || [];
    list = await syncExpiredAddons(id, list);
    setAddons(list);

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

  const setFeatureKeys = async (uid: string, keys: string[], enabled: boolean) => {
    const supabase = createClient();
    for (const key of keys) {
      await supabase.from("member_features").upsert(
        { user_id: uid, feature_key: key, enabled },
        { onConflict: "user_id,feature_key" }
      );
    }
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
    setMsg(enabled ? `เปิด ${key}` : `ปิด ${key}`);
  };

  const grantAddon = async () => {
    if (!userId || !pickAddonId) {
      setMsg("เลือกสมาชิกและแพ็กเสริม");
      return;
    }
    const def = pricingAddons.find((a) => a.id === pickAddonId);
    if (!def) {
      setMsg("ไม่พบแพ็กเสริมในราคา — บันทึกราคา/Add-on ใน Admin ราคาก่อน");
      return;
    }
    setBusy(true);
    setMsg("");
    const supabase = createClient();

    let expires_at: string | null = null;
    if (grantExpiry) {
      expires_at = new Date(grantExpiry).toISOString();
    } else if (grantDays > 0) {
      const d = new Date();
      d.setDate(d.getDate() + grantDays);
      expires_at = d.toISOString();
    }

    const { error } = await supabase.from("member_addons").insert({
      user_id: userId,
      addon_id: def.id,
      name: def.name,
      expires_at,
      status: "active",
    });

    if (error) {
      setBusy(false);
      setMsg(error.message);
      return;
    }

    // เปิดฟีเจอร์ที่ผูกกับแพ็กเสริมทันที
    if (def.feature_keys?.length) {
      await setFeatureKeys(userId, def.feature_keys, true);
    }

    setBusy(false);
    setMsg(`เพิ่มแพ็กเสริม「${def.name}」และเปิดฟีเจอร์ที่เกี่ยวข้องแล้ว`);
    await loadFeatures(userId);
  };

  const extendAddon = async (row: MemberAddon, days: number) => {
    setBusy(true);
    const supabase = createClient();
    const base =
      row.expires_at && !isExpired(row.expires_at)
        ? new Date(row.expires_at)
        : new Date();
    base.setDate(base.getDate() + days);
    const expires_at = base.toISOString();

    const { error } = await supabase
      .from("member_addons")
      .update({
        expires_at,
        status: "active",
        updated_at: new Date().toISOString(),
      })
      .eq("id", row.id);

    if (error) {
      setBusy(false);
      setMsg(error.message);
      return;
    }

    const keys =
      pricingAddons.find((p) => p.id === row.addon_id)?.feature_keys || [];
    if (keys.length) await setFeatureKeys(userId, keys, true);

    setBusy(false);
    setMsg(`ต่ออายุ ${row.name} +${days} วัน และเปิดฟีเจอร์แล้ว`);
    await loadFeatures(userId);
  };

  const removeAddon = async (row: MemberAddon) => {
    if (!confirm(`ลบแพ็กเสริม「${row.name}」และปิดฟีเจอร์ที่ผูก?`)) return;
    setBusy(true);
    const supabase = createClient();

    const keys =
      pricingAddons.find((p) => p.id === row.addon_id)?.feature_keys || [];
    if (keys.length) await setFeatureKeys(userId, keys, false);

    const { error } = await supabase
      .from("member_addons")
      .delete()
      .eq("id", row.id);

    setBusy(false);
    if (error) setMsg(error.message);
    else {
      setMsg("ลบแพ็กเสริมและปิดฟีเจอร์แล้ว");
      await loadFeatures(userId);
    }
  };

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

  const filtered = members.filter((m) => {
    const s = q.trim().toLowerCase();
    if (!s) return true;
    return (
      (m.email || "").toLowerCase().includes(s) ||
      (m.full_name || "").toLowerCase().includes(s)
    );
  });

  const activeAddonKeys = new Set<string>();
  addons
    .filter((a) => a.status === "active" && !isExpired(a.expires_at))
    .forEach((a) => {
      const keys =
        pricingAddons.find((p) => p.id === a.addon_id)?.feature_keys || [];
      keys.forEach((k) => activeAddonKeys.add(k));
    });

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-6">
      <div>
        <h2 className="font-semibold">กำหนดรายการฟีเจอร์ทั้งระบบ</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          กำหนดรายการก่อน · เปิด/ปิดรายคน · แพ็กเสริมผูกวันหมดอายุอัตโนมัติ
        </p>
      </div>

      <ul className="space-y-2 max-h-48 overflow-y-auto">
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
          placeholder="key เช่น cashflow"
          className="px-2 py-1.5 rounded-lg bg-[#0B0F1A] border border-white/10 text-sm"
        />
        <input
          value={newLabel}
          onChange={(e) => setNewLabel(e.target.value)}
          placeholder="ชื่อที่แสดง"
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
        onClick={() => void saveCatalog()}
        className="px-4 py-2 rounded-lg bg-blue-600 text-sm"
      >
        บันทึกรายการฟีเจอร์
      </button>
      {catalogMsg && <p className="text-xs text-emerald-400">{catalogMsg}</p>}

      {/* ===== รายคน ===== */}
      <div className="border-t border-white/10 pt-5 space-y-4">
        <h3 className="font-medium text-sm">เปิด/ปิด + แพ็กเสริม รายสมาชิก</h3>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="ค้นหาอีเมล / ชื่อ"
          className="w-full px-3 py-2 rounded-lg bg-[#0B0F1A] border border-white/10 text-sm"
        />
        <select
          value={userId}
          onChange={(e) => void loadFeatures(e.target.value)}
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
          <>
            {/* แพ็กเสริมของสมาชิก */}
            <div className="rounded-xl border border-violet-500/25 bg-violet-500/5 p-4 space-y-3">
              <p className="text-sm font-medium text-violet-200">
                แพ็กเสริมของสมาชิกนี้
              </p>
              {addons.length === 0 ? (
                <p className="text-xs text-slate-500">ยังไม่มีแพ็กเสริม</p>
              ) : (
                <ul className="space-y-2">
                  {addons.map((a) => {
                    const d = daysLeft(a.expires_at);
                    const exp = isExpired(a.expires_at);
                    return (
                      <li
                        key={a.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#0B0F1A]/80 px-3 py-2 text-sm"
                      >
                        <div>
                          <div className="font-medium">{a.name}</div>
                          <div className="text-[11px] text-slate-500">
                            {a.addon_id} · {a.status}
                            {a.expires_at
                              ? ` · หมด ${new Date(a.expires_at).toLocaleDateString("th-TH")}`
                              : " · ไม่กำหนดวัน"}
                            {d !== null && !exp && (
                              <span className="text-emerald-400">
                                {" "}
                                · เหลือ {d} วัน
                              </span>
                            )}
                            {exp && (
                              <span className="text-red-400"> · หมดอายุ</span>
                            )}
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void extendAddon(a, 30)}
                            className="text-xs px-2 py-1 rounded border border-white/15 hover:bg-white/5"
                          >
                            +30 วัน
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void extendAddon(a, 90)}
                            className="text-xs px-2 py-1 rounded border border-white/15 hover:bg-white/5"
                          >
                            +90 วัน
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void removeAddon(a)}
                            className="text-xs px-2 py-1 rounded border border-red-500/40 text-red-300 hover:bg-red-500/10"
                          >
                            ลบ
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}

              <div className="grid sm:grid-cols-2 gap-2 pt-1">
                <select
                  value={pickAddonId}
                  onChange={(e) => setPickAddonId(e.target.value)}
                  className="px-2 py-2 rounded-lg bg-[#0B0F1A] border border-white/10 text-sm"
                >
                  <option value="">— เลือกแพ็กเสริมจากหน้าราคา —</option>
                  {pricingAddons
                    .filter((a) => a.enabled !== false)
                    .map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name} ({a.feature_keys.join(", ") || "ไม่มี key"})
                      </option>
                    ))}
                </select>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min={1}
                    value={grantDays}
                    onChange={(e) => setGrantDays(Number(e.target.value) || 30)}
                    className="w-20 px-2 py-2 rounded-lg bg-[#0B0F1A] border border-white/10 text-sm"
                    title="จำนวนวัน"
                  />
                  <span className="text-xs text-slate-500 self-center">วัน</span>
                  <input
                    type="date"
                    value={grantExpiry}
                    onChange={(e) => setGrantExpiry(e.target.value)}
                    className="flex-1 px-2 py-2 rounded-lg bg-[#0B0F1A] border border-white/10 text-sm"
                    title="หรือเลือกวันหมดอายุตรง ๆ"
                  />
                </div>
              </div>
              <p className="text-[11px] text-slate-500">
                ถ้าใส่วันที่หมดอายุ จะใช้วันที่นั้น แทนจำนวนวัน · เพิ่มแล้วระบบเปิด
                feature keys ของแพ็กนั้นให้อัตโนมัติ
              </p>
              <button
                type="button"
                disabled={busy}
                onClick={() => void grantAddon()}
                className="px-4 py-2 rounded-lg bg-violet-600 text-sm disabled:opacity-50"
              >
                เพิ่มแพ็กเสริม + เปิดฟีเจอร์
              </button>
            </div>

            {/* ติ๊กฟีเจอร์ */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {catalog.map((c) => {
                const fromAddon = activeAddonKeys.has(c.key);
                return (
                  <label
                    key={c.key}
                    className={`flex items-center gap-2 text-sm border rounded-lg px-3 py-2 cursor-pointer ${
                      fromAddon
                        ? "border-violet-500/40 bg-violet-500/10"
                        : "border-white/10"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={!!feats[c.key]}
                      onChange={(e) => void toggle(c.key, e.target.checked)}
                    />
                    <span className="flex-1">{c.label}</span>
                    {fromAddon && (
                      <span className="text-[10px] text-violet-300">แพ็กเสริม</span>
                    )}
                  </label>
                );
              })}
            </div>
          </>
        )}

        {msg && <p className="text-xs text-slate-400">{msg}</p>}
      </div>
    </div>
  );
}
