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
};

const planColors: Record<string, string> = {
  free: "text-slate-400 bg-slate-500/10",
  basic: "text-blue-400 bg-blue-500/10",
  pro: "text-violet-400 bg-violet-500/10",
  enterprise: "text-amber-400 bg-amber-500/10",
};

const PLAN_OPTIONS = ["free", "basic", "pro", "enterprise"] as const;
const ROLE_OPTIONS = ["user", "admin"] as const;

/** ออนไลน์ถ้า last_seen ภายใน 10 นาที */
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
  const [plan, setPlan] = useState("free");
  const [role, setRole] = useState("user");
  const [expiresAt, setExpiresAt] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const openEdit = (m: Member) => {
    setSelected(m);
    setPlan(m.plan || "free");
    setRole(m.role || "user");
    setExpiresAt(
      m.expiry_date
        ? new Date(m.expiry_date).toISOString().slice(0, 10)
        : ""
    );
    setMessage(null);
  };

  const handleSave = async () => {
    if (!selected) return;
    setSaving(true);
    setMessage(null);

    const supabase = createClient();
    const updates = {
      plan,
      role,
      expiry_date: expiresAt ? new Date(expiresAt).toISOString() : null,
    };

    const { error } = await supabase
      .from("profiles")
      .update(updates)
      .eq("id", selected.id);

    if (error) {
      setMessage("บันทึกไม่สำเร็จ: " + error.message);
      setSaving(false);
      return;
    }

    setMembers((prev) =>
      prev.map((m) =>
        m.id === selected.id
          ? {
              ...m,
              plan,
              role,
              expiry_date: expiresAt
                ? new Date(expiresAt).toISOString()
                : null,
            }
          : m
      )
    );

    setMessage("บันทึกสำเร็จ");
    setSaving(false);

    setTimeout(() => {
      setSelected(null);
      setMessage(null);
    }, 800);
  };

  if (members.length === 0) {
    return (
      <div className="rounded-2xl border border-white/5 bg-white/[0.03] p-10 text-center text-slate-500 text-sm">
        ยังไม่มีสมาชิก
      </div>
    );
  }

  return (
    <>
      <div className="rounded-2xl border border-white/5 bg-white/[0.03] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/5 text-left text-xs text-slate-500">
                <th className="px-4 py-3 font-medium">ชื่อ / อีเมล</th>
                <th className="px-4 py-3 font-medium">สถานะ</th>
                <th className="px-4 py-3 font-medium">แพ็กเกจ</th>
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium">หมดอายุ</th>
              </tr>
            </thead>
            <tbody>
              {members.map((m) => {
                const status = getOnlineStatus(m.last_seen);
                return (
                  <tr
                    key={m.id}
                    onClick={() => openEdit(m)}
                    className="border-b border-white/5 last:border-0 hover:bg-white/[0.04] cursor-pointer transition"
                  >
                    <td className="px-4 py-3">
                      <div className="font-medium truncate max-w-[160px]">
                        {m.full_name || "—"}
                      </div>
                      <div className="text-xs text-slate-500 truncate max-w-[160px]">
                        {m.email}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1.5 text-xs ${status.color}`}>
                        <span
                          className={`w-2 h-2 rounded-full ${status.dot} ${
                            status.online ? "animate-pulse ring-2 ring-emerald-400/30" : ""
                          }`}
                        />
                        {status.label}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block text-xs px-2 py-0.5 rounded-md capitalize ${
                          planColors[m.plan] || planColors.free
                        }`}
                      >
                        {m.plan}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-xs ${
                          m.role === "admin" ? "text-amber-400" : "text-slate-400"
                        }`}
                      >
                        {m.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">
                      {m.expiry_date
                        ? new Date(m.expiry_date).toLocaleDateString("th-TH")
                        : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="text-[11px] text-slate-600 px-4 py-2 border-t border-white/5">
          คลิกที่แถวเพื่อแก้ไขแพ็กเกจ / role / วันหมดอายุ
        </p>
      </div>

      {/* Edit Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-white/10 bg-[#111827] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between mb-5">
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
