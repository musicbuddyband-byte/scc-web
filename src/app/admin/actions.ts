"use server";

import { createClient } from "@supabase/supabase-js";

function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );
}

function siteOrigin() {
  return (
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    "http://localhost:3000"
  );
}

const ORG_ROLES = ["owner", "admin", "member", "viewer"] as const;
type OrgRole = (typeof ORG_ROLES)[number];

function isOrgRole(v: string): v is OrgRole {
  return (ORG_ROLES as readonly string[]).includes(v);
}

export async function createUser(formData: {
  email: string;
  password: string;
  full_name: string;
  expiry_date: string;
  organization_id: string;
  org_role?: string;
  platform_role?: string;
}) {
  const email = formData.email?.trim();
  const password = formData.password;
  const organizationId = formData.organization_id?.trim();
  const orgRole: OrgRole = isOrgRole(formData.org_role || "")
    ? (formData.org_role as OrgRole)
    : "member";
  const platformRole =
    formData.platform_role === "admin" ? "admin" : "user";

  if (!email) return { success: false, message: "กรุณาระบุอีเมล" };
  if (!password || password.length < 8) {
    return { success: false, message: "รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร" };
  }
  if (!organizationId) {
    return { success: false, message: "กรุณาเลือกบริษัท/องค์กร" };
  }

  const supabaseAdmin = createAdminClient();

  const { data: orgRow, error: orgErr } = await supabaseAdmin
    .from("organizations")
    .select("id, name")
    .eq("id", organizationId)
    .maybeSingle();

  if (orgErr) return { success: false, message: orgErr.message };
  if (!orgRow) return { success: false, message: "ไม่พบองค์กรที่เลือก" };

  const { data: authData, error: authError } =
    await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });

  if (authError) return { success: false, message: authError.message };
  if (!authData.user) {
    return { success: false, message: "ไม่สามารถสร้างผู้ใช้ได้" };
  }

  const userId = authData.user.id;

  const { error: profileError } = await supabaseAdmin.from("profiles").upsert({
    id: userId,
    email,
    full_name: formData.full_name?.trim() || null,
    expiry_date: formData.expiry_date || null,
    role: platformRole,
    status: "approved",
    plan: "basic",
  });

  if (profileError) {
    try {
      await supabaseAdmin.auth.admin.deleteUser(userId);
    } catch {
      /* ignore */
    }
    return { success: false, message: profileError.message };
  }

  const { error: memberError } = await supabaseAdmin
    .from("organization_members")
    .insert({
      organization_id: organizationId,
      user_id: userId,
      role: orgRole,
    });

  if (memberError) {
    return {
      success: false,
      message: `สร้างบัญชีแล้ว แต่ผูกองค์กรไม่สำเร็จ: ${memberError.message}`,
    };
  }

  return {
    success: true,
    message: `สร้างผู้ใช้สำเร็จ · สังกัด ${orgRow.name} (${orgRole})`,
  };
}

export async function sendPasswordReset(email: string) {
  const trimmed = email?.trim();
  if (!trimmed) return { success: false, message: "ไม่พบอีเมล" };

  const supabaseAdmin = createAdminClient();
  const redirectTo = `${siteOrigin()}/reset-password`;

  const { error } = await supabaseAdmin.auth.resetPasswordForEmail(trimmed, {
    redirectTo,
  });

  if (error) return { success: false, message: error.message };
  return {
    success: true,
    message: `ส่งลิงก์รีเซ็ตรหัสไปที่ ${trimmed} แล้ว (ตรวจ Inbox และ Spam)`,
  };
}

export async function setTempPassword(userId: string, newPassword: string) {
  if (!userId) return { success: false, message: "ไม่พบ user id" };
  if (!newPassword || newPassword.length < 8) {
    return { success: false, message: "รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร" };
  }

  const supabaseAdmin = createAdminClient();
  const { error } = await supabaseAdmin.auth.admin.updateUserById(userId, {
    password: newPassword,
  });

  if (error) return { success: false, message: error.message };
  return {
    success: true,
    message:
      "ตั้งรหัสชั่วคราวสำเร็จ — แจ้งสมาชิกทันที ระบบไม่เก็บรหัสนี้ไว้ให้ดูซ้ำ",
  };
}

