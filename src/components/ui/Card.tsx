import { HTMLAttributes } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'glass' | 'elevated';
  hover?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'default',
  hover = false,
  className = '',
  ...props
}) => {
  const variantClasses = {
    default: 'bg-white border border-slate-200 shadow-sm',
    glass: 'bg-white/80 backdrop-blur-md border border-white/20 shadow-lg',
    elevated: 'bg-white shadow-lg',
  };

  const hoverClasses = hover
    ? 'hover:shadow-xl hover:-translate-y-1 transition-all duration-300'
    : '';

  const classes = `rounded-xl p-6 ${variantClasses[variant]} ${hoverClasses} ${className}`;

  return (
    <div className={classes} {...props}>
      {children}
    </div>
  );
};
