'use client';
export default function Switch({ label, className = '', ...props }) {
	return (
		<label className={`inline-flex items-center gap-3 text-sm ${className}`}>
			<input
				{...props}
				type="checkbox"
				role="switch"
				aria-label={props['aria-label'] || label}
				className="peer sr-only"
			/>
			<span
				aria-hidden="true"
				className="relative h-6 w-11 rounded-full bg-muted-foreground/40 transition-colors peer-checked:bg-primary peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-disabled:opacity-50 after:absolute after:left-1 after:top-1 after:size-4 after:rounded-full after:bg-card after:shadow after:transition-transform peer-checked:after:translate-x-5"
			/>
			{label}
		</label>
	);
}
