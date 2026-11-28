import Link from "next/link";
import { ShieldCheck, ArrowLeft } from "lucide-react";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#F4F7FB] py-10 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto card-surface p-6 sm:p-10 space-y-5">
        <Link href="/" className="inline-flex items-center gap-2 text-xs font-semibold text-[#5A6B82] hover:text-[#101D32]">
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-6 h-6 text-[#13B8A6]" />
          <h1 className="text-2xl font-bold text-[#101D32]">Privacy &amp; Indian DPDP Act Safeguards</h1>
        </div>
        <p className="text-sm text-[#5A6B82] leading-relaxed">
          LifeLink is engineered around data minimization and user consent in alignment with India&apos;s Digital Personal Data Protection (DPDP) Act:
        </p>
        <ul className="space-y-2.5 text-sm text-[#17243A] list-disc pl-5">
          <li><strong>Zero Public Phone Exposure:</strong> Personal phone numbers are never displayed publicly on requests or blood donor listings.</li>
          <li><strong>Approximate Map Zones:</strong> Geospatial discovery displays general district service-area circles rather than exact residential coordinates.</li>
          <li><strong>Adult-Only Community:</strong> All accounts confirm 18+ age eligibility at registration.</li>
          <li><strong>Opt-In Donor Visibility:</strong> Voluntary blood donors can pause or hide their listing with a single click at any time.</li>
        </ul>
      </div>
    </div>
  );
}
