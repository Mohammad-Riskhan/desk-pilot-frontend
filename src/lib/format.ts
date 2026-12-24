import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

/** Shows a UTC time from the API in the user's language and time zone. */
export function useFormatTime() {
  const { i18n } = useTranslation()
  const format = new Intl.DateTimeFormat(i18n.resolvedLanguage, {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
  return (time: string) => format.format(new Date(time))
}

/** Shows a length of time in its largest whole unit, for example "3 hours". */
export function useFormatDuration() {
  const { i18n } = useTranslation()
  return (milliseconds: number) => {
    const minutes = Math.floor(milliseconds / 60_000)
    const [value, unit] =
      minutes < 60
        ? [minutes, 'minute']
        : minutes < 48 * 60
          ? [Math.floor(minutes / 60), 'hour']
          : [Math.floor(minutes / (24 * 60)), 'day']
    return new Intl.NumberFormat(i18n.resolvedLanguage, {
      style: 'unit',
      unit,
      unitDisplay: 'long',
    }).format(value)
  }
}

/** The current time, updated twice a minute. */
export function useNow() {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30_000)
    return () => clearInterval(timer)
  }, [])
  return now
}

export function formatFileSize(bytes: number) {
  return bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`
}
