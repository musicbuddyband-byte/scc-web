"use client";

import { useState, type ReactElement } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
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
  Wallet,
  Users,
  ClipboardList,
  Package,
  CalendarClock,
  BarChart3,
  CloudSun,
  Wrench,
  ShieldCheck,
  Layers,
  Timer,
  HardHat,
  Calculator,
  Briefcase,
  Sparkles,
  Fingerprint,
  BadgeCheck,
  BookOpen,
  Handshake,
  TrendingDown,
  AlertTriangle,
  Clock,
  Target,
  CircleDollarSign,
  UserCog,
  Eye,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const pillars = [
  {
    icon: FileSpreadsheet,
    title: "ประมาณราคา & BOQ",
    desc: "ถอดปริมาณงาน ครบทุกหมวด ราคาเคลื่อนไหวเรียลทาร์ม — เชื่อมโยงข้อมูลกับทุกตำแหน่งงานบริหาร — เปรียบเทียบงานจริง VS BOQ ขณะก่อสร้าง — รู้กำไร · ขาดทุนทันที !! ไม่ต้องรอปิดโครงการ",
  },
  {
    icon: ClipboardList,
    title: "คุมงานหน้าไซต์",
    desc: "แผนงานเป็นขั้น · วางแผนการจัดซื้อ · ผลข้อมูลอัพเดทตลอดเวลา · ไม่ต้องไปหน้างานก็เห็นความเคลื่อนไหว · แผนงานประจำวัน · รายงานต่อวัน ไม่ต้องพิมพ์ให้เหนื่อย แค่สั่ง พิมพ์ ก็ได้รายราย · รายงานเหตุการณ์หน้างาน เห็นข้อมูลทันที · แก้ไขได้ทันเวลา",
  },
  {
    icon: Package,
    title: "สโตร์วัสดุ & เครื่องมือ",
    desc: "สั่งซื้อ จอง ยืม คืน โยกย้าย เบิกใช้ — สมุดเข้า–ออก คงเหลือ เทียบ BOQ  · รู้ทุกอย่างก่อนที่จะสาย",
  },
  {
    icon: Users,
    title: "คน & เวลา",
    desc: "เข้างานหลายไซต์ · ผูกงาน · ค่าแรง · ลา · ส่งบัญชีองค์กร · ไม่ต้องรอสิ้นเดือนค่อยรวบรวมบัตรตอกเวลา",
  },
  {
    icon: Wallet,
    title: "เงิน & Cash Flow",
    desc: "เช็ค รายรับ–รายจ่าย วางแผนรับ / จ่าย งวดงาน จัดสรร งบประมาณเทียบ BOQ · รู้กล่วงหน้าก่อนเงินขาด · เตือนก่อน 7 วัน · ไม่ต้องรอสิ้นเดือนค่อยปิดบัญชี",
  },
  {
    icon: BarChart3,
    title: "ภาพรวมองค์กร",
    desc: "ทุกโปรเจกต์ในบริษัท ดูผลประกอบการได้พร้อมกัน · ผลงานบุคคล · เหตุการณ์ · เครื่องมือกลาง · พิมพ์รายงาน · นัดประชุมบอร์ด แค่เปิดซอฟแวร์ ก็เห็นรายงาน ไม่ต้องจัดเตรียมเอกสาร",
  },
];

const highlights = [
  {
    badge: "ภาพรวมโครงการ",
    title: "เห็นทั้งบริษัทในหน้าเดียว",
    desc: "คืบหน้า งานล่าช้า รายรับ–รายจ่าย วัสดุเหลือ ผลงานรายคน และเหตุการณ์หน้างาน — พร้อมพิมพ์ PDF ประชุมบอร์ด",
    points: ["กรองรายเดือน / ปี / ช่วงวันที่", "ผลงานบุคคลเทียบแผน", "เหตุการณ์จัดกลุ่มตามประเภท"],
    mock: "overview" as const,
  },
  {
    badge: "เข้างาน & ทีม",
    title: "บันทึกเข้างานจริง ไม่โกงเวลา",
    desc: "พนักงานเห็นของตัวเอง · เลือกหลายไซต์ · ผูก To-do · แอดมินแก้ได้ · สรุปค่าแรงส่งบัญชี",
    points: ["เข้า–ออกงานตามเวลาจริง", "หารค่าแรงหลายโปรเจกต์", "งานของฉัน ส่งงานแนบรูป"],
    mock: "attendance" as const,
  },
  {
    badge: "แผนงาน & ติดตาม",
    title: "แกนต์ · ปฏิทิน · รายงานวัน",
    desc: "แผนทำงานเป็นขั้น แผนตรวจ ปฏิทินเดือน/แกนต์ รายงานประจำวันต้นสายปลายเหตุ — พิมพ์ PDF ได้",
    points: ["ติ๊กขั้นงานพร้อมวันและผู้ทำ", "รายงานวันเลือกหมวดที่แสดง", "งานเพิ่มเติม / ปัญหา / สภาพอากาศ"],
    mock: "tasks" as const,
  },
  {
    badge: "เงิน & เซอร์วิส",
    title: "Cash Flow + นัดซ่อมหลังส่งมอบ",
    desc: "วางแผนรับ–จ่าย ไฮไลต์เสี่ยงสภาพคล่อง · ตรวจรับก่อนส่งมอบ · สเปควัสดุ · ปฏิทินเซอร์วิส",
    points: ["เตือนเงินไม่พอใน 7 วัน", "แจ้งเตือนนัดเข้าซ่อม", "สเปค / แบบ / As-built เก็บในโครงการ"],
    mock: "finance" as const,
  },
];

