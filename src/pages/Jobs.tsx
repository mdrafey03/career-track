import { ExternalLink, FileUp, Plus, Terminal } from 'lucide-react'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Button, Card, cx, Empty, Field, Input, Modal, PageHeader, ScoreBadge, Select, Textarea } from '@/components/ui'
import { dayKey, newApplication, uid } from '@/lib/core'
import { pickJson } from '@/lib/files'
import { isEngineExport, mergeEngineExport } from '@/lib/importer'
import type { Job } from '@/lib/types'
import { useHub } from '@/store/hub'

const enc = encodeURIComponent

export function searchLinks(roles: string[]) {
  const role = roles[0] || 'QA Lead'
  return [
    { label: `LinkedIn · ${role}`, url: `https://www.linkedin.com/jobs/search/?keywords=${enc(role)}&location=Bengaluru&f_TPR=r604800` },
    { label: `Naukri · ${role}`, url: `https://www.naukri.com/${role.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-jobs-in-bangalore` },
    { label: 'Instahyre', url: `https://www.google.com/search?q=${enc(`site:instahyre.com ${role} Bangalore`)}` },
    { label: 'Company career sites', url: `https://www.google.com/search?q=${enc(`"${role}" Bangalore (site:boards.greenhouse.io OR site:jobs.lever.co OR site:myworkdayjobs.com)`)}` },
  ]
}

export function blankJob(): Job {
  return { id: uid(), company: '', title: '', url: '', location: 'Bengaluru', workMode: '', ctc: '', source: '', score: 0, strengths: [], gaps: [], notes: '', origin: 'manual', addedOn: dayKey(), dismissed: false }
}

