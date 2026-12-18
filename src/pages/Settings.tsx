import { Download, FileUp, Moon, Sun, SunMoon } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { ProfileForm } from '@/components/ProfileForm'
import { Button, Card, CardTitle, Modal, PageHeader } from '@/components/ui'
import { dayKey, emptyDoc } from '@/lib/core'
import { downloadJson, pickJson } from '@/lib/files'
import { makeBackup, readBackup } from '@/lib/importer'
import { useHub } from '@/store/hub'

type Theme = 'light' | 'dark' | 'system'

function applyTheme(t: Theme) {
  localStorage.setItem('careertrack-theme', t)
  const dark = t === 'dark' || (t === 'system' && matchMedia('(prefers-color-scheme: dark)').matches)
  document.documentElement.classList.toggle('dark', dark)
  document.documentElement.style.colorScheme = dark ? 'dark' : 'light'
}

export function SettingsPage() {
  const doc = useHub((s) => s.doc)
  const update = useHub((s) => s.update)
  const replace = useHub((s) => s.replace)
  const [theme, setTheme] = useState<Theme>((localStorage.getItem('careertrack-theme') as Theme) || 'system')
  const [confirmReset, setConfirmReset] = useState(false)

  const restore = async () => {
    try {
      const data = await pickJson()
      if (!data) return
      replace({ ...readBackup(data), profile: { ...readBackup(data).profile, onboarded: true } })
      toast.success('Restored from backup')
    } catch (e) {
      toast.error((e as Error).message)
    }
  }

  return (
    <>
      <PageHeader title="Settings" sub="Everything is saved on this device only. Download a backup now and then." />
      <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
        <Card>
          <CardTitle>Your profile</CardTitle>
          <ProfileForm value={doc.profile} onChange={(p) => update((d) => void (d.profile = p))} />
        </Card>
        <div className="grid content-start gap-4">
          <Card>
            <CardTitle>Appearance</CardTitle>
            <div className="flex gap-2">
              {([['light', Sun, 'Light'], ['dark', Moon, 'Dark'], ['system', SunMoon, 'Auto']] as const).map(([t, Icon, label]) => (
                <Button key={t} variant={theme === t ? 'primary' : 'outline'} onClick={() => { setTheme(t); applyTheme(t) }}>
                  <Icon /> {label}
                </Button>
              ))}
            </div>
          </Card>
          <Card>
            <CardTitle>Backup</CardTitle>
            <p className="mb-3 text-sm text-muted-foreground">A backup holds your profile, plan progress, jobs, applications and log. Use it to move to another phone or laptop.</p>
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => downloadJson(`career-track-backup-${dayKey()}.json`, makeBackup(doc))}><Download /> Download backup</Button>
              <Button variant="outline" onClick={restore}><FileUp /> Restore</Button>
            </div>
          </Card>
          <Card>
            <CardTitle>Start over</CardTitle>
            <p className="mb-3 text-sm text-muted-foreground">Clears everything on this device. Download a backup first.</p>
            <Button variant="danger" onClick={() => setConfirmReset(true)}>Erase all data</Button>
          </Card>
          <p className="px-1 text-xs text-muted-foreground">Version built {new Date(__BUILD_TIME__).toLocaleString('en-IN')}</p>
        </div>
      </div>
      <Modal
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title="Erase all data?"
        footer={
          <>
            <Button variant="outline" onClick={() => setConfirmReset(false)}>Cancel</Button>
            <Button variant="danger" onClick={() => { replace(emptyDoc()); setConfirmReset(false) }}>Erase</Button>
          </>
        }
      >
        <p className="text-sm">Your profile, plan progress, jobs, applications, stories and log on this device will be deleted. This can't be undone without a backup.</p>
      </Modal>
    </>
  )
}
