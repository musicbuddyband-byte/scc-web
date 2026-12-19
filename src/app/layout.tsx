import type { Metadata } from "next";
import "./globals.css";
import LastSeenTracker from "@/components/LastSeenTracker";
import VisitorTracker from "@/components/VisitorTracker";

export const metadata: Metadata = {
  title: "Smart Cost Code | ระบบประมาณราคา BOQ อัจฉริยะ",
  description:
    "ระบบประมาณราคา BOQ สำหรับงานก่อสร้าง ใช้งานได้ทั้ง PC และ Android",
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
