'use client';
import { useEffect, useRef, useId } from 'react';
export default function Modal({
	open,
	onClose,
	title = 'Dialog',
	children,
	footer,
	className = '',
}) {
	const ref = useRef(null);
	const id = useId();
	useEffect(() => {
		const el = ref.current;
		if (open && !el.open) el.showModal();
		else if (!open && el.open) el.close();
		return () => {
			if (el.open) el.close();
		};
	}, [open]);
	return (
		<dialog
			ref={ref}
			aria-labelledby={id}
			onCancel={(e) => {
				e.preventDefault();
				onClose?.();
			}}
			onClick={(e) => {
				if (e.target === ref.current) onClose?.();
			}}
			className={`m-auto w-[calc(100%_-_2rem)] max-w-lg rounded-xl border border-border bg-card p-0 text-card-foreground shadow-xl backdrop:bg-black/50 ${className}`}>
			<div className="p-5" onClick={(e) => e.stopPropagation()}>
				<header className="mb-4 flex items-center justify-between gap-3">
					<h2 id={id} className="text-lg font-semibold">
						{title}
					</h2>
					<button
						type="button"
						aria-label="Close dialog"
						onClick={onClose}
						className="rounded-lg px-2 py-1 hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring">
						✕
					</button>
				</header>
				{children}
				{footer && (
					<footer className="mt-5 flex justify-end gap-2 border-t border-border pt-4">
						{footer}
					</footer>
				)}
			</div>
		</dialog>
	);
}
