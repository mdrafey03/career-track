import { PRIORITIES } from '@/lib/core'
import type { Profile } from '@/lib/types'
import { Field, Input } from './ui'

const list = (s: string) => s.split(',').map((x) => x.trim()).filter(Boolean)

export function ProfileForm({ value, onChange }: { value: Profile; onChange: (p: Profile) => void }) {
  const set = <K extends keyof Profile>(k: K, v: Profile[K]) => onChange({ ...value, [k]: v })
  const num = (s: string) => (s === '' ? 0 : Number(s))
  return (
    <div className="grid gap-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Your name">
          <Input value={value.name} onChange={(e) => set('name', e.target.value)} placeholder="First name is enough" />
        </Field>
        <Field label="Current role">
          <Input value={value.currentRole} onChange={(e) => set('currentRole', e.target.value)} placeholder="e.g. QA Lead" />
        </Field>
        <Field label="Current company">
          <Input value={value.currentCompany} onChange={(e) => set('currentCompany', e.target.value)} />
        </Field>
        <Field label="Working since (year)">
          <Input type="number" inputMode="numeric" value={value.careerStart || ''} onChange={(e) => set('careerStart', num(e.target.value))} />
        </Field>
        <Field label="Current CTC (lakhs per year)">
          <Input type="number" inputMode="decimal" value={value.currentCtc || ''} onChange={(e) => set('currentCtc', num(e.target.value))} />
        </Field>
        <Field label="Target CTC (lakhs per year)" hint="Use market data for the role, not a % hike on today's pay">
          <Input type="number" inputMode="decimal" value={value.targetCtc || ''} onChange={(e) => set('targetCtc', num(e.target.value))} />
        </Field>
        <Field label="Notice period (days)">
          <Input type="number" inputMode="numeric" value={value.noticeDays || ''} onChange={(e) => set('noticeDays', num(e.target.value))} />
        </Field>
        <Field label="Plan starts (week 1 Monday)">
          <Input type="date" value={value.planStart} onChange={(e) => set('planStart', e.target.value)} />
        </Field>
      </div>
      <Field label="Skills" hint="Comma separated">
        <Input value={value.skills.join(', ')} onChange={(e) => set('skills', list(e.target.value))} placeholder="SQL, PL/SQL, Delphix TDM, Data masking, Test cases" />
      </Field>
      <Field label="Target roles" hint="Comma separated. Used to search and score jobs">
        <Input value={value.targetRoles.join(', ')} onChange={(e) => set('targetRoles', list(e.target.value))} />
      </Field>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Learning goal (minutes a day)">
          <Input type="number" inputMode="numeric" value={value.dailyLearnMinutes || ''} onChange={(e) => set('dailyLearnMinutes', num(e.target.value))} />
        </Field>
        <Field label="Applications per week">
          <Input type="number" inputMode="numeric" value={value.weeklyApplyTarget || ''} onChange={(e) => set('weeklyApplyTarget', num(e.target.value))} />
        </Field>
      </div>
      <div>
        <div className="text-xs font-semibold text-muted-foreground">What matters in your next company (0 = not at all, 3 = a lot)</div>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {PRIORITIES.map((p) => (
            <div key={p.id} className="flex items-center justify-between gap-2 rounded-xl bg-muted px-3 py-2">
              <div>
                <div className="text-sm font-semibold">{p.label}</div>
                <div className="text-[11px] text-muted-foreground">{p.hint}</div>
              </div>
              <div className="flex gap-1" role="radiogroup" aria-label={p.label}>
                {[0, 1, 2, 3].map((n) => (
                  <button
                    key={n}
                    type="button"
                    role="radio"
                    aria-checked={value.weights[p.id] === n}
                    onClick={() => set('weights', { ...value.weights, [p.id]: n })}
                    className={`size-7 rounded-lg text-xs font-bold ${value.weights[p.id] === n ? 'bg-brand-gradient text-white' : 'bg-card text-muted-foreground'}`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

