import { Button, EmptyState } from '@thepoet21/ui'

export function NotFoundPage() {
  return (
    <EmptyState
      icon="compass"
      title="Page not found"
      description="The page you're looking for doesn't exist or has moved."
      action={<Button href="/">Go to dashboard</Button>}
    />
  )
}
