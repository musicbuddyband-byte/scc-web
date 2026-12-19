"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Building2,
  Home,
  Layout,
  Zap,
  Droplets,
  FileSpreadsheet,
  ArrowRight,
  CheckCircle2,
  Monitor,
  Smartphone,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const features = [
  {
    icon: Building2,
    title: "งานโครงสร้าง",
    desc: "ฐานราก เสา คาน พื้น บันได — ถอดปริมาณส่ง BOQ",
    color: "from-blue-500 to-cyan-500",
  },
  {
    icon: Home,
    title: "งานหลังคา",
    desc: "โครงหลังคา วัสดุมุง งานประกอบ",
    color: "from-violet-500 to-purple-500",
  },
  {
    icon: Layout,
    title: "งานสถาปัตยกรรม",
    desc: "ประตู หน้าต่าง ผนัง พื้นฝ้า บันได",
    color: "from-indigo-500 to-blue-500",
  },
  {
    icon: Zap,
    title: "งานไฟฟ้า",
    desc: "จุดไฟ ท่อร้อยสาย สาย ตู้เมน",
    color: "from-amber-500 to-orange-500",
  },
  {
    icon: Droplets,
    title: "งานประปา-สุขาภิบาล",
    desc: "สุขภัณฑ์ ท่อน้ำดี น้ำเสีย ข้อต่อ ถัง",
    color: "from-emerald-500 to-teal-500",
  },
  {
    icon: FileSpreadsheet,
    title: "สรุป BOQ",
    desc: "รวมทุกหมวด วัสดุ ค่าแรง ส่งออก Excel / PDF",
    color: "from-rose-500 to-pink-500",
  },
];

