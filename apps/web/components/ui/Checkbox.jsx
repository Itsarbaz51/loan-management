'use client';
export default function Checkbox({
	label,
	children,
	className = '',
	...props
}) {
	return (
		<label
			className={`inline-flex items-center gap-2 text-sm text-foreground ${className}`}>
			<input
				{...props}
				type="checkbox"
				className="size-4 accent-[var(--primary)] focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
			/>
			{label || children}
		</label>
	);
}
