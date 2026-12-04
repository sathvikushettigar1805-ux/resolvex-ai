import React from 'react'
import { cn } from '../../utils/cn'

export function Card({ children, className, padded = true, ...props }) {
  return (
    <div
      className={cn('card', padded && 'card-padded', className)}
      {...props}
    >
      {children}
    </div>
  )
}

export function CardHeader({ children, className, ...props }) {
  return (
    <div
      className={cn('flex flex-col gap-1 pb-4 border-b border-base-200 dark:border-base-700', className)}
      {...props}
    >
      {children}
    </div>
  )
}

export function CardTitle({ children, className, ...props }) {
  return (
    <h3
      className={cn('text-heading-md font-semibold text-base-900 dark:text-base-0', className)}
      {...props}
    >
      {children}
    </h3>
  )
}

export function CardDescription({ children, className, ...props }) {
  return (
    <p
      className={cn('text-body-sm text-base-500 dark:text-base-400', className)}
      {...props}
    >
      {children}
    </p>
  )
}

export function CardContent({ children, className, ...props }) {
  return (
    <div className={cn('pt-4', className)} {...props}>
      {children}
    </div>
  )
}

export function CardFooter({ children, className, ...props }) {
  return (
    <div
      className={cn('flex items-center justify-between pt-4 border-t border-base-200 dark:border-base-700 mt-4', className)}
      {...props}
    >
      {children}
    </div>
  )
}