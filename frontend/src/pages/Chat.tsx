import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { io, type Socket } from 'socket.io-client'
import { FiSend, FiShield, FiUserPlus } from 'react-icons/fi'
import { useAuth } from '../context/AuthContext'
import { API_BASE } from '../lib/apiBase'

type DirUser = {
  id: string
  email: string
  displayName: string
  isAdmin: boolean
}

type Peer = {
  id: string
  displayName: string
  email?: string
  isAdmin: boolean
}

type ConversationRow = {
  id: string
  pairKey: string
  lastMessageAt?: string
  lastMessagePreview: string
  peer: Peer
}

type ChatMessage = {
  id: string
  conversationId?: string
  senderId: string
  text: string
  createdAt?: string
}

function formatUtcDateTime(input: string | Date): string {
  const d = input instanceof Date ? input : new Date(input)
  const year = d.getUTCFullYear()
  const month = String(d.getUTCMonth() + 1).padStart(2, '0')
  const day = String(d.getUTCDate()).padStart(2, '0')
  const hours = String(d.getUTCHours()).padStart(2, '0')
  const minutes = String(d.getUTCMinutes()).padStart(2, '0')
  return `${year}-${month}-${day} ${hours}:${minutes} UTC`
}

type IncomingReq = {
  id: string
  requestId: string
  fromUserId: string
  fromUser: { displayName: string; email?: string; isAdmin: boolean }
}

async function chatFetch(path: string, authFetch: (url: string, init?: RequestInit) => Promise<Response>) {
  const res = await authFetch(`${API_BASE}${path}`)
  if (!res.ok) {
    const t = await res.text()
    throw new Error(t || res.statusText)
  }
  return res.json()
}

