import { api } from './axios'
import type { Priority, TicketStatus } from './types'

export interface ReportFilter {
  /** Dates as yyyy-mm-dd. Both are included. */
  from: string
  to: string
  categoryId?: string
  /** Agents always get their own numbers, whatever this says */
  agentId?: string
}

export interface Satisfaction {
  name: string
  ratings: number
  /** 1 or 2 stars */
  lowRatings: number
  avgRating: number | null
  /** Tickets where the customer sounded angry to the AI */
  unhappyTickets: number
}

/** Averages and percentages are null when there is nothing to calculate them from. */
export interface Report {
  summary: {
    created: number
    resolved: number
    avgFirstResponseMinutes: number | null
    avgResolutionMinutes: number | null
    slaMetPercent: number | null
    avgRating: number | null
    ratings: number
  }
  daily: { date: string; created: number; resolved: number }[]
  backlogByStatus: { status: TicketStatus; count: number }[]
  backlogByPriority: { priority: Priority; count: number }[]
  agents: {
    name: string
    resolved: number
    avgHandlingMinutes: number | null
    avgRating: number | null
    slaBreaches: number
  }[]
  satisfactionByCategory: Satisfaction[]
  satisfactionByAgent: Satisfaction[]
}

export const getReport = (filter: ReportFilter) =>
  api
    .get<Report>('/reports', {
      params: { ...filter, zone: Intl.DateTimeFormat().resolvedOptions().timeZone },
    })
    .then((res) => res.data)
