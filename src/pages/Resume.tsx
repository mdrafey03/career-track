import { CheckCircle2, Circle, Download, ExternalLink, FileText, Trash2, Upload, XCircle } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { Button, Card, CardTitle, cx, Empty, PageHeader, Progress } from '@/components/ui'
import { SITES } from '@/data/sites'
import { dayKey, daysBetween, fmtDay, uid } from '@/lib/core'
import { docxText } from '@/lib/docx'
import { checkResume } from '@/lib/resume-check'
import { deleteFile, getFile, putFile } from '@/lib/storage'
import type { ResumeVersion } from '@/lib/types'
import { useHub } from '@/store/hub'

export function Resume() {
  const doc = useHub((s) => s.doc)
  const update = useHub((s) => s.update)
  const [busy, setBusy] = useState(false)
  const versions = [...doc.resumes].sort((a, b) => b.uploadedOn.localeCompare(a.uploadedOn) || b.id.localeCompare(a.id))
  const latest = versions[0]
  const report = latest?.text ? checkResume(latest.text, { targetRoles: doc.profile.targetRoles }) : null
  const today = dayKey()

  const upload = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.docx,.pdf,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    input.onchange = async () => {
      const file = input.files?.[0]
      if (!file) return
      setBusy(true)
      try {
        const isDocx = file.name.toLowerCase().endsWith('.docx')
        const text = isDocx ? await docxText(await file.arrayBuffer()) : ''
        const v: ResumeVersion = {
          id: uid(),
          name: file.name,
          uploadedOn: today,
          size: file.size,
          type: file.type || (isDocx ? 'docx' : 'pdf'),
          text,
          score: text ? checkResume(text, { targetRoles: doc.profile.targetRoles }).score : null,
          note: '',
        }
        await putFile(v.id, file)
        update((d) => void d.resumes.push(v))
        toast.success(text ? `Uploaded. Health score ${v.score}/100` : 'Uploaded. Upload the Word (.docx) version to get a health check.')
      } catch (e) {
        toast.error((e as Error).message)
      } finally {
        setBusy(false)
      }
    }
    input.click()
  }

  const download = async (v: ResumeVersion) => {
    const blob = await getFile(v.id)
    if (!blob) return toast.error('That file is not on this device (backups keep the details, not the file)')
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = v.name
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const remove = async (v: ResumeVersion) => {
    await deleteFile(v.id)
    update((d) => void (d.resumes = d.resumes.filter((x) => x.id !== v.id)))
  }

  return (
    <>
      <PageHeader
        title="Resume"
        sub="Keep every version here, check it before you send it, and keep every job site up to date."
        actions={
          <Button onClick={upload} disabled={busy}>
            <Upload /> {latest ? 'Upload new version' : 'Upload resume'}
          </Button>
        }
      />

      {!latest ? (
        <Empty title="No resume yet">Upload your resume as a Word file (.docx) to get a health check. PDFs are stored, but can't be checked here.</Empty>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[1fr_1.3fr]">
          <Card>
            <CardTitle>Health check · {latest.name}</CardTitle>
            {report ? (
              <>
                <div className="flex items-end gap-3">
                  <div className={cx('font-display text-5xl font-extrabold', report.score >= 85 ? 'text-success' : report.score >= 65 ? 'text-gold' : 'text-destructive')}>{report.score}</div>
                  <div className="pb-2 text-sm text-muted-foreground">/ 100 · {report.words} words</div>
                </div>
                <Progress value={report.score / 100} className="mt-2" />
                <ul className="mt-4 grid gap-2">
                  {report.checks.map((c) => (
                    <li key={c.id} className="flex gap-2.5 text-sm">
                      {c.ok ? <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" /> : <XCircle className="mt-0.5 size-4 shrink-0 text-destructive" />}
                      <div>
                        <div className="font-semibold">{c.label}</div>
                        {!c.ok && <div className="text-xs text-muted-foreground">{c.detail}</div>}
                      </div>
                    </li>
                  ))}
                </ul>
                {report.keywordsMissing.length > 0 && (
                  <div className="mt-4">
                    <div className="text-xs font-semibold text-muted-foreground">Keywords not found (add only what you have really done)</div>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {report.keywordsMissing.map((k) => (
                        <span key={k} className="chip bg-muted">{k}</span>
                      ))}
                    </div>
                  </div>
                )}
                <p className="mt-4 rounded-xl bg-accent p-3 text-xs">
                  This checks the resume itself. To see how well it fits a particular job, paste that job into Career Ops: it scores the match 1–5 and writes a tailored version for that role.
                </p>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">This version is a PDF. Upload the Word (.docx) version to run the health check.</p>
            )}
          </Card>

          <div className="grid content-start gap-4">
            <Card>
              <CardTitle>Where to update it</CardTitle>
              <p className="-mt-1 mb-3 text-xs text-muted-foreground">After each new version, tick each site as you update it. Recruiters favour recently updated profiles.</p>
              <div className="grid gap-2">
                {SITES.map((s) => {
                  const last = doc.siteUpdates[s.id]
                  const current = last && latest && last >= latest.uploadedOn
                  return (
                    <details key={s.id} className="group rounded-xl bg-muted p-3">
                      <summary className="flex cursor-pointer list-none items-center gap-3">
                        {current ? <CheckCircle2 className="size-5 shrink-0 text-success" /> : <Circle className="size-5 shrink-0 text-muted-foreground" />}
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-bold">
                            {s.name} <span className={cx('chip ml-1', s.priority === 'Must' ? 'bg-destructive/12 text-destructive' : s.priority === 'High' ? 'bg-gold/15 text-gold' : 'bg-card')}>{s.priority}</span>
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {last ? `Updated ${fmtDay(last)} (${daysBetween(last, today)} days ago)` : 'Not updated yet'}
                            {last && !current && ' · older than your latest resume'}
                          </div>
                        </div>
                      </summary>
                      <div className="mt-3 border-t border-border pt-3 text-sm">
                        <p className="text-muted-foreground">{s.why}</p>
                        <ol className="mt-2 grid list-decimal gap-1 pl-5">
                          {s.steps.map((x) => (
                            <li key={x}>{x}</li>
                          ))}
                        </ol>
                        <p className="mt-2 text-xs text-muted-foreground">Tip: {s.tip}</p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <a href={s.url} target="_blank" rel="noreferrer" className="glass inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-[13px] font-semibold md:h-8">
                            Open {s.name.split(' ')[0]} <ExternalLink className="size-3.5" />
                          </a>
                          <Button size="sm" onClick={() => update((d) => void (d.siteUpdates[s.id] = today))}>
                            Mark updated today
                          </Button>
                        </div>
                      </div>
                    </details>
                  )
                })}
              </div>
            </Card>
            <Card>
              <CardTitle>Versions</CardTitle>
              <ul className="grid gap-2">
                {versions.map((v, i) => (
                  <li key={v.id} className="flex items-center gap-3 rounded-xl bg-muted p-2.5 text-sm">
                    <FileText className="size-5 shrink-0 text-primary" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-semibold">
                        {v.name} {i === 0 && <span className="chip ml-1 bg-accent text-primary">Latest</span>}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {fmtDay(v.uploadedOn, { day: 'numeric', month: 'short', year: 'numeric' })} · {Math.round(v.size / 1024)} KB{v.score !== null && ` · score ${v.score}`}
                      </div>
                    </div>
                    <button type="button" aria-label={`Download ${v.name}`} onClick={() => download(v)} className="rounded-lg p-1.5 hover:bg-card">
                      <Download className="size-4" />
                    </button>
                    <button type="button" aria-label={`Delete ${v.name}`} onClick={() => remove(v)} className="rounded-lg p-1.5 hover:bg-card">
                      <Trash2 className="size-4" />
                    </button>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-muted-foreground">Files stay on this device. Backups keep the version list and scores, not the files.</p>
            </Card>
          </div>
        </div>
      )}
    </>
  )
}
