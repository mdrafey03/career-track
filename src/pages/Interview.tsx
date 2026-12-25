import { CheckCircle2, ExternalLink, Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { toast } from 'sonner'
import { Button, Card, CardTitle, Empty, Field, Input, Modal, PageHeader, Rating, Select, Textarea } from '@/components/ui'
import { researchLinks } from '@/data/companies'
import { CATEGORIES, QUESTIONS } from '@/data/questions'
import { dayKey, fmtDay, uid } from '@/lib/core'
import type { MockSession, StarStory } from '@/lib/types'
import { useHub } from '@/store/hub'

type Tab = 'questions' | 'stories' | 'mocks' | 'company'

export function Interview() {
  const [params] = useSearchParams()
  const [tab, setTab] = useState<Tab>('questions')
  const tabs: [Tab, string][] = [
    ['questions', 'Questions'],
    ['stories', 'My stories'],
    ['mocks', 'Mock interviews'],
    ['company', 'Company prep'],
  ]
  return (
    <>
      <PageHeader title="Interview practice" sub="One question at a time. Answer aloud, check the key points, move on." />
      <div className="mb-4 flex flex-wrap gap-2" role="tablist">
        {tabs.map(([id, label]) => (
          <Button key={id} role="tab" aria-selected={tab === id} variant={tab === id ? 'primary' : 'outline'} onClick={() => setTab(id)}>
            {label}
          </Button>
        ))}
      </div>
      {tab === 'questions' && <QuestionBank initial={params.get('topic') ?? undefined} />}
      {tab === 'stories' && <Stories />}
      {tab === 'mocks' && <Mocks />}
      {tab === 'company' && <CompanyPrep />}
    </>
  )
}

/** One question at a time: answer aloud, check the key points, move on. */
function QuestionBank({ initial }: { initial?: string }) {
  const progress = useHub((s) => s.doc.questions)
  const update = useHub((s) => s.update)
  const [cat, setCat] = useState<string>(CATEGORIES.find((c) => c === initial) ?? 'SQL')
  const [index, setIndex] = useState(0)
  const [reveal, setReveal] = useState(false)
  const list = QUESTIONS.filter((q) => q.category === cat)
  const q = list[index]
  const known = (c: string) => QUESTIONS.filter((x) => x.category === c && progress[x.id]?.confident).length

  const go = (i: number) => {
    setIndex((i + list.length) % list.length)
    setReveal(false)
  }
  const mark = (confident: boolean) => {
    update((d) => {
      const p = (d.questions[q.id] ??= { practiced: 0, confident: false, myAnswer: '' })
      p.practiced++
      p.confident = confident
    })
    go(index + 1)
  }

  return (
    <div className="mx-auto max-w-2xl">
      <Field label="Topic">
        <Select value={cat} onChange={(e) => { setCat(e.target.value); setIndex(0); setReveal(false) }}>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c} ({known(c)} of {QUESTIONS.filter((x) => x.category === c).length} known)
            </option>
          ))}
        </Select>
      </Field>
      <Card className="mt-3">
        <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
          <span>Question {index + 1} of {list.length}</span>
          {progress[q.id]?.confident && <span className="inline-flex items-center gap-1 text-success"><CheckCircle2 className="size-4" /> Known</span>}
        </div>
        <p className="mt-3 text-lg font-bold">{q.q}</p>
        <p className="mt-1 text-sm text-muted-foreground">Answer aloud first, then check.</p>
        {reveal ? (
          <div className="mt-4 rounded-xl bg-accent p-3 text-sm">{q.hint}</div>
        ) : (
          <Button className="mt-4 w-full" onClick={() => setReveal(true)}>Show key points</Button>
        )}
        {reveal && (
          <div className="mt-4 grid grid-cols-2 gap-2">
            <Button variant="outline" onClick={() => mark(false)}>Practise again</Button>
            <Button onClick={() => mark(true)}>I know this</Button>
          </div>
        )}
        <div className="mt-3 flex justify-between">
          <Button size="sm" variant="ghost" onClick={() => go(index - 1)}>← Back</Button>
          <Button size="sm" variant="ghost" onClick={() => go(index + 1)}>Skip →</Button>
        </div>
      </Card>
    </div>
  )
}

const STORY_PROMPTS = ['Conflict with a developer or manager', 'A failure and what you learned', 'Leading or mentoring the team', 'A process you improved (with numbers)', 'Tight deadline / risky release', 'Critical production bug', 'Automation or tooling win', 'Test data / masking problem you solved']

function blankStory(title = ''): StarStory {
  return { id: uid(), title, situation: '', task: '', action: '', result: '', reflection: '', tags: [] }
}