const steps = [
  {
    step: "01",
    title: "สมัครสมาชิก",
    desc: "สร้างบัญชีฟรี ใช้เวลาไม่ถึง 1 นาที",
  },
  {
    step: "02",
    title: "สร้างโปรเจกต์",
    desc: "ตั้งชื่อโปรเจกต์และเลือกหมวดงานที่ต้องการ",
  },
  {
    step: "03",
    title: "ถอดปริมาณ",
    desc: "กรอกข้อมูลตามหมวด ระบบคำนวณให้อัตโนมัติ",
  },
  {
    step: "04",
    title: "สรุปและส่งออก",
    desc: "ดูสรุป BOQ แล้ว Export เป็น Excel หรือ PDF",
  },
];

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.5, ease: "easeOut" },
  }),
};

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#0B0F1A] text-white overflow-x-hidden">
      <Navbar />

      {/* ========== HERO ========== */}
      <section className="relative pt-32 pb-24 overflow-hidden">
        {/* Background effects */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-blue-600/10 rounded-full blur-[120px]" />
          <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-violet-600/10 rounded-full blur-[100px]" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/10 bg-white/5 text-sm text-slate-300 mb-8"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              ใช้งานได้ทั้ง PC และ Android
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.15] mb-6"
            >
              ระบบประมาณราคา{" "}
              <span className="bg-gradient-to-r from-blue-400 via-violet-400 to-purple-400 bg-clip-text text-transparent">
                BOQ
              </span>
              <br />
              สำหรับงานก่อสร้าง
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-lg sm:text-xl text-slate-400 mb-10 max-w-2xl mx-auto leading-relaxed"
            >
              ถอดปริมาณงานโครงสร้าง หลังคา สถาปัตยกรรม ไฟฟ้า
              ประปา-สุขาภิบาล แล้วสรุปเป็น Bill of Quantities
              พร้อมส่งออก Excel และ PDF ได้ทันที
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex flex-col sm:flex-row gap-4 justify-center"
            >
              <Link
                href="/register"
                className="group inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-2xl bg-gradient-to-r from-blue-500 to-violet-600 hover:from-blue-400 hover:to-violet-500 font-medium transition shadow-xl shadow-blue-500/25"
              >
                เริ่มใช้งานฟรี
                <ArrowRight
                  size={18}
                  className="group-hover:translate-x-1 transition-transform"
                />
              </Link>
              <Link
                href="/pricing"
                className="inline-flex items-center justify-center px-8 py-3.5 rounded-2xl border border-white/10 hover:bg-white/5 font-medium transition"
              >
                ดูแพ็กเกจราคา
              </Link>
            </motion.div>

            {/* Platform badges */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="mt-12 flex items-center justify-center gap-6 text-sm text-slate-500"
            >
              <div className="flex items-center gap-2">
                <Monitor size={16} />
                <span>PC / Laptop</span>
              </div>
              <div className="w-1 h-1 rounded-full bg-slate-600" />
              <div className="flex items-center gap-2">
                <Smartphone size={16} />
                <span>Android</span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ========== FEATURES ========== */}
      <section id="features" className="py-24 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              ครบทุกหมวดงานก่อสร้าง
            </h2>
            <p className="text-slate-400 text-lg max-w-xl mx-auto">
              เลือกหมวดที่ต้องการ ถอดปริมาณ แล้วระบบจะสรุป BOQ ให้โดยอัตโนมัติ
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((item, i) => (
              <motion.div
                key={item.title}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-50px" }}
                variants={fadeUp}
                className="group relative p-6 rounded-2xl bg-white/[0.03] border border-white/5 hover:border-white/10 hover:bg-white/[0.05] transition-all duration-300"
              >
                <div
                  className={`w-11 h-11 rounded-xl bg-gradient-to-br ${item.color} flex items-center justify-center mb-4 shadow-lg`}
                >
                  <item.icon size={20} className="text-white" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{item.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  {item.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ========== HOW IT WORKS ========== */}
      <section id="how-it-works" className="py-24 relative">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-0 w-[400px] h-[400px] bg-violet-600/5 rounded-full blur-[100px]" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              ใช้งานง่ายเพียง 4 ขั้นตอน
            </h2>
            <p className="text-slate-400 text-lg">
              จากสมัครสมาชิกจนถึงส่งออก BOQ ใช้เวลาไม่นาน
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((item, i) => (
              <motion.div
                key={item.step}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-50px" }}
                variants={fadeUp}
                className="relative p-6 rounded-2xl bg-white/[0.03] border border-white/5"
              >
                <div className="text-4xl font-bold text-white/10 mb-4">
                  {item.step}
                </div>
                <h3 className="font-semibold text-lg mb-2">{item.title}</h3>
                <p className="text-sm text-slate-400">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ========== HIGHLIGHTS ========== */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-white/5 bg-gradient-to-br from-blue-600/10 via-transparent to-violet-600/10 p-10 sm:p-14">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl sm:text-4xl font-bold mb-6">
                  ทำไมต้อง Smart Cost Code?
                </h2>
                <ul className="space-y-4">
                  {[
                    "ถอดปริมาณได้ครบทุกหมวดงานก่อสร้าง",
                    "สรุป BOQ อัตโนมัติ พร้อมวัสดุและค่าแรง",
                    "ส่งออก Excel / PDF ได้ทันที",
                    "ใช้งานได้ทั้งคอมพิวเตอร์และมือถือ Android",
                    "รองรับหลายโปรเจกต์ในบัญชีเดียว",
                    "มีทีม Support ผ่าน Line Official",
                  ].map((text) => (
                    <li key={text} className="flex items-start gap-3">
                      <CheckCircle2
                        size={20}
                        className="text-emerald-400 shrink-0 mt-0.5"
                      />
                      <span className="text-slate-300">{text}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex justify-center">
                <div className="relative w-full max-w-sm">
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 to-violet-500/20 rounded-3xl blur-2xl" />
                  <div className="relative rounded-3xl border border-white/10 bg-[#111827] p-8 space-y-4">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center font-bold text-sm">
                        SCC
                      </div>
                      <div>
                        <div className="font-semibold">Smart Cost Code</div>
                        <div className="text-xs text-slate-400">
                          ประมาณราคา BOQ
                        </div>
                      </div>
                    </div>
                    {[
                      { label: "โครงสร้าง", value: "ready" },
                      { label: "หลังคา", value: "ready" },
                      { label: "ไฟฟ้า", value: "ready" },
                      { label: "สรุป BOQ", value: "ready" },
                    ].map((row) => (
                      <div
                        key={row.label}
                        className="flex items-center justify-between py-2.5 px-4 rounded-xl bg-white/5"
                      >
                        <span className="text-sm text-slate-300">
                          {row.label}
                        </span>
                        <span className="text-xs text-emerald-400 font-medium">
                          พร้อมใช้
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========== CTA ========== */}
      <section className="py-24">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            พร้อมเริ่มประมาณราคาแล้วหรือยัง?
          </h2>
          <p className="text-slate-400 text-lg mb-8">
            สมัครสมาชิกฟรี ใช้งานได้ทันที ไม่ต้องติดตั้งโปรแกรม
          </p>
          <Link
            href="/register"
            className="group inline-flex items-center gap-2 px-10 py-4 rounded-2xl bg-gradient-to-r from-blue-500 to-violet-600 hover:from-blue-400 hover:to-violet-500 font-medium transition shadow-xl shadow-blue-500/25 text-lg"
          >
            สมัครสมาชิกฟรี
            <ArrowRight
              size={20}
              className="group-hover:translate-x-1 transition-transform"
            />
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
