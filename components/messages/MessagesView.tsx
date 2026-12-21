"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Send,
  ShieldCheck,
  Lock,
  MessageSquare,
  UserPlus,
  ArrowLeft,
  Search,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { UserTier, getTierPermissions } from "@/lib/access";
import {
  subscribeUserConversations,
  subscribeConversationMessages,
  getOrCreateConversation,
  sendConversationMessage,
  type ConversationRecord,
  type ChatMessageRecord,
} from "@/lib/messaging/conversations";
import {
  subscribePublicProfiles,
  type PublicProfileRecord,
} from "@/lib/profiles/publicProfiles";

interface MessagesViewProps {
  onVerify?: () => void;
  tier?: UserTier;
  currentUserId?: string | null;
  currentUserName?: string;
  currentUserAvatar?: string;
  initialTargetUid?: string | null;
  initialTargetName?: string | null;
  onClearInitialTarget?: () => void;
}

export default function MessagesView({
  onVerify,
  tier = "guest",
  currentUserId = null,
  currentUserName = "Traveller",
  currentUserAvatar = "",
  initialTargetUid = null,
  initialTargetName = null,
  onClearInitialTarget,
}: MessagesViewProps) {
  const perms = getTierPermissions(tier);

  const [conversations, setConversations] = useState<ConversationRecord[]>([]);
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessageRecord[]>([]);
  const [profiles, setProfiles] = useState<PublicProfileRecord[]>([]);
  const [showNewChat, setShowNewChat] = useState(false);
  const [search, setSearch] = useState("");
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!currentUserId) {
      setConversations([]);
      setProfiles([]);
      setActiveConvId(null);
      return;
    }

    const unsubConvs = subscribeUserConversations(
      currentUserId,
      (rows) => {
        setConversations(rows);
        setActiveConvId((prev) => prev || rows[0]?.id || null);
      },
      () => setErrorMsg("Unable to load conversations right now.")
    );
    const unsubProfiles = subscribePublicProfiles(
      (rows) => setProfiles(rows.filter((p) => p.userId !== currentUserId)),
      () => {}
    );

    return () => {
      unsubConvs();
      unsubProfiles();
    };
  }, [currentUserId]);

  useEffect(() => {
    if (!currentUserId || !initialTargetUid || initialTargetUid === currentUserId) return;
    let cancelled = false;
    getOrCreateConversation({
      myUid: currentUserId,
      myName: currentUserName,
      myAvatar: currentUserAvatar,
      otherUid: initialTargetUid,
      otherName: initialTargetName || "Traveller",
    })
      .then((convId) => {
        if (!cancelled) {
          setActiveConvId(convId);
          setShowNewChat(false);
          onClearInitialTarget?.();
        }
      })
      .catch(() => {
        if (!cancelled) setErrorMsg("Could not open conversation with that member.");
      });
    return () => {
      cancelled = true;
    };
  }, [currentUserId, initialTargetUid, initialTargetName, currentUserName, currentUserAvatar, onClearInitialTarget]);

  useEffect(() => {
    if (!activeConvId) {
      setMessages([]);
      return;
    }
    const unsub = subscribeConversationMessages(
      activeConvId,
      (rows) => setMessages(rows),
      () => setErrorMsg("Could not load messages for this chat.")
    );
    return () => unsub();
  }, [activeConvId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const activeConv = useMemo(
    () => conversations.find((c) => c.id === activeConvId) || null,
    [conversations, activeConvId]
  );

  const getOtherParticipant = (conv: ConversationRecord) => {
    const otherId = conv.participantIds.find((id) => id !== currentUserId) || "";
    const otherName = conv.participantNames?.[otherId] || "Traveller";
    const otherAvatar = conv.participantAvatars?.[otherId] || "";
    const profile = profiles.find((p) => p.userId === otherId);
    return {
      userId: otherId,
      name: profile?.displayName || otherName,
      avatar: profile?.avatarUrl || otherAvatar,
      isVerified: Boolean(profile?.isVerified),
    };
  };

  const filteredConversations = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter((conv) => {
      const other = getOtherParticipant(conv);
      return (
        other.name.toLowerCase().includes(q) ||
        (conv.lastMessageText || "").toLowerCase().includes(q)
      );
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversations, search, profiles, currentUserId]);

  const filteredProfiles = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return profiles;
    return profiles.filter(
      (p) =>
        p.displayName.toLowerCase().includes(q) ||
        (p.locationLabel || "").toLowerCase().includes(q) ||
        (p.vibe || "").toLowerCase().includes(q)
    );
  }, [profiles, search]);

  const handleStartChat = async (target: PublicProfileRecord) => {
    if (!currentUserId) return;
    if (!perms.canMessage) {
      onVerify?.();
      return;
    }
    setErrorMsg(null);
    try {
      const convId = await getOrCreateConversation({
        myUid: currentUserId,
        myName: currentUserName,
        myAvatar: currentUserAvatar,
        otherUid: target.userId,
        otherName: target.displayName,
        otherAvatar: target.avatarUrl,
      });
      setActiveConvId(convId);
      setShowNewChat(false);
      setSearch("");
    } catch {
      setErrorMsg("Could not start a conversation right now.");
    }
  };

  const handleSend = async () => {
    if (!currentUserId || !activeConvId || !input.trim() || sending || !perms.canMessage) return;
    setSending(true);
    setErrorMsg(null);
    const text = input;
    setInput("");
    try {
      await sendConversationMessage({
        convId: activeConvId,
        senderId: currentUserId,
        senderName: currentUserName,
        text,
      });
    } catch {
      setInput(text);
      setErrorMsg("Message could not be sent. Please check your connection and try again.");
    } finally {
      setSending(false);
    }
  };

  if (!currentUserId) {
    return (
      <div className="bg-white rounded-2xl border border-slate/10 shadow-sm p-10 md:p-14 text-center max-w-xl mx-auto space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-slate/5 text-slate flex items-center justify-center mx-auto">
          <Lock className="w-7 h-7" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-slate">Real Member Messaging</h2>
          <p className="text-sm text-slate/65 font-medium leading-relaxed">
            Sign in to chat privately with real Travel Kin members. Simulated replies have been removed so every conversation is with a real person.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <Link
            href="/login?next=%2Fdashboard%3Ftab%3Dmessages"
            className="px-6 py-3 rounded-xl bg-sunset hover:bg-sunset-dark text-white text-sm font-bold"
          >
            Sign In
          </Link>
          <Link
            href="/onboarding"
            className="px-6 py-3 rounded-xl border border-slate/15 text-slate text-sm font-bold hover:bg-slate/5"
          >
            Join Free
          </Link>
        </div>
      </div>
    );
  }

  const otherActive = activeConv ? getOtherParticipant(activeConv) : null;

  return (
    <div className="flex h-[calc(100vh-160px)] min-h-[520px] bg-white rounded-2xl border border-slate/10 shadow-sm overflow-hidden">
      {/* Sidebar List */}
      <div
        className={cn(
          "w-full md:w-80 border-r border-slate/10 flex flex-col bg-[#F9F8F6]/50",
          activeConv && !showNewChat ? "hidden md:flex" : "flex"
        )}
      >
        <div className="p-5 border-b border-slate/10 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold text-slate">Messages</h2>
              <p className="text-xs font-medium text-slate/60">Private 1:1 member chats</p>
            </div>
            <button
              type="button"
              onClick={() => setShowNewChat((v) => !v)}
              className="p-2 rounded-xl bg-white border border-slate/15 text-slate hover:bg-slate hover:text-white transition-colors"
              title="Start new chat"
              aria-label="Start new chat"
            >
              <UserPlus className="w-4 h-4" />
            </button>
          </div>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate/45 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={showNewChat ? "Find members..." : "Search chats..."}
              className="w-full pl-9 pr-3 py-2 bg-white border border-slate/10 rounded-xl text-xs font-medium text-slate focus:outline-none focus:border-slate/25"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {showNewChat ? (
            filteredProfiles.length === 0 ? (
              <p className="p-4 text-center text-xs text-slate/60 font-medium">
                No other members have joined yet. Once travellers sign in, they will appear here.
              </p>
            ) : (
              filteredProfiles.map((p) => (
                <button
                  key={p.userId}
                  type="button"
                  onClick={() => void handleStartChat(p)}
                  className="w-full p-3 text-left rounded-xl hover:bg-white border border-transparent hover:border-slate/10 flex items-center gap-3 transition-colors"
                >
                  <div className="relative w-10 h-10 rounded-full overflow-hidden bg-slate/10 flex items-center justify-center text-xs font-bold text-slate shrink-0">
                    {p.avatarUrl ? (
                      <Image
                        src={p.avatarUrl}
                        alt={p.displayName}
                        fill
                        sizes="40px"
                        referrerPolicy="no-referrer"
                        unoptimized
                        className="object-cover"
                      />
                    ) : (
                      p.displayName.slice(0, 1).toUpperCase()
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-slate truncate">{p.displayName}</p>
                    <p className="text-[11px] text-slate/60 truncate">
                      {p.isVerified ? "Verified member" : "Member"}
                      {p.locationLabel ? ` · ${p.locationLabel}` : ""}
                    </p>
                  </div>
                </button>
              ))
            )
          ) : filteredConversations.length === 0 ? (
            <div className="p-5 text-center space-y-3">
              <MessageSquare className="w-8 h-8 text-slate/30 mx-auto" />
              <p className="text-xs font-medium text-slate/60">
                No conversations yet. Start a chat with a signed-in member.
              </p>
              <button
                type="button"
                onClick={() => setShowNewChat(true)}
                className="px-4 py-2 rounded-xl bg-sunset text-white text-xs font-bold hover:bg-sunset-dark"
              >
                New Message
              </button>
            </div>
          ) : (
            filteredConversations.map((conv) => {
              const other = getOtherParticipant(conv);
              const isSelected = activeConvId === conv.id;
              return (
                <button
                  type="button"
                  key={conv.id}
                  onClick={() => {
                    setActiveConvId(conv.id);
                    setShowNewChat(false);
                  }}
                  className={cn(
                    "w-full p-3 text-left rounded-xl transition-all flex items-center gap-3",
                    isSelected ? "bg-slate text-white" : "hover:bg-white"
                  )}
                >
                  <div className="relative w-10 h-10 rounded-full overflow-hidden bg-slate/15 flex items-center justify-center text-xs font-bold shrink-0">
                    {other.avatar ? (
                      <Image
                        src={other.avatar}
                        alt={other.name}
                        fill
                        sizes="40px"
                        referrerPolicy="no-referrer"
                        unoptimized
                        className="object-cover"
                      />
                    ) : (
                      other.name.slice(0, 1).toUpperCase()
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="font-bold text-sm truncate">{other.name}</h4>
                    <p
                      className={cn(
                        "text-xs truncate mt-0.5",
                        isSelected ? "text-white/75" : "text-slate/60"
                      )}
                    >
                      {conv.lastMessageText || "No messages yet"}
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {!perms.canMessage && (
          <div className="p-4 border-t border-slate/10">
            <button
              type="button"
              onClick={onVerify}
              className="w-full text-left p-3.5 bg-white border border-slate/15 rounded-xl hover:bg-slate/5 space-y-1"
            >
              <div className="flex items-center gap-2 text-xs font-bold text-slate">
                <ShieldCheck className="w-4 h-4 text-sunset" />
                <span>Verify ID to message</span>
              </div>
              <p className="text-[11px] text-slate/65">
                Request verification to unlock member messaging.
              </p>
            </button>
          </div>
        )}
      </div>

      {/* Chat Thread */}
      <div className={cn("flex-1 flex flex-col bg-[#F9F8F6]", !activeConv && "hidden md:flex")}>
        {!activeConv || !otherActive ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-3">
            <MessageSquare className="w-10 h-10 text-slate/25" />
            <p className="text-sm font-bold text-slate">Select or start a conversation</p>
            <p className="text-xs text-slate/60 max-w-xs">
              Messages sync in real time between signed-in participants only.
            </p>
          </div>
        ) : (
          <>
            <div className="px-5 py-3.5 bg-white border-b border-slate/10 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => setActiveConvId(null)}
                  className="md:hidden p-1.5 rounded-lg hover:bg-slate/5 text-slate"
                  aria-label="Back to chats"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <div className="relative w-9 h-9 rounded-full overflow-hidden bg-slate/10 flex items-center justify-center text-xs font-bold text-slate shrink-0">
                  {otherActive.avatar ? (
                    <Image
                      src={otherActive.avatar}
                      alt={otherActive.name}
                      fill
                      sizes="36px"
                      referrerPolicy="no-referrer"
                      unoptimized
                      className="object-cover"
                    />
                  ) : (
                    otherActive.name.slice(0, 1).toUpperCase()
                  )}
                </div>
                <div className="min-w-0">
                  <h4 className="text-sm font-bold text-slate truncate">{otherActive.name}</h4>
                  <p className="text-[11px] font-medium text-slate/60 flex items-center gap-1">
                    <Lock className="w-3 h-3" />
                    Private chat · Exact location never shared automatically
                  </p>
                </div>
              </div>
              {otherActive.isVerified && (
                <span className="px-2.5 py-1 rounded-full bg-green-50 border border-green-200 text-green-700 text-[11px] font-bold shrink-0">
                  ID Verified
                </span>
              )}
            </div>

            {errorMsg && (
              <div className="mx-5 mt-3 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 text-xs font-semibold">
                {errorMsg}
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-5 py-6 space-y-3">
              {messages.length === 0 ? (
                <p className="text-center text-xs text-slate/55 font-medium py-8">
                  Say hello to {otherActive.name} to start the conversation.
                </p>
              ) : (
                messages.map((msg) => {
                  const fromMe = msg.senderId === currentUserId;
                  return (
                    <div key={msg.id} className={cn("w-full flex", fromMe ? "justify-end" : "justify-start")}>
                      <div
                        className={cn(
                          "max-w-[82%] px-4 py-3 text-sm leading-relaxed",
                          fromMe
                            ? "bg-slate text-white rounded-2xl rounded-br-sm"
                            : "bg-white text-slate rounded-2xl rounded-bl-sm border border-slate/10"
                        )}
                      >
                        <p className="whitespace-pre-wrap break-words">{msg.text}</p>
                        <div className={cn("text-[11px] mt-1 opacity-65", fromMe ? "text-right" : "text-left")}>
                          {msg.createdAt && typeof msg.createdAt.toDate === "function"
                            ? msg.createdAt.toDate().toLocaleTimeString("en-GB", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })
                            : "Sending..."}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={bottomRef} className="h-1" />
            </div>

            <div className="p-4 bg-white border-t border-slate/10">
              {!perms.canMessage ? (
                <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-[#F9F8F6] border border-slate/10 text-xs">
                  <span className="font-semibold text-slate/75">
                    Verify your ID to send private 1:1 messages to {otherActive.name}.
                  </span>
                  <Link
                    href="/verify?reason=direct_message"
                    className="px-4 py-2 rounded-lg bg-sunset text-white font-bold hover:bg-sunset-dark"
                  >
                    Verify ID
                  </Link>
                </div>
              ) : (
                <div className="flex items-center gap-2.5">
                  <input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        void handleSend();
                      }
                    }}
                    placeholder={`Write a message to ${otherActive.name}...`}
                    maxLength={1000}
                    className="flex-1 h-12 px-4 bg-[#F9F8F6] border border-slate/10 rounded-xl text-sm text-slate focus:outline-none focus:bg-white focus:border-slate/25"
                  />
                  <button
                    type="button"
                    onClick={() => void handleSend()}
                    disabled={!input.trim() || sending}
                    className="w-12 h-12 bg-sunset text-white rounded-xl flex items-center justify-center hover:bg-sunset-dark disabled:opacity-40"
                    aria-label="Send message"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