/** ตำแหน่งงาน × เครื่องมือแอป — จุดขายองค์กร */
const rolePlaybooks = [
  {
    id: "engineer",
    label: "วิศวกร / สถาปนิก",
    short: "วางแผน · ปริมาณ · คุณภาพ",
    icon: HardHat,
    accent: "from-sky-500 to-cyan-500",
    ring: "ring-sky-500/40",
    bg: "bg-sky-500/10",
    text: "text-sky-300",
    border: "border-sky-500/30",
    summary:
      "จากแบบและมาตรฐานต้นทุน → ถอด BOQ → คุมไซต์ → ตรวจรับ → ติดตามซ่อม — ตัวเลขชุดเดียวทั้งสายงาน",
    items: [
      {
        title: "วางแผนงาน",
        benefit:
          "แตกงานเป็นขั้น / แผนตรวจ ผูกผู้รับผิดชอบและวันกำหนด — ทีมไม่ต้องเดาลำดับงาน",
      },
      {
        title: "ถอดปริมาณงาน",
        benefit:
          "โครงสร้าง หลังคา สถาปัตย์ ไฟฟ้า สุขา เข้า BOQ รวม — ลดพลาดจาก Excel คนละไฟล์",
      },
      {
        title: "ควบคุมหน้างาน",
        benefit:
          "สถานะ % · ล่าช้า · หลักฐานรูป เห็นแบบเรียลไทม์ หัวหน้ากับวิศวกรคุยจากข้อมูลชุดเดียว",
      },
      {
        title: "ตรวจรับบ้านก่อนส่งมอบ",
        benefit:
          "เช็กลิสต์ผ่าน/ไม่ผ่าน แนบรูป จุดแก้ชัด — พิมพ์รายงานส่งมอบมืออาชีพ",
      },
      {
        title: "ติดตามงานซ่อมแซม",
        benefit:
          "แจ้งซ่อม + นัดเซอร์วิสหลังส่งมอบ ครบรอบ ไม่หายในแชท",
      },
      {
        title: "สร้าง Report",
        benefit:
          "รายงานวัน / สัปดาห์ / เหตุการณ์ / ผลงานคน — พร้อมประชุมและเก็บหลักฐาน",
      },
      {
        title: "ออกแบบต้นทุนราคา",
        benefit:
          "มาตรฐานบริษัท (STD) + คลังวัสดุองค์กร ใช้ซ้ำทุกโปรเจกต์ คิดราคาเป็นระบบ",
      },
      {
        title: "ออกแบบงวดงาน",
        benefit:
          "งวดรับเงินผูกความคืบหน้างาน — รู้ว่างวดไหนเบิกได้เมื่องานครบ %",
      },
    ],
  },
  {
    id: "foreman",
    label: "โฟร์แมน / หัวหน้างาน",
    short: "ลงมือหน้าไซต์ทุกวัน",
    icon: ClipboardList,
    accent: "from-amber-500 to-orange-500",
    ring: "ring-amber-500/40",
    bg: "bg-amber-500/10",
    text: "text-amber-300",
    border: "border-amber-500/30",
    summary:
      "งานรายวัน คน วัสดุ ปัญหา — จบในมือถือ ไม่ต้องวิ่งถามหลายกลุ่มไลน์",
    items: [
      {
        title: "ติดตามงานรายวัน",
        benefit:
          "To-do / แผนขั้น อัปเดต % และส่งงานแนบรูป — สำนักงานเห็นทันที",
      },
      {
        title: "จัดการคนงาน · ลงเวลา",
        benefit:
          "เข้า–ออกงานตามเวลาจริง หลายไซต์ในวันเดียว — ลดการลงเวลาแทนกัน",
      },
      {
        title: "จัดการวัสดุ & เครื่องมือ",
        benefit:
          "รับ เบิก ยืม คืน โยกย้าย มีเส้นทาง A→B และคงเหลือหน้างาน",
      },
      {
        title: "วางแผนสั่งซื้อวัสดุล่วงหน้า",
        benefit:
          "คำสั่งสั่งจอง + วันส่งของ ทีมบัญชี/ธุรการจัดซื้อตามแผน ไม่กระชั้น",
      },
      {
        title: "ควบคุมการใช้วัสดุ",
        benefit:
          "เบิกใช้ตัดสต็อก เทียบ BOQ — เห็นสั่งเกิน / ใช้เกิน ก่อนจบงวด",
      },
      {
        title: "รู้ปริมาณวัสดุเรียลไทม์",
        benefit:
          "สมุดเข้า–ออก + คงเหลือ ไม่ต้องนับของตอนเย็นทุกวัน",
      },
      {
        title: "แจ้งปัญหาหน้างาน",
        benefit:
          "เหตุการณ์ + รูป + ประเภท (แก้ / อากาศ / ShopDrawing) เก็บเป็นประวัติโครงการ",
      },
      {
        title: "แผนงานเฉพาะตัว + ผลงานสะสม",
        benefit:
          "งานของฉัน + ตารางผลงานบุคคล — รู้ว่าทำอะไรสำเร็จ ล่าช้า เร็วกว่าแผน",
      },
    ],
  },
  {
    id: "admin",
    label: "ธุรการ / บัญชี",
    short: "เงิน · ของ · เอกสาร · เงินเดือน",
    icon: Calculator,
    accent: "from-violet-500 to-fuchsia-500",
    ring: "ring-violet-500/40",
    bg: "bg-violet-500/10",
    text: "text-violet-300",
    border: "border-violet-500/30",
    summary:
      "เอกสารและตัวเงินวิ่งตามสถานะงานจริง — ไม่ต้องไล่บิลจากรูปในแชท",
    items: [
      {
        title: "ติดตามรายรับ–รายจ่าย",
        benefit:
          "แยกประเภท แผนรับ/จ่าย งวด — ปิดยอดเมื่อกดรับแล้ว/จ่ายแล้วเท่านั้น",
      },
      {
        title: "สั่งของง่าย · รู้สถานะรับ–ส่ง",
        benefit:
          "คำสั่งวัสดุ → หน้างานรับของ → เข้ารายจ่ายอัตโนมัติ กันบิลซ้ำ",
      },
      {
        title: "บันทึกบิล รูป ใบเสร็จ",
        benefit:
          "หลักฐานติดรายการเงินและคลัง ตรวจย้อนหลังได้",
      },
      {
        title: "เปรียบเทียบต้นทุน / BOQ",
        benefit:
          "จำนวนและเงิน: คิดไว้ · สั่ง · ใช้จริง · เหลือ · กำไร–ขาดทุนต่อแท็ก",
      },
      {
        title: "จัดการเวลาทำงาน & เงินเดือน",
        benefit:
          "สรุปเข้างานหลายไซต์ งวดจ่าย อนุมัติ จ่ายแล้ว+สลิป — ส่งเข้าบัญชีโครงการ",
      },
      {
        title: "เอกสารสเปควัสดุ",
        benefit:
          "รหัสสี กระเบื้อง ล็อต ร้าน รับประกัน — ตอนซ่อม/สั่งซ้ำไม่ต้องเดา",
      },
      {
        title: "งวดงาน",
        benefit:
          "ผูกงวดกับความคืบหน้า วางบิลตรงงวดที่งานถึงเป้า",
      },
      {
        title: "ตารางผลงาน",
        benefit:
          "ดูผลงานคน/ทีมประกอบการจ่ายและประเมิน ไม่ใช้แต่ปากเปล่า",
      },
    ],
  },
  {
    id: "executive",
    label: "ผู้บริหาร",
    short: "ภาพรวม · กลยุทธ์ · ความเสี่ยง",
    icon: Briefcase,
    accent: "from-emerald-500 to-teal-500",
    ring: "ring-emerald-500/40",
    bg: "bg-emerald-500/10",
    text: "text-emerald-300",
    border: "border-emerald-500/30",
    summary:
      "ตัดสินใจจากภาพรวมองค์กร ไม่ใช่รายงานที่รวบตอนดึกก่อนประชุม",
    items: [
      {
        title: "ภาพรวมองค์กร",
        benefit:
          "ทุกโปรเจกต์ คืบหน้า ล่าช้า กำไร–ขาดทุน วัสดุเหลือ ในหน้าเดียว พิมพ์ PDF บอร์ด",
      },
      {
        title: "วางแผนกลยุทธ์ & Cash Flow",
        benefit:
          "แผนรับ–จ่ายล่วงหน้า เห็นช่องว่างสภาพคล่องก่อนเงินขาดจริง",
      },
      {
        title: "สถานะเบิกจ่าย · งวด",
        benefit:
          "รู้ว่างวดไหนพร้อมเบิก จาก % งานที่ผูกงวด — ไม่เดาจากไซต์",
      },
      {
        title: "ติดตามความคืบหน้าเรียลไทม์",
        benefit:
          "อัปเดตจากหน้างานและทีม ไม่รอรายงานปลายสัปดาห์",
      },
      {
        title: "คาดการณ์วิกฤตการเงิน",
        benefit:
          "แผนจ่ายใกล้ตัว vs แผนรับ — เตือนล่วงหน้า 7–14 วัน",
      },
      {
        title: "อัตราความสำเร็จ & กำไรรวม",
        benefit:
          "งานเสร็จ ล่าช้า ผลงานคน กำไรขาดทุนรวมทุกโปรเจกต์",
      },
      {
        title: "ที่อยู่เครื่องมือช่าง",
        benefit:
          "บอร์ดเครื่องมือกลาง รู้ของอยู่ไซต์ไหน ลดของหาย/ยืมไม่คืน",
      },
      {
        title: "สั่ง · ใช้จริง · เหลือทิ้ง",
        benefit:
          "เทียบ BOQ คุมการสั่งไม่ให้เกิน เห็นวัสดุเหลือและความสิ้นเปลือง",
      },
    ],
  },
];

