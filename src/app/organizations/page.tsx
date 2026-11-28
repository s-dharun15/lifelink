import Link from "next/link";
import { Building2, ShieldCheck, MapPin, ArrowLeft, HeartHandshake } from "lucide-react";
import { createServerSupabase } from "@/lib/supabase/server";

export default async function PublicOrganizationsPage() {
  const supabase = await createServerSupabase();
  const { data: orgs } = await supabase
    .from("organizations")
    .select("id, name, org_type, district, description, verified_at")
    .eq("verification_status", "verified")
    .order("verified_at", { ascending: false });

  return (
    <div className="min-h-screen bg-[#F4F7FB]">
      <header className="bg-white border-b border-[#E7EDF4] px-4 sm:px-8 h-16 flex items-center justify-between">
        <Link href="/" className="inline-flex items-center gap-2 text-xs font-semibold text-[#5A6B82] hover:text-[#101D32]">
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>
        <div className="flex items-center gap-2 font-bold text-sm text-[#101D32]">
          <HeartHandshake className="w-5 h-5 text-[#13B8A6]" />
          <span>LifeLink • Verified Organizations</span>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-8 py-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#101D32]">Verified NGOs &amp; Community Partners</h1>
            <p className="text-sm text-[#5A6B82] mt-1">
              Every organization listed below has been manually verified by LifeLink Trust &amp; Safety moderators.
            </p>
          </div>
          <Link
            href="/organization/register"
            className="bg-[#13B8A6] hover:bg-[#0D9488] text-white text-xs font-semibold px-4 py-2.5 rounded-xl self-start"
          >
            Register Your NGO
          </Link>
        </div>

        {!orgs || orgs.length === 0 ? (
          <div className="card-surface p-10 text-center text-sm text-[#5A6B82]">
            No verified organizations listed yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {orgs.map((org) => (
              <div key={org.id} className="card-surface p-6 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#101D32] text-[#13B8A6] flex items-center justify-center">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="font-bold text-base text-[#101D32]">{org.name}</h2>
                      <p className="text-xs text-[#5A6B82] flex items-center gap-1 capitalize">
                        <MapPin className="w-3.5 h-3.5 text-[#13B8A6]" />
                        {org.district} • {org.org_type.replace("_", " ")}
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <ShieldCheck className="w-3.5 h-3.5" /> Verified
                  </span>
                </div>
                <p className="text-xs text-[#5A6B82] leading-relaxed">{org.description}</p>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
