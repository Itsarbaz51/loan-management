'use client';
import Modal from './Modal';
import Button from './Button';
export default function Dialog({
	open,
	onClose,
	onConfirm,
	title = 'Confirm action',
	description,
	children,
	confirmLabel = 'Confirm',
	cancelLabel = 'Cancel',
	destructive = false,
	loading = false,
}) {
	return (
		<Modal
			open={open}
			onClose={loading ? undefined : onClose}
			title={title}
			footer={
				<>
					<Button variant="outline" disabled={loading} onClick={onClose}>
						{cancelLabel}
					</Button>
					<Button
						variant={destructive ? 'destructive' : 'primary'}
						loading={loading}
						onClick={onConfirm}>
						{confirmLabel}
					</Button>
				</>
			}>
			{description && (
				<p className="text-sm text-muted-foreground">{description}</p>
			)}
			{children}
		</Modal>
	);
}
