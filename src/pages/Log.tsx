import { ChevronLeft, ChevronRight, Plus, Trophy } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { blankEntry, KINDS, kindOf, LogDialog } from '@/components/LogDialog'
import { Button, Card, CardTitle, cx, Empty, PageHeader } from '@/components/ui'
import { addDays, dayKey, fmtDay, hours, learnStreak, mondayOf } from '@/lib/core'
import type { LogEntry } from '@/lib/types'
import { useHub } from '@/store/hub'

export function Log() {
  const log = useHub((s) => s.doc.log)
  const [week, setWeek] = useState(mondayOf(dayKey()))
  const [editing, setEditing] = useState<LogEntry | undefined>()
  const [open, setOpen] = useState(false)
  const days = Array.from({ length: 7 }, (_, i) => addDays(week, i))
  const inWeek = log.filter((e) => e.date >= week && e.date < addDays(week, 7))

  const chart = days.map((d) => {
    const row: Record<string, number | string> = { day: fmtDay(d, { weekday: 'short' }) }
    for (const k of KINDS) row[k.id] = Math.round((log.filter((e) => e.date === d && e.kind === k.id).reduce((n, e) => n + e.minutes, 0) / 60) * 10) / 10
    return row
  })
  const totals = KINDS.map((k) => ({ ...k, min: inWeek.filter((e) => e.kind === k.id).reduce((n, e) => n + e.minutes, 0) }))
  const wins = useMemo(() => [...log].filter((e) => e.win).sort((a, b) => b.date.localeCompare(a.date)), [log])
  const heat = Array.from({ length: 28 }, (_, i) => addDays(dayKey(), i - 27))

  const edit = (e?: LogEntry) => {
    setEditing(e ?? blankEntry())
    setOpen(true)
  }

  return (
    <>
      <PageHeader
        title="Work & learning log"
        sub="Like logging workouts: every day, a line about office work and a study session. Office wins become CV bullets."
        actions={<Button onClick={() => edit()}><Plus /> Log entry</Button>}
      />
      <div className="mb-4 flex items-center gap-2">
        <Button variant="outline" size="sm" aria-label="Previous week" onClick={() => setWeek(addDays(week, -7))}><ChevronLeft /></Button>
        <div className="min-w-44 text-center text-sm font-bold">{fmtDay(week)} – {fmtDay(addDays(week, 6))}</div>
        <Button variant="outline" size="sm" aria-label="Next week" onClick={() => setWeek(addDays(week, 7))}><ChevronRight /></Button>
        {week !== mondayOf(dayKey()) && <Button variant="ghost" size="sm" onClick={() => setWeek(mondayOf(dayKey()))}>This week</Button>}
      </div>
      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardTitle>Hours this week</CardTitle>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chart} margin={{ left: -20, right: 4 }}>
                <XAxis dataKey="day" tickLine={false} axisLine={false} fontSize={12} />
                <YAxis tickLine={false} axisLine={false} fontSize={12} allowDecimals={false} />
                <Tooltip cursor={{ fill: 'var(--muted)' }} contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 12, fontSize: 12 }} formatter={(v, n) => [`${v} h`, kindOf(n as LogEntry['kind']).label]} />
                {KINDS.map((k, i) => (
                  <Bar key={k.id} dataKey={k.id} stackId="a" fill={k.color} isAnimationActive={false} radius={i === KINDS.length - 1 ? [6, 6, 0, 0] : 0} />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 flex flex-wrap gap-3 text-xs">
            {totals.map((t) => (
              <span key={t.id} className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-full" style={{ background: t.color }} />
                {t.label} <b>{hours(t.min)}</b>
              </span>
            ))}
          </div>
        </Card>
        <Card>
          <CardTitle>Learning streak · {learnStreak(log)} {learnStreak(log) === 1 ? "day" : "days"}</CardTitle>
          <div className="grid grid-cols-7 gap-1.5">
            {heat.map((d) => {
              const m = log.filter((e) => e.date === d && (e.kind === 'learning' || e.kind === 'prep')).reduce((n, e) => n + e.minutes, 0)
              const a = m === 0 ? 0.08 : m < 30 ? 0.35 : m < 60 ? 0.6 : 0.95
              return <div key={d} title={`${fmtDay(d)}: ${hours(m)}`} className={cx('aspect-square rounded-md', d === dayKey() && 'ring-2 ring-primary')} style={{ background: `rgb(15 138 131 / ${a})` }} />
            })}
          </div>
          <p className="mt-2 text-xs text-muted-foreground">Last 4 weeks of learning and prep. Darker = longer.</p>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardTitle>Entries</CardTitle>
          {inWeek.length === 0 ? (
            <Empty title="Nothing logged this week" />
          ) : (
            <div className="grid gap-3">
              {[...days].reverse().map((d) => {
                const items = inWeek.filter((e) => e.date === d)
                if (!items.length) return null
                return (
                  <div key={d}>
                    <div className="mb-1 text-xs font-bold text-muted-foreground">{fmtDay(d, { weekday: 'long', day: 'numeric', month: 'short' })}</div>
                    {items.map((e) => (
                      <button key={e.id} type="button" onClick={() => edit(e)} className="flex w-full items-start gap-3 rounded-xl p-2 text-left hover:bg-accent">
                        <span className="mt-1.5 size-2.5 shrink-0 rounded-full" style={{ background: kindOf(e.kind).color }} />
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-semibold">{e.title}{e.win && <Trophy className="ml-1.5 inline size-3.5 text-gold" />}</div>
                          {e.notes && <div className="line-clamp-2 text-xs text-muted-foreground">{e.notes}</div>}
                        </div>
                        <span className="text-xs text-muted-foreground">{hours(e.minutes)}</span>
                      </button>
                    ))}
                  </div>
                )
              })}
            </div>
          )}
        </Card>
        <Card>
          <CardTitle>CV wins ({wins.length})</CardTitle>
          <p className="-mt-1 mb-3 text-xs text-muted-foreground">Office results you marked as wins. Use them when Career Ops tailors your CV, and in STAR stories.</p>
          {wins.length === 0 ? (
            <p className="text-sm text-muted-foreground">Tick "A win worth putting on my CV" when you log office work that went well.</p>
          ) : (
            <ul className="grid gap-2">
              {wins.slice(0, 12).map((e) => (
                <li key={e.id} className="rounded-xl bg-muted p-2.5 text-sm">
                  <div className="font-semibold">{e.title}</div>
                  {e.notes && <div className="text-xs text-muted-foreground">{e.notes}</div>}
                  <div className="mt-0.5 text-[11px] text-muted-foreground">{fmtDay(e.date, { day: 'numeric', month: 'short', year: 'numeric' })}</div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
      <LogDialog open={open} onClose={() => setOpen(false)} initial={editing} />
    </>
  )
}