export async function setUserOrganization(formData: {
  user_id: string;
  organization_id: string;
  org_role?: string;
}) {
  const userId = formData.user_id?.trim();
  const organizationId = formData.organization_id?.trim();
  const orgRole: OrgRole = isOrgRole(formData.org_role || "")
    ? (formData.org_role as OrgRole)
    : "member";

  if (!userId || !organizationId) {
    return { success: false, message: "ข้อมูลไม่ครบ" };
  }

  const supabaseAdmin = createAdminClient();

  const { data: existing } = await supabaseAdmin
    .from("organization_members")
    .select("id")
    .eq("user_id", userId)
    .eq("organization_id", organizationId)
    .maybeSingle();

  if (existing?.id) {
    const { error } = await supabaseAdmin
      .from("organization_members")
      .update({ role: orgRole })
      .eq("id", existing.id);
    if (error) return { success: false, message: error.message };
    return { success: true, message: "อัปเดตบทบาทในองค์กรแล้ว" };
  }

  const { error } = await supabaseAdmin.from("organization_members").insert({
    user_id: userId,
    organization_id: organizationId,
    role: orgRole,
  });

  if (error) return { success: false, message: error.message };
  return { success: true, message: "เพิ่มสังกัดองค์กรแล้ว" };
}

export async function listOrganizations() {
  const supabaseAdmin = createAdminClient();
  const { data, error } = await supabaseAdmin
    .from("organizations")
    .select("id, name, slug, created_at")
    .order("name");
  if (error) {
    return {
      success: false as const,
      message: error.message,
      data: [] as Array<{
        id: string;
        name: string;
        slug: string | null;
        created_at?: string;
      }>,
    };
  }
  return { success: true as const, message: "ok", data: data || [] };
}

export async function createOrganization(formData: {
  name: string;
  slug?: string;
}) {
  const name = formData.name?.trim();
  if (!name) return { success: false, message: "กรุณาระบุชื่อบริษัท" };

  let slug = (formData.slug || name)
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9\u0e00-\u0e7f\-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  if (!slug) slug = `org-${Date.now().toString(36)}`;

  const supabaseAdmin = createAdminClient();
  const { data, error } = await supabaseAdmin
    .from("organizations")
    .insert({ name, slug })
    .select("id, name, slug")
    .single();

  if (error) {
    if (error.message.includes("duplicate") || error.code === "23505") {
      return { success: false, message: "slug ซ้ำ — ลองชื่อหรือ slug อื่น" };
    }
    return { success: false, message: error.message };
  }

  return {
    success: true,
    message: `สร้างบริษัท “${data.name}” แล้ว`,
    data,
  };
}

export async function updateOrganization(formData: {
  id: string;
  name: string;
  slug?: string;
}) {
  const id = formData.id?.trim();
  const name = formData.name?.trim();
  if (!id || !name) return { success: false, message: "ข้อมูลไม่ครบ" };

  const patch: { name: string; slug?: string } = { name };
  if (formData.slug !== undefined) {
    const slug = formData.slug
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9\u0e00-\u0e7f\-]/g, "")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");
    if (slug) patch.slug = slug;
  }

  const supabaseAdmin = createAdminClient();
  const { error } = await supabaseAdmin
    .from("organizations")
    .update(patch)
    .eq("id", id);

  if (error) {
    if (error.message.includes("duplicate") || error.code === "23505") {
      return { success: false, message: "slug ซ้ำ — ใช้ค่าอื่น" };
    }
    return { success: false, message: error.message };
  }

  return { success: true, message: "บันทึกชื่อบริษัทแล้ว" };
}

export async function getOrganizationUsage(organizationId: string) {
  const id = organizationId?.trim();
  if (!id) {
    return { success: false as const, message: "ไม่พบ id", usage: null };
  }

  const supabaseAdmin = createAdminClient();

  const [members, projects] = await Promise.all([
    supabaseAdmin
      .from("organization_members")
      .select("id", { count: "exact", head: true })
      .eq("organization_id", id),
    supabaseAdmin
      .from("projects")
      .select("id", { count: "exact", head: true })
      .eq("organization_id", id),
  ]);

  return {
    success: true as const,
    message: "ok",
    usage: {
      members: members.count ?? 0,
      projects: projects.count ?? 0,
      items: 0,
      standards: 0,
    },
  };
}

