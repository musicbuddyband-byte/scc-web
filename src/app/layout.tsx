import type { Metadata } from "next";
import "./globals.css";
import LastSeenTracker from "@/components/LastSeenTracker";
import VisitorTracker from "@/components/VisitorTracker";

export const metadata: Metadata = {
  title: "Smart Cost Code | ระบบมาตรฐาน | บริหารงานก่อสร้างอัจฉริยะ",
  description:
    "มาตรฐานการจัดการงานก่อสร้างระดับองค์กร — ประมาณราคา BOQ คุมไซต์ สโตร์ คน เงิน Cash Flow รายงานวันและภาพรวมบริษัท ใช้งานได้ทั้ง PC และมือถือ",
  keywords: [
    "Smart Cost Code",
    "BOQ",
    "ประมาณราคาก่อสร้าง",
    "คุมไซต์",
    "ระบบก่อสร้าง",
    "Cash Flow ก่อสร้าง",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th">
      <body className="antialiased min-h-screen bg-background text-white">
        <LastSeenTracker />
        <VisitorTracker />
        {children}
      </body>
    </html>
  );
}
