"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ShieldAlert,
  CheckCircle2,
  XCircle,
  Building2,
  HandHelping,
  History,
  ArrowLeft,
  Users,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { createClient } from "@/lib/supabase/client";

export default function AdminConsolePage() {
  const [adminId, setAdminId] = useState<string | null>(null);
  const [orgs, setOrgs] = useState<any[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [stats, setStats] = useState({ totalUsers: 0, totalVolunteers: 0, totalDonors: 0 });
  const [toast, setToast] = useState<string | null>(null);

  const loadAdminData = async () => {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    setAdminId(user?.id ?? null);

    const [orgRes, reqRes, logRes, userCount, volCount, donorCount] = await Promise.all([
      supabase.from("organizations").select("*").order("created_at", { ascending: false }),
      supabase.from("assistance_requests").select("*").order("created_at", { ascending: false }),
      supabase.from("audit_logs").select("*, profiles(full_name)").order("created_at", { ascending: false }).limit(15),
      supabase.from("profiles").select("*", { count: "exact", head: true }),
      supabase.from("volunteer_profiles").select("*", { count: "exact", head: true }),
      supabase.from("donor_profiles").select("*", { count: "exact", head: true }),
    ]);

    setOrgs(orgRes.data || []);
    setRequests(reqRes.data || []);
    setAuditLogs(logRes.data || []);
    setStats({
      totalUsers: userCount.count || 0,
      totalVolunteers: volCount.count || 0,
      totalDonors: donorCount.count || 0,
    });
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleVerifyOrg = async (org: any, status: "verified" | "rejected") => {
    if (!adminId) return;
    let reason = "Verified registration credentials and mission details.";
    if (status === "rejected") {
      const input = window.prompt("Enter mandatory rejection reason for audit log:");
      if (!input) return;
      reason = input;
    }

    const supabase = createClient();
    await supabase
      .from("organizations")
      .update({
        verification_status: status,
        verified_at: status === "verified" ? new Date().toISOString() : null,
        rejection_reason: status === "rejected" ? reason : null,
      })
      .eq("id", org.id);

    // Log immutable audit entry
    await supabase.from("audit_logs").insert({
      actor_id: adminId,
      action: `ORGANIZATION_${status.toUpperCase()}`,
      entity_type: "organization",
      entity_id: org.id,
      metadata: { name: org.name, reason },
    });

    // Notify organization owner
    await supabase.from("notifications").insert({
      user_id: org.owner_id,
      event_type: "organization_verification",
      title: status === "verified" ? "Organization Verified! 🎉" : "Organization Verification Update",
      body:
        status === "verified"
          ? `${org.name} is now a Verified Partner on LifeLink!`
          : `${org.name} review note: ${reason}`,
      link: "/organization/dashboard",
    });

    setToast(`Organization "${org.name}" marked as ${status.toUpperCase()} and logged in audit history.`);
    loadAdminData();
  };

  const handleModerateRequest = async (req: any, status: "approved" | "rejected") => {
    if (!adminId) return;
    let reason = "Approved for community discovery.";
    if (status === "rejected") {
      const input = window.prompt("Enter mandatory rejection reason for audit log:");
      if (!input) return;
      reason = input;
    }

    const supabase = createClient();
    await supabase
      .from("assistance_requests")
      .update({ status, rejection_reason: status === "rejected" ? reason : null })
      .eq("id", req.id);

    await supabase.from("audit_logs").insert({
      actor_id: adminId,
      action: `REQUEST_${status.toUpperCase()}`,
      entity_type: "assistance_request",
      entity_id: req.id,
      metadata: { title: req.title, reason },
    });

    setToast(`Request "${req.title}" updated to ${status.toUpperCase()}.`);
    loadAdminData();
  };

  const chartData = [
    { name: "Members", count: stats.totalUsers },
    { name: "Volunteers", count: stats.totalVolunteers },
    { name: "Blood Donors", count: stats.totalDonors },
    { name: "NGOs", count: orgs.length },
    { name: "Requests", count: requests.length },
  ];

  const pendingOrgs = orgs.filter((o) => ["submitted", "under_review"].includes(o.verification_status));

  return (
    <div className="min-h-screen bg-[#F4F7FB]">
      {/* Dark Charcoal Enterprise Admin Header */}
      <header className="bg-[#101D32] text-white px-4 sm:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <ShieldAlert className="w-5 h-5 text-[#13B8A6]" />
          <span className="font-bold text-base">LifeLink • Trust &amp; Safety Admin Console</span>
        </div>
        <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white">
          <ArrowLeft className="w-4 h-4" />
          Exit Admin
        </Link>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-8">
        {toast && (
          <div className="p-3.5 rounded-xl bg-teal-50 border border-teal-200 text-xs font-semibold text-teal-800">
            {toast}
          </div>
        )}

        {/* Top KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="card-surface p-5">
            <p className="text-xs font-semibold text-[#5A6B82]">TOTAL MEMBERS</p>
            <p className="text-2xl font-bold text-[#101D32] mt-2">{stats.totalUsers}</p>
          </div>
          <div className="card-surface p-5">
            <p className="text-xs font-semibold text-[#5A6B82]">PENDING NGO REVIEWS</p>
            <p className="text-2xl font-bold text-amber-600 mt-2">{pendingOrgs.length}</p>
          </div>
          <div className="card-surface p-5">
            <p className="text-xs font-semibold text-[#5A6B82]">TOTAL REQUESTS</p>
            <p className="text-2xl font-bold text-[#13B8A6] mt-2">{requests.length}</p>
          </div>
          <div className="card-surface p-5">
            <p className="text-xs font-semibold text-[#5A6B82]">AUDIT LOG ENTRIES</p>
            <p className="text-2xl font-bold text-[#101D32] mt-2">{auditLogs.length}</p>
          </div>
        </div>

        {/* Analytics Chart + NGO Verification Queue */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 card-surface p-6">
            <h2 className="font-bold text-base text-[#101D32] flex items-center gap-2 mb-4">
              <Users className="w-4 h-4 text-[#13B8A6]" />
              Platform Ecosystem Breakdown
            </h2>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E7EDF4" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#13B8A6" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Organization Verification Queue */}
          <div className="lg:col-span-7 card-surface p-6 space-y-4">
            <h2 className="font-bold text-base text-[#101D32] flex items-center gap-2">
              <Building2 className="w-4 h-4 text-[#13B8A6]" />
              Organization Verification Queue ({orgs.length})
            </h2>

            {orgs.length === 0 ? (
              <p className="text-xs text-[#5A6B82]">No organizations registered yet.</p>
            ) : (
              <div className="divide-y divide-[#E7EDF4]">
                {orgs.map((org) => (
                  <div key={org.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-bold text-sm text-[#101D32]">{org.name}</p>
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 capitalize">
                          {org.verification_status}
                        </span>
                      </div>
                      <p className="text-xs text-[#5A6B82]">
                        {org.district} • Reg: {org.registration_number || "N/A"} • Rep: {org.authorized_rep_name}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleVerifyOrg(org, "verified")}
                        className="inline-flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Verify
                      </button>
                      <button
                        onClick={() => handleVerifyOrg(org, "rejected")}
                        className="inline-flex items-center gap-1 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold px-3 py-1.5 rounded-lg cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Reject
                      </button>
                    </div>
                                      </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Assistance Requests Moderation */}
        <div className="card-surface p-6 space-y-4">
          <h2 className="font-bold text-base text-[#101D32] flex items-center gap-2">
            <HandHelping className="w-4 h-4 text-[#13B8A6]" />
            Assistance Requests Moderation ({requests.length})
          </h2>
          <div className="divide-y divide-[#E7EDF4]">
            {requests.map((req) => (
              <div key={req.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="font-bold text-sm text-[#101D32]">{req.title}</p>
                  <p className="text-xs text-[#5A6B82] capitalize">
                    {req.service_area}, {req.district} • Status: <strong>{req.status}</strong>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleModerateRequest(req, "approved")}
                    className="bg-[#13B8A6] text-white text-xs font-semibold px-3 py-1.5 rounded-lg cursor-pointer"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => handleModerateRequest(req, "rejected")}
                    className="bg-rose-50 text-rose-700 text-xs font-semibold px-3 py-1.5 rounded-lg cursor-pointer"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Immutable Audit History */}
        <div className="card-surface p-6 space-y-3">
          <h2 className="font-bold text-base text-[#101D32] flex items-center gap-2">
            <History className="w-4 h-4 text-[#13B8A6]" />
            Immutable Admin Audit Log
          </h2>
          {auditLogs.length === 0 ? (
            <p className="text-xs text-[#5A6B82]">No moderation actions recorded yet. Verify an NGO above to see live audit logging!</p>
          ) : (
            <div className="divide-y divide-[#E7EDF4] text-xs">
              {auditLogs.map((log) => (
                <div key={log.id} className="py-2.5 flex items-center justify-between gap-4">
                  <div>
                    <span className="font-bold text-[#101D32]">{log.action}</span>{" "}
                    <span className="text-[#5A6B82]">
                      by {log.profiles?.full_name || "Admin"} — {JSON.stringify(log.metadata)}
                    </span>
                  </div>
                  <span className="text-[#5A6B82] shrink-0">
                    {new Date(log.created_at).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

