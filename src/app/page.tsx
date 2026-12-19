import Link from "next/link";

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Navbar */}
      <nav className="border-b border-border bg-card/50 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center font-bold text-sm">
                SCC
              </div>
              <span className="font-semibold text-lg">Smart Cost Code</span>
            </div>
            <div className="flex items-center gap-4">
              <Link
                href="/pricing"
                className="text-sm text-muted-foreground hover:text-white transition"
              >
                ราคา
              </Link>
              <Link
                href="/login"
                className="text-sm text-muted-foreground hover:text-white transition"
              >
                เข้าสู่ระบบ
              </Link>
              <Link
                href="/register"
                className="px-4 py-2 rounded-lg bg-primary hover:bg-primary/90 text-sm font-medium transition"
              >
                สมัครสมาชิก
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-accent/10" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 relative">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-6">
              ระบบประมาณราคา{" "}
              <span className="text-primary">BOQ</span> อัจฉริยะ
            </h1>
            <p className="text-lg text-muted-foreground mb-8">
              ถอดปริมาณงานก่อสร้าง โครงสร้าง หลังคา สถาปัตยกรรม ไฟฟ้า
              ประปา-สุขาภิบาล แล้วสรุปเป็น BOQ พร้อมใช้งานได้ทั้ง PC และ Android
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/register"
                className="px-8 py-3 rounded-xl bg-primary hover:bg-primary/90 font-medium transition shadow-lg shadow-primary/25"
              >
                เริ่มใช้งานฟรี
              </Link>
              <Link
                href="/pricing"
                className="px-8 py-3 rounded-xl border border-border hover:bg-card font-medium transition"
              >
                ดูแพ็กเกจ
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features placeholder */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h2 className="text-3xl font-bold text-center mb-12">ฟีเจอร์หลัก</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            { title: "งานโครงสร้าง", desc: "ฐานราก เสา คาน พื้น บันได" },
            { title: "งานหลังคา", desc: "โครงหลังคา วัสดุมุง งานประกอบ" },
            { title: "งานสถาปัตยกรรม", desc: "ประตู หน้าต่าง ผนัง พื้นฝ้า" },
            { title: "งานไฟฟ้า", desc: "จุดไฟ ท่อร้อยสาย สาย ตู้เมน" },
            { title: "งานประปา-สุขาภิบาล", desc: "สุขภัณฑ์ ท่อน้ำดี น้ำเสีย" },
            { title: "สรุป BOQ", desc: "รวมทุกหมวด วัสดุ ค่าแรง ส่งออก" },
          ].map((item) => (
            <div
              key={item.title}
              className="p-6 rounded-2xl bg-card border border-border hover:border-primary/50 transition"
            >
              <h3 className="font-semibold text-lg mb-2">{item.title}</h3>
              <p className="text-sm text-muted-foreground">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="rounded-3xl bg-gradient-to-r from-primary/20 to-accent/20 border border-border p-12 text-center">
          <h2 className="text-3xl font-bold mb-4">พร้อมเริ่มประมาณราคาแล้วหรือยัง?</h2>
          <p className="text-muted-foreground mb-8">
            สมัครสมาชิกวันนี้ ใช้งานได้ทันที
          </p>
          <Link
            href="/register"
            className="inline-block px-8 py-3 rounded-xl bg-primary hover:bg-primary/90 font-medium transition"
          >
            สมัครสมาชิกฟรี
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-sm text-muted-foreground">
            © 2025 Smart Cost Code. All rights reserved.
          </p>
          <div className="flex gap-6 text-sm text-muted-foreground">
            <a href="#" className="hover:text-white transition">
              ติดต่อ Line OA
            </a>
            <Link href="/login" className="hover:text-white transition">
              เข้าสู่ระบบ
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
