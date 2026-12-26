import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { z } from 'zod'
import { errorKeys } from '@/api/axios'
import { useLogin } from '@/api/hooks/useAuth'
import { sessionExpired } from '@/auth/session'
import { AuthLayout } from '@/components/AuthLayout'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { TextField } from '@/components/ui/text-field'
import { email, requiredText } from '@/lib/validation'

const schema = z.object({
  companyCode: requiredText,
  email,
  password: z.string().min(1, 'validation.required'),
})

/** The accounts of the sample data, which the backend loads into an empty database. */
const demoAccounts = [
  { email: 'admin@demo.lk', role: 'COMPANY_ADMIN' },
  { email: 'leader@demo.lk', role: 'TEAM_LEADER' },
  { email: 'agent1@demo.lk', role: 'AGENT', number: 1 },
  { email: 'agent2@demo.lk', role: 'AGENT', number: 2 },
  { email: 'customer@demo.lk', role: 'CUSTOMER' },
]

export function LoginPage() {
  const { t } = useTranslation()
  const login = useLogin()
  const { register, handleSubmit, formState, reset } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { companyCode: '', email: '', password: '' },
  })
  const { errors } = formState

  const fillIn = (demoEmail: string) => {
    login.reset()
    reset({ companyCode: 'DEMO', email: demoEmail, password: 'Demo12345' })
  }

  return (
    <AuthLayout title={t('auth.loginTitle')}>
      <form noValidate className="grid gap-4" onSubmit={handleSubmit((values) => login.mutate(values))}>
        {login.isError ? (
          <Alert tone="danger">{t(errorKeys(login.error))}</Alert>
        ) : (
          sessionExpired() && <Alert tone="info">{t('auth.sessionExpired')}</Alert>
        )}
        <TextField
          label={t('auth.companyCode')}
          hint={t('auth.companyCodeHint')}
          autoComplete="organization"
          autoCapitalize="none"
          error={errors.companyCode?.message}
          {...register('companyCode')}
        />
        <TextField
          label={t('auth.email')}
          type="email"
          autoComplete="username"
          error={errors.email?.message}
          {...register('email')}
        />
        <TextField
          label={t('auth.password')}
          type="password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register('password')}
        />
        <Button type="submit" disabled={login.isPending}>
          {login.isPending ? t('common.loading') : t('auth.login')}
        </Button>
      </form>
      <section aria-labelledby="demo-title" className="mt-6 border-t border-line pt-4">
        <h2 id="demo-title" className="font-medium">
          {t('auth.demoTitle')}
        </h2>
        <p>{t('auth.demoHint')}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {demoAccounts.map(({ email, role, number }) => (
            <Button key={email} variant="outline" onClick={() => fillIn(email)}>
              {t(`roles.${role}`)} {number}
            </Button>
          ))}
        </div>
      </section>
      <div className="mt-6 grid gap-1 border-t border-line pt-4">
        <p>
          {t('auth.noAccount')}{' '}
          <Link to="/register" className="inline-block py-2 font-medium text-brand underline">
            {t('auth.registerLink')}
          </Link>
        </p>
        <p>
          {t('auth.noCompany')}{' '}
          <Link to="/signup" className="inline-block py-2 font-medium text-brand underline">
            {t('auth.createCompany')}
          </Link>
        </p>
      </div>
    </AuthLayout>
  )
}
