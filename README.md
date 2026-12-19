# Smart Cost Code - Website

เว็บไซต์สำหรับสมัครสมาชิก / ขาย / จัดการระบบประมาณราคา BOQ (Smart Cost Code)

## Tech Stack

- **Next.js 15** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **Supabase** (Auth + Database)
- **Framer Motion** (จะเพิ่มทีหลัง)
- **Recharts** (กราฟ)

## โครงสร้างโฟลเดอร์

```
src/
├── app/
│   ├── page.tsx              # Landing page
│   ├── login/                # เข้าสู่ระบบ
│   ├── register/             # สมัครสมาชิก
│   ├── forgot-password/      # ลืมรหัสผ่าน
│   ├── pricing/              # แพ็กเกจ
│   └── admin/                # แดชบอร์ด Admin
├── components/               # UI components (จะเพิ่มทีหลัง)
├── lib/
│   ├── supabase/
│   │   ├── client.ts         # Browser client
│   │   └── server.ts         # Server client
│   └── utils.ts
├── types/
│   └── database.ts
└── middleware.ts             # Auth protection
```

## วิธีเริ่มต้น

### 1. ติดตั้ง dependencies

```bash
cd scc-web
npm install
```

### 2. ตั้งค่า Environment Variables

คัดลอกไฟล์ `.env.example` เป็น `.env.local` แล้วใส่ค่าจาก Supabase:

```bash
cp .env.example .env.local
```

ไปที่ [Supabase Dashboard](https://supabase.com/dashboard) → Project Settings → API  
แล้วใส่:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 3. สร้าง Table ใน Supabase

รัน SQL นี้ใน Supabase SQL Editor:

```sql
-- Profiles table
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text,
  full_name text,
  phone text,
  role text default 'user' check (role in ('user', 'admin')),
  plan text default 'free' check (plan in ('free', 'basic', 'pro', 'enterprise')),
  plan_expires_at timestamptz,
  last_seen timestamptz,
  created_at timestamptz default now()
);

-- Enable RLS
alter table public.profiles enable row level security;

-- Policies
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Support tickets
create table public.support_tickets (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade,
  subject text not null,
  message text not null,
  status text default 'open' check (status in ('open', 'in_progress', 'resolved', 'closed')),
  created_at timestamptz default now()
);

alter table public.support_tickets enable row level security;

create policy "Users can create tickets"
  on public.support_tickets for insert
  with check (auth.uid() = user_id);

create policy "Users can view own tickets"
  on public.support_tickets for select
  using (auth.uid() = user_id);
```

### 4. รันโปรเจกต์

```bash
npm run dev
```

เปิด http://localhost:3000

## ขั้นตอนถัดไป

1. ออกแบบ UI ให้สวย + เพิ่ม Framer Motion
2. เชื่อม Line OA
3. พัฒนาหน้า Admin ให้ครบ
4. เพิ่มระบบชำระเงิน (ถ้าต้องการ)
5. เชื่อมกับแอป SCC จริง

## Git

```bash
git init
git add .
git commit -m "Initial commit: Smart Cost Code website structure"
```
