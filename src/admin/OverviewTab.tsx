// The first tab: what WebP saves, the bulk conversion, and what is set up.
import { useState } from '@wordpress/element';
import { __, _n, sprintf } from '@wordpress/i18n';
import { env } from './api';
import { formatBytes, progressPercent, savedPercent } from './format';
import type { Overview, Settings } from './types';
import { Button, ConfirmDialog, Icon, Notice, SavedBadge, Thumbnail } from './ui';
import { isActive, type BulkRun } from './useBulkRun';

type Props = {
	overview: Overview | null;
	error: string;
	settings: Settings;
	run: BulkRun;
	onStart: () => void;
	onStartOver: () => void;
	onStop: () => void;
	onRetry: () => void;
	onOpenSettings: () => void;
};

const number = (value: number) => value.toLocaleString();

export function OverviewTab(props: Props) {
	const { overview, error, settings, run, onRetry, onOpenSettings } = props;

	if (error && !overview) {
		return (
			<Notice tone="error" title={__('Your library could not be loaded', 'merck-del-moro-media-to-webp')} action={<Button onClick={onRetry}>{__('Try again', 'merck-del-moro-media-to-webp')}</Button>}>
				{error}
			</Notice>
		);
	}

	return (
		<>
			<section className="mmwc-card mmwc-hero" aria-busy={!overview}>
				{overview ? <Hero {...props} overview={overview} /> : <HeroSkeleton />}
			</section>

			{!settings.replace_original && overview && overview.converted > 0 && !isActive(run) && (
				<Notice
					tone="info"
					title={__('Visitors still see the original images', 'merck-del-moro-media-to-webp')}
					action={<Button onClick={onOpenSettings}>{__('Change this', 'merck-del-moro-media-to-webp')}</Button>}
				>
					{__('WebP copies are saved next to your originals, but your site does not use them yet.', 'merck-del-moro-media-to-webp')}
				</Notice>
			)}

			<div className="mmwc-columns">
				<div className="mmwc-primary">
					<Activity run={run} />
					{env.donateUrl && <SupportCard url={env.donateUrl} />}
				</div>
				<div className="mmwc-side">
					<LibrarySummary overview={overview} />
					<SettingsSummary settings={settings} onOpenSettings={onOpenSettings} />
				</div>
			</div>
		</>
	);
}

const countImages = (overview: Overview) => overview.converted + overview.pending + overview.missing + overview.native;

function heroText(overview: Overview): { title: string; text: string } {
	const { converted, pending, originalBytes, webpBytes } = overview;
	const percent = savedPercent(originalBytes, webpBytes);

	if (countImages(overview) === 0) {
		return {
			title: __('No images to convert yet', 'merck-del-moro-media-to-webp'),
			text: __('Upload a JPG or PNG to your Media Library and it will show up here.', 'merck-del-moro-media-to-webp'),
		};
	}

	const waiting = pending > 0
		/* translators: %s: number of images */
		? sprintf(_n('%s image is ready to convert.', '%s images are ready to convert.', pending, 'merck-del-moro-media-to-webp'), number(pending))
		: __('Every image that can be converted is done.', 'merck-del-moro-media-to-webp');

	if (converted > 0 && percent > 0) {
		/* translators: %s: number, e.g. 62 */
		const smaller = sprintf(__('Your converted images are %s%% smaller than the originals.', 'merck-del-moro-media-to-webp'), number(percent));
		return {
			/* translators: %s: size, e.g. 38 MB */
			title: sprintf(__('%s lighter with WebP', 'merck-del-moro-media-to-webp'), formatBytes(originalBytes - webpBytes)),
			text: `${smaller} ${waiting}`,
		};
	}
	return {
		title: pending > 0 ? __('Make your images lighter', 'merck-del-moro-media-to-webp') : __('Your library is up to date', 'merck-del-moro-media-to-webp'),
		text: waiting,
	};
}

