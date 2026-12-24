import { api } from './axios'
import { saveFile } from '@/lib/saveFile'
import type {
  AttachmentInfo,
  Message,
  Page,
  Priority,
  Rating,
  TicketDetail,
  TicketListItem,
  TicketStatus,
} from './types'

export type TicketView = 'MINE' | 'UNASSIGNED' | 'OPEN' | 'ESCALATED' | 'FINISHED'

export interface TicketFilter {
  /** Staff only; customers always get all their own tickets */
  view?: TicketView
  search: string
  page: number
}

export interface NewTicketInput {
  subject: string
  description: string
  categoryId: string
  /** Only when staff create a ticket for a customer */
  customerEmail?: string
  files: File[]
}

export interface NewMessageInput {
  body: string
  internal: boolean
  files: File[]
}

export type TicketChange =
  | { type: 'status'; status: TicketStatus }
  | { type: 'priority'; priority: Priority }
  | { type: 'assignee'; agentId: string }
  | { type: 'take' }

export interface AgentOption {
  id: string
  fullName: string
  available: boolean
}

function toFormData({ files, ...fields }: NewTicketInput | NewMessageInput) {
  const form = new FormData()
  for (const [name, value] of Object.entries(fields)) {
    if (value !== undefined) form.append(name, String(value))
  }
  for (const file of files) form.append('files', file)
  return form
}

export const getTickets = (filter: TicketFilter) =>
  api.get<Page<TicketListItem>>('/tickets', { params: filter }).then((res) => res.data)

export const getTicket = (id: string) =>
  api.get<TicketDetail>(`/tickets/${id}`).then((res) => res.data)

export const createTicket = (input: NewTicketInput) =>
  api.post<TicketDetail>('/tickets', toFormData(input)).then((res) => res.data)

export function changeTicket(id: string, { type, ...body }: TicketChange) {
  const request =
    type === 'take'
      ? api.post<TicketDetail>(`/tickets/${id}/take`)
      : api.put<TicketDetail>(`/tickets/${id}/${type}`, body)
  return request.then((res) => res.data)
}

export const rateTicket = (id: string, rating: Rating) =>
  api.post<TicketDetail>(`/tickets/${id}/rating`, rating).then((res) => res.data)

export const decideSuggestion = (id: string, accept: boolean) =>
  api.post<TicketDetail>(`/tickets/${id}/suggestion`, { accept }).then((res) => res.data)

export const getMessages = (ticketId: string) =>
  api.get<Message[]>(`/tickets/${ticketId}/messages`).then((res) => res.data)

export const addMessage = (ticketId: string, input: NewMessageInput) =>
  api.post<Message>(`/tickets/${ticketId}/messages`, toFormData(input)).then((res) => res.data)

export const getAgents = () => api.get<AgentOption[]>('/users/agents').then((res) => res.data)

/** The API needs the token, so the file is fetched first and then given to the browser to save. */
export async function downloadAttachment({ id, fileName }: AttachmentInfo) {
  const { data } = await api.get<Blob>(`/attachments/${id}`, { responseType: 'blob' })
  saveFile(fileName, data)
}
