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
  signInWithGoogle,
  signOut,
  syncNow,
  deleteCloudBackup,
}) {
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(false)

  useEffect(() => {
    if (!open) {
      setMessage(null)
      setConfirmDelete(false)
    }
  }, [open])

  const googleSignIn = async () => {
    setBusy(true)
    setMessage(null)
    try {
      const user = await signInWithGoogle()
      if (user) {
        onClose()
      } else {
        setMessage('Google sign-in did not return a user.')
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
          <div className="space-y-4">
            <div className="rounded-xl border border-indigo-500/25 bg-indigo-500/10 p-3 text-[11px] text-indigo-200">
              Sign in with Google to unlock the AI diagnostic, AI lessons, the 42-day AI
              study plan and hard AI practice drills. AI calls are authenticated and run on
              Supabase, so provider keys and answer keys never reach this device.
            </div>

            <button
              type="button"
              onClick={googleSignIn}
              disabled={busy}
              className="w-full rounded-xl bg-emerald-500 px-3 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-60 transition"
            >
              {busy ? 'Redirecting to Google…' : 'Sign in with Google'}
            </button>

            <p className="text-[10px] leading-relaxed text-slate-500">
              Your plan and assessment data are saved locally and synced to the cloud —
              the same data continues on another phone or laptop.
            </p>
          </div>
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