const estimateModules = [
  { icon: Building2, title: "โครงสร้าง", desc: "ฐานราก เสา คาน พื้น บันได", color: "from-blue-500 to-cyan-500" },
  { icon: Home, title: "หลังคา", desc: "โครง วัสดุมุง งานประกอบ", color: "from-violet-500 to-purple-500" },
  { icon: Layout, title: "สถาปัตยกรรม", desc: "ประตู–หน้าต่าง ผนัง พื้นฝ้า", color: "from-indigo-500 to-blue-500" },
  { icon: Zap, title: "ไฟฟ้า", desc: "จุดไฟ ท่อร้อยสาย ตู้เมน", color: "from-amber-500 to-orange-500" },
  { icon: Droplets, title: "ประปา–สุขาภิบาล", desc: "สุขภัณฑ์ ท่อ น้ำดี–น้ำเสีย", color: "from-emerald-500 to-teal-500" },
  { icon: FileSpreadsheet, title: "สรุป BOQ", desc: "รวมหมวด ล็อคราคา Export", color: "from-rose-500 to-pink-500" },
];

const steps = [
  { step: "01", title: "สมัครองค์กร", desc: "สร้างบริษัท เชิญทีม กำหนดสิทธิ์แอดมิน / สมาชิก" },
  { step: "02", title: "ตั้งคลังและมาตรฐาน", desc: "คลังวัสดุบริษัท + ออกแบบต้นทุน (มาตรฐาน) ใช้ซ้ำทุกโปรเจกต์" },
  { step: "03", title: "ประมาณราคา → เปิดไซต์", desc: "ถอด BOQ แล้วคุมงาน ของ คน เงิน ในโปรเจกต์จริง" },
  { step: "04", title: "รายงานและประชุม", desc: "ภาพรวมบริษัท รายงานวัน ผลงานคน Cash Flow พิมพ์ PDF" },
];

function MockFrame({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#0a0e18] shadow-2xl shadow-black/50 overflow-hidden">
      <div className="flex items-center gap-2 border-b border-white/10 px-3 py-2 bg-[#0d1320]">
        <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
        <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
        <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
        <span className="ml-2 text-[10px] text-slate-500 truncate">{title}</span>
      </div>
      <div className="p-3 sm:p-4 min-h-[210px] text-left">{children}</div>
    </div>
  );
}

function MockOverview() {
  return (
    <MockFrame title="SCC · ภาพรวมบริษัท">
      <div className="grid grid-cols-3 gap-2 mb-3">
        {[
          ["คืบหน้าเฉลี่ย", "72%", "text-sky-200"],
          ["งานล่าช้า", "3", "text-amber-200"],
          ["สุทธิ", "฿1.8M", "text-emerald-200"],
        ].map(([l, v, c]) => (
          <div key={l} className="rounded-xl border border-white/10 bg-white/[0.03] px-2 py-2">
            <p className="text-[9px] text-slate-500">{l}</p>
            <p className={`text-sm font-semibold ${c}`}>{v}</p>
          </div>
        ))}
      </div>
      <div className="space-y-1.5 mb-2">
        {[
          ["โครงการวิลล่าเหนือ", 78],
          ["อาคารพาณิชย์ B", 54],
          ["รีโนเวทคอนโด", 91],
        ].map(([n, w]) => (
          <div key={String(n)} className="flex items-center gap-2 rounded-lg border border-white/5 bg-slate-900/50 px-2 py-1.5">
            <div className="h-1.5 flex-1 rounded-full bg-slate-800 overflow-hidden">
              <div className="h-full rounded-full bg-gradient-to-r from-sky-500 to-violet-500" style={{ width: `${w}%` }} />
            </div>
            <span className="text-[10px] text-slate-400 w-[4.5rem] truncate">{n}</span>
          </div>
        ))}
      </div>
      <p className="text-[10px] text-slate-500">วัสดุเหลือ ≈ ฿92k · เครื่องมือกระจาย 4 ไซต์</p>
    </MockFrame>
  );
}

function MockAttendance() {
  return (
    <MockFrame title="SCC · เข้างาน / ค่าแรง">
      <div className="flex gap-2 mb-2 text-[9px] text-slate-500">
        <span className="rounded-full border border-white/10 px-2 py-0.5">12/01 – 12/23</span>
        <span className="rounded-full border border-violet-500/30 bg-violet-500/10 text-violet-200 px-2 py-0.5">Admin</span>
      </div>
      <div className="space-y-1.5 mb-2">
        {[
          ["คุณนภา — โฟร์แมน", "08:05", "17:10", "฿650"],
          ["คุณธน — ช่างเหล็ก", "08:12", "—", "฿800"],
          ["คุณอรุณ — ช่างปูน", "08:00", "16:45", "฿700"],
        ].map(([name, inn, out, wage]) => (
          <div key={name} className="grid grid-cols-[1fr_auto_auto_auto] gap-2 items-center rounded-lg border border-white/10 px-2 py-1.5 text-[10px]">
            <span className="text-slate-200 truncate">{name}</span>
            <span className="text-emerald-300">{inn}</span>
            <span className="text-slate-400">{out}</span>
            <span className="text-sky-200">{wage}</span>
          </div>
        ))}
      </div>
      <div className="flex justify-between text-[10px] border-t border-white/10 pt-2">
        <span className="text-slate-500">สรุปช่วงนี้</span>
        <span className="text-emerald-300 font-medium">฿48,200</span>
      </div>
    </MockFrame>
  );
}

