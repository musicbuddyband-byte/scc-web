export type Profile = {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  role: "user" | "admin";
  plan: "free" | "basic" | "pro" | "enterprise";
  plan_expires_at: string | null;
  created_at: string;
  last_seen: string | null;
};

export type SupportTicket = {
  id: string;
  user_id: string;
  subject: string;
  message: string;
  status: "open" | "in_progress" | "resolved" | "closed";
  created_at: string;
};
