/**
 * A resume health check that runs on the device. It looks for what recruiters
 * and ATS filters look for: contact details, a clear headline, the keywords of
 * your target roles, numbers in your bullets, strong verbs, no repeats, no stale
 * dates and a sensible length. It is a checklist, not a judgement of you.
 */

export interface Check {
  id: string
  label: string
  ok: boolean
  weight: number
  detail: string
}

export interface ResumeReport {
  score: number
  checks: Check[]
  keywordsFound: string[]
  keywordsMissing: string[]
  words: number
}

/** Keywords recruiters search for, per target-role family. */
export const KEYWORDS: Record<string, string[]> = {
  data: ['SQL', 'ETL', 'Data Warehouse', 'Source-to-Target', 'Data Validation', 'Reconciliation', 'Data Quality', 'Test Data Management', 'Data Masking', 'Delphix', 'PL/SQL', 'UAT', 'Regression'],
  lead: ['Test Strategy', 'Test Plan', 'Mentored', 'Stakeholder', 'Agile', 'Scrum', 'JIRA', 'Defect', 'Release', 'Sign-off', 'Risk'],
  automation: ['Selenium', 'Java', 'TestNG', 'API', 'Postman', 'Jenkins', 'CI/CD', 'Git', 'Automation', 'Python'],
}

const WEAK = ['responsible for', 'worked on', 'engaged in', 'involved in', 'helped with', 'duties included', 'participated in']
const VERBS = ['led', 'built', 'designed', 'automated', 'reduced', 'improved', 'validated', 'delivered', 'created', 'implemented', 'mentored', 'owned', 'drove', 'identified', 'developed', 'optimised', 'optimized']

const has = (text: string, word: string) => new RegExp(`(^|[^a-z])${word.toLowerCase().replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}`, 'i').test(text)

export function checkResume(text: string, opts: { targetRoles?: string[]; today?: Date } = {}): ResumeReport {
  const today = opts.today ?? new Date()
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean)
  const lower = text.toLowerCase()
  const words = text.split(/\s+/).filter(Boolean).length
  const bullets = lines.filter((l) => l.length > 40)
  const checks: Check[] = []
  const add = (id: string, label: string, ok: boolean, weight: number, detail: string) => checks.push({ id, label, ok, weight, detail })

  const email = /[\w.+-]+@[\w-]+\.[\w.]+/.test(text)
  const phone = /(\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}/.test(text)
  add('contact', 'Email and phone at the top', email && phone, 8, email && phone ? 'Found both.' : `Missing ${[!email && 'email', !phone && 'phone'].filter(Boolean).join(' and ')}.`)
  add('linkedin', 'LinkedIn profile link', /linkedin\.com\//i.test(text), 4, 'Recruiters check LinkedIn first. Add linkedin.com/in/your-name under your contact line.')

  const roles = (opts.targetRoles ?? []).map((r) => r.toLowerCase())
  const head = lines.slice(0, 3).join(' ').toLowerCase()
  const headlineHit = roles.some((r) => r.split(/[^a-z]+/).filter((w) => w.length > 2).some((w) => head.includes(w)))
  add('headline', 'Headline matches the role you want', roles.length === 0 || headlineHit, 8, roles.length ? `Your headline should use the words of your target titles (${opts.targetRoles!.join(', ')}).` : 'Set target roles in Settings.')

  add('summary', 'A short summary section', /\bsummary\b|\bprofile\b/i.test(lines.slice(0, 8).join(' ')), 5, '3–4 lines: years, domain, top skills, what you are known for.')

  const allKeywords = [...new Set(Object.values(KEYWORDS).flat())]
  const found = allKeywords.filter((k) => has(text, k))
  const missing = allKeywords.filter((k) => !has(text, k))
  const pct = found.length / allKeywords.length
  add('keywords', 'Keywords recruiters search for', pct >= 0.7, 18, `${found.length} of ${allKeywords.length} found. Add the missing ones you genuinely have.`)

  const withNumbers = bullets.filter((l) => /\d+\s?(%|x|hrs?|hours|days|weeks|lakh|k\b|million|records|rows|tables|members|people|defects|bugs|programs|apps|environments)|\b\d{2,}\b/i.test(l.replace(/\d{2}\/\d{4}/g, ''))).length
  const numPct = bullets.length ? withNumbers / bullets.length : 0
  add('numbers', 'Results with numbers', numPct >= 0.25, 15, `${withNumbers} of ${bullets.length} bullets have a number. Aim for at least 1 in 4: volumes, % saved, team size, defects caught.`)

  const weak = WEAK.filter((w) => lower.includes(w))
  add('verbs', 'Bullets start with strong verbs', weak.length <= 1, 8, weak.length ? `Replace weak phrases: ${weak.map((w) => `"${w}"`).join(', ')}.` : 'Good: no weak openers found.')
  const strong = VERBS.filter((v) => new RegExp(`\\b${v}\\b`, 'i').test(text)).length
  add('variety', 'Varied action verbs', strong >= 6, 4, `${strong} different strong verbs used.`)

  const seen = new Map<string, number>()
  for (const b of bullets) seen.set(b.toLowerCase(), (seen.get(b.toLowerCase()) ?? 0) + 1)
  const dupes = [...seen.entries()].filter(([, n]) => n > 1)
  add('repeats', 'No repeated bullets', dupes.length === 0, 8, dupes.length ? `${dupes.length} bullet(s) appear more than once, e.g. "${dupes[0][0].slice(0, 70)}…". Say it once, in the strongest place.` : 'No repeats.')

  const future = [...text.matchAll(/(\d{2})\/(\d{4})/g)].some(([, m, y]) => new Date(Number(y), Number(m) - 1, 1) > today)
  add('dates', 'Dates are current', !future, 8, future ? 'An end date is in the future. Use "Present" for your current job.' : 'No future dates.')
  add('present', 'Current job marked "Present"', /present|current/i.test(text), 4, 'Shows you are employed, which recruiters prefer.')

  add('length', 'Length fits your experience', words >= 450 && words <= 1100, 6, `${words} words. For 10 years, aim for 2 pages (about 600–1,000 words).`)
  add('skills', 'A skills section', /\bskills\b/i.test(text), 4, 'Group skills by type so ATS can read them.')

  const total = checks.reduce((n, c) => n + c.weight, 0)
  const score = Math.round((checks.filter((c) => c.ok).reduce((n, c) => n + c.weight, 0) / total) * 100)
  return { score, checks, keywordsFound: found, keywordsMissing: missing, words }
}
