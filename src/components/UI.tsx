import { forwardRef } from 'react';
import type { ReactNode, CSSProperties } from 'react';
import { motion } from 'framer-motion';
import type { BadgeProps, ButtonProps, CardProps, InputProps, SelectProps, TextareaProps } from './UI.types';

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ children, variant = 'primary', size = 'md', className = '', disabled = false, loading = false, ...props }, ref) => {
    const baseStyles = 'btn';
    const variants = {
      primary: 'btn-primary',
      secondary: 'btn-secondary',
      ghost: 'btn-ghost',
      danger: 'btn-danger',
      outline: 'btn-outline',
    };
    const sizes = {
      sm: 'btn-sm',
      md: 'btn-md',
      lg: 'btn-lg',
    };

    return (
      <motion.button
        whileHover={{ scale: disabled || loading ? 1 : 1.02 }}
        whileTap={{ scale: disabled || loading ? 1 : 0.98 }}
        ref={ref as any}
        className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
        disabled={disabled || loading}
        {...props as any}
      >
        {loading && (
          <svg className="animate-spin h-4 w-4 mr-2" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        )}
        {children}
      </motion.button>
    );
  }
);
Button.displayName = 'Button';

export const Card = forwardRef<HTMLDivElement, CardProps & { style?: CSSProperties }>(
  ({ children, className = '', variant = 'default', style, ...props }, ref) => {
    const variants = {
      default: 'card',
      elevated: 'card card-hover shadow-md',
      outlined: 'card border-2',
      glass: 'glass rounded-xl border border-slate-200/60 shadow-sm',
    };

    return (
      <div
        ref={ref}
        className={`${variants[variant]} ${className}`}
        style={style}
        {...props}
      >
        {children}
      </div>
    );
  }
);
Card.displayName = 'Card';

export const CardHeader = forwardRef<HTMLDivElement, { children: ReactNode; className?: string }>(
  ({ children, className = '', ...props }, ref) => (
    <div ref={ref} className={`card-header ${className}`} {...props}>
      {children}
    </div>
  )
);
CardHeader.displayName = 'CardHeader';

export const CardContent = forwardRef<HTMLDivElement, { children: ReactNode; className?: string }>(
  ({ children, className = '', ...props }, ref) => (
    <div ref={ref} className={`card-content ${className}`} {...props}>
      {children}
    </div>
  )
);
CardContent.displayName = 'CardContent';

export const CardFooter = forwardRef<HTMLDivElement, { children: ReactNode; className?: string }>(
  ({ children, className = '', ...props }, ref) => (
    <div ref={ref} className={`card-footer ${className}`} {...props}>
      {children}
    </div>
  )
);
CardFooter.displayName = 'CardFooter';

