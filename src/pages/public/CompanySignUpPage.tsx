import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { z } from 'zod'
import { errorKeys } from '@/api/axios'
import { useCompanySignUp } from '@/api/hooks/useAuth'
import { AuthLayout } from '@/components/AuthLayout'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { TextField } from '@/components/ui/text-field'
import { email, newPassword, requiredText } from '@/lib/validation'

const schema = z.object({
  companyName: requiredText,
  companyCode: requiredText.regex(/^[A-Za-z0-9]{2,20}$/, 'validation.companyCode'),
  fullName: requiredText,
  email,
  password: newPassword,
})

export function CompanySignUpPage() {
  const { t } = useTranslation()
  const signUp = useCompanySignUp()
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { companyName: '', companyCode: '', fullName: '', email: '', password: '' },
  })
  const { errors } = formState

  return (
    <AuthLayout title={t('signup.title')} subtitle={t('signup.subtitle')}>
      <form noValidate className="grid gap-4" onSubmit={handleSubmit((values) => signUp.mutate(values))}>
        {signUp.isError && <Alert tone="danger">{t(errorKeys(signUp.error))}</Alert>}
        <TextField
          label={t('signup.companyName')}
          autoComplete="organization"
          maxLength={100}
          error={errors.companyName?.message}
          {...register('companyName')}
        />
        <TextField
          label={t('auth.companyCode')}
          hint={t('signup.companyCodeHint')}
          autoCapitalize="none"
          maxLength={20}
          error={errors.companyCode?.message}
          {...register('companyCode')}
        />
        <TextField
          label={t('signup.adminName')}
          autoComplete="name"
          maxLength={100}
          error={errors.fullName?.message}
          {...register('fullName')}
        />
        <TextField
          label={t('signup.adminEmail')}
          type="email"
          autoComplete="username"
          maxLength={255}
          error={errors.email?.message}
          {...register('email')}
        />
        <TextField
          label={t('auth.password')}
          type="password"
          autoComplete="new-password"
          maxLength={72}
          error={errors.password?.message}
          {...register('password')}
        />
        <Button type="submit" disabled={signUp.isPending}>
          {signUp.isPending ? t('common.loading') : t('signup.submit')}
        </Button>
      </form>
      <p className="mt-6 border-t border-line pt-4">
        {t('auth.haveAccount')}{' '}
        <Link to="/login" className="inline-block py-2 font-medium text-brand underline">
          {t('auth.loginLink')}
        </Link>
      </p>
    </AuthLayout>
  )
}
