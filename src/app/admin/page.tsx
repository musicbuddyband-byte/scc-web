import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  Users,
  Ticket,
  AlertCircle,
  ArrowLeft,
  LayoutDashboard,
  UserPlus,
  CreditCard,
  Eye,
} from "lucide-react";
import AdminTickets from "@/components/admin/AdminTickets";
import AdminMembers from "@/components/admin/AdminMembers";
import AdminRegistrations from "@/components/admin/AdminRegistrations";
import AdminRenewals from "@/components/admin/AdminRenewals";
import AdminAnnouncements from "@/components/admin/AdminAnnouncements";
import AdminSettings from "@/components/admin/AdminSettings";
import AdminPricing from "@/components/admin/AdminPricing";
import AdminQuotes from "@/components/admin/AdminQuotes";
import AdminFeatures from "@/components/admin/AdminFeatures";
import AdminNotifications from "@/components/admin/AdminNotifications";

export default async function AdminPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, full_name, email")
    .eq("id", user.id)
    .single();

  if (profile && profile.role !== "admin") redirect("/");

  // โหลดขนานกัน ลดเวลารอรวม (เดิมยิงทีละคำสั่ง)
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const [
    { count: totalMembers },
    { count: pendingMembers },
    { count: openTickets },
    { count: pendingRenewals },
    { count: viewsWeek },
    { count: viewsToday },
    { data: tickets },
    { data: members },
    { data: announcements },
  ] = await Promise.all([
    supabase.from("profiles").select("*", { count: "exact", head: true }),
    supabase
      .from("registration_requests")
      .select("*", { count: "exact", head: true })
      .eq("status", "pending"),
    supabase
      .from("support_tickets")
      .select("*", { count: "exact", head: true })
      .eq("status", "open"),
    supabase
      .from("renewal_requests")
      .select("*", { count: "exact", head: true })
      .eq("status", "pending"),
    supabase
      .from("page_views")
      .select("*", { count: "exact", head: true })
      .gte("created_at", weekAgo.toISOString()),
    supabase
      .from("page_views")
      .select("*", { count: "exact", head: true })
      .gte("created_at", todayStart.toISOString()),
    supabase
      .from("support_tickets")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50),
    supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100),
    supabase
      .from("announcements")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(20),
  ]);

  const stats = [
    {
      label: "สมาชิกทั้งหมด",
      value: totalMembers ?? 0,
      icon: Users,
      color: "text-blue-400",
      bg: "bg-blue-500/10",
    },
    {
      label: "รออนุมัติสมัคร",
      value: pendingMembers ?? 0,
      icon: UserPlus,
      color: "text-amber-400",
      bg: "bg-amber-500/10",
    },
    {
      label: "รอตรวจต่ออายุ",
      value: pendingRenewals ?? 0,
      icon: CreditCard,
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
    },
    {
      label: "Ticket เปิด",
      value: openTickets ?? 0,
      icon: AlertCircle,
      color: "text-orange-400",
      bg: "bg-orange-500/10",
    },
    {
      label: "ผู้เยี่ยมชมวันนี้",
      value: viewsToday ?? 0,
      icon: Eye,
      color: "text-cyan-400",
      bg: "bg-cyan-500/10",
    },
    {
      label: "ผู้เยี่ยมชม 7 วัน",
      value: viewsWeek ?? 0,
      icon: Eye,
      color: "text-violet-400",
      bg: "bg-violet-500/10",
    },
  ];

  return (
    <div className="min-h-screen bg-[#0B0F1A] text-white">
      <header className="border-b border-white/5 bg-[#0B0F1A]/80 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-violet-600 flex items-center justify-center">
              <LayoutDashboard size={16} />
            </div>
            <div>
              <div className="text-sm font-semibold">Admin Dashboard</div>
              <div className="text-xs text-slate-500">
                {profile?.full_name || profile?.email || user.email}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/admin/members"
              className="text-sm text-sky-400 hover:text-sky-300"
            >
              จัดการสมาชิก / บริษัท
            </Link>
            <Link
              href="/"
              className="text-sm text-slate-400 hover:text-white flex items-center gap-1"
            >
              <ArrowLeft size={14} />
              กลับหน้าเว็บ
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 space-y-10">
        <section>
          <h1 className="text-lg font-semibold mb-4">ภาพรวมระบบ</h1>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {stats.map((s) => (
              <div
                key={s.label}
                className="rounded-2xl border border-white/10 bg-white/[0.03] p-4"
              >
                <div
                  className={`w-9 h-9 rounded-xl ${s.bg} flex items-center justify-center mb-3`}
                >
                  <s.icon size={18} className={s.color} />
                </div>
                <div className="text-2xl font-bold">{s.value}</div>
                <div className="text-xs text-slate-400 mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* สมัคร + ต่ออายุ/สลิป */}
        <section className="grid lg:grid-cols-2 gap-6">
          <AdminRegistrations />
          <AdminRenewals />
        </section>

        {/* ใบเสนอราคา */}
        <section>
          <AdminQuotes />
        </section>

        {/* ราคา + ฟีเจอร์ */}
        <section className="grid lg:grid-cols-2 gap-6">
          <AdminNotifications />
          <AdminPricing />
          <AdminFeatures />
        </section>

        {/* ธนาคาร + ข่าว */}
        <section className="grid lg:grid-cols-2 gap-6">
          <AdminSettings />
          <AdminAnnouncements initial={(announcements as any) || []} />
        </section>

        {/* Ticket */}
        <section>
          <AdminTickets initialTickets={tickets || []} />
        </section>

        {/* สมาชิกรายการเดิม */}
        <section>
          <AdminMembers initialMembers={members || []} />
        </section>
      </main>
    </div>
  );
}