export function Jobs() {
  const doc = useHub((s) => s.doc)
  const update = useHub((s) => s.update)
  const replace = useHub((s) => s.replace)
  const [min, setMin] = useState(0)
  const [showHidden, setShowHidden] = useState(false)
  const [editing, setEditing] = useState<Job | null>(null)
  const [howTo, setHowTo] = useState(false)

  const jobs = useMemo(
    () =>
      doc.jobs
        .filter((j) => (showHidden ? j.dismissed : !j.dismissed) && (j.score >= min || (min === 0 && !j.score)))
        .sort((a, b) => b.score - a.score || b.addedOn.localeCompare(a.addedOn)),
    [doc.jobs, min, showHidden],
  )

  const importEngine = async () => {
    try {
      const data = await pickJson()
      if (!data) return
      if (!isEngineExport(data)) throw new Error('Choose the career-ops-export.json file (made by npm run engine:export)')
      const r = mergeEngineExport(doc, data)
      replace(r.doc)
      toast.success(`Imported: ${r.added} new, ${r.updated} updated`)
    } catch (e) {
      toast.error((e as Error).message)
    }
  }

  const track = (j: Job) => {
    if (doc.applications.some((a) => a.jobId === j.id)) return toast('Already on the Applications board')
    update((d) => void d.applications.push(newApplication({ jobId: j.id, company: j.company, role: j.title, url: j.url, stage: 'saved' })))
    toast.success('Added to Applications as Saved')
  }

  return (
    <>
      <PageHeader
        title="Jobs"
        sub={`Openings in Bangalore, scored 1–5 against your profile.${doc.lastImport ? ` Last Career Ops import ${new Date(doc.lastImport).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}.` : ''}`}
        actions={
          <>
            <Button variant="outline" onClick={() => setHowTo(true)}>
              <Terminal /> Find & score with Career Ops
            </Button>
            <Button variant="outline" onClick={importEngine}>
              <FileUp /> Import
            </Button>
            <Button onClick={() => setEditing(blankJob())}>
              <Plus /> Add a job
            </Button>
          </>
        }
      />
      <Card className="mb-4">
        <div className="mb-2 text-sm font-semibold">Search now</div>
        <div className="flex flex-wrap gap-2">
          {searchLinks(doc.profile.targetRoles).map((l) => (
            <a key={l.label} href={l.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-lg bg-muted px-2.5 py-1.5 text-xs font-semibold hover:bg-accent">
              {l.label} <ExternalLink className="size-3" />
            </a>
          ))}
        </div>
      </Card>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {[0, 3, 4, 4.5].map((m) => (
          <Button key={m} size="sm" variant={min === m ? 'primary' : 'outline'} onClick={() => setMin(m)}>
            {m ? `Score ≥ ${m}` : 'All'}
          </Button>
        ))}
        <Button size="sm" variant={showHidden ? 'primary' : 'ghost'} onClick={() => setShowHidden(!showHidden)}>
          {showHidden ? 'Showing skipped' : 'Show skipped'}
        </Button>
      </div>
      {jobs.length === 0 ? (
        <Empty title={doc.jobs.length ? 'Nothing matches these filters' : 'No jobs yet'}>
          Paste a job you found with "Add a job", or let Career Ops scan and score company boards, then Import.
        </Empty>
      ) : (
        <div className="grid gap-3">
          {jobs.map((j) => {
            const tracked = doc.applications.find((a) => a.jobId === j.id)
            return (
              <Card key={j.id} className="flex flex-col gap-3 sm:flex-row sm:items-start">
                <ScoreBadge score={j.score} />
                <div className="min-w-0 flex-1">
                  <div className="font-bold">
                    {j.title}
                    {j.origin === 'career-ops' && <span className="chip ml-2 bg-accent text-primary">Career Ops</span>}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {[j.company, j.location, j.workMode, j.ctc, j.source].filter(Boolean).join(' · ')}
                  </div>
                  {(j.strengths.length > 0 || j.gaps.length > 0) && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {j.strengths.map((s) => (
                        <span key={s} className="chip bg-success/12 text-success">✓ {s}</span>
                      ))}
                      {j.gaps.map((s) => (
                        <span key={s} className="chip bg-warning/12 text-warning">△ {s}</span>
                      ))}
                    </div>
                  )}
                  {j.notes && <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{j.notes}</p>}
                  {j.reportPath && <p className="mt-1 text-xs text-muted-foreground">Full report: engine/{j.reportPath}</p>}
                </div>
                <div className="flex shrink-0 flex-wrap gap-2 sm:flex-col">
                  {tracked ? <span className="chip justify-center bg-accent py-1.5 text-primary">On board: {tracked.stage}</span> : <Button size="sm" onClick={() => track(j)}>Track</Button>}
                  {j.url && (
                    <a href={j.url} target="_blank" rel="noreferrer" className="inline-flex h-9 items-center justify-center gap-1 rounded-xl px-3 text-[13px] font-semibold glass md:h-8">
                      Open <ExternalLink className="size-3.5" />
                    </a>
                  )}
                  <Button size="sm" variant="outline" onClick={() => setEditing(j)}>Edit</Button>
                  <Button size="sm" variant="ghost" onClick={() => update((d) => void (d.jobs.find((x) => x.id === j.id)!.dismissed = !j.dismissed))}>
                    {j.dismissed ? 'Restore' : 'Skip'}
                  </Button>
                </div>
              </Card>
            )
          })}
        </div>
      )}
      {editing && <JobDialog job={editing} onClose={() => setEditing(null)} />}
      <HowToDialog open={howTo} onClose={() => setHowTo(false)} />
    </>
  )
}

const list = (s: string) => s.split(',').map((x) => x.trim()).filter(Boolean)

