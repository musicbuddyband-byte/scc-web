"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  MessageCircle,
  Mail,
  Send,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function ContactPage() {
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, message, email }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง");
        setLoading(false);
        return;
      }

      setSuccess(true);
      setSubject("");
      setMessage("");
      setEmail("");
    } catch (err) {
      setError("เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0F1A] text-white">
      <Navbar />

      <section className="pt-28 pb-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="text-center mb-14">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-3xl sm:text-4xl font-bold mb-4"
            >
              ติดต่อเรา / แจ้งปัญหา
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-slate-400 text-lg max-w-xl mx-auto"
            >
              มีคำถามหรือพบปัญหาในการใช้งาน? ติดต่อเราได้หลายช่องทาง
            </motion.p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
            {/* Left: Contact channels */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 }}
              className="lg:col-span-2 space-y-5"
            >
              {/* Line OA */}
              <a
                href="https://line.me/R/ti/p/@yourlineoa"
                target="_blank"
                rel="noopener noreferrer"
                className="block p-6 rounded-2xl bg-white/[0.03] border border-white/5 hover:border-green-500/30 hover:bg-white/[0.05] transition group"
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-green-500/15 flex items-center justify-center shrink-0 group-hover:bg-green-500/25 transition">
                    <MessageCircle className="text-green-400" size={22} />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">Line Official Account</h3>
                    <p className="text-sm text-slate-400 leading-relaxed">
                      แชทสอบถามหรือแจ้งปัญหาได้ตลอดเวลา
                      ทีมงานจะตอบกลับโดยเร็วที่สุด
                    </p>
                    <span className="inline-block mt-3 text-sm text-green-400 font-medium">
                      เปิดแชท Line →
                    </span>
                  </div>
                </div>
              </a>

              {/* Email */}
              <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/5">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-blue-500/15 flex items-center justify-center shrink-0">
                    <Mail className="text-blue-400" size={22} />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">อีเมล</h3>
                    <p className="text-sm text-slate-400 mb-2">
                      สำหรับเรื่องทั่วไปหรือเอกสาร
                    </p>
                    <a
                      href="mailto:support@smartcostcode.com"
                      className="text-sm text-blue-400 hover:underline"
                    >
                      support@smartcostcode.com
                    </a>
                  </div>
                </div>
              </div>

              {/* Tip */}
              <div className="p-5 rounded-2xl bg-amber-500/5 border border-amber-500/10">
                <p className="text-sm text-amber-200/80 leading-relaxed">
                  <strong className="text-amber-300">เคล็ดลับ:</strong>{" "}
                  หากแจ้งปัญหาโปรแกรม กรุณาบอกเวอร์ชันที่ใช้งาน
                  ขั้นตอนที่เกิดปัญหา และภาพหน้าจอ (ถ้ามี)
                  จะช่วยให้เราแก้ปัญหาได้เร็วขึ้น
                </p>
              </div>
            </motion.div>

            {/* Right: Ticket form */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="lg:col-span-3"
            >
              <div className="p-7 sm:p-8 rounded-2xl bg-white/[0.03] border border-white/5">
                {success ? (
                  <div className="text-center py-10">
                    <div className="w-16 h-16 rounded-full bg-emerald-500/15 flex items-center justify-center mx-auto mb-5">
                      <CheckCircle2 className="text-emerald-400" size={32} />
                    </div>
                    <h3 className="text-xl font-semibold mb-2">
                      ส่งเรื่องเรียบร้อยแล้ว
                    </h3>
                    <p className="text-slate-400 mb-6">
                      ทีมงานได้รับเรื่องของคุณแล้ว จะติดต่อกลับโดยเร็วที่สุด
                    </p>
                    <button
                      onClick={() => setSuccess(false)}
                      className="text-sm text-blue-400 hover:underline"
                    >
                      แจ้งปัญหาเพิ่มเติม
                    </button>
                  </div>
                ) : (
                  <>
                    <h2 className="text-xl font-semibold mb-1">
                      แจ้งปัญหาโปรแกรม
                    </h2>
                    <p className="text-sm text-slate-400 mb-6">
                      กรอกแบบฟอร์มด้านล่าง เราจะบันทึกและติดตามให้
                    </p>

                    <form onSubmit={handleSubmit} className="space-y-5">
                      {error && (
                        <div className="flex items-start gap-3 bg-red-500/10 border border-red-500/30 text-red-300 text-sm rounded-xl px-4 py-3">
                          <AlertCircle size={18} className="shrink-0 mt-0.5" />
                          <span>{error}</span>
                        </div>
                      )}

                      <div>
                        <label className="block text-sm font-medium mb-2">
                          อีเมลติดต่อกลับ{" "}
                          <span className="text-slate-500">(ถ้ายังไม่ login)</span>
                        </label>
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="w-full px-4 py-3 rounded-xl bg-[#0B0F1A] border border-white/10 focus:border-blue-500 focus:outline-none transition text-sm"
                          placeholder="you@example.com"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-2">
                          หัวข้อ <span className="text-red-400">*</span>
                        </label>
                        <input
                          type="text"
                          value={subject}
                          onChange={(e) => setSubject(e.target.value)}
                          required
                          className="w-full px-4 py-3 rounded-xl bg-[#0B0F1A] border border-white/10 focus:border-blue-500 focus:outline-none transition text-sm"
                          placeholder="เช่น ไม่สามารถ Export PDF ได้"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-2">
                          รายละเอียดปัญหา <span className="text-red-400">*</span>
                        </label>
                        <textarea
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          required
                          rows={5}
                          className="w-full px-4 py-3 rounded-xl bg-[#0B0F1A] border border-white/10 focus:border-blue-500 focus:outline-none transition text-sm resize-none"
                          placeholder="อธิบายขั้นตอนที่เกิดปัญหา สิ่งที่คาดหวัง และสิ่งที่เกิดขึ้นจริง..."
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={loading}
                        className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-gradient-to-r from-blue-500 to-violet-600 hover:from-blue-400 hover:to-violet-500 font-medium transition disabled:opacity-50 shadow-lg shadow-blue-500/20"
                      >
                        {loading ? (
                          "กำลังส่ง..."
                        ) : (
                          <>
                            <Send size={17} />
                            ส่งเรื่อง
                          </>
                        )}
                      </button>
                    </form>
                  </>
                )}
              </div>
            </motion.div>
          </div>

          {/* Back link */}
          <div className="mt-10 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition"
            >
              <ArrowLeft size={16} />
              กลับหน้าแรก
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
