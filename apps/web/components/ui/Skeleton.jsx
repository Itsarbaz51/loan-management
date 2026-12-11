'use client';
export default function Skeleton({ className = '', ...props }) {
	return (
		<div
			{...props}
			aria-hidden="true"
			className={`animate-pulse rounded-lg bg-muted motion-reduce:animate-none ${className || 'h-4 w-full'}`}
		/>
	);
}
