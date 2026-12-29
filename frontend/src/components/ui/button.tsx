import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import type { ButtonHTMLAttributes } from 'react'
import { cn } from '../../lib/utils'

export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-lg text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-50',
  { variants: {
    variant: {
      default: 'bg-emerald-700 text-white hover:bg-emerald-800',
      primary: 'bg-emerald-700 text-white hover:bg-emerald-800',
      secondary: 'border border-emerald-200 bg-white text-emerald-900 hover:bg-emerald-50',
      outline: 'border border-emerald-200 bg-white text-emerald-900 hover:bg-emerald-50',
      ghost: 'text-emerald-800 hover:bg-emerald-50',
      link: 'text-emerald-800 underline-offset-4 hover:underline',
    },
    size: { default: 'px-4 py-2.5', sm: 'px-3 py-2', lg: 'px-6 py-3' },
  }, defaultVariants: { variant: 'default', size: 'default' } }
)

export function Button({ asChild, variant, size, className, ...props }:
  ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Component = asChild ? Slot : 'button'
  return <Component data-slot="button" className={cn(buttonVariants({ variant, size }), className)} {...props} />
}

