import { seedCompanies } from '@/data/companies'
import { ALL_TOPICS, ROADMAP } from '@/data/roadmap'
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
    dailyLearnMinutes: 60,
    weeklyApplyTarget: 3,
    planStart: mondayOf(today),
    onboarded: false,
  }
}

export function emptyDoc(today = dayKey()): HubDoc {
  return {
    version: 1,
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
  return {
    ...base,
    ...input,
    version: 1,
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

// ---------- roadmap ----------

/** 1-based week of the plan for a date, clamped to the plan's length. */
export function planWeek(profile: Profile, today = dayKey()) {
  const w = Math.floor(daysBetween(profile.planStart, today) / 7) + 1
  return Math.min(Math.max(w, 1), ROADMAP.length)
}

export function topicDone(doc: HubDoc, topicId: string) {
  const topic = ALL_TOPICS.find((t) => t.id === topicId)
  const p = doc.topics[topicId]
  if (!topic || !p) return 0
  return p.tasksDone.filter((id) => topic.tasks.some((t) => t.id === id)).length / topic.tasks.length
}

export function planProgress(doc: HubDoc) {
  const total = ALL_TOPICS.reduce((n, t) => n + t.tasks.length, 0)
  const done = ALL_TOPICS.reduce((n, t) => n + (doc.topics[t.id]?.tasksDone.filter((id) => t.tasks.some((x) => x.id === id)).length ?? 0), 0)
  return { done, total, pct: total ? done / total : 0 }
}

/** The next unchecked tasks: first from earlier weeks still open, then this week. */
export function nextTasks(doc: HubDoc, today = dayKey(), limit = 3) {
  const week = planWeek(doc.profile, today)
  const out: { topicId: string; topicTitle: string; week: number; taskId: string; text: string }[] = []
  for (const topic of ALL_TOPICS) {
    if (topic.week > week) break
    const done = doc.topics[topic.id]?.tasksDone ?? []
    for (const task of topic.tasks) {
      if (!done.includes(task.id)) out.push({ topicId: topic.id, topicTitle: topic.title, week: topic.week, taskId: task.id, text: task.text })
      if (out.length >= limit) return out
    }
  }
  return out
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

export function learnStreak(log: HubDoc['log'], today = dayKey()) {
  const days = new Set(log.filter((e) => e.kind === 'learning' || e.kind === 'prep').map((e) => e.date))
  let streak = 0
  let k = days.has(today) ? today : addDays(today, -1)
  while (days.has(k)) {
    streak++
    k = addDays(k, -1)
  }
  return streak
}

export function minutesOn(log: HubDoc['log'], day: DayKey, kinds: string[]) {
  return log.filter((e) => e.date === day && kinds.includes(e.kind)).reduce((n, e) => n + e.minutes, 0)
}

export const hours = (min: number) => (min >= 60 ? `${Math.round((min / 60) * 10) / 10} h` : `${min} min`)
