import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function AdminPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Later: check role from profiles table
  // const { data: profile } = await supabase
  //   .from("profiles")
  //   .select("role")
  //   .eq("id", user.id)
  //   .single();
  // if (profile?.role !== "admin") redirect("/");

  return (
    <div className="min-h-screen">
      <nav className="border-b border-border bg-card/50 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center font-bold text-sm">
                SCC
              </div>
              <span className="font-semibold">Admin Dashboard</span>
            </div>
            <Link
              href="/"
              className="text-sm text-muted-foreground hover:text-white"
            >
              กลับหน้าเว็บ
            </Link>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-3xl font-bold mb-8">แดชบอร์ดผู้ดูแลระบบ</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {[
            { label: "สมาชิกทั้งหมด", value: "—" },
            { label: "ออนไลน์ตอนนี้", value: "—" },
            { label: "แพ็กเกจที่ใช้งาน", value: "—" },
            { label: "Ticket เปิดอยู่", value: "—" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-card border border-border rounded-2xl p-6"
            >
              <p className="text-sm text-muted-foreground mb-1">{stat.label}</p>
              <p className="text-3xl font-bold">{stat.value}</p>
            </div>
          ))}
        </div>

        <div className="bg-card border border-border rounded-2xl p-8">
          <h2 className="text-xl font-semibold mb-4">ส่วนนี้จะพัฒนาต่อ</h2>
          <ul className="space-y-2 text-muted-foreground text-sm">
            <li>• รายชื่อสมาชิก + สถานะออนไลน์</li>
            <li>• จัดการแพ็กเกจ / วันหมดอายุ</li>
            <li>• สถิติการใช้ฐานข้อมูล</li>
            <li>• รายการแจ้งปัญหาโปรแกรม</li>
            <li>• กราฟผู้ใช้งานรายวัน</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
