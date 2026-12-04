import React from 'react'
import { cn } from '../../utils/cn'

/**
 * Reusable Button component supporting variants, sizes, icon overlays, and loading state.
 */
export const Button = React.forwardRef(
  (
    {
      children,
      className,
      variant = 'primary', // primary | secondary | ghost | outline | danger
      size = 'md', // sm | md | lg | icon
      isLoading = false,
      disabled = false,
      type = 'button',
      leftIcon: LeftIcon,
      rightIcon: RightIcon,
      ...props
    },
    ref
  ) => {
    const variantClasses = {
      primary: 'btn-primary',
      secondary: 'btn-secondary',
      ghost: 'btn-ghost',
      outline: 'btn-outline',
      danger: 'btn-danger',
    }

    const sizeClasses = {
      sm: 'btn-sm',
      md: '',
      lg: 'btn-lg',
      icon: 'btn-icon',
    }

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || isLoading}
        className={cn('btn', variantClasses[variant], sizeClasses[size], className)}
        {...props}
      >
        {isLoading ? (
          <span className="inline-block animate-spin rounded-full h-4 w-4 border-2 border-current border-t-transparent mr-2" />
        ) : LeftIcon ? (
          <LeftIcon className="w-4 h-4" />
        ) : null}
        {children}
        {!isLoading && RightIcon ? <RightIcon className="w-4 h-4" /> : null}
      </button>
    )
  }
)

Button.displayName = 'Button'