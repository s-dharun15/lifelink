"use client";

import { useState } from "react";
import Link from "next/link";
import {
  HeartHandshake,
  HandHelping,
  Users,
  Building2,
  Droplet,
  ShieldCheck,
  MapPin,
  ArrowRight,
  Globe,
  AlertCircle,
} from "lucide-react";
import { dictionaries, Locale } from "@/constants/i18n";

const CATEGORIES = [
  { name: "Food Support", count: "142 active", color: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  { name: "Medical Guidance", count: "89 active", color: "bg-sky-50 text-sky-700 border-sky-200" },
  { name: "Non-Emergency Transport", count: "64 active", color: "bg-amber-50 text-amber-700 border-amber-200" },
  { name: "Elderly Care", count: "51 active", color: "bg-purple-50 text-purple-700 border-purple-200" },
  { name: "Education & Books", count: "97 active", color: "bg-indigo-50 text-indigo-700 border-indigo-200" },
  { name: "Disaster Relief", count: "38 active", color: "bg-rose-50 text-rose-700 border-rose-200" },
];

export default function HomePage() {
  const [locale, setLocale] = useState<Locale>("en");
  const t = dictionaries[locale];

  return (
    <div className="flex flex-col min-h-screen">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-[#E7EDF4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#101D32] flex items-center justify-center text-[#13B8A6]">
              <HeartHandshake className="w-5 h-5" />
            </div>
            <span className="font-bold text-lg tracking-tight text-[#101D32]">{t.brand}</span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5A6B82]">
            <Link href="/help" className="hover:text-[#101D32] transition">{t.nav.help}</Link>
            <Link href="/volunteers" className="hover:text-[#101D32] transition">{t.nav.volunteers}</Link>
            <Link href="/blood-donors" className="hover:text-[#101D32] transition">{t.nav.bloodDonors}</Link>
            <Link href="/organizations" className="hover:text-[#101D32] transition">{t.nav.organizations}</Link>
          </nav>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setLocale(locale === "en" ? "ta" : "en")}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E7EDF4] text-xs font-semibold text-[#17243A] hover:bg-[#F4F7FB] transition cursor-pointer"
              aria-label="Switch Language"
            >
              <Globe className="w-3.5 h-3.5 text-[#13B8A6]" />
              {locale === "en" ? "தமிழ்" : "English"}
            </button>
            <Link
              href="/login"
              className="text-sm font-semibold text-[#17243A] hover:text-[#13B8A6] px-3 py-2 transition"
            >
              {t.nav.login}
            </Link>
            <Link
              href="/register"
              className="text-sm font-semibold bg-[#13B8A6] hover:bg-[#0D9488] text-white px-4 py-2 rounded-xl shadow-sm transition"
            >
              {t.nav.register}
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-[#101D32] text-white pt-14 pb-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-[#13B8A6] text-xs font-semibold mb-5">
              <ShieldCheck className="w-4 h-4" />
              {t.hero.badge}
            </span>
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight leading-tight mb-5">
              {t.hero.title}
            </h1>
            <p className="text-slate-300 text-base sm:text-lg leading-relaxed mb-8">
              {t.hero.subtitle}
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                href="/requests/new"
                className="inline-flex items-center gap-2 bg-[#13B8A6] hover:bg-[#0D9488] text-white font-semibold px-6 py-3.5 rounded-xl transition"
              >
                {t.hero.ctaPrimary}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/volunteer/register"
                className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/15 text-white font-semibold px-6 py-3.5 rounded-xl border border-white/15 transition"
              >
                {t.hero.ctaSecondary}
              </Link>
            </div>
          </div>

          {/* 3 Primary Role Entry Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-14">
            <Link href="/requests/new" className="card-surface p-6 hover:border-[#13B8A6] transition group">
              <div className="w-11 h-11 rounded-xl bg-[#13B8A6]/10 text-[#13B8A6] flex items-center justify-center mb-4">
                <HandHelping className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-bold text-[#17243A] group-hover:text-[#0D9488] transition">
                {t.actions.getHelpTitle}
              </h2>
              <p className="text-sm text-[#5A6B82] mt-1.5 leading-relaxed">{t.actions.getHelpDesc}</p>
            </Link>

            <Link href="/volunteer/register" className="card-surface p-6 hover:border-[#13B8A6] transition group">
              <div className="w-11 h-11 rounded-xl bg-[#13B8A6]/10 text-[#13B8A6] flex items-center justify-center mb-4">
                <Users className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-bold text-[#17243A] group-hover:text-[#0D9488] transition">
                {t.actions.volunteerTitle}
              </h2>
              <p className="text-sm text-[#5A6B82] mt-1.5 leading-relaxed">{t.actions.volunteerDesc}</p>
            </Link>

            <Link href="/organization/register" className="card-surface p-6 hover:border-[#13B8A6] transition group">
              <div className="w-11 h-11 rounded-xl bg-[#13B8A6]/10 text-[#13B8A6] flex items-center justify-center mb-4">
                <Building2 className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-bold text-[#17243A] group-hover:text-[#0D9488] transition">
                {t.actions.orgTitle}
              </h2>
              <p className="text-sm text-[#5A6B82] mt-1.5 leading-relaxed">{t.actions.orgDesc}</p>
            </Link>
          </div>
        </div>
      </section>

      {/* Impact Metrics Strip */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 -mt-8">
        <div className="card-surface p-6 sm:p-8 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <p className="text-2xl sm:text-3xl font-bold text-[#101D32]">1,284</p>
            <p className="text-xs sm:text-sm font-medium text-[#5A6B82] mt-1">{t.stats.requestsCompleted}</p>
          </div>
          <div>
            <p className="text-2xl sm:text-3xl font-bold text-[#13B8A6]">640+</p>
            <p className="text-xs sm:text-sm font-medium text-[#5A6B82] mt-1">{t.stats.activeVolunteers}</p>
          </div>
          <div>
            <p className="text-2xl sm:text-3xl font-bold text-[#101D32]">48</p>
            <p className="text-xs sm:text-sm font-medium text-[#5A6B82] mt-1">{t.stats.verifiedOrgs}</p>
          </div>
          <div>
            <p className="text-2xl sm:text-3xl font-bold text-[#101D32]">32</p>
            <p className="text-xs sm:text-sm font-medium text-[#5A6B82] mt-1">{t.stats.districtsCovered}</p>
          </div>
        </div>
      </section>

      {/* Assistance Categories + Blood Donor Banner */}
      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-14 space-y-14 flex-1">
        <div>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-[#101D32]">Assistance Categories</h2>
              <p className="text-sm text-[#5A6B82] mt-1">Browse verified community needs across your district</p>
            </div>
            <Link href="/help" className="text-sm font-semibold text-[#0D9488] hover:underline">
              Explore Map & Feed →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.name}
                href={`/help?category=${encodeURIComponent(cat.name)}`}
                className="card-surface p-5 flex items-center justify-between hover:border-[#13B8A6] transition"
              >
                <span className="font-semibold text-[#17243A]">{cat.name}</span>
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${cat.color}`}>
                  {cat.count}
                </span>
              </Link>
            ))}
          </div>
        </div>

        {/* Blood Donor Connect Highlight */}
        <div className="card-surface p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border-l-4 border-l-rose-500">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
              <Droplet className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#101D32]">Blood Donor Connect</h3>
              <p className="text-sm text-[#5A6B82] mt-1 max-w-2xl">
                Search voluntary blood donor availability by blood group and district—with zero public phone exposure. Always coordinate directly with licensed hospital blood banks.
              </p>
            </div>
                      </div>
          <Link
            href="/blood-donors"
            className="shrink-0 bg-[#101D32] hover:bg-[#1E293B] text-white text-sm font-semibold px-5 py-3 rounded-xl transition"
          >
            Find Donors
          </Link>
        </div>

        {/* Safety & Non-Emergency Disclaimer */}
        <div className="rounded-xl bg-amber-50/80 border border-amber-200 p-4 flex items-start gap-3 text-xs text-amber-900">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <p>{t.hero.disclaimer}</p>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-[#E7EDF4] py-8 px-4 sm:px-6 lg:px-8 text-xs text-[#5A6B82]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 font-semibold text-[#101D32]">
            <MapPin className="w-4 h-4 text-[#13B8A6]" />
            <span>LifeLink India • {t.tagline}</span>
          </div>
                    <div className="flex flex-wrap gap-5">
            <Link href="/help" className="hover:text-[#101D32]">Explore Map</Link>
            <Link href="/volunteers" className="hover:text-[#101D32]">Volunteers</Link>
            <Link href="/organizations" className="hover:text-[#101D32]">Verified NGOs</Link>
            <Link href="/blood-donors" className="hover:text-[#101D32]">Blood Donors</Link>
            <Link href="/privacy" className="hover:text-[#101D32]">Privacy &amp; DPDP Guidelines</Link>
          </div>

            
        
        </div>
      </footer>
    </div>
  );
}

