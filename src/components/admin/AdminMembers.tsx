"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { X, Save, Loader2 } from "lucide-react";

type Member = {
  id: string;
  email: string | null;
  full_name: string | null;
  role: string;
  plan: string;
  expiry_date: string | null;
  last_seen: string | null;
  created_at: string;
  phone?: string | null;
  profession?: string | null;
  company_name?: string | null;
  registration_type?: string | null;
  status?: string | null;
};

type ExtraInfo = {
  phone?: string | null;
  profession?: string | null;
  company_name?: string | null;
  registration_type?: string | null;
  product_interest?: string | null;
  contact_channel?: string | null;
  contact_value?: string | null;
  org_role?: string | null;
};

const planColors: Record<string, string> = {
  free: "text-slate-400 bg-slate-500/10",
  basic: "text-blue-400 bg-blue-500/10",
  pro: "text-violet-400 bg-violet-500/10",
  enterprise: "text-amber-400 bg-amber-500/10",
};

const PLAN_OPTIONS = ["free", "basic", "pro", "enterprise"] as const;
const ROLE_OPTIONS = ["user", "admin"] as const;

function getOnlineStatus(lastSeen: string | null | undefined) {
  if (!lastSeen) {
    return { label: "ไม่เคยเข้า", color: "text-slate-500", dot: "bg-slate-500", online: false };
  }
  const ts = new Date(lastSeen).getTime();
  if (Number.isNaN(ts)) {
    return { label: "ไม่เคยเข้า", color: "text-slate-500", dot: "bg-slate-500", online: false };
  }
  const minutes = (Date.now() - ts) / 60000;
  if (minutes < 0 || minutes <= 10) {
    return { label: "ออนไลน์", color: "text-emerald-400", dot: "bg-emerald-400", online: true };
  }
  if (minutes <= 60) {
    return {
      label: `${Math.floor(minutes)} นาทีที่แล้ว`,
      color: "text-amber-400",
      dot: "bg-amber-400",
      online: false,
    };
  }
  if (minutes <= 1440) {
    return {
      label: `${Math.floor(minutes / 60)} ชม.ที่แล้ว`,
      color: "text-slate-400",
      dot: "bg-slate-400",
      online: false,
    };
  }
  return {
    label: new Date(lastSeen).toLocaleDateString("th-TH"),
    color: "text-slate-500",
    dot: "bg-slate-600",
    online: false,
  };
}

