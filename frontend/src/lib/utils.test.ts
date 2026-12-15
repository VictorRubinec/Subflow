import { describe, expect, it } from 'vitest'
import { cn } from './utils'

describe('cn', () => {
  it('merges class names and ignores falsy values', () => {
    const showHidden = false
    expect(cn('px-2', showHidden && 'hidden', null, undefined, 'py-1')).toBe(
      'px-2 py-1'
    )
  })

  it('resolves conflicting Tailwind utility classes', () => {
    expect(cn('px-2 py-1', 'px-4')).toBe('py-1 px-4')
    expect(cn('text-sm text-muted-foreground', 'text-foreground')).toBe(
      'text-sm text-foreground'
    )
  })
})
