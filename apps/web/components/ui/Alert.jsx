'use client';
export default function Alert({
	title,
	children,
	variant = 'info',
	onClose,
	className = '',
}) {
	const styles = {
		info: 'border-border bg-secondary text-secondary-foreground',
		success: 'border-primary/30 bg-primary/10 text-foreground',
		warning: 'border-[var(--chart-3)] bg-[var(--chart-3)]/10 text-foreground',
		destructive: 'border-destructive/30 bg-destructive/10 text-foreground',
	};
	return (
		<div
			role={variant === 'destructive' ? 'alert' : 'status'}
			className={`flex items-start gap-3 rounded-lg border p-4 text-sm ${styles[variant] || styles.info} ${className}`}>
			<div className="flex-1">
				{title && <p className="mb-1 font-semibold">{title}</p>}
				{children}
			</div>
			{onClose && (
				<button
					type="button"
					aria-label="Dismiss alert"
					onClick={onClose}
					className="rounded px-2 focus-visible:ring-2 focus-visible:ring-ring">
					✕
				</button>
			)}
		</div>
	);
}