function MockTasks() {
  return (
    <MockFrame title="SCC · ปฏิทิน / แผนงาน">
      <div className="flex gap-1 mb-2">
        {["แกนต์", "เดือน", "รายวัน"].map((t, i) => (
          <span
            key={t}
            className={`text-[9px] rounded-full px-2 py-0.5 border ${i === 0 ? "bg-violet-600 border-violet-500 text-white" : "border-white/10 text-slate-500"}`}
          >
            {t}
          </span>
        ))}
      </div>
      <div className="space-y-1.5">
        {[
          ["งานก่อผนังชั้น 1", "3 วัน", "w-[45%]"],
          ["สั่งวัสดุ · ชุดหลังคา", "2 วัน", "w-[30%] ml-[15%]"],
          ["ตรวจงานโครง", "1 วัน", "w-[18%] ml-[40%]"],
        ].map(([name, d, bar]) => (
          <div key={name}>
            <p className="text-[9px] text-slate-400 mb-0.5">{name}</p>
            <div className="h-5 rounded bg-slate-900/80 relative overflow-hidden">
              <div className={`absolute inset-y-0 left-0 ${bar} rounded bg-gradient-to-r from-emerald-600 to-emerald-400 flex items-center px-1.5`}>
                <span className="text-[8px] text-white whitespace-nowrap">{d}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </MockFrame>
  );
}

function MockFinance() {
  return (
    <MockFrame title="SCC · เงินโครงการ">
      <div className="grid grid-cols-3 gap-1.5 mb-2 text-center">
        <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 py-1.5">
          <p className="text-[8px] text-emerald-400">รับจริง</p>
          <p className="text-[11px] font-semibold text-emerald-100">฿420k</p>
        </div>
        <div className="rounded-lg border border-rose-500/20 bg-rose-500/10 py-1.5">
          <p className="text-[8px] text-rose-400">จ่ายจริง</p>
          <p className="text-[11px] font-semibold text-rose-100">฿310k</p>
        </div>
        <div className="rounded-lg border border-sky-500/20 bg-sky-500/10 py-1.5">
          <p className="text-[8px] text-sky-400">ใช้ได้</p>
          <p className="text-[11px] font-semibold text-sky-100">฿110k</p>
        </div>
      </div>
      <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-2 py-1.5 mb-2 text-[9px] text-amber-100">
        ⚠ 7 วันข้างหน้า · แผนจ่ายกระชั้น — เตรียมรับงวด / เลื่อนจ่าย
      </div>
      <div className="flex items-end gap-1 h-12">
        {[35, 50, 28, 70, 40, 55, 32].map((h, i) => (
          <div key={i} className="flex-1 rounded-t bg-gradient-to-t from-sky-700 to-sky-400" style={{ height: `${h}%` }} />
        ))}
      </div>
      <p className="text-[8px] text-slate-500 mt-1">สถานะเงินจริง vs แผน</p>
    </MockFrame>
  );
}

function MockRoleEngineer() {
  return (
    <MockFrame title="SCC · BOQ รวม · งวด · ตรวจรับ">
      <div className="grid grid-cols-3 gap-1.5 mb-2 text-[9px]">
        <div className="rounded-lg border border-white/10 px-1.5 py-1">
          <p className="text-slate-500">วัสดุ</p>
          <p className="text-white font-medium">฿847k</p>
        </div>
        <div className="rounded-lg border border-white/10 px-1.5 py-1">
          <p className="text-slate-500">ค่าแรง</p>
          <p className="text-amber-200 font-medium">฿212k</p>
        </div>
        <div className="rounded-lg border border-sky-500/30 bg-sky-500/10 px-1.5 py-1">
          <p className="text-sky-400">รวม</p>
          <p className="text-sky-100 font-medium">฿1.06M</p>
        </div>
      </div>
      <div className="rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-2 py-1.5 mb-2">
        <div className="flex justify-between text-[10px]">
          <span className="text-emerald-200">งวด 2 · โครงสร้าง</span>
          <span className="text-white font-semibold">100%</span>
        </div>
        <div className="h-1.5 mt-1 rounded-full bg-slate-800 overflow-hidden">
          <div className="h-full w-full bg-emerald-500 rounded-full" />
        </div>
        <p className="text-[9px] text-emerald-300 mt-1">พร้อมเบิกงวด</p>
      </div>
      <div className="flex items-center justify-between text-[9px] rounded-lg border border-white/10 px-2 py-1">
        <span className="text-slate-400">ตรวจรับ · ไม่ผ่าน 1 · รอตรวจ 4</span>
        <span className="text-rose-300">มีจุดแก้</span>
      </div>
    </MockFrame>
  );
}

function MockRoleForeman() {
  return (
    <MockFrame title="SCC · คุมไซต์ · ของ · สั่งซื้อ">
      <div className="space-y-1.5 mb-2">
        {[
          ["สั่งซื้อ · ชุดปูน/เหล็ก", "รับของแล้ว", "bg-amber-500/20 text-amber-200"],
          ["เคลื่อนย้าย · เครื่องมือ", "สำเร็จ", "bg-emerald-500/20 text-emerald-200"],
          ["ยืม · สว่านไซต์ B", "ยืนยันรับ", "bg-sky-500/20 text-sky-200"],
        ].map(([t, s, c]) => (
          <div key={t} className="flex justify-between items-center rounded-lg border border-white/10 px-2 py-1.5 text-[10px]">
            <span className="text-slate-200 truncate pr-2">{t}</span>
            <span className={`shrink-0 rounded px-1.5 py-0.5 text-[9px] ${c}`}>{s}</span>
          </div>
        ))}
      </div>
      <div className="rounded-lg border border-white/10 px-2 py-1.5 text-[9px] text-slate-400">
        คงเหลือ · ปูน 42 ถุง · เหล็ก 1.2 ตัน · เบิกวันนี้ −6
      </div>
    </MockFrame>
  );
}

function MockRoleAdmin() {
  return (
    <MockFrame title="SCC · เทียบต้นทุน / BOQ">
      <div className="space-y-2 mb-2">
        {[
          ["คอนกรีตโครงสร้าง", 90, 40, "฿128k / ฿142k"],
          ["เหล็กเสริม", 70, 55, "฿86k / ฿80k"],
          ["งานฉาบ", 50, 20, "฿32k / ฿0"],
        ].map(([name, boq, act, money]) => (
          <div key={String(name)}>
            <div className="flex justify-between text-[9px] mb-0.5">
              <span className="text-slate-400">{name}</span>
              <span className="text-slate-500">{money}</span>
            </div>
            <div className="space-y-0.5">
              <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                <div className="h-full bg-sky-500 rounded-full" style={{ width: `${boq}%` }} />
              </div>
              <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                <div className={`h-full rounded-full ${Number(act) > Number(boq) * 0.9 ? "bg-rose-500" : "bg-emerald-500"}`} style={{ width: `${act}%` }} />
              </div>
            </div>
          </div>
        ))}
      </div>
      <p className="text-[8px] text-slate-500">ฟ้า = งบ BOQ · เขียว/แดง = ใช้จริง</p>
    </MockFrame>
  );
}

function MockRoleExecutive() {
  return (
    <MockFrame title="SCC · ผู้บริหาร · ความเสี่ยง & ทรัพยากร">
      <div className="grid grid-cols-2 gap-1.5 mb-2">
        <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-2 py-1.5">
          <p className="text-[8px] text-emerald-400">Cash 7 วัน</p>
          <p className="text-xs font-semibold text-emerald-100">+฿95k</p>
        </div>
        <div className="rounded-lg border border-rose-500/25 bg-rose-500/10 px-2 py-1.5">
          <p className="text-[8px] text-rose-400">ช่องว่างสภาพคล่อง</p>
          <p className="text-xs font-semibold text-rose-100">วันที่ 5–6</p>
        </div>
      </div>
      <div className="rounded-lg border border-white/10 px-2 py-1.5 text-[9px] mb-1.5">
        <p className="text-slate-500">บอร์ดเครื่องมือกลาง</p>
        <p className="text-slate-200 mt-0.5">สว่าน · ไซต์วิลล่าเหนือ (2) · ไซต์พาณิชย์ (1)</p>
      </div>
      <div className="rounded-lg border border-white/10 px-2 py-1.5 text-[9px] text-slate-400">
        สั่ง 120 · ใช้ 94 · เหลือ 26 — คุมสั่งไม่ให้เกิน BOQ
      </div>
    </MockFrame>
  );
}

function MockPhotosAsBuilt() {
  return (
    <MockFrame title="SCC · โจทย์ถ่ายรูป & เอกสาร">
      <div className="space-y-1.5">
        {[
          ["โจทย์ · เหล็กเสริมฐานราก", "3 รูป", "bg-violet-500/20 text-violet-200"],
          ["โจทย์ · ท่อห้องน้ำชั้น 1", "รอถ่าย", "bg-amber-500/20 text-amber-200"],
          ["สเปค · สีผนังภายใน", "มีไฟล์", "bg-sky-500/20 text-sky-200"],
          ["แบบ As-built · ไฟฉบับแก้", "Rev.02", "bg-emerald-500/20 text-emerald-200"],
        ].map(([t, s, c]) => (
          <div key={t} className="flex justify-between items-center rounded-lg border border-white/10 px-2 py-1.5 text-[10px]">
            <span className="text-slate-200 truncate">{t}</span>
            <span className={`rounded px-1.5 py-0.5 text-[9px] ${c}`}>{s}</span>
          </div>
        ))}
      </div>
    </MockFrame>
  );
}

function MockDailyReport() {
  return (
    <MockFrame title="SCC · รายงานผลงานประจำวัน">
      <p className="text-[10px] text-slate-400 mb-2">โครงการตัวอย่าง · 23 ธ.ค. 2026</p>
      <div className="grid grid-cols-4 gap-1 mb-2 text-center text-[8px]">
        {[["งาน", "6"], ["เสร็จ", "2"], ["รับของ", "3"], ["เหตุการณ์", "1"]].map(([l, v]) => (
          <div key={l} className="rounded border border-white/10 py-1">
            <p className="text-slate-500">{l}</p>
            <p className="text-white font-medium text-[11px]">{v}</p>
          </div>
        ))}
      </div>
      <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 px-2 py-1.5 text-[9px] text-slate-300 mb-1">
        ของเข้า · เหล็ก DB12 × 2 ตัน · จากคำสั่งซื้อ
      </div>
      <div className="rounded-lg border border-white/10 px-2 py-1.5 text-[9px] text-slate-400">
        เหตุการณ์ · ฝนช่วงบ่าย · หยุดเทพื้น 1 ชม.
      </div>
    </MockFrame>
  );
}

function MockServiceCalendar() {
  return (
    <MockFrame title="SCC · เซอร์วิสหลังส่งมอบ">
      <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-2 py-1.5 text-[9px] text-amber-100 mb-2">
        แจ้งเตือน · นัดเซอร์วิสวันนี้ · ตรวจระบบประปา
      </div>
      <div className="grid grid-cols-7 gap-0.5 text-[7px] text-center text-slate-500 mb-1">
        {["อา","จ","อ","พ","พฤ","ศ","ส"].map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-0.5">
        {Array.from({ length: 28 }, (_, i) => {
          const day = i + 1;
          const hit = day === 15 || day === 23;
          return (
            <div
              key={day}
              className={`aspect-square rounded text-[8px] flex items-center justify-center border ${
                hit ? "border-amber-500/50 bg-amber-500/20 text-amber-100" : "border-white/5 text-slate-600"
              }`}
            >
              {day}
            </div>
          );
        })}
      </div>
    </MockFrame>
  );
}

const mockMap = {
  overview: MockOverview,
  attendance: MockAttendance,
  tasks: MockTasks,
  finance: MockFinance,
};

const roleMockMap: Record<string, () => ReactElement> = {
  engineer: MockRoleEngineer,
  foreman: MockRoleForeman,
  admin: MockRoleAdmin,
  executive: MockRoleExecutive,
};

export default function HomePage() {
  const [roleId, setRoleId] = useState(rolePlaybooks[0].id);
  const activeRole = rolePlaybooks.find((r) => r.id === roleId) ?? rolePlaybooks[0];
  const RoleIcon = activeRole.icon;

  return (
    <div className="min-h-screen bg-[#0B0F1A] text-white overflow-x-hidden">
      <Navbar />

      {/* Hero */}
      <section className="relative pt-28 pb-20 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-blue-600/10 rounded-full blur-[120px]" />
          <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-violet-600/10 rounded-full blur-[100px]" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid lg:grid-cols-[1.15fr_0.95fr] gap-10 items-center">
            <div>
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-sky-500/30 bg-sky-500/10 text-xs text-sky-200 mb-6"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Smart Cost Code · ระบบมาตรฐาน · บริหารงานก่อสร้างอัจฉริยะ
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 }}
                className="text-3xl sm:text-5xl lg:text-[3.25rem] font-bold tracking-tight leading-[1.12] mb-5"
              >
                มาตรฐานการจัดการ
                <br />
                <span className="bg-gradient-to-r from-sky-400 via-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
                  งานก่อสร้างระดับองค์กร
                </span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="text-base sm:text-lg text-slate-400 mb-6 max-w-xl leading-relaxed"
              >
                นี่ไม่ใช่ ซอฟแวร์ แต่เป็น ยา "รักษา" องค์กรของคุณ
                {" "}
                <span className="text-slate-200"> 
                รักษา · เงิน · บัญชี · สโตร์ · ผลประโยชน์ · คุณภาพงาน · เวลา · ทรัพยากร</span>{" "}
                บริษัท ก่อสร้าง ไม่กลัว ขาดทุน!! ถ้ารู้ก่อน รับมือได้ก่อน ขาดทุน!! คงเป็นแค่ ความฝัน
              </motion.p>
              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.12 }}
                className="text-sm text-slate-500 mb-8 max-w-xl leading-relaxed"
              >
                ลดของเกิน · เห็นเงินก่อนขาด · ค่าแรงชัด · งวดเบิกได้ทันเวลา — 
                <span className="text-sky-300/90"> คุ้มกว่าความผิดพลาด แค่!! ครั้งเดียว</span>
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="flex flex-wrap gap-3 mb-8"
              >
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-500 px-5 py-3 text-sm font-semibold shadow-lg shadow-sky-900/40 transition"
                >
                  เริ่มใช้งานองค์กร
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="#roles"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 px-5 py-3 text-sm font-medium text-slate-200 transition"
                >
                  มีผลต่ออาชีพ ?
                </Link>
                <Link
                  href="/#try"
                  className="inline-flex items-center gap-2 rounded-xl border border-violet-500/40 bg-violet-500/10 hover:bg-violet-500/20 px-5 py-3 text-sm font-medium text-violet-200 transition"
                >
                  ลองใช้ฟรี
                </Link>
                <Link
                  href="/pricing"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-5 py-3 text-sm text-slate-400 hover:text-white transition"
                >
                  ราคา
                </Link>
              </motion.div>

              <div className="flex flex-wrap gap-4 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <Monitor className="h-3.5 w-3.5 text-slate-400" /> PC
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Smartphone className="h-3.5 w-3.5 text-slate-400" /> Android / iOS (เบราว์เซอร์)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Layers className="h-3.5 w-3.5 text-slate-400" /> Multi-project · แยกบริษัท
                </span>
              </div>
            </div>

            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.12 }}
            >
              <MockOverview />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Pillars */}
      <section id="features" className="py-16 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-medium text-sky-400 tracking-widest uppercase mb-2">ครอบคลุมทั้งองค์กร</p>
            <h2 className="text-2xl sm:text-3xl font-bold mb-3">หนึ่งระบบ · ครบทุกตำแหน่ง พนักงาน บริษัท</h2>
            <p className="text-slate-400 text-sm leading-relaxed">
              จากประมาณราคา · ส่งมอบบ้าน · ดูแลหลังการสร้าง — ข้อมูลรวมเป็น หนึ่ง · ไม่ต้อง ค้นหา เสียเวลา
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {pillars.map((p) => (
              <div
                key={p.title}
                className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 hover:border-sky-500/30 hover:bg-sky-500/[0.04] transition"
              >
                <div className="h-10 w-10 rounded-xl bg-sky-500/15 border border-sky-500/25 flex items-center justify-center mb-3">
                  <p.icon className="h-5 w-5 text-sky-300" />
                </div>
                <h3 className="font-semibold text-white mb-1.5">{p.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ตำแหน่งงาน × เครื่องมือ — บล็อกหลักตามที่ขอ */}

      {/* ปัญหาที่ระบบช่วย */}
      <section id="value" className="py-16 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-xs font-medium text-amber-400 tracking-widest uppercase mb-2">ไม่ใช่แค่ฟีเจอร์ — แต่ลดความเสี่ยง</p>
            <h2 className="text-2xl sm:text-3xl font-bold mb-3">สิ่งที่ทีมก่อสร้างเจ็บอยู่ทุกวัน</h2>
            <p className="text-slate-400 text-sm leading-relaxed">
              ลูกค้าไม่ได้ซื้อ “จำนวนเมนู” — ซื้อปัญหาที่หายไปและเงินที่รั่วช้าลง
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
            {[
              {
                icon: Package,
                pain: "สั่งของเกิน / เหลือทิ้ง",
                gain: "คุมสั่งเทียบ BOQ ก่อนเงินรั่ว — เห็นสั่ง · ใช้ · เหลือ ในที่เดียว",
              },
              {
                icon: CircleDollarSign,
                pain: "เงินขาดกลางงวด",
                gain: "แผนรับ–จ่าย 7–14 วัน + เตือนสภาพคล่อง ก่อนเงินไม่พอจริง",
              },
              {
                icon: Clock,
                pain: "ลงเวลาโกง / ค่าแรงมั่ว",
                gain: "เข้างานจริง หลายไซต์ หารค่าแรงชัด ส่งบัญชีได้",
              },
              {
                icon: Target,
                pain: "เบิกงวดช้า งานไม่ชัด",
                gain: "งวดผูก % งาน — รู้ว่างวดไหนพร้อมเบิกเมื่อไหร่",
              },
              {
                icon: Wrench,
                pain: "ของ–เครื่องมือหาย ยืมไม่คืน",
                gain: "บอร์ดกลาง + เส้นทางย้าย A→B มีสถานะยืนยันสองฝั่ง",
              },
              {
                icon: BarChart3,
                pain: "ประชุมบอร์ดไม่มีตัวเลข",
                gain: "ภาพรวมบริษัท คืบหน้า กำไร–ขาดทุน วัสดุเหลือ แค่เปิดซอฟแวร์ ก็เห็น",
              },
            ].map((x) => (
              <div
                key={x.pain}
                className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 hover:border-amber-500/30 transition"
              >
                <div className="flex items-start gap-3 mb-3">
                  <div className="h-10 w-10 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-center shrink-0">
                    <x.icon className="h-5 w-5 text-amber-300" />
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-500 mb-0.5">ปัญหา</p>
                    <h3 className="text-sm font-semibold text-white leading-snug">{x.pain}</h3>
                  </div>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed border-t border-white/5 pt-3">
                  <span className="text-emerald-400/90 font-medium">SCC ช่วย: </span>
                  {x.gain}
                </p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.06] px-5 py-4 sm:px-8 sm:py-5 flex flex-col sm:flex-row sm:items-center gap-4">
            <TrendingDown className="h-8 w-8 text-emerald-400 shrink-0" />
            <div className="flex-1">
              <p className="text-sm sm:text-base font-medium text-white leading-relaxed">
                ถ้าวัสดุเหลือทิ้งหรือสั่งพลาดเพียงไม่กี่หมื่นต่อเดือน — ค่าใช้ระบบทั้งปีมักถูกกว่าความผิดพลาดครั้งเดียว
              </p>
              <p className="text-xs text-slate-400 mt-1">
                โฟกัสที่เงินที่รั่วและเวลาที่เสีย ไม่ใช่แค่ “ราคาต่อเดือน”
              </p>
            </div>
            <Link
              href="/#try"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-white shrink-0 transition"
            >
              ลองกับไซต์คุณ
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>


      {/* ช่วยพนักงานได้จริง */}
      <section id="help-team" className="py-16 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <p className="text-xs font-medium text-sky-400 tracking-widest uppercase mb-2">บริษัทใหญ่ไม่เกี่ยงราคา — เกี่ยงว่าช่วยทีมได้จริงไหม</p>
            <h2 className="text-2xl sm:text-3xl font-bold mb-3">งัดปัญหาที่พนักงานเจอทุกวัน</h2>
            <p className="text-slate-400 text-sm leading-relaxed">
              อย่าตัดสินจากราคาต่อเดือนอย่างเดียว — ลองกับโปรเจกต์จริง แล้วเทียบกับของเกิน งานล่าช้า
              และเวลาที่ทีมเสียไปทุกสัปดาห์ <span className="text-slate-300">SCC ถูกออกแบบให้เป็นตัวช่วยของคนทำงาน ไม่ใช่แค่แดชบอร์ดสวย ๆ</span>
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-4 mb-8">
            {[
              {
                role: "วิศวกร / สถาปนิก",
                icon: HardHat,
                accent: "border-sky-500/30 bg-sky-500/[0.06]",
                tag: "text-sky-300",
                problem: "1 วันดูหน้างานไม่ทันทุกไซต์",
                help: "SCC ให้คุณมองทุกงานพร้อมกันได้ แม้ไม่ได้ยืนหน้างานเอง — คืบหน้า ขั้นงาน ตรวจรับ และงวด เปิดจากที่เดียว",
              },
              {
                role: "โฟร์แมน",
                icon: ClipboardList,
                accent: "border-amber-500/30 bg-amber-500/[0.06]",
                tag: "text-amber-300",
                problem: "ภาระหนัก ทำงานพลาด ไม่มีตัวช่วยเตือน",
                help: "แผนงานเป็นขั้น · To-do · แจ้งปัญหา · แนบรูป — ระบบช่วยจำและตามสถานะ ลดการพลาดจากงานล้นมือ",
              },
              {
                role: "หัวหน้างาน",
                icon: UserCog,
                accent: "border-orange-500/30 bg-orange-500/[0.06]",
                tag: "text-orange-300",
                problem: "ลืมสั่งของ นับของทุกวันเหนื่อย",
                help: "วางแผนสั่งของล่วงหน้า รู้จำนวนคงเหลือจากที่บันทึกใช้ — ไม่ต้องนับคลังทุกเย็น แค่บันทึกการเบิกใช้",
              },
              {
                role: "คนงาน / ทีมไซต์",
                icon: Wrench,
                accent: "border-rose-500/30 bg-rose-500/[0.06]",
                tag: "text-rose-300",
                problem: "ทำของหาย เสียเงินเป็นหมื่น เพราะลืมว่าของอยู่ไหน",
                help: "บอร์ดเครื่องมือกลาง เห็นชิ้นล่าสุดอยู่ที่ใคร ไซต์ไหน ยืม–คืน–ย้าย มีเส้นทาง ตามเจอง่าย ลดของหาย",
              },
              {
                role: "บัญชี / ธุรการ",
                icon: Calculator,
                accent: "border-violet-500/30 bg-violet-500/[0.06]",
                tag: "text-violet-300",
                problem: "สิ้นเดือนเหนื่อย รวมเงินเดือน รับ–จ่าย สรุปโปรเจกต์ บิลสั่งของ",
                help: "โฟร์แมนสั่งของและบันทึก → เข้ารายจ่าย · พนักงานลงเวลา → คิดค่าแรงส่งบัญชี — คุณตรวจ สั่งจ่าย พิมพ์ PDF ไม่ต้องรวบรวมเองทั้งกอง",
              },
              {
                role: "เจ้าของกิจการ",
                icon: Smartphone,
                accent: "border-emerald-500/30 bg-emerald-500/[0.06]",
                tag: "text-emerald-300",
                problem: "อยากรู้หน้างานทุกที่ ไม่อยากโทรไล่ / วิ่งไซต์ทั้งวัน",
                help: "เปิดมือถือเห็นการเคลื่อนไหวทั้งระบบ — งาน คน ของ เงิน เอกสาร — เหมือนได้ไปหน้างาน โดยไม่ต้องเดินทางทุกครั้ง",
              },
            ].map((x) => (
              <div
                key={x.role}
                className={`rounded-2xl border ${x.accent} p-5 sm:p-6`}
              >
                <div className="flex items-center gap-2 mb-3">
                  <x.icon className={`h-5 w-5 ${x.tag}`} />
                  <span className={`text-sm font-semibold ${x.tag}`}>{x.role}</span>
                </div>
                <p className="text-xs text-slate-500 mb-1">ภาระที่เจอ</p>
                <p className="text-sm font-medium text-white mb-3 leading-snug">{x.problem}</p>
                <p className="text-xs text-slate-400 leading-relaxed border-t border-white/10 pt-3">
                  <span className="text-emerald-400 font-medium">SCC เป็นตัวช่วย: </span>
                  {x.help}
                </p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-5 sm:px-8 text-center">
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-3xl mx-auto">
              องค์กรที่จริงจังไม่ได้ถามแค่ว่า <span className="text-white">“เดือนละเท่าไหร่”</span> —
              แต่ถามว่า <span className="text-sky-300">“ทีมฉันเบากว่าเดิมไหม เห็นของและเงินชัดขึ้นไหม”</span>
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <Link
                href="/#try"
                className="inline-flex items-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-500 px-5 py-2.5 text-sm font-semibold transition"
              >
                ลองใช้กับทีมจริง
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/#roles"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-5 py-2.5 text-sm text-slate-300 hover:bg-white/5 transition"
              >
                ดูเครื่องมือตามตำแหน่ง
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section id="roles" className="py-20 border-t border-white/5 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-violet-600/10 rounded-full blur-[100px]" />
          <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-sky-600/10 rounded-full blur-[90px]" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-violet-500/30 bg-violet-500/10 text-xs text-violet-200 mb-4">
              <Sparkles className="h-3.5 w-3.5" />
              ออกแบบเพื่อองค์กรจริง
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold mb-3">
              ตำแหน่งงาน × เครื่องมือแอป
            </h2>
            <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
              แต่ละบทบาทเห็นประโยชน์ชัด — ไม่ใช่ฟีเจอร์กองรวมที่ไม่มีเจ้าของ
              <br className="hidden sm:block" />
              สิทธิ์แยกตามบริษัท · ข้อมูลโปรเจกต์ชุดเดียวทั้งทีม
            </p>
          </div>

          {/* Role tabs */}
          <div className="flex flex-wrap justify-center gap-2 mb-8">
            {rolePlaybooks.map((r) => {
              const Icon = r.icon;
              const on = r.id === roleId;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRoleId(r.id)}
                  className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-medium border transition ${
                    on
                      ? `${r.bg} ${r.border} ${r.text} ring-2 ${r.ring}`
                      : "border-white/10 bg-white/[0.03] text-slate-400 hover:text-white hover:border-white/20"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="text-left">
                    <span className="block leading-tight">{r.label}</span>
                    <span className={`block text-[10px] font-normal ${on ? "opacity-80" : "text-slate-600"}`}>
                      {r.short}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeRole.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className={`rounded-3xl border ${activeRole.border} bg-gradient-to-br from-white/[0.04] to-transparent p-6 sm:p-8`}
            >
              <div className="grid lg:grid-cols-[1.15fr_0.85fr] gap-8 items-start">
                <div>
                  <div className="flex flex-col sm:flex-row sm:items-start gap-4 mb-6">
                    <div
                      className={`h-14 w-14 rounded-2xl bg-gradient-to-br ${activeRole.accent} flex items-center justify-center shadow-lg shrink-0`}
                    >
                      <RoleIcon className="h-7 w-7 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white mb-1">{activeRole.label}</h3>
                      <p className="text-sm text-slate-400 leading-relaxed max-w-2xl">{activeRole.summary}</p>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3">
                    {activeRole.items.map((item, i) => (
                      <div
                        key={item.title}
                        className="rounded-2xl border border-white/10 bg-[#0B0F1A]/80 p-4 hover:border-white/20 transition"
                      >
                        <div className="flex items-start gap-3">
                          <span
                            className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold ${activeRole.bg} ${activeRole.text}`}
                          >
                            {i + 1}
                          </span>
                          <div>
                            <h4 className="text-sm font-semibold text-white mb-1">{item.title}</h4>
                            <p className="text-xs text-slate-400 leading-relaxed">{item.benefit}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:sticky lg:top-28">
                  <p className="text-[11px] text-slate-500 mb-2 text-center lg:text-left">
                    ตัวอย่างหน้าจอในแอป · สอดคล้องบทบาทนี้
                  </p>
                  {(() => {
                    const RoleMock = roleMockMap[activeRole.id] ?? MockOverview;
                    return <RoleMock />;
                  })()}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="mt-8 grid sm:grid-cols-3 gap-3 text-center">
            {[
              { t: "หนึ่งมาตรฐานทั้งบริษัท", d: "คลังวัสดุ + ต้นทุน STD ใช้ซ้ำทุกไซต์" },
              { t: "สิทธิ์ตามบทบาท", d: "Admin / สมาชิก / เปิดโปรเจกต์ทีละราย" },
              { t: "ข้อมูลไม่แตกไฟล์", d: "งาน ของ คน เงิน รายงานชุดเดียว" },
            ].map((x) => (
              <div key={x.t} className="rounded-2xl border border-white/10 bg-white/[0.02] px-4 py-4">
                <p className="text-sm font-semibold text-white mb-1">{x.t}</p>
                <p className="text-xs text-slate-500">{x.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Highlights + mock UI */}
      <section className="py-16 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-xs font-medium text-violet-400 tracking-widest uppercase mb-2">ไฮไลต์ในแอป</p>
            <h2 className="text-2xl sm:text-3xl font-bold">หน้าจอที่ทีมใช้จริงทุกวัน</h2>
          </div>

          {highlights.map((h, idx) => {
            const Mock = mockMap[h.mock];
            const reverse = idx % 2 === 1;
            return (
              <div
                key={h.badge}
                className={`grid lg:grid-cols-2 gap-8 lg:gap-12 items-center ${reverse ? "lg:[&>*:first-child]:order-2" : ""}`}
              >
                <div>
                  <span className="inline-block text-[11px] font-medium text-sky-400 mb-2">{h.badge}</span>
                  <h3 className="text-xl sm:text-2xl font-bold mb-3">{h.title}</h3>
                  <p className="text-slate-400 text-sm leading-relaxed mb-4">{h.desc}</p>
                  <ul className="space-y-2">
                    {h.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2 text-sm text-slate-300">
                        <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                        {pt}
                      </li>
                    ))}
                  </ul>
                </div>
                <Mock />
              </div>
            );
          })}
        </div>
      </section>

      {/* Extra strip */}
      <section className="py-12 border-t border-white/5 bg-white/[0.02]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
            {[
              { icon: CalendarClock, t: "รายงานวัน–สัปดาห์", d: "เลือกแสดงงาน ของ เหตุการณ์ รูป พิมพ์ PDF" },
              { icon: CloudSun, t: "สภาพอากาศ / เหตุการณ์", d: "บันทึกปัญหา อากาศ ShopDrawing" },
              { icon: Wrench, t: "นัดเข้าซ่อม", d: "ปฏิทินเซอร์วิสหลังส่งมอบ + แจ้งเตือน" },
              { icon: Timer, t: "แผนรับ–จ่าย", d: "Cash flow ล่วงหน้า ไฮไลต์เลยกำหนด" },
              { icon: Package, t: "เทียบต้นทุน / BOQ", d: "จำนวนและเงิน · สั่ง · ใช้ · เหลือ · กำไรขาดทุน" },
              { icon: ClipboardList, t: "โจทย์ถ่ายรูป & As-built", d: "ตั้งภารกิจถ่ายจุดสำคัญ เก็บสเปค แบบแก้ไข เอกสารส่งมอบ" },
            ].map((x) => (
              <div key={x.t} className="flex gap-3 rounded-xl border border-white/10 p-4">
                <x.icon className="h-5 w-5 text-sky-400 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-white">{x.t}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{x.d}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <p className="text-[11px] text-slate-500 mb-2 text-center">รายงานประจำวัน</p>
              <MockDailyReport />
            </div>
            <div>
              <p className="text-[11px] text-slate-500 mb-2 text-center">โจทย์ถ่ายรูป · สเปค · As-built</p>
              <MockPhotosAsBuilt />
            </div>
            <div>
              <p className="text-[11px] text-slate-500 mb-2 text-center">ปฏิทินเซอร์วิสหลังส่งมอบ</p>
              <MockServiceCalendar />
            </div>
          </div>
        </div>
      </section>

      {/* Estimate modules */}
      <section className="py-16 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-2xl font-bold mb-2">โมดูลประมาณราคา</h2>
            <p className="text-sm text-slate-400">ถอดปริมาณครบหมวด แล้วส่งต่อคุมไซต์และการเงิน</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {estimateModules.map((m) => (
              <div
                key={m.title}
                className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 text-center hover:border-white/20 transition"
              >
                <div
                  className={`mx-auto mb-3 h-10 w-10 rounded-xl bg-gradient-to-br ${m.color} flex items-center justify-center`}
                >
                  <m.icon className="h-5 w-5 text-white" />
                </div>
                <p className="text-sm font-medium text-white">{m.title}</p>
                <p className="text-[11px] text-slate-500 mt-1">{m.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Steps */}

      {/* ความเชื่อมั่น */}
      <section id="trust" className="py-16 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-sky-500/20 bg-gradient-to-br from-sky-500/[0.07] via-transparent to-violet-500/[0.06] p-6 sm:p-10 relative overflow-hidden">
            <div className="absolute -top-20 -right-20 w-64 h-64 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />
            <div className="relative grid lg:grid-cols-[1.2fr_0.8fr] gap-8 items-center">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-sky-500/30 bg-sky-500/10 text-xs text-sky-200 mb-4">
                  <BadgeCheck className="h-3.5 w-3.5" />
                  ความน่าเชื่อถือของระบบ
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3 leading-snug">
                  ออกแบบจากงานก่อสร้างจริง
                  <span className="block text-sky-300/90 text-xl sm:text-2xl font-semibold mt-1">
                    ไม่ใช่แค่ “ข้อมูลตัวอย่างที่ AI สร้างขึ้น”
                  </span>
                </h2>
                <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-5 max-w-2xl">
                  Smart Cost Code เกิดจากการวิเคราะห์กระบวนการจริงของทีมก่อสร้าง —
                  ถอดปริมาณ · คุมไซต์ · สโตร์ · คน · เงิน · เอกสาร — แล้วแปลงเป็นโค้ดและ workflow
                  ที่ใช้ได้บนหน้างาน ไม่ได้เรียงฟีเจอร์จากข้อความสุ่มของโมเดล
                </p>
                <ul className="space-y-2.5 mb-6">
                  {[
                    "Logic วิศวกรรมและบัญชีตามการใช้งานจริง (งวด · BOQ · รับ–จ่าย · สต็อก)",
                    "โฟลว์หน้างานครบวงจร: สั่งของ → รับของ → เบิกใช้ → เทียบต้นทุน",
                    "สิทธิ์องค์กรหลายบทบาท — แยกบริษัท แยกโปรเจกต์ ชัดเจน",
                    "รายงานและเอกสารที่ใช้ประชุมบอร์ดได้ ไม่ใช่แค่เดโมสวย",
                  ].map((t) => (
                    <li key={t} className="flex items-start gap-2 text-sm text-slate-300">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                      {t}
                    </li>
                  ))}
                </ul>
                <p className="text-xs text-slate-500 leading-relaxed max-w-xl">
                  เราใช้เครื่องมือช่วยพัฒนาเพื่อความเร็ว — แต่มาตรฐานระบบ โครงสร้างข้อมูล
                  และกฎธุรกิจมาจากการคิดวิเคราะห์งานก่อสร้าง ไม่ใช่การ “เจนเนื้อหาปลอม” มาเป็นหัวใจผลิตภัณฑ์
                </p>
              </div>

              <div className="space-y-3">
                {[
                  { icon: Fingerprint, t: "จากผู้ใช้จริง", d: "ปัญหาหน้าไซต์ บัญชี และ BOQ ที่เจอซ้ำ ถูกออกแบบเป็นฟีเจอร์" },
                  { icon: BookOpen, t: "มาตรฐานองค์กร", d: "คลังวัสดุ · ต้นทุน STD · งวดงาน · เอกสารส่งมอบ ในระบบเดียว" },
                  { icon: Handshake, t: "โปร่งใสตรวจสอบได้", d: "เส้นทางของ · เงิน · งาน มีประวัติและสถานะ ย้อนหลังได้" },
                ].map((x) => (
                  <div key={x.t} className="flex gap-3 rounded-2xl border border-white/10 bg-[#0B0F1A]/70 p-4">
                    <div className="h-10 w-10 rounded-xl bg-sky-500/15 border border-sky-500/25 flex items-center justify-center shrink-0">
                      <x.icon className="h-5 w-5 text-sky-300" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">{x.t}</p>
                      <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{x.d}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* เชิญลองใช้ */}
      <section id="try" className="py-14 border-t border-white/5">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-violet-500/30 bg-gradient-to-r from-violet-600/20 via-sky-600/15 to-fuchsia-600/20 p-8 sm:p-10 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(56,189,248,0.12),_transparent_60%)] pointer-events-none" />
            <div className="relative">
              <p className="text-xs font-medium tracking-widest uppercase text-violet-300 mb-3">เริ่มต้นง่าย</p>
              <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3">
                ลองใช้กับองค์กรของคุณวันนี้
              </h2>
              <p className="text-slate-300 text-sm sm:text-base mb-6 max-w-xl mx-auto leading-relaxed">
                สร้างบริษัท เชิญทีม เปิดโปรเจกต์จริง — ลองสั่งของ เข้างาน ดูรายงานและ cash flow ใน workflow จริง
                ไม่ต้องติดตั้งเซิร์ฟเวอร์ ใช้บนเบราว์เซอร์ได้ทั้ง PC และมือถือ
              </p>
              <p className="text-xs text-violet-200/80 mb-6 max-w-lg mx-auto">
                แนะนำให้ลอง 1 โปรเจกต์จริงสัก 14 วัน: BOQ ย่อ · สั่งของ 1 รอบ · เข้างาน 2–3 วัน · เปิดรายงานวัน — แล้วตัดสินจากของหน้างานตัวเอง
              </p>
              <div className="flex flex-wrap justify-center gap-3 mb-5">
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 rounded-xl bg-white text-slate-900 hover:bg-sky-50 px-6 py-3.5 text-sm font-bold shadow-lg shadow-sky-900/30 transition"
                >
                  สมัครองค์กร · เริ่มทดลอง
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/pricing"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/5 hover:bg-white/10 px-6 py-3.5 text-sm font-medium text-white transition"
                >
                  ดูแพ็กเกจและราคา
                </Link>
              </div>
              <div className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-[11px] text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> ไม่ต้องบัตรตอนสมัครองค์กร*
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> แยกบริษัท · สิทธิ์ตามบทบาท
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> ใช้ได้ทันทีหลังสมัคร
                </span>
              </div>
              <p className="text-[10px] text-slate-600 mt-3">*รายละเอียดแพ็กเกจและเงื่อนไขตามหน้า pricing</p>
            </div>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="py-16 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-center mb-10">เริ่มใช้ใน 4 ขั้น</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {steps.map((s) => (
              <div key={s.step} className="rounded-2xl border border-white/10 p-5 bg-white/[0.02]">
                <p className="text-3xl font-bold text-sky-500/40 mb-2">{s.step}</p>
                <h3 className="font-semibold text-white mb-1">{s.title}</h3>
                <p className="text-sm text-slate-400">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 border-t border-white/5">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold mb-4">
            พร้อมลดความเสี่ยงหน้าไซต์และบัญชี?
          </h2>
          <p className="text-slate-400 mb-3 text-sm sm:text-base max-w-xl mx-auto">
            Smart Cost Code — ระบบมาตรฐานบริหารงานก่อสร้างอัจฉริยะ
            สำหรับทีมที่จริงจังกับต้นทุน หน้างาน และบัญชี
          </p>
          <p className="text-slate-500 mb-8 text-xs sm:text-sm max-w-lg mx-auto">
            อย่าตัดสินจากราคาต่อเดือนอย่างเดียว — ลองกับโปรเจกต์จริง แล้วเทียบกับของเกิน งานล่าช้า และเวลาที่ทีมเสียไปทุกสัปดาห์
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-500 px-6 py-3 text-sm font-semibold transition"
            >
              สมัครองค์กร
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-6 py-3 text-sm text-slate-300 hover:bg-white/5 transition"
            >
              ติดต่อทีมขาย
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
