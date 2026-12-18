export interface TrackerRow {
  date: string
  company: string
  title: string
  score: number
  status: string
  notes: string
  url: string
  location: string
  reportPath: string
}
export function parseScore(s: unknown): number
export function parseTracker(md: string): TrackerRow[]
export function parseReport(md: string): { title: string; url: string; score: number; decision: string; legitimacy: string; date: string; verdict: string }
export function parsePipeline(md: string): { url: string; company: string; title: string }[]