function Stories() {
  const stories = useHub((s) => s.doc.stories)
  const [editing, setEditing] = useState<StarStory | null>(null)
  const missing = STORY_PROMPTS.filter((p) => !stories.some((s) => s.title === p))
  return (
    <>
      <Card className="mb-4">
        <CardTitle action={<Button size="sm" onClick={() => setEditing(blankStory())}><Plus /> New story</Button>}>Your story bank ({stories.length}/8)</CardTitle>
        <p className="text-sm text-muted-foreground">8 stories cover almost every behavioural question. Use STAR: Situation, Task, Action (what <i>you</i> did), Result (with numbers), plus a one-line reflection.</p>
        {missing.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {missing.map((p) => (
              <button key={p} type="button" onClick={() => setEditing(blankStory(p))} className="rounded-lg border border-dashed border-border px-2.5 py-1 text-xs font-semibold hover:bg-accent">
                + {p}
              </button>
            ))}
          </div>
        )}
      </Card>
      <div className="grid gap-3 md:grid-cols-2">
        {stories.map((s) => (
          <Card key={s.id}>
            <button type="button" className="w-full text-left" onClick={() => setEditing(s)}>
              <div className="font-bold">{s.title || 'Untitled story'}</div>
              <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{s.situation || 'Add the situation…'}</p>
              {s.result && <p className="mt-2 text-sm"><b>Result:</b> {s.result}</p>}
            </button>
          </Card>
        ))}
      </div>
      {editing && <StoryDialog story={editing} onClose={() => setEditing(null)} />}
    </>
  )
}

function StoryDialog({ story, onClose }: { story: StarStory; onClose: () => void }) {
  const update = useHub((s) => s.update)
  const exists = useHub((s) => s.doc.stories.some((x) => x.id === story.id))
  const [s, setS] = useState(story)
  const field = (k: keyof StarStory, label: string, ph: string) => (
    <Field label={label}>
      <Textarea value={s[k] as string} onChange={(e) => setS({ ...s, [k]: e.target.value })} placeholder={ph} rows={2} />
    </Field>
  )
  const save = () => {
    update((d) => {
      const i = d.stories.findIndex((x) => x.id === s.id)
      if (i >= 0) d.stories[i] = s
      else d.stories.push(s)
    })
    onClose()
  }
  return (
    <Modal
      open
      wide
      onClose={onClose}
      title={exists ? 'Edit story' : 'New STAR story'}
      footer={
        <>
          {exists && <Button variant="danger" className="mr-auto" onClick={() => { update((d) => void (d.stories = d.stories.filter((x) => x.id !== s.id))); onClose() }}>Delete</Button>}
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={save}>Save</Button>
        </>
      }
    >
      <div className="grid gap-3">
        <Field label="Title"><Input value={s.title} onChange={(e) => setS({ ...s, title: e.target.value })} /></Field>
        {field('situation', 'Situation', 'Where, when, what was going on (2 lines)')}
        {field('task', 'Task', 'What you were responsible for')}
        {field('action', 'Action', 'What YOU did, step by step')}
        {field('result', 'Result', 'Outcome with numbers: time saved, bugs prevented, % improvement')}
        {field('reflection', 'Reflection', 'What you learned or would do differently')}
      </div>
    </Modal>
  )
}

