'use client';
export default function Spinner({
	size = 'md',
	label = 'Loading',
	className = '',
}) {
	const sizes = { sm: 'size-4', md: 'size-6', lg: 'size-9' };
	return (
		<span
			role="status"
			aria-label={label}
			className={`inline-block animate-spin rounded-full border-2 border-current border-r-transparent motion-reduce:animate-none ${sizes[size] || sizes.md} ${className}`}
		/>
	);
}
