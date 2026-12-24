export type Role = 'CUSTOMER' | 'AGENT' | 'TEAM_LEADER' | 'COMPANY_ADMIN'

export interface User {
  id: string
  fullName: string
  email: string
  role: Role
  /** Agents only: whether they get new tickets */
  available: boolean
  tenantId: string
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

export interface SlaInfo {
  firstResponseDueAt: string
  firstRespondedAt: string | null
  resolutionDueAt: string
  resolvedAt: string | null
  /** The deadlines will move forward when the timer continues */
  paused: boolean
  escalated: boolean
}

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
  /** Null for customers */
  sla: SlaInfo | null
  /** The AI found that the customer sounds angry. Always false for customers. */
  unhappy: boolean
}

/** What the current user may do with the ticket right now. The API decides this. */
export interface TicketActions {
  reply: boolean
  note: boolean
  take: boolean
  assign: boolean
  changePriority: boolean
  rate: boolean
  draftReply: boolean
  summarize: boolean
  statuses: TicketStatus[]
}

export interface Rating {
  /** 1 to 5 */
  stars: number
  comment: string | null
}

/** What the AI would change. A value is null if the ticket already has it. */
export interface TriageSuggestion {
  categoryName: string | null
  priority: Priority | null
}

export interface TicketDetail {
  ticket: TicketListItem
  assigneeId: string | null
  actions: TicketActions
  /** Null until the customer has rated the ticket */
  rating: Rating | null
  /** Null unless there is one that the user may accept */
  suggestion: TriageSuggestion | null
}

export interface AttachmentInfo {
  id: string
  fileName: string
  sizeBytes: number
}

interface MessageBase {
  id: string
  createdAt: string
  attachments: AttachmentInfo[]
}

interface WrittenMessage {
  type: 'PUBLIC' | 'NOTE'
  body: string
  authorId: string
  authorName: string
  authorRole: Role
}

/** authorName is null when the system did it, for example an automatic assignment. */
type TicketEvent = { type: 'EVENT'; authorName: string | null } & (
  | { eventType: 'STATUS_CHANGED'; eventValue: TicketStatus }
  | { eventType: 'PRIORITY_CHANGED' | 'ESCALATED'; eventValue: Priority }
  | { eventType: 'ASSIGNED' | 'CATEGORY_CHANGED'; eventValue: string }
)

export type Message = MessageBase & (WrittenMessage | TicketEvent)
