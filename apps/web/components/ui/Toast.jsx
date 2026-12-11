'use client';
import { useEffect, useRef } from 'react';
import Alert from './Alert';
export default function Toast({
	open = true,
	title,
	message,
	children,
	variant = 'success',
	duration = 5000,
	onClose,
	className = '',
}) {
	const close = useRef(onClose);
	useEffect(() => {
		close.current = onClose;
	}, [onClose]);
	useEffect(() => {
		if (!open || duration <= 0) return;
		const timer = setTimeout(() => close.current?.(), duration);
		return () => clearTimeout(timer);
	}, [open, duration, title, message]);
	if (!open) return null;
	return (
		<div
			className={`fixed bottom-4 right-4 z-50 w-[calc(100%_-_2rem)] max-w-sm shadow-lg ${className}`}>
			<Alert title={title} variant={variant} onClose={onClose}>
				{message || children}
			</Alert>
		</div>
	);
}
