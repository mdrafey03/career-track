import { useState } from 'react'
import { toast } from 'sonner'
import { Logo } from '@/components/AppShell'
import { ProfileForm } from '@/components/ProfileForm'
import { Button, Card } from '@/components/ui'
import { pickJson } from '@/lib/files'
import { readBackup } from '@/lib/importer'
import { useHub } from '@/store/hub'

export function Onboarding() {
  const doc = useHub((s) => s.doc)
  const replace = useHub((s) => s.replace)
  const update = useHub((s) => s.update)
  const [profile, setProfile] = useState(doc.profile)

  const restore = async () => {
    try {
      const data = await pickJson()
      if (!data) return
      const next = readBackup(data)
      replace({ ...next, profile: { ...next.profile, onboarded: true } })
      toast.success('Restored')
    } catch (e) {
      toast.error((e as Error).message)
    }
  }

  return (
    <div className="mx-auto max-w-3xl p-4 py-8">
      <div className="ambient" aria-hidden />
      <Logo />
      <h1 className="mt-8 text-3xl font-extrabold">Let's set up your switch</h1>
      <p className="mt-2 text-muted-foreground">
        A few facts about you. They stay on this device: nothing is sent anywhere. You can change all of it later in Settings.
      </p>
      <Card className="mt-6">
        <ProfileForm value={profile} onChange={setProfile} />
        <div className="mt-6 flex flex-wrap justify-between gap-2">
          <Button variant="outline" onClick={restore}>
            Restore a backup or profile file
          </Button>
          <Button onClick={() => update((d) => void (d.profile = { ...profile, onboarded: true }))}>Start my plan</Button>
        </div>
      </Card>
    </div>
  )
}
