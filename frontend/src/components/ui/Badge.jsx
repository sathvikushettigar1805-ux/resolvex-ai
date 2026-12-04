import React from 'react'
import { cn } from '../../utils/cn'

export function Badge({
  children,
  className,
  variant = 'default', // default | primary | success | warning | danger
  icon: Icon,
  ...props
}) {
  const variantClasses = {
    default: 'badge-default',
    primary: 'badge-primary',
    success: 'badge-success',
    warning: 'badge-warning',
    danger: 'badge-danger',
  }

  return (
    <span
      className={cn('badge', variantClasses[variant], className)}
      {...props}
    >
      {Icon && <Icon className="w-3 h-3 mr-1 inline-block" />}
      {children}
    </span>
  )
}