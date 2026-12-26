import type { ComponentPropsWithRef, ReactNode } from 'react'
import { cn } from '@/lib/utils'

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive'
export type ButtonSize = 'sm' | 'md' | 'icon'

export interface ButtonProps extends ComponentPropsWithRef<'button'> {
  variant?: ButtonVariant
  size?: ButtonSize
  children: ReactNode
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-[var(--color-accent)] text-white hover:bg-[var(--color-accent-hover)] active:bg-[#3730A3] border border-transparent shadow-[var(--shadow-xs)]',
  secondary:
    'bg-[var(--color-bg-subtle)] text-[var(--color-text-primary)] hover:bg-slate-200 active:bg-slate-300 border border-transparent',
  outline:
    'bg-[var(--color-surface)] text-[var(--color-text-primary)] hover:bg-[var(--color-surface-hover)] active:bg-slate-100 border border-[var(--color-border-strong)] shadow-[var(--shadow-xs)]',
  ghost:
    'bg-transparent text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-subtle)] hover:text-[var(--color-text-primary)] active:bg-slate-200 border border-transparent',
  destructive:
    'bg-[var(--color-critical)] text-white hover:bg-red-700 active:bg-red-800 border border-transparent shadow-[var(--shadow-xs)]',
}

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-xs font-medium rounded-[var(--radius-sm)] gap-1.5',
  md: 'h-9 px-3.5 text-sm font-medium rounded-[var(--radius-md)] gap-2',
  icon: 'h-9 w-9 p-0 rounded-[var(--radius-md)] justify-center',
}

export function Button({
  variant = 'outline',
  size = 'md',
  type = 'button',
  className,
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={cn(
        'inline-flex items-center justify-center whitespace-nowrap transition-colors duration-150 cursor-pointer select-none',
        'disabled:opacity-50 disabled:pointer-events-none',
        variantClasses[variant],
        sizeClasses[size],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}

