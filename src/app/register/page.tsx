"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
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

const ORG_ROLES = [
  { value: "member", label: "Member" },
  { value: "admin", label: "Admin บริษัท" },
  { value: "viewer", label: "Viewer" },
  { value: "owner", label: "Owner" },
];

const PRODUCTS = [
  "Smart Cost Code (BOQ)",
  "แพ็กเกจ Basic",
  "แพ็กเกจ Pro",
  "แพ็กเกจ Enterprise",
  "ยังไม่แน่ใจ / ขอคำแนะนำ",
];

type Org = { id: string; name: string };

function validatePassword(pw: string): string | null {
  if (pw.length < 8) return "รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร";
  if (!/[A-Za-z]/.test(pw)) return "รหัสผ่านต้องมีตัวอักษรอย่างน้อย 1 ตัว";
  if (!/[0-9]/.test(pw) && !/[^A-Za-z0-9]/.test(pw)) {
    return "รหัสผ่านต้องมีตัวเลขหรือสัญลักษณ์อย่างน้อย 1 ตัว";
  }
  return null;
}

export default function RegisterPage() {
  const [orgs, setOrgs] = useState<Org[]>([]);
  const [orgSearch, setOrgSearch] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [showPw2, setShowPw2] = useState(false);
  const [phone, setPhone] = useState("");
  const [profession, setProfession] = useState("");
  const [registrationType, setRegistrationType] = useState<"trial" | "interested">(
    "interested"
  );
  const [companyMode, setCompanyMode] = useState<"existing" | "new">("existing");
  const [organizationId, setOrganizationId] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [orgRole, setOrgRole] = useState("member");
  const [productInterest, setProductInterest] = useState("");
  const [contactChannel, setContactChannel] = useState<"email" | "line">("email");
  const [contactValue, setContactValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    supabase
      .from("organizations")
      .select("id, name")
      .order("name")
      .then(({ data }) => {
        if (data) setOrgs(data as Org[]);
      });
  }, []);

  const filteredOrgs = useMemo(() => {
    const q = orgSearch.trim().toLowerCase();
    if (!q) return orgs;
    return orgs.filter((o) => o.name.toLowerCase().includes(q));
  }, [orgs, orgSearch]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const pwErr = validatePassword(password);
    if (pwErr) {
      setError(pwErr);
      setLoading(false);
      return;
    }
    if (password !== confirmPassword) {
      setError("รหัสผ่านไม่ตรงกัน — กดไอคอนตาเพื่อตรวจสอบ");
      setLoading(false);
      return;
    }
    if (!profession) {
      setError("กรุณาเลือกอาชีพ");
      setLoading(false);
      return;
    }

    const resolvedCompany =
      companyMode === "existing"
        ? orgs.find((o) => o.id === organizationId)?.name || ""
        : companyName.trim();

    if (companyMode === "existing" && !organizationId) {
      setError("กรุณาเลือกบริษัท หรือสลับไประบุชื่อใหม่");
      setLoading(false);
      return;
    }
    if (companyMode === "new" && !companyName.trim()) {
      setError("กรุณากรอกชื่อบริษัท");
      setLoading(false);
      return;
    }

    if (registrationType === "interested") {
      if (!productInterest) {
        setError("กรุณาเลือกผลิตภัณฑ์ที่สนใจ");
        setLoading(false);
        return;
      }
      if (!contactValue.trim()) {
        setError("กรุณาระบุช่องทางติดต่อกลับ");
        setLoading(false);
        return;
      }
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
      const msg = signUpError.message.toLowerCase();
      if (
        msg.includes("already") ||
        msg.includes("registered") ||
        msg.includes("exists") ||
        msg.includes("user already")
      ) {
        setError("ไม่สามารถสมัครได้ เนื่องจากบัญชีนี้เป็นผู้ใช้งานแล้ว");
      } else {
        setError(signUpError.message);
      }
      setLoading(false);
      return;
    }

    // Supabase บางโหมด: อีเมลซ้ำแต่ไม่ error ชัด — ตรวจจาก identities ว่าง
    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      setError("ไม่สามารถสมัครได้ เนื่องจากบัญชีนี้เป็นผู้ใช้งานแล้ว");
      setLoading(false);
      return;
    }

    const userId = data.user?.id || null;
    if (!userId) {
      setError("ไม่สามารถสมัครได้ เนื่องจากบัญชีนี้อาจเป็นผู้ใช้งานแล้ว");
      setLoading(false);
      return;
    }

    const { error: reqErr } = await supabase.from("registration_requests").insert({
      user_id: userId,
      email,
      full_name: fullName,
      phone: phone || null,
      profession,
      registration_type: registrationType,
      company_name: resolvedCompany || null,
      organization_id: companyMode === "existing" ? organizationId : null,
      org_role: orgRole,
      product_interest:
        registrationType === "interested" ? productInterest : null,
      contact_channel:
        registrationType === "interested" ? contactChannel : null,
      contact_value:
        registrationType === "interested" ? contactValue.trim() : null,
      status: "pending",
    });

    if (reqErr) {
      const m = reqErr.message.toLowerCase();
      if (m.includes("foreign key") || m.includes("duplicate") || m.includes("unique")) {
        setError("ไม่สามารถสมัครได้ เนื่องจากบัญชีนี้เป็นผู้ใช้งานแล้ว");
      } else {
        setError("สมัครบัญชีแล้ว แต่บันทึกคำขอไม่สำเร็จ: " + reqErr.message);
      }
      setLoading(false);
      return;
    }

    await supabase.from("profiles").upsert(
      {
        id: userId,
        email,
        full_name: fullName,
        phone: phone || null,
        company_name: resolvedCompany || null,
        profession,
        registration_type: registrationType,
        role: "user",
        plan: "free",
        status: "pending",
      },
      { onConflict: "id" }
    );

    setSuccess(true);
    setLoading(false);
  };

  if (success) {
    const isTrial = registrationType === "trial";
    return (
      <div className="min-h-screen flex items-center justify-center px-4 bg-[#0B0F1A]">
        <div className="w-full max-w-md text-center">
          <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-8">
            <h2 className="text-xl font-bold text-white mb-3">
              {isTrial ? "ส่งคำขอทดลองใช้งานแล้ว" : "ขอบคุณที่สนใจผลิตภัณฑ์ของเรา"}
            </h2>
            <p className="text-slate-400 text-sm leading-relaxed mb-6">
              {isTrial ? (
                <>
                  ระบบได้รับข้อมูลแล้ว แอดมินจะตรวจสอบก่อนเปิดใช้งาน
                  <br />
                  หลังอนุมัติจะได้อายุทดลอง 14 วัน
                </>
              ) : (
                <>
                  ทางบริษัทจะจัดส่งใบเสนอราคา / ติดต่อกลับอย่างรวดเร็ว
                  <br />
                  ขอขอบคุณที่ให้ความสนใจผลิตภัณฑ์ของเรา
                </>
              )}
            </p>
            <Link
              href="/login"
              className="inline-block px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-medium"
            >
              ไปหน้าเข้าสู่ระบบ
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const inputCls =
    "w-full px-4 py-3 rounded-xl bg-[#0B0F1A] border border-white/10 text-white focus:border-blue-500 focus:outline-none";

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
          <h1 className="text-2xl font-bold text-white">สมัครใช้งาน</h1>
          <p className="text-slate-400 mt-2 text-sm">
            สมาชิกเดิมที่ต้องการต่ออายุ{" "}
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
              onChange={(e) =>
                setRegistrationType(e.target.value as "trial" | "interested")
              }
              className={inputCls}
            >
              <option value="interested">สนใจโปรแกรม (ขอใบเสนอราคา / ติดต่อ)</option>
              <option value="trial">ทดลองใช้งาน (14 วัน หลังอนุมัติ)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm text-slate-300 mb-1">ชื่อ-นามสกุล *</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              className={inputCls}
            />
          </div>

          <div>
            <label className="block text-sm text-slate-300 mb-1">อีเมล *</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className={inputCls}
            />
          </div>

          <div>
            <label className="block text-sm text-slate-300 mb-1">รหัสผ่าน *</label>
            <div className="relative">
              <input
                type={showPw ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
                className={inputCls + " pr-12"}
                placeholder="อย่างน้อย 8 ตัว มีตัวอักษร และตัวเลข/สัญลักษณ์"
              />
              <button
                type="button"
                onClick={() => setShowPw((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                tabIndex={-1}
              >
                {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              อย่างน้อย 8 ตัว · มีตัวอักษร · มีตัวเลขหรือสัญลักษณ์ · ตัวพิมพ์เล็ก/ใหญ่ต่างกัน
            </p>
          </div>

          <div>
            <label className="block text-sm text-slate-300 mb-1">ยืนยันรหัสผ่าน *</label>
            <div className="relative">
              <input
                type={showPw2 ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={8}
                className={inputCls + " pr-12"}
              />
              <button
                type="button"
                onClick={() => setShowPw2((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                tabIndex={-1}
              >
                {showPw2 ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {confirmPassword && password !== confirmPassword && (
              <p className="text-xs text-red-400 mt-1">รหัสผ่านยังไม่ตรงกัน</p>
            )}
          </div>

          <div>
            <label className="block text-sm text-slate-300 mb-1">อาชีพ *</label>
            <select
              value={profession}
              onChange={(e) => setProfession(e.target.value)}
              required
              className={inputCls}
            >
              <option value="">-- เลือกอาชีพ --</option>
              {PROFESSIONS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="block text-sm text-slate-300">บริษัท / องค์กร *</label>
            <div className="flex gap-3 text-sm">
              <label className="flex items-center gap-2 text-slate-300">
                <input
                  type="radio"
                  checked={companyMode === "existing"}
                  onChange={() => setCompanyMode("existing")}
                />
                เลือกจากที่มีในระบบ
              </label>
              <label className="flex items-center gap-2 text-slate-300">
                <input
                  type="radio"
                  checked={companyMode === "new"}
                  onChange={() => setCompanyMode("new")}
                />
                ระบุชื่อใหม่
              </label>
            </div>
            {companyMode === "existing" ? (
              <div className="space-y-2">
                <input
                  type="search"
                  value={orgSearch}
                  onChange={(e) => setOrgSearch(e.target.value)}
                  placeholder="พิมพ์ค้นหาชื่อบริษัท..."
                  className={inputCls}
                />
                <select
                  value={organizationId}
                  onChange={(e) => setOrganizationId(e.target.value)}
                  className={inputCls}
                  size={Math.min(6, Math.max(3, filteredOrgs.length + 1))}
                >
                  <option value="">-- เลือกบริษัท --</option>
                  {filteredOrgs.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.name}
                    </option>
                  ))}
                </select>
                {filteredOrgs.length === 0 && (
                  <p className="text-xs text-amber-400">ไม่พบบริษัทที่ตรงคำค้น</p>
                )}
              </div>
            ) : (
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="ชื่อบริษัท / หน่วยงาน"
                className={inputCls}
              />
            )}
          </div>

          <div>
            <label className="block text-sm text-slate-300 mb-1">บทบาทในบริษัท</label>
            <select
              value={orgRole}
              onChange={(e) => setOrgRole(e.target.value)}
              className={inputCls}
            >
              {ORG_ROLES.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm text-slate-300 mb-1">เบอร์โทร</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={inputCls}
            />
          </div>

          {registrationType === "interested" && (
            <div className="space-y-4 rounded-xl border border-blue-500/20 bg-blue-500/5 p-4">
              <div>
                <label className="block text-sm text-slate-300 mb-1">ผลิตภัณฑ์ที่สนใจ *</label>
                <select
                  value={productInterest}
                  onChange={(e) => setProductInterest(e.target.value)}
                  className={inputCls}
                >
                  <option value="">-- เลือก --</option>
                  {PRODUCTS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm text-slate-300 mb-1">สะดวกให้ติดต่อกลับทาง *</label>
                <div className="flex gap-4 mb-2 text-sm text-slate-300">
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      checked={contactChannel === "email"}
                      onChange={() => setContactChannel("email")}
                    />
                    Email
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      checked={contactChannel === "line"}
                      onChange={() => setContactChannel("line")}
                    />
                    Line
                  </label>
                </div>
                <input
                  type="text"
                  value={contactValue}
                  onChange={(e) => setContactValue(e.target.value)}
                  placeholder={
                    contactChannel === "line"
                      ? "Line ID หรือเบอร์ที่ผูก Line"
                      : "อีเมลสำหรับติดต่อกลับ"
                  }
                  className={inputCls}
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-500 to-violet-600 font-medium text-white disabled:opacity-50"
          >
            {loading ? "กำลังส่ง..." : "ส่งใบสมัคร"}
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
