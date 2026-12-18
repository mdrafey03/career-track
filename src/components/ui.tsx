import { X } from 'lucide-react'
import { type ComponentProps, type ReactNode, useEffect, useRef } from 'react'

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')

type Variant = 'primary' | 'outline' | 'ghost' | 'danger'
const VARIANTS: Record<Variant, string> = {
  primary: 'bg-brand-gradient text-white shadow-[0_8px_20px_-10px_rgb(var(--glow)/0.9)] hover:brightness-110',
  outline: 'glass text-foreground hover:border-primary/40 hover:bg-accent',
  ghost: 'text-foreground hover:bg-accent',
  danger: 'bg-destructive/10 text-destructive hover:bg-destructive/20',
}

export function Button({ variant = 'primary', size = 'md', className, ...props }: ComponentProps<'button'> & { variant?: Variant; size?: 'sm' | 'md' }) {
  return (
    <button
      type="button"
      className={cx(
        'inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl font-semibold whitespace-nowrap transition active:translate-y-px disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4',
        size === 'sm' ? 'h-9 px-3 text-[13px] md:h-8' : 'h-11 px-4 text-sm md:h-10',
        VARIANTS[variant],
        className,
      )}
      {...props}
    />
  )
}

export function LinkButton({ variant = 'outline', className, ...props }: ComponentProps<'a'> & { variant?: Variant }) {
  return (
    <a
      target="_blank"
      rel="noreferrer"
      className={cx('inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-[13px] font-semibold md:h-8 [&_svg]:size-3.5', VARIANTS[variant], className)}
      {...props}
    />
  )
}

export function Card({ className, ...props }: ComponentProps<'section'>) {
  return <section className={cx('glass rounded-2xl p-4 md:p-5', className)} {...props} />
}

export function CardTitle({ children, action, className }: { children: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={cx('mb-3 flex items-center justify-between gap-2', className)}>
      <h3 className="text-[15px] font-bold">{children}</h3>
      {action}
    </div>
  )
}

export function PageHeader({ title, sub, actions }: { title: string; sub?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <h1 className="text-2xl font-extrabold md:text-[28px]">{title}</h1>
        {sub && <p className="mt-1 text-sm text-muted-foreground">{sub}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  )
}

export function Stat({ label, value, hint, children }: { label: string; value: ReactNode; hint?: ReactNode; children?: ReactNode }) {
  return (
    <Card>
      <div className="text-xs font-semibold text-muted-foreground">{label}</div>
      <div className="mt-1 font-display text-[28px] leading-tight font-extrabold">{value}</div>
      {children}
      {hint && <div className="mt-2 text-xs text-muted-foreground">{hint}</div>}
    </Card>
  )
}

export function Progress({ value, className }: { value: number; className?: string }) {
  return (
    <div className={cx('h-2 overflow-hidden rounded-full bg-muted', className)} role="progressbar" aria-valuenow={Math.round(value * 100)} aria-valuemin={0} aria-valuemax={100}>
      <div className="bar-gradient h-full rounded-full transition-[width] duration-500" style={{ width: `${Math.min(100, Math.max(0, value * 100))}%` }} />
    </div>
  )
}

export function Field({ label, hint, children, className }: { label: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <label className={cx('flex flex-col gap-1.5', className)}>
      <span className="text-xs font-semibold text-muted-foreground">{label}</span>
      {children}
      {hint && <span className="text-[11px] text-muted-foreground">{hint}</span>}
    </label>
  )
}

export const Input = ({ className, ...p }: ComponentProps<'input'>) => <input className={cx('field', className)} {...p} />
export const Textarea = ({ className, ...p }: ComponentProps<'textarea'>) => <textarea className={cx('field min-h-20', className)} {...p} />
export const Select = ({ className, ...p }: ComponentProps<'select'>) => <select className={cx('field', className)} {...p} />

export function ScoreBadge({ score, size = 'md' }: { score: number; size?: 'sm' | 'md' }) {
  const tone = !score ? 'bg-muted text-muted-foreground' : score >= 4.5 ? 'bg-[#0f6b57] text-white' : score >= 4 ? 'bg-[#0d7771] text-white' : score >= 3 ? 'bg-[#9a6a00] text-white' : 'bg-[#a3470c] text-white'
  return (
    <div className={cx('grid shrink-0 place-items-center rounded-xl font-display font-extrabold', size === 'sm' ? 'size-9 text-sm' : 'size-11 text-base', tone)} title="Fit score out of 5">
      {score ? score.toFixed(1) : '–'}
    </div>
  )
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-border p-6 text-center">
      <div className="font-semibold">{title}</div>
      {children && <div className="mt-1 text-sm text-muted-foreground">{children}</div>}
    </div>
  )
}

/** A modal built on the native <dialog>, so focus and Esc work out of the box. */
export function Modal({ open, onClose, title, children, footer, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) {
      d.showModal()
      // React's autoFocus fires before showModal, so dialogs mark their first field with data-autofocus.
      d.querySelector<HTMLElement>('[data-autofocus]')?.focus()
    }
    if (!open && d.open) d.close()
  }, [open])
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className={cx('m-auto w-[min(100vw-24px,560px)] rounded-3xl border border-border bg-card p-0 text-foreground shadow-2xl backdrop:bg-black/40 backdrop:backdrop-blur-sm', wide && 'w-[min(100vw-24px,820px)]')}
    >
      {open && (
        <div className="flex max-h-[85dvh] flex-col">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <h2 className="text-lg font-bold">{title}</h2>
            <button type="button" onClick={onClose} className="rounded-lg p-1.5 hover:bg-accent" aria-label="Close">
              <X className="size-5" />
            </button>
          </div>
          <div className="overflow-y-auto px-5 py-4">{children}</div>
          {footer && <div className="flex justify-end gap-2 border-t border-border px-5 py-3">{footer}</div>}
        </div>
      )}
    </dialog>
  )
}

export function Rating({ value, onChange, label }: { value?: number; onChange: (v: number | undefined) => void; label: string }) {
  return (
    <div className="flex items-center gap-1" role="radiogroup" aria-label={label}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} of 5`}
          onClick={() => onChange(value === n ? undefined : n)}
          className={cx('size-7 rounded-lg text-xs font-bold transition', value && n <= value ? 'bg-brand-gradient text-white' : 'bg-muted text-muted-foreground hover:bg-accent')}
        >
          {n}
        </button>
      ))}
    </div>
  )
}
