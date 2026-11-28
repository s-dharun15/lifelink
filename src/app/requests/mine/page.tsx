import Link from "next/link";
import { redirect } from "next/navigation";
import { PlusCircle, Calendar, MapPin, Users, ArrowRight } from "lucide-react";
import { createServerSupabase } from "@/lib/supabase/server";
import { AppShell } from "@/components/layout/AppShell";

export default async function MyRequestsPage() {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login?redirect=/requests/mine");

  const [{ data: profile }, { data: roleRows }, { data: requests }] = await Promise.all([
    supabase.from("profiles").select("full_name, district").eq("id", user.id).single(),
    supabase.from("user_roles").select("role").eq("user_id", user.id),
    supabase
      .from("assistance_requests")
      .select("id, title, description, status, urgency, district, service_area, people_count, required_by, created_at")
      .eq("requester_id", user.id)
      .order("created_at", { ascending: false }),
  ]);

  return (
    <AppShell
      userName={profile?.full_name || user.email || "Member"}
      district={profile?.district || "Chennai"}
      roles={roleRows?.map((r) => r.role) || ["user"]}
    >
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#101D32]">My Assistance Requests</h1>
            <p className="text-sm text-[#5A6B82] mt-1">Track status updates, volunteer applications, and completion.</p>
          </div>
          <Link
            href="/requests/new"
            className="inline-flex items-center gap-2 bg-[#13B8A6] hover:bg-[#0D9488] text-white text-sm font-semibold px-4 py-2.5 rounded-xl self-start transition"
          >
            <PlusCircle className="w-4 h-4" />
            Create Request
          </Link>
        </div>

        {!requests || requests.length === 0 ? (
          <div className="card-surface p-12 text-center">
            <p className="font-semibold text-[#101D32]">You haven&apos;t created any requests yet</p>
            <p className="text-xs text-[#5A6B82] mt-1 mb-5">
              Post a community assistance request to connect with verified local volunteers.
            </p>
            <Link
              href="/requests/new"
              className="inline-flex items-center gap-2 bg-[#101D32] text-white text-xs font-semibold px-4 py-2.5 rounded-xl"
            >
              <PlusCircle className="w-4 h-4 text-[#13B8A6]" />
              Submit First Request
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {requests.map((req) => (
              <Link
                key={req.id}
                href={`/requests/${req.id}`}
                className="card-surface p-5 hover:border-[#13B8A6] transition flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-200 capitalize">
                      {req.status.replace("_", " ")}
                    </span>
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 capitalize">
                      {req.urgency} urgency
                    </span>
                  </div>
                  <h2 className="text-base font-bold text-[#101D32]">{req.title}</h2>
                  <p className="text-xs text-[#5A6B82] line-clamp-1">{req.description}</p>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-[#5A6B82] pt-1">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#13B8A6]" />
                      {req.service_area}, {req.district}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-[#13B8A6]" />
                      {req.people_count} people
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-[#13B8A6]" />
                      By {req.required_by}
                    </span>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D9488] shrink-0">
                  Manage <ArrowRight className="w-4 h-4" />
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
