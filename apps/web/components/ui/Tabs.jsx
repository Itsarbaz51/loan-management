'use client';
import { useId, useState, useRef } from 'react';
export default function Tabs({
	items = [],
	value,
	defaultValue,
	onChange,
	className = '',
}) {
	const id = useId();
	const [local, setLocal] = useState(defaultValue ?? items[0]?.value);
	const active = value ?? local;
	const refs = useRef([]);
	function select(v) {
		if (value === undefined) setLocal(v);
		onChange?.(v);
	}
	return (
		<div className={className}>
			<div
				role="tablist"
				className="flex gap-1 overflow-x-auto rounded-lg bg-muted p-1">
				{items.map((item, i) => (
					<button
						key={item.value}
						ref={(el) => (refs.current[i] = el)}
						type="button"
						role="tab"
						id={`${id}-tab-${i}`}
						aria-controls={`${id}-panel-${i}`}
						aria-selected={active === item.value}
						tabIndex={active === item.value ? 0 : -1}
						className={`rounded-md px-4 py-2 text-sm font-medium focus-visible:ring-2 focus-visible:ring-ring ${active === item.value ? 'bg-card text-card-foreground shadow-sm' : 'text-muted-foreground hover:bg-accent'}`}
						onClick={() => select(item.value)}
						onKeyDown={(e) => {
							let j;
							if (e.key === 'ArrowRight') j = (i + 1) % items.length;
							else if (e.key === 'ArrowLeft')
								j = (i + items.length - 1) % items.length;
							else if (e.key === 'Home') j = 0;
							else if (e.key === 'End') j = items.length - 1;
							else return;
							e.preventDefault();
							select(items[j].value);
							refs.current[j]?.focus();
						}}>
						{item.label}
					</button>
				))}
			</div>
			{items.map((item, i) => (
				<div
					key={item.value}
					role="tabpanel"
					id={`${id}-panel-${i}`}
					aria-labelledby={`${id}-tab-${i}`}
					hidden={active !== item.value}
					tabIndex={0}
					className="mt-4">
					{item.content}
				</div>
			))}
		</div>
	);
}
