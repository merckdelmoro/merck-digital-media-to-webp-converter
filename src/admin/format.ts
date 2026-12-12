// Number formatting, free of WordPress imports so it can be tested on its own.

const UNITS = ['B', 'KB', 'MB', 'GB', 'TB'];

/** 1536 → "1.5 KB" */
export function formatBytes(bytes: number): string {
	let value = Math.max(0, bytes);
	let unit = 0;
	while (value >= 1024 && unit < UNITS.length - 1) {
		value /= 1024;
		unit++;
	}
	const digits = unit === 0 || value >= 100 ? 0 : 1;
	return `${value.toLocaleString(undefined, { maximumFractionDigits: digits })} ${UNITS[unit]}`;
}

/** How much smaller the WebP files are, in whole percent. Negative when they are larger. */
export function savedPercent(originalBytes: number, webpBytes: number): number {
	if (originalBytes <= 0) return 0;
	return Math.round((1 - webpBytes / originalBytes) * 100);
}

/** Progress in whole percent. Reaches 100 only when everything is done. */
export function progressPercent(done: number, total: number): number {
	if (total <= 0) return 0;
	return done >= total ? 100 : Math.floor((done / total) * 100);
}
