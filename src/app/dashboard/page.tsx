import Link from "next/link";
import { redirect } from "next/navigation";
import {
  PlusCircle,
  HandHelping,
  Users,
  Droplet,
  Award,
  Clock,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import { createServerSupabase } from "@/lib/supabase/server";
import { AppShell } from "@/components/layout/AppShell";


export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ demo?: string }>;
}) {
  const params = await searchParams;
  const isDemo = params.demo === "true";
  const supabase = await createServerSupabase();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && !isDemo) {
    redirect("/login");
  }

  let fullName = "Recruiter Demo";
  let district = "Chennai";
  let roles = ["user", "volunteer"];
  let myRequests: Array<{ id: string; title: string; status: string; urgency: string; created_at: string }> = [];
  let badgeCount = 1;

  if (user) {
    const [{ data: profile }, { data: roleRows }, { data: requests }, { count }] = await Promise.all([
      supabase.from("profiles").select("full_name, district").eq("id", user.id).single(),
      supabase.from("user_roles").select("role").eq("user_id", user.id),
      supabase
        .from("assistance_requests")
        .select("id, title, status, urgency, created_at")
        .eq("requester_id", user.id)
        .order("created_at", { ascending: false })
        .limit(5),
      supabase
        .from("user_achievements")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id),
    ]);

    fullName = profile?.full_name || user.email || "LifeLink Member";
    district = profile?.district || "Chennai";
    roles = roleRows?.map((r) => r.role) || ["user"];
    myRequests = requests || [];
    badgeCount = count || 0;
  }

  return (
    <AppShell userName={fullName} district={district} roles={roles}>
      <div className="space-y-8">
        {/* Welcome Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#101D32]">Welcome back, {fullName} 👋</h1>
            <p className="text-sm text-[#5A6B82] mt-1">
              Coordinate assistance requests, volunteer activities, and donor alerts in {district}.
            </p>
          </div>
          <Link
            href="/requests/new"
            className="inline-flex items-center gap-2 bg-[#13B8A6] hover:bg-[#0D9488] text-white text-sm font-semibold px-5 py-2.5 rounded-xl shadow-sm transition self-start"
          >
            <PlusCircle className="w-4 h-4" />
            New Assistance Request
          </Link>
        </div>

        {/* Bento KPI Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="card-surface p-5">
            <div className="flex items-center justify-between text-[#5A6B82] text-xs font-semibold">
              <span>MY REQUESTS</span>
              <HandHelping className="w-4 h-4 text-[#13B8A6]" />
            </div>
            <p className="text-2xl font-bold text-[#101D32] mt-2">{myRequests.length}</p>
            <p className="text-xs text-[#5A6B82] mt-1">Tracked end-to-end</p>
          </div>

          <div className="card-surface p-5">
            <div className="flex items-center justify-between text-[#5A6B82] text-xs font-semibold">
              <span>ACTIVE CAPABILITIES</span>
              <Users className="w-4 h-4 text-sky-600" />
            </div>
            <p className="text-2xl font-bold text-[#101D32] mt-2 capitalize">{roles.join(", ")}</p>
            <p className="text-xs text-[#5A6B82] mt-1">Verified account roles</p>
          </div>

          <div className="card-surface p-5">
            <div className="flex items-center justify-between text-[#5A6B82] text-xs font-semibold">
              <span>EARNED BADGES</span>
              <Award className="w-4 h-4 text-amber-500" />
            </div>
            <p className="text-2xl font-bold text-[#101D32] mt-2">{badgeCount}</p>
            <p className="text-xs text-[#5A6B82] mt-1">Awarded from real activity</p>
          </div>

          <div className="card-surface p-5">
            <div className="flex items-center justify-between text-[#5A6B82] text-xs font-semibold">
              <span>SERVICE DISTRICT</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            </div>
            <p className="text-2xl font-bold text-[#101D32] mt-2">{district}</p>
            <p className="text-xs text-[#5A6B82] mt-1">Location-aware discovery</p>
          </div>
        </div>

        {/* Quick Action Role Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link href="/volunteer/register" className="card-surface p-5 hover:border-[#13B8A6] transition group">
            <div className="flex items-center justify-between">
              <Users className="w-5 h-5 text-[#13B8A6]" />
              <ArrowRight className="w-4 h-4 text-[#5A6B82] group-hover:translate-x-1 transition" />
            </div>
            <h2 className="font-bold text-[#101D32] mt-3">Offer Volunteer Skills</h2>
            <p className="text-xs text-[#5A6B82] mt-1">Set your service radius and match with local needs.</p>
          </Link>

          <Link href="/blood-donors" className="card-surface p-5 hover:border-[#13B8A6] transition group">
            <div className="flex items-center justify-between">
              <Droplet className="w-5 h-5 text-rose-500" />
              <ArrowRight className="w-4 h-4 text-[#5A6B82] group-hover:translate-x-1 transition" />
            </div>
            <h2 className="font-bold text-[#101D32] mt-3">Blood Donor Connect</h2>
            <p className="text-xs text-[#5A6B82] mt-1">Register voluntary donor availability or find matches safely.</p>
          </Link>

          <Link href="/organization/register" className="card-surface p-5 hover:border-[#13B8A6] transition group">
            <div className="flex items-center justify-between">
              <Clock className="w-5 h-5 text-indigo-600" />
              <ArrowRight className="w-4 h-4 text-[#5A6B82] group-hover:translate-x-1 transition" />
            </div>
            <h2 className="font-bold text-[#101D32] mt-3">Register an NGO</h2>
            <p className="text-xs text-[#5A6B82] mt-1">Apply for verified organization status to publish opportunities.</p>
          </Link>
        </div>

        {/* Recent Requests Table */}
        <div className="card-surface p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-lg text-[#101D32]">Recent Assistance Requests</h2>
            <Link href="/requests/mine" className="text-xs font-semibold text-[#0D9488] hover:underline">
              View All →
            </Link>
          </div>

          {myRequests.length === 0 ? (
            <div className="text-center py-10 border border-dashed border-[#E7EDF4] rounded-xl">
              <p className="text-sm font-medium text-[#17243A]">No assistance requests submitted yet</p>
              <p className="text-xs text-[#5A6B82] mt-1 mb-4">
                Need food packages, non-emergency transport, or elderly support? Create your first request.
              </p>
              <Link
                href="/requests/new"
                className="inline-flex items-center gap-2 bg-[#101D32] text-white text-xs font-semibold px-4 py-2 rounded-xl"
              >
                <PlusCircle className="w-3.5 h-3.5 text-[#13B8A6]" />
                Create First Request
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-[#E7EDF4]">
              {myRequests.map((req) => (
                <Link
                  key={req.id}
                  href={`/requests/${req.id}`}
                  className="py-3.5 flex items-center justify-between hover:bg-[#F4F7FB]/60 px-2 rounded-lg transition"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#101D32]">{req.title}</p>
                    <p className="text-xs text-[#5A6B82] capitalize">Urgency: {req.urgency}</p>
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-teal-50 text-teal-700 border border-teal-200 capitalize">
                    {req.status.replace("_", " ")}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
