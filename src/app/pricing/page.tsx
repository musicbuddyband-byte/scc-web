import Link from "next/link";

const plans = [
  {
    name: "Free",
    price: "0",
    period: "ตลอดไป",
    description: "ทดลองใช้งานพื้นฐาน",
    features: ["1 โปรเจกต์", "ดูสรุป BOQ", "Support พื้นฐาน"],
    cta: "เริ่มฟรี",
    href: "/register",
    highlighted: false,
  },
  {
    name: "Basic",
    price: "299",
    period: "/เดือน",
    description: "เหมาะสำหรับผู้รับเหมารายย่อย",
    features: [
      "โปรเจกต์ไม่จำกัด",
      "Export Excel / PDF",
      "ทุกหมวดงาน",
      "Support ผ่าน Line",
    ],
    cta: "เลือก Basic",
    href: "/register?plan=basic",
    highlighted: true,
  },
  {
    name: "Pro",
    price: "599",
    period: "/เดือน",
    description: "สำหรับทีมงานและบริษัท",
    features: [
      "ทุกอย่างใน Basic",
      "หลายผู้ใช้ (สูงสุด 5)",
      "สถิติการใช้งาน",
      "Priority Support",
    ],
    cta: "เลือก Pro",
    href: "/register?plan=pro",
    highlighted: false,
  },
];

export default function PricingPage() {
  return (
    <div className="min-h-screen">
      <nav className="border-b border-border bg-card/50 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center font-bold text-sm">
                SCC
              </div>
              <span className="font-semibold text-lg">Smart Cost Code</span>
            </Link>
            <Link
              href="/login"
              className="text-sm text-muted-foreground hover:text-white transition"
            >
              เข้าสู่ระบบ
            </Link>
          </div>
        </div>
      </nav>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold mb-4">เลือกแพ็กเกจที่เหมาะกับคุณ</h1>
          <p className="text-muted-foreground text-lg">
            เริ่มต้นฟรี แล้วอัปเกรดเมื่อพร้อม
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`rounded-2xl border p-8 flex flex-col ${
                plan.highlighted
                  ? "border-primary bg-primary/5 shadow-lg shadow-primary/10"
                  : "border-border bg-card"
              }`}
            >
              <h3 className="text-xl font-semibold mb-2">{plan.name}</h3>
              <p className="text-sm text-muted-foreground mb-6">
                {plan.description}
              </p>
              <div className="mb-6">
                <span className="text-4xl font-bold">{plan.price}</span>
                <span className="text-muted-foreground ml-1">
                  บาท{plan.period}
                </span>
              </div>
              <ul className="space-y-3 mb-8 flex-1">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm">
                    <svg
                      className="w-5 h-5 text-primary shrink-0"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                    {f}
                  </li>
                ))}
              </ul>
              <Link
                href={plan.href}
                className={`block text-center py-3 rounded-xl font-medium transition ${
                  plan.highlighted
                    ? "bg-primary hover:bg-primary/90"
                    : "border border-border hover:bg-muted"
                }`}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
