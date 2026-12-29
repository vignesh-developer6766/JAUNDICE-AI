import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import type { ButtonHTMLAttributes, HTMLAttributes } from 'react'

export function cn(...values: ClassValue[]) { return twMerge(clsx(values)) }

const buttonVariants = cva('inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2', {
  variants: { variant: { primary: 'bg-emerald-700 text-white hover:bg-emerald-800',
    secondary: 'border border-emerald-200 bg-white text-emerald-900 hover:bg-emerald-50',
    ghost: 'text-emerald-800 hover:bg-emerald-50' } },
  defaultVariants: { variant: 'primary' },
})

export function Button({ asChild, variant, className, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Component = asChild ? Slot : 'button'
  return <Component className={cn(buttonVariants({ variant }), className)} {...props} />
}

export function Card({ className, ...props }: HTMLAttributes<HTMLElement>) {
  return <section className={cn('rounded-2xl border border-emerald-950/10 bg-white p-6 shadow-sm', className)} {...props} />
}
