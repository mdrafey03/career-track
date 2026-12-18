import { useEffect } from 'react'
import { HashRouter, Navigate, Route, Routes } from 'react-router'
import { Toaster } from 'sonner'
import { AppShell } from './components/AppShell'
import { Applications } from './pages/Applications'
import { Companies } from './pages/Companies'
import { Interview } from './pages/Interview'
import { Jobs } from './pages/Jobs'
import { Log } from './pages/Log'
import { Onboarding } from './pages/Onboarding'
import { Plan } from './pages/Plan'
import { Report } from './pages/Report'
import { Resume } from './pages/Resume'
import { SettingsPage } from './pages/Settings'
import { Today } from './pages/Today'
import { useHub } from './store/hub'

export function App() {
  const ready = useHub((s) => s.ready)
  const onboarded = useHub((s) => s.doc.profile.onboarded)
  const load = useHub((s) => s.load)
  useEffect(() => void load(), [load])

  if (!ready) return <div className="grid min-h-dvh place-items-center text-muted-foreground">Loading…</div>

  return (
    <HashRouter>
      <Toaster position="top-center" richColors />
      {!onboarded ? (
        <Onboarding />
      ) : (
        <AppShell>
          <Routes>
            <Route path="/" element={<Today />} />
            <Route path="/plan" element={<Plan />} />
            <Route path="/log" element={<Log />} />
            <Route path="/resume" element={<Resume />} />
            <Route path="/companies" element={<Companies />} />
            <Route path="/jobs" element={<Jobs />} />
            <Route path="/applications" element={<Applications />} />
            <Route path="/interview" element={<Interview />} />
            <Route path="/report" element={<Report />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppShell>
      )}
    </HashRouter>
  )
}
