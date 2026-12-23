export type Role = 'CUSTOMER' | 'AGENT' | 'TEAM_LEADER' | 'COMPANY_ADMIN'

export interface User {
  id: string
  fullName: string
  email: string
  role: Role
  companyCode: string
  companyName: string
}

export interface AuthResponse {
  token: string
  expiresAt: string
  user: User
}

/** The error format returned by every API endpoint (SPEC section 8). */
export interface ApiError {
  timestamp: string
  status: number
  code: string
  message: string
  fieldErrors: { field: string; message: string }[]
}

export interface Page<T> {
  items: T[]
  page: number
  totalPages: number
  totalItems: number
}

export const priorities = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'] as const
export type Priority = (typeof priorities)[number]

export interface Category {
  id: string
  name: string
  defaultPriority: Priority
}

/** A user as the company admin sees it. An agent with no categories handles all of them. */
export interface UserListItem {
  id: string
  fullName: string
  email: string
  role: Role
  categoryIds: string[]
}

export type TicketStatus =
  | 'NEW'
  | 'OPEN'
  | 'IN_PROGRESS'
  | 'WAITING_ON_CUSTOMER'
  | 'RESOLVED'
  | 'CLOSED'

export interface TicketListItem {
  id: string
  /** Readable number, for example ACME-1042 */
  key: string
  subject: string
  status: TicketStatus
  priority: Priority
  categoryName: string
  customerName: string
  assigneeName: string | null
  createdAt: string
  updatedAt: string
}

/** What the current user may do with the ticket right now. The API decides this. */
export interface TicketActions {
  reply: boolean
  note: boolean
  take: boolean
  assign: boolean
  changePriority: boolean
  statuses: TicketStatus[]
}

export interface TicketDetail {
  ticket: TicketListItem
  assigneeId: string | null
  actions: TicketActions
}

export interface AttachmentInfo {
  id: string
  fileName: string
  sizeBytes: number
}

interface MessageBase {
  id: string
  authorId: string
  authorName: string
  authorRole: Role
  createdAt: string
  attachments: AttachmentInfo[]
}

export type Message = MessageBase &
  (
    | { type: 'PUBLIC' | 'NOTE'; body: string }
    | { type: 'EVENT'; eventType: 'STATUS_CHANGED'; eventValue: TicketStatus }
    | { type: 'EVENT'; eventType: 'PRIORITY_CHANGED'; eventValue: Priority }
    | { type: 'EVENT'; eventType: 'ASSIGNED'; eventValue: string }
  )
