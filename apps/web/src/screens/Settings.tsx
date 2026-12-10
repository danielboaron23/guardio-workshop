// Desktop Account page — one scrolling page with a section menu (design canvas "Account — web").
// Each section is deep-linkable: #/settings/<section> scrolls to it.
import arrowRight from '@guardio/assets/home/m-arrow-right-link.svg'
import plus from '@guardio/assets/home/m-plus.svg'
import checkCircle from '@guardio/assets/settings/check-circle.svg'
import dollarCircle from '@guardio/assets/settings/dollar-circle.svg'
import logoutIcon from '@guardio/assets/settings/logout.svg'
import receiptDollar from '@guardio/assets/settings/receipt-dollar.svg'
import visa from '@guardio/assets/settings/visa.svg'
import {
  account,
  ACCOUNT_SECTIONS,
  emailPreferences,
  helpLinks,
  protectionSettings,
  subscription,
  type AccountSectionId,
} from '@guardio/data'
import { useEffect, useState, type ReactNode } from 'react'

import { Button, ConfirmDialog, Field, ToggleGroups } from '../components/settings-ui'
import { Avatar, Card, StatusBadge } from '../components/ui'
import { href } from '../router'

export function Settings({ section }: { section: AccountSectionId }) {
  const visible = useVisibleSection()

  // Follow deep links and menu clicks: scroll the chosen section into view.
  useEffect(() => {
    if (section === 'plan') window.scrollTo({ top: 0 })
    else document.getElementById(section)?.scrollIntoView({ block: 'start' })
  }, [section])

  const current = visible ?? section
  return (
    <main className="mx-auto flex w-full max-w-[1200px] flex-col gap-8 px-4 pt-6 pb-16 md:px-8 md:pt-10">
      <div className="flex flex-col gap-1.5">
        <h1 className="text-headline-md font-semibold text-text-strong">Account</h1>
        <p className="text-body-lg text-text-secondary">
          Manage your plan, billing, profile and how Guardio protects you.
        </p>
      </div>

      <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:gap-10">
        <nav
          aria-label="Account sections"
          className="-mx-4 flex gap-1 overflow-x-auto border-b border-border px-4 pb-2 lg:sticky lg:top-6 lg:mx-0 lg:w-60 lg:shrink-0 lg:flex-col lg:border-0 lg:px-0 lg:pb-0"
        >
          {ACCOUNT_SECTIONS.map((s) => (
            <a
              key={s.id}
              href={href.settings(s.id)}
              aria-current={s.id === current ? 'true' : undefined}
              className={`shrink-0 rounded-sm px-3 py-2.5 text-body-md whitespace-nowrap text-text-primary ${
                s.id === current ? 'bg-accent font-medium text-text-strong' : 'hover:bg-accent'
              }`}
            >
              {s.label}
            </a>
          ))}
        </nav>

        <div className="flex min-w-0 flex-1 flex-col gap-12">
          <PlanSection />
          <BillingSection />
          <ProfileSection />
          <SecuritySection />
          <Section id="protection" title="Protection settings" description="Changes apply right away on this browser.">
            <ToggleGroups groups={protectionSettings} />
          </Section>
          <Section id="emails" title="Emails from Guardio" description="Choose which emails we send you.">
            <ToggleGroups groups={emailPreferences} />
          </Section>
          <FamilySection />
          <HelpSection />
        </div>
      </div>
    </main>
  )
}

/** The last section whose top has scrolled past the upper part of the screen, so the menu follows scrolling. */
function useVisibleSection() {
  const [visible, setVisible] = useState<AccountSectionId>()
  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      let current: AccountSectionId | undefined
      for (const s of ACCOUNT_SECTIONS) {
        const el = document.getElementById(s.id)
        if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.3) current = s.id
      }
      setVisible(current ?? ACCOUNT_SECTIONS[0].id)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [])
  return visible
}