export const Badge = ({ children, variant = 'default', className = '', ...props }: BadgeProps) => {
  const variants = {
    default: 'badge-slate',
    blue: 'badge-blue',
    teal: 'badge-teal',
    amber: 'badge-amber',
    red: 'badge-red',
    green: 'badge-green',
    purple: 'badge-purple',
    cyan: 'badge-cyan',
    navy: 'badge-navy',
  };

  return (
    <span
      className={`badge ${variants[variant as keyof typeof variants] || variants.default} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
};

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className = '', ...props }, ref) => (
    <div className="w-full">
      {label && (
        <label className="label">{label}</label>
      )}
      <input
        ref={ref}
        className={`input ${error ? 'input-error' : ''} ${className}`}
        {...props}
      />
      {error && (
        <p className="mt-1.5 text-xs font-medium text-red-600 animate-fade-in" role="alert">
          {error}
        </p>
      )}
    </div>
  )
);
Input.displayName = 'Input';

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, className = '', ...props }, ref) => (
    <div className="w-full">
      {label && (
        <label className="label">{label}</label>
      )}
      <textarea
        ref={ref}
        className={`input min-h-[100px] resize-y ${error ? 'input-error' : ''} ${className}`}
        {...props}
      />
      {error && (
        <p className="mt-1.5 text-xs font-medium text-red-600 animate-fade-in" role="alert">
          {error}
        </p>
      )}
    </div>
  )
);
Textarea.displayName = 'Textarea';

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, options, className = '', ...props }, ref) => (
    <div className="w-full relative">
      {label && (
        <label className="label">{label}</label>
      )}
      <div className="relative">
        <select
          ref={ref}
          className={`input appearance-none pr-10 ${error ? 'input-error' : ''} ${className}`}
          {...props}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-slate-400">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>
      {error && (
        <p className="mt-1.5 text-xs font-medium text-red-600 animate-fade-in" role="alert">
          {error}
        </p>
      )}
    </div>
  )
);
Select.displayName = 'Select';

export const Label = ({ children, className = '', ...props }: { children: ReactNode; className?: string; htmlFor?: string }) => (
  <label className={`label ${className}`} {...props}>
    {children}
  </label>
);

export const Separator = ({ className = '', ...props }: { className?: string }) => (
  <div className={`divider ${className}`} {...props} />
);

export const Avatar = ({ src, alt, name, size = 'md', className = '' }: { src?: string; alt?: string; name?: string; size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'; className?: string }) => {
  const sizes = {
    xs: 'avatar-xs',
    sm: 'avatar-sm',
    md: 'avatar-md',
    lg: 'avatar-lg',
    xl: 'avatar-xl',
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className={`avatar ${sizes[size]} ${className}`}>
      {src ? (
        <img src={src} alt={alt || name || 'Avatar'} />
      ) : (
        <span>{name ? getInitials(name) : '?'}</span>
      )}
    </div>
  );
};

export const Tooltip = ({ children, content }: { children: ReactNode; content: string }) => (
  <div className="tooltip" data-tooltip={content}>
    {children}
  </div>
);

export const LoadingSpinner = ({ size = 'md', className = '' }: { size?: 'sm' | 'md' | 'lg'; className?: string }) => {
  const sizes = {
    sm: 'w-4 h-4 border-2',
    md: 'w-6 h-6 border-2',
    lg: 'w-8 h-8 border-3',
  };
  return (
    <div className={`animate-spin rounded-full border-slate-200 border-t-blue-600 ${sizes[size]} ${className}`} />
  );
};

export const EmptyState = ({ icon, title, description, action }: { icon: ReactNode; title: string; description: string; action?: ReactNode }) => (
  <div className="empty-state">
    <div className="empty-state-icon">
      {icon}
    </div>
    <h3 className="empty-state-title">{title}</h3>
    <p className="empty-state-description">{description}</p>
    {action && <div className="animate-slide-up" style={{ animationDelay: '100ms' }}>{action}</div>}
  </div>
);

export const StatCard = ({ title, value, change, trend, icon, className = '' }: {
  title: string;
  value: string | number;
  change?: string;
  trend?: 'up' | 'down' | 'neutral';
  icon: ReactNode;
  className?: string;
}) => (
  <div className={`stat-card ${className}`}>
    <div className="flex items-start justify-between">
      <div>
        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{title}</p>
        <p className="text-3xl font-extrabold text-slate-900 tracking-tight">{value}</p>
        {change && (
          <div className="flex items-center gap-1 mt-2">
            <span className={`text-xs font-bold flex items-center gap-0.5 ${trend === 'up' ? 'text-green-600' : trend === 'down' ? 'text-red-600' : 'text-slate-500'}`}>
              {trend === 'up' ? (
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 10l7-7m0 0l7 7m-7-7v18" /></svg>
              ) : trend === 'down' ? (
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 14l-7 7m0 0l-7-7m7 7V3" /></svg>
              ) : null}
              {change}
            </span>
          </div>
        )}
      </div>
      <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 border border-blue-100/50">
        {icon}
      </div>
    </div>
  </div>
);

export const Table = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <div className={`table-container ${className}`}>
    <table className="table">
      {children}
    </table>
  </div>
);

export const TableHeader = ({ children }: { children: ReactNode }) => (
  <thead>
    {children}
  </thead>
);

export const TableBody = ({ children }: { children: ReactNode }) => (
  <tbody className="divide-y divide-slate-100">{children}</tbody>
);

export const TableRow = ({ children, className = '', ...props }: { children: ReactNode; className?: string; onClick?: () => void }) => (
  <tr className={className} {...props}>
    {children}
  </tr>
);

export const TableHead = ({ children, className = '', ...props }: { children: ReactNode; className?: string; scope?: string }) => (
  <th scope={props.scope} className={className} {...props}>
    {children}
  </th>
);

export const TableCell = ({ children, className = '', ...props }: { children: ReactNode; className?: string }) => (
  <td className={className} {...props}>
    {children}
  </td>
);