function Hero({ overview, settings, run, onStart, onStartOver, onStop }: Props & { overview: Overview }) {
	const [confirming, setConfirming] = useState(false);
	const active = isActive(run);
	const activeText = run.startOver
		? __('You can stop at any time. Images that were not reached keep their current WebP version.', 'merck-del-moro-media-to-webp')
		: __('You can stop at any time and continue later.', 'merck-del-moro-media-to-webp');
	const { title, text } = active
		? { title: __('Converting your images', 'merck-del-moro-media-to-webp'), text: activeText }
		: heroText(overview);

	return (
		<>
			<div className="mmwc-hero-main">
				<div>
					<h2>{title}</h2>
					<p>{text}</p>
				</div>
				{!active && countImages(overview) === 0 && env.uploadUrl && (
					<a className="mmwc-btn is-primary" href={env.uploadUrl}>{__('Upload images', 'merck-del-moro-media-to-webp')}</a>
				)}
				{!active && (overview.pending > 0 || overview.withOriginal > 0) && (
					<div className="mmwc-hero-actions">
						{overview.withOriginal > overview.pending && (
							<Button onClick={() => setConfirming(true)} disabled={!env.supported}>{__('Start over', 'merck-del-moro-media-to-webp')}</Button>
						)}
						{overview.pending > 0 && (
							<Button variant="primary" onClick={onStart} disabled={!env.supported}>
								{
									/* translators: %s: number of images */
									sprintf(_n('Convert %s image', 'Convert %s images', overview.pending, 'merck-del-moro-media-to-webp'), number(overview.pending))
								}
							</Button>
						)}
					</div>
				)}
				{active && (
					<Button onClick={onStop} busy={run.status === 'stopping'}>
						{run.status === 'stopping' ? __('Stopping…', 'merck-del-moro-media-to-webp') : __('Stop', 'merck-del-moro-media-to-webp')}
					</Button>
				)}
			</div>
			{active && <Progress run={run} />}
			{!active && overview.originalBytes > 0 && <WeightBars original={overview.originalBytes} webp={overview.webpBytes} />}
			<RunResult run={run} />
			{confirming && (
				<ConfirmDialog
					title={__('Convert all images again?', 'merck-del-moro-media-to-webp')}
					confirmLabel={__('Start over', 'merck-del-moro-media-to-webp')}
					confirmVariant={settings.delete_original ? 'danger' : 'primary'}
					cancelLabel={__('Cancel', 'merck-del-moro-media-to-webp')}
					onConfirm={() => { setConfirming(false); onStartOver(); }}
					onCancel={() => setConfirming(false)}
				>
					<p>{
						/* translators: 1: number of images, 2: quality from 1 to 100 */
						sprintf(_n('%1$s image will be converted from its original JPG or PNG at quality %2$d, even if it was converted before.', '%1$s images will be converted from their original JPG or PNG at quality %2$d, including those converted before.', overview.withOriginal, 'merck-del-moro-media-to-webp'), number(overview.withOriginal), settings.quality)
					}</p>
					<p>{__('Images whose original is no longer on the server are skipped and keep their WebP version.', 'merck-del-moro-media-to-webp')}</p>
					{settings.delete_original && (
						<p>{__('Your settings delete the full-size originals after converting. This cannot be undone, and those images cannot be converted again.', 'merck-del-moro-media-to-webp')}</p>
					)}
				</ConfirmDialog>
			)}
		</>
	);
}

/** Both bars share one scale, so the gap after the WebP bar is what was saved. */
function WeightBars({ original, webp }: { original: number; webp: number }) {
	const largest = Math.max(original, webp);
	const rows = [
		{ key: 'original', label: __('Originals', 'merck-del-moro-media-to-webp'), bytes: original },
		{ key: 'webp', label: __('WebP', 'merck-del-moro-media-to-webp'), bytes: webp },
	];
	return (
		<dl className="mmwc-bars">
			{rows.map((row) => (
				<div key={row.key} className={`mmwc-bar is-${row.key}`}>
					<dt>{row.label}</dt>
					<dd>
						<span className="mmwc-bar-track"><span style={{ width: `${(row.bytes / largest) * 100}%` }} /></span>
						<span className="mmwc-bar-value">{formatBytes(row.bytes)}</span>
					</dd>
				</div>
			))}
		</dl>
	);
}

function Progress({ run }: { run: BulkRun }) {
	const percent = progressPercent(run.done, run.total);
	const scanning = run.total === 0;
	const label = scanning
		? __('Looking through your library…', 'merck-del-moro-media-to-webp')
		/* translators: 1: images done, 2: images in total */
		: sprintf(__('%1$s of %2$s images', 'merck-del-moro-media-to-webp'), number(run.done), number(run.total));
	return (
		<div>
			<div
				className={`mmwc-progress-track ${scanning ? 'is-scanning' : ''}`}
				role="progressbar"
				aria-label={__('Conversion progress', 'merck-del-moro-media-to-webp')}
				aria-valuemin={0}
				aria-valuemax={100}
				aria-valuenow={scanning ? undefined : percent}
				aria-valuetext={label}
			>
				<span style={{ width: scanning ? undefined : `${percent}%` }} />
			</div>
			<div className="mmwc-progress-text">
				<span>{label}</span>
				<span>{__('Keep this page open until it finishes.', 'merck-del-moro-media-to-webp')}</span>
			</div>
		</div>
	);
}

function RunResult({ run }: { run: BulkRun }) {
	if (run.status === 'interrupted') {
		return (
			<Notice tone="error" title={__('The conversion was interrupted', 'merck-del-moro-media-to-webp')}>
				{`${run.message} ${__('Images already converted are safe.', 'merck-del-moro-media-to-webp')}`}
			</Notice>
		);
	}
	if (run.status !== 'finished' && run.status !== 'stopped') return null;

	const converted = run.done - run.failed;
	/* translators: %s: number of images */
	let summary: string = sprintf(_n('%s image converted.', '%s images converted.', converted, 'merck-del-moro-media-to-webp'), number(converted));
	if (run.failed > 0) {
		/* translators: %s: number of images */
		summary += ` ${sprintf(_n('%s image failed. The reason is listed below.', '%s images failed. The reasons are listed below.', run.failed, 'merck-del-moro-media-to-webp'), number(run.failed))}`;
	}
	return (
		<div role="status">
			<Notice
				tone={run.failed > 0 ? 'warning' : 'success'}
				title={run.status === 'stopped' ? __('Conversion stopped', 'merck-del-moro-media-to-webp') : __('Conversion finished', 'merck-del-moro-media-to-webp')}
			>
				{summary}
			</Notice>
		</div>
	);
}

