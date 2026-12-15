import { useMemo, useState } from 'react'
import { Download, FolderCog, PackagePlus, Plus, Search, X } from 'lucide-react'
import { toast } from 'sonner'
import {
  KpiCard,
  PageHeader,
  SegmentedControl,
  StatusBadge,
  type SegmentedOption,
} from '@/components/subflow'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  SubFlowRecordModal,
  type RecordModalTarget,
} from '@/features/record-modal'
import { cn } from '@/lib/utils'
import { useCrmDataStore } from '@/stores/crm-data-store'
import { InventoryDetailModal } from './components/inventory-detail-modal'
import { InventoryTaxonomyModal } from './components/inventory-taxonomy-modal'
import {
  buildInventoryCsv,
  getInventoryStatus,
  type InventoryItem,
} from './data/mock-inventory'

type StockFilter =
  | 'todos'
  | 'alerta'
  | 'estoque_ok'
  | 'estoque_baixo'
  | 'sem_estoque'

const PAGE_SIZE_OPTIONS = [10, 20, 30, 40, 50] as const

export function Inventory() {
  const inventory = useCrmDataStore((s) => s.inventory)
  const categories = useCrmDataStore((s) => s.inventoryCategories)
  const suppliers = useCrmDataStore((s) => s.inventorySuppliers)
  const deliveries = useCrmDataStore((s) => s.deliveries)
  const addInventoryItem = useCrmDataStore((s) => s.addInventoryItem)
  const updateInventoryItem = useCrmDataStore((s) => s.updateInventoryItem)

  const [stockFilter, setStockFilter] = useState<StockFilter>('todos')
  const [categoryFilter, setCategoryFilter] = useState<string>('all')
  const [supplierFilter, setSupplierFilter] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState<number>(10)

  const [detailItemId, setDetailItemId] = useState<string | null>(null)
  const [taxonomyOpen, setTaxonomyOpen] = useState(false)
  const [recordTarget, setRecordTarget] = useState<RecordModalTarget | null>(
    null
  )

  const [formOpen, setFormOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null)
  const [formName, setFormName] = useState('')
  const [formSku, setFormSku] = useState('')
  const [formCategoryId, setFormCategoryId] = useState<string>(
    categories[0]?.id ?? ''
  )
  const [formSupplierId, setFormSupplierId] = useState<string>('none')
  const [formUnit, setFormUnit] = useState('un')
  const [formQuantity, setFormQuantity] = useState('0')
  const [formMinQuantity, setFormMinQuantity] = useState('20')
  const [formCostBrl, setFormCostBrl] = useState('')

  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c])),
    [categories]
  )
  const supplierMap = useMemo(
    () => new Map(suppliers.map((s) => [s.id, s])),
    [suppliers]
  )

  const blockedBySku = useMemo(() => {
    const map = new Map<string, number>()
    for (const del of deliveries) {
      if (del.stage === 'falta_insumo' && del.blockedSku) {
        map.set(del.blockedSku, (map.get(del.blockedSku) ?? 0) + 1)
      }
    }
    return map
  }, [deliveries])

  const counts = useMemo(() => {
    let ok = 0
    let low = 0
    let zero = 0
    let totalUnits = 0
    for (const item of inventory) {
      totalUnits += item.quantity
      const status = getInventoryStatus(item.quantity, item.minQuantity)
      if (status === 'estoque_ok') ok++
      else if (status === 'estoque_baixo') low++
      else zero++
    }
    const blockedOrdersTotal = deliveries.filter(
      (d) => d.stage === 'falta_insumo'
    ).length

    return {
      todos: inventory.length,
      alerta: low + zero,
      ok,
      low,
      zero,
      totalUnits,
      blockedOrdersTotal,
    }
  }, [inventory, deliveries])

  const filterOptions: readonly SegmentedOption<StockFilter>[] = [
    { value: 'todos', label: `Todos (${counts.todos})` },
    { value: 'alerta', label: `Em alerta (${counts.alerta})` },
    { value: 'estoque_ok', label: `Normal (${counts.ok})` },
    { value: 'estoque_baixo', label: `Estoque baixo (${counts.low})` },
    { value: 'sem_estoque', label: `Zerado (${counts.zero})` },
  ]

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return inventory.filter((item) => {
      const status = getInventoryStatus(item.quantity, item.minQuantity)
      if (stockFilter === 'alerta' && status === 'estoque_ok') return false
      if (
        stockFilter !== 'todos' &&
        stockFilter !== 'alerta' &&
        status !== stockFilter
      ) {
        return false
      }
      if (categoryFilter !== 'all' && item.categoryId !== categoryFilter) {
        return false
      }
      if (supplierFilter === 'none' && item.supplierId !== null) return false
      if (
        supplierFilter !== 'all' &&
        supplierFilter !== 'none' &&
        item.supplierId !== supplierFilter
      ) {
        return false
      }
      if (q) {
        const supName = item.supplierId
          ? (supplierMap.get(item.supplierId)?.name ?? '')
          : ''
        const hay = `${item.name} ${item.sku} ${supName}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [
    inventory,
    stockFilter,
    categoryFilter,
    supplierFilter,
    searchQuery,
    supplierMap,
  ])

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const paginated = filtered.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  )

  const hasActiveFilters =
    stockFilter !== 'todos' ||
    categoryFilter !== 'all' ||
    supplierFilter !== 'all' ||
    searchQuery.trim() !== ''

  const clearFilters = () => {
    setStockFilter('todos')
    setCategoryFilter('all')
    setSupplierFilter('all')
    setSearchQuery('')
    setPage(1)
  }

  const handleExportCsv = () => {
    if (filtered.length === 0) return
    const csv = buildInventoryCsv(filtered, categories, suppliers)
    const blob = new Blob(['\uFEFF' + csv], {
      type: 'text/csv;charset=utf-8;',
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    const dateStamp = new Date().toISOString().slice(0, 10)
    link.href = url
    link.download = `subflow-estoque-${dateStamp}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    toast.success(`${filtered.length} insumo(s) exportado(s) em CSV.`)
  }

  const openCreateModal = () => {
    const defaultCat = categories[0]
    setEditingItem(null)
    setFormName('')
    setFormSku('')
    setFormCategoryId(defaultCat?.id ?? '')
    setFormSupplierId('none')
    setFormUnit(defaultCat?.defaultUnit ?? 'un')
    setFormQuantity('0')
    setFormMinQuantity('20')
    setFormCostBrl('')
    setFormOpen(true)
  }

  const openEditModal = (item: InventoryItem) => {
    setEditingItem(item)
    setFormName(item.name)
    setFormSku(item.sku)
    setFormCategoryId(item.categoryId)
    setFormSupplierId(item.supplierId ?? 'none')
    setFormUnit(item.unit)
    setFormQuantity(String(item.quantity))
    setFormMinQuantity(String(item.minQuantity))
    setFormCostBrl(
      item.unitCostCents != null
        ? (item.unitCostCents / 100).toFixed(2).replace('.', ',')
        : ''
    )
    setFormOpen(true)
  }

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault()
    const name = formName.trim()
    const unit = formUnit.trim() || 'un'
    const minQuantity = Math.max(0, Number(formMinQuantity) || 0)
    const supplierId = formSupplierId === 'none' ? null : formSupplierId
    const parsedCost = Number(formCostBrl.replace(',', '.'))
    const unitCostCents =
      formCostBrl.trim() && !Number.isNaN(parsedCost) && parsedCost >= 0
        ? Math.round(parsedCost * 100)
        : undefined

    if (!name || !formCategoryId) return

    if (editingItem) {
      updateInventoryItem(editingItem.id, {
        name,
        categoryId: formCategoryId,
        supplierId,
        minQuantity,
        unit,
        unitCostCents,
      })
    } else {
      const sku = formSku.trim().toUpperCase()
      if (!sku) return
      const quantity = Math.max(0, Number(formQuantity) || 0)
      addInventoryItem({
        sku,
        name,
        categoryId: formCategoryId,
        supplierId,
        unit,
        quantity,
        minQuantity,
        unitCostCents,
        usedInPlans: [],
      })
    }
    setFormOpen(false)
  }

  const startIndex =
    filtered.length === 0 ? 0 : (currentPage - 1) * pageSize + 1
  const endIndex = Math.min(currentPage * pageSize, filtered.length)

  return (
    <div className='space-y-4'>
      <PageHeader
        title='Estoque & Insumos'
        description='Controle de insumos, categorias, fornecedores e movimentações de produção.'
        actions={
          <div className='flex flex-wrap items-center gap-2'>
            {counts.alerta > 0 && (
              <Button
                type='button'
                variant='outline'
                size='sm'
                onClick={() => {
                  setStockFilter('alerta')
                  setPage(1)
                }}
                className='border-warning-border bg-warning-soft text-warning-foreground hover:bg-warning-soft/80 hover:text-warning-foreground'
              >
                <span
                  aria-hidden='true'
                  className='size-1.5 rounded-full bg-current'
                />
                {counts.alerta} em alerta
              </Button>
            )}
            <Button
              type='button'
              variant='outline'
              size='sm'
              onClick={() => setTaxonomyOpen(true)}
            >
              <FolderCog className='size-3.5' aria-hidden='true' />
              Categorias &amp; Fornecedores
            </Button>
            <Button type='button' size='sm' onClick={openCreateModal}>
              <Plus className='size-3.5' aria-hidden='true' />
              Novo insumo
            </Button>
            <Button
              type='button'
              variant='outline'
              size='sm'
              disabled={filtered.length === 0}
              onClick={handleExportCsv}
            >
              <Download className='size-3.5' aria-hidden='true' />
              Exportar CSV
            </Button>
          </div>
        }
      />

      {/* Faixa numérica padronizada com KpiCard */}
      <div className='grid grid-cols-2 gap-3 sm:grid-cols-4'>
        <KpiCard label='Insumos cadastrados' value={String(counts.todos)} />
        <KpiCard
          label='Unidades em estoque'
          value={counts.totalUnits.toLocaleString('pt-BR')}
        />
        <KpiCard
          label='Em alerta / Zerados'
          value={String(counts.alerta)}
          delta={
            counts.zero > 0
              ? `${counts.zero} zerado${counts.zero === 1 ? '' : 's'}`
              : undefined
          }
          deltaVariant={counts.zero > 0 ? 'danger' : 'warning'}
        />
        <KpiCard
          label='Pedidos bloqueados'
          value={String(counts.blockedOrdersTotal)}
          delta={counts.blockedOrdersTotal > 0 ? 'Ação necessária' : undefined}
          deltaVariant={counts.blockedOrdersTotal > 0 ? 'danger' : 'neutral'}
        />
      </div>

      {/* Barra de filtros */}
      <div className='flex flex-col gap-3'>
        <div className='flex flex-wrap items-center justify-between gap-2.5'>
          <SegmentedControl
            ariaLabel='Filtrar por status do estoque'
            options={filterOptions}
            value={stockFilter}
            onValueChange={(next) => {
              setStockFilter(next)
              setPage(1)
            }}
            className='max-w-full overflow-x-auto'
          />

          {hasActiveFilters && (
            <Button
              type='button'
              variant='ghost'
              size='sm'
              onClick={clearFilters}
            >
              <X className='size-3.5' aria-hidden='true' />
              Limpar filtros
            </Button>
          )}
        </div>

        <div className='grid gap-2.5 sm:grid-cols-2 lg:grid-cols-[1fr_200px_210px]'>
          <div className='relative sm:col-span-2 lg:col-span-1'>
            <Search
              aria-hidden='true'
              className='pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground'
            />
            <Input
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setPage(1)
              }}
              placeholder='Buscar por nome, SKU ou fornecedor'
              aria-label='Buscar insumos'
              className='h-8 pl-8 text-xs'
            />
          </div>

          <Select
            value={categoryFilter}
            onValueChange={(v) => {
              setCategoryFilter(v)
              setPage(1)
            }}
          >
            <SelectTrigger
              aria-label='Filtrar por categoria'
              className='h-8 w-full text-xs'
            >
              <SelectValue placeholder='Todas as categorias' />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='all'>Todas as categorias</SelectItem>
              {categories.map((cat) => {
                const count = inventory.filter(
                  (i) => i.categoryId === cat.id
                ).length
                return (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.name} ({count})
                  </SelectItem>
                )
              })}
            </SelectContent>
          </Select>

          <Select
            value={supplierFilter}
            onValueChange={(v) => {
              setSupplierFilter(v)
              setPage(1)
            }}
          >
            <SelectTrigger
              aria-label='Filtrar por fornecedor'
              className='h-8 w-full text-xs'
            >
              <SelectValue placeholder='Todos os fornecedores' />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='all'>Todos os fornecedores</SelectItem>
              {suppliers.map((sup) => (
                <SelectItem key={sup.id} value={sup.id}>
                  {sup.name}
                </SelectItem>
              ))}
              <SelectItem value='none'>Sem fornecedor</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Tabela principal */}
      <Card className='gap-0 py-0'>
        <CardContent className='p-0'>
          {paginated.length === 0 ? (
            <div className='flex flex-col items-center gap-2 px-4 py-12 text-center'>
              <p className='font-jakarta text-sm font-bold'>
                Nenhum insumo encontrado
              </p>
              <p className='max-w-md text-xs text-muted-foreground'>
                Nenhum item corresponde aos filtros aplicados no momento.
              </p>
              {hasActiveFilters && (
                <Button
                  type='button'
                  variant='outline'
                  size='sm'
                  onClick={clearFilters}
                  className='mt-1'
                >
                  Limpar filtros
                </Button>
              )}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className='px-4'>Insumo</TableHead>
                  <TableHead>Categoria</TableHead>
                  <TableHead>Fornecedor</TableHead>
                  <TableHead>Saldo / Mínimo</TableHead>
                  <TableHead>Bloqueios</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className='px-4 text-right'>Ação</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginated.map((item) => {
                  const status = getInventoryStatus(
                    item.quantity,
                    item.minQuantity
                  )
                  const category = categoryMap.get(item.categoryId)
                  const supplier = item.supplierId
                    ? supplierMap.get(item.supplierId)
                    : null
                  const blockedCount = blockedBySku.get(item.sku) ?? 0
                  const ratioPct =
                    item.minQuantity > 0
                      ? Math.min(
                          100,
                          Math.round((item.quantity / item.minQuantity) * 100)
                        )
                      : 100

                  return (
                    <TableRow key={item.id}>
                      <TableCell className='px-4'>
                        <div className='font-medium text-foreground'>
                          {item.name}
                        </div>
                        <div className='font-mono text-[11px] text-muted-foreground'>
                          {item.sku}
                        </div>
                      </TableCell>
                      <TableCell>
                        {category ? (
                          <Badge variant={category.colorVariant}>
                            {category.name}
                          </Badge>
                        ) : (
                          <span className='text-xs text-muted-foreground'>
                            —
                          </span>
                        )}
                      </TableCell>
                      <TableCell className='text-xs'>
                        {supplier ? (
                          <div>
                            <div className='font-medium text-foreground'>
                              {supplier.name}
                            </div>
                            <div className='text-[11px] text-muted-foreground'>
                              {supplier.leadTimeDays} dia(s)
                            </div>
                          </div>
                        ) : (
                          <span className='text-muted-foreground'>—</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className='space-y-1'>
                          <div className='font-mono text-xs tabular-nums'>
                            <span className='font-semibold text-foreground'>
                              {item.quantity}
                            </span>{' '}
                            <span className='text-muted-foreground'>
                              / {item.minQuantity} {item.unit}
                            </span>
                          </div>
                          <div className='h-1.5 w-24 overflow-hidden rounded-full border border-border/70 bg-muted'>
                            <div
                              className={cn(
                                'h-full rounded-full',
                                status === 'sem_estoque' && 'bg-danger',
                                status === 'estoque_baixo' && 'bg-warning',
                                status === 'estoque_ok' && 'bg-success'
                              )}
                              style={{ width: `${ratioPct}%` }}
                            />
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        {blockedCount > 0 ? (
                          <Badge variant='danger'>
                            {blockedCount} bloqueado(s)
                          </Badge>
                        ) : (
                          <span className='text-xs text-muted-foreground'>
                            0
                          </span>
                        )}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={status} />
                      </TableCell>
                      <TableCell className='px-4 text-right'>
                        <div className='inline-flex items-center justify-end gap-2'>
                          <Button
                            type='button'
                            size='sm'
                            variant='outline'
                            onClick={() => setDetailItemId(item.id)}
                            className={cn(
                              status === 'sem_estoque' &&
                                'border-danger-border bg-danger-soft text-danger-foreground hover:bg-danger-soft/80 hover:text-danger-foreground'
                            )}
                          >
                            <PackagePlus
                              className='size-3.5'
                              aria-hidden='true'
                            />
                            Movimentar
                          </Button>
                          <Button
                            type='button'
                            variant='outline'
                            size='sm'
                            onClick={() => openEditModal(item)}
                          >
                            Editar
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>

        {filtered.length > 0 && (
          <div className='flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-2.5 text-xs text-muted-foreground'>
            <div className='flex flex-wrap items-center gap-3'>
              <span>
                Mostrando {startIndex}–{endIndex} de {filtered.length} insumo(s)
              </span>
              <div className='flex items-center gap-1.5'>
                <span>Exibir</span>
                <Select
                  value={String(pageSize)}
                  onValueChange={(v) => {
                    setPageSize(Number(v))
                    setPage(1)
                  }}
                >
                  <SelectTrigger
                    aria-label='Itens por página'
                    className='h-7 w-[68px] text-xs'
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PAGE_SIZE_OPTIONS.map((opt) => (
                      <SelectItem key={opt} value={String(opt)}>
                        {opt}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className='flex items-center gap-2'>
              <Button
                type='button'
                variant='outline'
                size='sm'
                disabled={currentPage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Anterior
              </Button>
              <span className='font-mono text-[11px]'>
                {currentPage} / {totalPages}
              </span>
              <Button
                type='button'
                variant='outline'
                size='sm'
                disabled={currentPage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Próxima
              </Button>
            </div>
          </div>
        )}
      </Card>

      <InventoryTaxonomyModal
        open={taxonomyOpen}
        onOpenChange={setTaxonomyOpen}
      />

      <InventoryDetailModal
        itemId={detailItemId}
        onClose={() => setDetailItemId(null)}
        onOpenOrder={(orderCode) =>
          setRecordTarget({ kind: 'order', orderCode, tab: 'resumo' })
        }
      />

      <SubFlowRecordModal
        target={recordTarget}
        onClose={() => setRecordTarget(null)}
      />

      {/* Modal Novo / Editar Insumo */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className='sm:max-w-md'>
          <form onSubmit={handleSaveForm} className='space-y-4'>
            <DialogHeader>
              <DialogTitle className='font-jakarta text-base font-bold'>
                {editingItem ? 'Editar insumo' : 'Novo insumo'}
              </DialogTitle>
              <DialogDescription className='text-xs'>
                {editingItem
                  ? `Atualize os parâmetros de ${editingItem.sku}.`
                  : 'Cadastre um novo insumo para controle de produção.'}
              </DialogDescription>
            </DialogHeader>

            <div className='space-y-3 text-xs'>
              <div className='space-y-1.5'>
                <Label htmlFor='inv-name' className='text-xs'>
                  Nome do insumo
                </Label>
                <Input
                  id='inv-name'
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder='Ex.: Grão Torrado Geisha 250g'
                  className='h-8 text-xs'
                />
              </div>

              {!editingItem && (
                <div className='space-y-1.5'>
                  <Label htmlFor='inv-sku' className='text-xs'>
                    Código SKU
                  </Label>
                  <Input
                    id='inv-sku'
                    required
                    value={formSku}
                    onChange={(e) => setFormSku(e.target.value)}
                    placeholder='Ex.: INS-GEISHA-250'
                    className='h-8 font-mono text-xs uppercase'
                  />
                </div>
              )}

              <div className='grid grid-cols-2 gap-2.5'>
                <div className='space-y-1.5'>
                  <Label htmlFor='inv-cat' className='text-xs'>
                    Categoria
                  </Label>
                  <Select
                    value={formCategoryId}
                    onValueChange={(v) => {
                      setFormCategoryId(v)
                      if (!editingItem) {
                        const cat = categoryMap.get(v)
                        if (cat) setFormUnit(cat.defaultUnit)
                      }
                    }}
                  >
                    <SelectTrigger
                      id='inv-cat'
                      aria-label='Categoria do insumo'
                      className='h-8 w-full text-xs'
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id}>
                          {cat.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className='space-y-1.5'>
                  <Label htmlFor='inv-sup' className='text-xs'>
                    Fornecedor
                  </Label>
                  <Select
                    value={formSupplierId}
                    onValueChange={setFormSupplierId}
                  >
                    <SelectTrigger
                      id='inv-sup'
                      aria-label='Fornecedor do insumo'
                      className='h-8 w-full text-xs'
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='none'>Sem fornecedor</SelectItem>
                      {suppliers.map((sup) => (
                        <SelectItem key={sup.id} value={sup.id}>
                          {sup.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className='grid grid-cols-2 gap-2.5'>
                <div className='space-y-1.5'>
                  <Label htmlFor='inv-unit' className='text-xs'>
                    Unidade
                  </Label>
                  <Input
                    id='inv-unit'
                    required
                    value={formUnit}
                    onChange={(e) => setFormUnit(e.target.value)}
                    placeholder='un, pct 250g...'
                    className='h-8 text-xs'
                  />
                </div>

                <div className='space-y-1.5'>
                  <Label htmlFor='inv-cost' className='text-xs'>
                    Custo unitário (R$)
                  </Label>
                  <Input
                    id='inv-cost'
                    value={formCostBrl}
                    onChange={(e) => setFormCostBrl(e.target.value)}
                    placeholder='Ex.: 21,50'
                    className='h-8 font-mono text-xs'
                  />
                </div>
              </div>

              <div
                className={cn(
                  'grid gap-2.5',
                  !editingItem ? 'grid-cols-2' : 'grid-cols-1'
                )}
              >
                {!editingItem && (
                  <div className='space-y-1.5'>
                    <Label htmlFor='inv-qty' className='text-xs'>
                      Saldo inicial
                    </Label>
                    <Input
                      id='inv-qty'
                      type='number'
                      min={0}
                      value={formQuantity}
                      onChange={(e) => setFormQuantity(e.target.value)}
                      className='h-8 text-xs'
                    />
                  </div>
                )}

                <div className='space-y-1.5'>
                  <Label htmlFor='inv-min' className='text-xs'>
                    Estoque mínimo
                  </Label>
                  <Input
                    id='inv-min'
                    type='number'
                    min={0}
                    value={formMinQuantity}
                    onChange={(e) => setFormMinQuantity(e.target.value)}
                    className='h-8 text-xs'
                  />
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button
                type='button'
                variant='ghost'
                size='sm'
                onClick={() => setFormOpen(false)}
              >
                Cancelar
              </Button>
              <Button type='submit' size='sm'>
                {editingItem ? 'Salvar alterações' : 'Cadastrar insumo'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
