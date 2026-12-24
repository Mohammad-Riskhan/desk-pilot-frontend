import { api } from './axios'
import type { Page } from './types'

export const auditActions = [
  'LOGIN',
  'TICKET_STATUS_CHANGED',
  'TICKET_PRIORITY_CHANGED',
  'TICKET_CATEGORY_CHANGED',
  'TICKET_ASSIGNED',
  'TICKET_ESCALATED',
  'USER_CREATED',
  'USER_RENAMED',
  'USER_ROLE_CHANGED',
  'USER_CATEGORIES_CHANGED',
  'CATEGORY_CREATED',
  'CATEGORY_RENAMED',
  'CATEGORY_PRIORITY_CHANGED',
  'SLA_TARGET_CHANGED',
  'COMPANY_RENAMED',
  'AI_SWITCHED',
] as const
export type AuditAction = (typeof auditActions)[number]

export interface AuditEntry {
  id: string
  action: AuditAction
  /** Null when the system did it */
  actorName: string | null
  /** What was changed, for example a ticket number or a user's name */
  subject: string
  before: string | null
  after: string | null
  createdAt: string
}

export interface AuditFilter {
  action?: AuditAction
  search: string
  page: number
}

export const getAuditLog = (filter: AuditFilter) =>
  api.get<Page<AuditEntry>>('/audit', { params: filter }).then((res) => res.data)