function Section({
  id,
  title,
  description,
  action,
  children,
}: {
  id: AccountSectionId
  title: string
  description?: string
  action?: ReactNode
  children: ReactNode
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="flex scroll-mt-6 flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 id={`${id}-title`} className="text-title-lg font-semibold text-text-strong">
            {title}
          </h2>
          {description && <p className="text-body-md text-text-secondary">{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}

function PlanSection() {
  const s = subscription
  const [confirmCancel, setConfirmCancel] = useState(false)
  const stats = [
    { label: 'Members', value: `${s.membersUsed} of ${s.membersMax}`, note: s.membersBody },
    { label: 'Protections', value: '2 of 4 on', note: s.protectionsBody },
    { label: 'Renews on', value: s.nextBilling, note: s.billingCycle },
  ]
  return (
    <section
      id="plan"
      aria-labelledby="plan-title"
      className="flex scroll-mt-6 flex-col gap-6 rounded-lg border border-border bg-background p-5 md:p-8"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1.5">
          <span className="text-body-md font-medium text-text-secondary">Your plan</span>
          <h2 id="plan-title" className="text-headline-md font-semibold text-text-strong">
            {s.plan}
          </h2>
        </div>
        <span className="flex items-center gap-1.5 rounded-full bg-success-subtle px-3 py-1 text-label-sm font-medium text-success-subtle-foreground">
          <img src={checkCircle} alt="" className="size-4" />
          {s.status}
        </span>
      </div>

      <dl className="flex flex-wrap gap-x-12 gap-y-5">
        {stats.map((stat) => (
          <div key={stat.label} className="flex flex-col gap-0.5">
            <dt className="text-body-md text-text-secondary">{stat.label}</dt>
            <dd className="text-title-xl font-semibold text-text-strong">{stat.value}</dd>
            <dd className="text-body-md text-text-secondary">{stat.note}</dd>
          </div>
        ))}
      </dl>

      <ul className="grid grid-cols-1 gap-x-10 border-t border-border sm:grid-cols-2" aria-label="Protections">
        {s.protections.map((p) => (
          <li key={p.id} className="flex items-center gap-3 border-b border-border py-3.5 text-body-lg text-text-primary">
            <span className="flex-1">{p.label}</span>
            <StatusBadge on={p.on} />
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-md border border-warning/40 bg-warning/10 p-4">
        <div className="flex min-w-[200px] flex-1 flex-col gap-0.5">
          <p className="text-title-sm font-semibold text-text-strong">Scam SMS and call protection need the Guardio app</p>
          <p className="text-body-md text-text-primary">Install Guardio on your phone to turn them on.</p>
        </div>
        <Button variant="outline" size="sm">
          Get the app
        </Button>
      </div>

      <div className="flex flex-wrap gap-3">
        <Button>Manage plan</Button>
        <Button variant="ghost" onClick={() => setConfirmCancel(true)}>
          Cancel subscription
        </Button>
      </div>

      <ConfirmDialog
        open={confirmCancel}
        title="Cancel your Family plan?"
        body={`You and your family stay protected until ${s.nextBilling}. After that, Guardio stops protecting everyone on the plan.`}
        cancelLabel="Keep my plan"
        confirmLabel="Cancel subscription"
        destructive
        onConfirm={() => setConfirmCancel(false)}
        onClose={() => setConfirmCancel(false)}
      />
    </section>
  )
}

function BillingSection() {
  const s = subscription
  const cards = [
    { icon: dollarCircle, title: 'Next payment', body: `${s.nextBilling} · ${s.billingCycle.toLowerCase()}` },
    { icon: visa, title: 'Payment method', body: s.paymentMethod, action: 'Update card' },
    { icon: receiptDollar, title: 'Invoices', body: s.invoices, action: s.invoicesLink },
  ]
  return (
    <Section id="billing" title="Billing">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,220px),1fr))] gap-4">
        {cards.map((c) => (
          <Card key={c.title} className="flex flex-col gap-3 p-6">
            <img src={c.icon} alt="" className="size-6" />
            <div className="flex flex-col gap-0.5">
              <h3 className="text-title-md font-semibold text-text-primary">{c.title}</h3>
              <p className="text-body-md text-text-secondary">{c.body}</p>
            </div>
            {c.action && (
              <div className="mt-auto pt-1">
                <Button variant="outline" size="sm">
                  {c.action}
                </Button>
              </div>
            )}
          </Card>
        ))}
      </div>
    </Section>
  )
}

const SAVED_PROFILE = { first: account.firstName, last: account.lastName, phone: `${account.phonePrefix} ${account.phone}` }

function ProfileSection() {
  const [form, setForm] = useState(SAVED_PROFILE)
  const [saved, setSaved] = useState(false)
  const dirty = form.first !== SAVED_PROFILE.first || form.last !== SAVED_PROFILE.last || form.phone !== SAVED_PROFILE.phone
  const firstError = form.first.trim() ? undefined : 'Enter your first name.'
  const lastError = form.last.trim() ? undefined : 'Enter your last name.'
  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [key]: e.target.value })
    setSaved(false)
  }
  return (
    <Section id="profile" title="Profile">
      <Card className="p-5 md:p-8">
        <form
          className="flex flex-col gap-6"
          noValidate
          onSubmit={(e) => {
            e.preventDefault()
            if (!firstError && !lastError) setSaved(true)
          }}
        >
          {saved && (
            <p role="status" className="flex items-center gap-2 rounded-md bg-success-subtle px-4 py-3 text-body-md font-medium text-success-subtle-foreground">
              <img src={checkCircle} alt="" className="size-4" />
              Profile saved
            </p>
          )}
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,280px),1fr))] gap-5">
            <Field label="First name" required value={form.first} onChange={set('first')} error={firstError} autoComplete="given-name" />
            <Field label="Last name" required value={form.last} onChange={set('last')} error={lastError} autoComplete="family-name" />
            <Field label="Email" type="email" defaultValue={account.email} disabled hint="To change your email, contact support." />
            <Field label="Phone number" type="tel" value={form.phone} onChange={set('phone')} autoComplete="tel" />
          </div>
          <div className="flex gap-3">
            <Button type="submit" variant="outline" disabled={!dirty || !!firstError || !!lastError}>
              Save changes
            </Button>
            <Button variant="ghost" disabled={!dirty} onClick={() => setForm(SAVED_PROFILE)}>
              Cancel
            </Button>
          </div>
        </form>
      </Card>
    </Section>
  )
}

