'use client';
import Spinner from './Spinner';
export default function Button({
	children,
	variant = 'primary',
	size = 'md',
	loading = false,
	disabled,
	className = '',
	type = 'button',
	...props
}) {
	const variants = {
		primary: 'bg-primary text-primary-foreground hover:bg-primary/90',
		secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
		outline: 'border border-border hover:bg-accent',
		ghost: 'hover:bg-accent hover:text-accent-foreground',
		destructive:
			'bg-destructive text-[var(--destructive-foreground)] hover:bg-destructive/90',
	};
	const sizes = {
		sm: 'h-8 px-3 text-xs',
		md: 'h-10 px-4 text-sm',
		lg: 'h-12 px-6',
		icon: 'size-10',
	};
	return (
		<button
			{...props}
			type={type}
			disabled={disabled || loading}
			aria-busy={loading}
			className={`inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`}>
			{loading && <Spinner size="sm" />}
			{children}
		</button>
	);
}
