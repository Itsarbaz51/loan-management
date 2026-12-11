'use client';
import { useId, useState } from 'react';
export default function Tooltip({ children, content }) {
	const id = useId();
	const [hidden, setHidden] = useState(false);
	return (
		<span
			className="group relative inline-flex"
			tabIndex={0}
			aria-describedby={id}
			onMouseEnter={() => setHidden(false)}
			onFocus={() => setHidden(false)}
			onKeyDown={(e) => {
				if (e.key === 'Escape') setHidden(true);
			}}>
			{children}
			<span
				id={id}
				role="tooltip"
				className={`pointer-events-none absolute bottom-full left-1/2 z-50 mb-2 -translate-x-1/2 whitespace-nowrap rounded-lg border border-border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-md ${hidden ? 'invisible' : 'invisible group-hover:visible group-focus-within:visible'}`}>
				{content}
			</span>
		</span>
	);
}
