import { ExternalLink, Plus, Star } from 'lucide-react'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Button, Card, cx, Field, Input, Modal, PageHeader, Rating, Select, Textarea } from '@/components/ui'
import { researchLinks, slug } from '@/data/companies'
import { companyFit, PRIORITIES } from '@/lib/core'
import type { Company, CompanyKind } from '@/lib/types'
import { useHub } from '@/store/hub'

const KINDS: CompanyKind[] = ['GCC · Bank & finance', 'GCC · Retail & tech', 'Product MNC', 'Indian product', 'Engineering services']
const PACE = { steady: 'Steady pace', balanced: 'Balanced', fast: 'Fast-paced' }

export function Companies() {
  const doc = useHub((s) => s.doc)
  const update = useHub((s) => s.update)
  const [kind, setKind] = useState<string>('')
  const [onlyShort, setOnlyShort] = useState(false)
  const [editing, setEditing] = useState<Company | null>(null)
  const [adding, setAdding] = useState(false)
  const w = doc.profile.weights

  const list = useMemo(() => {
    return doc.companies
      .filter((c) => (!kind || c.kind === kind) && (!onlyShort || c.shortlisted))
      .map((c) => ({ c, fit: companyFit(c, w) }))
      .sort((a, b) => (b.fit ?? -1) - (a.fit ?? -1) || Number(b.c.shortlisted) - Number(a.c.shortlisted) || a.c.name.localeCompare(b.c.name))
  }, [doc.companies, kind, onlyShort, w])

  const rated = doc.companies.filter((c) => companyFit(c, w) !== null).length

  return (
    <>
      <PageHeader
        title="Companies in Bangalore"
        sub="Which company is right for the next 1–3 years? Rate each one after reading its reviews; the fit score uses your ratings and what matters to you (Settings)."
        actions={
          <Button onClick={() => setAdding(true)}>
            <Plus /> Add company
          </Button>
        }
      />
      <Card className="mb-4 text-sm">
        <b>How to use this:</b> open <i>Reviews</i> and <i>Salaries</i> for a company, then rate it 1–5 on what matters to you. Rated {rated} of {doc.companies.length}. Shortlist ★ the ones you'd join, and Career Ops can scan their job boards.
        The list is a starting point, not a ranking. "Pace" is a typical reputation to check, and <span className="chip bg-gold/15 text-gold">TDM edge</span> marks employers where data masking and test data skills are especially valued.
      </Card>
      <div className="mb-4 flex flex-wrap gap-2">
        <Select className="w-auto" value={kind} onChange={(e) => setKind(e.target.value)} aria-label="Filter by type">
          <option value="">All types</option>
          {KINDS.map((k) => (
            <option key={k}>{k}</option>
          ))}
        </Select>
        <Button variant={onlyShort ? 'primary' : 'outline'} onClick={() => setOnlyShort(!onlyShort)}>
          <Star /> Shortlist only
        </Button>
      </div>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {list.map(({ c, fit }) => (
          <Card key={c.id} className="flex flex-col">
            <div className="flex items-start gap-3">
              <div className={cx('grid size-11 shrink-0 place-items-center rounded-xl font-display text-sm font-extrabold', fit === null ? 'bg-muted text-muted-foreground' : 'bg-brand-gradient text-white')} title="Your fit score">
                {fit === null ? '–' : fit.toFixed(1)}
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-bold">{c.name}</div>
                <div className="text-xs text-muted-foreground">
                  {c.kind} · {PACE[c.pace]}
                </div>
              </div>
              <button
                type="button"
                aria-label={c.shortlisted ? 'Remove from shortlist' : 'Add to shortlist'}
                aria-pressed={c.shortlisted}
                onClick={() => update((d) => void (d.companies.find((x) => x.id === c.id)!.shortlisted = !c.shortlisted))}
                className="rounded-lg p-1.5 hover:bg-accent"
              >
                <Star className={cx('size-5', c.shortlisted ? 'fill-gold text-gold' : 'text-muted-foreground')} />
              </button>
            </div>
            <p className="mt-3 text-sm">{c.why}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {c.tdmEdge && <span className="chip bg-gold/15 text-gold">TDM edge</span>}
              {PRIORITIES.filter((p) => c.ratings[p.id]).map((p) => (
                <span key={p.id} className="chip bg-muted">
                  {p.label.split(' ')[0]} {c.ratings[p.id]}/5
                </span>
              ))}
            </div>
            {c.notes && <p className="mt-2 text-xs text-muted-foreground">{c.notes}</p>}
            <div className="mt-auto flex flex-wrap gap-1.5 pt-3">
              {researchLinks(c.name).map((l) => (
                <a key={l.label} href={l.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-lg bg-muted px-2 py-1 text-xs font-semibold hover:bg-accent">
                  {l.label} <ExternalLink className="size-3" />
                </a>
              ))}
              <Button size="sm" variant="outline" className="ml-auto" onClick={() => setEditing(c)}>
                Rate
              </Button>
            </div>
          </Card>
        ))}
      </div>
      {editing && <RateDialog company={editing} onClose={() => setEditing(null)} />}
      <AddDialog open={adding} onClose={() => setAdding(false)} />
    </>
  )
}

function RateDialog({ company, onClose }: { company: Company; onClose: () => void }) {
  const update = useHub((s) => s.update)
  const [c, setC] = useState(company)
  const save = () => {
    update((d) => {
      const i = d.companies.findIndex((x) => x.id === c.id)
      d.companies[i] = c
    })
    onClose()
  }
  return (
    <Modal
      open
      onClose={onClose}
      title={`Rate ${c.name}`}
      footer={
        <>
          {c.custom && (
            <Button
              variant="danger"
              className="mr-auto"
              onClick={() => {
                update((d) => void (d.companies = d.companies.filter((x) => x.id !== c.id)))
                onClose()
              }}
            >
              Remove
            </Button>
          )}
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save}>Save</Button>
        </>
      }
    >
      <p className="mb-3 text-sm text-muted-foreground">1 = poor, 5 = excellent, from reviews, salary data and people you know there. Tap again to clear.</p>
      <div className="grid gap-2">
        {PRIORITIES.map((p) => (
          <div key={p.id} className="flex items-center justify-between gap-2 rounded-xl bg-muted px-3 py-2">
            <div className="text-sm font-semibold">{p.label}</div>
            <Rating label={p.label} value={c.ratings[p.id]} onChange={(v) => setC({ ...c, ratings: { ...c.ratings, [p.id]: v } })} />
          </div>
        ))}
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Field label="Pace">
          <Select value={c.pace} onChange={(e) => setC({ ...c, pace: e.target.value as Company['pace'] })}>
            {Object.entries(PACE).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Type">
          <Select value={c.kind} onChange={(e) => setC({ ...c, kind: e.target.value as CompanyKind })}>
            {KINDS.map((k) => (
              <option key={k}>{k}</option>
            ))}
          </Select>
        </Field>
      </div>
      <Field label="Notes" className="mt-3">
        <Textarea value={c.notes} onChange={(e) => setC({ ...c, notes: e.target.value })} placeholder="Office location, office days, what a friend there said, salary band seen…" />
      </Field>
    </Modal>
  )
}

function AddDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const update = useHub((s) => s.update)
  const [name, setName] = useState('')
  const [kind, setKind] = useState<CompanyKind>('Product MNC')
  const [why, setWhy] = useState('')
  const add = () => {
    if (!name.trim()) return toast.error('Add a name')
    update((d) => {
      if (d.companies.some((c) => c.id === slug(name))) return
      d.companies.push({ id: slug(name), name: name.trim(), kind, why, pace: 'balanced', tdmEdge: false, ratings: {}, shortlisted: true, notes: '', custom: true })
    })
    setName('')
    setWhy('')
    onClose()
  }
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add a company"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={add}>Add</Button>
        </>
      }
    >
      <div className="grid gap-3">
        <Field label="Name">
          <Input data-autofocus value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <Field label="Type">
          <Select value={kind} onChange={(e) => setKind(e.target.value as CompanyKind)}>
            {KINDS.map((k) => (
              <option key={k}>{k}</option>
            ))}
          </Select>
        </Field>
        <Field label="Why consider it">
          <Input value={why} onChange={(e) => setWhy(e.target.value)} />
        </Field>
      </div>
    </Modal>
  )
}
