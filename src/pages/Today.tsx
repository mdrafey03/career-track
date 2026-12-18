import { ArrowRight, Check, Flame, Plus } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { kindOf, LogDialog } from '@/components/LogDialog'
import { Button, Card, CardTitle, Empty, PageHeader, Progress, ScoreBadge, Stat } from '@/components/ui'
import { ROADMAP } from '@/data/roadmap'
import { appliedInWeek, dayKey, dueActions, fmtDay, hours, learnStreak, minutesOn, mondayOf, nextTasks, planProgress, planWeek } from '@/lib/core'
import { useHub } from '@/store/hub'

export function Today() {
  const doc = useHub((s) => s.doc)
  const update = useHub((s) => s.update)
  const [logOpen, setLogOpen] = useState(false)
  const today = dayKey()
  const { profile } = doc
  const week = planWeek(profile, today)
  const plan = ROADMAP[week - 1]
  const tasks = nextTasks(doc, today, 4)
  const progress = planProgress(doc)
  const learned = minutesOn(doc.log, today, ['learning', 'prep'])
  const streak = learnStreak(doc.log, today)
  const applied = appliedInWeek(doc.applications, mondayOf(today))
  const { due, rounds } = dueActions(doc.applications, today)
  const todays = doc.log.filter((e) => e.date === today)
  const topJobs = doc.jobs
    .filter((j) => !j.dismissed && j.score >= 4 && !doc.applications.some((a) => a.jobId === j.id))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)

  const tick = (topicId: string, taskId: string) =>
    update((d) => {
      const p = (d.topics[topicId] ??= { status: 'doing', confidence: 0, tasksDone: [] })
      if (!p.tasksDone.includes(taskId)) p.tasksDone.push(taskId)
      p.status = 'doing'
    })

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

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Learning today" value={hours(learned)} hint={`Goal ${profile.dailyLearnMinutes} min`}>
          <Progress value={learned / Math.max(1, profile.dailyLearnMinutes)} className="mt-2" />
        </Stat>
        <Stat label="Learning streak" value={<span className="inline-flex items-center gap-1">{streak}<Flame className="size-6 text-gold" /></span>} hint={streak ? 'days in a row' : 'Log a session to start one'} />
        <Stat label="Applied this week" value={`${applied} / ${profile.weeklyApplyTarget}`} hint={week < 3 ? 'Applying starts in week 3' : undefined}>
          <Progress value={applied / Math.max(1, profile.weeklyApplyTarget)} className="mt-2" />
        </Stat>
        <Stat label="Prep plan" value={`${Math.round(progress.pct * 100)}%`} hint={`${progress.done} of ${progress.total} tasks`}>
          <Progress value={progress.pct} className="mt-2" />
        </Stat>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.35fr_1fr]">
        <Card>
          <CardTitle action={<Link to="/plan" className="text-sm font-semibold text-primary">Full plan →</Link>}>Do this next</CardTitle>
          <p className="-mt-1 mb-3 text-sm text-muted-foreground">{plan.goal}</p>
          {tasks.length ? (
            <ul className="grid gap-2">
              {tasks.map((t) => (
                <li key={t.taskId} className="flex items-start gap-3 rounded-xl bg-muted p-3">
                  <button type="button" onClick={() => tick(t.topicId, t.taskId)} className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-lg border-2 border-primary/50 hover:bg-accent" aria-label={`Mark done: ${t.text}`}>
                    <Check className="size-3.5 opacity-0 hover:opacity-60" />
                  </button>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold">{t.text}</div>
                    <div className="text-xs text-muted-foreground">
                      Week {t.week} · {t.topicTitle}
                      {t.week < week && <span className="ml-1 font-semibold text-warning">· catch up</span>}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <Empty title="All caught up for this week">Take a mock interview, or get ahead on next week.</Empty>
          )}
          <div className="mt-3 rounded-xl border border-border p-3 text-sm">
            <span className="font-semibold">This week's job action: </span>
            {plan.jobAction}
          </div>
        </Card>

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
