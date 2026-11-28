"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, UserCheck, Users, Droplet, Trash2, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function ProfileSettingsPage() {
  const [userId, setUserId] = useState<string | null>(null);
  const [profile, setProfile] = useState<any>(null);
  const [volunteer, setVolunteer] = useState<any>(null);
  const [donor, setDonor] = useState<any>(null);
  const [toast, setToast] = useState<string | null>(null);

  const loadAll = async () => {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    setUserId(user.id);

    const [pRes, vRes, dRes] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", user.id).single(),
      supabase.from("volunteer_profiles").select("*").eq("user_id", user.id).maybeSingle(),
      supabase.from("donor_profiles").select("*").eq("user_id", user.id).maybeSingle(),
    ]);

    setProfile(pRes.data);
    setVolunteer(vRes.data);
    setDonor(dRes.data);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const removeVolunteerProfile = async () => {
    if (!userId) return;
    if (!window.confirm("Remove your volunteer profile? You can re-activate it anytime.")) return;
    const supabase = createClient();
    await supabase.from("volunteer_profiles").delete().eq("user_id", userId);
    setToast("Volunteer profile removed.");
    loadAll();
  };

  const removeDonorProfile = async () => {
    if (!userId) return;
    if (!window.confirm("Remove your blood donor listing completely?")) return;
    const supabase = createClient();
    await supabase.from("donor_profiles").delete().eq("user_id", userId);
    setToast("Blood donor listing removed.");
    loadAll();
  };

  return (
    <div className="min-h-screen bg-[#F4F7FB] py-10 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto space-y-6">
        <Link href="/dashboard" className="inline-flex items-center gap-2 text-xs font-semibold text-[#5A6B82] hover:text-[#101D32]">
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Link>

        {toast && (
          <div className="p-3.5 rounded-xl bg-teal-50 border border-teal-200 text-xs font-semibold text-teal-800">
            {toast}
          </div>
        )}

        {/* Basic Profile Info */}
        <div className="card-surface p-6 space-y-3">
          <div className="flex items-center gap-2.5">
            <UserCheck className="w-5 h-5 text-[#13B8A6]" />
            <h1 className="text-xl font-bold text-[#101D32]">Account &amp; Role Controls</h1>
          </div>
          <p className="text-xs text-[#5A6B82]">
            {profile?.full_name} • {profile?.email} • {profile?.district}, {profile?.state}
          </p>
        </div>

        {/* Volunteer Role Control */}
        <div className="card-surface p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-bold text-sm text-[#101D32] flex items-center gap-2">
              <Users className="w-4 h-4 text-[#13B8A6]" />
              Volunteer Capability
            </h2>
            <p className="text-xs text-[#5A6B82]">
              {volunteer
                ? `Active (${volunteer.service_radius_km} km radius • ${volunteer.skills?.length || 0} skills)`
                : "Not currently registered as a volunteer."}
            </p>
          </div>
          {volunteer ? (
            <button
              onClick={removeVolunteerProfile}
              className="inline-flex items-center gap-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold px-4 py-2 rounded-xl cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" /> Remove Volunteer Profile
            </button>
          ) : (
            <Link
              href="/volunteer/register"
              className="bg-[#13B8A6] text-white text-xs font-semibold px-4 py-2 rounded-xl"
            >
              Activate Volunteer
            </Link>
          )}
        </div>

        {/* Blood Donor Role Control */}
        <div className="card-surface p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-bold text-sm text-[#101D32] flex items-center gap-2">
              <Droplet className="w-4 h-4 text-rose-500" />
              Blood Donor Connect Listing
            </h2>
            <p className="text-xs text-[#5A6B82]">
              {donor
                ? `Registered Group ${donor.blood_group} in ${donor.service_area}, ${donor.district}`
                : "Not listed in Blood Donor Connect."}
            </p>
          </div>
          {donor ? (
            <button
              onClick={removeDonorProfile}
              className="inline-flex items-center gap-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold px-4 py-2 rounded-xl cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" /> Remove Donor Listing
            </button>
          ) : (
            <Link
              href="/blood-donors"
              className="bg-[#101D32] text-white text-xs font-semibold px-4 py-2 rounded-xl"
            >
              Opt In on Blood Connect
            </Link>
          )}
        </div>

        <div className="text-xs text-[#5A6B82] flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#13B8A6]" />
          <span>DPDP Act Right to Withdraw: You can pause or delete your volunteer &amp; donor listings anytime.</span>
        </div>
      </div>
    </div>
  );
}
