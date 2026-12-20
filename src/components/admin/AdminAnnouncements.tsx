"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Trash2 } from "lucide-react";

type Row = {
  id: string;
  title: string;
  body: string;
  published: boolean;
  created_at: string;
};

export default function AdminAnnouncements({ initial }: { initial: Row[] }) {
  const [rows, setRows] = useState(initial);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(false);

  const post = async () => {
    if (!title.trim() || !body.trim()) return;
    setLoading(true);
    const supabase = createClient();
    const { data, error } = await supabase
      .from("announcements")
      .insert({ title, body, published: true })
      .select()
      .single();

    if (error) alert(error.message);
    else if (data) {
      setRows((prev) => [data as Row, ...prev]);
      setTitle("");
      setBody("");
    }
    setLoading(false);
  };

  const remove = async (id: string) => {
    if (!confirm("ลบประกาศนี้?")) return;
    const supabase = createClient();
    const { error } = await supabase.from("announcements").delete().eq("id", id);
    if (error) alert(error.message);
    else setRows((prev) => prev.filter((r) => r.id !== id));
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-4">
      <h2 className="font-semibold">กระดานข่าวสาร</h2>
      <p className="text-xs text-slate-500">
        โพสต์แล้วสมาชิกเห็นที่เมนูบอร์ดประกาศ — สามารถลบได้
      </p>
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="หัวข้อประกาศ"
        className="w-full px-3 py-2 rounded-lg bg-[#0B0F1A] border border-white/10 text-sm"
      />
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="เนื้อหา"
        rows={3}
        className="w-full px-3 py-2 rounded-lg bg-[#0B0F1A] border border-white/10 text-sm"
      />
      <button
        onClick={() => void post()}
        disabled={loading}
        className="px-4 py-2 rounded-lg bg-blue-600 text-sm disabled:opacity-50"
      >
        โพสต์ประกาศ
      </button>

      <div className="space-y-2 pt-2">
        {rows.map((r) => (
          <div
            key={r.id}
            className="border border-white/10 rounded-lg p-3 text-sm flex gap-3"
          >
            <div className="flex-1 min-w-0">
              <div className="font-medium">{r.title}</div>
              <div className="text-slate-400 text-xs mt-1 whitespace-pre-wrap">
                {r.body}
              </div>
              <div className="text-[10px] text-slate-600 mt-1">
                {new Date(r.created_at).toLocaleString("th-TH")}
              </div>
            </div>
            <button
              type="button"
              onClick={() => void remove(r.id)}
              className="shrink-0 p-2 rounded-lg text-red-400 hover:bg-red-500/10"
              title="ลบ"
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
