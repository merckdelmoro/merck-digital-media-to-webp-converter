// The second tab: browse images and convert them one by one.
import { useCallback, useEffect, useRef, useState } from '@wordpress/element';
import { __, _n, sprintf } from '@wordpress/i18n';
import { api, env } from './api';
import { formatBytes, savedPercent } from './format';
import type { ImageItem, ImagePage, ImageView } from './types';
import { Button, Icon, Notice, SavedBadge, Thumbnail } from './ui';

const SEARCH_DELAY = 350;

type Props = {
	bulkActive: boolean;
	/** Changes when a bulk run ends, so the list is loaded again. */
	revision: number;
	onConverted: () => void;
};

export function ImagesTab({ bulkActive, revision, onConverted }: Props) {
	const [view, setView] = useState<ImageView>('pending');
	const [page, setPage] = useState(1);
	const [searchText, setSearchText] = useState('');
	const [search, setSearch] = useState('');
	const [data, setData] = useState<ImagePage | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState('');
	const [converting, setConverting] = useState<number[]>([]);
	const latest = useRef(0);

	useEffect(() => {
		const next = searchText.trim();
		if (next === search) return;
		const timer = window.setTimeout(() => { setSearch(next); setPage(1); }, SEARCH_DELAY);
		return () => window.clearTimeout(timer);
	}, [searchText, search]);

	const load = useCallback(async () => {
		const request = ++latest.current;
		setLoading(true);
		setError('');
		try {
			const result = await api.images(view, page, search);
			if (request !== latest.current) return; // A newer request replaced this one.
			if (result.images.length === 0 && page > 1) { // The last page emptied.
				setPage(Math.min(page - 1, Math.max(1, result.totalPages)));
				return;
			}
			setData(result);
		} catch (raw) {
			if (request === latest.current) setError((raw as Error).message);
		} finally {
			if (request === latest.current) setLoading(false);
		}
	}, [view, page, search]);

	useEffect(() => { void load(); }, [load, revision]);

	const showView = (next: ImageView) => {
		if (next === view) return;
		setView(next);
		setPage(1);
		setData(null);
	};

	const changeImage = (id: number, change: (image: ImageItem) => ImageItem) =>
		setData((current) => current && { ...current, images: current.images.map((image) => (image.id === id ? change(image) : image)) });

	const convert = async (id: number) => {
		setConverting((ids) => [...ids, id]);
		try {
			const updated = await api.convert(id);
			changeImage(id, () => updated);
			onConverted();
		} catch (raw) {
			changeImage(id, (image) => ({ ...image, error: (raw as Error).message }));
		} finally {
			setConverting((ids) => ids.filter((other) => other !== id));
		}
	};

	const views: [ImageView, string][] = [
		['pending', __('To convert', 'merck-digital-media-to-webp-converter')],
		['converted', __('Converted', 'merck-digital-media-to-webp-converter')],
	];

	return (
		<section className="mmwc-card mmwc-images">
			<div className="mmwc-toolbar">
				<div className="mmwc-segments" role="group" aria-label={__('Show images', 'merck-digital-media-to-webp-converter')}>
					{views.map(([key, label]) => <button key={key} type="button" aria-pressed={view === key} onClick={() => showView(key)}>{label}</button>)}
				</div>
				<label className="mmwc-search">
					<Icon name="search" size={16} />
					<span className="screen-reader-text">{__('Search images', 'merck-digital-media-to-webp-converter')}</span>
					<input type="search" value={searchText} placeholder={__('Search images', 'merck-digital-media-to-webp-converter')} onChange={(event) => setSearchText(event.target.value)} />
				</label>
			</div>

			{error && (
				<Notice tone="error" title={__('Images could not be loaded', 'merck-digital-media-to-webp-converter')} action={<Button onClick={() => void load()}>{__('Try again', 'merck-digital-media-to-webp-converter')}</Button>}>
					{error}
				</Notice>
			)}

			{!error && !data && <div className="mmwc-skeleton" aria-busy="true">{[0, 1, 2, 3, 4].map((row) => <i key={row} style={{ height: 52 }} />)}</div>}

			{!error && data?.images.length === 0 && (
				<div className="mmwc-empty">
					<Icon name="image" size={28} />
					<p>{emptyText(view, search)}</p>
				</div>
			)}

			{!error && data && data.images.length > 0 && (
				<>
					<ul className={`mmwc-rows ${loading ? 'is-loading' : ''}`}>
						{data.images.map((image) => (
							<ImageRow key={image.id} image={image} busy={converting.includes(image.id)} disabled={bulkActive || !env.supported} onConvert={() => void convert(image.id)} />
						))}
					</ul>
					<div className="mmwc-pager">
						<span>{
							/* translators: %s: number of images */
							sprintf(_n('%s image', '%s images', data.total, 'merck-digital-media-to-webp-converter'), data.total.toLocaleString())
						}</span>
						{data.totalPages > 1 && (
							<div>
								<button type="button" className="mmwc-icon-btn" disabled={page <= 1 || loading} onClick={() => setPage(page - 1)} aria-label={__('Previous page', 'merck-digital-media-to-webp-converter')}><Icon name="prev" /></button>
								<span>{
									/* translators: 1: current page, 2: number of pages */
									sprintf(__('Page %1$d of %2$d', 'merck-digital-media-to-webp-converter'), page, data.totalPages)
								}</span>
								<button type="button" className="mmwc-icon-btn" disabled={page >= data.totalPages || loading} onClick={() => setPage(page + 1)} aria-label={__('Next page', 'merck-digital-media-to-webp-converter')}><Icon name="next" /></button>
							</div>
						)}
					</div>
				</>
			)}
		</section>
	);
}

