import { createFileRoute } from '@tanstack/react-router'
import { SubFlowShell } from '@/components/layout/subflow-shell'

export const Route = createFileRoute('/_authenticated')({
  component: SubFlowShell,
})
