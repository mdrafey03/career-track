/** ISO date, yyyy-mm-dd, in the user's local time. */
export type DayKey = string

export type Priority = 'pay' | 'wlb' | 'stability' | 'growth' | 'hybrid' | 'brand'

export interface Profile {
  name: string
  currentRole: string
  currentCompany: string
  careerStart: number
  skills: string[]
  /** Lakhs per annum. */
  currentCtc: number
  targetCtc: number
  noticeDays: number
  targetRoles: string[]
  /** 0–3 per priority: how much it matters when choosing a company. */
  weights: Record<Priority, number>
  dailyLearnMinutes: number
  weeklyApplyTarget: number
  /** Monday of the roadmap's week 1. */
  planStart: DayKey
  onboarded: boolean
}

export type CompanyKind = 'GCC · Bank & finance' | 'GCC · Retail & tech' | 'Product MNC' | 'Indian product' | 'Engineering services'

export interface Company {
  id: string
  name: string
  kind: CompanyKind
  why: string
  /** Typical reputation for pace, editable. */
  pace: 'steady' | 'balanced' | 'fast'
  tdmEdge: boolean
  /** Your own 1–5 ratings after research. Empty until you rate. */
  ratings: Partial<Record<Priority, number>>
  shortlisted: boolean
  notes: string
  custom?: boolean
}

export type JobOrigin = 'manual' | 'career-ops'

export interface Job {
  id: string
  company: string
  title: string
  url: string
  location: string
  workMode: '' | 'On-site' | 'Hybrid' | 'Remote'
  ctc: string
  source: string
  /** 1–5, from Career Ops or your own call. 0 = not scored. */
  score: number
  strengths: string[]
  gaps: string[]
  notes: string
  origin: JobOrigin
  reportPath?: string
  addedOn: DayKey
  dismissed: boolean
}

export type Stage = 'saved' | 'applied' | 'screening' | 'interview' | 'offer' | 'closed'

export interface Round {
  id: string
  name: string
  date: DayKey
  result: '' | 'passed' | 'failed' | 'waiting'
  notes: string
}

export interface Application {
  id: string
  jobId?: string
  company: string
  role: string
  url: string
  stage: Stage
  outcome: '' | 'offer-accepted' | 'offer-declined' | 'rejected' | 'withdrew' | 'no-response'
  appliedOn: DayKey | ''
  nextAction: string
  nextActionOn: DayKey | ''
  ctcOffered: string
  rounds: Round[]
  notes: string
  updatedOn: DayKey
}

export type LogKind = 'office' | 'learning' | 'prep' | 'apply' | 'network'

export interface LogEntry {
  id: string
  date: DayKey
  kind: LogKind
  title: string
  minutes: number
  notes: string
  /** A result worth putting on the CV. */
  win: boolean
  topicId?: string
}

export type TopicStatus = 'todo' | 'doing' | 'done'

export interface TopicProgress {
  status: TopicStatus
  /** 1–5, how confident you'd be answering on it in an interview. */
  confidence: number
  tasksDone: string[]
}

export interface StarStory {
  id: string
  title: string
  situation: string
  task: string
  action: string
  result: string
  reflection: string
  tags: string[]
}

export interface MockSession {
  id: string
  date: DayKey
  company: string
  kind: string
  score: number
  wentWell: string
  improve: string
}

export interface QuestionProgress {
  practiced: number
  confident: boolean
  myAnswer: string
}

export interface ResumeVersion {
  id: string
  name: string
  uploadedOn: DayKey
  size: number
  type: string
  /** Extracted text (Word files only), used for the health check. */
  text: string
  score: number | null
  note: string
}

export interface HubDoc {
  version: 1
  /** Which prep plan the dates and progress belong to. */
  planVersion?: number
  profile: Profile
  companies: Company[]
  jobs: Job[]
  applications: Application[]
  log: LogEntry[]
  topics: Record<string, TopicProgress>
  questions: Record<string, QuestionProgress>
  stories: StarStory[]
  mocks: MockSession[]
  resumes: ResumeVersion[]
  /** Site id → the day you last uploaded your resume there. */
  siteUpdates: Record<string, DayKey>
  lastImport?: string
}
