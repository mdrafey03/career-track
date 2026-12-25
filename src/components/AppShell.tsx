import { BarChart3, FileText, BookOpenCheck, Briefcase, Building2, CalendarCheck, Check, CircleAlert, KanbanSquare, LoaderCircle, MessagesSquare, NotebookPen, Settings } from 'lucide-react'
import type { ReactNode } from 'react'
import { NavLink } from 'react-router'
import { useHub } from '@/store/hub'
import { cx } from './ui'

export const NAV = [
  { group: 'Daily', items: [
    { to: '/', label: 'Today', icon: CalendarCheck, short: 'Today' },
    { to: '/plan', label: 'Prep plan', icon: BookOpenCheck, short: 'Plan' },
    { to: '/log', label: 'Work & learning log', icon: NotebookPen, short: 'Log' },
  ] },
  { group: 'Job switch', items: [
    { to: '/resume', label: 'Resume', icon: FileText, short: 'Resume' },
    { to: '/companies', label: 'Companies', icon: Building2, short: 'Companies' },
    { to: '/jobs', label: 'Jobs', icon: Briefcase, short: 'Jobs' },
    { to: '/applications', label: 'Applications', icon: KanbanSquare, short: 'Apps' },
    { to: '/interview', label: 'Interview practice', icon: MessagesSquare, short: 'Practice' },
  ] },
  { group: 'Review', items: [
    { to: '/report', label: 'Weekly report', icon: BarChart3, short: 'Report' },
    { to: '/settings', label: 'Settings', icon: Settings, short: 'Settings' },
  ] },
]

const MOBILE = ['/', '/plan', '/jobs', '/applications', '/interview']

export function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <img src="./icon.svg" alt="" className="size-10 rounded-xl" />
      <div className="leading-none">
        <div className="font-display text-[17px] font-extrabold">Career Track</div>
        <div className="mt-1 text-[11px] text-muted-foreground">Next role, one day at a time</div>
      </div>
    </div>
  )
}

function SaveBadge() {
  const save = useHub((s) => s.save)
  const map = {
    saved: { icon: <Check className="size-3.5" />, text: 'Saved', tone: 'text-primary' },
    saving: { icon: <LoaderCircle className="size-3.5 animate-spin" />, text: 'Saving', tone: 'text-muted-foreground' },
    error: { icon: <CircleAlert className="size-3.5" />, text: 'Not saved', tone: 'text-destructive' },
  }[save]
  return (
    <span className={cx('glass inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold', map.tone)} title="Saved on this device">
      {map.icon}
      {map.text}
    </span>
  )
}

export function AppShell({ children }: { children: ReactNode }) {
  const name = useHub((s) => s.doc.profile.name)
  const flat = NAV.flatMap((g) => g.items)
  return (
    <div className="min-h-dvh">
      <div className="ambient" aria-hidden>
        <div className="orb" style={{ width: '42vmax', height: '42vmax', right: '-12vmax', top: '-14vmax', background: 'radial-gradient(circle, var(--orb-1), transparent 65%)' }} />
        <div className="orb" style={{ width: '36vmax', height: '36vmax', left: '-12vmax', bottom: '-14vmax', background: 'radial-gradient(circle, var(--orb-2), transparent 65%)' }} />
        <div className="orb" style={{ width: '26vmax', height: '26vmax', left: '30vmax', top: '30vh', background: 'radial-gradient(circle, var(--orb-3), transparent 65%)' }} />
      </div>
      <div className="mx-auto flex max-w-[1400px] gap-4 p-3">
        <aside className="no-print sticky top-3 hidden h-[calc(100dvh-24px)] w-60 shrink-0 lg:block">
          <div className="glass-strong flex h-full flex-col rounded-3xl p-4">
            <Logo />
            <nav aria-label="Main" className="mt-6 flex flex-1 flex-col gap-4 overflow-y-auto">
              {NAV.map((g) => (
                <div key={g.group} className="flex flex-col gap-0.5">
                  <div className="px-3 pb-1 text-[10px] font-bold tracking-[0.16em] text-muted-foreground uppercase">{g.group}</div>
                  {g.items.map(({ to, label, icon: Icon }) => (
                    <NavLink
                      key={to}
                      to={to}
                      end={to === '/'}
                      className={({ isActive }) =>
                        cx('flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold transition', isActive ? 'bg-brand-gradient text-white glow' : 'text-foreground/85 hover:bg-accent')
                      }
                    >
                      <Icon className="size-[18px]" aria-hidden />
                      {label}
                    </NavLink>
                  ))}
                </div>
              ))}
            </nav>
            <div className="mt-3 flex items-center justify-between gap-2 rounded-2xl bg-accent p-2.5 text-xs">
              <span className="truncate font-semibold">{name || 'Welcome'}</span>
              <SaveBadge />
            </div>
          </div>
        </aside>
        <div className="min-w-0 flex-1 pb-24 lg:pb-6">
          <div className="no-print mb-3 flex items-center justify-between lg:hidden">
            <Logo />
            <div className="flex items-center gap-2">
              <SaveBadge />
              <NavLink to="/settings" aria-label="Settings" className="glass rounded-xl p-2">
                <Settings className="size-5" />
              </NavLink>
            </div>
          </div>
          <main className="pt-1 lg:pt-3">{children}</main>
        </div>
      </div>
      <nav aria-label="Main" className="no-print glass-strong fixed inset-x-2 bottom-2 z-40 flex justify-around rounded-2xl p-1.5 lg:hidden" style={{ paddingBottom: 'max(6px, env(safe-area-inset-bottom))' }}>
        {flat
          .filter((i) => MOBILE.includes(i.to))
          .map(({ to, short, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => cx('flex min-w-14 flex-col items-center gap-0.5 rounded-xl px-2 py-1.5 text-[11px] font-semibold', isActive ? 'bg-brand-gradient text-white' : 'text-muted-foreground')}>
              <Icon className="size-5" aria-hidden />
              {short}
            </NavLink>
          ))}
      </nav>
    </div>
  )
}
