import React, { useCallback, useState } from 'react'
import { FiMic, FiMicOff, FiMonitor, FiPlus, FiVideo, FiX } from 'react-icons/fi'
import { HiPhoneXMark } from 'react-icons/hi2'
import { useNavigate } from 'react-router-dom'
import { Card } from '../components/ui/Card'

type Participant = {
  id: string
  name: string
  img: string
  isLocal?: boolean
}

const SEED: Participant[] = [
  {
    id: '1',
    name: 'Alex Rivera',
    img: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&h=400&fit=crop&q=80',
  },
  {
    id: '2',
    name: 'Jordan Lee',
    img: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&h=400&fit=crop&q=80',
  },
  {
    id: '3',
    name: 'Sam Okonkwo',
    img: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop&q=80',
  },
  {
    id: '4',
    name: 'Priya Shah',
    img: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&h=400&fit=crop&q=80',
  },
  {
    id: '5',
    name: 'You',
    img: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&q=80',
    isLocal: true,
  },
]

const MAX_PARTICIPANTS = 12

const GUEST_AVATARS = [
  'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=400&fit=crop&q=80',
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&h=400&fit=crop&q=80',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&h=400&fit=crop&q=80',
  'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&h=400&fit=crop&q=80',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&h=400&fit=crop&q=80',
  'https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=400&h=400&fit=crop&q=80',
  'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=400&fit=crop&q=80',
]

