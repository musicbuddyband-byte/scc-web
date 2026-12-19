import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { Resend } from "resend";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { subject, message, email } = body;

    if (!subject || !message) {
      return NextResponse.json(
        { error: "กรุณากรอกหัวข้อและรายละเอียด" },
        { status: 400 }
      );
    }

    // 1. บันทึกลง Supabase
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const fullMessage = email
      ? `อีเมลติดต่อกลับ: ${email}\n\n${message}`
      : message;

    const { error: insertError } = await supabase
      .from("support_tickets")
      .insert({
        user_id: user?.id || null,
        subject,
        message: fullMessage,
        status: "open",
      });

    if (insertError) {
      console.error("Supabase insert error:", insertError);
      // ยังส่งอีเมลต่อได้ แม้บันทึก DB ไม่สำเร็จ (optional)
    }

       // 2. ส่งอีเมลแจ้งเตือน
    const adminEmail = process.env.ADMIN_EMAIL || "smartcost9@gmail.com";
    const apiKey = process.env.RESEND_API_KEY;

    if (apiKey) {
      const resend = new Resend(apiKey);   // ← ต้องมีบรรทัดนี้

      const { error: emailError } = await resend.emails.send({
        from: "Smart Cost Code <onboarding@resend.dev>",
        to: [adminEmail],
        subject: `[SCC แจ้งปัญหา] ${subject}`,
        html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #1e40af;">มีผู้แจ้งปัญหาใหม่</h2>
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 8px 0; color: #64748b; width: 120px;">หัวข้อ</td>
                <td style="padding: 8px 0; font-weight: 600;">${subject}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #64748b;">อีเมลติดต่อ</td>
                <td style="padding: 8px 0;">${email || user?.email || "ไม่ระบุ"}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #64748b;">User ID</td>
                <td style="padding: 8px 0; font-size: 12px; color: #94a3b8;">${user?.id || "ไม่ได้ login"}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #64748b; vertical-align: top;">รายละเอียด</td>
                <td style="padding: 8px 0; white-space: pre-wrap;">${message}</td>
              </tr>
            </table>
            <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
            <p style="color: #94a3b8; font-size: 13px;">
              อีเมลนี้ส่งอัตโนมัติจากระบบ Smart Cost Code
            </p>
          </div>
        `,
      });

      if (emailError) {
        console.error("Resend error:", emailError);
        return NextResponse.json(
          { error: "บันทึกแล้ว แต่ส่งอีเมลไม่สำเร็จ กรุณาตรวจสอบใน Admin" },
          { status: 500 }
        );
      }
    } else {
      console.warn("RESEND_API_KEY ไม่ได้ตั้งค่า — ข้ามการส่งอีเมล");
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Support API error:", err);
    return NextResponse.json(
      { error: "เกิดข้อผิดพลาดภายในระบบ" },
      { status: 500 }
    );
  }
}
