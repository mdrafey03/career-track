import { seedCompanies } from '@/data/companies'
import { ALL_SESSIONS, PLAN_START, PLAN_VERSION, type PlannedSession, ROADMAP, SESSION_MINUTES } from '@/data/roadmap'
import type { Application, Company, DayKey, HubDoc, Priority, Profile, Stage } from './types'

// ---------- dates ----------

export const pad = (n: number) => String(n).padStart(2, '0')
export const dayKey = (d = new Date()): DayKey => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const parseDay = (k: DayKey) => {
  const [y, m, d] = k.split('-').map(Number)
  return new Date(y, m - 1, d)
}
export const addDays = (k: DayKey, n: number) => {
  const d = parseDay(k)
  d.setDate(d.getDate() + n)
  return dayKey(d)
}
export const daysBetween = (a: DayKey, b: DayKey) => Math.round((parseDay(b).getTime() - parseDay(a).getTime()) / 86_400_000)
export const mondayOf = (k: DayKey) => {
  const d = parseDay(k)
  const back = (d.getDay() + 6) % 7
  return addDays(k, -back)
}
export const fmtDay = (k: DayKey | '', opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }) =>
  k ? parseDay(k).toLocaleDateString('en-IN', opts) : ''

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4)

// ---------- defaults ----------

export const PRIORITIES: { id: Priority; label: string; hint: string }[] = [
  { id: 'wlb', label: 'Work-life balance', hint: 'Time and energy left for modelling and fitness' },
  { id: 'pay', label: 'Pay', hint: 'Fixed pay and total compensation' },
  { id: 'stability', label: 'Stability', hint: 'Low layoff risk, steady teams' },
  { id: 'hybrid', label: 'Hybrid / flexible', hint: 'Fewer office days, flexible hours' },
  { id: 'growth', label: 'Learning & growth', hint: 'Modern tech, automation depth' },
  { id: 'brand', label: 'Brand on CV', hint: 'Name that opens doors later' },
]

export function defaultProfile(today = dayKey()): Profile {
  return {
    name: '',
    currentRole: '',
    currentCompany: '',
    careerStart: 2016,
    skills: [],
    currentCtc: 0,
    targetCtc: 0,
    noticeDays: 60,
    targetRoles: ['QA Lead', 'Senior SDET', 'Test Data Management Lead'],
    weights: { wlb: 3, pay: 2, stability: 3, hybrid: 2, growth: 2, brand: 1 },
    dailyLearnMinutes: SESSION_MINUTES,
    weeklyApplyTarget: 3,
    planStart: mondayOf(today) > PLAN_START ? mondayOf(today) : PLAN_START,
    onboarded: false,
  }
}

export function emptyDoc(today = dayKey()): HubDoc {
  return {
    version: 1,
    planVersion: PLAN_VERSION,
    profile: defaultProfile(today),
    companies: seedCompanies(),
    jobs: [],
    applications: [],
    log: [],
    topics: {},
    questions: {},
    stories: [],
    mocks: [],
    resumes: [],
    siteUpdates: {},
  }
}

/** Fill anything missing from an older or partial doc, so imports never crash the app. */
export function normalizeDoc(input: Partial<HubDoc> | undefined, today = dayKey()): HubDoc {
  const base = emptyDoc(today)
  if (!input) return base
  const profile = { ...base.profile, ...(input.profile ?? {}) }
  profile.weights = { ...base.profile.weights, ...(input.profile?.weights ?? {}) }
  // Saved before the 9-week plan: move to its dates and session length once. Later changes in Settings stick.
  if (input.planVersion !== PLAN_VERSION) {
    profile.planStart = base.profile.planStart
    profile.dailyLearnMinutes = SESSION_MINUTES
  }
  return {
    ...base,
    ...input,
    version: 1,
    planVersion: PLAN_VERSION,
    profile,
    companies: input.companies?.length ? input.companies : base.companies,
    jobs: input.jobs ?? [],
    applications: input.applications ?? [],
    log: input.log ?? [],
    topics: input.topics ?? {},
    questions: input.questions ?? {},
    stories: input.stories ?? [],
    mocks: input.mocks ?? [],
    resumes: input.resumes ?? [],
    siteUpdates: input.siteUpdates ?? {},
  }
}

// ---------- prep plan ----------

export const isWeekend = (k: DayKey) => [0, 6].includes(parseDay(k).getDay())

/** 1-based week of the plan for a date, clamped to the plan's length. */
export function planWeek(profile: Profile, today = dayKey()) {
  const w = Math.floor(daysBetween(profile.planStart, today) / 7) + 1
  return Math.min(Math.max(w, 1), ROADMAP.length)
}

/** The calendar date a session falls on if you keep to the plan. */
export const sessionDate = (profile: Profile, s: PlannedSession) => addDays(profile.planStart, (s.week - 1) * 7 + s.day - 1)

