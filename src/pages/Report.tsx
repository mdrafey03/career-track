import { ChevronLeft, ChevronRight, Printer } from 'lucide-react'
import { useState } from 'react'
import { Button, Card, CardTitle, PageHeader, Stat } from '@/components/ui'
import { ALL_TOPICS, ROADMAP } from '@/data/roadmap'
import { addDays, dayKey, fmtDay, hours, mondayOf, nextTasks, planWeek } from '@/lib/core'
import { useHub } from '@/store/hub'

export function Report() {
  const doc = useHub((s) => s.doc)
  const [week, setWeek] = useState(mondayOf(dayKey()))
  const end = addDays(week, 7)
  const inWeek = (d: string) => d >= week && d < end
  const log = doc.log.filter((e) => inWeek(e.date))
  const min = (kinds: string[]) => log.filter((e) => kinds.includes(e.kind)).reduce((n, e) => n + e.minutes, 0)
  const applied = doc.applications.filter((a) => a.appliedOn && inWeek(a.appliedOn))
  const rounds = doc.applications.flatMap((a) => a.rounds.filter((r) => inWeek(r.date)).map((r) => ({ a, r })))
  const wins = log.filter((e) => e.win)
  const mocks = doc.mocks.filter((m) => inWeek(m.date))
  const topicsTouched = [...new Set(log.map((e) => e.topicId).filter(Boolean))].map((id) => ALL_TOPICS.find((t) => t.id === id)?.title).filter(Boolean)
  const nextWeek = planWeek(doc.profile, end)
  const upcoming = nextTasks(doc, end, 4)
  const followUps = doc.applications.filter((a) => a.stage !== 'closed' && a.nextActionOn && a.nextActionOn < addDays(end, 7))

  return (
    <>
      <PageHeader
        title="Weekly report"
        sub={`${fmtDay(week, { day: 'numeric', month: 'short' })} – ${fmtDay(addDays(week, 6), { day: 'numeric', month: 'short', year: 'numeric' })}`}
        actions={
          <div className="no-print flex gap-2">
            <Button variant="outline" size="sm" aria-label="Previous week" onClick={() => setWeek(addDays(week, -7))}><ChevronLeft /></Button>
            <Button variant="outline" size="sm" aria-label="Next week" onClick={() => setWeek(addDays(week, 7))}><ChevronRight /></Button>
            <Button size="sm" onClick={() => print()}><Printer /> Print / PDF</Button>
          </div>
        }
      />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Learning + prep" value={hours(min(['learning', 'prep']))} hint={`Goal ${hours(doc.profile.dailyLearnMinutes * 7)}`} />
        <Stat label="Applications" value={`${applied.length} / ${doc.profile.weeklyApplyTarget}`} />
        <Stat label="Interview rounds" value={rounds.length} />
        <Stat label="CV wins at work" value={wins.length} />
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <Card>
          <CardTitle>What happened</CardTitle>
          <ul className="grid gap-1.5 text-sm">
            <li>Office work logged: <b>{hours(min(['office']))}</b></li>
            <li>Topics studied: {topicsTouched.length ? topicsTouched.join(', ') : <span className="text-muted-foreground">none linked to the plan</span>}</li>
            <li>Mock interviews: {mocks.length ? mocks.map((m) => `${m.kind} ${m.score}/5`).join(', ') : 'none'}</li>
            {applied.map((a) => <li key={a.id}>Applied: <b>{a.company}</b> · {a.role}</li>)}
            {rounds.map(({ a, r }) => <li key={r.id}>Interview: <b>{a.company}</b> · {r.name} ({r.result || 'waiting'})</li>)}
            {wins.map((w) => <li key={w.id}>Win: {w.title}</li>)}
          </ul>
        </Card>
        <Card>
          <CardTitle>Next week's focus · plan week {nextWeek}: {ROADMAP[nextWeek - 1].theme}</CardTitle>
          <ol className="grid list-decimal gap-1.5 pl-5 text-sm">
            {upcoming.map((t) => <li key={t.taskId}>{t.text}</li>)}
            <li>{ROADMAP[nextWeek - 1].jobAction}</li>
            {followUps.map((a) => <li key={a.id}>{a.nextAction || 'Follow up'}: {a.company}</li>)}
          </ol>
        </Card>
      </div>
    </>
  )
}
