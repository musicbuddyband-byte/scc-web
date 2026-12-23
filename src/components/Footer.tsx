import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-white/5 bg-[#080C16]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center font-bold text-sm">
                SCC
              </div>
              <span className="font-semibold text-lg">Smart Cost Code</span>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed max-w-sm">
              Smart Cost Code — ระบบมาตรฐานบริหารงานก่อสร้างอัจฉริยะ
              ครบทั้งประมาณราคา BOQ คุมไซต์ สโตร์ คน เงิน Cash Flow และรายงานองค์กร
              ใช้งานได้ทั้ง PC และมือถือ
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-medium mb-4 text-sm">เมนู</h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <Link href="/#value" className="hover:text-white transition">
                  ปัญหาที่ช่วยได้
                </Link>
              </li>
              <li>
                <Link href="/#help-team" className="hover:text-white transition">
                  ช่วยพนักงานจริง
                </Link>
              </li>
              <li>
                <Link href="/#features" className="hover:text-white transition">
                  ฟีเจอร์
                </Link>
              </li>
              <li>
                <Link href="/#roles" className="hover:text-white transition">
                  ตามตำแหน่งงาน
                </Link>
              </li>
              <li>
                <Link href="/#trust" className="hover:text-white transition">
                  ความน่าเชื่อถือ
                </Link>
              </li>
              <li>
                <Link href="/#try" className="hover:text-white transition">
                  ลองใช้
                </Link>
              </li>
              <li>
                <Link href="/#how-it-works" className="hover:text-white transition">
                  วิธีใช้งาน
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-white transition">
                  ราคา
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition">
                  ติดต่อเรา
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-white transition">
                  เข้าสู่ระบบ
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-medium mb-4 text-sm">ติดต่อเรา</h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <a
                  href="https://line.me/R/ti/p/@yourlineoa"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition"
                >
                  Line Official Account
                </a>
              </li>
              <li>
                <a
                  href="mailto:support@smartcostcode.com"
                  className="hover:text-white transition"
                >
                  อีเมลสนับสนุน
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/5 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} Smart Cost Code. All rights reserved.
          </p>
          <div className="flex gap-6 text-xs text-slate-500">
            <Link href="#" className="hover:text-slate-300 transition">
              นโยบายความเป็นส่วนตัว
            </Link>
            <Link href="#" className="hover:text-slate-300 transition">
              เงื่อนไขการใช้งาน
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
