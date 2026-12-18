import { CheckCircle2, ChevronDown, ExternalLink } from 'lucide-react'
import { useState } from 'react'
import { Card, cx, PageHeader, Progress, Rating } from '@/components/ui'
import { type Topic, ROADMAP } from '@/data/roadmap'
import { addDays, dayKey, fmtDay, planProgress, planWeek, topicDone } from '@/lib/core'
import { useHub } from '@/store/hub'

export function Plan() {
  const doc = useHub((s) => s.doc)
  const current = planWeek(doc.profile, dayKey())
  const [open, setOpen] = useState<number>(current)
  const prog = planProgress(doc)

  return (
    <>
      <PageHeader
        title="Prep plan"
        sub="12 weeks from QA lead to a top-company QA Lead / Senior SDET role. About an hour on weekdays, 2–3 hours on weekends. Applying starts in week 3."
      />
      <Card className="mb-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="font-semibold">
            {prog.done} of {prog.total} tasks done · you are in week {current}
          </span>
          <span className="text-muted-foreground">Started {fmtDay(doc.profile.planStart, { day: 'numeric', month: 'short', year: 'numeric' })} (change in Settings)</span>
        </div>
        <Progress value={prog.pct} className="mt-2" />
      </Card>

      <div className="grid gap-3">
        {ROADMAP.map((w) => {
          const doneW = w.topics.reduce((n, t) => n + topicDone(doc, t.id), 0) / w.topics.length
          const isOpen = open === w.n
          const start = addDays(doc.profile.planStart, (w.n - 1) * 7)
          return (
            <Card key={w.n} className={cx('p-0 md:p-0', w.n === current && 'ring-2 ring-primary/50')}>
              <button type="button" onClick={() => setOpen(isOpen ? 0 : w.n)} className="flex w-full items-center gap-3 p-4 text-left md:p-5" aria-expanded={isOpen}>
                <div className={cx('grid size-11 shrink-0 place-items-center rounded-xl font-display text-sm font-extrabold', doneW >= 1 ? 'bg-success text-white' : w.n === current ? 'bg-brand-gradient text-white' : 'bg-muted')}>
                  {doneW >= 1 ? <CheckCircle2 className="size-5" /> : `W${w.n}`}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-bold">
                    {w.theme}
                    {w.n === current && <span className="chip ml-2 bg-accent text-primary">This week</span>}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {fmtDay(start)} – {fmtDay(addDays(start, 6))} · {Math.round(doneW * 100)}% done
                  </div>
                </div>
                <ChevronDown className={cx('size-5 shrink-0 transition', isOpen && 'rotate-180')} />
              </button>
              {isOpen && (
                <div className="grid gap-4 border-t border-border p-4 md:p-5">
                  <p className="text-sm">
                    <span className="font-semibold">Goal: </span>
                    {w.goal}
                  </p>
                  {w.topics.map((t) => (
                    <TopicBlock key={t.id} topic={t} />
                  ))}
                  <div className="rounded-xl bg-apply/10 p-3 text-sm">
                    <span className="font-semibold">Job action: </span>
                    {w.jobAction}
                  </div>
                </div>
              )}
            </Card>
          )
        })}
      </div>
    </>
  )
}

function TopicBlock({ topic }: { topic: Topic }) {
  const p = useHub((s) => s.doc.topics[topic.id])
  const update = useHub((s) => s.update)
  const done = p?.tasksDone ?? []
  const toggle = (id: string) =>
    update((d) => {
      const tp = (d.topics[topic.id] ??= { status: 'todo', confidence: 0, tasksDone: [] })
      tp.tasksDone = tp.tasksDone.includes(id) ? tp.tasksDone.filter((x) => x !== id) : [...tp.tasksDone, id]
      tp.status = tp.tasksDone.length === 0 ? 'todo' : tp.tasksDone.length >= topic.tasks.length ? 'done' : 'doing'
    })
  return (
    <div className="rounded-2xl bg-muted p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h4 className="font-bold">{topic.title}</h4>
          <p className="text-xs text-muted-foreground">{topic.why}</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          Confidence
          <Rating label={`Confidence in ${topic.title}`} value={p?.confidence || undefined} onChange={(v) => update((d) => void ((d.topics[topic.id] ??= { status: 'todo', confidence: 0, tasksDone: [] }).confidence = v ?? 0))} />
        </div>
      </div>
      <ul className="mt-3 grid gap-1.5">
        {topic.tasks.map((task) => (
          <li key={task.id}>
            <label className="flex cursor-pointer items-start gap-2.5 rounded-lg p-1.5 text-sm hover:bg-card">
              <input type="checkbox" className="mt-0.5 size-4 shrink-0 accent-[var(--primary)]" checked={done.includes(task.id)} onChange={() => toggle(task.id)} />
              <span className={cx(done.includes(task.id) && 'text-muted-foreground line-through')}>{task.text}</span>
            </label>
          </li>
        ))}
      </ul>
      <div className="mt-3 flex flex-wrap gap-2">
        {topic.resources.map((r) => (
          <a key={r.url} href={r.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-lg bg-card px-2.5 py-1 text-xs font-semibold text-primary hover:underline">
            {r.label} <ExternalLink className="size-3" />
          </a>
        ))}
      </div>
    </div>
  )
}
