import chevronDown from '@guardio/assets/home/d-chevron-down-sm.svg'
import help from '@guardio/assets/home/d-circle-help.svg'
import logo from '@guardio/assets/home/logo.svg'
import { account, todosPage } from '@guardio/data'

import { href } from '../router'
import { Avatar, CountBadge } from './ui'

type NavId = 'home' | 'todos' | 'assets' | 'activity'

// My Assets and Activity have no page yet, so they still lead Home.
// Not in Figma: "To do" carries the open count, as the mobile tab bar marks To do's.
// Grey CountBadge, not the mobile red dot: red belongs to At risk.
const NAV: { id: NavId; label: string; href: string; menu?: boolean; count?: number }[] = [
  { id: 'home', label: 'Home', href: href.home },
  { id: 'todos', label: 'To do', href: href.todos(), count: todosPage.openCount },
  { id: 'assets', label: 'My Assets', href: href.home, menu: true },
  { id: 'activity', label: 'Activity', href: href.home },
]

/**
 * `minimal` is the old Settings header from Figma: logo only. `active` marks the current page;
 * `account` marks the avatar, which leads to the Account page.
 */
export function Header({ minimal = false, active = 'home' }: { minimal?: boolean; active?: NavId | 'account' }) {
  return (
    <header
      className={`flex ${minimal ? 'h-[72px]' : 'min-h-[81px]'} items-center justify-between gap-4 border-b border-accent bg-background px-4 md:px-8`}
    >
      <div className="flex min-w-0 flex-1 items-center gap-4 md:gap-10">
        <a href={href.home} aria-label="Guardio home" className="shrink-0">
          <img src={logo} alt="Guardio" />
        </a>
        {!minimal && (
          <nav className="flex min-w-0 items-center gap-3 overflow-x-auto">
            {NAV.map((item) => (
              <a
                key={item.label}
                href={item.href}
                aria-current={item.id === active ? 'page' : undefined}
                aria-label={item.count ? `${item.label}, ${item.count} open` : undefined}
                className={`flex shrink-0 items-center ${item.count ? 'gap-2' : 'gap-1'} rounded-sm px-4 py-2 whitespace-nowrap text-body-lg text-text-primary ${
                  item.id === active ? 'bg-accent font-medium' : 'hover:bg-surface'
                }`}
              >
                {item.label}
                {item.count ? <CountBadge>{item.count}</CountBadge> : null}
                {item.menu && <img src={chevronDown} alt="" />}
              </a>
            ))}
          </nav>
        )}
      </div>
      {!minimal && (
        <div className="flex shrink-0 items-center gap-5">
          <span className="hidden rounded-lg md:inline bg-issue-bg px-2.5 py-0.5 text-body-md font-medium text-issue-text">
            Beta
          </span>
          <button type="button" aria-label="Help" className="hidden cursor-pointer md:block">
            <img src={help} alt="" />
          </button>
          {/* Not in Figma: the design has no entry point to Settings on desktop. */}
          <a
            href={href.settings()}
            aria-label="Account"
            title="Account"
            aria-current={active === 'account' ? 'page' : undefined}
            className={`rounded-full hover:opacity-80 ${active === 'account' ? 'ring-2 ring-border-selected ring-offset-2' : ''}`}
          >
            <Avatar tone="amber">
              {account.firstName[0]}
              {account.lastName[0]}
            </Avatar>
          </a>
        </div>
      )}
    </header>
  )
}
