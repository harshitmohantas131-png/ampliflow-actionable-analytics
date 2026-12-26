import { describe, expect, it } from 'vitest'
import { cn } from '@/lib/utils'

describe('cn utility', () => {
  it('combines class names and filters falsy values', () => {
    const includeHidden = false
    expect(cn('px-2', includeHidden && 'hidden', 'py-1', undefined)).toBe('px-2 py-1')
  })

  it('resolves conflicting Tailwind utilities in favor of the latest class', () => {
    expect(cn('px-2 text-sm', 'px-4 text-base')).toBe('px-4 text-base')
  })
})

