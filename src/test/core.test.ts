import { describe, expect, it } from 'vitest'
import { parsePipeline, parseReport, parseTracker } from '../../scripts/engine-export.mjs'
import { seedCompanies } from '@/data/companies'
import { ALL_SESSIONS, ROADMAP } from '@/data/roadmap'
import { QUESTIONS } from '@/data/questions'
import { addDays, appliedInWeek, companyFit, dueActions, emptyDoc, isWeekend, learnStreak, mondayOf, newApplication, nextSessions, normalizeDoc, planEnd, planProgress, planWeek, sessionDate, sessionsBehind, toggleSession } from '@/lib/core'
import { isEngineExport, makeBackup, mergeEngineExport, readBackup, type EngineExport } from '@/lib/importer'

describe('dates and plan', () => {
  it('finds the Monday of a week', () => {
    expect(mondayOf('2026-12-19')).toBe('2026-12-14') // Saturday
    expect(mondayOf('2026-12-14')).toBe('2026-12-14')
    expect(mondayOf('2026-12-20')).toBe('2026-12-14') // Sunday
  })
  it('runs 9 weeks from Monday 28 December to Sunday 28 February', () => {
    const { profile } = emptyDoc('2026-12-25')
    expect(profile.planStart).toBe('2026-12-28')
    expect(planEnd(profile)).toBe('2027-02-28')
    expect(planWeek(profile, '2026-12-25')).toBe(1)
    expect(planWeek(profile, '2027-01-04')).toBe(2)
    expect(planWeek(profile, '2027-12-01')).toBe(ROADMAP.length)
    expect(sessionDate(profile, ALL_SESSIONS[0])).toBe('2026-12-28')
    expect(sessionDate(profile, ALL_SESSIONS.at(-1)!)).toBe('2027-02-26')
    expect(ALL_SESSIONS.some((s) => isWeekend(sessionDate(profile, s)))).toBe(false)
  })
  it('has five sessions a week, each adding up to 45 minutes', () => {
    for (const w of ROADMAP) expect(w.sessions).toHaveLength(5)
    for (const s of ALL_SESSIONS) expect([s.title, s.steps.reduce((sum, x) => sum + Number.parseInt(x), 0)]).toEqual([s.title, 45])
    for (const s of ALL_SESSIONS) if (s.category) expect(QUESTIONS.some((q) => q.category === s.category)).toBe(true)
  })
  it('moves to the next session when one is done, and logs the time once', () => {
    const doc = emptyDoc('2026-12-25')
    const [first, second] = ALL_SESSIONS
    toggleSession(doc, first, '2026-12-28')
    expect(nextSessions(doc)[0].id).toBe(second.id)
    expect(planProgress(doc).done).toBe(1)
    expect(doc.log).toHaveLength(1)
    expect(doc.log[0].minutes).toBe(45)
    toggleSession(doc, first, '2026-12-28')
    expect(planProgress(doc).done).toBe(0)
    expect(doc.log).toHaveLength(0)
  })
  it('counts only missed days as behind', () => {
    const doc = emptyDoc('2026-12-25')
    expect(sessionsBehind(doc, '2026-12-28')).toBe(0)
    expect(sessionsBehind(doc, '2026-12-30')).toBe(2)
    expect(sessionsBehind(doc, '2027-01-04')).toBe(5)
  })
  it('moves an older saved plan to the new dates once, then respects changes', () => {
    const old = { ...emptyDoc('2026-12-19'), planVersion: undefined }
    old.profile = { ...old.profile, planStart: '2026-12-14', dailyLearnMinutes: 60, name: 'Test' }
    const moved = normalizeDoc(old, '2026-12-25')
    expect(moved.profile).toMatchObject({ planStart: '2026-12-28', dailyLearnMinutes: 45, name: 'Test' })
    moved.profile.planStart = '2027-01-04'
    expect(normalizeDoc(moved, '2026-12-25').profile.planStart).toBe('2027-01-04')
  })
  it('has unique ids across the plan and question bank', () => {
    expect(new Set(ALL_SESSIONS.map((s) => s.id)).size).toBe(ALL_SESSIONS.length)
    expect(new Set(QUESTIONS.map((q) => q.id)).size).toBe(QUESTIONS.length)
    expect(new Set(seedCompanies().map((c) => c.id)).size).toBe(seedCompanies().length)
  })
})

