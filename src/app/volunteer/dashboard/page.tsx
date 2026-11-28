import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Sparkles,
  CheckCircle2,
  Clock,
  Award,
  MapPin,
  ArrowRight,
  SlidersHorizontal,
} from "lucide-react";
import { createServerSupabase } from "@/lib/supabase/server";
import { AppShell } from "@/components/layout/AppShell";
import { calculateMatchScore } from "@/lib/matching/score";

export default async function VolunteerDashboardPage() {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login?redirect=/volunteer/dashboard");

  const [{ data: profile }, { data: roleRows }, { data: volProfile }] = await Promise.all([
    supabase.from("profiles").select("full_name, district").eq("id", user.id).single(),
    supabase.from("user_roles").select("role").eq("user_id", user.id),
    supabase.from("volunteer_profiles").select("*").eq("user_id", user.id).maybeSingle(),
  ]);

  if (!volProfile) {
    redirect("/volunteer/register");
  }

  const district = profile?.district || "Chennai";

  const [{ data: openRequests }, { data: myApps }, { data: activities }, { data: earnedBadges }] =
    await Promise.all([
      supabase
        .from("assistance_requests")
        .select("id, title, description, district, service_area, urgency, required_skills, assistance_categories(slug, name_en)")
        .eq("status", "approved")
        .order("created_at", { ascending: false })
        .limit(20),
      supabase.from("volunteer_applications").select("id, status").eq("volunteer_id", user.id),
      supabase.from("volunteer_activities").select("hours_contributed").eq("volunteer_id", user.id),
      supabase
        .from("user_achievements")
        .select("awarded_at, achievements(title, description)")
        .eq("user_id", user.id),
    ]);

  // Score and rank requests using LifeLink's weighted matching algorithm (0.35K + 0.30L + 0.25A + 0.10C)
  const rankedRequests = (openRequests || [])
    .map((req: any) => {
      const match = calculateMatchScore(
        {
          volunteerDistrict: district,
          volunteerSkills: volProfile.skills || [],
          preferredCategories: volProfile.preferred_categories || [],
          isAvailable: volProfile.is_available,
          serviceRadiusKm: volProfile.service_radius_km,
        },
        {
          requestDistrict: req.district,
          requiredSkills: req.required_skills || [],
          categorySlug: req.assistance_categories?.slug || "other",
        }
      );
      return { ...req, match };
    })
    .sort((a, b) => b.match.totalScore - a.match.totalScore);

  const totalHours = (activities || []).reduce(
    (sum: number, a: any) => sum + Number(a.hours_contributed || 0),
    0
  );
  const acceptedCount = (myApps || []).filter((a: any) => a.status === "accepted").length;

  return (
    <AppShell
      userName={profile?.full_name || "Volunteer"}
      district={district}
      roles={roleRows?.map((r) => r.role) || ["user", "volunteer"]}
    >
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#101D32]">Volunteer Hub</h1>
            <p className="text-sm text-[#5A6B82] mt-1">
              Smart-matched opportunities within {volProfile.service_radius_km} km of {district}.
            </p>
          </div>
          <Link
            href="/volunteer/register"
            className="inline-flex items-center gap-2 bg-white border border-[#E7EDF4] hover:border-[#13B8A6] text-xs font-semibold text-[#17243A] px-4 py-2.5 rounded-xl self-start transition"
          >
            <SlidersHorizontal className="w-4 h-4 text-[#13B8A6]" />
            Update Skills &amp; Radius
          </Link>
        </div>

        {/* Real Verified Volunteer Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="card-surface p-5">
            <p className="text-xs font-semibold text-[#5A6B82]">APPLICATIONS</p>
            <p className="text-2xl font-bold text-[#101D32] mt-2">{myApps?.length || 0}</p>
            <p className="text-xs text-[#5A6B82] mt-1">Submitted offers</p>
          </div>
          <div className="card-surface p-5">
            <p className="text-xs font-semibold text-[#5A6B82]">ACCEPTED TASKS</p>
            <p className="text-2xl font-bold text-[#13B8A6] mt-2">{acceptedCount}</p>
            <p className="text-xs text-[#5A6B82] mt-1">Active matches</p>
          </div>
          <div className="card-surface p-5">
            <p className="text-xs font-semibold text-[#5A6B82]">HOURS CONTRIBUTED</p>
            <p className="text-2xl font-bold text-[#101D32] mt-2">{totalHours}</p>
            <p className="text-xs text-[#5A6B82] mt-1">Verified impact log</p>
          </div>
          <div className="card-surface p-5">
            <p className="text-xs font-semibold text-[#5A6B82]">BADGES EARNED</p>
            <p className="text-2xl font-bold text-amber-600 mt-2">{earnedBadges?.length || 0}</p>
            <p className="text-xs text-[#5A6B82] mt-1">Milestone rewards</p>
          </div>
        </div>

        {/* Smart-Matched Requests Feed */}
        <div className="card-surface p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#13B8A6]" />
              <h2 className="font-bold text-lg text-[#101D32]">Recommended For Your Skills</h2>
            </div>
            <span className="text-xs text-[#5A6B82]">Ranked by S = 0.35K + 0.30L + 0.25A + 0.10C</span>
          </div>

          {rankedRequests.length === 0 ? (
            <p className="text-sm text-[#5A6B82] py-6 text-center">
              No open requests right now—check back soon or explore the live map!
            </p>
          ) : (
            <div className="divide-y divide-[#E7EDF4]">
              {rankedRequests.map((req: any) => (
                <div key={req.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#13B8A6]/15 text-[#0D9488]">
                        {req.match.totalScore}% Match
                      </span>
                      <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-[#F4F7FB] text-[#5A6B82]">
                        {req.assistance_categories?.name_en}
                      </span>
                      <span className="text-xs text-[#5A6B82] inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#13B8A6]" />
                        {req.service_area}, {req.district}
                      </span>
                    </div>
                    <h3 className="font-bold text-base text-[#101D32]">{req.title}</h3>
                    <p className="text-xs text-[#5A6B82]">{req.match.reasons.join(" • ")}</p>
                  </div>

                  <Link
                    href={`/requests/${req.id}`}
                    className="inline-flex items-center gap-1.5 bg-[#101D32] hover:bg-[#1E293B] text-white text-xs font-semibold px-4 py-2.5 rounded-xl shrink-0 self-start sm:self-center transition"
                  >
                    View &amp; Offer Help <ArrowRight className="w-3.5 h-3.5 text-[#13B8A6]" />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Achievement Badges */}
        <div className="card-surface p-6">
          <h2 className="font-bold text-base text-[#101D32] flex items-center gap-2 mb-3">
            <Award className="w-5 h-5 text-amber-500" />
            Your Achievement Badges
          </h2>
          {!earnedBadges || earnedBadges.length === 0 ? (
            <p className="text-xs text-[#5A6B82]">
              Complete your first volunteer task to automatically unlock the <strong>First Step</strong> badge!
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {earnedBadges.map((b: any, i: number) => (
                <div key={i} className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold text-[#101D32]">{b.achievements?.title}</p>
                    <p className="text-[11px] text-[#5A6B82]">{b.achievements?.description}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
