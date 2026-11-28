"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Building2, Loader2, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const DISTRICT_COORDS: Record<string, { lat: number; lng: number }> = {
  Chennai: { lat: 13.0012, lng: 80.2565 },
  Coimbatore: { lat: 11.0168, lng: 76.9558 },
  Madurai: { lat: 9.9195, lng: 78.1463 },
};

export default function OrganizationRegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [orgType, setOrgType] = useState("ngo");
  const [regNumber, setRegNumber] = useState("");
  const [officialEmail, setOfficialEmail] = useState("");
  const [repName, setRepName] = useState("");
  const [district, setDistrict] = useState("Chennai");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.push("/login?redirect=/organization/register");
      return;
    }

    const coords = DISTRICT_COORDS[district] || DISTRICT_COORDS.Chennai;

    const { error: insertErr } = await supabase.from("organizations").insert({
      owner_id: user.id,
      name,
      org_type: orgType,
      registration_number: regNumber || null,
      official_email: officialEmail,
      authorized_rep_name: repName,
      district,
      service_categories: ["food", "disaster-relief", "elderly-care"],
      description,
      latitude: coords.lat,
      longitude: coords.lng,
      verification_status: "submitted",
    });

    if (insertErr) {
      setError(insertErr.message);
      setLoading(false);
      return;
    }

    router.push("/organization/dashboard");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-[#F4F7FB] py-10 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#5A6B82] hover:text-[#101D32] mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Link>

        <div className="card-surface p-6 sm:p-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-[#13B8A6]/12 text-[#13B8A6] flex items-center justify-center">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-[#101D32]">Register Organization / NGO</h1>
              <p className="text-xs text-[#5A6B82]">
                Submit your organization for verification to unlock Verified badges &amp; volunteer drives.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 mt-6">
            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold mb-1.5">Organization Name</label>
              <input
                type="text"
                required
                placeholder="e.g., Chennai Coastal Relief Trust"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7EDF4] text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5">Organization Type</label>
                <select
                  value={orgType}
                  onChange={(e) => setOrgType(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7EDF4] text-sm bg-white"
                >
                  <option value="ngo">Registered NGO</option>
                  <option value="trust">Charitable Trust</option>
                  <option value="community_centre">Community Centre</option>
                  <option value="relief_group">Disaster Relief Group</option>
                  <option value="hospital_partner">Hospital / Blood Bank Partner</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5">Registration / Darpan ID (Optional)</label>
                <input
                  type="text"
                  placeholder="TN/2024/019823"
                  value={regNumber}
                  onChange={(e) => setRegNumber(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7EDF4] text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5">Authorized Representative</label>
                <input
                  type="text"
                  required
                  placeholder="Full name"
                  value={repName}
                  onChange={(e) => setRepName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7EDF4] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5">Official Contact Email</label>
                <input
                  type="email"
                  required
                  placeholder="contact@ngo.org"
                  value={officialEmail}
                  onChange={(e) => setOfficialEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7EDF4] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5">Operating District</label>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7EDF4] text-sm bg-white"
                >
                  <option value="Chennai">Chennai</option>
                  <option value="Coimbatore">Coimbatore</option>
                  <option value="Madurai">Madurai</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Mission &amp; Community Services</label>
              <textarea
                rows={4}
                required
                placeholder="Describe your organization's community work, service areas, and volunteer needs..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7EDF4] text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#13B8A6] hover:bg-[#0D9488] text-white font-semibold py-3 rounded-xl text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
              Submit Organization for Verification
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