function SecuritySection() {
  const [changingPassword, setChangingPassword] = useState(false)
  const [confirmLogout, setConfirmLogout] = useState(false)
  return (
    <Section id="security" title="Sign-in and security">
      <Card className="divide-y divide-border">
        <div className="flex flex-col gap-5 p-5">
          <div className="flex items-center gap-4">
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <h3 className="text-title-md font-semibold text-text-primary">Password</h3>
              <p className="text-body-md text-text-secondary">Reset or update your password.</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              aria-expanded={changingPassword}
              onClick={() => setChangingPassword(!changingPassword)}
            >
              {changingPassword ? 'Close' : 'Change'}
            </Button>
          </div>
          {changingPassword && (
            <form className="flex max-w-[400px] flex-col gap-5" onSubmit={(e) => e.preventDefault()}>
              <Field label="Current password" type="password" autoComplete="current-password" />
              <Field label="New password" type="password" hint="Minimum 6 characters" autoComplete="new-password" />
              <div className="flex gap-3">
                <Button type="submit" variant="outline" size="sm">
                  Save password
                </Button>
              </div>
            </form>
          )}
        </div>
        <div className="flex items-center gap-4 p-5">
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <h3 className="text-title-md font-semibold text-text-primary">Log out</h3>
            <p className="text-body-md text-text-secondary">Turns off protection on this browser.</p>
          </div>
          <Button variant="destructive" size="sm" onClick={() => setConfirmLogout(true)}>
            <img src={logoutIcon} alt="" className="size-4" />
            Log out
          </Button>
        </div>
      </Card>
      <ConfirmDialog
        open={confirmLogout}
        title="Log out of Guardio?"
        body="Protection turns off on this browser until you log in again."
        cancelLabel="Stay logged in"
        confirmLabel="Log out"
        destructive
        onConfirm={() => setConfirmLogout(false)}
        onClose={() => setConfirmLogout(false)}
      />
    </Section>
  )
}

function FamilySection() {
  const s = subscription
  return (
    <Section
      id="family"
      title={`Family members (${s.membersUsed} of ${s.membersMax})`}
      description="Everyone on your plan gets the same protection."
      action={
        <Button variant="outline" size="sm">
          <img src={plus} alt="" className="size-4 invert" />
          Add member
        </Button>
      }
    >
      <ul className="flex flex-col gap-3">
        {s.members.map((m) => (
          <li key={m.id}>
            <Card className="flex items-center gap-4 p-4">
              <Avatar tone={m.owner ? 'amber' : 'neutral'}>{m.initials}</Avatar>
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="text-title-md font-semibold text-text-primary">{m.name}</span>
                <span className="text-body-md text-text-secondary">{m.role}</span>
              </div>
              {!m.owner && (
                <Button variant="subtle" size="sm" aria-label={`Manage ${m.name}`}>
                  Manage
                </Button>
              )}
            </Card>
          </li>
        ))}
      </ul>
    </Section>
  )
}

function HelpSection() {
  return (
    <Section id="help" title="Get help">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,260px),1fr))] gap-4">
        {helpLinks.map((link) => (
          <Card key={link.id} className="flex flex-col gap-3 p-6">
            <div className="flex flex-col gap-0.5">
              <h3 className="text-title-md font-semibold text-text-primary">{link.title}</h3>
              <p className="text-body-md text-text-secondary">{link.body}</p>
            </div>
            {/* No help pages in this demo yet; a plain "#" link would send the hash router Home. */}
            <button
              type="button"
              className="mt-auto flex w-fit cursor-pointer items-center gap-2 text-body-md font-medium text-text-link hover:underline"
            >
              {link.action}
              <img src={arrowRight} alt="" />
            </button>
          </Card>
        ))}
      </div>
    </Section>
  )
}