export async function deleteOrganization(formData: {
  id: string;
  confirmName: string;
  removeMembers?: boolean;
  removeCatalog?: boolean;
}) {
  const id = formData.id?.trim();
  const confirmName = formData.confirmName?.trim();
  if (!id || !confirmName) {
    return { success: false, message: "กรุณายืนยันชื่อบริษัท" };
  }

  const supabaseAdmin = createAdminClient();

  const { data: org, error: orgErr } = await supabaseAdmin
    .from("organizations")
    .select("id, name")
    .eq("id", id)
    .maybeSingle();

  if (orgErr) return { success: false, message: orgErr.message };
  if (!org) return { success: false, message: "ไม่พบบริษัท" };
  if (org.name !== confirmName) {
    return {
      success: false,
      message: "ชื่อที่ยืนยันไม่ตรงกับชื่อบริษัท — ยกเลิกการลบ",
    };
  }

  const usageRes = await getOrganizationUsage(id);
  const usage = usageRes.usage;
  if (!usage) {
    return {
      success: false,
      message: usageRes.message || "ตรวจการใช้งานไม่สำเร็จ",
    };
  }

  if (usage.projects > 0) {
    return {
      success: false,
      message: `ลบไม่ได้: ยังมีโปรเจกต์ ${usage.projects} รายการในบริษัทนี้`,
    };
  }

  if (formData.removeMembers !== false && usage.members > 0) {
    const { error: memErr } = await supabaseAdmin
      .from("organization_members")
      .delete()
      .eq("organization_id", id);
    if (memErr) {
      return {
        success: false,
        message: `ลบสมาชิกใน org ไม่สำเร็จ: ${memErr.message}`,
      };
    }
  }

  const { error: delErr } = await supabaseAdmin
    .from("organizations")
    .delete()
    .eq("id", id);

  if (delErr) return { success: false, message: delErr.message };
  return { success: true, message: `ลบบริษัท “${org.name}” แล้ว` };
}

export async function removeUserOrganization(formData: {
  user_id: string;
  organization_id: string;
}) {
  const userId = formData.user_id?.trim();
  const organizationId = formData.organization_id?.trim();
  if (!userId || !organizationId) {
    return { success: false, message: "ข้อมูลไม่ครบ" };
  }

  const supabaseAdmin = createAdminClient();
  const { error } = await supabaseAdmin
    .from("organization_members")
    .delete()
    .eq("user_id", userId)
    .eq("organization_id", organizationId);

  if (error) return { success: false, message: error.message };
  return { success: true, message: "ถอนสังกัดบริษัทแล้ว" };
}


