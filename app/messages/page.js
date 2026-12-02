"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const styles = {
  input:
    "w-full rounded-xl border border-[#191919]/10 bg-[#f8f6f2] px-4 py-3 text-sm outline-none transition focus:border-[#a87945] focus:ring-2 focus:ring-[#a87945]/10",
  button:
    "inline-flex items-center justify-center gap-2 rounded-full bg-[#a87945] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#8e6439] disabled:cursor-not-allowed disabled:opacity-50",
};

function getToken() {
  return sessionStorage.getItem("penpixel_client_token");
}

async function apiRequest(path, options = {}) {
  const token = getToken();

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      Accept: "application/json",
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.message || "Something went wrong. Please try again."
    );
  }

  return data;
}

function formatTime(value) {
  if (!value) return "";

  return new Date(value).toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatDate(value) {
  if (!value) return "";

  return new Date(value).toLocaleDateString([], {
    day: "numeric",
    month: "short",
  });
}

export default function MessagesPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState("details");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [conversations, setConversations] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [subject, setSubject] = useState("");
  const [startingNew, setStartingNew] = useState(false);
  const [inboxLoading, setInboxLoading] = useState(false);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [inboxError, setInboxError] = useState("");
  const [mobileChatOpen, setMobileChatOpen] = useState(false);
  const processingContactEnquiry = useRef(false);
  const [checkingSession, setCheckingSession] = useState(true);
  async function loadConversations() {
    setInboxLoading(true);
    setInboxError("");

    try {
      const data = await apiRequest("/client/conversations");
      const items = data.conversations || [];

      setConversations(items);

      if (selectedId && !items.some((item) => item.id === selectedId)) {
        setSelectedId(null);
        setMessages([]);
      }
    } catch (err) {
      setInboxError(err.message || "Unable to load your conversations.");
    } finally {
      setInboxLoading(false);
    }
  }

  async function loadMessages(id) {
    if (!id) return;

    setMessagesLoading(true);
    setInboxError("");

    try {
      const data = await apiRequest(
        `/client/conversations/${id}/messages`
      );

      setMessages(data.messages || []);
    } catch (err) {
      setInboxError(err.message || "Unable to load this conversation.");
    } finally {
      setMessagesLoading(false);
    }
  }

   // Restore a valid client session when the page opens.
  useEffect(() => {
  const timer = setTimeout(async () => {
    const token = sessionStorage.getItem("penpixel_client_token");

    if (!token) {
      setCheckingSession(false);
      return;
    }

    try {
      const response = await fetch(`${API_URL}/client/me`, {
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 401 || response.status === 403) {
        sessionStorage.removeItem("penpixel_client_token");
        sessionStorage.removeItem("penpixel_client_user");
        setCheckingSession(false);
        return;
      }

      if (!response.ok) {
        setError("We couldn't check your session. Please try again.");
        setCheckingSession(false);
        return;
      }

      const data = await response.json();

      if (data.client) {
        setFullName(data.client.name || "");
        setEmail(data.client.email || "");
        setStep("verified");

        const inboxData = await apiRequest("/client/conversations");
        setConversations(inboxData.conversations || []);
      }
    } catch {
      setError("We couldn't connect to your inbox. Please try again.");
    } finally {
      setCheckingSession(false);
    }
   }, 0);

   return () => clearTimeout(timer);
    }, []);

  // Automatically send a pending Contact form enquiry.
  useEffect(() => {
    // KEEP YOUR COMPLETE NEW ENQUIRY useEffect HERE.
  }, [step, email]);

  // Load messages when a conversation is selected.
  useEffect(() => {
    if (!selectedId || step !== "verified" || startingNew) return;

    const timer = setTimeout(() => {
      loadMessages(selectedId);
    }, 0);

    return () => clearTimeout(timer);
  }, [selectedId, step, startingNew]);

  async function handleRequestCode(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/email-verification/request`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: fullName.trim(),
            email: email.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Could not send your verification code."
        );
      }

      setStep("verification");
      setNotice(data.message || "Check your email for your verification code.");
    } catch (err) {
      setError(
        err.message || "Unable to connect to the server. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyCode(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/email-verification/verify`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: fullName.trim(),
            email: email.trim(),
            code: code.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Verification failed. Please try again."
        );
      }

      if (!data.token || !data.client) {
        throw new Error("The server did not return your client session.");
      }

      sessionStorage.setItem("penpixel_client_token", data.token);
      sessionStorage.setItem(
        "penpixel_client_user",
        JSON.stringify(data.client)
      );

      setFullName(data.client.name || fullName);
      setEmail(data.client.email || email);
      setStep("verified");
      setNotice(data.message || "Your email has been verified.");

      try {
        const inboxData = await apiRequest("/client/conversations");
        setConversations(inboxData.conversations || []);
      } catch (err) {
        setInboxError(err.message || "Your inbox could not be loaded.");
      }
    } catch (err) {
      setError(
        err.message || "Unable to connect to the server. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  function openNewConversation() {
    setSelectedId(null);
    setMessages([]);
    setDraft("");
    setSubject("");
    setInboxError("");
    setStartingNew(true);
    setMobileChatOpen(true);
  }

  async function handleSendMessage(event) {
    event.preventDefault();

    const body = draft.trim();
    if (!body || sending) return;

    setSending(true);
    setInboxError("");

    try {
      if (startingNew || !selectedId) {
        const data = await apiRequest("/client/conversations", {
          method: "POST",
          body: JSON.stringify({
            subject: subject.trim() || "General enquiry",
            body,
          }),
        });

        const conversation = data.conversation;

        setConversations((previous) => [
          conversation,
          ...previous.filter((item) => item.id !== conversation.id),
        ]);

        setSelectedId(conversation.id);
        setMessages(data.data ? [data.data] : []);
        setStartingNew(false);
      } else {
        const data = await apiRequest(
          `/client/conversations/${selectedId}/messages`,
          {
            method: "POST",
            body: JSON.stringify({ body }),
          }
        );

        if (data.data) {
          setMessages((previous) => [...previous, data.data]);
        }

        setConversations((previous) =>
          previous.map((item) =>
            item.id === selectedId
              ? {
                  ...item,
                  updated_at: data.data?.created_at || new Date().toISOString(),
                }
              : item
          )
        );
      }

      setDraft("");
      setNotice("Your message has been sent.");
    } catch (err) {
      setInboxError(err.message || "Your message could not be sent.");
    } finally {
      setSending(false);
    }
  }

  const selectedConversation = conversations.find(
    (item) => item.id === selectedId
  );

  if (checkingSession) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f8f6f2] px-5 text-[#191919]">
      <p className="text-sm text-[#625e58]">
        Checking your secure messaging session...
      </p>
    </main>
  );
}

 if (step !== "verified") {
    return (
      <main className="min-h-screen bg-[#f8f6f2] px-5 py-10 text-[#191919] sm:px-8 sm:py-16">
        <div className="mx-auto max-w-2xl">
          <Link
            href="/"
            className="inline-flex items-center gap-3 text-sm font-medium transition hover:text-[#a87945]"
          >
            <span aria-hidden="true" className="text-xl">←</span>
            Back to Home
          </Link>

          <section className="mt-10 overflow-hidden rounded-3xl border border-[#191919]/10 bg-white shadow-sm sm:mt-14">
            <div className="bg-[#191919] px-6 py-9 text-white sm:px-10 sm:py-12">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#e3bc8d]">
                PenPixel Studio
              </p>
              <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
                Your private space.
              </h1>
              <p className="mt-4 max-w-lg text-sm leading-7 text-white/70 sm:text-base">
                Your photography journey deserves a personal touch. Verify
                your email to connect privately with our team.
              </p>
            </div>

            <div className="px-6 py-8 sm:px-10 sm:py-10">
              {error && (
                <p role="alert" className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">
                  {error}
                </p>
              )}

              {notice && (
                <p role="status" className="mb-5 rounded-xl bg-[#f8f6f2] p-4 text-sm text-[#191919]/75">
                  {notice}
                </p>
              )}

              {step === "details" && (
                <>
                  <h2 className="text-xl font-semibold">Access your messages</h2>
                  <p className="mt-2 text-sm leading-6 text-[#191919]/60">
                    Use the same email address you used for your booking or
                    previous conversations.
                  </p>

                  <form onSubmit={handleRequestCode} className="mt-7 space-y-5">
                    <div>
                      <label htmlFor="fullName" className="mb-2 block text-sm font-medium">
                        Full name
                      </label>
                      <input
                        id="fullName"
                        type="text"
                        autoComplete="name"
                        required
                        maxLength={100}
                        value={fullName}
                        onChange={(event) => setFullName(event.target.value)}
                        placeholder="Enter your full name"
                        className={styles.input}
                      />
                    </div>

                    <div>
                      <label htmlFor="email" className="mb-2 block text-sm font-medium">
                        Email address
                      </label>
                      <input
                        id="email"
                        type="email"
                        autoComplete="email"
                        required
                        maxLength={255}
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        placeholder="you@example.com"
                        className={styles.input}
                      />
                    </div>

                    <button type="submit" disabled={loading} className={`${styles.button} w-full py-4`}>
                      {loading ? "Sending code..." : "Send verification code →"}
                    </button>
                  </form>
                </>
              )}

              {step === "verification" && (
                <>
                  <h2 className="text-xl font-semibold">Verify your email</h2>
                  <p className="mt-2 text-sm leading-6 text-[#191919]/60">
                    Enter the six-digit code sent to {email}. It expires
                    after 10 minutes.
                  </p>

                  <form onSubmit={handleVerifyCode} className="mt-7 space-y-5">
                    <div>
                      <label htmlFor="code" className="mb-2 block text-sm font-medium">
                        Verification code
                      </label>
                      <input
                        id="code"
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        pattern="[0-9]{6}"
                        minLength={6}
                        maxLength={6}
                        required
                        value={code}
                        onChange={(event) =>
                          setCode(event.target.value.replace(/\D/g, "").slice(0, 6))
                        }
                        placeholder="Enter 6-digit code"
                        className={`${styles.input} tracking-[0.3em]`}
                      />
                    </div>

                    <button type="submit" disabled={loading || code.length !== 6} className={`${styles.button} w-full py-4`}>
                      {loading ? "Verifying..." : "Verify email →"}
                    </button>

                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => {
                        setStep("details");
                        setCode("");
                        setError("");
                        setNotice("");
                      }}
                      className="w-full rounded-full border border-[#191919]/15 px-6 py-3 text-sm font-semibold transition hover:border-[#a87945] hover:text-[#a87945]"
                    >
                      Change details
                    </button>
                  </form>
                </>
              )}

              <div className="mt-6 rounded-xl bg-[#f8f6f2] p-4">
                <p className="text-xs leading-6 text-[#191919]/60">
                  <span className="font-semibold text-[#191919]">Your privacy matters.</span>{" "}
                  Your conversations are accessible only through your authenticated client session.
                </p>
              </div>
            </div>
          </section>

          <p className="mt-6 text-center text-xs leading-6 text-[#191919]/45">
            PenPixel Studio · Every story deserves to be remembered.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f8f6f2] px-3 py-5 text-[#191919] sm:px-6 sm:py-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#191919] text-lg font-semibold text-[#e3bc8d]">
              P.
            </div>
            <div>
              <p className="text-sm font-semibold tracking-wide">PENPIXEL STUDIO</p>
              <p className="mt-1 text-xs text-[#191919]/50">Your private inbox</p>
            </div>
          </Link>

          <Link href="/" className="text-sm font-medium text-[#191919]/60 transition hover:text-[#a87945]">
            ← Back to website
          </Link>
        </header>

        <section className="overflow-hidden rounded-3xl border border-[#191919]/10 bg-white shadow-[0_20px_70px_-40px_rgba(25,25,25,0.25)]">
          <div className="border-b border-[#191919]/10 bg-[#191919] px-5 py-6 text-white sm:px-8 sm:py-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#e3bc8d]">
                  Client correspondence
                </p>
                <h1 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
                  Your conversations.
                </h1>
                <p className="mt-2 text-sm leading-6 text-white/60">
                  A personal line to the team behind your memories.
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                <p className="text-xs text-white/50">Signed in as</p>
                <p className="mt-1 max-w-[220px] truncate text-sm font-medium">
                  {fullName || email}
                </p>
              </div>
            </div>
          </div>

          {inboxError && (
            <div role="alert" className="mx-4 mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700 sm:mx-6">
              {inboxError}
              <button
                type="button"
                onClick={() => {
                  setInboxError("");
                  if (selectedId) loadMessages(selectedId);
                  else loadConversations();
                }}
                className="ml-2 font-semibold underline"
              >
                Try again
              </button>
            </div>
          )}

          <div className="grid min-h-[620px] md:grid-cols-[300px_minmax(0,1fr)] lg:grid-cols-[340px_minmax(0,1fr)]">
            <aside className={`${mobileChatOpen ? "hidden md:flex" : "flex"} flex-col border-b border-[#191919]/10 md:border-b-0 md:border-r`}>
              <div className="border-b border-[#191919]/10 p-5 sm:p-6">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="font-semibold">Messages</h2>
                    <p className="mt-1 text-xs text-[#191919]/45">
                      {conversations.length} {conversations.length === 1 ? "conversation" : "conversations"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={openNewConversation}
                    aria-label="Start a new conversation"
                    title="Start a new conversation"
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-[#a87945] text-xl text-white transition hover:bg-[#8e6439]"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="flex-1 p-3">
                {inboxLoading && conversations.length === 0 ? (
                  <p className="p-4 text-sm text-[#191919]/50">Loading your conversations…</p>
                ) : conversations.length === 0 ? (
                  <div className="px-4 py-10 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f8f6f2] text-2xl">
                      ✉
                    </div>
                    <h3 className="mt-4 text-sm font-semibold">A fresh beginning</h3>
                    <p className="mt-2 text-xs leading-6 text-[#191919]/50">
                      Your conversations will appear here. Send our team a message to get started.
                    </p>
                    <button type="button" onClick={openNewConversation} className={`${styles.button} mt-5`}>
                      Start a conversation
                    </button>
                  </div>
                ) : (
                  <div className="space-y-1">
                    {conversations.map((conversation) => (
                      <button
                        type="button"
                        key={conversation.id}
                        onClick={() => {
                          setSelectedId(conversation.id);
                          setStartingNew(false);
                          setMobileChatOpen(true);
                          setInboxError("");
                        }}
                        className={`w-full rounded-2xl p-4 text-left transition ${
                          selectedId === conversation.id && !startingNew
                            ? "bg-[#a87945]/10 ring-1 ring-[#a87945]/15"
                            : "hover:bg-[#f8f6f2]"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#191919] text-sm font-semibold text-[#e3bc8d]">
                            {(conversation.subject || "G").charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <p className="truncate text-sm font-semibold">
                                {conversation.subject || "General enquiry"}
                              </p>
                              <span className="shrink-0 text-[10px] text-[#191919]/40">
                                {formatDate(conversation.updated_at)}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-[#191919]/50">
                              {conversation.status === "open" ? "Conversation open" : conversation.status}
                            </p>
                            <p className="mt-2 text-xs text-[#191919]/45">
                              {conversation.messages_count ?? 0} messages
                            </p>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="border-t border-[#191919]/10 p-5">
                <p className="text-xs leading-6 text-[#191919]/45">
                  Your conversations are private to your client account.
                </p>
              </div>
            </aside>

            <section className={`${mobileChatOpen ? "flex" : "hidden md:flex"} min-w-0 flex-col`}>
              <div className="flex items-center gap-3 border-b border-[#191919]/10 px-4 py-4 sm:px-7 sm:py-5">
                <button
                  type="button"
                  onClick={() => setMobileChatOpen(false)}
                  className="mr-1 rounded-full border border-[#191919]/10 px-3 py-2 text-xs md:hidden"
                >
                  ← Chats
                </button>
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f8f6f2] text-lg">
                  ✦
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="truncate text-sm font-semibold sm:text-base">
                    {startingNew
                      ? "Start a new conversation"
                      : selectedConversation?.subject || "PenPixel Studio"}
                  </h2>
                  <p className="mt-1 text-xs text-[#191919]/45">
                    Private conversation with our team
                  </p>
                </div>
                {!startingNew && selectedId && (
                  <button
                    type="button"
                    onClick={() => loadMessages(selectedId)}
                    disabled={messagesLoading}
                    className="rounded-full border border-[#191919]/10 px-3 py-2 text-xs font-medium transition hover:border-[#a87945] disabled:opacity-50"
                  >
                    {messagesLoading ? "Refreshing…" : "Refresh"}
                  </button>
                )}
              </div>

              <div className="flex-1 bg-[#fdfcf9] px-4 py-5 sm:px-7 sm:py-7">
                {startingNew ? (
                  <div className="mx-auto max-w-lg py-10">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-[#a87945]/10 text-2xl text-[#a87945]">
                      ✉
                    </div>
                    <h3 className="mt-5 text-center text-xl font-semibold">
                      What can we help you with?
                    </h3>
                    <p className="mt-2 text-center text-sm leading-6 text-[#191919]/50">
                      Tell us what&apos;s on your mind. Our team will continue the conversation here.
                    </p>
                    <label htmlFor="subject" className="mb-2 mt-8 block text-sm font-medium">
                      Subject <span className="font-normal text-[#191919]/40">(optional)</span>
                    </label>
                    <input
                      id="subject"
                      value={subject}
                      onChange={(event) => setSubject(event.target.value)}
                      maxLength={255}
                      placeholder="e.g. My photography booking"
                      className={styles.input}
                    />
                  </div>
                ) : messagesLoading ? (
                  <p className="py-10 text-center text-sm text-[#191919]/50">
                    Loading messages…
                  </p>
                ) : !selectedId ? (
                  <div className="mx-auto flex min-h-[400px] max-w-sm flex-col items-center justify-center text-center">
                    <div className="flex h-20 w-20 items-center justify-center rounded-[28px] bg-[#f3ece1] text-3xl text-[#a87945]">
                      ✦
                    </div>
                    <h3 className="mt-6 text-xl font-semibold">
                      Every great story starts somewhere.
                    </h3>
                    <p className="mt-3 text-sm leading-7 text-[#191919]/50">
                      Start a private conversation with PenPixel Studio about a booking, a session, or any question you have.
                    </p>
                    <button type="button" onClick={openNewConversation} className={`${styles.button} mt-6`}>
                      Write your first message →
                    </button>
                  </div>
                ) : messages.length === 0 ? (
                  <div className="py-10 text-center">
                    <p className="text-sm text-[#191919]/50">
                      No messages in this conversation yet. Send the first message below.
                    </p>
                  </div>
                ) : (
                  <div className="mx-auto max-w-3xl space-y-5">
                    <div className="pb-2 text-center">
                      <span className="rounded-full bg-[#f3ece1] px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8e6439]">
                        Your conversation
                      </span>
                    </div>

                    {messages.map((message) => {
                      const isClient = message.sender_type === "client";

                      return (
                        <div
                          key={message.id}
                          className={`flex ${isClient ? "justify-end" : "justify-start"}`}
                        >
                          <div className={`max-w-[88%] sm:max-w-[78%] ${isClient ? "items-end" : "items-start"} flex flex-col`}>
                            <p className="mb-1.5 px-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#191919]/40">
                              {isClient ? "You" : "PenPixel Studio"}
                            </p>
                            <div className={`rounded-2xl px-4 py-3.5 text-sm leading-7 ${
                              isClient
                                ? "rounded-br-md bg-[#191919] text-white"
                                : "rounded-bl-md border border-[#191919]/5 bg-white text-[#191919]"
                            }`}>
                              <p className="whitespace-pre-wrap break-words">{message.body}</p>
                            </div>
                            <p className="mt-1.5 px-1 text-[10px] text-[#191919]/40">
                              {formatTime(message.created_at)}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <form onSubmit={handleSendMessage} className="border-t border-[#191919]/10 bg-white p-4 sm:p-6">
                <label htmlFor="messageDraft" className="mb-2 block text-xs font-semibold uppercase tracking-[0.12em] text-[#191919]/50">
                  Your message
                </label>
                <div className="flex items-end gap-3">
                  <textarea
                    id="messageDraft"
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    placeholder="Write your message here…"
                    rows={2}
                    maxLength={10000}
                    required
                    className="min-h-[54px] max-h-40 min-w-0 flex-1 resize-y rounded-2xl border border-[#191919]/10 bg-[#f8f6f2] px-4 py-3.5 text-sm leading-6 outline-none transition focus:border-[#a87945] focus:ring-2 focus:ring-[#a87945]/10"
                  />
                  <button
                    type="submit"
                    disabled={sending || !draft.trim()}
                    className="flex h-[54px] shrink-0 items-center justify-center gap-2 rounded-2xl bg-[#a87945] px-4 text-sm font-semibold text-white transition hover:bg-[#8e6439] disabled:cursor-not-allowed disabled:opacity-50 sm:px-6"
                  >
                    <span>{sending ? "Sending…" : "Send"}</span>
                    <span aria-hidden="true">↗</span>
                  </button>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[10px] leading-5 text-[#191919]/40">
                    Your message goes directly to the PenPixel Studio team.
                  </p>
                  <p className="text-[10px] text-[#191919]/35">
                    {draft.length.toLocaleString()} / 10,000
                  </p>
                </div>
              </form>
            </section>
          </div>
        </section>

        <footer className="px-3 py-5 text-center">
          <p className="text-xs leading-6 text-[#191919]/45">
            PenPixel Studio · Every story deserves to be remembered.
          </p>
        </footer>
      </div>
    </main>
  );
}
