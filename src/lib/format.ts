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

/** Shows a length of time in its largest unit, for example "3 h" or, with one digit, "3.5 h". */
export function useFormatDuration() {
  const { t } = useTranslation()
  return (milliseconds: number, digits = 0) => {
    const minutes = milliseconds / 60_000
    const [value, unit] =
      minutes < 60
        ? [minutes, 'minutes']
        : minutes < 48 * 60
          ? [minutes / 60, 'hours']
          : [minutes / (24 * 60), 'days']
    // Rounded down, because 2.6 hours left must not be shown as 3
    const factor = 10 ** digits
    // Translated here, because browsers have no Sinhala names for the units
    return t(`duration.${unit}`, { value: Math.floor(value * factor) / factor })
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