function emptyText(view: ImageView, search: string): string {
	if (search) return __('No images match your search.', 'merck-digital-media-to-webp-converter');
	return view === 'pending'
		? __('Nothing left to convert.', 'merck-digital-media-to-webp-converter')
		: __('Converted images will be listed here.', 'merck-digital-media-to-webp-converter');
}

function ImageRow({ image, busy, disabled, onConvert }: { image: ImageItem; busy: boolean; disabled: boolean; onConvert: () => void }) {
	const converted = image.state === 'converted';
	const hasSizes = converted && image.originalBytes > 0;
	const name = image.title || image.fileName;
	return (
		<li className="mmwc-row">
			<Thumbnail url={image.thumbnail} />
			<div className="mmwc-row-name">
				{image.editUrl ? <a href={image.editUrl}>{name}</a> : <strong>{name}</strong>}
				<span>{converted ? image.webpName : image.fileName}</span>
				{image.error && !converted && <span className="mmwc-row-error" role="alert">{image.error}</span>}
			</div>
			<div className="mmwc-row-size">
				{hasSizes && (
					<>
						<span>{`${formatBytes(image.originalBytes)} → ${formatBytes(image.webpBytes)}`}</span>
						<small>{
							/* translators: %d: number of files */
							sprintf(_n('%d file', '%d files', image.fileCount, 'merck-digital-media-to-webp-converter'), image.fileCount)
						}</small>
					</>
				)}
				{!hasSizes && image.fileBytes > 0 && <span>{formatBytes(image.fileBytes)}</span>}
			</div>
			<div className="mmwc-row-action">
				{hasSizes && <SavedBadge percent={savedPercent(image.originalBytes, image.webpBytes)} />}
				{converted && !hasSizes && <span className="mmwc-badge is-good">{__('Converted', 'merck-digital-media-to-webp-converter')}</span>}
				{image.state === 'missing' && <span className="mmwc-badge is-warning">{__('File missing', 'merck-digital-media-to-webp-converter')}</span>}
				{image.state === 'pending' && (
					<Button
						busy={busy}
						disabled={disabled}
						onClick={onConvert}
						/* translators: %s: image title */
						aria-label={sprintf(__('Convert %s', 'merck-digital-media-to-webp-converter'), name)}
					>
						{__('Convert', 'merck-digital-media-to-webp-converter')}
					</Button>
				)}
			</div>
		</li>
	);
}
