import { useState } from 'react'
import { Link, Outlet, useRouterState } from '@tanstack/react-router'
import {
  AlertTriangle,
  Bell,
  Boxes,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Layers,
  LayoutGrid,
  Menu,
  MessageSquareWarning,
  MoreVertical,
  Package,
  RefreshCw,
  Settings,
  Share2,
  ShoppingBag,
  Star,
  Truck,
  Users,
} from 'lucide-react'
import { toast } from 'sonner'
import { useTheme } from '@/context/theme-provider'
import { getInventoryStatus } from '@/features/inventory/data/mock-inventory'
import { cn } from '@/lib/utils'
import { useCrmDataStore } from '@/stores/crm-data-store'
import { usePreferencesStore } from '@/stores/preferences-store'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import {
  Sheet,
  SheetContent,
  SheetTitle,
} from '@/components/ui/sheet'
import { SkipToMain } from '@/components/skip-to-main'

const NOTIFICATION_ITEMS = [
  {
    id: 'n-estoque',
    cat: 'Estoque',
    time: 'há 8 min',
    msg: '2 pedidos bloqueados por falta de grão torrado.',
    icon: AlertTriangle,
    toneClass: 'border-danger-border bg-danger-soft text-danger-foreground',
  },
  {
    id: 'n-entregas',
    cat: 'Entregas',
    time: 'há 34 min',
    msg: '14 etiquetas prontas para emissão no ciclo.',
    icon: Truck,
    toneClass: 'border-info-border bg-info-soft text-info-foreground',
  },
  {
    id: 'n-pedidos',
    cat: 'Novos pedidos',
    time: 'há 2 h',
    msg: '4 novas assinaturas aprovadas hoje.',
    icon: ShoppingBag,
    toneClass: 'border-brand-border bg-brand-soft text-brand-text',
  },
  {
    id: 'n-perdas',
    cat: 'Perdas de pedidos',
    time: 'há 4 h',
    msg: '3 faturas em retentativa automática.',
    icon: RefreshCw,
    toneClass: 'border-warning-border bg-warning-soft text-warning-foreground',
  },
  {
    id: 'n-avaliacoes',
    cat: 'Avaliações',
    time: 'ontem',
    msg: 'Novo comentário de 5 estrelas em Café Especial.',
    icon: Star,
    toneClass: 'border-success-border bg-success-soft text-success-foreground',
  },
] as const

function SubFlowMark() {
  return (
    <svg
      viewBox='0 0 32 32'
      width='22'
      height='22'
      fill='none'
      aria-hidden='true'
      className='shrink-0'
    >
      <path
        d='M5 10.5C5 7.46243 7.46243 5 10.5 5H24.5C25.8807 5 27 6.11929 27 7.5V10C27 11.3807 25.8807 12.5 24.5 12.5H12.5C11.1193 12.5 10 13.6193 10 15V15.5H7.5C6.11929 15.5 5 14.3807 5 13V10.5Z'
        fill='var(--primary)'
      />
      <path
        d='M27 21.5C27 24.5376 24.5376 27 21.5 27H7.5C6.11929 27 5 25.8807 5 24.5V22C5 20.6193 6.11929 19.5 7.5 19.5H19.5C20.8807 19.5 22 18.3807 22 17V16.5H24.5C25.8807 16.5 27 17.6193 27 19V21.5Z'
        fill='currentColor'
      />
      <rect x='13' y='13.5' width='6' height='5' rx='1.5' fill='var(--primary)' />
    </svg>
  )
}

interface SidebarBodyProps {
  collapsed: boolean
  onToggleCollapse?: () => void
  onNavigate?: () => void
}

