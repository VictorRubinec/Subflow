import { createFileRoute } from '@tanstack/react-router'
import { Subscribers } from '@/features/subscribers'

export const Route = createFileRoute('/_authenticated/subscribers/')({
  component: Subscribers,
})