export default function Calls() {
  const navigate = useNavigate()
  const [people, setPeople] = useState<Participant[]>(SEED)
  const [muted, setMuted] = useState(true)
  const [cameraOn, setCameraOn] = useState(true)
  const [screenSharing, setScreenSharing] = useState(false)
  const [inviteHint, setInviteHint] = useState(false)

  const addPerson = useCallback(() => {
    setInviteHint(true)
    window.setTimeout(() => setInviteHint(false), 2500)
    setPeople((prev) => {
      if (prev.length >= MAX_PARTICIPANTS) return prev
      const n = prev.length + 1
      const img = GUEST_AVATARS[(prev.length - SEED.length) % GUEST_AVATARS.length]
      return [
        ...prev,
        {
          id: `guest-${Date.now()}`,
          name: `Guest ${n}`,
          img,
        },
      ]
    })
  }, [])

  const showAddTile = people.length < MAX_PARTICIPANTS

  return (
    <div className="space-y-6">
      <div className="md:hidden">
        <h1 className="text-xl font-bold text-zinc-900 dark:text-white">Calls</h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">Meet-style room · add participants</p>
      </div>

      {/* Meet-style room */}
      <div>
        <h1 className="mb-3 hidden text-xl font-bold text-zinc-900 dark:text-white md:block">Video call</h1>
        <div className="flex min-h-[min(72vh,680px)] flex-col overflow-hidden rounded-2xl border border-zinc-800/80 bg-[#0b0d12] shadow-2xl ring-1 ring-white/5">
          {/* Top bar */}
          <header className="flex shrink-0 items-center justify-between gap-3 px-3 py-3 sm:px-5">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="rounded-full p-2 text-zinc-400 transition hover:bg-white/10 hover:text-white"
              aria-label="Close"
            >
              <FiX className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-semibold text-white sm:text-sm">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              Ongoing call
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-full p-2 text-zinc-400" title="Camera">
                <FiVideo className="h-5 w-5" />
              </span>
              <div
                className="h-9 w-9 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 ring-2 ring-white/20"
                role="img"
                aria-label="Your profile"
              />
            </div>
          </header>

          {inviteHint && (
            <div className="mx-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-center text-xs font-medium text-emerald-200">
              Invite link copied · share to add more people ({people.length} in call)
            </div>
          )}

          {/* Video grid — responsive: 2 cols mobile, 3 cols sm+ */}
          <div className="grid min-h-0 flex-1 auto-rows-[minmax(100px,1fr)] grid-cols-2 gap-2 p-2 sm:gap-3 sm:p-4 md:grid-cols-3">
            {people.map((p) => (
              <div
                key={p.id}
                className="group relative min-h-[100px] overflow-hidden rounded-2xl bg-zinc-800 ring-1 ring-white/5 sm:min-h-[140px]"
              >
                <img
                  src={p.img}
                  alt=""
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-medium text-white drop-shadow-md">
                    {p.isLocal ? 'You' : p.name}
                  </span>
                  {p.isLocal && (
                    <span className="shrink-0 rounded bg-white/20 px-1.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-sm">
                      Host
                    </span>
                  )}
                </div>
              </div>
            ))}
            {showAddTile && (
              <button
                type="button"
                onClick={addPerson}
                className="flex min-h-[100px] flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-zinc-900/80 text-zinc-500 transition hover:border-white/20 hover:bg-zinc-800/80 hover:text-zinc-300 sm:min-h-[140px]"
              >
                <FiPlus className="h-10 w-10 rounded-full bg-white/5 p-2" strokeWidth={1.5} aria-hidden />
                <span className="mt-2 text-xs font-medium">Add people</span>
              </button>
            )}
          </div>

          {/* Bottom controls */}
          <footer className="flex shrink-0 flex-wrap items-center justify-center gap-2 border-t border-white/5 bg-black/40 px-2 py-4 pb-6 sm:gap-8 sm:px-6">
            <ControlBtn
              label={muted ? 'Unmute' : 'Mute'}
              subtitle={muted ? 'Muted' : 'On'}
              onClick={() => setMuted(!muted)}
              icon={muted ? <FiMicOff className="h-6 w-6" /> : <FiMic className="h-6 w-6" />}
              variant={muted ? 'muted' : 'neutral'}
            />
            <ControlBtn
              label="Camera"
              subtitle={cameraOn ? 'On' : 'Off'}
              onClick={() => setCameraOn(!cameraOn)}
              icon={<FiVideo className="h-6 w-6" />}
              variant={cameraOn ? 'primary' : 'neutral'}
            />
            <button
              type="button"
              onClick={() => navigate('/chat')}
              className="flex flex-col items-center gap-2"
              aria-label="End call"
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-red-600 text-white shadow-lg shadow-red-900/50 transition hover:bg-red-500">
                <HiPhoneXMark className="h-7 w-7" />
              </span>
              <span className="text-[11px] font-medium text-zinc-400">End Call</span>
            </button>
            <ControlBtn
              label="Screen Share"
              subtitle={screenSharing ? 'Sharing' : 'Off'}
              onClick={() => setScreenSharing(!screenSharing)}
              icon={<FiMonitor className="h-6 w-6" />}
              variant={screenSharing ? 'share' : 'neutral'}
            />
          </footer>
        </div>
        <p className="mt-2 text-center text-xs text-zinc-500 dark:text-zinc-400">
          Placeholder tiles · WebRTC can replace with live streams · Up to {MAX_PARTICIPANTS} participants
        </p>
      </div>

      <Card title="Call history" subtitle="Recent sessions">
        <ul className="divide-y divide-zinc-100 text-sm dark:divide-zinc-800">
          {[
            ['Mar 22', 'Alice', '12:04', 'Video'],
            ['Mar 21', 'Bob', '—', 'Missed'],
          ].map(([date, name, time, kind]) => (
            <li key={date + name} className="flex justify-between py-3 text-zinc-700 first:pt-0 dark:text-zinc-300">
              <span>
                {name} <span className="text-zinc-400">· {kind}</span>
              </span>
              <span className="text-zinc-500">
                {date} {time}
              </span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  )
}

function ControlBtn({
  label,
  subtitle,
  onClick,
  icon,
  variant,
}: {
  label: string
  subtitle: string
  onClick: () => void
  icon: React.ReactNode
  variant: 'primary' | 'neutral' | 'muted' | 'share'
}) {
  const styles = {
    primary: 'bg-blue-600 text-white shadow-lg shadow-blue-900/40 ring-2 ring-blue-400/40 hover:bg-blue-500',
    neutral: 'bg-zinc-800 text-zinc-200 hover:bg-zinc-700',
    muted: 'bg-zinc-700 text-zinc-300 ring-1 ring-white/10 hover:bg-zinc-600',
    share: 'bg-amber-600 text-white shadow-lg shadow-amber-900/30 hover:bg-amber-500',
  }[variant]

  return (
    <button type="button" onClick={onClick} className="flex flex-col items-center gap-1">
      <span className={`flex h-14 w-14 items-center justify-center rounded-full transition ${styles}`}>{icon}</span>
      <span className="text-[11px] font-medium text-zinc-400">{label}</span>
      <span className="text-[10px] text-zinc-500">{subtitle}</span>
    </button>
  )
}
