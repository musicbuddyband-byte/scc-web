"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    // ลงทะเบียน session — ถ้ามีคนใช้อยู่แล้วจะถูกปฏิเสธ
    if (data.session) {
      const sessionId = data.session.access_token.slice(-32);
      try {
        const sessionRes = await fetch("/api/session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ session_id: sessionId }),
        });

        const sessionData = await sessionRes.json();

        // มีคนกำลังใช้งานอยู่ → ออกจากระบบทันที + แสดงข้อความ
        if (sessionRes.status === 409 || sessionData.error === "user_in_use") {
          await supabase.auth.signOut();
          setError(
            sessionData.message ||
              "ผู้ใช้นี้กำลังใช้งานอยู่บนอุปกรณ์อื่น กรุณาลองใหม่ภายหลัง"
          );
          setLoading(false);
          return;
        }
      } catch {
        // ถ้า session API มีปัญหา ไม่บล็อก login
      }
    }

    // เช็ค status + role
    if (data.user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("role, status")
        .eq("id", data.user.id)
        .single();

      if (!profile) {
        await supabase.auth.signOut();
        setError("บัญชียังไม่มีข้อมูลโปรไฟล์ กรุณาติดต่อแอดมิน");
        setLoading(false);
        return;
      }

      if (profile.status === "pending") {
        await supabase.auth.signOut();
        setError("บัญชีรอการอนุมัติจากแอดมิน กรุณาลองใหม่ภายหลัง");
        setLoading(false);
        return;
      }

      if (profile.status === "rejected") {
        await supabase.auth.signOut();
        setError("คำขอสมัครถูกปฏิเสธ กรุณาติดต่อแอดมิน");
        setLoading(false);
        return;
      }

      if (profile.role === "admin") {
        router.push("/admin");
      } else {
        router.push("/account");
      }
      router.refresh();
    } else {
      router.push("/account");
      router.refresh();
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-[#0B0F1A]">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center font-bold text-sm">
              SCC
            </div>
            <span className="font-semibold text-xl text-white">
              Smart Cost Code
            </span>
          </Link>
          <h1 className="text-2xl font-bold text-white">เข้าสู่ระบบ</h1>
          <p className="text-slate-400 mt-2">ยินดีต้อนรับกลับมา</p>
        </div>

        <form
          onSubmit={handleLogin}
          className="bg-white/[0.03] border border-white/10 rounded-2xl p-8 space-y-5"
        >
          {error && (
            <div className="bg-red-500/10 border border-red-500/40 text-red-300 text-sm rounded-xl px-4 py-3">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              อีเมล
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-3 rounded-xl bg-[#0B0F1A] border border-white/10 text-white focus:border-blue-500 focus:outline-none transition"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              รหัสผ่าน
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-4 py-3 rounded-xl bg-[#0B0F1A] border border-white/10 text-white focus:border-blue-500 focus:outline-none transition"
              placeholder="••••••••"
            />
          </div>

          <div className="flex justify-end">
            <Link
              href="/forgot-password"
              className="text-sm text-blue-400 hover:underline"
            >
              ลืมรหัสผ่าน?
            </Link>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-500 to-violet-600 hover:from-blue-400 hover:to-violet-500 font-medium text-white transition disabled:opacity-50"
          >
            {loading ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบ"}
          </button>
        </form>

        <p className="text-center text-sm text-slate-400 mt-6">
          ยังไม่มีบัญชี?{" "}
          <Link href="/register" className="text-blue-400 hover:underline">
            สมัครสมาชิก
          </Link>
        </p>
      </div>
    </div>
  );
}
