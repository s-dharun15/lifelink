"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { MapPin, ShieldCheck, ArrowLeft, ArrowRight, HeartHandshake } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { MapItem } from "@/components/maps/CommunityMap";

const CommunityMap = dynamic(() => import("@/components/maps/CommunityMap"), {
  ssr: false,
  loading: () => (
    <div className="h-[460px] w-full rounded-2xl bg-white border border-[#E7EDF4] flex items-center justify-center text-xs text-[#5A6B82]">
      Loading OpenStreetMap...
    </div>
  ),
});

const DISTRICT_CENTERS: Record<string, [number, number]> = {
  Chennai: [12.9249, 80.18],
  Coimbatore: [11.0168, 76.9558],
  Madurai: [9.9195, 78.1463],
};

export default function HelpDiscoveryPage() {
  const [district, setDistrict] = useState<string>("Chennai");
  const [urgencyFilter, setUrgencyFilter] = useState<string>("ALL");
  const [requests, setRequests] = useState<any[]>([]);
  const [orgs, setOrgs] = useState<any[]>([]);

  useEffect(() => {
    const supabase = createClient();
    Promise.all([
      supabase
        .from("assistance_requests")
        .select("id, title, description, district, service_area, urgency, approx_latitude, approx_longitude, people_count, assistance_categories(name_en)")
        .in("status", ["approved", "matched", "in_progress"])
        .order("created_at", { ascending: false }),
      supabase
        .from("organizations")
        .select("id, name, org_type, district, description, latitude, longitude")
        .eq("verification_status", "verified"),
    ]).then(([reqRes, orgRes]) => {
      setRequests(reqRes.data || []);
      setOrgs(orgRes.data || []);
    });
  }, []);

  const filteredRequests = useMemo(() => {
    return requests.filter((r) => {
      if (district !== "ALL" && r.district !== district) return false;
      if (urgencyFilter !== "ALL" && r.urgency !== urgencyFilter) return false;
      return true;
    });
  }, [requests, district, urgencyFilter]);

  const mapItems: MapItem[] = useMemo(() => {
    const reqPins: MapItem[] = filteredRequests.map((r) => ({
      id: r.id,
      title: r.title,
      category: r.assistance_categories?.name_en || "Assistance",
      district: r.district,
      serviceArea: r.service_area,
      urgency: r.urgency,
      lat: r.approx_latitude || 12.8654,
      lng: r.approx_longitude || 80.2266,
      type: "request",
    }));

    const orgPins: MapItem[] = orgs
      .filter((o) => district === "ALL" || o.district === district)
      .map((o) => ({
        id: o.id,
        title: o.name,
        category: "Verified NGO",
        district: o.district,
        serviceArea: o.district,
        urgency: "low",
        lat: o.latitude || 13.0012,
        lng: o.longitude || 80.2565,
        type: "organization",
      }));

    return [...reqPins, ...orgPins];
  }, [filteredRequests, orgs, district]);

  const center = DISTRICT_CENTERS[district] || DISTRICT_CENTERS.Chennai;

  return (
    <div className="min-h-screen bg-[#F4F7FB]">
      <header className="bg-white border-b border-[#E7EDF4] px-4 sm:px-8 h-16 flex items-center justify-between">
        <Link href="/dashboard" className="inline-flex items-center gap-2 text-xs font-semibold text-[#5A6B82] hover:text-[#101D32]">
          <ArrowLeft className="w-4 h-4" />
          Back to Workspace
        </Link>
        <div className="flex items-center gap-2 font-bold text-sm text-[#101D32]">
          <HeartHandshake className="w-5 h-5 text-[#13B8A6]" />
          <span>LifeLink • Nearby Assistance Map</span>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-6">
        {/* Filter Bar */}
        <div className="card-surface p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="px-3.5 py-2 rounded-xl border border-[#E7EDF4] bg-white text-xs font-semibold text-[#101D32]"
            >
              <option value="Chennai">Chennai District</option>
              <option value="Coimbatore">Coimbatore District</option>
              <option value="Madurai">Madurai District</option>
              <option value="ALL">All Supported Districts</option>
            </select>

            {["ALL", "critical", "high", "medium", "low"].map((u) => (
              <button
                key={u}
                onClick={() => setUrgencyFilter(u)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold capitalize transition cursor-pointer ${
                  urgencyFilter === u
                    ? "bg-[#101D32] text-white"
                    : "bg-[#F4F7FB] text-[#5A6B82] hover:text-[#101D32]"
                }`}
              >
                {u === "ALL" ? "All Urgencies" : `${u} urgency`}
              </button>
            ))}
          </div>

          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#5A6B82]">
            <ShieldCheck className="w-4 h-4 text-[#13B8A6]" />
            Approximate zones shown to protect home privacy
          </span>
        </div>

        {/* Split View: Leaflet Map + Active Requests List */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7">
            <CommunityMap items={mapItems} center={center} />
          </div>

          <div className="lg:col-span-5 space-y-3 max-h-[460px] overflow-y-auto pr-1">
            {filteredRequests.length === 0 ? (
              <div className="card-surface p-8 text-center">
                <p className="text-sm font-bold text-[#101D32]">No active requests in this filter</p>
                <p className="text-xs text-[#5A6B82] mt-1 mb-4">
                  Try switching districts or post a new community request.
                </p>
                <Link
                  href="/requests/new"
                  className="inline-block bg-[#13B8A6] text-white text-xs font-semibold px-4 py-2 rounded-xl"
                >
                  Create Request
                </Link>
              </div>
            ) : (
              filteredRequests.map((req) => (
                <Link
                  key={req.id}
                  href={`/requests/${req.id}`}
                  className="card-surface p-4 block hover:border-[#13B8A6] transition"
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-700">
                      {req.assistance_categories?.name_en || "Support"}
                    </span>
                    <span className="text-[11px] font-semibold capitalize text-amber-700">
                      {req.urgency} urgency
                    </span>
                  </div>
                  <h3 className="font-bold text-sm text-[#101D32]">{req.title}</h3>
                  <p className="text-xs text-[#5A6B82] line-clamp-2 mt-1">{req.description}</p>
                  <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-[#E7EDF4] text-xs">
                    <span className="text-[#5A6B82] inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#13B8A6]" />
                      {req.service_area}
                    </span>
                    <span className="font-semibold text-[#0D9488] inline-flex items-center gap-1">
                      Offer Help <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
