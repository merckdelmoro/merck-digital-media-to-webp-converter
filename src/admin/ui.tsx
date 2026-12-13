// Small building blocks used across the screen.
import { useEffect, useRef } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

const ICONS = {
	check: 'M5 12.5l4.5 4.5L19 7.5',
	alert: 'M12 9v4.5m0 3v.01M10.3 4.2L2.6 17.5A2 2 0 004.3 20.5h15.4a2 2 0 001.7-3L13.7 4.2a2 2 0 00-3.4 0z',
	info: 'M12 11v5.5M12 7.5v.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
	image: 'M4 5h16v14H4zM4 16l4.5-4.5L13 16l2.5-2.5L20 18M15.5 9.5v.01',
	search: 'M20 20l-4.5-4.5M17.5 10.75a6.75 6.75 0 11-13.5 0 6.75 6.75 0 0113.5 0z',
	prev: 'M14.5 6l-6 6 6 6',
	next: 'M9.5 6l6 6-6 6',
	heart: 'M12 20s-7.5-4.6-9-9.2C2 7.6 4.2 5 7 5c2.1 0 3.9 1.1 5 3 1.1-1.9 2.9-3 5-3 2.8 0 5 2.6 4 5.8-1.5 4.6-9 9.2-9 9.2z',
	external: 'M14 5h5v5M19 5l-8 8M17 14v5H5V7h5',
};

export function Icon({ name, size = 18 }: { name: keyof typeof ICONS; size?: number }) {
	return (
		<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
			<path d={ICONS[name]} />
		</svg>
	);
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'danger'; busy?: boolean };

export function Button({ variant = 'secondary', busy = false, disabled, children, ...rest }: ButtonProps) {
	return (
		<button type="button" {...rest} className={`mmwc-btn is-${variant}`} disabled={disabled || busy} aria-busy={busy || undefined}>
			{busy && <span className="mmwc-spinner" aria-hidden="true" />}
			{children}
		</button>
	);
}

type NoticeProps = { tone: 'info' | 'warning' | 'error' | 'success'; title?: string; children?: ReactNode; action?: ReactNode };

export function Notice({ tone, title, children, action }: NoticeProps) {
	const icon = tone === 'success' ? 'check' : tone === 'info' ? 'info' : 'alert';
	return (
		<div className={`mmwc-notice is-${tone}`} role={tone === 'error' ? 'alert' : undefined}>
			<Icon name={icon} size={20} />
			<div className="mmwc-notice-text">
				{title && <strong>{title}</strong>}
				{children && <p>{children}</p>}
			</div>
			{action}
		</div>
	);
}

/** An image's thumbnail, or an icon when it has none. */
export function Thumbnail({ url, failed = false }: { url?: string | null; failed?: boolean }) {
	if (url) return <img className="mmwc-thumb" src={url} alt="" loading="lazy" />;
	return <span className="mmwc-thumb"><Icon name={failed ? 'alert' : 'image'} /></span>;
}

/** "62% smaller", or "12% larger" when WebP did not help. */
export function SavedBadge({ percent }: { percent: number }) {
	const larger = percent < 0;
	return (
		<span className={`mmwc-badge ${larger ? 'is-warning' : 'is-good'}`}>
			{larger
				/* translators: %s: number, e.g. 12 */
				? sprintf(__('%s%% larger', 'merck-digital-media-to-webp-converter'), String(-percent))
				/* translators: %s: number, e.g. 62 */
				: sprintf(__('%s%% smaller', 'merck-digital-media-to-webp-converter'), String(percent))}
		</span>
	);
}

type ToggleProps = { label: string; help: string; checked: boolean; onChange: (checked: boolean) => void };

/** A labelled on/off setting. */
export function Toggle({ label, help, checked, onChange }: ToggleProps) {
	return (
		<label className="mmwc-toggle">
			<span className="mmwc-toggle-text">
				<strong>{label}</strong>
				<span>{help}</span>
			</span>
			<input type="checkbox" role="switch" checked={checked} onChange={(event) => onChange(event.target.checked)} />
		</label>
	);
}

type ConfirmDialogProps = { title: string; children: ReactNode; confirmLabel: string; confirmVariant?: 'primary' | 'danger'; cancelLabel: string; onConfirm: () => void; onCancel: () => void };

/** A modal question. The browser's <dialog> handles focus and the Escape key. */
export function ConfirmDialog({ title, children, confirmLabel, confirmVariant = 'danger', cancelLabel, onConfirm, onCancel }: ConfirmDialogProps) {
	const ref = useRef<HTMLDialogElement>(null);
	useEffect(() => {
		const dialog = ref.current;
		dialog?.showModal();
		return () => dialog?.close();
	}, []);
	return (
		<dialog ref={ref} className="mmwc-dialog" aria-labelledby="mmwc-dialog-title" onCancel={(event) => { event.preventDefault(); onCancel(); }}>
			<h2 id="mmwc-dialog-title">{title}</h2>
			{children}
			<div className="mmwc-dialog-actions">
				<Button onClick={onCancel}>{cancelLabel}</Button>
				<Button variant={confirmVariant} onClick={onConfirm}>{confirmLabel}</Button>
			</div>
		</dialog>
	);
}