describe('company fit', () => {
  const w = { wlb: 3, pay: 2, stability: 3, hybrid: 2, growth: 2, brand: 1 }
  it('needs at least two ratings', () => {
    const c = seedCompanies()[0]
    expect(companyFit(c, w)).toBeNull()
    expect(companyFit({ ...c, ratings: { wlb: 5 } }, w)).toBeNull()
  })
  it('weights ratings by what matters', () => {
    const c = { ...seedCompanies()[0], ratings: { wlb: 5, brand: 1 } }
    expect(companyFit(c, w)).toBe(4) // (5*3 + 1*1) / 4
  })
})

describe('log and applications', () => {
  it('counts a learning streak that may end yesterday', () => {
    const today = '2026-12-19'
    const e = (date: string, kind: 'learning' | 'office' = 'learning') => ({ id: date + kind, date, kind, title: 'x', minutes: 30, notes: '', win: false })
    expect(learnStreak([e('2026-12-18'), e('2026-12-17'), e('2026-12-15')], today)).toBe(2)
    expect(learnStreak([e('2026-12-19'), e('2026-12-18')], today)).toBe(2)
    expect(learnStreak([e('2026-12-19', 'office')], today)).toBe(0)
    // Friday and Monday: the free weekend does not break it.
    expect(learnStreak([e('2026-12-18'), e('2026-12-21')], '2026-12-21')).toBe(2)
  })
  it('counts applications in a week and finds due follow-ups', () => {
    const apps = [
      newApplication({ company: 'A', appliedOn: '2026-12-15', stage: 'applied', nextActionOn: '2026-12-18' }),
      newApplication({ company: 'B', appliedOn: '2026-12-08', stage: 'applied', nextActionOn: '2026-12-25' }),
      newApplication({ company: 'C', stage: 'closed', nextActionOn: '2026-12-01' }),
    ]
    expect(appliedInWeek(apps, '2026-12-14')).toBe(1)
    expect(dueActions(apps, '2026-12-19').due.map((a) => a.company)).toEqual(['A'])
  })
})

describe('backups', () => {
  it('round-trips a backup and fills gaps in partial files', () => {
    const doc = emptyDoc('2026-12-14')
    doc.profile.name = 'Test'
    expect(readBackup(JSON.parse(JSON.stringify(makeBackup(doc)))).profile.name).toBe('Test')
    const partial = readBackup({ profile: { currentRole: 'QA Lead' } })
    expect(partial.profile.currentRole).toBe('QA Lead')
    expect(partial.profile.weights.wlb).toBe(3)
    expect(partial.companies.length).toBeGreaterThan(10)
    expect(() => readBackup({ hello: 1 })).toThrow()
  })
  it('normalizes an empty store', () => {
    expect(normalizeDoc(undefined).jobs).toEqual([])
  })
})

