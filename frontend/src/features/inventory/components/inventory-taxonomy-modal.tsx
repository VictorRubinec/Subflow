import { useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { SegmentedControl, type SegmentedOption } from '@/components/subflow'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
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
import { useCrmDataStore } from '@/stores/crm-data-store'
import type {
  InventoryBadgeVariant,
  InventoryCategoryItem,
  InventorySupplier,
} from '../data/mock-inventory'

type TaxonomyTab = 'categorias' | 'fornecedores'

interface InventoryTaxonomyModalProps {
  open: boolean
  initialTab?: TaxonomyTab
  onOpenChange: (open: boolean) => void
}

const COLOR_OPTIONS: readonly {
  value: InventoryBadgeVariant
  label: string
}[] = [
  { value: 'brand', label: 'Roxo (Marca)' },
  { value: 'info', label: 'Azul (Info)' },
  { value: 'success', label: 'Verde (Sucesso)' },
  { value: 'warning', label: 'Âmbar (Alerta)' },
  { value: 'neutral', label: 'Neutro (Cinza)' },
]

export function InventoryTaxonomyModal({
  open,
  initialTab = 'categorias',
  onOpenChange,
}: InventoryTaxonomyModalProps) {
  return (
    <TaxonomyModalInner
      key={`${open}-${initialTab}`}
      open={open}
      initialTab={initialTab}
      onOpenChange={onOpenChange}
    />
  )
}

function TaxonomyModalInner({
  open,
  initialTab,
  onOpenChange,
}: {
  open: boolean
  initialTab: TaxonomyTab
  onOpenChange: (open: boolean) => void
}) {
  const [tab, setTab] = useState<TaxonomyTab>(initialTab)

  const inventory = useCrmDataStore((s) => s.inventory)
  const categories = useCrmDataStore((s) => s.inventoryCategories)
  const suppliers = useCrmDataStore((s) => s.inventorySuppliers)

  const addCategory = useCrmDataStore((s) => s.addInventoryCategory)
  const updateCategory = useCrmDataStore((s) => s.updateInventoryCategory)
  const deleteCategory = useCrmDataStore((s) => s.deleteInventoryCategory)

  const addSupplier = useCrmDataStore((s) => s.addInventorySupplier)
  const updateSupplier = useCrmDataStore((s) => s.updateInventorySupplier)
  const deleteSupplier = useCrmDataStore((s) => s.deleteInventorySupplier)

  // Category form state
  const [editingCat, setEditingCat] = useState<InventoryCategoryItem | null>(
    null
  )
  const [catName, setCatName] = useState('')
  const [catUnit, setCatUnit] = useState('un')
  const [catColor, setCatColor] = useState<InventoryBadgeVariant>('brand')
  const [deletingCatId, setDeletingCatId] = useState<string | null>(null)
  const [migrateToId, setMigrateToId] = useState<string>('')

  // Supplier form state
  const [editingSup, setEditingSup] = useState<InventorySupplier | null>(null)
  const [supName, setSupName] = useState('')
  const [supContact, setSupContact] = useState('')
  const [supLeadTime, setSupLeadTime] = useState('3')

  const tabOptions: readonly SegmentedOption<TaxonomyTab>[] = [
    { value: 'categorias', label: `Categorias (${categories.length})` },
    { value: 'fornecedores', label: `Fornecedores (${suppliers.length})` },
  ]

  const resetCatForm = () => {
    setEditingCat(null)
    setCatName('')
    setCatUnit('un')
    setCatColor('brand')
  }

  const resetSupForm = () => {
    setEditingSup(null)
    setSupName('')
    setSupContact('')
    setSupLeadTime('3')
  }

  const handleSaveCategory = (e: React.FormEvent) => {
    e.preventDefault()
    const name = catName.trim()
    if (!name) return
    const payload = {
      name,
      defaultUnit: catUnit.trim() || 'un',
      colorVariant: catColor,
    }
    if (editingCat) {
      updateCategory(editingCat.id, payload)
    } else {
      addCategory(payload)
    }
    resetCatForm()
  }

  const handleSaveSupplier = (e: React.FormEvent) => {
    e.preventDefault()
    const name = supName.trim()
    if (!name) return
    const payload = {
      name,
      contact: supContact.trim() || '—',
      leadTimeDays: Math.max(1, Number(supLeadTime) || 1),
    }
    if (editingSup) {
      updateSupplier(editingSup.id, payload)
    } else {
      addSupplier(payload)
    }
    resetSupForm()
  }

  const handleStartDeleteCategory = (catId: string) => {
    const linked = inventory.filter((i) => i.categoryId === catId).length
    if (linked === 0) {
      deleteCategory(catId)
      return
    }
    const fallback = categories.find((c) => c.id !== catId)?.id ?? ''
    setDeletingCatId(catId)
    setMigrateToId(fallback)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='flex max-h-[85vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl'>
        <DialogHeader className='gap-3 border-b border-border px-5 pt-5 pb-4'>
          <div>
            <DialogTitle className='font-jakarta text-base font-bold'>
              Categorias &amp; Fornecedores
            </DialogTitle>
            <DialogDescription className='text-xs'>
              Cadastre e organize categorias de insumos e fornecedores do clube.
            </DialogDescription>
          </div>
          <SegmentedControl
            ariaLabel='Gerenciar categorias ou fornecedores'
            options={tabOptions}
            value={tab}
            onValueChange={setTab}
            className='w-fit'
          />
        </DialogHeader>

        <div className='flex-1 space-y-4 overflow-y-auto p-5'>
          {tab === 'categorias' && (
            <>
              <form
                onSubmit={handleSaveCategory}
                className='space-y-3 rounded-md border border-border bg-muted/30 p-3.5 text-xs'
              >
                <div className='font-semibold text-foreground'>
                  {editingCat ? 'Editar categoria' : 'Nova categoria'}
                </div>
                <div className='grid gap-2.5 sm:grid-cols-[1fr_110px_150px]'>
                  <div className='space-y-1'>
                    <Label htmlFor='cat-name' className='text-[11px]'>
                      Nome da categoria
                    </Label>
                    <Input
                      id='cat-name'
                      required
                      value={catName}
                      onChange={(e) => setCatName(e.target.value)}
                      placeholder='Ex.: Acessórios / Brindes'
                      className='h-8 bg-background text-xs'
                    />
                  </div>
                  <div className='space-y-1'>
                    <Label htmlFor='cat-unit' className='text-[11px]'>
                      Unidade padrão
                    </Label>
                    <Input
                      id='cat-unit'
                      value={catUnit}
                      onChange={(e) => setCatUnit(e.target.value)}
                      placeholder='un, pct...'
                      className='h-8 bg-background text-xs'
                    />
                  </div>
                  <div className='space-y-1'>
                    <Label htmlFor='cat-color' className='text-[11px]'>
                      Cor da tag
                    </Label>
                    <Select
                      value={catColor}
                      onValueChange={(v) =>
                        setCatColor(v as InventoryBadgeVariant)
                      }
                    >
                      <SelectTrigger
                        id='cat-color'
                        aria-label='Cor da categoria'
                        className='h-8 w-full bg-background text-xs'
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {COLOR_OPTIONS.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value}>
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className='flex flex-wrap gap-2'>
                  <Button type='submit' size='sm'>
                    <Plus className='size-3.5' aria-hidden='true' />
                    {editingCat ? 'Salvar categoria' : 'Adicionar categoria'}
                  </Button>
                  {editingCat && (
                    <Button
                      type='button'
                      variant='ghost'
                      size='sm'
                      onClick={resetCatForm}
                    >
                      Cancelar edição
                    </Button>
                  )}
                </div>
              </form>

              <div className='divide-y divide-border rounded-md border border-border'>
                {categories.map((cat) => {
                  const count = inventory.filter(
                    (i) => i.categoryId === cat.id
                  ).length
                  const isDeleting = deletingCatId === cat.id
                  return (
                    <div key={cat.id} className='space-y-2 px-3.5 py-2.5 text-xs'>
                      <div className='flex flex-wrap items-center justify-between gap-2'>
                        <div className='flex items-center gap-2'>
                          <Badge variant={cat.colorVariant}>{cat.name}</Badge>
                          <span className='text-[11px] text-muted-foreground'>
                            Padrão: {cat.defaultUnit} · {count} insumo(s)
                          </span>
                        </div>
                        <div className='flex items-center gap-1'>
                          <Button
                            type='button'
                            variant='ghost'
                            size='icon'
                            className='size-7'
                            aria-label={`Editar categoria ${cat.name}`}
                            onClick={() => {
                              setEditingCat(cat)
                              setCatName(cat.name)
                              setCatUnit(cat.defaultUnit)
                              setCatColor(cat.colorVariant)
                            }}
                          >
                            <Pencil className='size-3.5' aria-hidden='true' />
                          </Button>
                          <Button
                            type='button'
                            variant='ghost'
                            size='icon'
                            className='size-7'
                            disabled={categories.length <= 1}
                            aria-label={`Excluir categoria ${cat.name}`}
                            onClick={() => handleStartDeleteCategory(cat.id)}
                          >
                            <Trash2 className='size-3.5' aria-hidden='true' />
                          </Button>
                        </div>
                      </div>

                      {isDeleting && (
                        <div className='space-y-2 rounded-md border border-warning-border bg-warning-soft/40 p-2.5'>
                          <p className='text-[11px] font-medium text-foreground'>
                            Esta categoria possui {count} insumo(s). Escolha para
                            qual categoria movê-los antes de excluir:
                          </p>
                          <div className='flex flex-wrap items-center gap-2'>
                            <Select
                              value={migrateToId}
                              onValueChange={setMigrateToId}
                            >
                              <SelectTrigger
                                aria-label='Categoria de destino'
                                className='h-8 w-[200px] bg-background text-xs'
                              >
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {categories
                                  .filter((c) => c.id !== cat.id)
                                  .map((c) => (
                                    <SelectItem key={c.id} value={c.id}>
                                      {c.name}
                                    </SelectItem>
                                  ))}
                              </SelectContent>
                            </Select>
                            <Button
                              type='button'
                              variant='destructive'
                              size='sm'
                              onClick={() => {
                                deleteCategory(cat.id, migrateToId)
                                setDeletingCatId(null)
                              }}
                            >
                              Migrar e excluir
                            </Button>
                            <Button
                              type='button'
                              variant='ghost'
                              size='sm'
                              onClick={() => setDeletingCatId(null)}
                            >
                              Cancelar
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </>
          )}

          {tab === 'fornecedores' && (
            <>
              <form
                onSubmit={handleSaveSupplier}
                className='space-y-3 rounded-md border border-border bg-muted/30 p-3.5 text-xs'
              >
                <div className='font-semibold text-foreground'>
                  {editingSup ? 'Editar fornecedor' : 'Novo fornecedor'}
                </div>
                <div className='grid gap-2.5 sm:grid-cols-[1fr_1fr_110px]'>
                  <div className='space-y-1'>
                    <Label htmlFor='sup-name' className='text-[11px]'>
                      Nome do fornecedor
                    </Label>
                    <Input
                      id='sup-name'
                      required
                      value={supName}
                      onChange={(e) => setSupName(e.target.value)}
                      placeholder='Ex.: Fazenda Alta Mogiana'
                      className='h-8 bg-background text-xs'
                    />
                  </div>
                  <div className='space-y-1'>
                    <Label htmlFor='sup-contact' className='text-[11px]'>
                      Contato (WhatsApp ou e-mail)
                    </Label>
                    <Input
                      id='sup-contact'
                      value={supContact}
                      onChange={(e) => setSupContact(e.target.value)}
                      placeholder='(11) 99999-0000'
                      className='h-8 bg-background text-xs'
                    />
                  </div>
                  <div className='space-y-1'>
                    <Label htmlFor='sup-lead' className='text-[11px]'>
                      Prazo (dias)
                    </Label>
                    <Input
                      id='sup-lead'
                      type='number'
                      min={1}
                      value={supLeadTime}
                      onChange={(e) => setSupLeadTime(e.target.value)}
                      className='h-8 bg-background text-xs'
                    />
                  </div>
                </div>
                <div className='flex flex-wrap gap-2'>
                  <Button type='submit' size='sm'>
                    <Plus className='size-3.5' aria-hidden='true' />
                    {editingSup ? 'Salvar fornecedor' : 'Adicionar fornecedor'}
                  </Button>
                  {editingSup && (
                    <Button
                      type='button'
                      variant='ghost'
                      size='sm'
                      onClick={resetSupForm}
                    >
                      Cancelar edição
                    </Button>
                  )}
                </div>
              </form>

              <div className='divide-y divide-border rounded-md border border-border'>
                {suppliers.length === 0 ? (
                  <div className='py-8 text-center text-xs text-muted-foreground'>
                    Nenhum fornecedor cadastrado.
                  </div>
                ) : (
                  suppliers.map((sup) => {
                    const count = inventory.filter(
                      (i) => i.supplierId === sup.id
                    ).length
                    return (
                      <div
                        key={sup.id}
                        className='flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-xs'
                      >
                        <div className='space-y-0.5'>
                          <div className='font-semibold text-foreground'>
                            {sup.name}
                          </div>
                          <div className='text-[11px] text-muted-foreground'>
                            {sup.contact} · Prazo médio: {sup.leadTimeDays}{' '}
                            dia(s) · {count} insumo(s)
                          </div>
                        </div>
                        <div className='flex items-center gap-1'>
                          <Button
                            type='button'
                            variant='ghost'
                            size='sm'
                            aria-label={`Editar fornecedor ${sup.name}`}
                            onClick={() => {
                              setEditingSup(sup)
                              setSupName(sup.name)
                              setSupContact(sup.contact)
                              setSupLeadTime(String(sup.leadTimeDays))
                            }}
                          >
                            <Pencil className='size-3.5' aria-hidden='true' />
                          </Button>
                          <Button
                            type='button'
                            variant='ghost'
                            size='sm'
                            aria-label={`Excluir fornecedor ${sup.name}`}
                            onClick={() => deleteSupplier(sup.id)}
                          >
                            <Trash2 className='size-3.5' aria-hidden='true' />
                          </Button>
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            </>
          )}
        </div>

        <DialogFooter className='border-t border-border px-5 py-3.5 sm:justify-end'>
          <Button
            type='button'
            variant='outline'
            size='sm'
            onClick={() => onOpenChange(false)}
          >
            Fechar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
