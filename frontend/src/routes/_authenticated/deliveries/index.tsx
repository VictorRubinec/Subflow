import { createFileRoute } from '@tanstack/react-router'
import { Deliveries } from '@/features/deliveries'

export const Route = createFileRoute('/_authenticated/deliveries/')({
  component: Deliveries,
})
