import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'
import { PageHeader } from '@/components/subflow'
import { BlockAplicacao } from './block-aplicacao'
import { BlockClube } from './block-clube'
import { BlockGeral } from './block-geral'
import { BlockPerfil } from './block-perfil'

type BlockId = 'geral' | 'clube' | 'aplicacao' | 'perfil'

interface NavBlock {
  id: BlockId
  label: string
  subs: { target: string; label: string }[]
}

const SETTINGS_BLOCKS: readonly NavBlock[] = [
  {
    id: 'geral',
    label: 'Geral',
    subs: [
      { target: 'sec-geral-visualizacao', label: 'Visualização' },
      { target: 'sec-geral-painel', label: 'Painel' },
      { target: 'sec-geral-notificacoes', label: 'Notificações' },
    ],
  },
  {
    id: 'clube',
    label: 'Clube',
    subs: [
      { target: 'sec-clube-dados', label: 'Dados' },
      { target: 'sec-clube-planos', label: 'Planos' },
      { target: 'sec-clube-equipe', label: 'Equipe' },
    ],
  },
  {
    id: 'aplicacao',
    label: 'Aplicação',
    subs: [
      { target: 'sec-app-chaves', label: 'Chaves & API' },
      { target: 'sec-app-lgpd', label: 'LGPD' },
    ],
  },
  {
    id: 'perfil',
    label: 'Perfil',
    subs: [
      { target: 'sec-perfil-dados', label: 'Dados' },
      { target: 'sec-perfil-seguranca', label: 'Segurança' },
    ],
  },
]

const HASH_MAP: Record<string, { block: BlockId; target: string | null }> = {
  geral: { block: 'geral', target: null },
  painel: { block: 'geral', target: 'sec-geral-painel' },
  notificacoes: { block: 'geral', target: 'sec-geral-notificacoes' },
  clube: { block: 'clube', target: null },
  dados: { block: 'clube', target: 'sec-clube-dados' },
  planos: { block: 'clube', target: 'sec-clube-planos' },
  equipe: { block: 'clube', target: 'sec-clube-equipe' },
  aplicacao: { block: 'aplicacao', target: null },
  chaves: { block: 'aplicacao', target: 'sec-app-chaves' },
  lgpd: { block: 'aplicacao', target: 'sec-app-lgpd' },
  perfil: { block: 'perfil', target: null },
  seguranca: { block: 'perfil', target: 'sec-perfil-seguranca' },
}

export function Settings() {
  const [activeBlock, setActiveBlock] = useState<BlockId>('geral')
  const [activeTarget, setActiveTarget] = useState<string>(
    'sec-geral-visualizacao'
  )
  const [cargo, setCargo] = useState('Gestor')

  const navigateTo = (block: BlockId, target: string | null) => {
    setActiveBlock(block)
    const fallbackTarget =
      SETTINGS_BLOCKS.find((b) => b.id === block)?.subs[0]?.target ?? ''
    setActiveTarget(target ?? fallbackTarget)

    if (target) {
      requestAnimationFrame(() => {
        document.getElementById(target)?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        })
      })
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  useEffect(() => {
    const syncFromHash = () => {
      const key = window.location.hash.replace('#', '')
      const mapped = HASH_MAP[key]
      if (mapped) {
        navigateTo(mapped.block, mapped.target)
      }
    }
    syncFromHash()
    window.addEventListener('hashchange', syncFromHash)
    return () => window.removeEventListener('hashchange', syncFromHash)
  }, [])

  useEffect(() => {
    const blk = SETTINGS_BLOCKS.find((b) => b.id === activeBlock)
    if (!blk) return
    const elements = blk.subs
      .map((s) => document.getElementById(s.target))
      .filter((el): el is HTMLElement => el !== null)
    if (elements.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) => a.boundingClientRect.top - b.boundingClientRect.top
          )
        if (visible[0]?.target?.id) {
          setActiveTarget(visible[0].target.id)
        }
      },
      { rootMargin: '-80px 0px -65% 0px', threshold: 0.1 }
    )
    for (const el of elements) observer.observe(el)
    return () => observer.disconnect()
  }, [activeBlock])

  const canEditClub = cargo.trim().toLowerCase() === 'gestor'
  const activeNavBlock =
    SETTINGS_BLOCKS.find((b) => b.id === activeBlock) ?? SETTINGS_BLOCKS[0]

  return (
    <div className='space-y-5'>
      <PageHeader
        title='Configurações'
        description='Opções organizadas por bloco com acesso direto às seções.'
      />

      {/* Navegação mobile compacta (< lg) */}
      <div className='space-y-2 lg:hidden'>
        <nav
          aria-label='Blocos de configurações (mobile)'
          className='no-scrollbar flex items-center gap-1.5 overflow-x-auto rounded-md border border-border bg-muted p-1'
        >
          {SETTINGS_BLOCKS.map((blk) => {
            const isBlockActive = activeBlock === blk.id
            return (
              <button
                key={blk.id}
                type='button'
                onClick={() => navigateTo(blk.id, null)}
                className={cn(
                  'min-h-8 whitespace-nowrap rounded-sm px-3 py-1 text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                  isBlockActive
                    ? 'bg-card text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {blk.label}
              </button>
            )
          })}
        </nav>
        <div className='no-scrollbar flex items-center gap-1.5 overflow-x-auto'>
          {activeNavBlock.subs.map((sub) => {
            const isSubActive = activeTarget === sub.target
            return (
              <button
                key={sub.target}
                type='button'
                onClick={() => navigateTo(activeNavBlock.id, sub.target)}
                className={cn(
                  'whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                  isSubActive
                    ? 'border-brand-border bg-brand-soft font-semibold text-brand-text'
                    : 'border-border bg-card text-muted-foreground hover:text-foreground'
                )}
              >
                {sub.label}
              </button>
            )
          })}
        </div>
      </div>

      <div className='grid items-start gap-6 lg:grid-cols-[204px_1fr]'>
        <nav
          aria-label='Blocos de configurações'
          className='hidden space-y-3 lg:sticky lg:top-6 lg:block'
        >
          {SETTINGS_BLOCKS.map((blk) => {
            const isBlockActive = activeBlock === blk.id
            return (
              <div key={blk.id} className='space-y-1'>
                <button
                  type='button'
                  onClick={() => navigateTo(blk.id, null)}
                  className={cn(
                    'flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                    isBlockActive
                      ? 'bg-brand-soft text-brand-text'
                      : 'text-foreground hover:bg-muted'
                  )}
                >
                  {blk.label}
                </button>
                <div className='ms-3 space-y-0.5 border-l border-border ps-2.5'>
                  {blk.subs.map((sub) => {
                    const isSubActive =
                      isBlockActive && activeTarget === sub.target
                    return (
                      <button
                        key={sub.target}
                        type='button'
                        onClick={() => navigateTo(blk.id, sub.target)}
                        className={cn(
                          'block w-full rounded-sm px-2 py-1 text-left text-xs transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                          isSubActive
                            ? 'font-semibold text-brand-text'
                            : 'font-medium text-muted-foreground hover:bg-muted hover:text-foreground'
                        )}
                      >
                        {sub.label}
                      </button>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </nav>

        <div className='min-w-0'>
          {activeBlock === 'geral' && <BlockGeral />}
          {activeBlock === 'clube' && (
            <BlockClube canEditClub={canEditClub} />
          )}
          {activeBlock === 'aplicacao' && <BlockAplicacao />}
          {activeBlock === 'perfil' && (
            <BlockPerfil cargo={cargo} onCargoChange={setCargo} />
          )}
        </div>
      </div>
    </div>
  )
}
