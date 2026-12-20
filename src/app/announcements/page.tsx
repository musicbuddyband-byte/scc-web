"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Megaphone, ArrowLeft, CheckCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

type Announcement = {
  id: string;
  title: string;
  body: string;
  created_at: string;
};

export default function AnnouncementsBoardPage() {
  const router = useRouter();
  const [items, setItems] = useState<Announcement[]>([]);
  const [readIds, setReadIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        router.replace("/login");
        return;
      }
      setUserId(user.id);

      const { data: list } = await supabase
        .from("announcements")
        .select("id, title, body, created_at")
        .eq("published", true)
        .order("created_at", { ascending: false })
        .limit(50);

      setItems((list as Announcement[]) || []);

      const { data: reads } = await supabase
        .from("announcement_reads")
        .select("announcement_id")
        .eq("user_id", user.id);

      const ids = new Set(
        (reads || []).map((r: { announcement_id: string }) => r.announcement_id)
      );
      setReadIds(ids);

      // มาร์คว่าอ่านทั้งหมดเมื่อเปิดหน้า
      if (list?.length) {
        const rows = list.map((a) => ({
          user_id: user.id,
          announcement_id: a.id,
        }));
        await supabase.from("announcement_reads").upsert(rows, {
          onConflict: "user_id,announcement_id",
        });
        setReadIds(new Set(list.map((a) => a.id)));
        try {
          sessionStorage.setItem("scc_ann_read_all", String(Date.now()));
        } catch {
          /* ignore */
        }
      }

      setLoading(false);
    };
    void load();
  }, [router]);

  const formatDate = (v: string) => {
    try {
      return new Date(v).toLocaleString("th-TH", {
        dateStyle: "medium",
        timeStyle: "short",
      });
    } catch {
      return v;
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0F1A] text-white">
      <Navbar />
      <main className="pt-24 pb-16 px-4">
        <div className="max-w-2xl mx-auto">
          <Link
            href="/account"
            className="inline-flex items-center gap-1 text-sm text-slate-400 hover:text-white mb-6"
          >
            <ArrowLeft size={14} /> กลับโปรไฟล์
          </Link>

          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-sky-500/20 to-violet-500/20 border border-white/10 flex items-center justify-center">
              <Megaphone className="text-sky-400" size={22} />
            </div>
            <div>
              <h1 className="text-2xl font-bold">บอร์ดประกาศ</h1>
              <p className="text-sm text-slate-400">
                ข่าวสารและประกาศจากทีม Smart Cost Code
              </p>
            </div>
          </div>

          {loading ? (
            <p className="text-slate-500 text-sm">กำลังโหลด...</p>
          ) : items.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-white/15 p-10 text-center text-slate-500">
              ยังไม่มีประกาศ
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((a) => {
                const isNew = userId ? !readIds.has(a.id) : false;
                return (
                  <article
                    key={a.id}
                    className={`rounded-3xl border p-5 transition ${
                      isNew
                        ? "border-sky-500/40 bg-sky-500/5"
                        : "border-white/10 bg-white/[0.03]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <h2 className="font-semibold text-lg leading-snug">
                        {a.title}
                      </h2>
                      {isNew ? (
                        <span className="shrink-0 text-[10px] uppercase tracking-wide px-2 py-0.5 rounded-full bg-sky-500 text-white">
                          ใหม่
                        </span>
                      ) : (
                        <span className="shrink-0 text-slate-600" title="อ่านแล้ว">
                          <CheckCheck size={16} />
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      {formatDate(a.created_at)}
                    </p>
                    <div className="mt-3 text-sm text-slate-300 whitespace-pre-wrap leading-relaxed">
                      {a.body}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
