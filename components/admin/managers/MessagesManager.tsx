"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Inbox, Mail, MailOpen, RefreshCw, Search, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/admin/PageHeader";
import { Panel } from "@/components/admin/Panel";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { ConfirmDialog } from "@/components/admin/Modal";
import { EmptyState, ErrorState, LoadingState } from "@/components/admin/States";
import { useToast } from "@/components/admin/ToastProvider";
import { deleteMessage, listMessages, setMessageRead } from "@/lib/admin-content";
import type { Message } from "@/lib/types";
import { formatDateTime, formatRelativeTime } from "@/lib/utils";

export function MessagesManager() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [filter, setFilter] = useState<"all" | "unread" | "read">("all");
  const [search, setSearch] = useState("");
  const [pendingDelete, setPendingDelete] = useState<Message | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [busyId, setBusyId] = useState("");
  const { toast } = useToast();

  const load = useCallback(async (background = false) => {
    if (background) setRefreshing(true);
    else setLoading(true);
    setLoadError("");
    try {
      setMessages(await listMessages());
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Messages could not be loaded.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void load(false);
  }, [load]);

  async function toggleRead(message: Message) {
    setBusyId(message.id);
    try {
      await setMessageRead(message.id, !message.read);
      setMessages((current) =>
        current.map((item) => (item.id === message.id ? { ...item, read: !item.read } : item)),
      );
      toast(message.read ? "Marked as unread." : "Marked as read.");
    } catch (error) {
      toast(error instanceof Error ? error.message : "Could not update the message.", "error");
    } finally {
      setBusyId("");
    }
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await deleteMessage(pendingDelete.id);
      setMessages((current) => current.filter((item) => item.id !== pendingDelete.id));
      toast(`Message from ${pendingDelete.name} deleted.`);
      setPendingDelete(null);
    } catch (error) {
      toast(error instanceof Error ? error.message : "The message could not be deleted.", "error");
    } finally {
      setDeleting(false);
    }
  }

  const unreadCount = messages.filter((message) => !message.read).length;
  const query = search.trim().toLowerCase();
  const filtered = messages.filter((message) => {
    if (filter === "unread" && message.read) return false;
    if (filter === "read" && !message.read) return false;
    if (
      query &&
      !`${message.name} ${message.email} ${message.message}`.toLowerCase().includes(query)
    ) {
      return false;
    }
    return true;
  });

  return (
    <div>
      <PageHeader
        eyebrow="Content / Messages"
        title="Inbox"
        description="Private notes sent through the public contact form. Messages are visible only to the authenticated owner."
        actions={
          <button
            type="button"
            onClick={() => void load(true)}
            disabled={refreshing}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.025] px-3 font-mono text-[0.58rem] uppercase tracking-[0.12em] text-muted transition hover:border-white/20 hover:text-paper disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
            Refresh
          </button>
        }
      />

      <Panel className="mb-5 p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-dim" />
            <input
              type="search"
              className="admin-input !pl-9"
              placeholder="Search name, email or message…"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Search messages"
            />
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-[0.56rem] uppercase tracking-[0.14em] text-dim">
              {unreadCount} unread · {messages.length} total
            </span>
            <div role="group" aria-label="Filter messages" className="inline-flex rounded-lg border border-white/[0.08] bg-white/[0.025] p-0.5">
              {(["all", "unread", "read"] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setFilter(option)}
                  aria-pressed={filter === option}
                  className={`rounded-md px-3 py-1.5 font-mono text-[0.56rem] uppercase tracking-[0.12em] transition ${
                    filter === option ? "bg-paper text-ink" : "text-dim hover:text-paper"
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
        </div>
      </Panel>

      <Panel as="section">
        {loading ? (
          <LoadingState label="Loading messages" />
        ) : loadError ? (
          <ErrorState message={loadError} onRetry={() => void load(false)} />
        ) : filtered.length === 0 ? (
          <EmptyState
            title={messages.length === 0 ? "No messages yet" : "No messages match these filters"}
            description={
              messages.length === 0
                ? "Notes sent through the public contact form will land here and trigger a notification."
                : "Try a different search term or filter."
            }
            icon={<Inbox className="h-5 w-5" />}
          />
        ) : (
          <ul className="divide-y divide-white/[0.06]">
            {filtered.map((message) => (
              <li
                key={message.id}
                className={`px-5 py-5 transition hover:bg-white/[0.015] ${!message.read ? "bg-ember/[0.025]" : ""}`}
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                  <span
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border ${
                      message.read
                        ? "border-white/[0.08] bg-white/[0.03] text-dim"
                        : "border-ember/30 bg-ember/10 text-ember"
                    }`}
                  >
                    {message.read ? <MailOpen className="h-4 w-4" /> : <Mail className="h-4 w-4" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-[0.88rem] font-semibold text-paper">{message.name}</h2>
                      <StatusBadge tone={message.read ? "neutral" : "ember"} dot>
                        {message.read ? "Read" : "New"}
                      </StatusBadge>
                      <a
                        href={`mailto:${message.email}`}
                        className="break-all font-mono text-[0.66rem] text-ion transition hover:text-paper"
                      >
                        {message.email}
                      </a>
                    </div>
                    <p className="mt-1 font-mono text-[0.54rem] uppercase tracking-[0.1em] text-dim">
                      {formatRelativeTime(message.createdAt)} · {formatDateTime(message.createdAt)}
                    </p>
                    <p className="mt-3 whitespace-pre-wrap break-words text-[0.82rem] leading-relaxed text-paper/80">
                      {message.message}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void toggleRead(message)}
                      disabled={busyId === message.id}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/10 px-3 font-mono text-[0.54rem] uppercase tracking-[0.1em] text-muted transition hover:border-ember/40 hover:text-ember disabled:opacity-50"
                    >
                      <Check className="h-3.5 w-3.5" />
                      {message.read ? "Unread" : "Read"}
                    </button>
                    <a
                      href={`mailto:${message.email}?subject=${encodeURIComponent("Re: your message")}`}
                      className="inline-flex h-8 items-center rounded-lg border border-white/10 px-3 font-mono text-[0.54rem] uppercase tracking-[0.1em] text-muted transition hover:border-ion/40 hover:text-ion"
                    >
                      Reply
                    </a>
                    <button
                      type="button"
                      onClick={() => setPendingDelete(message)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-dim transition hover:border-danger/40 hover:text-danger"
                      aria-label={`Delete message from ${message.name}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        onConfirm={confirmDelete}
        title={`Delete message from ${pendingDelete?.name || "sender"}?`}
        description="The message will be permanently removed from the database. This cannot be undone."
        confirmLabel="Delete message"
        busy={deleting}
      />
    </div>
  );
}
