import { ChevronDown } from 'lucide-react'
import { SessionCard, SessionSteps } from '@/components/SessionCard'
import { cx, PageHeader, Progress } from '@/components/ui'
import { ALL_SESSIONS, ROADMAP, SESSION_MINUTES } from '@/data/roadmap'
import { fmtDay, planEnd, planProgress, planWeek, sessionDate, sessionDone, toggleSession } from '@/lib/core'
import { useHub } from '@/store/hub'

export function Plan() {
  const doc = useHub((s) => s.doc)
  const update = useHub((s) => s.update)
  const { done, total, pct } = planProgress(doc)
  const current = planWeek(doc.profile)

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Prep plan" sub={`${SESSION_MINUTES} minutes, Monday to Friday. Weekends free. Ready by ${fmtDay(planEnd(doc.profile), { day: 'numeric', month: 'long' })}.`} />
      <SessionCard />
      <div className="mt-5 mb-3 flex items-center gap-3 text-sm font-semibold">
        <Progress value={pct} className="flex-1" />
        {done} of {total} done
      </div>
      <div className="grid gap-2">
        {ROADMAP.map((w) => {
          const sessions = ALL_SESSIONS.filter((s) => s.week === w.n)
          const count = sessions.filter((s) => sessionDone(doc, s.id)).length
          return (
            <div key={w.n} className="glass rounded-2xl">
              <details name="plan-week" open={w.n === current} className="group/week">
                <summary className="flex cursor-pointer list-none items-center gap-3 p-4">
                  <div className="min-w-0 flex-1">
                    <div className="font-bold">
                      Week {w.n}: {w.theme}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {fmtDay(sessionDate(doc.profile, sessions[0]))} – {fmtDay(sessionDate(doc.profile, sessions[4]))} · {count} of 5 done
                    </div>
                  </div>
                  <ChevronDown className="size-5 shrink-0 transition group-open/week:rotate-180" />
                </summary>
                <div className="border-t border-border px-4 py-3">
                  <p className="mb-2 text-sm text-muted-foreground">{w.goal}</p>
                  <ul>
                    {sessions.map((s) => {
                      const ticked = sessionDone(doc, s.id)
                      return (
                        <li key={s.id} className="flex items-start gap-3 border-t border-border py-3 first:border-0">
                          <input type="checkbox" className="mt-0.5 size-5 shrink-0 accent-[var(--primary)]" checked={ticked} onChange={() => update((d) => toggleSession(d, s))} aria-label={`Done: ${s.title}`} />
                          <details className="min-w-0 flex-1">
                            <summary className="flex cursor-pointer list-none justify-between gap-3 text-sm font-semibold">
                              <span className={cx(ticked && 'text-muted-foreground line-through')}>{s.title}</span>
                              <span className="shrink-0 text-xs font-normal text-muted-foreground">{fmtDay(sessionDate(doc.profile, s), { weekday: 'short', day: 'numeric', month: 'short' })}</span>
                            </summary>
                            <div className="pt-3">
                              <SessionSteps session={s} />
                            </div>
                          </details>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              </details>
            </div>
          )
        })}
      </div>
    </div>
  )
}