/** อนุมัติคำขอสมัคร: สร้าง/อัปเดต profile + ผูก org + ตั้งอายุทดลอง 14 วัน */
export async function approveRegistration(requestId: string) {
  if (!requestId) return { success: false, message: "ไม่พบ id" };

  const supabaseAdmin = createAdminClient();

  const { data: req, error: reqErr } = await supabaseAdmin
    .from("registration_requests")
    .select("*")
    .eq("id", requestId)
    .maybeSingle();

  if (reqErr) return { success: false, message: reqErr.message };
  if (!req) return { success: false, message: "ไม่พบคำขอสมัคร" };
  if (req.status !== "pending") {
    return { success: false, message: "คำขอนี้ดำเนินการแล้ว" };
  }

  // หา user_id จาก auth ถ้ายังไม่มีใน request
  let userId = req.user_id as string | null;
  if (!userId && req.email) {
    const { data: listed } = await supabaseAdmin.auth.admin.listUsers({
      page: 1,
      perPage: 200,
    });
    const found = listed?.users?.find(
      (u) => (u.email || "").toLowerCase() === String(req.email).toLowerCase()
    );
    userId = found?.id || null;
  }

  if (!userId) {
    return {
      success: false,
      message: "ยังไม่พบบัญชี Auth ของอีเมลนี้ — ตรวจว่าผู้สมัครยืนยันอีเมลแล้วหรือยัง",
    };
  }

  // องค์กร
  let organizationId = req.organization_id as string | null;
  if (!organizationId && req.company_name) {
    const name = String(req.company_name).trim();
    const { data: existingOrg } = await supabaseAdmin
      .from("organizations")
      .select("id")
      .ilike("name", name)
      .maybeSingle();

    if (existingOrg?.id) {
      organizationId = existingOrg.id;
    } else {
      const slug =
        name
          .toLowerCase()
          .replace(/\s+/g, "-")
          .replace(/[^a-z0-9\u0e00-\u0e7f\-]/g, "")
          .replace(/-+/g, "-")
          .replace(/^-|-$/g, "") || `org-${Date.now().toString(36)}`;

      const { data: created, error: orgCreateErr } = await supabaseAdmin
        .from("organizations")
        .insert({ name, slug })
        .select("id")
        .single();

      if (orgCreateErr) {
        return {
          success: false,
          message: "สร้างบริษัทไม่สำเร็จ: " + orgCreateErr.message,
        };
      }
      organizationId = created.id;
    }
  }

  // วันหมดอายุ: trial = วันนี้ + 14
  let expiry: string | null = null;
  if (req.registration_type === "trial") {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    expiry = d.toISOString().slice(0, 10);
  }

  const { error: profileErr } = await supabaseAdmin.from("profiles").upsert(
    {
      id: userId,
      email: req.email,
      full_name: req.full_name,
      phone: req.phone,
      company_name: req.company_name,
      profession: req.profession,
      registration_type: req.registration_type,
      role: "user",
      plan: req.registration_type === "trial" ? "basic" : "free",
      status: "approved",
      expiry_date: expiry,
    },
    { onConflict: "id" }
  );

  if (profileErr) {
    return { success: false, message: "อัปเดต profile ไม่สำเร็จ: " + profileErr.message };
  }

  // ยืนยันอีเมลใน Auth (กันค้าง Waiting for verification)
  try {
    await supabaseAdmin.auth.admin.updateUserById(userId, {
      email_confirm: true,
    });
  } catch {
    /* ignore */
  }

  if (organizationId) {
    const orgRole = req.org_role || "member";
    const { data: mem } = await supabaseAdmin
      .from("organization_members")
      .select("id")
      .eq("user_id", userId)
      .eq("organization_id", organizationId)
      .maybeSingle();

    if (mem?.id) {
      await supabaseAdmin
        .from("organization_members")
        .update({ role: orgRole })
        .eq("id", mem.id);
    } else {
      await supabaseAdmin.from("organization_members").insert({
        user_id: userId,
        organization_id: organizationId,
        role: orgRole,
      });
    }
  }

  await supabaseAdmin
    .from("registration_requests")
    .update({
      status: "approved",
      reviewed_at: new Date().toISOString(),
      user_id: userId,
      organization_id: organizationId,
    })
    .eq("id", requestId);

  return {
    success: true,
    message:
      req.registration_type === "trial"
        ? "อนุมัติแล้ว · ทดลองใช้ 14 วัน · ผูกบริษัทแล้ว"
        : "อนุมัติแล้ว · ผูกบริษัทแล้ว",
  };
}

export async function rejectRegistration(requestId: string, note?: string) {
  if (!requestId) return { success: false, message: "ไม่พบ id" };
  const supabaseAdmin = createAdminClient();

  const { data: req } = await supabaseAdmin
    .from("registration_requests")
    .select("user_id")
    .eq("id", requestId)
    .maybeSingle();

  await supabaseAdmin
    .from("registration_requests")
    .update({
      status: "rejected",
      reviewed_at: new Date().toISOString(),
      admin_note: note || null,
    })
    .eq("id", requestId);

  if (req?.user_id) {
    await supabaseAdmin
      .from("profiles")
      .update({ status: "rejected" })
      .eq("id", req.user_id);
  }

  return { success: true, message: "ปฏิเสธคำขอแล้ว" };
}
