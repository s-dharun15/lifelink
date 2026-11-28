"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Users,
  CheckCircle2,
  HandHelping,
  Flag,
  Loader2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const LIFECYCLE_STEPS = ["submitted", "approved", "matched", "in_progress", "completed"];

export default function RequestDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [req, setReq] = useState<any>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [applications, setApplications] = useState<any[]>([]);
  const [applyNote, setApplyNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
    const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState("");

  const handleShare = async () => {
    const shareUrl = window.location.href;
    const shareText = `LifeLink Community Help Needed in ${req.service_area}, ${req.district}: "${req.title}"`;
    if (navigator.share) {
      await navigator.share({ title: req.title, text: shareText, url: shareUrl });
    } else {
            window.open("https://wa.me" + encodeURIComponent(shareText + " - " + shareUrl), "_blank");

    }
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId || !reportReason.trim()) return;
    const supabase = createClient();
    await supabase.from("reports").insert({
      reporter_id: userId,
      target_type: "request",
      target_id: id,
      reason: reportReason.trim(),
    });
    setReportOpen(false);
    setReportReason("");
    setFeedback("Report submitted to Trust & Safety moderators. Thank you for keeping LifeLink safe.");
  };


  const loadData = async () => {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    setUserId(user?.id ?? null);

    const { data: requestData } = await supabase
      .from("assistance_requests")
      .select("*, assistance_categories(name_en, name_ta)")
      .eq("id", id)
      .single();

    setReq(requestData);

    const { data: appData } = await supabase
      .from("volunteer_applications")
      .select("*, profiles(full_name, district)")
      .eq("request_id", id)
      .order("created_at", { ascending: false });

    setApplications(appData || []);
  };

  useEffect(() => {
    loadData();
  }, [id]);

  const handleApply = async () => {
    if (!userId) {
      router.push(`/login?redirect=/requests/${id}`);
      return;
    }
    setBusy(true);
    const supabase = createClient();
    const { error } = await supabase.from("volunteer_applications").insert({
      request_id: id,
      volunteer_id: userId,
      message: applyNote || "I would like to volunteer and assist with this request.",
      match_score: 88,
    });
    setFeedback(error ? error.message : "Application submitted! The requester can now accept your offer.");
    setBusy(false);
    loadData();
  };

  const handleAcceptApplicant = async (appId: string, volunteerId: string) => {
    setBusy(true);
    const supabase = createClient();
    await supabase.from("volunteer_applications").update({ status: "accepted" }).eq("id", appId);
    await supabase.from("assistance_requests").update({ status: "matched" }).eq("id", id);

    // Create a scoped conversation between requester and accepted volunteer
    const { data: convo } = await supabase
      .from("conversations")
      .insert({ request_id: id })
      .select("id")
      .single();

    if (convo && userId) {
      await supabase.from("conversation_members").insert([
        { conversation_id: convo.id, user_id: userId },
        { conversation_id: convo.id, user_id: volunteerId },
      ]);
    }

    setFeedback("Volunteer accepted and matched! You can now coordinate in Messages.");
    setBusy(false);
    loadData();
  };

  const handleMarkCompleted = async () => {
    setBusy(true);
    const supabase = createClient();
    await supabase
      .from("assistance_requests")
      .update({ status: "completed", requester_confirmed_complete: true })
      .eq("id", id);
    setFeedback("Request marked as completed! Thank you for using LifeLink.");
    setBusy(false);
    loadData();
  };

  if (!req) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F4F7FB]">
        <Loader2 className="w-6 h-6 animate-spin text-[#13B8A6]" />
      </div>
    );
  }

  const isOwner = userId === req.requester_id;
  const activeStepIdx = Math.max(0, LIFECYCLE_STEPS.indexOf(req.status));

  return (
    <div className="min-h-screen bg-[#F4F7FB] py-8 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto space-y-6">
        <Link
          href="/requests/mine"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#5A6B82] hover:text-[#101D32]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Requests
        </Link>

        {feedback && (
          <div className="p-3.5 rounded-xl bg-teal-50 border border-teal-200 text-xs font-medium text-teal-800">
            {feedback}
          </div>
        )}

        {/* Main Request Card */}
        <div className="card-surface p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#13B8A6]/12 text-[#0D9488]">
              {req.assistance_categories?.name_en || "Community Support"}
            </span>
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 capitalize">
              {req.urgency} urgency
            </span>
          </div>

          <h1 className="text-2xl font-bold text-[#101D32]">{req.title}</h1>
          <p className="text-sm text-[#5A6B82] leading-relaxed">{req.description}</p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs text-[#17243A]">
            <div className="p-3 rounded-xl bg-[#F4F7FB] flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#13B8A6]" />
              <span>{req.service_area}, {req.district}</span>
            </div>
            <div className="p-3 rounded-xl bg-[#F4F7FB] flex items-center gap-2">
              <Users className="w-4 h-4 text-[#13B8A6]" />
              <span>{req.people_count} people needing help</span>
            </div>
            <div className="p-3 rounded-xl bg-[#F4F7FB] flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#13B8A6]" />
              <span>Required by {req.required_by}</span>
            </div>
          </div>

          {/* 5-Stage Progress Tracker */}
          <div className="pt-4 border-t border-[#E7EDF4]">
            <p className="text-xs font-semibold text-[#5A6B82] mb-3">REQUEST LIFECYCLE STATUS</p>
            <div className="grid grid-cols-5 gap-2">
              {LIFECYCLE_STEPS.map((step, idx) => (
                <div key={step} className="space-y-1.5">
                  <div
                    className={`h-2 rounded-full ${
                      idx <= activeStepIdx ? "bg-[#13B8A6]" : "bg-[#E7EDF4]"
                    }`}
                  />
                  <p className="text-[11px] font-semibold capitalize text-[#17243A]">
                    {step.replace("_", " ")}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {isOwner && req.status !== "completed" && (
            <div className="pt-3 flex justify-end">
              <button
                onClick={handleMarkCompleted}
                disabled={busy}
                className="inline-flex items-center gap-2 bg-[#101D32] hover:bg-[#1E293B] text-white text-xs font-semibold px-4 py-2.5 rounded-xl cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4 text-[#13B8A6]" />
                Confirm Request Completed
              </button>
            </div>
          )}
        </div>

        {/* Volunteer Offer Box (for non-owners) OR Applicants List (for owner) */}
        {!isOwner ? (
          <div className="card-surface p-6 space-y-4">
            <h2 className="font-bold text-base text-[#101D32] flex items-center gap-2">
              <HandHelping className="w-5 h-5 text-[#13B8A6]" />
              Offer to Help
            </h2>
            <textarea
              rows={3}
              value={applyNote}
              onChange={(e) => setApplyNote(e.target.value)}
              placeholder="Briefly share your availability and how you can assist..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7EDF4] text-sm focus:outline-none focus:border-[#13B8A6]"
            />
                        <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  onClick={handleApply}
                  disabled={busy}
                  className="bg-[#13B8A6] hover:bg-[#0D9488] text-white text-sm font-semibold px-5 py-2.5 rounded-xl cursor-pointer"
                >
                  Submit Offer to Help
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  className="border border-[#E7EDF4] bg-white hover:border-[#13B8A6] text-[#101D32] text-xs font-semibold px-4 py-2.5 rounded-xl cursor-pointer"
                >
                  Share on WhatsApp
                </button>
              </div>
              <button
                type="button"
                onClick={() => setReportOpen(!reportOpen)}
                className="inline-flex items-center gap-1 text-xs text-rose-600 hover:underline cursor-pointer"
              >
                <Flag className="w-3.5 h-3.5" /> Report Concern
              </button>
            </div>

            {reportOpen && (
              <form onSubmit={handleSubmitReport} className="pt-3 border-t border-[#E7EDF4] flex gap-2">
                <input
                  type="text"
                  required
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  placeholder="Describe why this post violates community guidelines..."
                  className="flex-1 px-3 py-2 rounded-xl border border-[#E7EDF4] text-xs"
                />
                <button type="submit" className="bg-rose-600 text-white text-xs font-semibold px-4 py-2 rounded-xl cursor-pointer">
                  Submit Report
                </button>
              </form>
            )}

          </div>
        ) : (
          <div className="card-surface p-6 space-y-4">
            <h2 className="font-bold text-base text-[#101D32]">
              Volunteer Responses ({applications.length})
            </h2>
            {applications.length === 0 ? (
              <p className="text-xs text-[#5A6B82]">
                No volunteer offers yet. Verified volunteers in {req.district} can now discover this request.
              </p>
            ) : (
              <div className="divide-y divide-[#E7EDF4]">
                {applications.map((app) => (
                  <div key={app.id} className="py-3.5 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-bold text-[#101D32]">
                        {app.profiles?.full_name || "Volunteer"} •{" "}
                        <span className="text-xs font-semibold text-[#0D9488]">
                          {app.match_score}% Match
                        </span>
                      </p>
                      <p className="text-xs text-[#5A6B82] mt-0.5">{app.message}</p>
                    </div>
                    {app.status === "pending" ? (
                      <button
                        onClick={() => handleAcceptApplicant(app.id, app.volunteer_id)}
                        disabled={busy}
                                                className="bg-[#13B8A6] hover:bg-[#0D9488] text-white text-xs font-semibold px-4 py-2 rounded-xl cursor-pointer"
                      >
                        Accept Helper
                      </button>
                    ) : (
                      <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 capitalize">
                        {app.status}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

