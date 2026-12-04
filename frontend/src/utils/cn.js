import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * Utility for combining Tailwind CSS classes cleanly.
 * Integrates clsx for conditional class joining and tailwind-merge to resolve conflicts.
 *
 * @param {...(string|Object|Array)} inputs - Class names, conditions, or arrays
 * @returns {string} Combined class names string
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs))
}