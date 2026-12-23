import { useSyncExternalStore } from 'react'

const KEY = 'deskpilot.token'

let expired = false
const listeners = new Set<() => void>()

const notify = () => listeners.forEach((listener) => listener())

function subscribe(listener: () => void) {
  listeners.add(listener)
  // Follows a login or logout in another tab
  window.addEventListener('storage', listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', listener)
  }
}

export const getToken = () => localStorage.getItem(KEY)

export const useToken = () => useSyncExternalStore(subscribe, getToken)

export function startSession(token: string) {
  expired = false
  localStorage.setItem(KEY, token)
  notify()
}

export function endSession(options: { expired: boolean } = { expired: false }) {
  expired = options.expired
  localStorage.removeItem(KEY)
  notify()
}

/** True when the last session ended because the token was no longer valid. */
export const sessionExpired = () => expired
