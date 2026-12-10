// Building blocks of the desktop Settings pages (Figma "✔️ Collapsible Card", "✔️ TabList").
import chevronDown from '@guardio/assets/settings/chevron-down.svg'
import type { Toggle } from '@guardio/data'
import { useEffect, useId, useRef, useState, type ReactNode } from 'react'

export function CollapsibleCard({
  label,
  title,
  titleSize = 'lg',
  summary,
  children,
  defaultOpen = false,
}: {
  label?: string
  title?: string
  titleSize?: 'lg' | 'xl'
  summary: ReactNode
  children?: ReactNode
  defaultOpen?: boolean
}) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <section className="rounded-md border border-border bg-background">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => children && setOpen(!open)}
        className={`flex w-full items-center gap-8 p-8 text-left ${children ? 'cursor-pointer' : 'cursor-default'}`}
      >
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex flex-col gap-1.5">
            {label && <span className="text-body-md font-medium text-text-secondary">{label}</span>}
            {title && (
              <span className={`font-semibold text-text-primary ${titleSize === 'xl' ? 'text-title-xl' : 'text-title-lg'}`}>
                {title}
              </span>
            )}
          </div>
          <div className="flex h-6 items-center gap-4 text-body-lg text-text-primary">{summary}</div>
        </div>
        <img src={chevronDown} alt="" className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && children && (
        <div className="px-8 pb-8">
          <div className="border-t border-border pt-6">{children}</div>
        </div>
      )}
    </section>
  )
}

export function IconText({ icon, children, className = '' }: { icon: string; children: ReactNode; className?: string }) {
  return (
    <span className={`flex min-w-0 items-center gap-2 ${className}`}>
      <img src={icon} alt="" className="shrink-0" />
      <span className="truncate">{children}</span>
    </span>
  )
}

export const Divider = () => <span className="h-full w-px shrink-0 bg-border" />

export function Switch({ on, onChange, label }: { on: boolean; onChange: (on: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={`flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors ${
        on ? 'justify-end bg-info' : 'justify-start bg-switch-off'
      }`}
    >
      <span className="size-4 rounded-full bg-background shadow-sm" />
    </button>
  )
}

/** Groups of bordered rows with a title, a description and a switch. */
export function ToggleGroups({ groups }: { groups: { group: string; items: Toggle[] }[] }) {
  const [state, setState] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(groups.flatMap((g) => g.items.map((i) => [i.id, i.on]))),
  )
  return (
    <div className="flex flex-col gap-6">
      {groups.map((group) => (
        <div key={group.group} className="flex flex-col gap-2">
          <h3 className="text-body-md text-text-secondary">{group.group}</h3>
          <div className="flex flex-col gap-3">
            {group.items.map((item) => (
              <div key={item.id} className="flex items-start justify-between gap-6 rounded-md border border-border bg-background p-5">
                <div className="flex max-w-[520px] flex-col gap-2">
                  <p className="text-body-lg text-text-primary">{item.title}</p>
                  <p className="text-body-md text-text-secondary">
                    {item.body}{' '}
                    {item.learnMore && (
                      <a href="#" className="text-text-primary underline" onClick={(e) => e.preventDefault()}>
                        Learn more
                      </a>
                    )}
                  </p>
                </div>
                <Switch on={state[item.id]} label={item.title} onChange={(on) => setState({ ...state, [item.id]: on })} />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

export function Field({
  label,
  required,
  hint,
  error,
  ...input
}: {
  label: string
  required?: boolean
  hint?: string
  /** Shown in red under the field instead of the hint; marks the field invalid. */
  error?: string
} & React.InputHTMLAttributes<HTMLInputElement>) {
  const helpId = useId()
  const help = error ?? hint
  return (
    <label className="flex min-w-0 flex-col gap-1.5">
      <span className="text-body-md font-medium text-text-primary">
        {label} {required && <span className="text-destructive">*</span>}
      </span>
      <input
        {...input}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={help ? helpId : undefined}
        className={`h-10 min-w-0 rounded-sm border bg-background px-3 text-body-md text-text-primary outline-none disabled:bg-accent disabled:text-text-secondary ${
          error ? 'border-destructive' : 'border-border focus:border-border-selected'
        }`}
      />
      {help && (
        <span id={helpId} className={`text-body-sm ${error ? 'text-destructive' : 'text-text-secondary'}`}>
          {help}
        </span>
      )}
    </label>
  )
}

export function Button({
  variant = 'primary',
  size = 'md',
  children,
  ...props
}: {
  variant?: 'primary' | 'outline' | 'destructive' | 'ghost' | 'subtle'
  size?: 'sm' | 'md'
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const styles = {
    primary: 'bg-primary text-primary-foreground hover:opacity-90',
    outline: 'border border-border bg-background text-text-primary hover:bg-surface',
    destructive: 'border border-destructive bg-background text-destructive hover:bg-surface',
    ghost: 'text-text-primary hover:bg-accent',
    subtle: 'bg-accent text-text-primary hover:bg-border',
  }[variant]
  const sizes = { sm: 'h-9 px-4 text-body-md', md: 'h-11 px-5 text-body-lg' }[size]
  return (
    <button
      type="button"
      {...props}
      className={`inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-sm font-medium whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text-secondary ${sizes} ${styles}`}
    >
      {children}
    </button>
  )
}

/**
 * Modal confirmation for actions people may regret (log out, cancel the plan).
 * Native <dialog>: traps focus, closes on Escape, returns focus to the trigger.
 */
export function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel,
  cancelLabel = 'Cancel',
  destructive = false,
  onConfirm,
  onClose,
}: {
  open: boolean
  title: string
  body: string
  confirmLabel: string
  cancelLabel?: string
  destructive?: boolean
  onConfirm: () => void
  onClose: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const bodyId = useId()
  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      aria-labelledby={titleId}
      aria-describedby={bodyId}
      className="m-auto w-[425px] max-w-[calc(100vw-2rem)] rounded-lg border border-border bg-background p-0 text-text-primary shadow-lg backdrop:bg-text-strong/60"
    >
      <div className="flex flex-col gap-4 p-6">
        <h2 id={titleId} className="text-title-xl font-semibold text-text-strong">
          {title}
        </h2>
        <p id={bodyId} className="text-body-lg text-text-primary">
          {body}
        </p>
        <div className="flex flex-wrap justify-end gap-3 pt-2">
          <Button variant="ghost" size="sm" onClick={onClose} autoFocus>
            {cancelLabel}
          </Button>
          <Button variant={destructive ? 'destructive' : 'primary'} size="sm" onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </dialog>
  )
}