export const planEnd = (profile: Profile) => addDays(profile.planStart, ROADMAP.length * 7 - 1)

export const sessionDone = (doc: HubDoc, id: string) => doc.topics[id]?.status === 'done'

export function planProgress(doc: HubDoc) {
  const total = ALL_SESSIONS.length
  const done = ALL_SESSIONS.filter((s) => sessionDone(doc, s.id)).length
  return { done, total, pct: done / total }
}

/** The next sessions to do, in order. Missed days just wait their turn. */
export const nextSessions = (doc: HubDoc, limit = 1) => ALL_SESSIONS.filter((s) => !sessionDone(doc, s.id)).slice(0, limit)

/** How many sessions from days before today are still open. */
export const sessionsBehind = (doc: HubDoc, today = dayKey()) =>
  ALL_SESSIONS.filter((s) => sessionDate(doc.profile, s) < today && !sessionDone(doc, s.id)).length

/** Tick a session on or off. Ticking also logs its 45 minutes; unticking removes that entry. */
export function toggleSession(doc: HubDoc, s: PlannedSession, today = dayKey()) {
  const logId = `plan-${s.id}`
  doc.log = doc.log.filter((e) => e.id !== logId)
  if (sessionDone(doc, s.id)) {
    delete doc.topics[s.id]
    return
  }
  doc.topics[s.id] = { status: 'done', confidence: 0, tasksDone: [] }
  doc.log.push({ id: logId, date: today, kind: s.kind, title: s.title, minutes: SESSION_MINUTES, notes: '', win: false, topicId: s.id })
}

// ---------- companies ----------

/** 0–5 fit from your own ratings and priority weights. null until at least 2 priorities are rated. */
export function companyFit(c: Company, weights: Record<Priority, number>): number | null {
  let sum = 0
  let w = 0
  let rated = 0
  for (const p of PRIORITIES) {
    const r = c.ratings[p.id]
    if (!r) continue
    rated++
    sum += r * weights[p.id]
    w += weights[p.id]
  }
  if (rated < 2 || w === 0) return null
  return Math.round((sum / w) * 10) / 10
}

// ---------- applications ----------

export const STAGES: { id: Stage; label: string }[] = [
  { id: 'saved', label: 'Saved' },
  { id: 'applied', label: 'Applied' },
  { id: 'screening', label: 'Screening' },
  { id: 'interview', label: 'Interview' },
  { id: 'offer', label: 'Offer' },
  { id: 'closed', label: 'Closed' },
]

export function newApplication(partial: Partial<Application>, today = dayKey()): Application {
  return {
    id: uid(),
    company: '',
    role: '',
    url: '',
    stage: 'saved',
    outcome: '',
    appliedOn: '',
    nextAction: '',
    nextActionOn: '',
    ctcOffered: '',
    rounds: [],
    notes: '',
    updatedOn: today,
    ...partial,
  }
}

export function appliedInWeek(apps: Application[], monday: DayKey) {
  const end = addDays(monday, 7)
  return apps.filter((a) => a.appliedOn && a.appliedOn >= monday && a.appliedOn < end).length
}

/** Follow-ups due today or overdue, and upcoming interview rounds. */
export function dueActions(apps: Application[], today = dayKey()) {
  const due = apps.filter((a) => a.stage !== 'closed' && a.nextActionOn && a.nextActionOn <= today)
  const rounds = apps
    .filter((a) => a.stage !== 'closed')
    .flatMap((a) => a.rounds.filter((r) => r.date >= today && r.result !== 'passed' && r.result !== 'failed').map((r) => ({ app: a, round: r })))
    .sort((x, y) => x.round.date.localeCompare(y.round.date))
  return { due, rounds }
}

// ---------- log ----------

/** Log kinds that count as time spent on the job switch. */
export const PREP_KINDS = ['learning', 'prep', 'apply']

/** Prep days in a row. Weekends are free: they never break a streak, and count if you do log something. */
export function learnStreak(log: HubDoc['log'], today = dayKey()) {
  const days = new Set(log.filter((e) => PREP_KINDS.includes(e.kind)).map((e) => e.date))
  let streak = 0
  let k = days.has(today) ? today : addDays(today, -1)
  while (days.has(k) || isWeekend(k)) {
    if (days.has(k)) streak++
    k = addDays(k, -1)
  }
  return streak
}

export function minutesOn(log: HubDoc['log'], day: DayKey, kinds: string[]) {
  return log.filter((e) => e.date === day && kinds.includes(e.kind)).reduce((n, e) => n + e.minutes, 0)
}

export const hours = (min: number) => (min >= 60 ? `${Math.round((min / 60) * 10) / 10} h` : `${min} min`)
