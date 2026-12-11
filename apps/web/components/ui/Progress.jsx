'use client';
export default function Progress({
	value = 0,
	max = 100,
	label = 'Progress',
	className = '',
}) {
	const limit = Number.isFinite(max) && max > 0 ? max : 100;
	const safe = Number.isFinite(value) ? Math.min(limit, Math.max(0, value)) : 0;
	return (
		<div className={className}>
			<div className="mb-1 flex justify-between text-xs text-muted-foreground">
				<span>{label}</span>
				<span>{Math.round((safe / limit) * 100)}%</span>
			</div>
			<progress
				aria-label={label}
				value={safe}
				max={limit}
				className="block h-2 w-full overflow-hidden rounded-full bg-muted [&::-webkit-progress-bar]:bg-muted [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-primary [&::-moz-progress-bar]:bg-primary"
			/>
		</div>
	);
}