function SidebarBody({
  collapsed,
  onToggleCollapse,
  onNavigate,
}: SidebarBodyProps) {
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const { resolvedTheme, setTheme } = useTheme()
  const unread = usePreferencesStore((s) => s.unreadNotifications)
  const markNotificationsRead = usePreferencesStore(
    (s) => s.markNotificationsRead
  )
  const reviewsEnabled = usePreferencesStore((s) =>
    s.overviewWidgets.some((w) => w.id === 'satisfacao' && w.enabled)
  )
  const inventoryAlertCount = useCrmDataStore(
    (s) =>
      s.inventory.filter(
        (item) => getInventoryStatus(item.quantity, item.minQuantity) !== 'estoque_ok'
      ).length
  )
  const openComplaintsCount = useCrmDataStore(
    (s) => s.complaints.filter((c) => c.status === 'aberto').length
  )
  const [readIds, setReadIds] = useState<string[]>([])

  const unreadCount = unread
    ? NOTIFICATION_ITEMS.filter((n) => !readIds.includes(n.id)).length
    : 0

  const handleMarkOneRead = (id: string) => {
    setReadIds((prev) => {
      if (prev.includes(id)) return prev
      const next = [...prev, id]
      if (next.length >= NOTIFICATION_ITEMS.length) {
        markNotificationsRead()
      }
      return next
    })
  }

  const handleMarkAllRead = () => {
    setReadIds(NOTIFICATION_ITEMS.map((n) => n.id))
    markNotificationsRead()
  }

  const isOverview = pathname === '/'
  const isSubscribers = pathname.startsWith('/subscribers')
  const isDeliveries = pathname.startsWith('/deliveries')
  const isInventory = pathname.startsWith('/inventory')
  const isReviews = pathname.startsWith('/reviews')
  const isComplaints = pathname.startsWith('/complaints')
  const isPlans = pathname.startsWith('/plans')
  const isFinance = pathname.startsWith('/finance')
  const isIntegrations = pathname.startsWith('/integrations')
  const isSettings = pathname.startsWith('/settings')

  return (
    <div className='flex h-full flex-col justify-between bg-sidebar px-3 py-3.5 text-sidebar-foreground'>
      <div className='flex min-h-0 flex-col gap-3 overflow-y-auto'>
        {/* Brand + Collapse */}
        <div className='flex items-center justify-between gap-2 px-1.5 py-1'>
          <Link
            to='/'
            onClick={onNavigate}
            title='SubFlow'
            className='flex min-w-0 items-center gap-2.5 text-foreground no-underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none'
          >
            <SubFlowMark />
            {!collapsed && (
              <span className='font-jakarta text-base font-extrabold tracking-tight'>
                SubFlow
              </span>
            )}
          </Link>
          {onToggleCollapse && (
            <button
              type='button'
              onClick={onToggleCollapse}
              title={collapsed ? 'Expandir menu' : 'Recolher menu'}
              aria-label={collapsed ? 'Expandir menu' : 'Recolher menu'}
              className='inline-flex size-6.5 shrink-0 items-center justify-center rounded border border-border bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none'
            >
              {collapsed ? (
                <ChevronRight aria-hidden='true' className='size-3.5' />
              ) : (
                <ChevronLeft aria-hidden='true' className='size-3.5' />
              )}
            </button>
          )}
        </div>

        {/* Workspace Chip */}
        <div
          className={cn(
            'flex items-center gap-2.5 rounded-md border border-border bg-muted px-2.5 py-1.5',
            collapsed && 'justify-center px-1.5'
          )}
        >
          <div className='flex size-6.5 shrink-0 items-center justify-center rounded border border-brand-border bg-brand-soft font-jakarta text-[11px] font-bold text-brand-text'>
            CR
          </div>
          {!collapsed && (
            <div className='min-w-0'>
              <div className='truncate text-xs font-semibold'>
                Café Raiz Clube
              </div>
              <div className='text-[11px] text-muted-foreground'>Parceiro</div>
            </div>
          )}
        </div>

        {/* Navegação Principal */}
        <nav aria-label='Navegação principal' className='flex flex-col gap-2.5'>
          <div className='flex flex-col gap-0.5'>
            {!collapsed && (
              <div className='px-2.5 pt-1.5 pb-1 text-[10.5px] font-semibold tracking-wider text-muted-foreground uppercase'>
                Operação
              </div>
            )}
            <Link
              to='/'
              onClick={onNavigate}
              title={collapsed ? 'Visão Geral' : undefined}
              className={cn(
                'flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                collapsed && 'justify-center px-2',
                isOverview
                  ? 'bg-brand-soft font-semibold text-brand-text'
                  : 'font-medium text-muted-foreground hover:bg-muted hover:text-foreground'
              )}
            >
              <LayoutGrid aria-hidden='true' className='size-4 shrink-0' />
              {!collapsed && <span>Visão Geral</span>}
            </Link>

            <Link
              to='/subscribers'
              onClick={onNavigate}
              title={collapsed ? 'Assinantes' : undefined}
              className={cn(
                'flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                collapsed && 'justify-center px-2',
                isSubscribers
                  ? 'bg-brand-soft font-semibold text-brand-text'
                  : 'font-medium text-muted-foreground hover:bg-muted hover:text-foreground'
              )}
            >
              <Users aria-hidden='true' className='size-4 shrink-0' />
              {!collapsed && <span>Assinantes</span>}
            </Link>

            <Link
              to='/deliveries'
              onClick={onNavigate}
              title={collapsed ? 'Entregas' : undefined}
              className={cn(
                'flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                collapsed && 'justify-center px-2',
                isDeliveries
                  ? 'bg-brand-soft font-semibold text-brand-text'
                  : 'font-medium text-muted-foreground hover:bg-muted hover:text-foreground'
              )}
            >
              <Package aria-hidden='true' className='size-4 shrink-0' />
              {!collapsed && <span>Entregas</span>}
            </Link>

            <Link
              to='/inventory'
              onClick={onNavigate}
              title={
                collapsed
                  ? inventoryAlertCount > 0
                    ? `Estoque & Insumos (${inventoryAlertCount} em alerta)`
                    : 'Estoque & Insumos'
                  : undefined
              }
              className={cn(
                'flex items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-[13px] transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                collapsed && 'relative justify-center px-2',
                isInventory
                  ? 'bg-brand-soft font-semibold text-brand-text'
                  : 'font-medium text-muted-foreground hover:bg-muted hover:text-foreground'
              )}
            >
              <span className='flex items-center gap-2.5'>
                <Boxes aria-hidden='true' className='size-4 shrink-0' />
                {!collapsed && <span>Estoque &amp; Insumos</span>}
              </span>
              {inventoryAlertCount > 0 &&
                (collapsed ? (
                  <span
                    aria-label={`${inventoryAlertCount} insumos em alerta`}
                    className='absolute top-1 right-1.5 size-2 rounded-full bg-warning'
                  />
                ) : (
                  <span
                    aria-label={`${inventoryAlertCount} insumos em alerta`}
                    className='rounded-full bg-warning-soft px-1.5 py-0.5 font-mono text-[10.5px] leading-none font-semibold text-warning-foreground'
                  >
                    {inventoryAlertCount}
                  </span>
                ))}
            </Link>
          </div>

          <div className='flex flex-col gap-0.5'>
            {!collapsed && (
              <div className='px-2.5 pt-1.5 pb-1 text-[10.5px] font-semibold tracking-wider text-muted-foreground uppercase'>
                Atendimento
              </div>
            )}
            {reviewsEnabled && (
              <Link
                to='/reviews'
                onClick={onNavigate}
                title={collapsed ? 'Avaliações' : undefined}
                className={cn(
                  'flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                  collapsed && 'justify-center px-2',
                  isReviews
                    ? 'bg-brand-soft font-semibold text-brand-text'
                    : 'font-medium text-muted-foreground hover:bg-muted hover:text-foreground'
                )}
              >
                <Star aria-hidden='true' className='size-4 shrink-0' />
                {!collapsed && <span>Avaliações</span>}
              </Link>
            )}
            <Link
              to='/complaints'
              onClick={onNavigate}
              title={
                collapsed
                  ? openComplaintsCount > 0
                    ? `Reclamações (${openComplaintsCount} em aberto)`
                    : 'Reclamações'
                  : undefined
              }
              className={cn(
                'flex items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-[13px] transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                collapsed && 'relative justify-center px-2',
                isComplaints
                  ? 'bg-brand-soft font-semibold text-brand-text'
                  : 'font-medium text-muted-foreground hover:bg-muted hover:text-foreground'
              )}
            >
              <span className='flex items-center gap-2.5'>
                <MessageSquareWarning
                  aria-hidden='true'
                  className='size-4 shrink-0'
                />
                {!collapsed && <span>Reclamações</span>}
              </span>
              {openComplaintsCount > 0 &&
                (collapsed ? (
                  <span
                    aria-label={`${openComplaintsCount} reclamações em aberto`}
                    className='absolute top-1 right-1.5 size-2 rounded-full bg-danger'
                  />
                ) : (
                  <span
                    aria-label={`${openComplaintsCount} reclamações em aberto`}
                    className='rounded-full bg-danger-soft px-1.5 py-0.5 font-mono text-[10.5px] leading-none font-semibold text-danger-foreground'
                  >
                    {openComplaintsCount}
                  </span>
                ))}
            </Link>
          </div>

          <div className='flex flex-col gap-0.5'>
            {!collapsed && (
              <div className='px-2.5 pt-1.5 pb-1 text-[10.5px] font-semibold tracking-wider text-muted-foreground uppercase'>
                Negócio
              </div>
            )}
            <Link
              to='/plans'
              onClick={onNavigate}
              title={collapsed ? 'Planos' : undefined}
              className={cn(
                'flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                collapsed && 'justify-center px-2',
                isPlans
                  ? 'bg-brand-soft font-semibold text-brand-text'
                  : 'font-medium text-muted-foreground hover:bg-muted hover:text-foreground'
              )}
            >
              <Layers aria-hidden='true' className='size-4 shrink-0' />
              {!collapsed && <span>Planos</span>}
            </Link>
            <Link
              to='/finance'
              onClick={onNavigate}
              title={collapsed ? 'Financeiro' : undefined}
              className={cn(
                'flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                collapsed && 'justify-center px-2',
                isFinance
                  ? 'bg-brand-soft font-semibold text-brand-text'
                  : 'font-medium text-muted-foreground hover:bg-muted hover:text-foreground'
              )}
            >
              <CreditCard aria-hidden='true' className='size-4 shrink-0' />
              {!collapsed && <span>Financeiro</span>}
            </Link>
            <Link
              to='/integrations'
              onClick={onNavigate}
              title={collapsed ? 'Integrações' : undefined}
              className={cn(
                'flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                collapsed && 'justify-center px-2',
                isIntegrations
                  ? 'bg-brand-soft font-semibold text-brand-text'
                  : 'font-medium text-muted-foreground hover:bg-muted hover:text-foreground'
              )}
            >
              <Share2 aria-hidden='true' className='size-4 shrink-0' />
              {!collapsed && <span>Integrações</span>}
            </Link>
          </div>
        </nav>
      </div>

      {/* Rodapé da Sidebar */}
      <div className='flex flex-col gap-1 border-t border-border pt-2.5'>
        <div
          className={cn(
            'flex items-center gap-2 px-2.5 py-1 text-[11.5px] text-muted-foreground',
            collapsed && 'justify-center px-0'
          )}
        >
          <span
            aria-hidden='true'
            className='size-1.5 shrink-0 rounded-full bg-success'
          />
          {!collapsed && <span>Pagamentos ativos</span>}
        </div>

        {/* Notificações (Radix Popover — fecha com Escape e viewport-aware) */}
        <Popover>
          <PopoverTrigger asChild>
            <button
              type='button'
              title={collapsed ? 'Notificações' : undefined}
              aria-label='Notificações'
              className={cn(
                'flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-[13px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                collapsed && 'justify-center px-2'
              )}
            >
              <span className='flex items-center gap-2.5'>
                <Bell aria-hidden='true' className='size-4 shrink-0' />
                {!collapsed && <span>Notificações</span>}
              </span>
              {unreadCount > 0 && (
                <span
                  aria-label={`${unreadCount} novas notificações`}
                  className='size-2 shrink-0 rounded-full bg-primary'
                />
              )}
            </button>
          </PopoverTrigger>
          <PopoverContent
            side='right'
            align='end'
            sideOffset={8}
            className='w-[360px] max-w-[calc(100vw-24px)] overflow-hidden p-0'
          >
            <div className='flex items-center justify-between border-b border-border px-4 py-3'>
              <div className='flex items-center gap-2'>
                <strong className='font-jakarta text-sm'>Notificações</strong>
                <Badge
                  variant={unreadCount > 0 ? 'brand' : 'neutral'}
                  className='font-mono text-[11px]'
                >
                  {unreadCount > 0 ? unreadCount : 'Lidas'}
                </Badge>
              </div>
              <Button
                type='button'
                variant='ghost'
                size='sm'
                disabled={unreadCount === 0}
                className='h-7 px-2 text-xs'
                onClick={handleMarkAllRead}
              >
                Marcar como lidas
              </Button>
            </div>
            <div className='max-h-[340px] divide-y divide-border overflow-y-auto'>
              {NOTIFICATION_ITEMS.map((item) => {
                const Icon = item.icon
                const isUnread = unread && !readIds.includes(item.id)
                return (
                  <button
                    key={item.id}
                    type='button'
                    onClick={() => handleMarkOneRead(item.id)}
                    className={cn(
                      'flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                      isUnread && 'bg-brand-soft/25'
                    )}
                  >
                    <span
                      aria-hidden='true'
                      className={cn(
                        'mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md border',
                        item.toneClass
                      )}
                    >
                      <Icon className='size-3.5' />
                    </span>
                    <div className='min-w-0 flex-1 space-y-0.5'>
                      <div className='flex items-center justify-between gap-2'>
                        <span className='text-xs font-semibold text-foreground'>
                          {item.cat}
                        </span>
                        <span className='font-mono text-[11px] text-muted-foreground'>
                          {item.time}
                        </span>
                      </div>
                      <p className='text-xs leading-relaxed text-muted-foreground'>
                        {item.msg}
                      </p>
                    </div>
                    {isUnread && (
                      <span
                        aria-label='Não lida'
                        className='mt-2 size-1.5 shrink-0 rounded-full bg-primary'
                      />
                    )}
                  </button>
                )
              })}
            </div>
            <div className='flex items-center justify-between border-t border-border bg-muted/30 px-4 py-2.5'>
              <span className='text-[11px] text-muted-foreground'>
                Alertas operacionais em tempo real
              </span>
              <Link
                to='/settings'
                hash='notificacoes'
                onClick={onNavigate}
                className='text-xs font-semibold text-brand-text hover:underline'
              >
                Configurar alertas
              </Link>
            </div>
          </PopoverContent>
        </Popover>

        <Link
          to='/settings'
          onClick={onNavigate}
          title={collapsed ? 'Configurações' : undefined}
          className={cn(
            'flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
            collapsed && 'justify-center px-2',
            isSettings
              ? 'bg-brand-soft font-semibold text-brand-text'
              : 'font-medium text-muted-foreground hover:bg-muted hover:text-foreground'
          )}
        >
          <Settings aria-hidden='true' className='size-4 shrink-0' />
          {!collapsed && <span>Configurações</span>}
        </Link>

        {/* Centro de Usuário (Radix DropdownMenu — min-w-52 mesmo colapsado) */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type='button'
              aria-label='Menu do usuário'
              className={cn(
                'mt-1 flex w-full items-center justify-between gap-2 rounded-md border border-transparent px-2 py-1.5 text-left transition-colors hover:border-border hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                collapsed && 'justify-center px-1'
              )}
            >
              <div className='flex min-w-0 items-center gap-2.5'>
                <div className='flex size-7.5 shrink-0 items-center justify-center rounded-full border border-brand-border bg-brand-soft font-jakarta text-[11.5px] font-bold text-brand-text'>
                  VR
                </div>
                {!collapsed && (
                  <div className='min-w-0'>
                    <div className='truncate text-xs font-semibold'>
                      Victor Rubinec
                    </div>
                    <div className='text-[11px] text-muted-foreground'>
                      Gestor
                    </div>
                  </div>
                )}
              </div>
              {!collapsed && (
                <MoreVertical
                  aria-hidden='true'
                  className='size-3.5 shrink-0 text-muted-foreground'
                />
              )}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            side={collapsed ? 'right' : 'top'}
            align='start'
            sideOffset={8}
            className='min-w-52'
          >
            <DropdownMenuItem asChild>
              <Link to='/settings' hash='perfil' onClick={onNavigate}>
                Perfil
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link to='/settings' hash='geral' onClick={onNavigate}>
                Geral
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={(e) => {
                e.preventDefault()
                setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')
              }}
              className='flex items-center justify-between'
            >
              <span>Tema</span>
              <Badge variant='neutral' className='font-mono text-[11px]'>
                {resolvedTheme === 'dark' ? 'Escuro' : 'Claro'}
              </Badge>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant='destructive'
              onSelect={() => toast.info('Sessão encerrada (protótipo)')}
            >
              Sair
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}

export function SubFlowShell() {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div
      className={cn(
        'grid min-h-svh grid-cols-1 transition-[grid-template-columns] duration-150',
        collapsed
          ? 'md:grid-cols-[68px_1fr]'
          : 'md:grid-cols-[248px_1fr]'
      )}
    >
      <SkipToMain />

      {/* Sidebar Desktop (sem topbar desktop) */}
      <aside className='sticky top-0 z-30 hidden h-svh border-r border-border md:block'>
        <SidebarBody
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((c) => !c)}
        />
      </aside>

      {/* Sidebar Mobile via Sheet */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side='left' className='w-64 p-0'>
          <SheetTitle className='sr-only'>Navegação SubFlow</SheetTitle>
          <SidebarBody
            collapsed={false}
            onNavigate={() => setMobileOpen(false)}
          />
        </SheetContent>
      </Sheet>

      {/* Área Principal */}
      <div className='flex min-w-0 flex-col'>
        <div className='sticky top-0 z-30 flex items-center justify-between border-b border-border bg-card px-4 py-2.5 md:hidden'>
          <Button
            type='button'
            variant='outline'
            size='sm'
            onClick={() => setMobileOpen(true)}
            aria-label='Abrir menu'
          >
            <Menu aria-hidden='true' className='size-4' />
            Menu
          </Button>
          <Link
            to='/'
            className='flex items-center gap-2 font-jakarta text-sm font-bold text-foreground'
          >
            <SubFlowMark />
            <span>SubFlow</span>
          </Link>
        </div>

        <main
          id='content'
          tabIndex={-1}
          className='mx-auto flex w-full max-w-[1240px] flex-1 flex-col gap-5 p-4 sm:p-6'
        >
          <Outlet />
        </main>
      </div>
    </div>
  )
}
