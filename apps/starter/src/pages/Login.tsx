import { Navigate, useNavigate } from 'react-router-dom'
import { Alert, AuthLayout, Button, Checkbox, Field, Input, rules, toast, useForm } from '@thepoet21/ui'
import { system } from '../system.config'
import { useAuth } from '../lib/auth'

export function LoginPage() {
  const { user, signIn } = useAuth()
  const navigate = useNavigate()
  const form = useForm(
    { email: 'admin@example.com', password: '', remember: true },
    { email: [rules.required('Enter your email'), rules.email()], password: [rules.required('Enter your password'), rules.minLength(4)] },
  )
  if (user) return <Navigate to="/" replace />

  const submit = form.handleSubmit(async (v) => {
    await new Promise((r) => setTimeout(r, 500))
    signIn(v.email)
    toast.success(`Welcome back`)
    navigate('/')
  })

  return (
    <AuthLayout
      brand={{ name: system.name, tagline: 'Invoices, customers and reports in one place, with exports your auditors will accept.' }}
      headline="Run the back office without the spreadsheets."
      highlights={['Approvals and status tracking on every record', 'Excel and PDF exports with your branding', 'Works on phones in the field']}
      title="Sign in"
      subtitle={`Use your ${system.name} account.`}
      footer={<>Need access? Ask your system administrator.</>}
    >
      <form onSubmit={submit} noValidate className="space-y-4">
        <Alert tone="info">Demo mode: any email and a password of 4+ characters signs you in.</Alert>
        <Field label="Email" error={form.errors.email} required>
          <Input icon="mail" type="email" autoComplete="username" {...form.bind('email')} />
        </Field>
        <Field label="Password" error={form.errors.password} required aside={<a href="#" className="font-medium text-primary-ink hover:underline">Forgot password?</a>}>
          <Input icon="lock" type="password" autoComplete="current-password" {...form.bind('password')} />
        </Field>
        <Checkbox label="Keep me signed in" checked={form.values.remember} onChange={(e) => form.setValue('remember', e.target.checked)} />
        <Button type="submit" block size="lg" loading={form.submitting}>
          Sign in
        </Button>
      </form>
    </AuthLayout>
  )
}
