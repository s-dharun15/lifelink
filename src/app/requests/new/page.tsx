"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, ShieldAlert, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { createRequestSchema, CreateRequestInput } from "@/lib/validations/request";

interface Category {
  id: string;
  name_en: string;
  name_ta: string;
}

const SKILLS = [
  "Food Distribution",
  "Driving",
  "First Aid Certification",
  "Elderly Support",
  "Teaching",
  "Community Coordination",
  "Translation",
];

const AREAS = [
  { district: "Chennai", area: "Semmancheri & OMR", lat: 12.8654, lng: 80.2266 },
  { district: "Chennai", area: "Adyar", lat: 13.0012, lng: 80.2565 },
  { district: "Chennai", area: "Anna Nagar", lat: 13.085, lng: 80.2101 },
  { district: "Chennai", area: "Tambaram", lat: 12.9249, lng: 80.1 },
  { district: "Coimbatore", area: "Gandhipuram", lat: 11.0168, lng: 76.9558 },
  { district: "Madurai", area: "Anna Nagar Madurai", lat: 9.9195, lng: 78.1463 },
];

export default function NewRequestPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [serverError, setServerError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<CreateRequestInput>({
    resolver: zodResolver(createRequestSchema),
    defaultValues: {
      peopleCount: 1,
      district: "Chennai",
      serviceArea: "Semmancheri & OMR",
      urgency: "medium",
      requiredSkills: [],
    },
  });

  const selectedDistrict = watch("district");

  useEffect(() => {
    const supabase = createClient();
    supabase
      .from("assistance_categories")
      .select("id, name_en, name_ta")
      .eq("is_active", true)
      .then(({ data }) => {
        if (data) setCategories(data);
      });
  }, []);

  const toggleSkill = (skill: string) => {
    setSelectedSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const onSubmit = async (values: CreateRequestInput) => {
    setLoading(true);
    setServerError(null);
    const supabase = createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.push("/login?redirect=/requests/new");
      return;
    }

    const matchedArea = AREAS.find((a) => a.area === values.serviceArea);

    const { error } = await supabase.from("assistance_requests").insert({
      requester_id: user.id,
      category_id: values.categoryId,
      title: values.title,
      description: values.description,
      people_count: values.peopleCount,
      district: values.district,
      service_area: values.serviceArea,
      approx_latitude: matchedArea?.lat ?? 12.8654,
      approx_longitude: matchedArea?.lng ?? 80.2266,
      required_by: values.requiredBy,
      urgency: values.urgency,
      required_skills: selectedSkills,
      status: "approved",
      consent_accepted: true,
    });

    if (error) {
      setServerError(error.message);
      setLoading(false);
      return;
    }

    router.push("/requests/mine");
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
          <h1 className="text-2xl font-bold text-[#101D32]">Create Assistance Request</h1>
          <p className="text-sm text-[#5A6B82] mt-1 mb-6">
            Share what support is needed. Never include private home addresses or sensitive medical records.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {serverError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
                {serverError}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#17243A] mb-1.5">Request Title</label>
              <input
                type="text"
                placeholder="e.g., Weekly grocery kit support for 3 senior citizens"
                {...register("title")}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7EDF4] text-sm focus:outline-none focus:border-[#13B8A6]"
              />
              {errors.title && <p className="text-xs text-rose-600 mt-1">{errors.title.message}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#17243A] mb-1.5">Category</label>
                <select
                  {...register("categoryId")}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7EDF4] text-sm bg-white focus:outline-none focus:border-[#13B8A6]"
                >
                  <option value="">Select category...</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name_en} ({cat.name_ta})
                    </option>
                  ))}
                </select>
                {errors.categoryId && <p className="text-xs text-rose-600 mt-1">{errors.categoryId.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#17243A] mb-1.5">Urgency Level</label>
                <select
                  {...register("urgency")}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7EDF4] text-sm bg-white focus:outline-none focus:border-[#13B8A6]"
                >
                  <option value="low">Low — Flexible timing</option>
                  <option value="medium">Medium — Within 3–5 days</option>
                  <option value="high">High — Within 24–48 hours</option>
                  <option value="critical">Critical — Immediate coordination</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#17243A] mb-1.5">Detailed Description</label>
              <textarea
                rows={4}
                placeholder="Describe the assistance needed, timing, and any helpful context..."
                {...register("description")}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7EDF4] text-sm focus:outline-none focus:border-[#13B8A6]"
              />
              {errors.description && <p className="text-xs text-rose-600 mt-1">{errors.description.message}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#17243A] mb-1.5">District</label>
                <select
                  {...register("district")}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7EDF4] text-sm bg-white"
                >
                  <option value="Chennai">Chennai</option>
                  <option value="Coimbatore">Coimbatore</option>
                  <option value="Madurai">Madurai</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#17243A] mb-1.5">General Area</label>
                <select
                  {...register("serviceArea")}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7EDF4] text-sm bg-white"
                >
                  {AREAS.filter((a) => a.district === selectedDistrict).map((a) => (
                    <option key={a.area} value={a.area}>
                      {a.area}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#17243A] mb-1.5">People Helped</label>
                <input
                  type="number"
                  min={1}
                  {...register("peopleCount", { valueAsNumber: true })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7EDF4] text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#17243A] mb-1.5">Required By Date</label>
              <input
                type="date"
                {...register("requiredBy")}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7EDF4] text-sm"
              />
              {errors.requiredBy && <p className="text-xs text-rose-600 mt-1">{errors.requiredBy.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#17243A] mb-2">Helpful Volunteer Skills (Optional)</label>
              <div className="flex flex-wrap gap-2">
                {SKILLS.map((skill) => {
                  const active = selectedSkills.includes(skill);
                  return (
                    <button
                      type="button"
                      key={skill}
                      onClick={() => toggleSkill(skill)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                        active
                          ? "bg-[#13B8A6] text-white border-[#13B8A6]"
                                                    : "bg-white text-[#5A6B82] border-[#E7EDF4] hover:border-[#13B8A6]"
                      }`}
                    >
                      {skill}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 flex items-start gap-2.5 text-xs text-amber-900">
              <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>
                For life-threatening medical emergencies, always call <strong>108 / 112</strong> directly.
              </span>
            </div>

            <label className="flex items-start gap-2.5 text-xs text-[#5A6B82] cursor-pointer">
              <input type="checkbox" {...register("consentAccepted")} className="mt-0.5 accent-[#13B8A6]" />
              <span>
                I confirm this request is genuine, contains no sensitive medical records, and follows LifeLink Community Guidelines.
              </span>
            </label>
            {errors.consentAccepted && (
              <p className="text-xs text-rose-600">{errors.consentAccepted.message}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#13B8A6] hover:bg-[#0D9488] disabled:opacity-60 text-white font-semibold py-3 rounded-xl text-sm flex items-center justify-center gap-2 transition cursor-pointer"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              Submit Assistance Request
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

                          
                          
