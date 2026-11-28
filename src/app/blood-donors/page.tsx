"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Droplet,
  ShieldAlert,
  MapPin,
  Clock,
  CheckCircle2,
  UserPlus,
  HeartHandshake,
  ArrowLeft,
  Loader2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"] as const;

export default function BloodDonorConnectPage() {
  const [selectedGroup, setSelectedGroup] = useState<string>("ALL");
  const [districtFilter, setDistrictFilter] = useState<string>("ALL");
  const [donors, setDonors] = useState<any[]>([]);
  const [bloodRequests, setBloodRequests] = useState<any[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [myDonorProfile, setMyDonorProfile] = useState<any>(null);

  // Donor Opt-in Form state
  const [showOptIn, setShowOptIn] = useState(false);
  const [donorGroup, setDonorGroup] = useState("O+");
  const [donorDistrict, setDonorDistrict] = useState("Chennai");
  const [donorArea, setDonorArea] = useState("Semmancheri & OMR");
  const [donorConsent, setDonorConsent] = useState(false);

  // Blood Request Form state
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [reqGroup, setReqGroup] = useState("O+");
  const [reqHospital, setReqHospital] = useState("");
  const [reqDistrict, setReqDistrict] = useState("Chennai");
  const [reqArea, setReqArea] = useState("Adyar");
  const [reqDate, setReqDate] = useState("");
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const loadData = async () => {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    setUserId(user?.id ?? null);

    const [{ data: donorList }, { data: reqList }] = await Promise.all([
      supabase
        .from("donor_profiles")
        .select("user_id, blood_group, district, service_area, is_available, last_confirmed_at, profiles(full_name)")
        .eq("is_available", true)
        .order("last_confirmed_at", { ascending: false }),
      supabase
        .from("blood_requests")
        .select("*")
        .in("status", ["approved", "under_review"])
        .order("created_at", { ascending: false }),
    ]);

    setDonors(donorList || []);
    setBloodRequests(reqList || []);

    if (user) {
      const { data: mine } = await supabase
        .from("donor_profiles")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();
      setMyDonorProfile(mine);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSaveDonor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return setToast("Please sign in first to register voluntary donor availability.");
    if (!donorConsent) return setToast("Please confirm your voluntary consent checkbox.");

    setBusy(true);
    const supabase = createClient();
    const { error } = await supabase.from("donor_profiles").upsert({
      user_id: userId,
      blood_group: donorGroup,
      district: donorDistrict,
      service_area: donorArea,
      is_available: true,
      last_confirmed_at: new Date().toISOString(),
    });

    setBusy(false);
    if (error) {
      setToast(error.message);
    } else {
      setToast("Voluntary donor availability saved! Your phone number stays 100% private.");
      setShowOptIn(false);
      loadData();
    }
  };

  const handleToggleAvailability = async () => {
    if (!userId || !myDonorProfile) return;
    const supabase = createClient();
    await supabase
      .from("donor_profiles")
      .update({
        is_available: !myDonorProfile.is_available,
        last_confirmed_at: new Date().toISOString(),
      })
      .eq("user_id", userId);
    setToast(
      !myDonorProfile.is_available
        ? "Your donor availability is now visible."
        : "Your donor listing is now paused/hidden."
    );
    loadData();
  };
    const handleRemoveDonor = async () => {
    if (!userId || !myDonorProfile) return;
    if (!window.confirm("Remove your voluntary blood donor listing completely? You can re-register anytime.")) {
      return;
    }
    const supabase = createClient();
    await supabase.from("donor_profiles").delete().eq("user_id", userId);
    setMyDonorProfile(null);
    setToast("Your voluntary blood donor listing has been completely removed.");
    loadData();
  };

  const handleRespondBloodRequest = async (bloodRequestId: string) => {
    if (!userId) return setToast("Please sign in first to respond to a blood request.");
    const supabase = createClient();
    const { error } = await supabase.from("donor_responses").upsert({
      blood_request_id: bloodRequestId,
      donor_id: userId,
      status: "interested",
    });
    setToast(
      error
        ? error.message
        : "Response recorded! Coordinate directly with the licensed hospital blood bank listed."
    );
  };


  const handleCreateBloodRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return setToast("Please sign in first to submit a blood coordination request.");

    setBusy(true);
    const supabase = createClient();
    const { error } = await supabase.from("blood_requests").insert({
      requester_id: userId,
      blood_group: reqGroup,
      hospital_or_blood_bank: reqHospital,
      district: reqDistrict,
      service_area: reqArea,
      required_date: reqDate,
      status: "approved",
    });

    setBusy(false);
    if (error) {
      setToast(error.message);
    } else {
      setToast("Blood coordination request published! Matching donors in the district can now respond.");
      setShowRequestForm(false);
      setReqHospital("");
      loadData();
    }
  };

  const filteredDonors = donors.filter((d) => {
    if (selectedGroup !== "ALL" && d.blood_group !== selectedGroup) return false;
    if (districtFilter !== "ALL" && d.district !== districtFilter) return false;
    return true;
  });

  return (
    <div className="min-h-screen bg-[#F4F7FB]">
      {/* Header */}
      <header className="bg-white border-b border-[#E7EDF4] px-4 sm:px-8 h-16 flex items-center justify-between">
        <Link href="/dashboard" className="inline-flex items-center gap-2 text-xs font-semibold text-[#5A6B82] hover:text-[#101D32]">
          <ArrowLeft className="w-4 h-4" />
          Back to Workspace
        </Link>
        <div className="flex items-center gap-2 font-bold text-sm text-[#101D32]">
          <HeartHandshake className="w-5 h-5 text-[#13B8A6]" />
          <span>LifeLink • Blood Donor Connect</span>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-8">
        {/* Mandatory Medical & Blood Bank Safety Banner */}
        <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 flex items-start gap-3 text-xs text-amber-950">
          <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <p>
            <strong>Important Medical Notice:</strong> Donor listings reflect voluntary community interest only and do <strong>not</strong> guarantee medical eligibility or blood availability. Phone numbers are never exposed publicly. Always coordinate directly with licensed hospital blood banks.
          </p>
        </div>

        {toast && (
          <div className="p-3.5 rounded-xl bg-teal-50 border border-teal-200 text-xs font-semibold text-teal-800">
            {toast}
          </div>
        )}

        {/* Top Action Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#101D32]">Blood Donor Connect</h1>
            <p className="text-sm text-[#5A6B82] mt-1">
              Discover voluntary blood donor availability by blood group and district.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
                        {myDonorProfile ? (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={handleToggleAvailability}
                  className="px-4 py-2.5 rounded-xl border border-[#E7EDF4] bg-white text-xs font-semibold text-[#101D32] hover:border-[#13B8A6] cursor-pointer"
                >
                  {myDonorProfile.is_available ? "Pause Donor Status" : "Resume Donor Status"}
                </button>
                <button
                  onClick={handleRemoveDonor}
                  className="px-4 py-2.5 rounded-xl border border-rose-200 bg-rose-50 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                >
                  Remove My Donor Listing
                </button>
              </div>
            ) : (

              <button
                onClick={() => setShowOptIn(!showOptIn)}
                className="inline-flex items-center gap-2 bg-[#13B8A6] hover:bg-[#0D9488] text-white text-xs font-semibold px-4 py-2.5 rounded-xl cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                Register Voluntary Availability
              </button>
            )}
            <button
              onClick={() => setShowRequestForm(!showRequestForm)}
              className="inline-flex items-center gap-2 bg-[#101D32] hover:bg-[#1E293B] text-white text-xs font-semibold px-4 py-2.5 rounded-xl cursor-pointer"
            >
              <Droplet className="w-4 h-4 text-rose-400" />
              Post Blood Request
            </button>
          </div>
        </div>

        {/* Voluntary Donor Opt-In Drawer */}
        {showOptIn && (
          <form onSubmit={handleSaveDonor} className="card-surface p-6 space-y-4 border-t-4 border-t-[#13B8A6]">
            <h2 className="font-bold text-base text-[#101D32]">Register Voluntary Blood Donor Interest</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Blood Group</label>
                <select value={donorGroup} onChange={(e) => setDonorGroup(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-[#E7EDF4] text-sm bg-white">
                  {BLOOD_GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">District</label>
                <select value={donorDistrict} onChange={(e) => setDonorDistrict(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-[#E7EDF4] text-sm bg-white">
                  <option value="Chennai">Chennai</option>
                  <option value="Coimbatore">Coimbatore</option>
                  <option value="Madurai">Madurai</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">General Service Area</label>
                <input
                  type="text"
                  value={donorArea}
                  onChange={(e) => setDonorArea(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#E7EDF4] text-sm"
                  required
                />
              </div>
            </div>
                        <label className="flex items-start gap-2 text-xs text-[#5A6B82] cursor-pointer">
              <input type="checkbox" checked={donorConsent} onChange={(e) => setDonorConsent(e.target.checked)} className="mt-0.5 accent-[#13B8A6]" />
              <span>I voluntarily opt in to receive blood donation alerts. I understand my phone number is never shown publicly and final eligibility is determined by a licensed blood bank.</span>
            </label>
            <button type="submit" disabled={busy} className="bg-[#13B8A6] text-white text-xs font-semibold px-5 py-2.5 rounded-xl cursor-pointer">
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Donor Availability"}
            </button>
          </form>
        )}

        {/* Post Blood Request Drawer */}
        {showRequestForm && (
          <form onSubmit={handleCreateBloodRequest} className="card-surface p-6 space-y-4 border-t-4 border-t-rose-500">
            <h2 className="font-bold text-base text-[#101D32]">Request Blood Donation Coordination</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Required Blood Group</label>
                <select value={reqGroup} onChange={(e) => setReqGroup(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-[#E7EDF4] text-sm bg-white">
                  {BLOOD_GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Hospital / Licensed Blood Bank</label>
                <input type="text" placeholder="e.g., Apollo OMR Blood Bank" value={reqHospital} onChange={(e) => setReqHospital(e.target.value)} required className="w-full px-3 py-2 rounded-xl border border-[#E7EDF4] text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">District</label>
                <select value={reqDistrict} onChange={(e) => setReqDistrict(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-[#E7EDF4] text-sm bg-white">
                  <option value="Chennai">Chennai</option>
                  <option value="Coimbatore">Coimbatore</option>
                  <option value="Madurai">Madurai</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Required Date</label>
                <input type="date" value={reqDate} onChange={(e) => setReqDate(e.target.value)} required className="w-full px-3 py-2 rounded-xl border border-[#E7EDF4] text-sm" />
              </div>
            </div>
            <button type="submit" disabled={busy} className="bg-[#101D32] text-white text-xs font-semibold px-5 py-2.5 rounded-xl cursor-pointer">
              Publish Blood Request
            </button>
          </form>
        )}

        {/* 8 Interactive Blood Group Cards */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-[#101D32]">Filter by Blood Group</h2>
            {selectedGroup !== "ALL" && (
              <button onClick={() => setSelectedGroup("ALL")} className="text-xs font-semibold text-[#0D9488] hover:underline cursor-pointer">
                Reset Filter
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {BLOOD_GROUPS.map((bg) => {
              const count = donors.filter((d) => d.blood_group === bg).length;
              const active = selectedGroup === bg;
              return (
                <button
                  key={bg}
                  onClick={() => setSelectedGroup(active ? "ALL" : bg)}
                  className={`card-surface p-4 text-center transition cursor-pointer ${
                    active ? "border-rose-500 ring-2 ring-rose-500/20 bg-rose-50/40" : "hover:border-rose-300"
                  }`}
                >
                  <span className="text-lg font-bold text-rose-600">{bg}</span>
                  <p className="text-[11px] font-medium text-[#5A6B82] mt-1">{count} available</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* District Filter + Available Donors Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-lg text-[#101D32]">
                Available Voluntary Donors ({filteredDonors.length})
              </h2>
              <select
                value={districtFilter}
                onChange={(e) => setDistrictFilter(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-[#E7EDF4] bg-white text-xs font-semibold"
              >
                <option value="ALL">All Districts</option>
                <option value="Chennai">Chennai</option>
                <option value="Coimbatore">Coimbatore</option>
                <option value="Madurai">Madurai</option>
              </select>
            </div>

            {filteredDonors.length === 0 ? (
              <div className="card-surface p-10 text-center">
                <p className="text-sm font-semibold text-[#101D32]">No matching donors listed yet</p>
                <p className="text-xs text-[#5A6B82] mt-1">
                  Register your voluntary donor availability above or post a blood request for your hospital.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {filteredDonors.map((d) => (
                  <div key={d.user_id} className="card-surface p-5 flex items-start justify-between">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-[#101D32]">
                          {d.profiles?.full_name || "Voluntary Donor"}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                          <CheckCircle2 className="w-3 h-3" /> Opted-In
                        </span>
                      </div>
                      <p className="text-xs text-[#5A6B82] flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#13B8A6]" />
                        {d.service_area}, {d.district}
                      </p>
                      <p className="text-[11px] text-[#5A6B82] flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        Confirmed {new Date(d.last_confirmed_at).toLocaleDateString()}
                      </p>
                    </div>
                    <span className="w-11 h-11 rounded-xl bg-rose-50 text-rose-600 font-bold text-sm flex items-center justify-center shrink-0 border border-rose-200">
                      {d.blood_group}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Active Hospital Blood Requests Sidebar */}
          <div className="space-y-4">
            <h2 className="font-bold text-lg text-[#101D32]">Active Blood Requests ({bloodRequests.length})</h2>
            {bloodRequests.length === 0 ? (
              <div className="card-surface p-6 text-xs text-[#5A6B82]">
                No active blood requests right now.
              </div>
            ) : (
              bloodRequests.map((br) => (
                <div key={br.id} className="card-surface p-5 space-y-2 border-l-4 border-l-rose-500">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700">
                      Group {br.blood_group}
                    </span>
                    <span className="text-[11px] text-[#5A6B82]">By {br.required_date}</span>
                  </div>
                  <p className="font-bold text-sm text-[#101D32]">{br.hospital_or_blood_bank}</p>
                  <p className="text-xs text-[#5A6B82]">{br.service_area}, {br.district}</p>
                                    <p className="text-xs text-[#5A6B82]">{br.service_area}, {br.district}</p>
                  <button
                    onClick={() => handleRespondBloodRequest(br.id)}
                    className="mt-2 w-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold py-2 rounded-xl transition cursor-pointer"
                  >
                    Offer to Donate
                  </button>

                </div>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