function Mocks() {
  const mocks = useHub((s) => s.doc.mocks)
  const update = useHub((s) => s.update)
  const [m, setM] = useState<MockSession | null>(null)
  const sorted = [...mocks].sort((a, b) => b.date.localeCompare(a.date))
  const avg = mocks.length ? mocks.reduce((n, x) => n + x.score, 0) / mocks.length : 0
  return (
    <>
      <Card className="mb-4">
        <CardTitle action={<Button size="sm" onClick={() => setM({ id: uid(), date: dayKey(), company: '', kind: 'Technical', score: 3, wentWell: '', improve: '' })}><Plus /> Log a mock</Button>}>
          Mock interviews {mocks.length > 0 && <span className="text-sm font-normal text-muted-foreground">· average {avg.toFixed(1)}/5</span>}
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Run a mock with Career Ops (in the engine folder, say <i>"practice interview for QA Lead at &lt;company&gt;"</i>: one question at a time, with feedback) or with a friend. Log the score and what to fix, so the next one improves.
        </p>
      </Card>
      {sorted.length === 0 ? (
        <Empty title="No mock interviews yet">Your plan has three in week 9. Log each one here.</Empty>
      ) : (
        <div className="grid gap-3">
          {sorted.map((x) => (
            <Card key={x.id}>
              <button type="button" className="w-full text-left" onClick={() => setM(x)}>
                <div className="flex items-center justify-between">
                  <div className="font-bold">{x.company || 'General'} · {x.kind}</div>
                  <div className="font-display font-extrabold">{x.score}/5</div>
                </div>
                <div className="text-xs text-muted-foreground">{fmtDay(x.date, { day: 'numeric', month: 'short', year: 'numeric' })}</div>
                {x.improve && <p className="mt-2 text-sm"><b>Fix next:</b> {x.improve}</p>}
              </button>
            </Card>
          ))}
        </div>
      )}
      {m && (
        <Modal
          open
          onClose={() => setM(null)}
          title="Mock interview"
          footer={
            <>
              {mocks.some((x) => x.id === m.id) && <Button variant="danger" className="mr-auto" onClick={() => { update((d) => void (d.mocks = d.mocks.filter((x) => x.id !== m.id))); setM(null) }}>Delete</Button>}
              <Button variant="outline" onClick={() => setM(null)}>Cancel</Button>
              <Button onClick={() => { update((d) => { const i = d.mocks.findIndex((x) => x.id === m.id); if (i >= 0) d.mocks[i] = m; else d.mocks.push(m) }); toast.success('Saved'); setM(null) }}>Save</Button>
            </>
          }
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Date"><Input type="date" value={m.date} onChange={(e) => setM({ ...m, date: e.target.value })} /></Field>
            <Field label="Company (optional)"><Input value={m.company} onChange={(e) => setM({ ...m, company: e.target.value })} /></Field>
            <Field label="Type">
              <Select value={m.kind} onChange={(e) => setM({ ...m, kind: e.target.value })}>
                {['Technical', 'SQL', 'Automation / coding', 'Behavioural', 'Manager round', 'Full loop'].map((k) => <option key={k}>{k}</option>)}
              </Select>
            </Field>
            <Field label="Score"><Rating label="Score" value={m.score} onChange={(v) => setM({ ...m, score: v ?? 0 })} /></Field>
            <Field label="Went well" className="sm:col-span-2"><Textarea value={m.wentWell} onChange={(e) => setM({ ...m, wentWell: e.target.value })} /></Field>
            <Field label="Fix next time" className="sm:col-span-2"><Textarea value={m.improve} onChange={(e) => setM({ ...m, improve: e.target.value })} /></Field>
          </div>
        </Modal>
      )}
    </>
  )
}

function CompanyPrep() {
  const doc = useHub((s) => s.doc)
  const update = useHub((s) => s.update)
  const options = useMemo(() => {
    const names = new Set([...doc.applications.filter((a) => a.stage !== 'closed').map((a) => a.company), ...doc.companies.filter((c) => c.shortlisted).map((c) => c.name)])
    return [...names].filter(Boolean).sort()
  }, [doc.applications, doc.companies])
  const [name, setName] = useState(options[0] ?? '')
  const company = doc.companies.find((c) => c.name === name)
  const app = doc.applications.find((a) => a.company === name && a.stage !== 'closed')

  if (!options.length) return <Empty title="Nothing to prepare for yet">Shortlist companies (Companies page) or add an application, and they appear here.</Empty>

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
      <Card>
        <Field label="Company">
          <Select value={name} onChange={(e) => setName(e.target.value)}>
            {options.map((o) => <option key={o}>{o}</option>)}
          </Select>
        </Field>
        <h3 className="mt-4 font-bold">Research checklist</h3>
        <ul className="mt-2 grid gap-1.5 text-sm">
          {['What they build and who their customers are', 'The team and product you would test', 'Recent news: results, launches, layoffs', 'Their interview pattern (rounds, SQL/coding, manager round)', 'Salary band for the role', 'Office location and office days', 'One question you will ask them'].map((x) => (
            <li key={x} className="flex gap-2"><span className="text-primary">•</span>{x}</li>
          ))}
        </ul>
        <div className="mt-4 flex flex-wrap gap-2">
          {researchLinks(name).map((l) => (
            <a key={l.label} href={l.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-lg bg-muted px-2.5 py-1.5 text-xs font-semibold hover:bg-accent">
              {l.label} <ExternalLink className="size-3" />
            </a>
          ))}
        </div>
        <p className="mt-4 rounded-xl bg-accent p-3 text-sm">
          Deep research with Career Ops: in the engine folder, say <i>"deep research {name}"</i> and <i>"interview prep for {app?.role || 'QA Lead'} at {name}"</i>. It writes a company brief and likely questions.
        </p>
      </Card>
      <Card>
        <h3 className="font-bold">Your notes on {name}</h3>
        <p className="text-xs text-muted-foreground">Saved with the company. Paste the Career Ops brief here, or write your own.</p>
        {company ? (
          <Textarea className="mt-3 min-h-80" value={company.notes} onChange={(e) => update((d) => void (d.companies.find((c) => c.id === company.id)!.notes = e.target.value))} />
        ) : app ? (
          <Textarea className="mt-3 min-h-80" value={app.notes} onChange={(e) => update((d) => void (d.applications.find((x) => x.id === app.id)!.notes = e.target.value))} />
        ) : null}
      </Card>
    </div>
  )
}
