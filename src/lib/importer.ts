import { dayKey, newApplication, normalizeDoc, uid } from './core'
import type { Application, HubDoc, Job, Stage } from './types'

export interface EngineJob {
  date?: string
  company: string
  title: string
  score: number
  status?: string
  notes?: string
  url?: string
  location?: string
  reportPath?: string
  decision?: string
  verdict?: string
  legitimacy?: string
}

export interface EngineExport {
  kind: 'career-ops-export'
  version: number
  exportedAt: string
  jobs: EngineJob[]
  inbox: { url: string; company: string; title: string }[]
}

const STATUS_TO_STAGE: Record<string, Stage> = {
  applied: 'applied',
  responded: 'screening',
  screening: 'screening',
  interview: 'interview',
  offer: 'offer',
  rejected: 'closed',
  discarded: 'closed',
}

const key = (company: string, title: string, url = '') => (url ? url.trim().toLowerCase() : `${company}|${title}`.toLowerCase())

/**
 * Merge a Career Ops export into the doc. Jobs are matched by URL (or company + title),
 * so importing twice updates instead of duplicating. Tracker rows with an application
 * status (Applied, Interview, Offer, Rejected) also update the Applications board.
 */
export function mergeEngineExport(doc: HubDoc, data: EngineExport, today = dayKey()) {
  const jobs = [...doc.jobs]
  const apps = [...doc.applications]
  let added = 0
  let updated = 0

  const upsertJob = (j: Partial<Job> & { company: string; title: string }) => {
    const k = key(j.company, j.title, j.url)
    const i = jobs.findIndex((x) => key(x.company, x.title, x.url) === k)
    if (i >= 0) {
      jobs[i] = { ...jobs[i], ...Object.fromEntries(Object.entries(j).filter(([, v]) => v !== '' && v !== undefined && v !== 0)) }
      updated++
      return jobs[i]
    }
    const job: Job = {
      id: uid(),
      url: '',
      location: 'Bengaluru',
      workMode: '',
      ctc: '',
      source: 'Career Ops',
      score: 0,
      strengths: [],
      gaps: [],
      notes: '',
      origin: 'career-ops',
      addedOn: today,
      dismissed: false,
      ...j,
    }
    jobs.push(job)
    added++
    return job
  }

  for (const e of data.jobs ?? []) {
    const status = (e.status ?? '').toLowerCase()
    const job = upsertJob({
      company: e.company,
      title: e.title,
      url: e.url ?? '',
      score: e.score,
      location: e.location || undefined,
      notes: [e.decision && `Decision: ${e.decision}`, e.verdict, e.notes].filter(Boolean).join(' · '),
      reportPath: e.reportPath,
      dismissed: status === 'skip' || status === 'discarded',
    })
    const stage = STATUS_TO_STAGE[status]
    if (!stage) continue
    const existing = apps.find((a) => a.jobId === job.id || (a.company === job.company && a.role === job.title))
    if (existing) {
      if (existing.stage !== stage) Object.assign(existing, { stage, updatedOn: today })
    } else {
      apps.push(newApplication({ jobId: job.id, company: job.company, role: job.title, url: job.url, stage, appliedOn: e.date ?? today, outcome: status === 'rejected' ? 'rejected' : '' }, today))
    }
  }
  for (const p of data.inbox ?? []) upsertJob({ company: p.company || 'Unknown', title: p.title || 'Untitled role', url: p.url, notes: 'From scan, not scored yet' })

  return { doc: { ...doc, jobs, applications: apps as Application[], lastImport: data.exportedAt }, added, updated }
}

export function isEngineExport(x: unknown): x is EngineExport {
  return !!x && typeof x === 'object' && (x as EngineExport).kind === 'career-ops-export'
}

/** A Career Track backup, or a partial one (e.g. just a profile). */
export function readBackup(x: unknown): HubDoc {
  if (!x || typeof x !== 'object') throw new Error('Not a Career Track backup')
  const o = x as Partial<HubDoc> & { app?: string; doc?: Partial<HubDoc> }
  const doc = o.app === 'career-track' && o.doc ? o.doc : o
  if (!('profile' in doc) && !('jobs' in doc) && !('applications' in doc) && !('log' in doc)) throw new Error('Not a Career Track backup')
  return normalizeDoc(doc)
}

export function makeBackup(doc: HubDoc) {
  return { app: 'career-track', exportedAt: new Date().toISOString(), doc }
}
