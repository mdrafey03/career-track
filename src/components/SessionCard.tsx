import { Check, ExternalLink } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { type PlannedSession, SESSION_MINUTES } from '@/data/roadmap'
import { dayKey, fmtDay, nextSessions, sessionDate, sessionsBehind, toggleSession } from '@/lib/core'
import { useHub } from '@/store/hub'
import { Button, Card } from './ui'

/** The steps and links of one session, shown on Today and in the plan. */
export function SessionSteps({ session }: { session: PlannedSession }) {
  return (
    <>
      <ol className="grid gap-2">
        {session.steps.map((step) => {
          const [time, ...rest] = step.split(': ')
          return (
            <li key={step} className="flex items-start gap-3 text-sm">
              <span className="chip w-14 shrink-0 justify-center bg-accent text-primary">{time}</span>
              <span className="pt-0.5 first-letter:uppercase">{rest.join(': ')}</span>
            </li>
          )
        })}
      </ol>
      {(session.link || session.category) && (
        <div className="mt-3 flex flex-wrap gap-4 text-sm font-semibold text-primary">
          {session.link && (
            <a href={session.link.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:underline">
              {session.link.label} <ExternalLink className="size-3.5" />
            </a>
          )}
          {session.category && (
            <Link to={`/interview?topic=${encodeURIComponent(session.category)}`} className="hover:underline">
              Practice questions →
            </Link>
          )}
        </div>
      )}
    </>
  )
}

/** The one thing to do next: a single 45-minute session. */
export function SessionCard({ action }: { action?: ReactNode }) {
  const doc = useHub((s) => s.doc)
  const update = useHub((s) => s.update)
  const today = dayKey()
  const session = nextSessions(doc)[0]
  const doneToday = doc.log.some((e) => e.date === today && e.id.startsWith('plan-'))

  if (!session)
    return (
      <Card>
        <h2 className="text-xl font-extrabold">Plan finished. You are ready.</h2>
        <p className="mt-1 text-sm text-muted-foreground">Keep applying, and do one mock interview a week until you have an offer.</p>
      </Card>
    )

  const date = sessionDate(doc.profile, session)
  const behind = sessionsBehind(doc, today)
  const label = doneToday ? 'Done for today. Next session' : date > today ? `Next session · ${fmtDay(date, { weekday: 'long', day: 'numeric', month: 'short' })}` : 'Your next session'

  return (
    <Card>
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-semibold text-muted-foreground">{label} · {SESSION_MINUTES} min</span>
        {action}
      </div>
      <h2 className="mt-1 mb-4 text-xl font-extrabold">{session.title}</h2>
      <SessionSteps session={session} />
      <Button
        className="mt-5 w-full"
        onClick={() => {
          update((d) => toggleSession(d, session))
          toast.success(`Done. ${SESSION_MINUTES} minutes added to your log.`)
        }}
      >
        <Check /> Mark as done
      </Button>
      {behind > 0 && (
        <p className="mt-3 text-xs text-muted-foreground">
          {behind} {behind === 1 ? 'session' : 'sessions'} behind. Carry on from here, or catch up at the weekend.
        </p>
      )}
    </Card>
  )
}
