import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { z } from 'zod'
import { errorKeys } from '@/api/axios'
import { useRegister } from '@/api/hooks/useAuth'
import { AuthLayout } from '@/components/AuthLayout'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { TextField } from '@/components/ui/text-field'
import { email, newPassword, requiredText } from '@/lib/validation'

const schema = z
  .object({
    companyCode: requiredText,
    fullName: requiredText,
    email,
    password: newPassword,
    confirmPassword: z.string(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'validation.passwordMatch',
  })

export function RegisterPage() {
  const { t } = useTranslation()
  const registration = useRegister()
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { companyCode: '', fullName: '', email: '', password: '', confirmPassword: '' },
  })
  const { errors } = formState

  const submit = handleSubmit(({ companyCode, fullName, email, password }) =>
    registration.mutate({ companyCode, fullName, email, password }),
  )

  return (
    <AuthLayout title={t('auth.registerTitle')} subtitle={t('auth.staffNote')}>
      <form noValidate className="grid gap-4" onSubmit={submit}>
        {registration.isError && <Alert tone="danger">{t(errorKeys(registration.error))}</Alert>}
        <TextField
          label={t('auth.companyCode')}
          hint={t('auth.companyCodeHint')}
          autoComplete="organization"
          autoCapitalize="none"
          error={errors.companyCode?.message}
          {...register('companyCode')}
        />
        <TextField
          label={t('auth.fullName')}
          autoComplete="name"
          maxLength={100}
          error={errors.fullName?.message}
          {...register('fullName')}
        />
        <TextField
          label={t('auth.email')}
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
        <TextField
          label={t('auth.confirmPassword')}
          type="password"
          autoComplete="new-password"
          maxLength={72}
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />
        <Button type="submit" disabled={registration.isPending}>
          {registration.isPending ? t('common.loading') : t('auth.register')}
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
