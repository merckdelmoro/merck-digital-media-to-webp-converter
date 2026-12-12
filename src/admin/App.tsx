// The screen's frame: header, tabs, and the state the tabs share.
import { useCallback, useEffect, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { api, env } from './api';
import { ImagesTab } from './ImagesTab';
import { OverviewTab } from './OverviewTab';
import { SettingsTab } from './SettingsTab';
import type { Overview, Settings } from './types';
import { Notice } from './ui';
import { isActive, useBulkRun } from './useBulkRun';

const TABS = ['overview', 'images', 'settings'] as const;
type Tab = (typeof TABS)[number];

const readTab = (): Tab => TABS.find((tab) => `#${tab}` === window.location.hash) ?? 'overview';

export function App() {
	const [tab, setTab] = useState<Tab>(readTab);
	const [settings, setSettings] = useState<Settings>(env.settings);
	const [draft, setDraft] = useState<Settings>(env.settings);
	const [overview, setOverview] = useState<Overview | null>(null);
	const [error, setError] = useState('');
	const [revision, setRevision] = useState(0);

	const loadOverview = useCallback(async () => {
		setError('');
		try {
			setOverview(await api.overview());
		} catch (raw) {
			setError((raw as Error).message);
		}
	}, []);

	const onRunEnd = useCallback(() => {
		void loadOverview();
		setRevision((value) => value + 1);
	}, [loadOverview]);

	const { run, start, stop } = useBulkRun(onRunEnd);
	const active = isActive(run);

	useEffect(() => { void loadOverview(); }, [loadOverview]);

	// The tab is part of the address, so links and the back button work.
	useEffect(() => {
		const update = () => setTab(readTab());
		window.addEventListener('hashchange', update);
		return () => window.removeEventListener('hashchange', update);
	}, []);

	const openSettings = () => { window.location.hash = 'settings'; };

	const saveSettings = async () => {
		const saved = await api.saveSettings(draft);
		setSettings(saved);
		setDraft(saved);
		// The "original images" choice changes which images count as converted.
		void loadOverview();
	};

	const labels: Record<Tab, string> = {
		overview: __('Overview', 'merck-digital-media-to-webp-converter'),
		images: __('Images', 'merck-digital-media-to-webp-converter'),
		settings: __('Settings', 'merck-digital-media-to-webp-converter'),
	};

	return (
		<div className="mmwc-app">
			<header className="mmwc-header">
				<div className="mmwc-inner">
					<div className="mmwc-brand">
						<Logo />
						<div>
							<h1>{__('Media to WebP Converter', 'merck-digital-media-to-webp-converter')}</h1>
							<p>{__('by Merck Digital', 'merck-digital-media-to-webp-converter')}</p>
						</div>
					</div>
					<nav className="mmwc-tabs" aria-label={__('Media to WebP Converter sections', 'merck-digital-media-to-webp-converter')}>
						{TABS.map((key) => <a key={key} href={`#${key}`} aria-current={tab === key ? 'page' : undefined}>{labels[key]}</a>)}
					</nav>
				</div>
			</header>

			<div className="mmwc-inner mmwc-main">
				{!env.supported && (
					<Notice tone="error" title={__('This server cannot create WebP files', 'merck-digital-media-to-webp-converter')}>
						{__('Ask your host to enable WebP support in the GD or Imagick PHP extension, then reload this page.', 'merck-digital-media-to-webp-converter')}
					</Notice>
				)}
				{tab === 'overview' && (
					<OverviewTab
						overview={overview}
						error={error}
						settings={settings}
						run={run}
						onStart={() => void start()}
						onStartOver={() => void start(true)}
						onStop={stop}
						onRetry={() => void loadOverview()}
						onOpenSettings={openSettings}
					/>
				)}
				{tab === 'images' && <ImagesTab bulkActive={active} revision={revision} onConverted={() => void loadOverview()} />}
				{tab === 'settings' && <SettingsTab draft={draft} saved={settings} locked={active} onChange={setDraft} onSave={saveSettings} />}
			</div>
		</div>
	);
}

/** A large frame and the smaller one it becomes. */
function Logo() {
	return (
		<svg width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden="true" focusable="false">
			<rect width="40" height="40" rx="9" fill="#2563eb" />
			<path d="M31 16v-2.5a3.5 3.5 0 00-3.5-3.5h-15A3.5 3.5 0 009 13.5v13a3.5 3.5 0 003.5 3.5H15" stroke="#fff" strokeOpacity=".6" strokeWidth="2" strokeLinecap="round" />
			<rect x="19" y="20" width="12" height="10" rx="2.5" fill="#fff" />
		</svg>
	);
}