function JobDialog({ job, onClose }: { job: Job; onClose: () => void }) {
  const update = useHub((s) => s.update)
  const exists = useHub((s) => s.doc.jobs.some((x) => x.id === job.id))
  const [j, setJ] = useState(job)
  const set = <K extends keyof Job>(k: K, v: Job[K]) => setJ((x) => ({ ...x, [k]: v }))
  const save = () => {
    if (!j.company.trim() || !j.title.trim()) return toast.error('Company and title are needed')
    update((d) => {
      const i = d.jobs.findIndex((x) => x.id === j.id)
      if (i >= 0) d.jobs[i] = j
      else d.jobs.push(j)
    })
    onClose()
  }
  return (
    <Modal
      open
      wide
      onClose={onClose}
      title={exists ? 'Edit job' : 'Add a job'}
      footer={
        <>
          {exists && (
            <Button variant="danger" className="mr-auto" onClick={() => { update((d) => void (d.jobs = d.jobs.filter((x) => x.id !== j.id))); onClose() }}>
              Delete
            </Button>
          )}
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={save}>Save</Button>
        </>
      }
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Company"><Input data-autofocus value={j.company} onChange={(e) => set('company', e.target.value)} /></Field>
        <Field label="Job title"><Input value={j.title} onChange={(e) => set('title', e.target.value)} /></Field>
        <Field label="Link" className="sm:col-span-2"><Input type="url" value={j.url} onChange={(e) => set('url', e.target.value)} placeholder="https://" /></Field>
        <Field label="Location"><Input value={j.location} onChange={(e) => set('location', e.target.value)} /></Field>
        <Field label="Work mode">
          <Select value={j.workMode} onChange={(e) => set('workMode', e.target.value as Job['workMode'])}>
            <option value="">Not stated</option><option>On-site</option><option>Hybrid</option><option>Remote</option>
          </Select>
        </Field>
        <Field label="CTC / band"><Input value={j.ctc} onChange={(e) => set('ctc', e.target.value)} placeholder="e.g. ₹28–35 L" /></Field>
        <Field label="Found on"><Input value={j.source} onChange={(e) => set('source', e.target.value)} placeholder="LinkedIn, Naukri, referral…" /></Field>
        <Field label="Your fit score (1–5)" hint="Career Ops fills this in for jobs it evaluates">
          <Input type="number" min={0} max={5} step={0.1} value={j.score || ''} onChange={(e) => set('score', Math.min(5, Number(e.target.value)))} />
        </Field>
        <div />
        <Field label="Where you match" hint="Comma separated"><Input value={j.strengths.join(', ')} onChange={(e) => set('strengths', list(e.target.value))} /></Field>
        <Field label="Gaps" hint="Comma separated"><Input value={j.gaps.join(', ')} onChange={(e) => set('gaps', list(e.target.value))} /></Field>
        <Field label="Notes" className="sm:col-span-2"><Textarea value={j.notes} onChange={(e) => set('notes', e.target.value)} placeholder="Paste key lines from the job description" /></Field>
      </div>
    </Modal>
  )
}

function HowToDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const steps: [string, string][] = [
    ['Put your resume in', 'D:\\Projects\\career-track\\private\\resume\\ (this folder never goes to GitHub).'],
    ['Open Claude Code in the engine', 'In a terminal: cd D:\\Projects\\career-track\\engine, then run claude. The first time, it asks for your CV and target roles by chat.'],
    ['Find jobs', 'Say "scan". It checks the company boards in your portals list (Instahyre, Internshala, Darwinbox, Keka, Workday, Greenhouse, Lever…) for Bangalore roles.'],
    ['Score and tailor', 'Paste any job link (LinkedIn, Naukri, company site). It scores it 1–5 against your CV, writes a report and a tailored CV PDF. It never applies for you.'],
    ['Interview prep', 'Say "interview prep for <company>" or "practice interview" for a mock interview with feedback.'],
    ['Bring it here', 'In D:\\Projects\\career-track run: npm run engine:export. Then press Import on this page and choose private\\career-ops-export.json.'],
  ]
  return (
    <Modal open={open} onClose={onClose} title="Find and score jobs with Career Ops" wide>
      <ol className="grid gap-3">
        {steps.map(([t, d], i) => (
          <li key={t} className="flex gap-3">
            <span className={cx('grid size-7 shrink-0 place-items-center rounded-lg text-sm font-bold', 'bg-brand-gradient text-white')}>{i + 1}</span>
            <div>
              <div className="font-semibold">{t}</div>
              <div className="text-sm text-muted-foreground">{d}</div>
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-4 text-xs text-muted-foreground">
        Career Ops runs on your PC with your Claude subscription. Your CV goes only to Claude and to employers you apply to. Naukri can't be scanned automatically: paste Naukri links one by one.
      </p>
    </Modal>
  )
}
