'use client';
import { useId } from 'react';
export default function Textarea({
	label,
	error,
	hint,
	id: givenId,
	className = '',
	...props
}) {
	const autoId = useId();
	const id = givenId || autoId;
	return (
		<div className="grid gap-1.5">
			{label && (
				<label htmlFor={id} className="text-sm font-medium text-foreground">
					{label}
				</label>
			)}
			<textarea
				{...props}
				id={id}
				aria-invalid={!!error}
				aria-describedby={error || hint ? `${id}-help` : undefined}
				className={`w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 disabled:cursor-not-allowed ${error ? 'border-destructive' : ''} ${className}`}
			/>
			{(error || hint) && (
				<p
					id={`${id}-help`}
					className={`text-xs ${error ? 'text-destructive' : 'text-muted-foreground'}`}>
					{error || hint}
				</p>
			)}
		</div>
	);
}
