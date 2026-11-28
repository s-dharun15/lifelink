"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Sparkles } from "lucide-react";
import { AuthShell } from "@/components/auth/AuthShell";
import { loginSchema, LoginInput } from "@/lib/validations/auth";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values: LoginInput) => {
    setLoading(true);
    setServerError(null);
    const supabase = createClient();

    const { error } = await supabase.auth.signInWithPassword({
      email: values.email,
      password: values.password,
    });

    if (error) {
      setServerError(error.message);
      setLoading(false);
      return;
    }

    router.push("/dashboard");
    router.refresh();
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to coordinate requests, volunteering, or donor alerts."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {serverError && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
            {serverError}
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-[#17243A] mb-1.5">Email Address</label>
          <input
            type="email"
            placeholder="you@example.com"
            {...register("email")}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7EDF4] text-sm focus:outline-none focus:border-[#13B8A6]"
          />
          {errors.email && <p className="text-xs text-rose-600 mt-1">{errors.email.message}</p>}
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-semibold text-[#17243A]">Password</label>
            <Link href="/forgot-password" className="text-xs font-semibold text-[#0D9488] hover:underline">
              Forgot password?
            </Link>
          </div>
          <input
            type="password"
            placeholder="••••••••"
            {...register("password")}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7EDF4] text-sm focus:outline-none focus:border-[#13B8A6]"
          />
          {errors.password && <p className="text-xs text-rose-600 mt-1">{errors.password.message}</p>}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[#13B8A6] hover:bg-[#0D9488] disabled:opacity-60 text-white font-semibold py-2.5 rounded-xl text-sm flex items-center justify-center gap-2 transition cursor-pointer"
        >
          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          Sign In
        </button>
      </form>

      {/* Portfolio Recruiter Quick-Explore Preview */}
      <div className="mt-5 pt-5 border-t border-[#E7EDF4]">
        <Link
          href="/dashboard?demo=true"
          className="w-full bg-[#101D32] hover:bg-[#1E293B] text-white font-semibold py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 transition"
        >
          <Sparkles className="w-4 h-4 text-[#13B8A6]" />
          Explore Interactive Demo Workspace
        </Link>
      </div>

      <p className="text-xs text-center text-[#5A6B82] mt-6">
        Don&apos;t have an account?{" "}
        <Link href="/register" className="font-semibold text-[#0D9488] hover:underline">
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}
