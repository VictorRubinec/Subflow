import { z } from 'zod'
import { create } from 'zustand'

export const OVERVIEW_WIDGET_IDS = [
  'satisfacao',
  'planos',
  'resumo_financeiro',
  'meios_pagamento',
  'recuperacao',
  'integracao',
] as const

export type OverviewWidgetId = (typeof OVERVIEW_WIDGET_IDS)[number]
export type DensityMode = 'comfortable' | 'compact'
export type PlanChartMode = 'both' | 'bar' | 'donut'

interface OverviewWidgetConfig {
  id: OverviewWidgetId
  title: string
  desc: string
  enabled: boolean
}

export const DEFAULT_OVERVIEW_WIDGETS: OverviewWidgetConfig[] = [
  {
    id: 'satisfacao',
    title: 'Satisfação & Comentários',
    desc: 'Nota média do serviço e avaliações recentes dos assinantes',
    enabled: true,
  },
  {
    id: 'planos',
    title: 'Níveis de Assinatura (2 Tiers)',
    desc: 'Proporção em barra e rosca entre os níveis de assinatura do clube',
    enabled: true,
  },
  {
    id: 'resumo_financeiro',
    title: 'Resumo Financeiro',
    desc: 'Bruto, taxas de gateway/plataforma e ganho líquido',
    enabled: true,
  },
  {
    id: 'meios_pagamento',
    title: 'Meios de Pagamento',
    desc: 'Distribuição entre Cartão, Pix e Boleto',
    enabled: true,
  },
  {
    id: 'recuperacao',
    title: 'Cobranças em Recuperação',
    desc: 'Faturas em retentativa automática e valor recuperável',
    enabled: false,
  },
  {
    id: 'integracao',
    title: 'Saúde da Integração',
    desc: 'Checklist de Mercado Pago, API Key, Webhooks e Frete',
    enabled: false,
  },
]

const STORAGE_DENSITY_KEY = 'subflow_density_v1'
const STORAGE_WIDGETS_KEY = 'subflow_overview_widgets_v2'
const STORAGE_PLAN_MODE_KEY = 'subflow_plan_chart_mode_v1'

const StoredWidgetSchema = z.object({
  id: z.enum(OVERVIEW_WIDGET_IDS),
  enabled: z.boolean(),
})

const StoredWidgetsArraySchema = z.array(StoredWidgetSchema)

function applyDensityClass(density: DensityMode) {
  if (typeof document !== 'undefined') {
    document.body.classList.toggle('density-compact', density === 'compact')
  }
}

export function parseStoredWidgets(raw: string | null): OverviewWidgetConfig[] {
  if (!raw) return structuredClone(DEFAULT_OVERVIEW_WIDGETS)
  try {
    const parsedJson: unknown = JSON.parse(raw)
    const validated = StoredWidgetsArraySchema.safeParse(parsedJson)
    if (!validated.success) return structuredClone(DEFAULT_OVERVIEW_WIDGETS)

    const byId = new Map(DEFAULT_OVERVIEW_WIDGETS.map((w) => [w.id, w]))
    const seen = new Set<OverviewWidgetId>()
    const merged: OverviewWidgetConfig[] = []

    for (const item of validated.data) {
      if (seen.has(item.id)) continue
      const def = byId.get(item.id)
      if (!def) continue
      seen.add(item.id)
      merged.push({ ...def, enabled: item.enabled })
    }

    for (const def of DEFAULT_OVERVIEW_WIDGETS) {
      if (!seen.has(def.id)) merged.push({ ...def })
    }

    return merged
  } catch {
    return structuredClone(DEFAULT_OVERVIEW_WIDGETS)
  }
}

function loadInitialDensity(): DensityMode {
  try {
    const raw = localStorage.getItem(STORAGE_DENSITY_KEY)
    const density: DensityMode = raw === 'compact' ? 'compact' : 'comfortable'
    applyDensityClass(density)
    return density
  } catch {
    return 'comfortable'
  }
}

function loadInitialPlanMode(): PlanChartMode {
  try {
    const raw = localStorage.getItem(STORAGE_PLAN_MODE_KEY)
    if (raw === 'bar' || raw === 'donut' || raw === 'both') return raw
    return 'both'
  } catch {
    return 'both'
  }
}

function loadInitialWidgets(): OverviewWidgetConfig[] {
  try {
    return parseStoredWidgets(localStorage.getItem(STORAGE_WIDGETS_KEY))
  } catch {
    return structuredClone(DEFAULT_OVERVIEW_WIDGETS)
  }
}

interface PreferencesState {
  density: DensityMode
  planChartMode: PlanChartMode
  overviewWidgets: OverviewWidgetConfig[]
  unreadNotifications: boolean
  setDensity: (density: DensityMode) => void
  setPlanChartMode: (mode: PlanChartMode) => void
  toggleWidget: (id: OverviewWidgetId, enabled: boolean) => void
  moveWidget: (index: number, delta: -1 | 1) => void
  resetWidgets: () => void
  markNotificationsRead: () => void
}

export const usePreferencesStore = create<PreferencesState>((set) => ({
  density: loadInitialDensity(),
  planChartMode: loadInitialPlanMode(),
  overviewWidgets: loadInitialWidgets(),
  unreadNotifications: true,

  setDensity: (density) => {
    applyDensityClass(density)
    try {
      localStorage.setItem(STORAGE_DENSITY_KEY, density)
    } catch {
      // ignore storage errors
    }
    set({ density })
  },

  setPlanChartMode: (planChartMode) => {
    try {
      localStorage.setItem(STORAGE_PLAN_MODE_KEY, planChartMode)
    } catch {
      // ignore storage errors
    }
    set({ planChartMode })
  },

  toggleWidget: (id, enabled) =>
    set((state) => {
      const next = state.overviewWidgets.map((w) =>
        w.id === id ? { ...w, enabled } : w
      )
      try {
        localStorage.setItem(
          STORAGE_WIDGETS_KEY,
          JSON.stringify(next.map(({ id: wid, enabled: en }) => ({ id: wid, enabled: en })))
        )
      } catch {
        // ignore
      }
      return { overviewWidgets: next }
    }),

  moveWidget: (index, delta) =>
    set((state) => {
      const target = index + delta
      if (target < 0 || target >= state.overviewWidgets.length) return state
      const next = [...state.overviewWidgets]
      const [item] = next.splice(index, 1)
      next.splice(target, 0, item)
      try {
        localStorage.setItem(
          STORAGE_WIDGETS_KEY,
          JSON.stringify(next.map(({ id: wid, enabled: en }) => ({ id: wid, enabled: en })))
        )
      } catch {
        // ignore
      }
      return { overviewWidgets: next }
    }),

  resetWidgets: () => {
    const next = structuredClone(DEFAULT_OVERVIEW_WIDGETS)
    try {
      localStorage.setItem(
        STORAGE_WIDGETS_KEY,
        JSON.stringify(next.map(({ id: wid, enabled: en }) => ({ id: wid, enabled: en })))
      )
    } catch {
      // ignore
    }
    set({ overviewWidgets: next })
  },

  markNotificationsRead: () => set({ unreadNotifications: false }),
}))
