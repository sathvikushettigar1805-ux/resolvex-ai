import React from 'react'
import { cn } from '../../utils/cn'

export const Input = React.forwardRef(
  (
    {
      className,
      label,
      error,
      helperText,
      leftIcon: LeftIcon,
      rightIcon: RightIcon,
      id,
      ...props
    },
    ref
  ) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined)

    return (
      <div className="w-full">
        {label && (
          <label htmlFor={inputId} className="label">
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {LeftIcon && (
            <div className="absolute left-3 text-base-400 dark:text-base-500 pointer-events-none">
              <LeftIcon className="w-4 h-4" />
            </div>
          )}
          <input
            ref={ref}
            id={inputId}
            className={cn(
              'input',
              LeftIcon && 'pl-9',
              RightIcon && 'pr-9',
              error && 'input-error',
              className
            )}
            {...props}
          />
          {RightIcon && (
            <div className="absolute right-3 text-base-400 dark:text-base-500 pointer-events-none">
              <RightIcon className="w-4 h-4" />
            </div>
          )}
        </div>
        {error ? (
          <p className="input-helper text-accent-rose dark:text-accent-rose-light">{error}</p>
        ) : helperText ? (
          <p className="input-helper">{helperText}</p>
        ) : null}
      </div>
    )
  }
)

Input.displayName = 'Input'