function AdminBadge({ className = '' }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-0.5 rounded-full bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-700 dark:text-amber-400 ${className}`}
    >
      <FiShield className="h-3 w-3" aria-hidden />
      Admin
    </span>
  )
}

type SessionUser = { id?: string; isAdmin?: boolean; email?: string; name?: string }

export default function Chat() {
  const { accessToken, authFetch, user: rawUser } = useAuth()
  const user = rawUser as SessionUser | null
  const myId = user?.id

  const [connected, setConnected] = useState(false)
  const [directory, setDirectory] = useState<DirUser[]>([])
  const [conversations, setConversations] = useState<ConversationRow[]>([])
  const [incoming, setIncoming] = useState<IncomingReq[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [newChatOpen, setNewChatOpen] = useState(false)
  const [loadError, setLoadError] = useState('')
  const socketRef = useRef<Socket | null>(null)
  const selectedIdRef = useRef<string | null>(null)

  useEffect(() => {
    selectedIdRef.current = selectedId
  }, [selectedId])

  const active = useMemo(
    () => conversations.find((c) => c.id === selectedId),
    [conversations, selectedId],
  )

  const reloadLists = useCallback(async () => {
    if (!accessToken) return
    try {
      const [dir, conv, inc] = await Promise.all([
        chatFetch('/chat/directory', authFetch),
        chatFetch('/chat/conversations', authFetch),
        chatFetch('/chat/requests/incoming', authFetch),
      ])
      setDirectory(dir)
      setConversations(conv)
      setIncoming(
        (inc as { id: string; fromUserId: string; fromUser: IncomingReq['fromUser']; createdAt?: string }[]).map(
          (r) => ({
            id: r.id,
            requestId: r.id,
            fromUserId: r.fromUserId,
            fromUser: r.fromUser,
          }),
        ),
      )
      setLoadError('')
    } catch (e: unknown) {
      setLoadError(e instanceof Error ? e.message : 'Failed to load chat')
    }
  }, [accessToken, authFetch])

  useEffect(() => {
    if (!accessToken || !API_BASE) return
    reloadLists()
  }, [accessToken, reloadLists])

  useEffect(() => {
    if (!accessToken || !API_BASE) {
      socketRef.current?.close()
      socketRef.current = null
      setConnected(false)
      return
    }

    const s = io(`${API_BASE}/chat`, {
      transports: ['websocket'],
      auth: { token: accessToken },
    })
    socketRef.current = s

    s.on('connect', () => setConnected(true))
    s.on('disconnect', () => setConnected(false))

    s.on(
      'chat:request:incoming',
      (payload: { request: { id: string; fromUserId: string }; fromUser: IncomingReq['fromUser'] }) => {
        setIncoming((prev) => {
          if (prev.some((p) => p.requestId === payload.request.id)) return prev
          return [
            ...prev,
            {
              id: payload.request.id,
              requestId: payload.request.id,
              fromUserId: payload.request.fromUserId,
              fromUser: payload.fromUser,
            },
          ]
        })
      },
    )

    s.on('chat:conversation:ready', () => {
      reloadLists()
    })

    s.on('chat:conversation:updated', () => {
      reloadLists()
    })

    s.on('message:new', (msg: ChatMessage) => {
      const sid = selectedIdRef.current
      if (sid && msg.conversationId === sid) {
        setMessages((prev) => [...prev, msg])
      }
      reloadLists()
    })

    return () => {
      s.removeAllListeners()
      s.close()
      socketRef.current = null
    }
  }, [accessToken, reloadLists])

  useEffect(() => {
    if (!selectedId || !accessToken) {
      setMessages([])
      return
    }
    let cancelled = false
    ;(async () => {
      try {
        const msgs = await chatFetch(`/chat/conversations/${selectedId}/messages`, authFetch)
        if (!cancelled) setMessages(msgs)
      } catch {
        if (!cancelled) setMessages([])
      }
    })()
    const s = socketRef.current
    if (s?.connected) {
      s.emit('chat:join', { conversationId: selectedId })
    }
    return () => {
      cancelled = true
    }
  }, [selectedId, accessToken, authFetch])

  const sendMessage = () => {
    const t = input.trim()
    if (!t || !selectedId || !socketRef.current) return
    socketRef.current.emit('message:send', { conversationId: selectedId, text: t })
    setInput('')
  }

  const startChatWith = (toUserId: string) => {
    if (!socketRef.current) return
    socketRef.current.emit('chat:request', { toUserId }, () => {})
    setNewChatOpen(false)
    setTimeout(() => reloadLists(), 400)
  }

  const respond = (requestId: string, accept: boolean) => {
    socketRef.current?.emit('chat:respond', { requestId, accept })
    setIncoming((prev) => prev.filter((p) => p.requestId !== requestId))
    setTimeout(() => reloadLists(), 400)
  }

  if (!API_BASE) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-white/10 dark:bg-[#12161c]">
        <h1 className="text-lg font-bold text-slate-900 dark:text-white">Chat</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Set <code className="rounded bg-slate-100 px-1 dark:bg-white/10">VITE_API_URL</code> in{' '}
          <code className="rounded bg-slate-100 px-1 dark:bg-white/10">frontend/.env</code> (e.g.{' '}
          <code className="rounded bg-slate-100 px-1 dark:bg-white/10">http://localhost:3000</code>) and restart Vite.
        </p>
      </div>
    )
  }

  if (!accessToken || !myId) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-white/10 dark:bg-[#12161c]">
        <h1 className="text-lg font-bold text-slate-900 dark:text-white">Real-time chat</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Sign in with a <strong>server account</strong> (same API as the backend). Local-only demo accounts cannot use WebSocket chat.
        </p>
        <Link
          to="/login"
          className="mt-4 inline-flex rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500"
        >
          Sign in with API
        </Link>
      </div>
    )
  }

  return (
    <div className="flex min-h-[calc(100dvh-7rem)] flex-col gap-0 overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-100 shadow-sm dark:border-white/10 dark:bg-[#0b0e11] lg:min-h-[calc(100dvh-8.5rem)] lg:flex-row">
      <aside className="flex w-full shrink-0 flex-col border-b border-slate-200/80 bg-white dark:border-white/10 dark:bg-[#12161c] lg:w-[min(100%,340px)] lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-white/10">
          <div>
            <h2 className="text-sm font-bold tracking-tight text-slate-900 dark:text-white">Chats</h2>
            <p className="text-[10px] text-slate-500 dark:text-slate-400">
              {connected ? '● Live' : '… connecting'}
              {user?.isAdmin ? (
                <span className="ml-2">
                  <AdminBadge />
                </span>
              ) : null}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setNewChatOpen(true)}
            className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-500"
          >
            <FiUserPlus className="h-3.5 w-3.5" />
            New
          </button>
        </div>

        {loadError && (
          <p className="border-b border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-200">
            {loadError}
          </p>
        )}

        {incoming.length > 0 && (
          <div className="border-b border-amber-200/80 bg-amber-50/90 p-2 dark:border-amber-900/40 dark:bg-amber-950/30">
            <p className="mb-2 px-1 text-[10px] font-bold uppercase tracking-wide text-amber-800 dark:text-amber-300">
              Message requests
            </p>
            <ul className="space-y-2">
              {incoming.map((r) => (
                <li
                  key={r.requestId}
                  className="flex flex-col gap-2 rounded-xl border border-amber-200/80 bg-white p-2 dark:border-white/10 dark:bg-[#1a1f26]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-900 dark:text-white">
                      {r.fromUser.displayName}
                    </span>
                    {r.fromUser.isAdmin ? <AdminBadge /> : null}
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => respond(r.requestId, true)}
                      className="flex-1 rounded-lg bg-emerald-600 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
                    >
                      Accept
                    </button>
                    <button
                      type="button"
                      onClick={() => respond(r.requestId, false)}
                      className="flex-1 rounded-lg border border-slate-200 py-1.5 text-xs font-semibold dark:border-white/10"
                    >
                      Decline
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        <ul className="max-h-[42vh] space-y-0.5 overflow-y-auto p-2 lg:max-h-none lg:flex-1">
          {conversations.length === 0 && (
            <li className="px-3 py-6 text-center text-xs text-slate-500 dark:text-slate-400">No conversations yet.</li>
          )}
          {conversations.map((c) => {
            const isActive = c.id === selectedId
            return (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => setSelectedId(c.id)}
                  className={[
                    'flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition',
                    isActive ? 'bg-slate-100 dark:bg-white/10' : 'hover:bg-slate-50 dark:hover:bg-white/5',
                  ].join(' ')}
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-violet-500 to-blue-600 text-xs font-bold text-white shadow-md">
                    {c.peer.displayName.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate font-semibold text-slate-900 dark:text-white">{c.peer.displayName}</span>
                      {c.peer.isAdmin ? <AdminBadge /> : null}
                    </div>
                    <p className="mt-0.5 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">{c.lastMessagePreview || '—'}</p>
                  </div>
                </button>
              </li>
            )
          })}
        </ul>
      </aside>

      <section className="flex min-h-0 min-w-0 flex-1 flex-col bg-slate-50 dark:bg-[#0f1419]">
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200/80 px-4 py-3 dark:border-white/10">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Messages</h2>
            {active ? (
              <div className="mt-0.5 flex flex-wrap items-center gap-2">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">{active.peer.email}</p>
                {active.peer.isAdmin ? <AdminBadge /> : null}
              </div>
            ) : (
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Select a conversation</p>
            )}
          </div>
        </header>

        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-3 py-4 sm:px-5">
          {!selectedId && <p className="text-center text-sm text-slate-500 dark:text-slate-400">Choose a chat or start a new one.</p>}
          {selectedId &&
            messages.map((m) => {
              const mine = m.senderId === myId
              const time = m.createdAt ? formatUtcDateTime(m.createdAt) : ''
              return mine ? (
                <div key={m.id} className="flex justify-end">
                  <div className="max-w-[min(100%,480px)] rounded-2xl rounded-tr-md bg-linear-to-br from-blue-600 to-indigo-600 px-3.5 py-2.5 text-sm text-white shadow-md">
                    {m.text}
                  </div>
                  <span className="sr-only">{time}</span>
                </div>
              ) : (
                <div key={m.id} className="flex gap-2">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-600 text-[10px] font-bold text-white">
                    {(active?.peer.displayName || '?').slice(0, 2).toUpperCase()}
                  </div>
                  <div className="max-w-[min(100%,480px)] rounded-2xl rounded-tl-md border border-slate-200/80 bg-white px-3.5 py-2.5 text-sm text-slate-800 dark:border-white/10 dark:bg-[#1e2329] dark:text-slate-100">
                    {m.text}
                  </div>
                </div>
              )
            })}
        </div>

        <div className="shrink-0 border-t border-slate-200/80 bg-white p-3 dark:border-white/10 dark:bg-[#12161c]">
          <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-2 py-1.5 dark:border-white/10 dark:bg-[#0b0e11]">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
              disabled={!selectedId}
              placeholder={selectedId ? 'Message…' : 'Select a chat'}
              className="min-w-0 flex-1 border-0 bg-transparent px-2 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-white"
            />
            <button
              type="button"
              onClick={sendMessage}
              disabled={!selectedId || !input.trim()}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-violet-600 to-indigo-600 text-white shadow-lg disabled:opacity-40"
              aria-label="Send"
            >
              <FiSend className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-2 text-[10px] text-slate-400 dark:text-slate-500">
            User-to-user chats require an accepted request unless one side is an admin. Admins can start chats directly; anyone can message admins.
          </p>
        </div>
      </section>

      {newChatOpen && (
        <div
          className="fixed inset-0 z-100 flex items-end justify-center bg-black/50 p-4 backdrop-blur-sm sm:items-center"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[70vh] w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-[#1e2329]">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-white/10">
              <h3 className="font-semibold text-slate-900 dark:text-white">Start a conversation</h3>
              <button
                type="button"
                onClick={() => setNewChatOpen(false)}
                className="rounded-lg px-2 py-1 text-sm text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10"
              >
                ✕
              </button>
            </div>
            <ul className="max-h-[55vh] overflow-y-auto p-2">
              {directory.map((u) => (
                <li key={u.id}>
                  <button
                    type="button"
                    onClick={() => startChatWith(u.id)}
                    className="flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left hover:bg-slate-50 dark:hover:bg-white/5"
                  >
                    <span className="font-medium text-slate-900 dark:text-white">{u.displayName}</span>
                    {u.isAdmin ? <AdminBadge /> : null}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  )
}
