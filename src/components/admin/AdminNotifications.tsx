"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type MemberOpt = { id: string; email: string | null; full_name: string | null };

export default function AdminNotifications() {
  const [members, setMembers] = useState<MemberOpt[]>([]);
  const [userId, setUserId] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [type, setType] = useState("renewal");
  const [scheduled, setScheduled] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [recent, setRecent] = useState<
    { id: string; title: string; created_at: string; user_id: string }[]
  >([]);

  useEffect(() => {
    const supabase = createClient();
    supabase
      .from("profiles")
      .select("id, email, full_name")
      .order("created_at", { ascending: false })
      .limit(200)
      .then(({ data }) => setMembers((data as MemberOpt[]) || []));

    supabase
      .from("member_notifications")
      .select("id, title, created_at, user_id")
      .order("created_at", { ascending: false })
      .limit(15)
      .then(({ data }) => setRecent((data as any[]) || []));
  }, []);

  const send = async () => {
    if (!userId || !title.trim() || !body.trim()) {
      setMsg("กรุณาเลือกสมาชิกและกรอกหัวข้อ/ข้อความ");
      return;
    }
    setLoading(true);
    setMsg("");
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { error } = await supabase.from("member_notifications").insert({
      user_id: userId,
      title: title.trim(),
      body: body.trim(),
      type,
      scheduled_for: scheduled ? new Date(scheduled).toISOString() : null,
      created_by: user?.id || null,
    });

    setLoading(false);
    if (error) setMsg(error.message);
    else {
      setMsg("ส่งแจ้งเตือนแล้ว");
      setTitle("");
      setBody("");
      setScheduled("");
      const { data } = await supabase
        .from("member_notifications")
        .select("id, title, created_at, user_id")
        .order("created_at", { ascending: false })
        .limit(15);
      setRecent((data as any[]) || []);
    }
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-4">
      <div>
        <h2 className="font-semibold">แจ้งเตือนสมาชิก</h2>
        <p className="text-xs text-slate-500 mt-1">
          ส่งการ์ดไปกล่องข้อความในหน้าโปรไฟล์สมาชิก — ใช้เตือนต่ออายุได้
        </p>
      </div>

      <div>
        <label className="text-[11px] text-slate-500">สมาชิก</label>
        <select
          value={userId}
          onChange={(e) => setUserId(e.target.value)}
          className="w-full mt-0.5 px-2 py-2 rounded-lg bg-[#0B0F1A] border border-white/10 text-sm"
        >
          <option value="">— เลือก —</option>
          {members.map((m) => (
            <option key={m.id} value={m.id}>
              {m.full_name || m.email} · {m.email}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="text-[11px] text-slate-500">ประเภท</label>
        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="w-full mt-0.5 px-2 py-2 rounded-lg bg-[#0B0F1A] border border-white/10 text-sm"
        >
          <option value="renewal">เตือนต่ออายุ</option>
          <option value="info">ทั่วไป</option>
          <option value="promo">โปรโมชัน</option>
          <option value="system">ระบบ</option>
        </select>
      </div>

      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="หัวข้อ เช่น ใกล้หมดอายุแพ็กเกจ"
        className="w-full px-3 py-2 rounded-lg bg-[#0B0F1A] border border-white/10 text-sm"
      />
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="รายละเอียดข้อความ"
        rows={3}
        className="w-full px-3 py-2 rounded-lg bg-[#0B0F1A] border border-white/10 text-sm"
      />

      <div>
        <label className="text-[11px] text-slate-500">
          กำหนดเวลาแสดง (ว่าง = แสดงทันที)
        </label>
        <input
          type="datetime-local"
          value={scheduled}
          onChange={(e) => setScheduled(e.target.value)}
          className="w-full mt-0.5 px-2 py-2 rounded-lg bg-[#0B0F1A] border border-white/10 text-sm"
        />
      </div>

      <button
        type="button"
        disabled={loading}
        onClick={() => void send()}
        className="px-4 py-2 rounded-lg bg-amber-600 text-sm font-medium disabled:opacity-50"
      >
        {loading ? "กำลังส่ง..." : "ส่งแจ้งเตือน"}
      </button>
      {msg && <p className="text-xs text-slate-400">{msg}</p>}

      {recent.length > 0 && (
        <div className="pt-2 space-y-1">
          <p className="text-xs text-slate-500">ส่งล่าสุด</p>
          {recent.map((r) => (
            <div
              key={r.id}
              className="text-xs text-slate-400 border border-white/5 rounded-lg px-2 py-1.5"
            >
              {r.title} · {new Date(r.created_at).toLocaleString("th-TH")}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
