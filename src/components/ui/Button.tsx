import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  type = 'button',
  ...props
}) => {
  const baseStyles =
    'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors duration-150 cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40 disabled:opacity-50 disabled:pointer-events-none active:translate-y-[0.5px]';

  const variantStyles = {
    primary:
      'bg-white text-[#060911] hover:bg-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.4)]',
    secondary:
      'bg-white/[0.05] text-slate-100 border border-white/12 hover:bg-white/[0.09] hover:border-white/22',
    ghost:
      'bg-transparent text-slate-300 hover:text-white hover:bg-white/[0.05]',
  }[variant];

  const sizeStyles = {
    sm: 'px-3.5 py-2 text-xs sm:text-sm',
    md: 'px-4 py-2.5 text-sm',
    lg: 'px-5 py-3 text-sm',
  }[size];

  return (
    <button
      type={type}
      className={`${baseStyles} ${variantStyles} ${sizeStyles} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};
