import {
  ChartColumn,
  Inbox,
  ScrollText,
  Settings,
  Tags,
  Ticket,
  Timer,
  Users,
  type LucideIcon,
} from 'lucide-react'
import type { Role } from '@/api/types'

export interface NavItem {
  path: string
  labelKey: string
  icon: LucideIcon
  roles: Role[]
}

/** Every main page, with the roles that can open it (SPEC section 3). The first match is the role's home page. */
export const navItems: NavItem[] = [
  { path: '/tickets', labelKey: 'nav.myTickets', icon: Ticket, roles: ['CUSTOMER'] },
  { path: '/queue', labelKey: 'nav.queue', icon: Inbox, roles: ['AGENT', 'TEAM_LEADER', 'COMPANY_ADMIN'] },
  { path: '/reports', labelKey: 'nav.reports', icon: ChartColumn, roles: ['AGENT', 'TEAM_LEADER', 'COMPANY_ADMIN'] },
  { path: '/audit', labelKey: 'nav.audit', icon: ScrollText, roles: ['TEAM_LEADER', 'COMPANY_ADMIN'] },
  { path: '/users', labelKey: 'nav.users', icon: Users, roles: ['COMPANY_ADMIN'] },
  { path: '/categories', labelKey: 'nav.categories', icon: Tags, roles: ['COMPANY_ADMIN'] },
  { path: '/sla', labelKey: 'nav.sla', icon: Timer, roles: ['COMPANY_ADMIN'] },
  { path: '/settings', labelKey: 'nav.settings', icon: Settings, roles: ['COMPANY_ADMIN'] },
]

export const navItemsFor = (role: Role) => navItems.filter((item) => item.roles.includes(role))