export default function AdminMembers({
  initialMembers,
}: {
  initialMembers: Member[];
}) {
  const [members, setMembers] = useState(initialMembers);
  const [selected, setSelected] = useState<Member | null>(null);
  const [extra, setExtra] = useState<ExtraInfo | null>(null);
  const [plan, setPlan] = useState("free");
  const [role, setRole] = useState("user");
  const [expiresAt, setExpiresAt] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [forceBusy, setForceBusy] = useState(false);
  const [addonName, setAddonName] = useState("");
  const [addonId, setAddonId] = useState("");
  const [addonExpiry, setAddonExpiry] = useState("");

  const openEdit = async (m: Member) => {
    setSelected(m);
    setPlan(m.plan || "free");
    setRole(m.role || "user");
    setExpiresAt(
      m.expiry_date ? new Date(m.expiry_date).toISOString().slice(0, 10) : ""
    );
    setMessage(null);
    setExtra({
      phone: m.phone,
      profession: m.profession,
      company_name: m.company_name,
      registration_type: m.registration_type,
    });

    const supabase = createClient();
    const [{ data: profile }, { data: req }] = await Promise.all([
      supabase
        .from("profiles")
        .select("phone, profession, company_name, registration_type, status")
        .eq("id", m.id)
        .maybeSingle(),
      supabase
        .from("registration_requests")
        .select(
          "phone, profession, company_name, registration_type, product_interest, contact_channel, contact_value, org_role"
        )
        .eq("email", m.email || "")
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);

    setExtra({
      phone: profile?.phone || req?.phone || m.phone,
      profession: profile?.profession || req?.profession || m.profession,
      company_name:
        profile?.company_name || req?.company_name || m.company_name,
      registration_type:
        profile?.registration_type ||
        req?.registration_type ||
        m.registration_type,
      product_interest: req?.product_interest,
      contact_channel: req?.contact_channel,
      contact_value: req?.contact_value,
      org_role: req?.org_role,
    });
  };

  const handleSave = async () => {
    if (!selected) return;
    setSaving(true);
    setMessage(null);
    const supabase = createClient();
    const { error } = await supabase
      .from("profiles")
      .update({
        plan,
        role,
        expiry_date: expiresAt ? new Date(expiresAt).toISOString() : null,
      })
      .eq("id", selected.id);

    setSaving(false);
    if (error) {
      setMessage("บันทึกไม่สำเร็จ: " + error.message);
      return;
    }

    setMembers((prev) =>
      prev.map((x) =>
        x.id === selected.id
          ? {
              ...x,
              plan,
              role,
              expiry_date: expiresAt
                ? new Date(expiresAt).toISOString()
                : null,
            }
          : x
      )
    );
    setMessage("บันทึกสำเร็จ");
  };

  /** บังคับออกจากระบบ — เคลียร์ session ฝั่ง profiles */
  const forceLogout = async () => {
    if (!selected) return;
    if (!confirm(`บังคับออกจากระบบ: ${selected.email}?`)) return;
    setForceBusy(true);
    setMessage(null);
    const supabase = createClient();
    const { error } = await supabase
      .from("profiles")
      .update({
        active_session_id: `forced_${Date.now()}`,
        last_seen: null,
      })
      .eq("id", selected.id);
    setForceBusy(false);
    if (error) setMessage("บังคับออกไม่สำเร็จ: " + error.message);
    else setMessage("บังคับออกจากระบบแล้ว — เครื่องของสมาชิกจะถูกเตะเมื่อเช็ค session ครั้งถัดไป");
  };

  const grantAddon = async () => {
    if (!selected || !addonName.trim() || !addonId.trim()) {
      setMessage("กรอกชื่อและ ID แพ็กเสริม");
      return;
    }
    setForceBusy(true);
    const supabase = createClient();
    const { error } = await supabase.from("member_addons").insert({
      user_id: selected.id,
      addon_id: addonId.trim(),
      name: addonName.trim(),
      expires_at: addonExpiry
        ? new Date(addonExpiry).toISOString()
        : null,
      status: "active",
    });
    setForceBusy(false);
    if (error) setMessage("เพิ่มแพ็กเสริมไม่สำเร็จ: " + error.message);
    else {
      setMessage("เพิ่มแพ็กเสริมให้สมาชิกแล้ว");
      setAddonName("");
      setAddonId("");
      setAddonExpiry("");
    }
  };

  return (
    <>
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] overflow-hidden">
        <div className="px-5 py-4 border-b border-white/5 flex items-center justify-between">
          <h2 className="font-semibold">สมาชิกในระบบ</h2>
          <span className="text-sm text-slate-400">{members.length} คน</span>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm text-left">
            <thead className="text-xs uppercase tracking-wide text-slate-500 bg-white/[0.02]">
              <tr>
                <th className="px-4 py-3 font-medium">ชื่อ / อีเมล</th>
                <th className="px-4 py-3 font-medium">แพ็ก</th>
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium">หมดอายุ</th>
                <th className="px-4 py-3 font-medium">สถานะ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {members.map((m) => {
                const st = getOnlineStatus(m.last_seen);
                return (
                  <tr
                    key={m.id}
                    onClick={() => openEdit(m)}
                    className="hover:bg-white/[0.03] cursor-pointer"
                  >
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-100">
                        {m.full_name || "—"}
                      </div>
                      <div className="text-xs text-slate-500">{m.email}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full capitalize ${
                          planColors[m.plan] || planColors.free
                        }`}
                      >
                        {m.plan}
                      </span>
                    </td>
                    <td className="px-4 py-3 capitalize text-slate-300">
                      {m.role}
                    </td>
                    <td className="px-4 py-3 text-slate-400">
                      {m.expiry_date
                        ? new Date(m.expiry_date).toLocaleDateString("th-TH")
                        : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1.5 ${st.color}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                        {st.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="px-5 py-3 text-xs text-slate-500 border-t border-white/5">
          คลิกที่แถวเพื่อดูข้อมูลลงทะเบียน / แก้แพ็กเกจ / role / วันหมดอายุ
        </p>
      </div>

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-white/10 bg-[#111827] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold">
                  {selected.full_name || "แก้ไขสมาชิก"}
                </h3>
                <p className="text-sm text-slate-400">{selected.email}</p>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5"
              >
                <X size={18} />
              </button>
            </div>

            {/* ข้อมูลที่ลงทะเบียน */}
            <div className="mb-5 rounded-xl border border-white/10 bg-white/[0.03] p-4 space-y-1.5 text-sm">
              <p className="text-xs font-medium text-slate-400 mb-2">
                ข้อมูลจากใบสมัคร / โปรไฟล์
              </p>
              <Row label="เบอร์โทร" value={extra?.phone} />
              <Row label="อาชีพ" value={extra?.profession} />
              <Row label="บริษัท" value={extra?.company_name} />
              <Row
                label="ประเภทสมัคร"
                value={
                  extra?.registration_type === "trial"
                    ? "ทดลองใช้"
                    : extra?.registration_type === "interested"
                      ? "สนใจโปรแกรม / ขอใบเสนอราคา"
                      : extra?.registration_type
                }
              />
              <Row label="บทบาทในบริษัท (ตอนสมัคร)" value={extra?.org_role} />
              <Row label="ผลิตภัณฑ์ที่สนใจ" value={extra?.product_interest} />
              <Row
                label="ช่องทางติดต่อกลับ"
                value={
                  extra?.contact_channel || extra?.contact_value
                    ? `${(extra?.contact_channel || "").toUpperCase()} ${extra?.contact_value || ""}`.trim()
                    : null
                }
              />
              <Row
                label="สมัครเมื่อ"
                value={
                  selected.created_at
                    ? new Date(selected.created_at).toLocaleString("th-TH")
                    : null
                }
              />
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  แพ็กเกจ
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {PLAN_OPTIONS.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPlan(p)}
                      className={`px-3 py-2 rounded-xl text-sm capitalize border transition ${
                        plan === p
                          ? "border-blue-500 bg-blue-500/15 text-blue-300"
                          : "border-white/10 text-slate-400 hover:border-white/20"
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Role
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {ROLE_OPTIONS.map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRole(r)}
                      className={`px-3 py-2 rounded-xl text-sm capitalize border transition ${
                        role === r
                          ? "border-violet-500 bg-violet-500/15 text-violet-300"
                          : "border-white/10 text-slate-400 hover:border-white/20"
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  วันหมดอายุแพ็กเกจ
                </label>
                <input
                  type="date"
                  value={expiresAt}
                  onChange={(e) => setExpiresAt(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#0B0F1A] border border-white/10 text-white focus:border-blue-500 focus:outline-none text-sm"
                />
                <p className="text-[11px] text-slate-500 mt-1.5">
                  เว้นว่าง = ไม่มีวันหมดอายุ (เช่น แพ็ก free)
                </p>
              </div>

              <div className="rounded-xl border border-violet-500/20 bg-violet-500/5 p-3 space-y-2">
                <p className="text-xs font-medium text-violet-300">
                  แพ็กเสริม (วันหมดอายุแยกจากแพ็กหลัก)
                </p>
                <input
                  value={addonName}
                  onChange={(e) => setAddonName(e.target.value)}
                  placeholder="ชื่อ เช่น Cash Flow"
                  className="w-full px-3 py-2 rounded-lg bg-[#0B0F1A] border border-white/10 text-sm"
                />
                <input
                  value={addonId}
                  onChange={(e) => setAddonId(e.target.value)}
                  placeholder="ID เช่น cashflow"
                  className="w-full px-3 py-2 rounded-lg bg-[#0B0F1A] border border-white/10 text-sm font-mono"
                />
                <input
                  type="date"
                  value={addonExpiry}
                  onChange={(e) => setAddonExpiry(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0B0F1A] border border-white/10 text-sm"
                />
                <button
                  type="button"
                  disabled={forceBusy}
                  onClick={() => void grantAddon()}
                  className="w-full py-2 rounded-lg border border-violet-500/40 text-violet-200 text-sm hover:bg-violet-500/10"
                >
                  เพิ่มแพ็กเสริมให้สมาชิก
                </button>
              </div>

              <button
                type="button"
                disabled={forceBusy}
                onClick={() => void forceLogout()}
                className="w-full py-2.5 rounded-xl border border-red-500/40 text-red-300 text-sm hover:bg-red-500/10"
              >
                {forceBusy ? "..." : "บังคับออกจากระบบ"}
              </button>

              {message && (
                <p
                  className={`text-sm ${
                    message.includes("สำเร็จ")
                      ? "text-emerald-400"
                      : "text-red-400"
                  }`}
                >
                  {message}
                </p>
              )}

              <button
                onClick={handleSave}
                disabled={saving}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-blue-500 to-violet-600 hover:from-blue-400 hover:to-violet-500 font-medium transition disabled:opacity-50"
              >
                {saving ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    กำลังบันทึก...
                  </>
                ) : (
                  <>
                    <Save size={16} />
                    บันทึก
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function Row({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="flex gap-2 text-xs sm:text-sm">
      <span className="text-slate-500 shrink-0 w-28">{label}</span>
      <span className="text-slate-200 break-all">{value || "—"}</span>
    </div>
  );
}
