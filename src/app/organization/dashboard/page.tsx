import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldCheck, Clock, Building2, PlusCircle, AlertTriangle } from "lucide-react";
import { createServerSupabase } from "@/lib/supabase/server";
import { AppShell } from "@/components/layout/AppShell";

export default async function OrganizationDashboardPage() {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login?redirect=/organization/dashboard");

  const [{ data: profile }, { data: roleRows }, { data: org }] = await Promise.all([
    supabase.from("profiles").select("full_name, district").eq("id", user.id).single(),
    supabase.from("user_roles").select("role").eq("user_id", user.id),
    supabase.from("organizations").select("*").eq("owner_id", user.id).maybeSingle(),
  ]);

  if (!org) {
    redirect("/organization/register");
  }

  const isVerified = org.verification_status === "verified";

  return (
    <AppShell
      userName={profile?.full_name || "Organization Admin"}
      district={profile?.district || "Chennai"}
      roles={roleRows?.map((r) => r.role) || ["user"]}
    >
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#101D32] text-[#13B8A6] flex items-center justify-center">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold text-[#101D32]">{org.name}</h1>
                {isVerified ? (
                  <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <ShieldCheck className="w-3.5 h-3.5" /> Verified Partner
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 capitalize">
                    <Clock className="w-3.5 h-3.5" /> {org.verification_status.replace("_", " ")}
                  </span>
                )}
              </div>
              <p className="text-xs text-[#5A6B82] mt-0.5">
                {org.district} • Official Email: {org.official_email}
              </p>
            </div>
          </div>

          {isVerified && (
            <Link
              href="/requests/new"
              className="inline-flex items-center gap-2 bg-[#13B8A6] text-white text-xs font-semibold px-4 py-2.5 rounded-xl"
            >
              <PlusCircle className="w-4 h-4" />
              Publish Opportunity
            </Link>
          )}
        </div>

        {!isVerified && (
          <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 flex items-start gap-3 text-xs text-amber-950">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Verification Gate Active</p>
              <p className="mt-0.5">
                Your organization is currently <strong>{org.verification_status.replace("_", " ")}</strong>. Public Verified badges and mass volunteer drives unlock automatically once a platform administrator approves your submission.
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="card-surface p-5">
            <p className="text-xs font-semibold text-[#5A6B82]">VERIFICATION STATUS</p>
            <p className="text-xl font-bold text-[#101D32] mt-2 capitalize">
              {org.verification_status.replace("_", " ")}
            </p>
          </div>
          <div className="card-surface p-5">
            <p className="text-xs font-semibold text-[#5A6B82]">ACTIVE DRIVES</p>
            <p className="text-xl font-bold text-[#13B8A6] mt-2">{isVerified ? 1 : 0}</p>
          </div>
          <div className="card-surface p-5">
            <p className="text-xs font-semibold text-[#5A6B82]">OPERATING DISTRICT</p>
            <p className="text-xl font-bold text-[#101D32] mt-2">{org.district}</p>
          </div>
          <div className="card-surface p-5">
            <p className="text-xs font-semibold text-[#5A6B82]">AUTHORIZED REP</p>
            <p className="text-xl font-bold text-[#101D32] mt-2 truncate">{org.authorized_rep_name}</p>
          </div>
        </div>

        <div className="card-surface p-6 space-y-2">
          <h2 className="font-bold text-base text-[#101D32]">Organization Profile</h2>
          <p className="text-sm text-[#5A6B82] leading-relaxed">{org.description}</p>
        </div>
      </div>
    </AppShell>
  );
}
