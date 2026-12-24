import { api } from './axios'
import type { Page, UserListItem } from './types'

export type UserGroup = 'STAFF' | 'CUSTOMERS'

export interface UserFilter {
  group: UserGroup
  search: string
  page: number
}

export const staffRoles = ['AGENT', 'TEAM_LEADER'] as const

export interface UpdateStaffInput {
  fullName: string
  role: (typeof staffRoles)[number]
  categoryIds: string[]
}

export interface CreateStaffInput extends UpdateStaffInput {
  email: string
  password: string
}

export const setAvailable = (available: boolean) =>
  api.put('/users/me/availability', { available })

export const getUsers = (filter: UserFilter) =>
  api.get<Page<UserListItem>>('/users', { params: filter }).then((res) => res.data)

export const createStaff = (input: CreateStaffInput) =>
  api.post<UserListItem>('/users', input).then((res) => res.data)

export const updateStaff = ({ id, input }: { id: string; input: UpdateStaffInput }) =>
  api.put<UserListItem>(`/users/${id}`, input).then((res) => res.data)
