'use client';
export default function Card({ children, className = '', ...props }) {
	return (
		<section
			{...props}
			className={`rounded-xl border border-border bg-card text-card-foreground shadow-sm ${className}`}>
			{children}
		</section>
	);
}
export function CardHeader({ children, className = '', ...props }) {
	return (
		<div {...props} className={`p-5 pb-3 ${className}`}>
			{children}
		</div>
	);
}
export function CardTitle({ children, className = '', ...props }) {
	return (
		<h2 {...props} className={`font-semibold text-lg ${className}`}>
			{children}
		</h2>
	);
}
export function CardDescription({ children, className = '', ...props }) {
	return (
		<p {...props} className={`text-sm text-muted-foreground ${className}`}>
			{children}
		</p>
	);
}
export function CardContent({ children, className = '', ...props }) {
	return (
		<div {...props} className={`p-5 ${className}`}>
			{children}
		</div>
	);
}
export function CardFooter({ children, className = '', ...props }) {
	return (
		<div
			{...props}
			className={`flex items-center gap-2 border-t border-border p-5 ${className}`}>
			{children}
		</div>
	);
}
