import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  Users,
  Ticket,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
  LayoutDashboard,
} from "lucide-react";
import AdminTickets from "@/components/admin/AdminTickets";
import AdminMembers from "@/components/admin/AdminMembers";

export default async function AdminPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // เช็ค role จาก profiles
  const { data: profile } = await supabase
    .from("profiles")
    .select("role, full_name, email")
    .eq("id", user.id)
    .single();

  // ถ้ามี profile และไม่ใช่ admin → กันไว้
  // หมายเหตุ: ถ้ายังไม่มีแถว admin ใน profiles จะถูก redirect
  // วิธีตั้งตัวเองเป็น admin ดูด้านล่างในคำแนะนำ
  if (profile && profile.role !== "admin") {
    redirect("/");
  }

  // สถิติ
  const { count: totalMembers } = await supabase
    .from("profiles")
    .select("*", { count: "exact", head: true });

  const { count: openTickets } = await supabase
    .from("support_tickets")
    .select("*", { count: "exact", head: true })
    .eq("status", "open");

  const { count: totalTickets } = await supabase
    .from("support_tickets")
    .select("*", { count: "exact", head: true });

  // ข้อมูล
  const { data: tickets } = await supabase
    .from("support_tickets")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(50);

  const { data: members } = await supabase
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(50);

  const stats = [
    {
      label: "สมาชิกทั้งหมด",
      value: totalMembers ?? 0,
      icon: Users,
      color: "text-blue-400",
      bg: "bg-blue-500/10",
    },
    {
      label: "Ticket เปิดอยู่",
      value: openTickets ?? 0,
      icon: AlertCircle,
      color: "text-amber-400",
      bg: "bg-amber-500/10",
    },
    {
      label: "Ticket ทั้งหมด",
      value: totalTickets ?? 0,
      icon: Ticket,
      color: "text-violet-400",
      bg: "bg-violet-500/10",
    },
    {
      label: "สถานะระบบ",
      value: "ปกติ",
      icon: CheckCircle2,
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
      isText: true,
    },
  ];

  return (
    <div className="min-h-screen bg-[#0B0F1A] text-white">
      <header className="border-b border-white/5 bg-[#080C16]/80 backdrop-blur sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center">
                <LayoutDashboard size={16} />
              </div>
              <div>
                <span className="font-semibold text-sm">Admin Dashboard</span>
                <span className="text-xs text-slate-500 ml-2">
                  {profile?.full_name || profile?.email || user.email}
                </span>
              </div>
            </div>
            <Link
              href="/"
              className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition"
            >
              <ArrowLeft size={14} />
              กลับหน้าเว็บ
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold mb-6">ภาพรวมระบบ</h1>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-white/5 bg-white/[0.03] p-5"
            >
              <div className="flex items-center gap-3 mb-3">
                <div
                  className={`w-9 h-9 rounded-xl ${stat.bg} flex items-center justify-center`}
                >
                  <stat.icon size={18} className={stat.color} />
                </div>
                <span className="text-sm text-slate-400">{stat.label}</span>
              </div>
              <p
                className={`text-2xl font-bold ${stat.isText ? stat.color : ""}`}
              >
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <Ticket size={18} className="text-violet-400" />
                รายการแจ้งปัญหา
              </h2>
              <span className="text-xs text-slate-500">
                {openTickets ?? 0} เปิดอยู่
              </span>
            </div>
            <AdminTickets initialTickets={tickets || []} />
          </section>

          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <Users size={18} className="text-blue-400" />
                สมาชิกล่าสุด
              </h2>
              <span className="text-xs text-slate-500">
                {totalMembers ?? 0} คน
              </span>
            </div>
            <AdminMembers initialMembers={members || []} />
          </section>
        </div>
      </main>
    </div>
  );
}
