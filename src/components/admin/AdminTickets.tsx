"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Clock, CheckCircle2, Loader2, AlertCircle, Trash2 } from "lucide-react";

type Ticket = {
  id: string;
  user_id: string | null;
  subject: string;
  message: string;
  status: string;
  created_at: string;
};

const statusConfig: Record<
  string,
  { label: string; color: string; icon: typeof Clock }
> = {
  open: { label: "เปิด", color: "text-amber-400 bg-amber-500/10", icon: AlertCircle },
  in_progress: {
    label: "กำลังดำเนินการ",
    color: "text-blue-400 bg-blue-500/10",
    icon: Loader2,
  },
  resolved: {
    label: "แก้ไขแล้ว",
    color: "text-emerald-400 bg-emerald-500/10",
    icon: CheckCircle2,
  },
  closed: {
    label: "ปิด",
    color: "text-slate-400 bg-slate-500/10",
    icon: CheckCircle2,
  },
};

export default function AdminTickets({
  initialTickets,
}: {
  initialTickets: Ticket[];
}) {
  const [tickets, setTickets] = useState(initialTickets);
  const [selected, setSelected] = useState<Ticket | null>(null);
  const [updating, setUpdating] = useState(false);

  const updateStatus = async (id: string, status: string) => {
    setUpdating(true);
    const supabase = createClient();
    const { error } = await supabase
      .from("support_tickets")
      .update({ status })
      .eq("id", id);

    if (!error) {
      setTickets((prev) =>
        prev.map((t) => (t.id === id ? { ...t, status } : t))
      );
      if (selected?.id === id) {
        setSelected({ ...selected, status });
      }
    }
    setUpdating(false);
  };

  const deleteTicket = async (id: string) => {
    if (!confirm("ลบรายการแจ้งปัญหานี้ถาวร?")) return;
    setUpdating(true);
    const supabase = createClient();
    const { error } = await supabase
      .from("support_tickets")
      .delete()
      .eq("id", id);

    if (error) {
      alert("ลบไม่สำเร็จ: " + error.message);
    } else {
      setTickets((prev) => prev.filter((t) => t.id !== id));
      if (selected?.id === id) setSelected(null);
    }
    setUpdating(false);
  };

  if (tickets.length === 0) {
    return (
      <div className="rounded-2xl border border-white/5 bg-white/[0.03] p-10 text-center text-slate-500 text-sm">
        ยังไม่มีรายการแจ้งปัญหา
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {tickets.map((ticket) => {
        const cfg = statusConfig[ticket.status] || statusConfig.open;
        const Icon = cfg.icon;
        return (
          <div
            key={ticket.id}
            onClick={() => setSelected(ticket)}
            className="rounded-xl border border-white/5 bg-white/[0.03] p-4 hover:bg-white/[0.05] cursor-pointer transition"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="font-medium text-sm truncate">{ticket.subject}</p>
                <p className="text-xs text-slate-500 mt-1 line-clamp-1">
                  {ticket.message}
                </p>
              </div>
              <span
                className={`shrink-0 inline-flex items-center gap-1 text-xs px-2 py-1 rounded-lg ${cfg.color}`}
              >
                <Icon size={12} />
                {cfg.label}
              </span>
            </div>
            <p className="text-[11px] text-slate-600 mt-2">
              {new Date(ticket.created_at).toLocaleString("th-TH")}
            </p>
          </div>
        );
      })}

      {/* Detail Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#111827] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-semibold mb-1">{selected.subject}</h3>
            <p className="text-xs text-slate-500 mb-4">
              {new Date(selected.created_at).toLocaleString("th-TH")}
              {selected.user_id && (
                <span className="ml-2">· User: {selected.user_id.slice(0, 8)}...</span>
              )}
            </p>

            <div className="rounded-xl bg-white/5 p-4 mb-5 text-sm text-slate-300 whitespace-pre-wrap max-h-60 overflow-y-auto">
              {selected.message}
            </div>

            <div className="flex flex-wrap gap-2 mb-5">
              <span className="text-xs text-slate-500 self-center mr-2">
                เปลี่ยนสถานะ:
              </span>
              {Object.entries(statusConfig).map(([key, cfg]) => (
                <button
                  key={key}
                  disabled={updating || selected.status === key}
                  onClick={() => updateStatus(selected.id, key)}
                  className={`text-xs px-3 py-1.5 rounded-lg border transition ${
                    selected.status === key
                      ? "border-white/20 bg-white/10 text-white"
                      : "border-white/5 text-slate-400 hover:border-white/15 hover:text-white"
                  } disabled:opacity-50`}
                >
                  {cfg.label}
                </button>
              ))}
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                disabled={updating}
                onClick={() => void deleteTicket(selected.id)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl border border-red-500/40 text-red-300 text-sm hover:bg-red-500/10 transition disabled:opacity-50"
              >
                <Trash2 size={14} />
                ลบรายการ
              </button>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="flex-1 py-2.5 rounded-xl border border-white/10 text-sm hover:bg-white/5 transition"
              >
                ปิด
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
