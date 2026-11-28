"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, CheckCircle2 } from "lucide-react";
import { AuthShell } from "@/components/auth/AuthShell";
import { registerSchema, RegisterInput } from "@/lib/validations/auth";
import { createClient } from "@/lib/supabase/client";

const DISTRICTS = [
  "Chennai",
  "Coimbatore",
  "Madurai",
  "Tiruchirappalli",
  "Salem",
  "Tirunelveli",
  "Vellore",
  "Erode",
];

export default function RegisterPage() {
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      state: "Tamil Nadu",
      district: "Chennai",
      preferredLanguage: "en",
    },
  });

    const onSubmit = async (values: RegisterInput) => {
    setLoading(true);
    setServerError(null);
    const supabase = createClient();

    const { data, error } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
      options: {
        emailRedirectTo: `${window.location.origin}/login`,
        data: {
          full_name: values.fullName,
          state: values.state,
          district: values.district,
          preferred_language: values.preferredLanguage,
        },
      },
    });

    if (error) {
      setServerError(error.message);
      setLoading(false);
      return;
    }

    // If email confirmation is OFF in Supabase, session exists immediately -> go straight to /dashboard!
    if (data.session) {
      window.location.href = "/dashboard";
      return;
    }

    setSubmitted(true);
    setLoading(false);
  };


  if (submitted) {
    return (
      <AuthShell title="Verify your email" subtitle="One quick step before entering LifeLink.">
        <div className="text-center py-6 space-y-4">
          <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <p className="text-sm text-[#5A6B82]">
            We&apos;ve sent a verification link to your inbox. Please confirm your email to activate your LifeLink account.
          </p>
          <Link
            href="/login"
            className="inline-block bg-[#13B8A6] text-white font-semibold text-sm px-5 py-2.5 rounded-xl"
          >
            Back to Sign In
          </Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Create your account"
      subtitle="Join verified neighbors, volunteers, and organizations across India."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
        {serverError && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
            {serverError}
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-[#17243A] mb-1">Full Name</label>
          <input
            type="text"
            placeholder="Dharun S"
            {...register("fullName")}
            className="w-full px-3.5 py-2 rounded-xl border border-[#E7EDF4] text-sm focus:outline-none focus:border-[#13B8A6]"
          />
          {errors.fullName && <p className="text-xs text-rose-600 mt-1">{errors.fullName.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#17243A] mb-1">Email Address</label>
          <input
            type="email"
            placeholder="you@example.com"
            {...register("email")}
            className="w-full px-3.5 py-2 rounded-xl border border-[#E7EDF4] text-sm focus:outline-none focus:border-[#13B8A6]"
          />
          {errors.email && <p className="text-xs text-rose-600 mt-1">{errors.email.message}</p>}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[#17243A] mb-1">District</label>
            <select
              {...register("district")}
              className="w-full px-3 py-2 rounded-xl border border-[#E7EDF4] text-sm bg-white focus:outline-none focus:border-[#13B8A6]"
            >
              {DISTRICTS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#17243A] mb-1">Language</label>
            <select
              {...register("preferredLanguage")}
              className="w-full px-3 py-2 rounded-xl border border-[#E7EDF4] text-sm bg-white focus:outline-none focus:border-[#13B8A6]"
            >
              <option value="en">English</option>
              <option value="ta">தமிழ் (Tamil)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[#17243A] mb-1">Password</label>
            <input
              type="password"
              placeholder="Min 8 chars"
              {...register("password")}
              className="w-full px-3.5 py-2 rounded-xl border border-[#E7EDF4] text-sm focus:outline-none focus:border-[#13B8A6]"
            />
            {errors.password && <p className="text-xs text-rose-600 mt-1">{errors.password.message}</p>}
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#17243A] mb-1">Confirm</label>
            <input
              type="password"
              placeholder="Repeat password"
              {...register("confirmPassword")}
              className="w-full px-3.5 py-2 rounded-xl border border-[#E7EDF4] text-sm focus:outline-none focus:border-[#13B8A6]"
            />
            {errors.confirmPassword && (
              <p className="text-xs text-rose-600 mt-1">{errors.confirmPassword.message}</p>
            )}
          </div>
        </div>

        <label className="flex items-start gap-2.5 text-xs text-[#5A6B82] pt-1 cursor-pointer">
          <input type="checkbox" {...register("isAdult")} className="mt-0.5 rounded accent-[#13B8A6]" />
          <span>I confirm I am 18 years or older (Indian DPDP Act compliance).</span>
        </label>
        {errors.isAdult && <p className="text-xs text-rose-600">{errors.isAdult.message}</p>}

        <label className="flex items-start gap-2.5 text-xs text-[#5A6B82] cursor-pointer">
          <input type="checkbox" {...register("acceptTerms")} className="mt-0.5 rounded accent-[#13B8A6]" />
          <span>I agree to LifeLink&apos;s Community Guidelines &amp; Privacy Policy.</span>
        </label>
        {errors.acceptTerms && <p className="text-xs text-rose-600">{errors.acceptTerms.message}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[#13B8A6] hover:bg-[#0D9488] disabled:opacity-60 text-white font-semibold py-2.5 rounded-xl text-sm flex items-center justify-center gap-2 transition cursor-pointer"
        >
          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          Create Account
        </button>
      </form>

      <p className="text-xs text-center text-[#5A6B82] mt-5">
        Already registered?{" "}
        <Link href="/login" className="font-semibold text-[#0D9488] hover:underline">
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}
