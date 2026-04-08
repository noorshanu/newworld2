"use client";
import ComponentCard from "@/components/common/ComponentCard";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import { adminAuthFetch } from "@/lib/adminApi";
import React from "react";

type UserRow = { id: string; displayName: string; email?: string; isAdmin: boolean };
type ConvRow = { id: string; peer: { id: string; displayName: string } };
type MsgRow = { id: string; senderId: string; text: string; createdAt?: string };

export default function AdminChatPage() {
  const [users, setUsers] = React.useState<UserRow[]>([]);
  const [convs, setConvs] = React.useState<ConvRow[]>([]);
  const [activeConv, setActiveConv] = React.useState<string | null>(null);
  const [msgs, setMsgs] = React.useState<MsgRow[]>([]);
  const [text, setText] = React.useState("");

  const loadUsers = React.useCallback(async () => {
    const res = await adminAuthFetch("/admin/chat/users");
    const data = await res.json().catch(() => []);
    if (res.ok) setUsers(Array.isArray(data) ? data : []);
  }, []);
  const loadConvs = React.useCallback(async () => {
    const res = await adminAuthFetch("/admin/chat/conversations");
    const data = await res.json().catch(() => []);
    if (res.ok) setConvs(Array.isArray(data) ? data : []);
  }, []);

  React.useEffect(() => {
    loadUsers();
    loadConvs();
  }, [loadUsers, loadConvs]);

  const openChat = async (userId: string) => {
    await adminAuthFetch("/admin/chat/open", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId }),
    });
    loadConvs();
  };

  const openMessages = async (conversationId: string) => {
    setActiveConv(conversationId);
    const res = await adminAuthFetch(`/admin/chat/conversations/${conversationId}/messages`);
    const data = await res.json().catch(() => []);
    if (res.ok) setMsgs(Array.isArray(data) ? data : []);
  };

  const send = async () => {
    if (!activeConv || !text.trim()) return;
    await adminAuthFetch(`/admin/chat/conversations/${activeConv}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    setText("");
    openMessages(activeConv);
  };

  return (
    <div>
      <PageBreadcrumb pageTitle="Admin Chat" />
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <ComponentCard title="Users" desc="Start a chat as admin">
          <div className="space-y-2">
            {users.map((u) => (
              <button
                key={u.id}
                className="w-full rounded-lg border border-gray-200 p-2 text-left text-sm dark:border-gray-700"
                onClick={() => openChat(u.id)}
              >
                {u.displayName} <span className="text-xs text-gray-500">({u.email})</span>
              </button>
            ))}
          </div>
        </ComponentCard>
        <ComponentCard title="Conversations" desc="Open thread">
          <div className="space-y-2">
            {convs.map((c) => (
              <button
                key={c.id}
                className="w-full rounded-lg border border-gray-200 p-2 text-left text-sm dark:border-gray-700"
                onClick={() => openMessages(c.id)}
              >
                {c.peer.displayName}
              </button>
            ))}
          </div>
        </ComponentCard>
        <ComponentCard title="Messages" desc="Admin can reply directly">
          <div className="space-y-2">
            <div className="h-72 overflow-y-auto rounded-lg border border-gray-200 p-2 dark:border-gray-700">
              {msgs.map((m) => (
                <p key={m.id} className="mb-2 text-sm">
                  {m.text}
                </p>
              ))}
            </div>
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-3 dark:border-gray-700 dark:bg-gray-900/40">
              <label className="block">
                <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Message compose
                </span>
                <textarea
                  className="min-h-[92px] w-full resize-y rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Write a clear message to the user…"
                />
              </label>
              <div className="mt-3 flex items-center justify-between">
                <p className="text-[11px] text-gray-500">Conversation must be selected before sending.</p>
                <button className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-600" onClick={send}>
                  Send message
                </button>
              </div>
            </div>
          </div>
        </ComponentCard>
      </div>
    </div>
  );
}
