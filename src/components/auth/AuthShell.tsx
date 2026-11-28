import Link from "next/link";
import { HeartHandshake, ShieldCheck, CheckCircle2 } from "lucide-react";

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#F4F7FB]">
      {/* Left Ambient Navy Branding Panel */}
      <div className="hidden lg:flex lg:col-span-5 bg-[#101D32] text-white p-12 flex-col justify-between relative overflow-hidden">
        <div className="relative z-10">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-[#13B8A6]">
              <HeartHandshake className="w-6 h-6" />
            </div>
            <span className="font-bold text-xl tracking-tight">LifeLink</span>
          </Link>

          <div className="mt-16 space-y-6">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-[#13B8A6] text-xs font-semibold">
              <ShieldCheck className="w-4 h-4" />
              Verified Civic Coordination
            </span>
            <h1 className="text-3xl font-bold leading-snug">
              Connecting people who need help with people who can provide it.
            </h1>
            <p className="text-slate-300 text-sm leading-relaxed">
              Every assistance request, volunteer badge, and NGO partner on LifeLink is tracked transparently with strict privacy protection.
            </p>
          </div>
        </div>

        <div className="relative z-10 space-y-3 border-t border-white/10 pt-8 text-xs text-slate-300">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#13B8A6]" />
            <span>Zero public exposure of personal phone numbers</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#13B8A6]" />
            <span>District-level matching across Tamil Nadu & India</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#13B8A6]" />
            <span>DPDP Act compliant adult-verified community</span>
          </div>
        </div>
      </div>

      {/* Right Crisp White Form Panel */}
      <div className="lg:col-span-7 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md card-surface p-8">
          <div className="lg:hidden flex items-center gap-2 mb-6">
            <HeartHandshake className="w-6 h-6 text-[#13B8A6]" />
            <span className="font-bold text-lg text-[#101D32]">LifeLink</span>
          </div>
          <h2 className="text-2xl font-bold text-[#101D32]">{title}</h2>
          <p className="text-sm text-[#5A6B82] mt-1 mb-6">{subtitle}</p>
          {children}
        </div>
      </div>
    </div>
  );
}
