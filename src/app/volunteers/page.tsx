import Link from "next/link";
import { Users, MapPin, CheckCircle2, ArrowLeft, HeartHandshake } from "lucide-react";
import { createServerSupabase } from "@/lib/supabase/server";

export default async function PublicVolunteersPage() {
  const supabase = await createServerSupabase();
  const { data: volunteers } = await supabase
    .from("volunteer_profiles")
    .select("user_id, skills, service_radius_km, is_available, intro, profiles(full_name, district)")
    .eq("is_available", true)
    .limit(24);

  return (
    <div className="min-h-screen bg-[#F4F7FB]">
      <header className="bg-white border-b border-[#E7EDF4] px-4 sm:px-8 h-16 flex items-center justify-between">
        <Link href="/" className="inline-flex items-center gap-2 text-xs font-semibold text-[#5A6B82] hover:text-[#101D32]">
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>
        <div className="flex items-center gap-2 font-bold text-sm text-[#101D32]">
          <HeartHandshake className="w-5 h-5 text-[#13B8A6]" />
          <span>LifeLink • Community Volunteers</span>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-8 py-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#101D32]">Active Community Volunteers</h1>
            <p className="text-sm text-[#5A6B82] mt-1">
              Verified helpers ready to support requests within their district service radius.
            </p>
          </div>
          <Link
            href="/volunteer/register"
            className="bg-[#13B8A6] hover:bg-[#0D9488] text-white text-xs font-semibold px-4 py-2.5 rounded-xl self-start"
          >
            Join as Volunteer
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {(volunteers || []).map((v: any) => (
            <div key={v.user_id} className="card-surface p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#13B8A6]" />
                  <h2 className="font-bold text-sm text-[#101D32]">
                    {v.profiles?.full_name || "Community Volunteer"}
                  </h2>
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                  <CheckCircle2 className="w-3 h-3" /> Available
                </span>
              </div>
              <p className="text-xs text-[#5A6B82] flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#13B8A6]" />
                {v.profiles?.district || "Tamil Nadu"} • {v.service_radius_km} km radius
              </p>
              <div className="flex flex-wrap gap-1.5">
                {(v.skills || []).slice(0, 3).map((s: string) => (
                  <span key={s} className="text-[11px] px-2 py-0.5 rounded-md bg-[#F4F7FB] text-[#17243A] font-medium">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
