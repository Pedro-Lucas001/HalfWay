import type { ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline';
type Size = 'sm' | 'md' | 'lg';

const variants: Record<Variant, string> = {
  primary: 'bg-navy text-ivory hover:bg-navy-hover shadow-sm',
  secondary: 'bg-slate text-ivory hover:opacity-90 shadow-sm',
  ghost: 'text-tsecondary hover:bg-hover',
  danger: 'bg-stred-bg text-stred-text border border-stred-border hover:bg-stred-bg/70',
  outline: 'border border-strongborder text-navy hover:bg-hover bg-ivory',
};

const sizes: Record<Size, string> = {
  sm: 'px-3 py-1.5 text-sm rounded-btn',
  md: 'px-4 py-2.5 text-sm rounded-btn',
  lg: 'px-6 py-3 text-base rounded-btn',
};

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  children: ReactNode;
}

export function Button({ variant = 'primary', size = 'md', children, className = '', ...rest }: Props) {
  return (
    <button
      {...rest}
      className={`inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98] ${variants[variant]} ${sizes[size]} ${className}`}
    >
      {children}
    </button>
  );
}
