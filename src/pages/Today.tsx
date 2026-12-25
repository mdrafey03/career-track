import { ArrowRight, Flame, Plus } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { kindOf, LogDialog } from '@/components/LogDialog'
import { SessionCard } from '@/components/SessionCard'
import { Button, Card, CardTitle, PageHeader, Progress, ScoreBadge, Stat } from '@/components/ui'
import { APPLY_FROM_WEEK, ROADMAP } from '@/data/roadmap'
import { appliedInWeek, dayKey, dueActions, fmtDay, hours, learnStreak, minutesOn, mondayOf, planProgress, planWeek, PREP_KINDS } from '@/lib/core'
import { useHub } from '@/store/hub'

export function Today() {
  const doc = useHub((s) => s.doc)
  const [logOpen, setLogOpen] = useState(false)
  const today = dayKey()
  const { profile } = doc
  const week = planWeek(profile, today)
  const plan = ROADMAP[week - 1]
  const progress = planProgress(doc)
  const learned = minutesOn(doc.log, today, PREP_KINDS)
  const streak = learnStreak(doc.log, today)
  const applied = appliedInWeek(doc.applications, mondayOf(today))
  const { due, rounds } = dueActions(doc.applications, today)
  const todays = doc.log.filter((e) => e.date === today)
  const topJobs = doc.jobs
    .filter((j) => !j.dismissed && j.score >= 4 && !doc.applications.some((a) => a.jobId === j.id))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)

  return (
    <>
      <PageHeader
        title={`${greeting()}${profile.name ? `, ${profile.name}` : ''}`}
        sub={`${fmtDay(today, { weekday: 'long', day: 'numeric', month: 'long' })} · Plan week ${week} of ${ROADMAP.length}: ${plan.theme}`}
        actions={
          <Button onClick={() => setLogOpen(true)}>
            <Plus /> Log work or learning
          </Button>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[1.35fr_1fr]">
        <SessionCard action={<Link to="/plan" className="shrink-0 text-sm font-semibold text-primary">Full plan →</Link>} />

        <div className="grid content-start gap-4">
          <Card>
            <CardTitle>Coming up</CardTitle>
            {rounds.length === 0 && due.length === 0 && <p className="text-sm text-muted-foreground">No interviews or follow-ups due. Add them on the Applications board.</p>}
            <ul className="grid gap-2">
              {rounds.slice(0, 3).map(({ app, round }) => (
                <li key={round.id} className="flex items-center justify-between gap-2 rounded-xl bg-prep/10 p-3 text-sm">
                  <div>
                    <div className="font-semibold">{app.company} · {round.name || 'Interview'}</div>
                    <div className="text-xs text-muted-foreground">{app.role}</div>
                  </div>
                  <div className="text-right text-xs font-bold">{fmtDay(round.date, { weekday: 'short', day: 'numeric', month: 'short' })}</div>
                </li>
              ))}
              {due.slice(0, 3).map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-2 rounded-xl bg-apply/10 p-3 text-sm">
                  <div>
                    <div className="font-semibold">{a.company}: {a.nextAction || 'Follow up'}</div>
                    <div className="text-xs text-muted-foreground">{a.role}</div>
                  </div>
                  <div className="text-xs font-bold text-apply">{a.nextActionOn < today ? 'Overdue' : 'Today'}</div>
                </li>
              ))}
            </ul>
          </Card>
          <Card>
            <CardTitle action={<button type="button" className="text-sm font-semibold text-primary" onClick={() => setLogOpen(true)}>+ Add</button>}>Today's log</CardTitle>
            {todays.length ? (
              <ul className="grid gap-2">
                {todays.map((e) => (
                  <li key={e.id} className="flex items-center gap-3 text-sm">
                    <span className="size-2.5 shrink-0 rounded-full" style={{ background: kindOf(e.kind).color }} />
                    <span className="min-w-0 flex-1 truncate font-semibold">{e.title}</span>
                    {e.win && <span className="chip bg-gold/15 text-gold">CV win</span>}
                    <span className="text-xs text-muted-foreground">{hours(e.minutes)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">Nothing yet. Log your office work and today's study session.</p>
            )}
          </Card>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Prep today" value={hours(learned)} hint={`Goal ${profile.dailyLearnMinutes} min`}>
          <Progress value={learned / Math.max(1, profile.dailyLearnMinutes)} className="mt-2" />
        </Stat>
        <Stat label="Prep streak" value={<span className="inline-flex items-center gap-1">{streak}<Flame className="size-6 text-gold" /></span>} hint={streak ? 'weekdays in a row' : 'Finish a session to start one'} />
        <Stat label="Applied this week" value={`${applied} / ${profile.weeklyApplyTarget}`} hint={week < APPLY_FROM_WEEK ? `Starts in week ${APPLY_FROM_WEEK}` : undefined}>
          <Progress value={applied / Math.max(1, profile.weeklyApplyTarget)} className="mt-2" />
        </Stat>
        <Stat label="Prep plan" value={`${Math.round(progress.pct * 100)}%`} hint={`${progress.done} of ${progress.total} sessions`}>
          <Progress value={progress.pct} className="mt-2" />
        </Stat>
      </div>

      <Card className="mt-4">
        <CardTitle action={<Link to="/jobs" className="inline-flex items-center gap-1 text-sm font-semibold text-primary">All jobs <ArrowRight className="size-4" /></Link>}>Best open matches</CardTitle>
        {topJobs.length ? (
          <ul className="grid gap-2 md:grid-cols-3">
            {topJobs.map((j) => (
              <li key={j.id} className="flex items-center gap-3 rounded-xl bg-muted p-3">
                <ScoreBadge score={j.score} size="sm" />
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold">{j.title}</div>
                  <div className="truncate text-xs text-muted-foreground">{j.company} · {j.location}</div>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">No scored jobs yet. Add one on the Jobs page, or run a Career Ops scan and import it.</p>
        )}
      </Card>
      <LogDialog open={logOpen} onClose={() => setLogOpen(false)} />
    </>
  )
}

function greeting() {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
}
