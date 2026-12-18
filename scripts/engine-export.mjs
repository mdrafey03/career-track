#!/usr/bin/env node
/**
 * Reads what Career Ops (in ./engine) has produced and writes one JSON file the
 * Career Track app can import (Jobs → Import from Career Ops).
 *
 *   npm run engine:export            → private/career-ops-export.json
 *   npm run engine:export -- out.json
 *
 * Reads only: engine/data/applications.md (tracker), engine/data/pipeline.md
 * (scanned inbox) and the header of each engine/reports/*.md. Nothing is sent
 * anywhere. The output goes to private/, which git ignores.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const engine = join(root, 'engine')
const out = resolve(root, process.argv[2] ?? 'private/career-ops-export.json')

const read = (p) => (existsSync(p) ? readFileSync(p, 'utf8') : '')
const cell = (s) => (s ?? '').trim().replace(/^—$|^-$/, '')

/** "4.2/5" → 4.2 */
export const parseScore = (s) => {
  const m = String(s ?? '').match(/(\d+(?:\.\d+)?)\s*\/\s*5/)
  return m ? Number(m[1]) : 0
}

/** Header-aware parse of the tracker table. */
export function parseTracker(md) {
  const lines = md.split(/\r?\n/).filter((l) => l.trim().startsWith('|'))
  if (lines.length < 2) return []
  const header = lines[0].split('|').map((h) => h.trim().toLowerCase())
  const col = (name) => header.indexOf(name)
  const idx = { date: col('date'), company: col('company'), role: col('role'), score: col('score'), status: col('status'), report: col('report'), notes: col('notes'), url: col('url'), location: col('location') }
  return lines
    .slice(2)
    .map((l) => l.split('|'))
    .filter((c) => c.length > 3)
    .map((c) => {
      const report = cell(c[idx.report])
      const reportPath = report.match(/\(([^)]+)\)/)?.[1]?.replace(/^\.\.\//, '') ?? ''
      return {
        date: cell(c[idx.date]),
        company: cell(c[idx.company]),
        title: cell(c[idx.role]),
        score: parseScore(c[idx.score]),
        status: cell(c[idx.status]),
        notes: cell(c[idx.notes]),
        url: idx.url > 0 ? cell(c[idx.url]) : '',
        location: idx.location > 0 ? cell(c[idx.location]) : '',
        reportPath,
      }
    })
    .filter((r) => r.company)
}

/** Header fields of one evaluation report. */
export function parseReport(md) {
  const field = (name) => md.match(new RegExp(`^\\*\\*${name}:\\*\\*\\s*(.*)$`, 'mi'))?.[1]?.trim() ?? ''
  const title = md.match(/^#\s+(.+)$/m)?.[1]?.trim() ?? ''
  const afterHeader = md.split(/\n---\n/)[0].split('\n').filter((l) => l.trim() && !l.startsWith('**') && !l.startsWith('#') && !l.startsWith('<!--'))
  return {
    title,
    url: field('URL'),
    score: parseScore(field('Score')),
    decision: field('Decision'),
    legitimacy: field('Legitimacy'),
    date: field('Date'),
    verdict: afterHeader.at(-1)?.trim() ?? '',
  }
}

/** Unchecked inbox items: "- [ ] url | company | title" (order of the fields may vary). */
export function parsePipeline(md) {
  return md
    .split(/\r?\n/)
    .filter((l) => /^- \[ \]/.test(l))
    .map((l) => {
      const parts = l.replace(/^- \[ \]\s*/, '').split('|').map((s) => s.trim())
      const url = parts.find((p) => /^https?:\/\//.test(p)) ?? ''
      const rest = parts.filter((p) => p !== url)
      return { url, company: rest[0] ?? '', title: rest[1] ?? '' }
    })
    .filter((p) => p.url)
}

function main() {
  if (!existsSync(engine)) {
    console.error('No engine/ folder. Install Career Ops into ./engine first (see README).')
    process.exit(1)
  }
  const tracker = parseTracker(read(join(engine, 'data', 'applications.md')))
  const reportsDir = join(engine, 'reports')
  const reports = existsSync(reportsDir)
    ? readdirSync(reportsDir)
        .filter((f) => f.endsWith('.md'))
        .map((f) => ({ path: `reports/${f}`, ...parseReport(read(join(reportsDir, f))) }))
    : []
  const inbox = parsePipeline(read(join(engine, 'data', 'pipeline.md')))

  const jobs = tracker.map((row) => {
    const rep = reports.find((r) => r.path === row.reportPath)
    return { ...row, url: row.url || rep?.url || '', decision: rep?.decision ?? '', verdict: rep?.verdict ?? '', legitimacy: rep?.legitimacy ?? '' }
  })
  const payload = { kind: 'career-ops-export', version: 1, exportedAt: new Date().toISOString(), jobs, inbox }
  mkdirSync(dirname(out), { recursive: true })
  writeFileSync(out, JSON.stringify(payload, null, 2))
  console.log(`Wrote ${out}: ${jobs.length} evaluated jobs, ${inbox.length} in the inbox.`)
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main()
