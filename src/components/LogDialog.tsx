import { useState } from 'react'
import { toast } from 'sonner'
import { ALL_SESSIONS } from '@/data/roadmap'
import { dayKey, uid } from '@/lib/core'
import type { LogEntry, LogKind } from '@/lib/types'
import { useHub } from '@/store/hub'
import { Button, Field, Input, Modal, Select, Textarea } from './ui'

export const KINDS: { id: LogKind; label: string; color: string; hint: string }[] = [
  { id: 'office', label: 'Office work', color: 'var(--work)', hint: 'What you did at work. Mark wins: they become CV bullets.' },
  { id: 'learning', label: 'Learning', color: 'var(--learn)', hint: 'A study session from the plan or elsewhere.' },
  { id: 'prep', label: 'Interview prep', color: 'var(--prep)', hint: 'Questions practised, stories written, mock interviews.' },
  { id: 'apply', label: 'Applying', color: 'var(--apply)', hint: 'Applications, CV tailoring, follow-ups.' },
  { id: 'network', label: 'Networking', color: 'var(--gold)', hint: 'Referrals, recruiter calls, LinkedIn messages.' },
]

export const kindOf = (k: LogKind) => KINDS.find((x) => x.id === k)!

export function blankEntry(kind: LogKind = 'learning'): LogEntry {
  return { id: uid(), date: dayKey(), kind, title: '', minutes: kind === 'office' ? 120 : 45, notes: '', win: false }
}

export function LogDialog({ open, onClose, initial }: { open: boolean; onClose: () => void; initial?: LogEntry }) {
  const update = useHub((s) => s.update)
  const [e, setE] = useState<LogEntry>(initial ?? blankEntry())
  const [lastInitial, setLastInitial] = useState(initial)
  if (initial !== lastInitial) {
    setLastInitial(initial)
    setE(initial ?? blankEntry())
  }
  const set = <K extends keyof LogEntry>(k: K, v: LogEntry[K]) => setE((x) => ({ ...x, [k]: v }))
  const isEdit = !!initial && useHub.getState().doc.log.some((x) => x.id === initial.id)

  const save = () => {
    if (!e.title.trim()) return toast.error('Add a short title')
    update((d) => {
      const i = d.log.findIndex((x) => x.id === e.id)
      if (i >= 0) d.log[i] = e
      else d.log.push(e)
    })
    toast.success('Logged')
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Edit entry' : 'Log work or learning'}
      footer={
        <>
          {isEdit && (
            <Button
              variant="danger"
              className="mr-auto"
              onClick={() => {
                update((d) => void (d.log = d.log.filter((x) => x.id !== e.id)))
                onClose()
              }}
            >
              Delete
            </Button>
          )}
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save}>Save</Button>
        </>
      }
    >
      <div className="grid gap-3">
        <div className="flex flex-wrap gap-1.5">
          {KINDS.map((k) => (
            <button
              key={k.id}
              type="button"
              onClick={() => set('kind', k.id)}
              className={`rounded-xl px-3 py-1.5 text-sm font-semibold ${e.kind === k.id ? 'text-white' : 'bg-muted'}`}
              style={e.kind === k.id ? { background: k.color } : undefined}
            >
              {k.label}
            </button>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">{kindOf(e.kind).hint}</p>
        <Field label="What">
          <Input data-autofocus value={e.title} onChange={(x) => set('title', x.target.value)} placeholder={e.kind === 'office' ? 'e.g. Wrote regression suite for release 4.2' : 'e.g. SQL window functions'} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Date">
            <Input type="date" value={e.date} onChange={(x) => set('date', x.target.value)} />
          </Field>
          <Field label="Minutes">
            <Input type="number" inputMode="numeric" min={0} step={5} value={e.minutes || ''} onChange={(x) => set('minutes', Number(x.target.value))} />
          </Field>
        </div>
        {(e.kind === 'learning' || e.kind === 'prep') && (
          <Field label="Plan session (optional)">
            <Select value={e.topicId ?? ''} onChange={(x) => set('topicId', x.target.value || undefined)}>
              <option value="">Not from the plan</option>
              {ALL_SESSIONS.map((t) => (
                <option key={t.id} value={t.id}>
                  Week {t.week} · {t.title}
                </option>
              ))}
            </Select>
          </Field>
        )}
        <Field label="Notes" hint={e.kind === 'office' ? 'Numbers help: time saved, bugs caught, people helped' : undefined}>
          <Textarea value={e.notes} onChange={(x) => set('notes', x.target.value)} rows={3} />
        </Field>
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input type="checkbox" className="size-4 accent-[var(--primary)]" checked={e.win} onChange={(x) => set('win', x.target.checked)} />
          A win worth putting on my CV
        </label>
      </div>
    </Modal>
  )
}
