"use client";

/**
 * บอร์ดประชาสัมพันธ์ — วางบนสุดหน้าเว็บขาย (หลัง Navbar)
 * อ่านจาก site_settings key = "announcements"
 */
import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { ChevronLeft, ChevronRight, Megaphone, ExternalLink, X } from "lucide-react";

export type AnnouncementItem = {
  id: string;
  title: string;
  body?: string;
  image_url?: string;
  link_url?: string;
  link_label?: string;
  active: boolean;
  sort_order?: number;
  starts_at?: string | null;
  ends_at?: string | null;
};

function isLive(a: AnnouncementItem, now: number) {
  // ต้องเปิดใช้งาน และมีอย่างน้อยหัวข้อหรือรูป
  if (a.active === false) return false;
  if (!(a.title || "").trim() && !(a.image_url || "").trim()) return false;

  const startRaw = (a.starts_at || "").trim();
  const endRaw = (a.ends_at || "").trim();

  if (startRaw) {
    const t = new Date(startRaw).getTime();
    // วันที่พัง / ว่าง ไม่กรองทิ้ง
    if (!Number.isNaN(t) && now < t) return false;
  }
  if (endRaw) {
    const t = new Date(endRaw).getTime();
    if (!Number.isNaN(t) && now > t) return false;
  }
  return true;
}

export default function AnnouncementBoard() {
  const [items, setItems] = useState<AnnouncementItem[]>([]);
  const [idx, setIdx] = useState(0);
  const [dismissed, setDismissed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const supabase = createClient();
        const { data } = await supabase
          .from("site_settings")
          .select("value")
          .eq("key", "announcements")
          .maybeSingle();
        if (cancelled) return;
        const raw = data?.value as
          | AnnouncementItem[]
          | { items?: AnnouncementItem[] }
          | null
          | undefined;
        const list: AnnouncementItem[] = (
          Array.isArray(raw)
            ? raw
            : Array.isArray(raw?.items)
              ? raw.items!
              : []
        ).map((x, i) => ({
          ...x,
          id: x.id || `a_${i}`,
          title: x.title || "",
          active: x.active !== false,
          sort_order: Number(x.sort_order) || i,
        }));
        setItems(list);
      } catch {
        // โหลดไม่สำเร็จ — ไม่แสดงบอร์ด
      } finally {
        if (!cancelled) setLoaded(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const live = useMemo(() => {
    const now = Date.now();
    return items
      .filter((a) => isLive(a, now))
      .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
  }, [items]);

  useEffect(() => {
    if (live.length <= 1) return;
    const t = setInterval(() => {
      setIdx((i) => (i + 1) % live.length);
    }, 6000);
    return () => clearInterval(t);
  }, [live.length]);

  useEffect(() => {
    setIdx(0);
  }, [live.length]);

  if (!loaded || dismissed || live.length === 0) return null;

  const cur = live[Math.min(idx, live.length - 1)];
  if (!cur) return null;

  const go = (d: number) => {
    setIdx((i) => (i + d + live.length) % live.length);
  };

  return (
    <section
      aria-label="ประชาสัมพันธ์"
      className="relative border-b border-amber-500/20 bg-gradient-to-r from-amber-500/10 via-orange-500/5 to-violet-500/10"
    >
      <div className="max-w-6xl mx-auto px-4 pt-20 pb-3 sm:pt-22">
        <div className="flex items-center gap-2 mb-2 text-[11px] font-semibold uppercase tracking-wider text-amber-300/90">
          <Megaphone className="h-3.5 w-3.5" />
          บอร์ดประชาสัมพันธ์
          {live.length > 1 && (
            <span className="text-slate-500 font-normal normal-case tracking-normal">
              · {idx + 1}/{live.length}
            </span>
          )}
          <button
            type="button"
            onClick={() => setDismissed(true)}
            className="ml-auto rounded-md p-1 text-slate-500 hover:bg-white/5 hover:text-slate-300"
            aria-label="ปิดบอร์ด"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0B0F1A]/80 shadow-xl shadow-black/30">
          {/* โปสเตอร์แนวนอน */}
          {cur.image_url ? (
            <div className="relative aspect-[21/9] sm:aspect-[24/9] w-full bg-slate-900">
              <img
                src={cur.image_url}
                alt={cur.title}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6">
                <h2 className="text-lg sm:text-2xl font-bold text-white drop-shadow">
                  {cur.title}
                </h2>
                {cur.body && (
                  <p className="mt-1 max-w-3xl text-sm text-slate-200/90 line-clamp-2">
                    {cur.body}
                  </p>
                )}
                {cur.link_url && (
                  <a
                    href={cur.link_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-amber-500 px-4 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-400"
                  >
                    {cur.link_label || "ดูรายละเอียด"}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row gap-4 p-5 sm:p-6 items-start">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300">
                <Megaphone className="h-6 w-6" />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-lg font-bold text-white">{cur.title}</h2>
                {cur.body && (
                  <p className="mt-1 text-sm text-slate-300 whitespace-pre-wrap">
                    {cur.body}
                  </p>
                )}
                {cur.link_url && (
                  <a
                    href={cur.link_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-amber-500 px-4 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-400"
                  >
                    {cur.link_label || "ดูรายละเอียด"}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          )}

          {live.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => go(-1)}
                className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-2 text-white hover:bg-black/70"
                aria-label="ก่อนหน้า"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-2 text-white hover:bg-black/70"
                aria-label="ถัดไป"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
              <div className="absolute bottom-3 right-4 flex gap-1.5">
                {live.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setIdx(i)}
                    className={`h-1.5 rounded-full transition-all ${
                      i === idx ? "w-6 bg-amber-400" : "w-1.5 bg-white/40"
                    }`}
                    aria-label={`สไลด์ ${i + 1}`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
