import { api } from './axios'
import type { Category } from './types'

export type CategoryInput = Omit<Category, 'id'>

export const getCategories = () => api.get<Category[]>('/categories').then((res) => res.data)

/** Creates a category, or changes the one with the given id. */
export const saveCategory = ({ id, input }: { id?: string; input: CategoryInput }) =>
  (id
    ? api.put<Category>(`/categories/${id}`, input)
    : api.post<Category>('/categories', input)
  ).then((res) => res.data)
