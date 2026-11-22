import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react'
import {
  DEFAULT_SETTINGS,
  loadSettings,
  loadTopicStates,
  makeTopicState,
  saveSettings,
  saveTopicState,
  loadStudySessions,
  saveStudySession,
  loadMockResults,
  saveMockResult,
  resetEverything,
  applySnapshot,
} from '../lib/storage.js'
import {
  cloudConfigured,
  deleteCloudData,
  fetchCloudSnapshot,
  getCurrentSession,
  signInWithGoogle,
  makeSnapshot,
  mergeSnapshots,
  onAuthChange,
  pushCloudSnapshot,
  signInWithPassword,
  signOutCloud,
  signUpWithPassword,
} from '../lib/cloud.js'
import { FULL_TOPICS, GET_SUBJECT_TOPICS } from '../data/fullSyllabus.js'
import { ALL_JAMB_SUBJECTS, SUBJECT_MAP } from '../data/jambCatalogue.js'

const StoreContext = createContext(null)

export function StoreProvider({ children }) {
  const [ready, setReady] = useState(false)
  const [settings, setSettings] = useState(DEFAULT_SETTINGS)
  const [states, setStates] = useState({})
  const [sessions, setSessions] = useState([])
  const [mocks, setMocks] = useState([])
  const [currentView, setCurrentView] = useState('dashboard')
  const [error, setError] = useState(null)

  const [authUser, setAuthUser] = useState(null)
  const [cloudStatus, setCloudStatus] = useState(
    cloudConfigured ? 'signed-out' : 'disabled',
  )
  const [cloudError, setCloudError] = useState(null)
  const [lastSyncedAt, setLastSyncedAt] = useState(null)

  const statesRef = useRef({})
  const settingsRef = useRef(DEFAULT_SETTINGS)
  const sessionsRef = useRef([])
  const mocksRef = useRef([])
  const authUserRef = useRef(null)
  const hydratingRef = useRef(false)
  const pushTimerRef = useRef(null)
  const syncPromiseRef = useRef(null)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const [s, t, sess, m] = await Promise.all([
          loadSettings(),
          loadTopicStates(),
          loadStudySessions(),
          loadMockResults(),
        ])
        if (cancelled) return
        statesRef.current = t
        settingsRef.current = s
        sessionsRef.current = sess || []
        mocksRef.current = m || []
        setStates(t)
        setSettings(s)
        setSessions(sessionsRef.current)
        setMocks(mocksRef.current)
      } catch (e) {
        console.error('Failed to load store data:', e)
        setError(e)
      } finally {
        if (!cancelled) setReady(true)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const buildLocalSnapshot = useCallback(
    () =>
      makeSnapshot({
        settings: settingsRef.current,
        states: statesRef.current,
        sessions: sessionsRef.current,
        mocks: mocksRef.current,
      }),
    [],
  )

  /**
   * Pulls the cloud snapshot, merges it with the current device, writes the
   * result to IndexedDB, then pushes the merged snapshot back. Safe to call
   * when offline: failures leave local data untouched.
   */
  const syncFromCloud = useCallback(
    async (user, { push = true } = {}) => {
      if (!cloudConfigured || !user) return
      if (hydratingRef.current && syncPromiseRef.current) {
        return syncPromiseRef.current
      }

      hydratingRef.current = true
      setCloudStatus('syncing')
      setCloudError(null)

      const work = (async () => {
        try {
          const remote = await fetchCloudSnapshot(user.id)
          const merged = mergeSnapshots(buildLocalSnapshot(), remote?.snapshot)
          await applySnapshot(merged)

          const nextSettings = { ...DEFAULT_SETTINGS, ...(merged.settings || {}) }
          const nextStates = merged.states || {}
          const nextSessions = merged.sessions || []
          const nextMocks = merged.mocks || []

          settingsRef.current = nextSettings
          statesRef.current = nextStates
          sessionsRef.current = nextSessions
          mocksRef.current = nextMocks

          setSettings(nextSettings)
          setStates(nextStates)
          setSessions(nextSessions)
          setMocks(nextMocks)

          if (push) {
            await pushCloudSnapshot(
              user.id,
              makeSnapshot({
                settings: nextSettings,
                states: nextStates,
                sessions: nextSessions,
                mocks: nextMocks,
              }),
            )
          }

          setLastSyncedAt(Date.now())
          setCloudStatus('synced')
        } catch (e) {
          console.error('Cloud sync failed:', e)
          setCloudError(e.message || 'Cloud sync failed')
          setCloudStatus('error')
        } finally {
          hydratingRef.current = false
          syncPromiseRef.current = null
        }
      })()

      syncPromiseRef.current = work
      return work
    },
    [buildLocalSnapshot],
  )

  // Restore an existing Supabase session on boot.
  useEffect(() => {
    if (!ready || !cloudConfigured) return undefined
    let cancelled = false

    ;(async () => {
      try {
        const session = await getCurrentSession()
        if (cancelled || !session?.user) return
        authUserRef.current = session.user
        setAuthUser(session.user)
        await syncFromCloud(session.user)
      } catch (e) {
        console.error('Session restore failed:', e)
        if (!cancelled) setCloudStatus('error')
      }
    })()

    let unsubscribe = null
    onAuthChange((event, session) => {
      if (event === 'SIGNED_OUT') {
        authUserRef.current = null
        setAuthUser(null)
        setCloudStatus(cloudConfigured ? 'signed-out' : 'disabled')
        setCloudError(null)
      } else if (event === 'TOKEN_REFRESHED' && session?.user) {
        authUserRef.current = session.user
      }
    })
      .then((fn) => {
        if (cancelled) fn?.()
        else unsubscribe = fn
      })
      .catch((e) => console.error('Auth listener failed:', e))

    return () => {
      cancelled = true
      unsubscribe?.()
    }
  }, [ready, syncFromCloud])

  // Debounced background push: local edits reach the cloud shortly after.
  useEffect(() => {
    if (!ready || !authUser || !cloudConfigured) return undefined
    if (hydratingRef.current) return undefined

    clearTimeout(pushTimerRef.current)
    pushTimerRef.current = setTimeout(async () => {
      if (hydratingRef.current || !authUserRef.current) return
      try {
        setCloudStatus('syncing')
        await pushCloudSnapshot(
          authUserRef.current.id,
          makeSnapshot({
            settings: settingsRef.current,
            states: statesRef.current,
            sessions: sessionsRef.current,
            mocks: mocksRef.current,
          }),
        )
        setLastSyncedAt(Date.now())
        setCloudError(null)
        setCloudStatus('synced')
      } catch (e) {
        console.error('Cloud push failed:', e)
        setCloudError(e.message || 'Cloud sync failed')
        setCloudStatus('error')
      }
    }, 1400)

    return () => clearTimeout(pushTimerRef.current)
  }, [ready, authUser, settings, states, sessions, mocks])

  const signIn = useCallback(
    async (email, password) => {
      const data = await signInWithPassword(email, password)
      const user = data.user || data.session?.user
      if (!user) throw new Error('Sign in did not return a user.')
      authUserRef.current = user
      setAuthUser(user)
      await syncFromCloud(user)
      return user
    },
    [syncFromCloud],
  )

  const signUp = useCallback(
    async (email, password, fullName) => {
      const data = await signUpWithPassword(email, password, fullName)
      const user = data.user || data.session?.user
      if (data.session && user) {
        authUserRef.current = user
        setAuthUser(user)
        await syncFromCloud(user)
        return { user, needsConfirmation: false }
      }
      return { user: user || null, needsConfirmation: true }
    },
    [syncFromCloud],
  )

  const signInWithGoogleUser = useCallback(async () => {
    await signInWithGoogle()
    // The OAuth redirect brings the user back with a session; wait briefly for
    // Supabase to restore it, then sync.
    const deadline = Date.now() + 3000
    let user = authUserRef.current
    while (!user && Date.now() < deadline) {
      user = await getCurrentSession()
      if (!user) await new Promise((resolve) => setTimeout(resolve, 200))
    }
    if (user) {
      authUserRef.current = user
      setAuthUser(user)
      await syncFromCloud(user)
    }
    return user
  }, [syncFromCloud])

  const signOut = useCallback(async () => {
    await signOutCloud()
    authUserRef.current = null
    setAuthUser(null)
    setCloudStatus(cloudConfigured ? 'signed-out' : 'disabled')
    setCloudError(null)
  }, [])

  const syncNow = useCallback(async () => {
    if (!authUserRef.current) return
    await syncFromCloud(authUserRef.current)
  }, [syncFromCloud])

  const deleteCloudBackup = useCallback(async () => {
    if (!authUserRef.current) return
    await deleteCloudData(authUserRef.current.id)
    setLastSyncedAt(null)
  }, [])

  const commitStates = useCallback((nextStates) => {
    statesRef.current = nextStates
    setStates(nextStates)
  }, [])

  // Topic assessment status: 'learnt' (green) | 'needs_work' (amber) | 'yet_to_learn' (red) | 'untriaged'
  const setStatus = useCallback(
    (topicId, status) => {
      const existing = statesRef.current[topicId] || makeTopicState(topicId)
      const next = {
        ...existing,
        topicId,
        status,
        updatedAt: Date.now(),
      }
      commitStates({ ...statesRef.current, [topicId]: next })
      saveTopicState(next).catch((e) => console.error('Save topic status failed:', e))
    },
    [commitStates],
  )

  const cycleStatus = useCallback(
    (topicId) => {
      const order = ['untriaged', 'learnt', 'needs_work', 'yet_to_learn']
      const current = statesRef.current[topicId]?.status || 'untriaged'
      const next = order[(order.indexOf(current) + 1) % order.length]
      setStatus(topicId, next)
    },
    [setStatus],
  )

  const bulkSetSection = useCallback(
    (topics, status) => {
      const nextStates = { ...statesRef.current }
      const writes = []
      for (const t of topics) {
        const existing = nextStates[t.id] || makeTopicState(t.id)
        const next = { ...existing, topicId: t.id, status, updatedAt: Date.now() }
        nextStates[t.id] = next
        writes.push(saveTopicState(next))
      }
      commitStates(nextStates)
      Promise.all(writes).catch((e) => console.error('Bulk save failed:', e))
    },
    [commitStates],
  )

  const updateSettings = useCallback((patch) => {
    const next = { ...settingsRef.current, ...patch, updatedAt: Date.now() }
    settingsRef.current = next
    setSettings(next)
    saveSettings(next).catch((e) => console.error('Settings save failed:', e))
  }, [])

  // Four-subject selection management (guarantees exactly 4 subjects, English compulsory)
  const setSelectedSubjects = useCallback(
    (subjectIds) => {
      let cleaned = [...new Set(subjectIds)]
      if (!cleaned.includes('english')) {
        cleaned.unshift('english')
      }
      // Ensure max 4
      cleaned = cleaned.slice(0, 4)
      updateSettings({ selectedSubjectIds: cleaned })
    },
    [updateSettings],
  )

  // Complete onboarding
  const completeOnboarding = useCallback(
    (profileData) => {
      updateSettings({
        ...profileData,
        onboarded: true,
      })
    },
    [updateSettings],
  )

  // Study plan sessions
  const recordSession = useCallback(async (session) => {
    const saved = { ...session, updatedAt: session.updatedAt || Date.now() }
    await saveStudySession(saved)
    setSessions((prev) => {
      const filtered = prev.filter((s) => s.id !== saved.id)
      const next = [...filtered, saved]
      sessionsRef.current = next
      return next
    })
  }, [])

  // Mock examination results
  const recordMockExam = useCallback(async (mockResult) => {
    const saved = {
      ...mockResult,
      recordedAt: mockResult.recordedAt || Date.now(),
      updatedAt: mockResult.updatedAt || Date.now(),
    }
    await saveMockResult(saved)
    setMocks((prev) => {
      const next = [saved, ...prev]
      mocksRef.current = next
      return next
    })
  }, [])

  const resetAllAssessments = useCallback(async () => {
    const fresh = {}
    for (const topic of FULL_TOPICS) {
      fresh[topic.id] = makeTopicState(topic.id)
    }
    commitStates(fresh)
    await Promise.all(FULL_TOPICS.map((t) => saveTopicState(fresh[t.id])))
  }, [commitStates])

  const wipeEverything = useCallback(async () => {
    await resetEverything()
    const fresh = {}
    for (const topic of FULL_TOPICS) {
      fresh[topic.id] = makeTopicState(topic.id)
    }
    statesRef.current = fresh
    settingsRef.current = { ...DEFAULT_SETTINGS }
    sessionsRef.current = []
    mocksRef.current = []
    setStates(fresh)
    setSettings({ ...DEFAULT_SETTINGS })
    setSessions([])
    setMocks([])
    setCurrentView('dashboard')
  }, [])

  // Active 4 subjects objects
  const activeSubjects = (settings.selectedSubjectIds || ['english', 'maths', 'physics', 'chemistry'])
    .map((id) => SUBJECT_MAP[id])
    .filter(Boolean)

  // Active topics across the 4 selected subjects
  const activeTopics = activeSubjects.flatMap((s) => GET_SUBJECT_TOPICS(s.id))

  const value = {
    ready,
    error,
    settings,
    states,
    sessions,
    mocks,
    currentView,
    setCurrentView,
    activeSubjects,
    activeTopics,
    setStatus,
    cycleStatus,
    bulkSetSection,
    updateSettings,
    setSelectedSubjects,
    completeOnboarding,
    recordSession,
    recordMockExam,
    resetAllAssessments,
    wipeEverything,
    cloudConfigured,
    authUser,
    cloudStatus,
    cloudError,
    lastSyncedAt,
    signIn,
    signUp,
    signInWithGoogle: signInWithGoogleUser,
    signOut,
    syncNow,
    deleteCloudBackup,
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside StoreProvider')
  return ctx
}
