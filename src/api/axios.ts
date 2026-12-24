import axios from 'axios'
import { endSession, getToken } from '@/auth/session'
import type { ApiError } from './types'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api/v1',
})

api.interceptors.request.use((config) => {
  const token = getToken()
  if (token) config.headers.set('Authorization', `Bearer ${token}`)
  return config
})

api.interceptors.response.use(undefined, (error: unknown) => {
  // A 401 without a token is just a failed login, not an expired session.
  if (
    axios.isAxiosError(error) &&
    error.response?.status === 401 &&
    error.config?.headers.has('Authorization')
  ) {
    endSession({ expired: true })
  }
  return Promise.reject(error)
})

export const isNotFound = (error: unknown) =>
  axios.isAxiosError(error) && error.response?.status === 404

/** Returns translation keys for an error, the most specific first. */
export function errorKeys(error: unknown): string[] {
  if (axios.isAxiosError<ApiError>(error)) {
    if (!error.response) return ['common.networkError']
    return [`errors.${error.response.data?.code}`, 'common.unknownError']
  }
  return ['common.unknownError']
}