describe('Career Ops import', () => {
  const tracker = [
    '# Applications Tracker',
    '',
    '| # | Date | Company | Role | Score | Status | PDF | Report | Notes | URL |',
    '|---|------|---------|------|-------|--------|-----|--------|-------|-----|',
    '| 1 | 2026-12-15 | Acme | QA Lead | 4.3/5 | Applied | ✅ | [1](../reports/001-acme-2026-12-15.md) | Good fit | https://acme.test/jobs/1 |',
    '| 2 | 2026-12-16 | Globex | SDET | 3.1/5 | SKIP | ❌ | — | Below bar | https://globex.test/2 |',
    '| 3 | 2026-12-16 | Initech | Test Lead | 4.0/5 | Evaluated | ❌ | — | — | |',
  ].join('\n')

  it('parses the tracker by header', () => {
    const rows = parseTracker(tracker)
    expect(rows).toHaveLength(3)
    expect(rows[0]).toMatchObject({ company: 'Acme', title: 'QA Lead', score: 4.3, status: 'Applied', reportPath: 'reports/001-acme-2026-12-15.md', url: 'https://acme.test/jobs/1' })
  })
  it('parses a report header and the inbox', () => {
    const rep = parseReport('# Evaluation: Acme — QA Lead\n\n**Date:** 2026-12-15\n**URL:** https://acme.test/jobs/1\n**Score:** 4.3/5\n**Decision:** Apply\n\nStrong SQL and TDM match.\n\n---\n\n## A) Role Summary\n')
    expect(rep).toMatchObject({ score: 4.3, decision: 'Apply', url: 'https://acme.test/jobs/1', verdict: 'Strong SQL and TDM match.' })
    expect(parsePipeline('- [ ] https://x.test/1 | Acme | QA Lead\n- [x] https://x.test/2 | Done | Old\n')).toEqual([{ url: 'https://x.test/1', company: 'Acme', title: 'QA Lead' }])
  })
  it('merges into the app without duplicates on re-import', () => {
    const data: EngineExport = { kind: 'career-ops-export', version: 1, exportedAt: '2026-12-19T08:00:00Z', jobs: parseTracker(tracker), inbox: [{ url: 'https://x.test/1', company: 'Acme', title: 'QA Lead II' }] }
    expect(isEngineExport(data)).toBe(true)
    const once = mergeEngineExport(emptyDoc('2026-12-14'), data, '2026-12-19')
    expect(once.added).toBe(4)
    expect(once.doc.applications).toHaveLength(1)
    expect(once.doc.applications[0]).toMatchObject({ company: 'Acme', stage: 'applied', appliedOn: '2026-12-15' })
    expect(once.doc.jobs.find((j) => j.company === 'Globex')?.dismissed).toBe(true)
    const twice = mergeEngineExport(once.doc, data, '2026-12-19')
    expect(twice.added).toBe(0)
    expect(twice.doc.jobs).toHaveLength(4)
    expect(twice.doc.applications).toHaveLength(1)
  })
  it('keeps dates consistent', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
  })
})

describe('resume health check', async () => {
  const { checkResume } = await import('@/lib/resume-check')
  const { xmlToText } = await import('@/lib/docx')
  it('reads Word XML as plain lines', () => {
    expect(xmlToText('<w:p><w:r><w:t>QA &amp; Data</w:t></w:r></w:p><w:p><w:t>SQL</w:t></w:p>')).toBe('QA & Data\nSQL')
  })
  it('flags future dates, repeats and missing contact details', () => {
    const bullet = 'Validated source to target data with SQL across staging and warehouse layers.'
    const r = checkResume(`Name\nQA Engineer\nSummary\n${bullet}\n${bullet}\nQA Engineer | 06/2025 - 09/2030`, { targetRoles: ['QA Lead'], today: new Date(2026, 11, 19) })
    const failed = r.checks.filter((c) => !c.ok).map((c) => c.id)
    expect(failed).toEqual(expect.arrayContaining(['contact', 'repeats', 'dates', 'present']))
    expect(r.score).toBeLessThan(60)
  })
  it('scores a strong resume highly', () => {
    const lines = [
      'Jane Doe',
      'QA Lead | ETL & Data Validation | Test Data Management',
      'Bangalore | +91 9876543210 | jane@example.com | linkedin.com/in/jane',
      'Summary',
      'QA Lead with 10 years in SQL, ETL, Data Warehouse, Source-to-Target, Data Validation, Reconciliation, Data Quality, Test Data Management, Data Masking, Delphix, PL/SQL, UAT, Regression.',
      'Test Strategy, Test Plan, Stakeholder, Agile, Scrum, JIRA, Defect, Release, Sign-off, Risk, Selenium, Java, TestNG, API, Postman, Jenkins, CI/CD, Git, Automation.',
      'QA Lead | 06/2025 - Present',
      ...Array.from({ length: 12 }, (_, i) => `Led ${i + 2} programs; automated reconciliation and reduced manual effort by ${10 + i}% across ${i + 3} environments, mentored 4 people, built, designed, delivered, improved, validated and identified ${i} defects.`),
      'Skills',
      ...Array.from({ length: 40 }, (_, i) => `Detail line ${i} about owning quality for releases with clear outcomes and measured improvement.`),
    ]
    const r = checkResume(lines.join('\n'), { targetRoles: ['QA Lead'], today: new Date(2026, 11, 19) })
    expect(r.checks.filter((c) => !c.ok).map((c) => c.id)).toEqual([])
    expect(r.score).toBe(100)
  })
})
