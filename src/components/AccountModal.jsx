import { useEffect, useState } from 'react'
import Modal from './Modal.jsx'
import { IconUser, IconCheck, IconAlertTriangle } from './Icons.jsx'

function statusLabel(status) {
  switch (status) {
    case 'synced':
      return 'Backed up to cloud'
    case 'syncing':
      return 'Syncing…'
    case 'error':
      return 'Sync error'
    case 'disabled':
      return 'Cloud sync unavailable'
    default:
      return 'Not signed in'
  }
}

function statusColor(status) {
  if (status === 'synced') return 'bg-emerald-400'
  if (status === 'syncing') return 'bg-sky-400 animate-pulse'
  if (status === 'error') return 'bg-rose-400'
  return 'bg-slate-500'
}

export default function AccountModal({
  open,
  onClose,
  cloudConfigured,
  authUser,
  cloudStatus,
  cloudError,
  lastSyncedAt,
  signIn,
  signUp,
  signOut,
  syncNow,
  deleteCloudBackup,
}) {
  const [mode, setMode] = useState('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(false)

  useEffect(() => {
    if (!open) {
      setPassword('')
      setMessage(null)
      setConfirmDelete(false)
    }
  }, [open])

  const submit = async (event) => {
    event.preventDefault()
    setBusy(true)
    setMessage(null)
    try {
      if (mode === 'signin') {
        await signIn(email, password)
        onClose()
      } else {
        const result = await signUp(email, password, fullName)
        if (result.needsConfirmation) {
          setMessage(
            'Account created. Check your email for the confirmation link, then sign in here.',
          )
        } else {
          onClose()
        }
      }
    } catch (error) {
      setMessage(error.message || 'Something went wrong.')
    } finally {
      setBusy(false)
    }
  }

  const handleSync = async () => {
    setBusy(true)
    setMessage(null)
    try {
      await syncNow()
      setMessage('Sync complete.')
    } catch (error) {
      setMessage(error.message || 'Sync failed.')
    } finally {
      setBusy(false)
    }
  }

  const handleDelete = async () => {
    if (!confirmDelete) {
      setConfirmDelete(true)
      return
    }
    setBusy(true)
    setMessage(null)
    try {
      await deleteCloudBackup()
      setMessage('Cloud backup deleted. This device still has your data.')
      setConfirmDelete(false)
    } catch (error) {
      setMessage(error.message || 'Could not delete the backup.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Account, AI & Cloud Sync"
      subtitle="Sign in for AI coaching and multi-device backup"
    >
      <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
        <div className="flex items-center gap-3 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
            <IconUser className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-slate-200">
              {authUser?.email || 'Local-only candidate'}
            </p>
            <div className="mt-0.5 flex items-center gap-1.5 text-[10px] text-slate-400">
              <span className={`h-1.5 w-1.5 rounded-full ${statusColor(cloudStatus)}`} />
              <span>{statusLabel(cloudStatus)}</span>
              {lastSyncedAt ? (
                <span className="text-slate-500">
                  · {new Date(lastSyncedAt).toLocaleTimeString()}
                </span>
              ) : null}
            </div>
          </div>
        </div>

        {!cloudConfigured && (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-[11px] text-amber-200">
            This build has no Supabase keys. Your data stays on this device. Add
            <code className="mx-1 rounded bg-black/30 px-1">VITE_SUPABASE_URL</code>
            and
            <code className="mx-1 rounded bg-black/30 px-1">VITE_SUPABASE_ANON_KEY</code>
            to enable cloud sync.
          </div>
        )}

        {cloudConfigured && authUser && (
          <div className="space-y-2">
            <button
              type="button"
              onClick={handleSync}
              disabled={busy || cloudStatus === 'syncing'}
              className="w-full rounded-xl bg-emerald-500 px-3 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-60 transition"
            >
              {cloudStatus === 'syncing' ? 'Syncing…' : 'Sync now'}
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={async () => {
                  await signOut()
                  setMessage('Signed out. Local data is untouched.')
                }}
                className="rounded-xl border border-slate-700 px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800 transition"
              >
                Sign out
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={busy}
                className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                  confirmDelete
                    ? 'border-rose-500 bg-rose-500/15 text-rose-300'
                    : 'border-slate-700 text-slate-300 hover:bg-slate-800'
                }`}
              >
                {confirmDelete ? 'Tap again to delete' : 'Delete backup'}
              </button>
            </div>
            <p className="flex items-start gap-1.5 text-[10px] text-slate-500">
              <IconCheck className="mt-0.5 h-3 w-3 shrink-0 text-emerald-400" />
              Your four subjects, topic statuses, study sessions and mock results are
              merged automatically. Offline edits sync when you reconnect.
            </p>
          </div>
        )}

        {cloudConfigured && !authUser && (
          <>
            <div className="rounded-xl border border-indigo-500/25 bg-indigo-500/10 p-3 text-[11px] text-indigo-200">
              An account unlocks the AI diagnostic, AI lessons, the 42-day AI study plan and
              hard AI practice drills. AI calls are authenticated and run on Supabase, so
              provider keys and answer keys never reach this device.
            </div>

            <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-950 p-1 border border-slate-800">
              {['signin', 'signup'].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => {
                    setMode(value)
                    setMessage(null)
                  }}
                  className={`rounded-lg px-3 py-1.5 text-[11px] font-bold transition ${
                    mode === value
                      ? 'bg-emerald-500 text-slate-950'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {value === 'signin' ? 'Sign in' : 'Create account'}
                </button>
              ))}
            </div>

            <form onSubmit={submit} className="space-y-3">
              {mode === 'signup' && (
                <div>
                  <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Full name
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(event) => setFullName(event.target.value)}
                    placeholder="Ada Okafor"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-200 focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              )}
              <div>
                <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Email
                </label>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-200 focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-200 focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-xl bg-emerald-500 px-3 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-60 transition"
              >
                {busy
                  ? 'Please wait…'
                  : mode === 'signin'
                    ? 'Sign in & sync'
                    : 'Create account'}
              </button>
            </form>

            <p className="text-[10px] leading-relaxed text-slate-500">
              Use the same email on another phone or laptop to continue your plan. Your
              progress is private to your account.
            </p>
          </>
        )}

        {(message || cloudError) && (
          <div
            className={`flex items-start gap-2 rounded-xl border p-3 text-[11px] ${
              cloudError
                ? 'border-rose-500/30 bg-rose-500/10 text-rose-200'
                : 'border-slate-700 bg-slate-950 text-slate-300'
            }`}
          >
            {cloudError && (
              <IconAlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            )}
            <span>{cloudError || message}</span>
          </div>
        )}
      </div>
    </Modal>
  )
}
