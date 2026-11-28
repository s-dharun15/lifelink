"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, MessageSquare, Send, ShieldAlert, HeartHandshake } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function MessagesPage() {
  const [userId, setUserId] = useState<string | null>(null);
  const [conversations, setConversations] = useState<any[]>([]);
  const [activeConvoId, setActiveConvoId] = useState<string | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) return;
      setUserId(user.id);

      const { data: memberships } = await supabase
        .from("conversation_members")
        .select("conversation_id, conversations(id, request_id, assistance_requests(title))")
        .eq("user_id", user.id)
        .eq("is_blocked", false);

      const list = memberships || [];
      setConversations(list);
      if (list.length > 0) {
        setActiveConvoId(list[0].conversation_id);
      }
    });
  }, []);

  useEffect(() => {
    if (!activeConvoId) return;
    const supabase = createClient();

    const fetchMessages = async () => {
      const { data } = await supabase
        .from("messages")
        .select("*, profiles(full_name)")
        .eq("conversation_id", activeConvoId)
        .order("created_at", { ascending: true });
      setMessages(data || []);
    };

    fetchMessages();

    // Realtime subscription for instant chat bubbles
    const channel = supabase
      .channel(`convo-${activeConvoId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `conversation_id=eq.${activeConvoId}`,
        },
        () => fetchMessages()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [activeConvoId]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim() || !activeConvoId || !userId) return;
    setSending(true);
    const supabase = createClient();
    await supabase.from("messages").insert({
      conversation_id: activeConvoId,
      sender_id: userId,
      content: draft.trim(),
    });
    setDraft("");
    setSending(false);
  };

  return (
    <div className="min-h-screen bg-[#F4F7FB] flex flex-col">
      <header className="bg-white border-b border-[#E7EDF4] px-4 sm:px-8 h-16 flex items-center justify-between">
        <Link href="/dashboard" className="inline-flex items-center gap-2 text-xs font-semibold text-[#5A6B82] hover:text-[#101D32]">
          <ArrowLeft className="w-4 h-4" />
          Back to Workspace
        </Link>
        <div className="flex items-center gap-2 font-bold text-sm text-[#101D32]">
          <HeartHandshake className="w-5 h-5 text-[#13B8A6]" />
          <span>LifeLink • Request Coordination Inbox</span>
        </div>
      </header>

      <main className="max-w-6xl mx-auto w-full px-4 sm:px-8 py-6 flex-1 flex flex-col">
        <div className="rounded-xl bg-sky-50 border border-sky-200 px-4 py-2.5 text-xs text-sky-900 flex items-center gap-2 mb-4">
          <ShieldAlert className="w-4 h-4 text-sky-600 shrink-0" />
          <span>Messaging is strictly scoped to approved volunteer-request matches to prevent unsolicited spam.</span>
        </div>

        <div className="card-surface flex-1 grid grid-cols-1 md:grid-cols-12 overflow-hidden min-h-[480px]">
          {/* Left Thread List */}
          <div className="md:col-span-4 border-r border-[#E7EDF4] p-4 space-y-2 bg-[#F4F7FB]/40">
            <h2 className="text-xs font-bold text-[#5A6B82] uppercase px-2 mb-2">Active Threads</h2>
            {conversations.length === 0 ? (
              <p className="text-xs text-[#5A6B82] p-3">
                No active threads yet. Once a volunteer offer is accepted on a request, a private coordination thread opens automatically here.
              </p>
            ) : (
              conversations.map((c: any) => {
                const active = c.conversation_id === activeConvoId;
                return (
                  <button
                    key={c.conversation_id}
                    onClick={() => setActiveConvoId(c.conversation_id)}
                    className={`w-full text-left p-3 rounded-xl text-xs transition cursor-pointer ${
                      active ? "bg-[#101D32] text-white font-semibold" : "bg-white hover:bg-[#F4F7FB] text-[#17243A]"
                    }`}
                  >
                    <p className="truncate">{c.conversations?.assistance_requests?.title || "Request Thread"}</p>
                    <p className={`text-[11px] mt-0.5 ${active ? "text-teal-300" : "text-[#5A6B82]"}`}>
                      Approved Match
                    </p>
                  </button>
                );
              })
            )}
          </div>

          {/* Right Chat Window */}
          <div className="md:col-span-8 flex flex-col justify-between p-4">
            <div className="space-y-3 overflow-y-auto max-h-[380px] pr-1">
              {!activeConvoId ? (
                <div className="h-64 flex flex-col items-center justify-center text-center text-[#5A6B82]">
                  <MessageSquare className="w-8 h-8 text-[#13B8A6] mb-2" />
                  <p className="text-sm font-semibold text-[#101D32]">Select or match a request to start coordinating</p>
                </div>
              ) : messages.length === 0 ? (
                <p className="text-xs text-[#5A6B82] text-center py-12">
                  Say hello and coordinate pickup/delivery details safely!
                </p>
              ) : (
                messages.map((m) => {
                  const mine = m.sender_id === userId;
                  return (
                    <div key={m.id} className={`flex flex-col ${mine ? "items-end" : "items-start"}`}>
                      <span className="text-[10px] text-[#5A6B82] mb-1">
                        {mine ? "You" : m.profiles?.full_name || "Member"} •{" "}
                        {new Date(m.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </span>
                      <div
                        className={`px-4 py-2.5 rounded-2xl text-xs max-w-md ${
                          mine ? "bg-[#13B8A6] text-white" : "bg-[#F4F7FB] text-[#17243A]"
                        }`}
                      >
                        {m.content}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {activeConvoId && (
              <form onSubmit={handleSend} className="pt-3 border-t border-[#E7EDF4] flex gap-2 mt-4">
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Write a coordination message..."
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-[#E7EDF4] text-xs focus:outline-none focus:border-[#13B8A6]"
                />
                <button
                  type="submit"
                  disabled={sending}
                  className="bg-[#101D32] hover:bg-[#1E293B] text-white px-4 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5 text-[#13B8A6]" />
                  Send
                </button>
              </form>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
