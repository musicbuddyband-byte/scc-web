export type Profile = {
  id: string;
  email: string;
  full_name: string | null;
  company: string | null;
  phone: string | null;
  role: "user" | "admin";
  plan: "free" | "basic" | "pro" | "enterprise";
  expiry_date: string | null;
  created_at: string;
  last_seen: string | null;
  active_session_id: string | null;
  last_ip: string | null;
};

export type SupportTicket = {
  id: string;
  user_id: string;
  subject: string;
  message: string;
  status: "open" | "in_progress" | "resolved" | "closed";
  created_at: string;
};
