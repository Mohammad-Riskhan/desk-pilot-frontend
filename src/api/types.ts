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
