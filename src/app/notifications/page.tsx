import Link from "next/link";
import { redirect } from "next/navigation";
import { Bell, CheckCircle2 } from "lucide-react";
import { createServerSupabase } from "@/lib/supabase/server";
import { AppShell } from "@/components/layout/AppShell";

export default async function NotificationsPage() {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login?redirect=/notifications");

  const [{ data: profile }, { data: roleRows }, { data: items }] = await Promise.all([
    supabase.from("profiles").select("full_name, district").eq("id", user.id).single(),
    supabase.from("user_roles").select("role").eq("user_id", user.id),
    supabase
      .from("notifications")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(30),
  ]);
    await supabase
    .from("notifications")
    .update({ is_read: true })
    .eq("user_id", user.id)
    .eq("is_read", false);


  return (
    <AppShell
      userName={profile?.full_name || "Member"}
      district={profile?.district || "Chennai"}
      roles={roleRows?.map((r) => r.role) || ["user"]}
    >
      <div className="max-w-3xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#101D32]">Notifications</h1>
          <p className="text-sm text-[#5A6B82] mt-1">
            Real-time updates on your requests, volunteer matches, and organization verification.
          </p>
        </div>

        <div className="card-surface divide-y divide-[#E7EDF4]">
          {!items || items.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <Bell className="w-7 h-7 text-[#13B8A6] mx-auto" />
              <p className="text-sm font-semibold text-[#101D32]">You&apos;re all caught up!</p>
              <p className="text-xs text-[#5A6B82]">
                Alerts for request approvals, volunteer applications, and blood requests will appear here.
              </p>
            </div>
          ) : (
            items.map((n: any) => (
              <div key={n.id} className="p-4 flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-[#13B8A6] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-bold text-[#101D32]">{n.title}</p>
                    <p className="text-xs text-[#5A6B82] mt-0.5">{n.body}</p>
                  </div>
                </div>
                {n.link && (
                  <Link href={n.link} className="text-xs font-semibold text-[#0D9488] hover:underline shrink-0">
                    Open →
                  </Link>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </AppShell>
  );
}
