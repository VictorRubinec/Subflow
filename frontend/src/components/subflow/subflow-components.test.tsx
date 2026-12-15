import { describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import {
  DEFAULT_OVERVIEW_WIDGETS,
  parseStoredWidgets,
} from '@/stores/preferences-store'
import { KpiCard, SegmentedControl, StatusBadge } from './index'

describe('SubFlow domain components', () => {
  it('renders KpiCard with label, value and delta', async () => {
    const screen = await render(
      <KpiCard
        label='MRR Ativo'
        value='R$ 34.890,00'
        delta='+14,2%'
        deltaVariant='success'
      />
    )
    await expect.element(screen.getByText('MRR Ativo')).toBeVisible()
    await expect.element(screen.getByText('R$ 34.890,00')).toBeVisible()
    await expect.element(screen.getByText('+14,2%')).toBeVisible()
  })

  it('toggles SegmentedControl with aria-pressed', async () => {
    const onChange = vi.fn()
    const screen = await render(
      <SegmentedControl
        ariaLabel='Período'
        options={[
          { value: '3m', label: '3M' },
          { value: '6m', label: '6M' },
        ]}
        value='6m'
        onValueChange={onChange}
      />
    )

    const btn3m = screen.getByRole('button', { name: '3M' })
    const btn6m = screen.getByRole('button', { name: '6M' })

    await expect.element(btn6m).toHaveAttribute('aria-pressed', 'true')
    await expect.element(btn3m).toHaveAttribute('aria-pressed', 'false')

    await userEvent.click(btn3m)
    expect(onChange).toHaveBeenCalledWith('3m')
  })

  it('renders StatusBadge mapped label', async () => {
    const screen = await render(<StatusBadge status='falta_insumo' />)
    await expect.element(screen.getByText('Aguardando insumo')).toBeVisible()
  })

  it('rejects invalid or malicious localStorage widget payloads safely', () => {
    expect(parseStoredWidgets('not-json')).toEqual(DEFAULT_OVERVIEW_WIDGETS)
    expect(
      parseStoredWidgets(
        JSON.stringify([{ id: '<img src=x onerror=alert(1)>', enabled: true }])
      )
    ).toEqual(DEFAULT_OVERVIEW_WIDGETS)

    const valid = parseStoredWidgets(
      JSON.stringify([{ id: 'recuperacao', enabled: true }])
    )
    expect(valid.find((w) => w.id === 'recuperacao')?.enabled).toBe(true)
    expect(valid.length).toBe(DEFAULT_OVERVIEW_WIDGETS.length)
  })
})
