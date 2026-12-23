import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { LanguageSelect } from './LanguageSelect'

/** Frame for the login, registration and company sign-up pages. */
export function AuthLayout({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle?: string
  children: ReactNode
}) {
  const { t } = useTranslation()
  return (
    <div className="grid min-h-dvh grid-rows-[auto_1fr] lg:grid-cols-[2fr_3fr] lg:grid-rows-1">
      <header className="flex flex-wrap items-center justify-between gap-3 bg-brand-strong px-4 py-3 text-white lg:flex-col lg:items-start lg:justify-end lg:p-12">
        <div>
          <p className="text-xl font-semibold lg:text-4xl">{t('app.name')}</p>
          <p className="hidden text-lg text-white/80 lg:mt-3 lg:block">{t('app.tagline')}</p>
        </div>
        <LanguageSelect />
      </header>
      <main className="flex justify-center px-4 py-8 lg:items-center lg:px-12">
        <div className="w-full max-w-md">
          <h1 className="text-2xl font-semibold text-balance">{title}</h1>
          {subtitle && <p className="mt-2 text-muted">{subtitle}</p>}
          <div className="mt-6">{children}</div>
        </div>
      </main>
    </div>
  )
}
