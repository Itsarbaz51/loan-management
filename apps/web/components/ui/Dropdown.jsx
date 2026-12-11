'use client';
import { useState, useRef, useEffect } from 'react';
import Button from './Button';
export default function Dropdown({
	label = 'Actions',
	items = [],
	className = '',
}) {
	const [open, setOpen] = useState(false);
	const ref = useRef(null);
	useEffect(() => {
		if (!open) return;
		const close = (e) => {
			if (!ref.current?.contains(e.target)) setOpen(false);
		};
		document.addEventListener('pointerdown', close);
		return () => document.removeEventListener('pointerdown', close);
	}, [open]);
	return (
		<div
			ref={ref}
			className={`relative inline-block ${className}`}
			onKeyDown={(e) => {
				if (e.key === 'Escape') {
					setOpen(false);
					ref.current?.querySelector('button')?.focus();
				}
			}}>
			<Button
				variant="outline"
				aria-expanded={open}
				onClick={() => setOpen((v) => !v)}>
				{label} ▾
			</Button>
			{open && (
				<div className="absolute right-0 z-40 mt-2 min-w-40 rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-lg">
					{items.map((item, i) => (
						<button
							key={item.id ?? i}
							type="button"
							disabled={item.disabled}
							className="block w-full rounded-md px-3 py-2 text-left text-sm hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
							onClick={() => {
								setOpen(false);
								item.onClick?.();
								ref.current?.querySelector('button')?.focus();
							}}>
							{item.label}
						</button>
					))}
				</div>
			)}
		</div>
	);
}
