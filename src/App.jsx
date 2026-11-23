import { useState } from 'react'
import { Analytics } from '@vercel/analytics/react'
import { StoreProvider, useStore } from './state/useStore.jsx'
import Header from './components/Header.jsx'
import Navigation from './components/Navigation.jsx'
import SettingsModal from './components/SettingsModal.jsx'
import AccountModal from './components/AccountModal.jsx'
import OnboardingModal from './screens/OnboardingModal.jsx'
import SubjectSelectorModal from './screens/SubjectSelectorModal.jsx'
import Dashboard from './screens/Dashboard.jsx'
import SyllabusAssessment from './screens/SyllabusAssessment.jsx'
import AIDiagnostic from './screens/AIDiagnostic.jsx'
import StudyPlanner from './screens/StudyPlanner.jsx'
import TopicLearningCentre from './screens/TopicLearningCentre.jsx'
import CBTMockExam from './screens/CBTMockExam.jsx'
import AnalyticsDashboard from './screens/AnalyticsDashboard.jsx'

function Shell() {
  const {
    ready,
    error,
    settings,
    currentView,
    setCurrentView,
    activeSubjects,
    updateSettings,
    setSelectedSubjects,
    completeOnboarding,
    resetAllAssessments,
    wipeEverything,
    cloudConfigured,
    authUser,
    cloudStatus,
    cloudError,
    lastSyncedAt,
    signIn,
    signUp,
    signInWithGoogle,
    signOut,
    syncNow,
    deleteCloudBackup,
  } = useStore()

  const [settingsOpen, setSettingsOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const [subjectSelectorOpen, setSubjectSelectorOpen] = useState(false)
  const [onboardingOpen, setOnboardingOpen] = useState(false)
  const [selectedLessonTopicId, setSelectedLessonTopicId] = useState(null)

  if (!ready) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-slate-950">
        <div className="flex items-center gap-3 text-xs text-slate-400">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-700 border-t-emerald-400" />
          Loading your personal JAMB preparation engine…
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="mx-auto mt-20 max-w-md px-4">
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-5 space-y-2">
          <p className="text-sm font-bold text-rose-300">Local Storage Initialization Error</p>
          <p className="text-xs text-slate-400">{String(error.message || error)}</p>
          <p className="text-xs text-slate-500">
            Please use a normal (non-incognito) browser window or allow local storage.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-dvh bg-[#0b1220] text-slate-100 flex flex-col font-sans">
      {/* Top Header */}
      <Header
        settings={settings}
        activeSubjects={activeSubjects}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenSubjectSelector={() => setSubjectSelectorOpen(true)}
        onOpenAccount={() => setAccountOpen(true)}
        authUser={authUser}
        cloudStatus={cloudStatus}
      />

      {/* Main Container */}
      <div className="flex-1 mx-auto max-w-6xl w-full px-4 sm:px-6 pt-4 pb-20 md:pb-8 flex flex-col gap-5">
        {/* Navigation Bar */}
        <Navigation
          currentView={currentView}
          onViewChange={(viewId) => {
            // Nav-bar entry starts fresh; deep links from syllabus/planner set
            // their topic explicitly before switching the view.
            if (viewId === 'learning') setSelectedLessonTopicId(null)
            setCurrentView(viewId)
          }}
        />

        {/* Dynamic Screen View */}
        <main className="flex-1">
          {currentView === 'dashboard' && (
            <Dashboard
              onNavigate={(v) => setCurrentView(v)}
              onOpenSubjectSelector={() => setSubjectSelectorOpen(true)}
            />
          )}

          {currentView === 'syllabus' && (
            <SyllabusAssessment
              onOpenTopicLesson={(topicId) => {
                setSelectedLessonTopicId(topicId)
                setCurrentView('learning')
              }}
            />
          )}

          {currentView === 'analysis' && (
            <AIDiagnostic
              onNavigateToSyllabus={() => setCurrentView('syllabus')}
              onOpenLesson={(topicId) => {
                setSelectedLessonTopicId(topicId)
                setCurrentView('learning')
              }}
              onOpenAccount={() => setAccountOpen(true)}
            />
          )}

          {currentView === 'planner' && (
            <StudyPlanner
              onOpenTopicLesson={(topicId) => {
                setSelectedLessonTopicId(topicId)
                setCurrentView('learning')
              }}
              onOpenAccount={() => setAccountOpen(true)}
            />
          )}

          {currentView === 'learning' && (
            <TopicLearningCentre
              initialTopicId={selectedLessonTopicId}
              onOpenAccount={() => setAccountOpen(true)}
            />
          )}

          {currentView === 'cbt' && (
            <CBTMockExam
              onNavigateToPlanner={() => setCurrentView('planner')}
              onNavigateToLearning={() => setCurrentView('learning')}
            />
          )}

          {currentView === 'analytics' && (
            <AnalyticsDashboard
              onNavigateToSyllabus={() => setCurrentView('syllabus')}
              onNavigateToCBT={() => setCurrentView('cbt')}
            />
          )}
        </main>
      </div>

      {/* Onboarding Walkthrough Modal (opens automatically if not yet onboarded) */}
      <OnboardingModal
        isOpen={!settings.onboarded || onboardingOpen}
        initialSettings={settings}
        onClose={() => setOnboardingOpen(false)}
        onComplete={(profileData) => {
          completeOnboarding(profileData)
          setOnboardingOpen(false)
        }}
      />

      {/* Four-Subject Selector Modal */}
      <SubjectSelectorModal
        isOpen={subjectSelectorOpen}
        currentSubjectIds={settings.selectedSubjectIds}
        onClose={() => setSubjectSelectorOpen(false)}
        onSave={(newIds) => setSelectedSubjects(newIds)}
      />

      {/* Account & Cloud Sync Modal */}
      <AccountModal
        open={accountOpen}
        onClose={() => setAccountOpen(false)}
        cloudConfigured={cloudConfigured}
        authUser={authUser}
        cloudStatus={cloudStatus}
        cloudError={cloudError}
        lastSyncedAt={lastSyncedAt}
        signInWithGoogle={signInWithGoogle}
        signOut={signOut}
        syncNow={syncNow}
        deleteCloudBackup={deleteCloudBackup}
      />

      {/* Settings & Profile Modal */}
      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        updateSettings={updateSettings}
        onOpenSubjectSelector={() => setSubjectSelectorOpen(true)}
        onResetAssessments={resetAllAssessments}
        onWipeEverything={wipeEverything}
      />
    </div>
  )
}

export default function App() {
  return (
    <StoreProvider>
      <Shell />
      <Analytics />
    </StoreProvider>
  )
}
