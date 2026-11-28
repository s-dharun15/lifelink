"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2, Users, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const SKILL_OPTIONS = [
  "Food Distribution",
  "Driving",
  "First Aid Certification",
  "Elderly Support",
  "Teaching",
  "Community Coordination",
  "Translation",
  "Event Management",
];

const CATEGORY_OPTIONS = [
  { slug: "food", label: "Food Support" },
  { slug: "medical-support", label: "Medical Guidance" },
  { slug: "transport", label: "Non-Emergency Transport" },
  { slug: "elderly-care", label: "Elderly Care" },
  { slug: "education", label: "Education & Books" },
  { slug: "disaster-relief", label: "Disaster Relief" },
];

export default function VolunteerRegisterPage() {
  const router = useRouter();
  const [skills, setSkills] = useState<string[]>(["Food Distribution", "Community Coordination"]);
  const [categories, setCategories] = useState<string[]>(["food", "elderly-care"]);
  const [schedule, setSchedule] = useState("weekends");
  const [radius, setRadius] = useState(15);
  const [intro, setIntro] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleItem = (list: string[], setList: (v: string[]) => void, item: string) => {
    setList(list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accepted) {
      setError("Please accept the LifeLink Volunteer Code of Conduct.");
      return;
    }
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.push("/login?redirect=/volunteer/register");
      return;
    }

    const { error: upsertErr } = await supabase.from("volunteer_profiles").upsert({
      user_id: user.id,
      skills,
      preferred_categories: categories,
      availability_schedule: schedule,
      is_available: true,
      service_radius_km: radius,
      intro,
      verification_status: "verified",
    });

    if (upsertErr) {
      setError(upsertErr.message);
      setLoading(false);
      return;
    }

    router.push("/volunteer/dashboard");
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
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-[#101D32]">Register as a Volunteer</h1>
              <p className="text-xs text-[#5A6B82]">Set your skills and radius to receive smart-matched requests.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5 mt-6">
            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#17243A] mb-2">Your Skills &amp; Expertise</label>
              <div className="flex flex-wrap gap-2">
                {SKILL_OPTIONS.map((s) => {
                  const active = skills.includes(s);
                  return (
                    <button
                      type="button"
                      key={s}
                      onClick={() => toggleItem(skills, setSkills, s)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                        active
                          ? "bg-[#13B8A6] text-white border-[#13B8A6]"
                          : "bg-white text-[#5A6B82] border-[#E7EDF4]"
                      }`}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#17243A] mb-2">Preferred Assistance Categories</label>
              <div className="flex flex-wrap gap-2">
                {CATEGORY_OPTIONS.map((c) => {
                  const active = categories.includes(c.slug);
                  return (
                    <button
                      type="button"
                      key={c.slug}
                      onClick={() => toggleItem(categories, setCategories, c.slug)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                        active
                          ? "bg-[#101D32] text-white border-[#101D32]"
                          : "bg-white text-[#5A6B82] border-[#E7EDF4]"
                      }`}
                    >
                      {c.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#17243A] mb-1.5">Availability Schedule</label>
                <select
                  value={schedule}
                  onChange={(e) => setSchedule(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7EDF4] text-sm bg-white"
                >
                  <option value="weekends">Weekends Only</option>
                  <option value="evenings">Weekday Evenings</option>
                  <option value="flexible">Flexible / On-Call</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#17243A] mb-1.5">
                  Service Radius: <span className="text-[#0D9488]">{radius} km</span>
                </label>
                <input
                  type="range"
                  min={2}
                  max={50}
                  value={radius}
                  onChange={(e) => setRadius(Number(e.target.value))}
                  className="w-full accent-[#13B8A6] mt-2"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#17243A] mb-1.5">Short Introduction</label>
              <textarea
                rows={3}
                value={intro}
                onChange={(e) => setIntro(e.target.value)}
                placeholder="Share a quick note about your volunteering experience or languages spoken..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7EDF4] text-sm"
              />
            </div>

            <label className="flex items-start gap-2.5 text-xs text-[#5A6B82] cursor-pointer">
              <input
                type="checkbox"
                checked={accepted}
                onChange={(e) => setAccepted(e.target.checked)}
                className="mt-0.5 accent-[#13B8A6]"
              />
              <span>
                I agree to uphold LifeLink&apos;s Volunteer Guidelines, respect requester privacy, and act safely.
              </span>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#13B8A6] hover:bg-[#0D9488] text-white font-semibold py-3 rounded-xl text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
              Activate Volunteer Profile
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
