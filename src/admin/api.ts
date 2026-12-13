// REST client (mmwc/v1, includes/class-mdmwc-rest.php). apiFetch adds WordPress' nonce.
import apiFetch from '@wordpress/api-fetch';
import { __ } from '@wordpress/i18n';
import type { AdminEnv, ImageItem, ImagePage, ImageView, Overview, Settings } from './types';

declare global {
	interface Window { mmwcAdmin?: AdminEnv }
}

export const env: AdminEnv = window.mmwcAdmin ?? {
	version: '',
	supported: true,
	uploadUrl: '',
	donateUrl: '',
	settings: { quality: 82, auto_convert: true, convert_thumbnails: true, replace_original: false, delete_original: false },
};

/** An API error. `status` is missing when the server did not send a proper answer. */
export class ApiError extends Error {
	status?: number;
	constructor(message: string, status?: number) {
		super(message);
		this.status = status;
	}
}

async function call<T>(path: string, method = 'GET', data?: unknown): Promise<T> {
	try {
		return await apiFetch<T>({ path: `/mmwc/v1${path}`, method, ...(data !== undefined && { data }) });
	} catch (raw) {
		const body = raw as { message?: string; data?: { status?: number } } | null;
		throw new ApiError(body?.message || __('The server did not respond. Check your connection and try again.', 'merck-digital-media-to-webp-converter'), body?.data?.status);
	}
}

export const api = {
	overview: () => call<Overview>('/overview'),
	queue: (startOver = false) => call<{ ids: number[] }>(`/queue${startOver ? '?start_over=1' : ''}`),
	saveSettings: (settings: Settings) => call<Settings>('/settings', 'POST', settings),
	convert: (id: number, startOver = false) => call<ImageItem>(`/images/${id}/convert`, 'POST', { start_over: startOver }),
	images: (view: ImageView, page: number, search: string) =>
		call<ImagePage>(`/images?${new URLSearchParams({ view, page: String(page), per_page: '20', search })}`),
};
