"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  User,
  Building2,
  Mail,
  Calendar,
  Clock,
  Package,
  ExternalLink,
  RefreshCw,
  Shield,
  Megaphone,
  Bell,
  Sparkles,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { openAppWithSession } from "@/lib/open-app";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

type Profile = {
  id: string;
  email: string | null;
  full_name: string | null;
  phone: string | null;
  role: string | null;
  plan: string | null;
  expiry_date: string | null;
  created_at: string | null;
};

type MemberAddon = {
  id: string;
  addon_id: string;
  name: string;
  expires_at: string | null;
  status: string;
};

type Noti = {
  id: string;
  title: string;
  body: string;
  type: string | null;
  read_at: string | null;
  created_at: string;
};

const PLAN_LABEL: Record<string, string> = {
  free: "Free",
  basic: "Basic",
  pro: "Pro",
  enterprise: "Enterprise",
};

function daysRemaining(expiry: string | null): number | null {
  if (!expiry) return null;
  const end = new Date(expiry).getTime();
  if (Number.isNaN(end)) return null;
  const diff = end - Date.now();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

function formatDate(value: string | null) {
  if (!value) return "—";
  try {
    return new Date(value).toLocaleDateString("th-TH", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch {
    return "—";
  }
}

export default function AccountPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [companyName, setCompanyName] = useState<string | null>(null);
  const [addons, setAddons] = useState<MemberAddon[]>([]);
  const [notis, setNotis] = useState<Noti[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/login");
        return;
      }

      const { data: profileData } = await supabase
        .from("profiles")
        .select(
          "id, email, full_name, phone, role, plan, expiry_date, created_at"
        )
        .eq("id", user.id)
        .single();

      setProfile(
        profileData || {
          id: user.id,
          email: user.email || null,
          full_name: null,
          phone: null,
          role: "user",
          plan: "free",
          expiry_date: null,
          created_at: null,
        }
      );

      try {
        const { data: membership } = await supabase
          .from("organization_members")
          .select("organization_id")
          .eq("user_id", user.id)
          .limit(1)
          .maybeSingle();

        if (membership?.organization_id) {
          const { data: org } = await supabase
            .from("organizations")
            .select("*")
            .eq("id", membership.organization_id)
            .maybeSingle();

          if (org) {
            const name =
              org.name ||
              org.company_name ||
              org.title ||
              org.organization_name ||
              null;
            setCompanyName(name);
          }
        }
      } catch (err) {
        console.warn("โหลด organization ไม่สำเร็จ:", err);
      }

      const { data: addonRows } = await supabase
        .from("member_addons")
        .select("id, addon_id, name, expires_at, status")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      setAddons((addonRows as MemberAddon[]) || []);

      const { data: notiRows } = await supabase
        .from("member_notifications")
        .select("id, title, body, type, read_at, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(20);
      setNotis((notiRows as Noti[]) || []);

      setLoading(false);
    };

    void load();
  }, [router]);

  const markNotiRead = async (id: string) => {
    const supabase = createClient();
    await supabase
      .from("member_notifications")
      .update({ read_at: new Date().toISOString() })
      .eq("id", id);
    setNotis((prev) =>
      prev.map((n) =>
        n.id === id ? { ...n, read_at: new Date().toISOString() } : n
      )
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B0F1A] flex items-center justify-center">
        <div className="text-slate-400">กำลังโหลด...</div>
      </div>
    );
  }

  if (!profile) return null;

  const remaining = daysRemaining(profile.expiry_date);
  const isExpired = remaining !== null && remaining < 0;
  const planKey = (profile.plan || "free").toLowerCase();

  return (
    <div className="min-h-screen bg-[#0B0F1A] text-white">
      <Navbar />

      <main className="pt-24 pb-16 px-4">
        <div className="max-w-3xl mx-auto">
          <div className="mb-8">
            <h1 className="text-2xl font-bold">บัญชีของฉัน</h1>
            <p className="text-slate-400 mt-1">
              ข้อมูลสมาชิก แพ็กเกจ และสถานะการใช้งาน
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 mb-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-slate-400 text-sm mb-1">
                  <Package size={14} />
                  แพ็กเกจปัจจุบัน
                </div>
                <div className="text-2xl font-bold">
                  {PLAN_LABEL[planKey] || profile.plan || "Free"}
                </div>
                {profile.role === "admin" && (
                  <span className="inline-flex items-center gap-1 mt-2 text-xs text-violet-300 bg-violet-500/10 border border-violet-500/20 px-2 py-0.5 rounded-full">
                    <Shield size={12} />
                    Admin
                  </span>
                )}
              </div>

              <div className="text-right">
                <div className="text-slate-400 text-sm mb-1">วันคงเหลือ</div>
                {remaining === null ? (
                  <div className="text-lg font-semibold text-slate-300">
                    ไม่กำหนด
                  </div>
                ) : isExpired ? (
                  <div className="text-lg font-semibold text-red-400">
                    หมดอายุแล้ว
                  </div>
                ) : (
                  <div className="text-lg font-semibold text-emerald-400">
                    {remaining} วัน
                  </div>
                )}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => openAppWithSession()}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-sm font-medium transition"
              >
                <ExternalLink size={16} />
                เปิดแอป
              </button>
              <Link
                href="/renew"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-sm font-medium transition"
              >
                <RefreshCw size={16} />
                ต่ออายุ (แนบสลิป)
              </Link>
              <Link
                href="/pricing"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-sm font-medium transition"
              >
                ดูแพ็กเกจ
              </Link>
              <Link
                href="/announcements"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-sm font-medium transition"
              >
                <Megaphone size={16} />
                บอร์ดประกาศ
              </Link>
            </div>
          </div>

          {/* แพ็กเสริม */}
          <div className="rounded-2xl border border-violet-500/20 bg-violet-500/5 p-6 mb-6">
            <div className="flex items-center gap-2 text-violet-300 text-sm mb-3">
              <Sparkles size={14} />
              แพ็กเสริม (วันคงเหลือแยกจากแพ็กหลัก)
            </div>
            {addons.length === 0 ? (
              <p className="text-sm text-slate-500">
                ยังไม่มีแพ็กเสริม —{" "}
                <Link href="/pricing" className="text-sky-400 hover:underline">
                  ดูฟีเจอร์เสริม
                </Link>
              </p>
            ) : (
              <div className="space-y-3">
                {addons.map((a) => {
                  const rem = daysRemaining(a.expires_at);
                  const exp = rem !== null && rem < 0;
                  return (
                    <div
                      key={a.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#0B0F1A]/60 px-4 py-3"
                    >
                      <div>
                        <div className="font-medium">{a.name}</div>
                        <div className="text-xs text-slate-500">
                          {a.addon_id} · {a.status}
                        </div>
                      </div>
                      <div className="text-right text-sm">
                        {rem === null ? (
                          <span className="text-slate-400">ไม่กำหนดวัน</span>
                        ) : exp ? (
                          <span className="text-red-400">หมดอายุแล้ว</span>
                        ) : (
                          <span className="text-emerald-400">{rem} วัน</span>
                        )}
                        <div className="text-xs text-slate-500">
                          {a.expires_at
                            ? formatDate(a.expires_at)
                            : "—"}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* กล่องแจ้งเตือน */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 mb-6">
            <div className="flex items-center gap-2 text-slate-300 text-sm mb-3">
              <Bell size={14} />
              กล่องข้อความ / แจ้งเตือน
            </div>
            {notis.length === 0 ? (
              <p className="text-sm text-slate-500">ยังไม่มีข้อความ</p>
            ) : (
              <div className="space-y-2">
                {notis.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => void markNotiRead(n.id)}
                    className={`w-full text-left rounded-xl border px-4 py-3 transition ${
                      n.read_at
                        ? "border-white/5 bg-transparent opacity-70"
                        : "border-amber-500/30 bg-amber-500/5"
                    }`}
                  >
                    <div className="flex justify-between gap-2">
                      <span className="font-medium text-sm">{n.title}</span>
                      {!n.read_at && (
                        <span className="text-[10px] text-amber-300">ใหม่</span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 mt-1 whitespace-pre-wrap">
                      {n.body}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] divide-y divide-white/5">
            <InfoRow
              icon={<User size={16} />}
              label="ชื่อผู้ใช้"
              value={profile.full_name || "—"}
            />
            <InfoRow
              icon={<Building2 size={16} />}
              label="สังกัดบริษัท"
              value={companyName || "—"}
            />
            <InfoRow
              icon={<Mail size={16} />}
              label="อีเมลที่ลงทะเบียน"
              value={profile.email || "—"}
            />
            <InfoRow
              icon={<Calendar size={16} />}
              label="วันที่สมัคร"
              value={formatDate(profile.created_at)}
            />
            <InfoRow
              icon={<Clock size={16} />}
              label="วันหมดอายุ"
              value={
                profile.expiry_date
                  ? formatDate(profile.expiry_date)
                  : "ไม่กำหนด"
              }
            />
          </div>

          <p className="text-sm text-slate-500 mt-6">
            ข้อมูลบริษัทดึงจากระบบแอปคำนวณ (organizations)
            หากต้องการแก้ไข จัดการได้ในแอป หรือติดต่อแอดมินผ่านหน้า{" "}
            <Link href="/contact" className="text-blue-400 hover:underline">
              ติดต่อเรา
            </Link>
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-4 px-6 py-4">
      <div className="text-slate-500">{icon}</div>
      <div className="flex-1 min-w-0">
        <div className="text-xs text-slate-500">{label}</div>
        <div className="text-sm text-slate-200 truncate">{value}</div>
      </div>
    </div>
  );
}
