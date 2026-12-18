import { ChevronLeft, ChevronRight, ExternalLink, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { Button, cx, Field, Input, Modal, PageHeader, Select, Stat, Textarea } from '@/components/ui'
import { dayKey, fmtDay, newApplication, STAGES, uid } from '@/lib/core'
import type { Application, Round, Stage } from '@/lib/types'
import { useHub } from '@/store/hub'

const OUTCOMES: Record<Application['outcome'], string> = {
  '': '—',
  'offer-accepted': 'Offer accepted',
  'offer-declined': 'Offer declined',
  rejected: 'Rejected',
  withdrew: 'Withdrew',
  'no-response': 'No response',
}

export function Applications() {
  const apps = useHub((s) => s.doc.applications)
  const update = useHub((s) => s.update)
  const [editing, setEditing] = useState<Application | null>(null)
  const today = dayKey()

  const move = (a: Application, dir: 1 | -1) =>
    update((d) => {
      const x = d.applications.find((y) => y.id === a.id)!
      const i = STAGES.findIndex((s) => s.id === x.stage)
      const next = STAGES[Math.min(STAGES.length - 1, Math.max(0, i + dir))].id
      x.stage = next
      x.updatedOn = today
      if (next === 'applied' && !x.appliedOn) {
        x.appliedOn = today
        if (!x.nextActionOn) {
          x.nextAction = 'Follow up'
          const f = new Date()
          f.setDate(f.getDate() + 7)
          x.nextActionOn = dayKey(f)
        }
      }
    })

  const sent = apps.filter((a) => a.appliedOn).length
  const responded = apps.filter((a) => a.appliedOn && ['screening', 'interview', 'offer'].includes(a.stage) || a.rounds.length > 0).length
  const interviews = apps.filter((a) => a.stage === 'interview').length
  const offers = apps.filter((a) => a.stage === 'offer' || a.outcome.startsWith('offer')).length

  return (
    <>
      <PageHeader
        title="Applications"
        sub="Every application from saved to outcome. Move cards with the arrows; open one to add interview rounds and follow-ups."
        actions={
          <Button onClick={() => setEditing(newApplication({}))}>
            <Plus /> Add application
          </Button>
        }
      />
      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Applied" value={sent} />
        <Stat label="Response rate" value={sent ? `${Math.round((responded / sent) * 100)}%` : '–'} hint="Screening or further" />
        <Stat label="In interviews" value={interviews} />
        <Stat label="Offers" value={offers} />
      </div>
      <div className="-mx-3 overflow-x-auto px-3 pb-2">
        <div className="grid min-w-[1050px] grid-cols-6 gap-3">
          {STAGES.map((s) => {
            const col = apps.filter((a) => a.stage === s.id).sort((a, b) => b.updatedOn.localeCompare(a.updatedOn))
            return (
              <div key={s.id} className="min-h-72 rounded-2xl border border-border bg-card/50 p-2">
                <div className="flex items-center justify-between px-2 py-1.5 text-sm font-bold">
                  {s.label}
                  <span className="text-muted-foreground">{col.length}</span>
                </div>
                <div className="grid gap-2">
                  {col.map((a) => {
                    const overdue = a.nextActionOn && a.nextActionOn <= today && a.stage !== 'closed'
                    return (
                      <div key={a.id} className="glass rounded-xl p-2.5 text-sm">
                        <button type="button" className="w-full text-left" onClick={() => setEditing(a)}>
                          <div className="font-bold">{a.company}</div>
                          <div className="text-xs text-muted-foreground">{a.role}</div>
                          {a.appliedOn && <div className="mt-1 text-[11px] text-muted-foreground">Applied {fmtDay(a.appliedOn)}</div>}
                          {a.nextAction && a.stage !== 'closed' && (
                            <div className={cx('mt-1 text-[11px] font-semibold', overdue ? 'text-apply' : 'text-muted-foreground')}>
                              {overdue ? '⚑ ' : ''}
                              {a.nextAction} {a.nextActionOn && `· ${fmtDay(a.nextActionOn)}`}
                            </div>
                          )}
                          {a.stage === 'closed' && a.outcome && <div className="mt-1 text-[11px] font-semibold">{OUTCOMES[a.outcome]}</div>}
                        </button>
                        <div className="mt-2 flex justify-between">
                          <button type="button" aria-label="Move back" disabled={s.id === 'saved'} onClick={() => move(a, -1)} className="rounded-md p-1 hover:bg-accent disabled:opacity-30">
                            <ChevronLeft className="size-4" />
                          </button>
                          <button type="button" aria-label="Move forward" disabled={s.id === 'closed'} onClick={() => move(a, 1)} className="rounded-md p-1 hover:bg-accent disabled:opacity-30">
                            <ChevronRight className="size-4" />
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      </div>
      {editing && <AppDialog app={editing} onClose={() => setEditing(null)} />}
    </>
  )
}

function AppDialog({ app, onClose }: { app: Application; onClose: () => void }) {
  const update = useHub((s) => s.update)
  const exists = useHub((s) => s.doc.applications.some((x) => x.id === app.id))
  const [a, setA] = useState(app)
  const set = <K extends keyof Application>(k: K, v: Application[K]) => setA((x) => ({ ...x, [k]: v }))
  const setRound = (id: string, patch: Partial<Round>) => set('rounds', a.rounds.map((r) => (r.id === id ? { ...r, ...patch } : r)))
  const save = () => {
    if (!a.company.trim()) return toast.error('Add the company')
    update((d) => {
      const i = d.applications.findIndex((x) => x.id === a.id)
      const next = { ...a, updatedOn: dayKey() }
      if (i >= 0) d.applications[i] = next
      else d.applications.push(next)
    })
    onClose()
  }
  return (
    <Modal
      open
      wide
      onClose={onClose}
      title={exists ? `${a.company} · ${a.role}` : 'Add application'}
      footer={
        <>
          {exists && (
            <Button variant="danger" className="mr-auto" onClick={() => { update((d) => void (d.applications = d.applications.filter((x) => x.id !== a.id))); onClose() }}>
              Delete
            </Button>
          )}
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={save}>Save</Button>
        </>
      }
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Company"><Input data-autofocus={exists ? undefined : true} value={a.company} onChange={(e) => set('company', e.target.value)} /></Field>
        <Field label="Role"><Input value={a.role} onChange={(e) => set('role', e.target.value)} /></Field>
        <Field label="Stage">
          <Select value={a.stage} onChange={(e) => set('stage', e.target.value as Stage)}>
            {STAGES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </Select>
        </Field>
        <Field label="Applied on"><Input type="date" value={a.appliedOn} onChange={(e) => set('appliedOn', e.target.value)} /></Field>
        <Field label="Next action"><Input value={a.nextAction} onChange={(e) => set('nextAction', e.target.value)} placeholder="Follow up with recruiter" /></Field>
        <Field label="Due"><Input type="date" value={a.nextActionOn} onChange={(e) => set('nextActionOn', e.target.value)} /></Field>
        <Field label="Outcome">
          <Select value={a.outcome} onChange={(e) => set('outcome', e.target.value as Application['outcome'])}>
            {Object.entries(OUTCOMES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </Select>
        </Field>
        <Field label="CTC offered"><Input value={a.ctcOffered} onChange={(e) => set('ctcOffered', e.target.value)} /></Field>
        <Field label="Job link" className="sm:col-span-2">
          <div className="flex gap-2">
            <Input value={a.url} onChange={(e) => set('url', e.target.value)} placeholder="https://" />
            {a.url && <a href={a.url} target="_blank" rel="noreferrer" className="glass grid shrink-0 place-items-center rounded-xl px-3" aria-label="Open link"><ExternalLink className="size-4" /></a>}
          </div>
        </Field>
      </div>
      <div className="mt-5">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="font-bold">Interview rounds</h3>
          <Button size="sm" variant="outline" onClick={() => set('rounds', [...a.rounds, { id: uid(), name: `Round ${a.rounds.length + 1}`, date: dayKey(), result: 'waiting', notes: '' }])}>
            <Plus /> Add round
          </Button>
        </div>
        {a.rounds.length === 0 && <p className="text-sm text-muted-foreground">None yet.</p>}
        <div className="grid gap-2">
          {a.rounds.map((r) => (
            <div key={r.id} className="grid gap-2 rounded-xl bg-muted p-3 sm:grid-cols-[1fr_150px_130px_auto]">
              <Input value={r.name} onChange={(e) => setRound(r.id, { name: e.target.value })} aria-label="Round name" />
              <Input type="date" value={r.date} onChange={(e) => setRound(r.id, { date: e.target.value })} aria-label="Date" />
              <Select value={r.result} onChange={(e) => setRound(r.id, { result: e.target.value as Round['result'] })} aria-label="Result">
                <option value="waiting">Upcoming / waiting</option><option value="passed">Passed</option><option value="failed">Not selected</option>
              </Select>
              <button type="button" aria-label="Remove round" onClick={() => set('rounds', a.rounds.filter((x) => x.id !== r.id))} className="grid place-items-center rounded-lg px-2 hover:bg-card">
                <Trash2 className="size-4" />
              </button>
              <Textarea className="min-h-14 sm:col-span-4" value={r.notes} onChange={(e) => setRound(r.id, { notes: e.target.value })} placeholder="Questions asked, what went well, what to improve" />
            </div>
          ))}
        </div>
      </div>
      <Field label="Notes" className="mt-4"><Textarea value={a.notes} onChange={(e) => set('notes', e.target.value)} placeholder="Referral, recruiter name, salary discussion…" /></Field>
    </Modal>
  )
}
