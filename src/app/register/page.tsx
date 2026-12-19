"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

const PROFESSIONS = [
  "สถาปนิก",
  "วิศวกร",
  "โฟร์แมน",
  "ช่างเขียนแบบ",
  "ผู้รับเหมา",
  "เจ้าของโครงการ",
  "เจ้าของบ้าน",
  "อื่นๆ",
];

export default function RegisterPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [profession, setProfession] = useState("");
  const [registrationType, setRegistrationType] = useState<"trial" | "interested">("interested");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (password !== confirmPassword) {
      setError("รหัสผ่านไม่ตรงกัน");
      setLoading(false);
      return;
    }
    if (password.length < 6) {
      setError("รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร");
      setLoading(false);
      return;
    }
    if (!profession) {
      setError("กรุณาเลือกอาชีพ");
      setLoading(false);
      return;
    }

    const supabase = createClient();
    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          status: "pending",
          registration_type: registrationType,
          profession,
        },
      },
    });

    if (signUpError) {
      setError(signUpError.message);
      setLoading(false);
      return;
    }

    // สร้าง / อัปเดต profile ทันที (แม้ trigger จะทำอยู่แล้ว)
    if (data.user) {
      await supabase.from("profiles").upsert(
        {
          id: data.user.id,
          email: data.user.email,
          full_name: fullName,
          phone: phone || null,
          company_name: companyName || null,
          profession,
          registration_type: registrationType,
          role: "user",
          plan: "free",
          status: "pending",
        },
        { onConflict: "id" }
      );
    }

    setSuccess(true);
    setLoading(false);
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 bg-[#0B0F1A]">
        <div className="w-full max-w-md text-center">
          <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-8">
            <h2 className="text-xl font-bold text-white mb-2">ส่งคำขอสมัครแล้ว</h2>
            <p className="text-slate-400 mb-4 text-sm leading-relaxed">
              ระบบได้รับข้อมูลของคุณแล้ว แอดมินจะตรวจสอบและอนุมัติก่อนเปิดใช้งาน
              <br />
              คุณจะได้รับอีเมลแจ้งเมื่ออนุมัติแล้ว (หรือลองเข้าสู่ระบบใหม่ภายหลัง)
            </p>
            <p className="text-slate-500 text-xs mb-6">
              ประเภท: {registrationType === "trial" ? "ทดลองใช้งาน" : "สนใจโปรแกรม"}
            </p>
            <Link
              href="/login"
              className="inline-block px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-medium transition"
            >
              ไปหน้าเข้าสู่ระบบ
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-[#0B0F1A]">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center font-bold text-sm text-white">
              SCC
            </div>
            <span className="font-semibold text-xl text-white">Smart Cost Code</span>
          </Link>
          <h1 className="text-2xl font-bold text-white">สมัครใช้งานใหม่</h1>
          <p className="text-slate-400 mt-2 text-sm">
            สำหรับผู้ใช้ใหม่ — หากต้องการต่ออายุ{" "}
            <Link href="/renew" className="text-blue-400 hover:underline">
              คลิกที่นี่
            </Link>
          </p>
        </div>

        <form
          onSubmit={handleRegister}
          className="bg-white/[0.03] border border-white/10 rounded-2xl p-8 space-y-4"
        >
          {error && (
            <div className="bg-red-500/10 border border-red-500/40 text-red-300 text-sm rounded-xl px-4 py-3">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm text-slate-300 mb-1">ประเภทความสนใจ *</label>
            <select
              value={registrationType}
              onChange={(e) => setRegistrationType(e.target.value as "trial" | "interested")}
              className="w-full px-4 py-3 rounded-xl bg-[#0B0F1A] border border-white/10 text-white focus:border-blue-500 focus:outline-none"
            >
              <option value="interested">สนใจโปรแกรม (ขอใบเสนอราคา / ติดต่อ)</option>
              <option value="trial">ทดลองใช้งาน</option>
            </select>
          </div>

          <div>
            <label className="block text-sm text-slate-300 mb-1">ชื่อ-นามสกุล *</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              className="w-full px-4 py-3 rounded-xl bg-[#0B0F1A] border border-white/10 text-white focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm text-slate-300 mb-1">อีเมล *</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-3 rounded-xl bg-[#0B0F1A] border border-white/10 text-white focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-slate-300 mb-1">รหัสผ่าน *</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className="w-full px-4 py-3 rounded-xl bg-[#0B0F1A] border border-white/10 text-white focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm text-slate-300 mb-1">ยืนยันรหัสผ่าน *</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={6}
                className="w-full px-4 py-3 rounded-xl bg-[#0B0F1A] border border-white/10 text-white focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-slate-300 mb-1">อาชีพ *</label>
            <select
              value={profession}
              onChange={(e) => setProfession(e.target.value)}
              required
              className="w-full px-4 py-3 rounded-xl bg-[#0B0F1A] border border-white/10 text-white focus:border-blue-500 focus:outline-none"
            >
              <option value="">-- เลือกอาชีพ --</option>
              {PROFESSIONS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm text-slate-300 mb-1">บริษัท / หน่วยงาน</label>
            <input
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-[#0B0F1A] border border-white/10 text-white focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm text-slate-300 mb-1">เบอร์โทร</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-[#0B0F1A] border border-white/10 text-white focus:border-blue-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-500 to-violet-600 font-medium text-white transition disabled:opacity-50"
          >
            {loading ? "กำลังสมัคร..." : "ส่งคำขอสมัคร"}
          </button>
        </form>

        <p className="text-center text-sm text-slate-400 mt-6">
          มีบัญชีแล้ว?{" "}
          <Link href="/login" className="text-blue-400 hover:underline">
            เข้าสู่ระบบ
          </Link>
        </p>
      </div>
    </div>
  );
}
