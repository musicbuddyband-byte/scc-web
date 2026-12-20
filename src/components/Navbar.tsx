"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Menu,
  X,
  LayoutDashboard,
  LogOut,
  User,
  ExternalLink,
  Megaphone,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { openAppWithSession } from "@/lib/open-app";

type AuthUser = {
  email: string;
  role: string | null;
  full_name: string | null;
};

export default function Navbar() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [unreadAnn, setUnreadAnn] = useState(0);

  useEffect(() => {
    const supabase = createClient();
    const cacheKey = "scc_nav_user";

    const loadUser = async () => {
      // โชว์จาก cache ก่อน ลดความรู้สึกหน่วงตอนสลับหน้า
      try {
        const cached = sessionStorage.getItem(cacheKey);
        if (cached) {
          setUser(JSON.parse(cached) as AuthUser);
          setLoading(false);
        }
      } catch {
        /* ignore */
      }

      const {
        data: { session },
      } = await supabase.auth.getSession();
      const authUser = session?.user;

      if (!authUser) {
        setUser(null);
        setLoading(false);
        try {
          sessionStorage.removeItem(cacheKey);
        } catch {
          /* ignore */
        }
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("role, full_name, email")
        .eq("id", authUser.id)
        .single();

      const next: AuthUser = {
        email: profile?.email || authUser.email || "",
        role: profile?.role || "user",
        full_name: profile?.full_name || null,
      };
      setUser(next);
      setLoading(false);
      try {
        sessionStorage.setItem(cacheKey, JSON.stringify(next));
      } catch {
        /* ignore */
      }

      // จำนวนประกาศที่ยังไม่อ่าน (badge)
      try {
        const { data: anns } = await supabase
          .from("announcements")
          .select("id")
          .eq("published", true)
          .limit(50);
        const ids = (anns || []).map((a: { id: string }) => a.id);
        if (ids.length) {
          const { data: reads } = await supabase
            .from("announcement_reads")
            .select("announcement_id")
            .eq("user_id", authUser.id)
            .in("announcement_id", ids);
          const readSet = new Set(
            (reads || []).map(
              (r: { announcement_id: string }) => r.announcement_id
            )
          );
          setUnreadAnn(ids.filter((id) => !readSet.has(id)).length);
        } else setUnreadAnn(0);
      } catch {
        setUnreadAnn(0);
      }
    };

    void loadUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (
        event === "SIGNED_IN" ||
        event === "SIGNED_OUT" ||
        event === "USER_UPDATED"
      ) {
        void loadUser();
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    const supabase = createClient();
    const {
      data: { user: currentUser },
    } = await supabase.auth.getUser();

    // เคลียร์ session เพื่อให้เครื่องอื่น login ได้ทันที
    if (currentUser) {
      await supabase
        .from("profiles")
        .update({
          active_session_id: null,
          last_seen: null,
        })
        .eq("id", currentUser.id);
    }

    await supabase.auth.signOut();
    try {
      sessionStorage.removeItem("scc_nav_user");
    } catch {
      /* ignore */
    }
    setUser(null);
    setOpen(false);
    router.push("/");
    router.refresh();
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/5 bg-[#0B0F1A]/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center font-bold text-sm shadow-lg shadow-blue-500/20 group-hover:shadow-blue-500/40 transition-shadow">
              SCC
            </div>
            <span className="font-semibold text-lg tracking-tight">
              Smart Cost Code
            </span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-6">
            <Link
              href="/#features"
              className="text-sm text-slate-400 hover:text-white transition"
            >
              ฟีเจอร์
            </Link>
            <Link
              href="/#how-it-works"
              className="text-sm text-slate-400 hover:text-white transition"
            >
              วิธีใช้งาน
            </Link>
            <Link
              href="/pricing"
              className="text-sm text-slate-400 hover:text-white transition"
            >
              ราคา
            </Link>
            <Link
              href="/contact"
              className="text-sm text-slate-400 hover:text-white transition"
            >
              ติดต่อเรา
            </Link>

            {loading ? (
              <div className="w-20 h-8 rounded-lg bg-white/5 animate-pulse" />
            ) : user ? (
              <div className="flex items-center gap-3">
                <Link
                  href="/announcements"
                  className="relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm text-slate-300 border border-white/10 hover:bg-white/5 transition"
                >
                  <Megaphone size={14} />
                  ประกาศ
                  {unreadAnn > 0 && (
                    <span className="absolute -right-1 -top-1 min-w-[16px] h-4 px-1 rounded-full bg-red-500 text-[10px] font-bold text-white flex items-center justify-center">
                      {unreadAnn > 9 ? "9+" : unreadAnn}
                    </span>
                  )}
                </Link>
                {/* เปิดแอป */}
                <button
                  type="button"
                  onClick={() => openAppWithSession()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-white bg-blue-600 hover:bg-blue-500 transition shadow-lg shadow-blue-500/20"
                >
                  <ExternalLink size={14} />
                  เปิดแอป
                </button>

                {/* Admin — เฉพาะ admin */}
                {user.role === "admin" && (
                  <Link
                    href="/admin"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm text-violet-300 bg-violet-500/10 hover:bg-violet-500/20 border border-violet-500/20 transition"
                  >
                    <LayoutDashboard size={14} />
                    Admin
                  </Link>
                )}

                <Link
                  href="/account"
                  className="flex items-center gap-2 text-sm text-slate-300 hover:text-white transition"
                  title="โปรไฟล์ของฉัน"
                >
                  <User size={14} className="text-slate-500" />
                  <span className="max-w-[120px] truncate">
                    {user.full_name || user.email}
                  </span>
                </Link>
                <Link
                  href="/account"
                  className="inline-flex items-center px-2.5 py-1.5 rounded-lg text-xs font-medium border border-white/15 text-slate-200 hover:bg-white/5 transition"
                >
                  โปรไฟล์ของฉัน
                </Link>

                <button
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm text-slate-400 hover:text-white hover:bg-white/5 transition"
                  title="ออกจากระบบ"
                >
                  <LogOut size={14} />
                  ออก
                </button>
              </div>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-sm text-slate-400 hover:text-white transition"
                >
                  เข้าสู่ระบบ
                </Link>
                <Link
                  href="/register"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-violet-600 hover:from-blue-400 hover:to-violet-500 text-sm font-medium transition shadow-lg shadow-blue-500/25"
                >
                  สมัครสมาชิก
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2 text-slate-400 hover:text-white"
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {open && (
        <div className="md:hidden border-t border-white/5 bg-[#0B0F1A]/95 backdrop-blur-xl">
          <div className="px-4 py-4 space-y-3">
            <Link
              href="/#features"
              onClick={() => setOpen(false)}
              className="block text-sm text-slate-300 hover:text-white py-2"
            >
              ฟีเจอร์
            </Link>
            <Link
              href="/#how-it-works"
              onClick={() => setOpen(false)}
              className="block text-sm text-slate-300 hover:text-white py-2"
            >
              วิธีใช้งาน
            </Link>
            <Link
              href="/pricing"
              onClick={() => setOpen(false)}
              className="block text-sm text-slate-300 hover:text-white py-2"
            >
              ราคา
            </Link>
            <Link
              href="/contact"
              onClick={() => setOpen(false)}
              className="block text-sm text-slate-300 hover:text-white py-2"
            >
              ติดต่อเรา
            </Link>

            <div className="border-t border-white/5 pt-3 mt-2">
              {user ? (
                <>
                  <div className="text-sm text-slate-400 py-2 truncate">
                    {user.full_name || user.email}
                  </div>
                  <Link
                    href="/account"
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-2 text-sm text-blue-400 py-2"
                  >
                    <User size={14} />
                    โปรไฟล์ของฉัน
                  </Link>

                  {/* เปิดแอป — มือถือ */}
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      openAppWithSession();
                    }}
                    className="flex items-center gap-2 text-sm font-medium text-blue-400 py-2 w-full text-left"
                  >
                    <ExternalLink size={14} />
                    เปิดแอป
                  </button>

                  {user.role === "admin" && (
                    <Link
                      href="/admin"
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-2 text-sm text-violet-300 py-2"
                    >
                      <LayoutDashboard size={14} />
                      Admin Dashboard
                    </Link>
                  )}

                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 text-sm text-slate-300 hover:text-white py-2 w-full"
                  >
                    <LogOut size={14} />
                    ออกจากระบบ
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setOpen(false)}
                    className="block text-sm text-slate-300 hover:text-white py-2"
                  >
                    เข้าสู่ระบบ
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setOpen(false)}
                    className="block text-center px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-violet-600 text-sm font-medium mt-2"
                  >
                    สมัครสมาชิก
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
