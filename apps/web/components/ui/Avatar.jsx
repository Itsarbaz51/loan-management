'use client';
import { useState } from 'react';
export default function Avatar({
	src,
	name = '',
	alt = name,
	size = 'md',
	className = '',
}) {
	const [failed, setFailed] = useState(null);
	const sizes = {
		sm: 'size-8 text-xs',
		md: 'size-10 text-sm',
		lg: 'size-14 text-lg',
	};
	return (
		<span
			className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary text-secondary-foreground font-semibold ${sizes[size] || sizes.md} ${className}`}>
			{src && failed !== src ? (
				<img
					src={src}
					alt={alt}
					onError={() => setFailed(src)}
					className="size-full object-cover"
				/>
			) : (
				<span aria-label={alt || 'User'}>
					{name
						.trim()
						.split(/\s+/)
						.slice(0, 2)
						.map((s) => s[0])
						.join('')
						.toUpperCase() || '?'}
				</span>
			)}
		</span>
	);
}
