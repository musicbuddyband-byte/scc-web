"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Bank = {
  bank: string;
  account_number: string;
  account_name: string;
  note: string;
  /** URL รูป QR พร้อมเพย์ / โอน (อัปโหลดจากแอดมิน) */
  qr_url: string;
};

const emptyBank: Bank = {
  bank: "",
  account_number: "",
  account_name: "",
  note: "",
  qr_url: "",
};

type AnnouncementItem = {
  id: string;
  title: string;
  body: string;
  image_url: string;
  link_url: string;
  link_label: string;
  active: boolean;
  sort_order: number;
  starts_at: string;
  ends_at: string;
};

function newAnnouncement(): AnnouncementItem {
  return {
    id: `a_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    title: "",
    body: "",
    image_url: "",
    link_url: "",
    link_label: "ดูรายละเอียด",
    active: true,
    sort_order: 0,
    starts_at: "",
    ends_at: "",
  };
}

export default function AdminSettings() {
  const [bank, setBank] = useState<Bank>(emptyBank);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [qrUploading, setQrUploading] = useState(false);
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [annMsg, setAnnMsg] = useState("");
  const [annSaving, setAnnSaving] = useState(false);
  const [imgUploadingId, setImgUploadingId] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    supabase
      .from("site_settings")
      .select("value")
      .eq("key", "bank_account")
      .maybeSingle()
      .then(({ data }) => {
        if (data?.value) {
          setBank({
            bank: data.value.bank || "",
            account_number: data.value.account_number || "",
            account_name: data.value.account_name || "",
            note: data.value.note || "",
            qr_url: data.value.qr_url || "",
          });
        }
      });

    supabase
      .from("site_settings")
      .select("value")
      .eq("key", "announcements")
      .maybeSingle()
      .then(({ data }) => {
        const raw = data?.value;
        const list = Array.isArray(raw)
          ? raw
          : Array.isArray(raw?.items)
            ? raw.items
            : [];
        setAnnouncements(
          list.map((x: Partial<AnnouncementItem>, i: number) => ({
            id: x.id || `a_${i}`,
            title: x.title || "",
            body: x.body || "",
            image_url: x.image_url || "",
            link_url: x.link_url || "",
            link_label: x.link_label || "ดูรายละเอียด",
            active: x.active !== false,
            sort_order: Number(x.sort_order) || i,
            starts_at: x.starts_at || "",
            ends_at: x.ends_at || "",
          }))
        );
      });
  }, []);

  const save = async (next?: Bank) => {
    setLoading(true);
    setMsg("");
    const payload = next || bank;
    const supabase = createClient();
    const { error } = await supabase.from("site_settings").upsert({
      key: "bank_account",
      value: payload,
      updated_at: new Date().toISOString(),
    });
    setLoading(false);
    if (error) {
      setMsg(error.message);
      return false;
    }
    setMsg("บันทึกแล้ว — หน้า /renew ใช้ค่านี้ทันที (บัญชี + QR)");
    return true;
  };

  const onQrFile = async (file: File | null) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setMsg("ไฟล์ QR ต้องเป็นรูปภาพ (PNG / JPG / WEBP)");
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setMsg("รูป QR ต้องไม่เกิน 4 MB");
      return;
    }

    setQrUploading(true);
    setMsg("");
    const supabase = createClient();
    const path = `payment-qr/qr_${Date.now()}.${file.name.split(".").pop() || "png"}`;

    const { error: upErr } = await supabase.storage
      .from("payment-slips")
      .upload(path, file, { upsert: true, contentType: file.type });

    if (upErr) {
      setQrUploading(false);
      setMsg(
        "อัปโหลด QR ไม่สำเร็จ: " +
          upErr.message +
          " — ตรวจว่า bucket payment-slips อนุญาตอัปโหลด (หรือสร้าง policy ให้แอดมิน)"
      );
      return;
    }

    const { data: pub } = supabase.storage.from("payment-slips").getPublicUrl(path);
    const next = { ...bank, qr_url: pub.publicUrl };
    setBank(next);
    setQrUploading(false);
    await save(next);
  };

  const clearQr = async () => {
    const next = { ...bank, qr_url: "" };
    setBank(next);
    await save(next);
  };

  const saveAnnouncements = async (list?: AnnouncementItem[]) => {
    setAnnSaving(true);
    setAnnMsg("");
    const payload = (list ?? announcements)
      .slice()
      .map((a, i) => ({
        ...a,
        title: (a.title || "").trim(),
        body: (a.body || "").trim(),
        // ว่าง = ไม่จำกัดช่วงเวลา (อย่าส่ง string ว่างไปทำวันที่พัง)
        starts_at: (a.starts_at || "").trim() || null,
        ends_at: (a.ends_at || "").trim() || null,
        sort_order: Number.isFinite(Number(a.sort_order)) ? Number(a.sort_order) : i,
        active: a.active !== false,
      }))
      .sort((a, b) => a.sort_order - b.sort_order);

    const activeCount = payload.filter((a) => a.active && a.title).length;
    if (payload.some((a) => a.active && !a.title)) {
      setAnnSaving(false);
      setAnnMsg("มีรายการที่เปิดแสดงแต่ยังไม่มีหัวข้อ — กรอกหัวข้อก่อนบันทึก");
      return false;
    }

    const supabase = createClient();
    const { error } = await supabase.from("site_settings").upsert(
      {
        key: "announcements",
        value: { items: payload },
        updated_at: new Date().toISOString(),
      },
      { onConflict: "key" }
    );
    setAnnSaving(false);
    if (error) {
      setAnnMsg("บันทึกไม่สำเร็จ: " + error.message);
      return false;
    }
    setAnnouncements(
      payload.map((a) => ({
        ...a,
        starts_at: a.starts_at || "",
        ends_at: a.ends_at || "",
      }))
    );
    setAnnMsg(
      `บันทึกแล้ว ${payload.length} รายการ (แสดงบนเว็บ ${activeCount} รายการ) — รีเฟรชหน้าแรกเว็บขาย`
    );
    return true;
  };

  const onAnnImage = async (id: string, file: File | null) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setAnnMsg("ไฟล์ต้องเป็นรูปภาพ (แนะนำแนวนอน 21:9 หรือ 16:9)");
      return;
    }
    if (file.size > 6 * 1024 * 1024) {
      setAnnMsg("รูปต้องไม่เกิน 6 MB");
      return;
    }
    setImgUploadingId(id);
    setAnnMsg("");
    const supabase = createClient();
    const ext = file.name.split(".").pop() || "jpg";
    const path = `announcements/poster_${id}_${Date.now()}.${ext}`;
    const { error: upErr } = await supabase.storage
      .from("payment-slips")
      .upload(path, file, { upsert: true, contentType: file.type });
    if (upErr) {
      setImgUploadingId(null);
      setAnnMsg("อัปโหลดรูปไม่สำเร็จ: " + upErr.message);
      return;
    }
    const { data: pub } = supabase.storage.from("payment-slips").getPublicUrl(path);
    setAnnouncements((prev) =>
      prev.map((a) => (a.id === id ? { ...a, image_url: pub.publicUrl } : a))
    );
    setImgUploadingId(null);
    setAnnMsg("อัปโหลดรูปแล้ว — กดบันทึกบอร์ดเพื่อเผยแพร่");
  };

  return (
    <div className="space-y-8">
    {/* ===== บอร์ดประชาสัมพันธ์ ===== */}
    <div className="rounded-2xl border border-amber-500/25 bg-amber-500/5 p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-semibold text-amber-100">บอร์ดประชาสัมพันธ์ (หน้าแรกเว็บขาย)</h2>
          <p className="text-xs text-slate-500 mt-1">
            แสดงบนสุดของหน้าแรก · แนบโปสเตอร์แนวนอน · โปรโมท / แจ้งกิจกรรม · เปิด-ปิดรายการได้
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() =>
              setAnnouncements((prev) => [
                ...prev,
                { ...newAnnouncement(), sort_order: prev.length },
              ])
            }
            className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs text-amber-100 hover:bg-amber-500/20"
          >
            + เพิ่มรายการ
          </button>
          <button
            type="button"
            disabled={annSaving}
            onClick={() => void saveAnnouncements()}
            className="rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-50"
          >
            {annSaving ? "กำลังบันทึก..." : "บันทึกบอร์ด"}
          </button>
        </div>
      </div>

      {annMsg && (
        <p className="text-xs text-slate-300 rounded-lg border border-white/10 bg-black/20 px-3 py-2">
          {annMsg}
        </p>
      )}

      {announcements.length === 0 && (
        <p className="text-sm text-slate-500">ยังไม่มีรายการ — กด「+ เพิ่มรายการ」</p>
      )}

      <div className="space-y-4">
        {announcements
          .slice()
          .sort((a, b) => a.sort_order - b.sort_order)
          .map((a, i) => (
            <div
              key={a.id}
              className="rounded-xl border border-white/10 bg-[#0B0F1A]/60 p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center gap-2 justify-between">
                <span className="text-xs text-slate-500">#{i + 1}</span>
                <div className="flex items-center gap-3 text-xs">
                  <label className="flex items-center gap-1.5 text-slate-300">
                    <input
                      type="checkbox"
                      checked={a.active}
                      onChange={(e) =>
                        setAnnouncements((prev) =>
                          prev.map((x) =>
                            x.id === a.id ? { ...x, active: e.target.checked } : x
                          )
                        )
                      }
                    />
                    แสดงบนเว็บ
                  </label>
                  <button
                    type="button"
                    className="text-rose-400 hover:underline"
                    onClick={() =>
                      setAnnouncements((prev) => prev.filter((x) => x.id !== a.id))
                    }
                  >
                    ลบ
                  </button>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="text-xs text-slate-400">หัวข้อ</label>
                  <input
                    value={a.title}
                    onChange={(e) =>
                      setAnnouncements((prev) =>
                        prev.map((x) =>
                          x.id === a.id ? { ...x, title: e.target.value } : x
                        )
                      )
                    }
                    className="w-full mt-1 px-3 py-2 rounded-lg bg-[#0B0F1A] border border-white/10 text-sm"
                    placeholder="โปรโมท / ชื่องาน / แจ้งกิจกรรม"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs text-slate-400">รายละเอียด</label>
                  <textarea
                    value={a.body}
                    onChange={(e) =>
                      setAnnouncements((prev) =>
                        prev.map((x) =>
                          x.id === a.id ? { ...x, body: e.target.value } : x
                        )
                      )
                    }
                    rows={2}
                    className="w-full mt-1 px-3 py-2 rounded-lg bg-[#0B0F1A] border border-white/10 text-sm"
                    placeholder="ข้อความสั้น ๆ ใต้หัวข้อ"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400">ลิงก์ (ถ้ามี)</label>
                  <input
                    value={a.link_url}
                    onChange={(e) =>
                      setAnnouncements((prev) =>
                        prev.map((x) =>
                          x.id === a.id ? { ...x, link_url: e.target.value } : x
                        )
                      )
                    }
                    className="w-full mt-1 px-3 py-2 rounded-lg bg-[#0B0F1A] border border-white/10 text-sm"
                    placeholder="https://..."
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400">ข้อความปุ่มลิงก์</label>
                  <input
                    value={a.link_label}
                    onChange={(e) =>
                      setAnnouncements((prev) =>
                        prev.map((x) =>
                          x.id === a.id ? { ...x, link_label: e.target.value } : x
                        )
                      )
                    }
                    className="w-full mt-1 px-3 py-2 rounded-lg bg-[#0B0F1A] border border-white/10 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400">ลำดับ (น้อย = ก่อน)</label>
                  <input
                    type="number"
                    value={a.sort_order}
                    onChange={(e) =>
                      setAnnouncements((prev) =>
                        prev.map((x) =>
                          x.id === a.id
                            ? { ...x, sort_order: Number(e.target.value) || 0 }
                            : x
                        )
                      )
                    }
                    className="w-full mt-1 px-3 py-2 rounded-lg bg-[#0B0F1A] border border-white/10 text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-xs text-slate-400">เริ่มแสดง</label>
                    <input
                      type="datetime-local"
                      value={a.starts_at}
                      onChange={(e) =>
                        setAnnouncements((prev) =>
                          prev.map((x) =>
                            x.id === a.id ? { ...x, starts_at: e.target.value } : x
                          )
                        )
                      }
                      className="w-full mt-1 px-2 py-2 rounded-lg bg-[#0B0F1A] border border-white/10 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400">สิ้นสุด</label>
                    <input
                      type="datetime-local"
                      value={a.ends_at}
                      onChange={(e) =>
                        setAnnouncements((prev) =>
                          prev.map((x) =>
                            x.id === a.id ? { ...x, ends_at: e.target.value } : x
                          )
                        )
                      }
                      className="w-full mt-1 px-2 py-2 rounded-lg bg-[#0B0F1A] border border-white/10 text-xs"
                    />
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-white/10 bg-black/20 p-3 space-y-2">
                <p className="text-xs text-slate-400">
                  โปสเตอร์แนวนอน (แนะนำ 1920×720 หรือ 21:9)
                </p>
                {a.image_url ? (
                  <div className="space-y-2">
                    <img
                      src={a.image_url}
                      alt=""
                      className="w-full max-h-40 object-cover rounded-lg border border-white/10"
                    />
                    <div className="flex flex-wrap gap-2 text-xs">
                      <label className="cursor-pointer rounded-lg border border-white/15 px-3 py-1.5 hover:bg-white/5">
                        {imgUploadingId === a.id ? "กำลังอัปโหลด..." : "เปลี่ยนรูป"}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            void onAnnImage(a.id, e.target.files?.[0] || null)
                          }
                        />
                      </label>
                      <button
                        type="button"
                        className="text-rose-400 hover:underline"
                        onClick={() =>
                          setAnnouncements((prev) =>
                            prev.map((x) =>
                              x.id === a.id ? { ...x, image_url: "" } : x
                            )
                          )
                        }
                      >
                        ลบรูป
                      </button>
                    </div>
                  </div>
                ) : (
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-white/20 px-4 py-6 text-xs text-slate-400 hover:bg-white/5 w-full justify-center">
                    {imgUploadingId === a.id
                      ? "กำลังอัปโหลด..."
                      : "อัปโหลดโปสเตอร์แนวนอน"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        void onAnnImage(a.id, e.target.files?.[0] || null)
                      }
                    />
                  </label>
                )}
              </div>
            </div>
          ))}
      </div>
    </div>

    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-4">
      <div>
        <h2 className="font-semibold">ตั้งค่าชำระเงิน (หน้าต่ออายุ)</h2>
        <p className="text-xs text-slate-500 mt-1">
          บัญชีธนาคาร + รูป QR — แก้แล้วกดบันทึก ไม่ต้อง deploy ใหม่ · หน้า /renew อ่านจากตรงนี้
        </p>
      </div>

      {(
        [
          ["bank", "ธนาคาร"],
          ["account_number", "เลขบัญชี"],
          ["account_name", "ชื่อบัญชี"],
          ["note", "หมายเหตุ (แสดงใต้บัญชี)"],
        ] as const
      ).map(([key, label]) => (
        <div key={key}>
          <label className="text-xs text-slate-400">{label}</label>
          <input
            value={bank[key]}
            onChange={(e) => setBank((b) => ({ ...b, [key]: e.target.value }))}
            className="w-full mt-1 px-3 py-2 rounded-lg bg-[#0B0F1A] border border-white/10 text-sm"
          />
        </div>
      ))}

      <div className="rounded-xl border border-violet-500/25 bg-violet-500/5 p-4 space-y-3">
        <div>
          <p className="text-sm font-medium text-violet-200">QR สแกนโอน (PromptPay / ธนาคาร)</p>
          <p className="text-xs text-slate-500 mt-0.5">
            อัปโหลดรูป QR ที่ลูกค้าสแกนได้ — ยังต้องแนบสลิปหลังโอนเหมือนเดิม แอดมินเป็นคนอนุมัติ
          </p>
        </div>

        {bank.qr_url ? (
          <div className="flex flex-col sm:flex-row gap-4 items-start">
            <img
              src={bank.qr_url}
              alt="QR ชำระเงิน"
              className="h-40 w-40 object-contain rounded-xl border border-white/10 bg-white p-2"
            />
            <div className="space-y-2 text-xs text-slate-400 flex-1">
              <p className="break-all text-[10px] text-slate-600">{bank.qr_url}</p>
              <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-white/15 cursor-pointer hover:bg-white/5">
                <span>{qrUploading ? "กำลังอัปโหลด..." : "เปลี่ยนรูป QR"}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  disabled={qrUploading}
                  onChange={(e) => onQrFile(e.target.files?.[0] || null)}
                />
              </label>
              <button
                type="button"
                onClick={clearQr}
                className="block text-rose-400 hover:text-rose-300"
              >
                ลบ QR ออกจากหน้าต่ออายุ
              </button>
            </div>
          </div>
        ) : (
          <label className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 py-8 cursor-pointer hover:border-violet-500/40 hover:bg-violet-500/5 transition">
            <span className="text-sm text-slate-300">
              {qrUploading ? "กำลังอัปโหลด..." : "เลือกไฟล์รูป QR"}
            </span>
            <span className="text-[11px] text-slate-500">PNG / JPG ไม่เกิน 4 MB</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              disabled={qrUploading}
              onChange={(e) => onQrFile(e.target.files?.[0] || null)}
            />
          </label>
        )}
      </div>

      <button
        type="button"
        onClick={() => save()}
        disabled={loading}
        className="px-4 py-2 rounded-lg bg-blue-600 text-sm disabled:opacity-50"
      >
        {loading ? "..." : "บันทึกบัญชีธนาคาร"}
      </button>
      {msg && (
        <p className={`text-xs ${msg.includes("สำเร็จ") || msg.includes("บันทึก") ? "text-emerald-400" : "text-amber-300"}`}>
          {msg}
        </p>
      )}
    </div>
    </div>
  );
}