function Activity({ run }: { run: BulkRun }) {
	return (
		<section className="mmwc-card">
			<h2>{__('Activity', 'merck-del-moro-media-to-webp')}</h2>
			{run.log.length === 0 ? (
				<div className="mmwc-empty">
					<Icon name="image" size={28} />
					<p>{isActive(run) ? __('Converted images will appear here.', 'merck-del-moro-media-to-webp') : __('Start a conversion to see each image as it is processed.', 'merck-del-moro-media-to-webp')}</p>
				</div>
			) : (
				<ul className="mmwc-log">
					{run.log.map(({ id, image, error }) => (
						<li key={id} className={error ? 'is-error' : ''}>
							<Thumbnail url={image?.thumbnail} failed={!!error} />
							<div className="mmwc-log-text">
								<strong>{
									/* translators: %d: attachment ID */
									image?.title || sprintf(__('Image #%d', 'merck-del-moro-media-to-webp'), id)
								}</strong>
								<span>{error ?? image?.webpName}</span>
							</div>
							{image && image.originalBytes > 0 && <SavedBadge percent={savedPercent(image.originalBytes, image.webpBytes)} />}
						</li>
					))}
				</ul>
			)}
		</section>
	);
}

function SupportCard({ url }: { url: string }) {
	return (
		<section className="mmwc-card mmwc-support">
			<span className="mmwc-support-icon"><Icon name="heart" size={22} /></span>
			<div className="mmwc-support-text">
				<h2>{__('Support this plugin', 'merck-del-moro-media-to-webp')}</h2>
				<p>{__('Media to WebP is free. A donation helps keep it updated.', 'merck-del-moro-media-to-webp')}</p>
			</div>
			<a className="mmwc-btn" href={url} target="_blank" rel="noopener noreferrer">
				{__('Donate with PayPal', 'merck-del-moro-media-to-webp')}
				<Icon name="external" size={16} />
				<span className="screen-reader-text">{__('(opens in a new tab)', 'merck-del-moro-media-to-webp')}</span>
			</a>
		</section>
	);
}

function LibrarySummary({ overview }: { overview: Overview | null }) {
	const rows: [string, number | undefined][] = [
		[__('Converted', 'merck-del-moro-media-to-webp'), overview?.converted],
		[__('To convert', 'merck-del-moro-media-to-webp'), overview?.pending],
		[__('Uploaded as WebP', 'merck-del-moro-media-to-webp'), overview?.native],
	];
	if (overview && overview.missing > 0) rows.push([__('File missing', 'merck-del-moro-media-to-webp'), overview.missing]);
	return (
		<section className="mmwc-card">
			<h2>{__('Library', 'merck-del-moro-media-to-webp')}</h2>
			<dl className="mmwc-list">
				{rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value === undefined ? '–' : number(value)}</dd></div>)}
			</dl>
		</section>
	);
}

function SettingsSummary({ settings, onOpenSettings }: { settings: Settings; onOpenSettings: () => void }) {
	const on = __('On', 'merck-del-moro-media-to-webp');
	const off = __('Off', 'merck-del-moro-media-to-webp');
	let originals: string = __('In use', 'merck-del-moro-media-to-webp');
	if (settings.delete_original) originals = __('Replaced, deleted', 'merck-del-moro-media-to-webp');
	else if (settings.replace_original) originals = __('Replaced, kept', 'merck-del-moro-media-to-webp');

	return (
		<section className="mmwc-card">
			<h2>{__('Current setup', 'merck-del-moro-media-to-webp')}</h2>
			<dl className="mmwc-list">
				<div><dt>{__('Quality', 'merck-del-moro-media-to-webp')}</dt><dd>{settings.quality}</dd></div>
				<div><dt>{__('Convert new uploads', 'merck-del-moro-media-to-webp')}</dt><dd>{settings.auto_convert ? on : off}</dd></div>
				<div><dt>{__('All image sizes', 'merck-del-moro-media-to-webp')}</dt><dd>{settings.convert_thumbnails ? on : off}</dd></div>
				<div><dt>{__('Originals', 'merck-del-moro-media-to-webp')}</dt><dd>{originals}</dd></div>
			</dl>
			<button type="button" className="mmwc-link" onClick={onOpenSettings}>{__('Edit settings', 'merck-del-moro-media-to-webp')}</button>
		</section>
	);
}

function HeroSkeleton() {
	return (
		<div className="mmwc-skeleton">
			<span className="screen-reader-text">{__('Loading your library…', 'merck-del-moro-media-to-webp')}</span>
			<i style={{ width: '42%', height: 34 }} />
			<i style={{ width: '60%' }} />
			<i style={{ width: '100%' }} />
			<i style={{ width: '45%' }} />
		</div>
	);
}
