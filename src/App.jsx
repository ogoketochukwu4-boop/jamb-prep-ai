import { lazy, Suspense, useState } from 'react'
import { StoreProvider, useStore } from './state/useStore.jsx'
import Header from './components/Header.jsx'
import Navigation from './components/Navigation.jsx'
import SettingsModal from './components/SettingsModal.jsx'
import AccountModal from './components/AccountModal.jsx'
import OnboardingModal from './screens/OnboardingModal.jsx'
import SubjectSelectorModal from './screens/SubjectSelectorModal.jsx'

const Dashboard = lazy(() => import('./screens/Dashboard.jsx'))
const SyllabusAssessment = lazy(() => import('./screens/SyllabusAssessment.jsx'))
const TopicLearningCentre = lazy(() => import('./screens/TopicLearningCentre.jsx'))
const PracticeHub = lazy(() => import('./screens/PracticeHub.jsx'))
const CBTMockExam = lazy(() => import('./screens/CBTMockExam.jsx'))
const StudyPlanner = lazy(() => import('./screens/StudyPlanner.jsx'))
const AnalyticsDashboard = lazy(() => import('./screens/AnalyticsDashboard.jsx'))
const AIDiagnostic = lazy(() => import('./screens/AIDiagnostic.jsx'))

function ScreenFallback() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <div className="flex items-center gap-2.5 text-sm text-slate-500">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-700 border-t-[#a7c4b4]" />
        Opening…
      </div>
    </div>
  )
}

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
  const [practiceTopicId, setPracticeTopicId] = useState(null)

  if (!ready) {
    return (
      <div className="flex min-h-dvh items-center justify-center px-6">
        <div className="flex items-center gap-3 text-sm text-slate-400">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-700 border-t-[#a7c4b4]" />
          Loading your JAMB preparation…
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="mx-auto mt-24 max-w-md px-5">
        <div className="space-y-2.5 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-5">
          <p className="text-sm font-semibold text-rose-300">Local storage is unavailable</p>
          <p className="text-sm text-slate-400">{String(error.message || error)}</p>
          <p className="text-sm text-slate-500">
            Use a normal browser window and allow local storage, then reload.
          </p>
        </div>
      </div>
    )
  }

  const openLesson = (topicId) => {
    setSelectedLessonTopicId(topicId)
    setCurrentView('learning')
  }

  const openPractice = (topicId = null) => {
    setPracticeTopicId(topicId)
    setCurrentView('practice')
  }

  return (
    <div className="flex min-h-dvh flex-col font-sans text-slate-100">
      <Header
        settings={settings}
        activeSubjects={activeSubjects}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenSubjectSelector={() => setSubjectSelectorOpen(true)}
        onOpenAccount={() => setAccountOpen(true)}
        authUser={authUser}
        cloudStatus={cloudStatus}
      />

      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-5 px-4 pb-24 pt-4 sm:px-6 md:gap-6 md:pb-10 md:pt-6 lg:px-8">
        <Navigation
          currentView={currentView}
          onViewChange={(viewId) => {
            if (viewId === 'learning') setSelectedLessonTopicId(null)
            if (viewId === 'practice') setPracticeTopicId(null)
            setCurrentView(viewId)
          }}
        />

        <main className="flex-1">
          <Suspense fallback={<ScreenFallback />}>
            {currentView === 'dashboard' && (
              <Dashboard
                onNavigate={setCurrentView}
                onOpenSubjectSelector={() => setSubjectSelectorOpen(true)}
                onOpenLesson={openLesson}
                onOpenPractice={openPractice}
              />
            )}

            {currentView === 'syllabus' && (
              <SyllabusAssessment onOpenTopicLesson={openLesson} />
            )}

            {currentView === 'learning' && (
              <TopicLearningCentre
                initialTopicId={selectedLessonTopicId}
                onOpenAccount={() => setAccountOpen(true)}
                onOpenPractice={openPractice}
              />
            )}

            {currentView === 'practice' && (
              <PracticeHub
                initialTopicId={practiceTopicId}
                onOpenLesson={openLesson}
                onOpenCbt={() => setCurrentView('cbt')}
              />
            )}

            {currentView === 'cbt' && (
              <CBTMockExam
                onNavigateToPlanner={() => setCurrentView('planner')}
                onNavigateToLearning={() => setCurrentView('learning')}
                onOpenPractice={() => openPractice()}
              />
            )}

            {currentView === 'planner' && (
              <StudyPlanner
                onOpenTopicLesson={openLesson}
                onOpenAccount={() => setAccountOpen(true)}
              />
            )}

            {currentView === 'analytics' && (
              <AnalyticsDashboard
                onNavigateToSyllabus={() => setCurrentView('syllabus')}
                onNavigateToCBT={() => setCurrentView('cbt')}
              />
            )}

            {currentView === 'analysis' && (
              <AIDiagnostic
                onNavigateToSyllabus={() => setCurrentView('syllabus')}
                onOpenLesson={openLesson}
                onOpenAccount={() => setAccountOpen(true)}
              />
            )}
          </Suspense>
        </main>
      </div>

      <OnboardingModal
        isOpen={!settings.onboarded || onboardingOpen}
        initialSettings={settings}
        onClose={() => setOnboardingOpen(false)}
        onComplete={(profileData) => {
          completeOnboarding(profileData)
          setOnboardingOpen(false)
        }}
      />

      <SubjectSelectorModal
        isOpen={subjectSelectorOpen}
        currentSubjectIds={settings.selectedSubjectIds}
        onClose={() => setSubjectSelectorOpen(false)}
        onSave={(newIds) => setSelectedSubjects(newIds)}
      />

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
    </StoreProvider>
  )
}
