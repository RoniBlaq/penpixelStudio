
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function AdminMessagesPage() {
  const [conversations, setConversations] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [reply, setReply] = useState("");
  const [loadingConversations, setLoadingConversations] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const router = useRouter();

  const getToken = () =>
    typeof window !== "undefined"
      ? sessionStorage.getItem("penpixel_admin_token")
      : null;

  const apiRequest = useCallback(
    async (path, options = {}) => {
      const token = getToken();

      if (!token) {
        router.push("/admin/login");
        throw new Error("Your admin session has expired. Please sign in again.");
      }

      const response = await fetch(`${API_URL}${path}`, {
        ...options,
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
          ...(options.body ? { "Content-Type": "application/json" } : {}),
          ...options.headers,
        },
      });

      if (response.status === 401 || response.status === 403) {
        if (response.status === 401) {
          sessionStorage.removeItem("penpixel_admin_token");
          sessionStorage.removeItem("penpixel_admin_user");
          router.push("/admin/login");
        }

        throw new Error(
          response.status === 403
            ? "You are not authorized to view these messages."
            : "Your admin session has expired. Please sign in again."
        );
      }

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const validationMessage = data.errors
          ? Object.values(data.errors).flat().join(" ")
          : "";

        throw new Error(
          validationMessage || data.message || "Something went wrong."
        );
      }

      return data;
    },
    [router]
  );

  const loadConversations = useCallback(async () => {
    setLoadingConversations(true);
    setError("");

    try {
      const data = await apiRequest("/admin/conversations");
      const items = data.conversations || [];

      setConversations(items);

      setSelectedId((currentId) => {
        if (currentId && items.some((item) => item.id === currentId)) {
          return currentId;
        }

        return items[0]?.id ?? null;
      });
    } catch (err) {
      setError(err.message || "Could not load conversations.");
    } finally {
      setLoadingConversations(false);
    }
  }, [apiRequest]);

  const loadMessages = useCallback(
    async (conversationId) => {
      if (!conversationId) {
        setSelectedConversation(null);
        setMessages([]);
        setLoadingMessages(false);
        return;
      }

      setLoadingMessages(true);
      setError("");

      try {
        const data = await apiRequest(
          `/admin/conversations/${conversationId}/messages`
        );

        setSelectedConversation(data.conversation);
        setMessages(data.messages || []);
      } catch (err) {
        setError(err.message || "Could not load this conversation.");
        setSelectedConversation(null);
        setMessages([]);
      } finally {
        setLoadingMessages(false);
      }
    },
    [apiRequest]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      loadConversations();
    }, 0);

    return () => clearTimeout(timer);
  }, [loadConversations]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadMessages(selectedId);
    }, 0);

    return () => clearTimeout(timer);
  }, [selectedId, loadMessages]);

  async function sendReply(event) {
    event.preventDefault();

    const body = reply.trim();

    if (!body || !selectedId || sending) return;

    setSending(true);
    setError("");
    setNotice("");

    try {
      await apiRequest(`/admin/conversations/${selectedId}/reply`, {
        method: "POST",
        body: JSON.stringify({ body }),
      });

      setReply("");
      setNotice("Reply sent successfully.");

      await loadMessages(selectedId);
      await loadConversations();
    } catch (err) {
      setError(err.message || "Could not send your reply.");
    } finally {
      setSending(false);
    }
  }

  function formatDate(value) {
    if (!value) return "";

    return new Date(value).toLocaleString([], {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  const selectedClient = selectedConversation?.client;

  return (
    <main className="min-h-screen bg-slate-50 text-slate-800">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-amber-700">
              PenPixel Studio
            </p>
            <h1 className="mt-2 text-3xl font-bold">Messages</h1>
            <p className="mt-2 text-sm text-slate-500">
              Manage conversations and reply to your clients.
            </p>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={loadConversations}
              disabled={loadingConversations}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold hover:bg-slate-100 disabled:opacity-50"
            >
              {loadingConversations ? "Refreshing..." : "Refresh"}
            </button>

            <Link
              href="/admin/dashboard"
              className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-700"
            >
              Dashboard
            </Link>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {notice && (
          <div
            role="status"
            className="mb-4 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700"
          >
            {notice}
          </div>
        )}

        <section className="grid min-h-[650px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:grid-cols-[320px_minmax(0,1fr)]">
          <aside className="border-b border-slate-200 md:border-b-0 md:border-r">
            <div className="border-b border-slate-200 px-5 py-4">
              <h2 className="font-bold">Conversations</h2>
              <p className="mt-1 text-sm text-slate-500">
                {conversations.length} total
              </p>
            </div>

            {loadingConversations && conversations.length === 0 ? (
              <p className="p-5 text-sm text-slate-500">
                Loading conversations...
              </p>
            ) : conversations.length === 0 ? (
              <div className="p-5">
                <p className="font-medium">No conversations yet</p>
                <p className="mt-2 text-sm text-slate-500">
                  Client conversations will appear here when available.
                </p>
              </div>
            ) : (
              <div className="max-h-[650px] overflow-y-auto">
                {conversations.map((conversation) => {
                  const active = selectedId === conversation.id;

                  return (
                    <button
                      key={conversation.id}
                      type="button"
                      onClick={() => {
                        setSelectedId(conversation.id);
                        setNotice("");
                      }}
                      className={`w-full border-b border-slate-100 p-4 text-left transition hover:bg-amber-50 ${
                        active ? "bg-amber-50" : "bg-white"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <p className="font-semibold">
                          {conversation.client?.name || "Unknown client"}
                        </p>

                        <span
                          className={`rounded-full px-2 py-1 text-xs font-semibold ${
                            conversation.status === "open"
                              ? "bg-green-100 text-green-700"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {conversation.status || "open"}
                        </span>
                      </div>

                      <p className="mt-1 text-sm text-slate-500">
                        {conversation.client?.email || "No email available"}
                      </p>

                      <p className="mt-2 truncate text-sm text-slate-700">
                        {conversation.subject || "General enquiry"}
                      </p>

                      <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
                        <span>
                          {conversation.messages_count ?? 0} messages
                        </span>
                        <span>{formatDate(conversation.updated_at)}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </aside>

          <div className="flex min-w-0 flex-col">
            {!selectedId ? (
              <div className="flex flex-1 items-center justify-center p-8 text-center">
                <div>
                  <h2 className="text-lg font-bold">
                    Your inbox is ready
                  </h2>
                  <p className="mt-2 text-sm text-slate-500">
                    Select a conversation to read and reply to messages.
                  </p>
                </div>
              </div>
            ) : (
              <>
                <div className="border-b border-slate-200 px-5 py-4">
                  <h2 className="font-bold">
                    {selectedClient?.name || "Client conversation"}
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    {selectedClient?.email || ""}
                  </p>
                  <p className="mt-2 text-sm font-medium text-slate-700">
                    {selectedConversation?.subject || "General enquiry"}
                  </p>
                </div>

                <div className="flex-1 space-y-4 overflow-y-auto bg-slate-50 p-5">
                  {loadingMessages ? (
                    <p className="text-sm text-slate-500">
                      Loading messages...
                    </p>
                  ) : messages.length === 0 ? (
                    <p className="text-sm text-slate-500">
                      No messages in this conversation yet.
                    </p>
                  ) : (
                    messages.map((message) => {
                      const isAdmin =
                        String(message.sender_type).toLowerCase() === "admin";

                      return (
                        <div
                          key={message.id}
                          className={`flex ${
                            isAdmin ? "justify-end" : "justify-start"
                          }`}
                        >
                          <div
                            className={`max-w-[85%] rounded-2xl px-4 py-3 shadow-sm ${
                              isAdmin
                                ? "bg-slate-900 text-white"
                                : "border border-slate-200 bg-white text-slate-800"
                            }`}
                          >
                            <p className="mb-1 text-xs font-semibold opacity-70">
                              {isAdmin ? "You · Admin" : "Client"}
                            </p>
                            <p className="whitespace-pre-wrap break-words text-sm">
                              {message.body}
                            </p>
                            <p className="mt-2 text-right text-xs opacity-60">
                              {formatDate(message.created_at)}
                            </p>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                <form
                  onSubmit={sendReply}
                  className="border-t border-slate-200 bg-white p-4"
                >
                  <label
                    htmlFor="message-reply"
                    className="mb-2 block text-sm font-semibold"
                  >
                    Write a reply
                  </label>

                  <textarea
                    id="message-reply"
                    value={reply}
                    onChange={(event) => setReply(event.target.value)}
                    rows={3}
                    maxLength={10000}
                    placeholder="Type your message here..."
                    disabled={sending || loadingMessages}
                    className="w-full resize-y rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100 disabled:bg-slate-50"
                  />

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs text-slate-400">
                      Replies are saved to this conversation.
                    </p>

                    <button
                      type="submit"
                      disabled={
                        sending ||
                        loadingMessages ||
                        !reply.trim() ||
                        !selectedConversation
                      }
                      className="rounded-xl bg-amber-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {sending ? "Sending..." : "Send reply"}
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
