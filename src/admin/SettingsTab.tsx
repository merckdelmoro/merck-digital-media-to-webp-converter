// The third tab: the plugin's settings.
import { useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import type { CSSProperties, FormEvent } from 'react';
import type { Settings } from './types';
import { Button, ConfirmDialog, Notice, Toggle } from './ui';

type Originals = 'keep' | 'replace' | 'delete';

function originalsOf(settings: Settings): Originals {
	if (settings.delete_original) return 'delete';
	return settings.replace_original ? 'replace' : 'keep';
}

function qualityHint(quality: number): string {
	if (quality < 60) return __('Smallest files. Blur and blocks are likely to show.', 'merck-digital-media-to-webp-converter');
	if (quality < 75) return __('Small files. Fine detail may look soft.', 'merck-digital-media-to-webp-converter');
	if (quality <= 85) return __('Recommended. Small files that look like the original.', 'merck-digital-media-to-webp-converter');
	return __('Larger files, with little visible gain for most photos.', 'merck-digital-media-to-webp-converter');
}

type Props = {
	draft: Settings;
	saved: Settings;
	locked: boolean;
	onChange: (settings: Settings) => void;
	onSave: () => Promise<void>;
};

export function SettingsTab({ draft, saved, locked, onChange, onSave }: Props) {
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState('');
	const [confirming, setConfirming] = useState(false);
	const dirty = (Object.keys(saved) as (keyof Settings)[]).some((key) => saved[key] !== draft[key]);

	const set = (changes: Partial<Settings>) => onChange({ ...draft, ...changes });
	const setOriginals = (value: Originals) => set({ replace_original: value !== 'keep', delete_original: value === 'delete' });

	const save = async () => {
		setConfirming(false);
		setSaving(true);
		setError('');
		try {
			await onSave();
		} catch (raw) {
			setError((raw as Error).message);
		} finally {
			setSaving(false);
		}
	};

	const submit = (event: FormEvent) => {
		event.preventDefault();
		if (draft.delete_original && !saved.delete_original) setConfirming(true);
		else void save();
	};

	const choices: { value: Originals; label: string; help: string }[] = [
		{
			value: 'keep',
			label: __('Keep using the originals', 'merck-digital-media-to-webp-converter'),
			help: __('WebP copies are saved next to them. Nothing changes on your site.', 'merck-digital-media-to-webp-converter'),
		},
		{
			value: 'replace',
			label: __('Use WebP, keep the originals as backup', 'merck-digital-media-to-webp-converter'),
			help: __('The Media Library switches to the WebP files. The originals stay on the server.', 'merck-digital-media-to-webp-converter'),
		},
		{
			value: 'delete',
			label: __('Use WebP, delete the full-size originals', 'merck-digital-media-to-webp-converter'),
			help: __('Frees up space. Deleted files cannot be restored by this plugin.', 'merck-digital-media-to-webp-converter'),
		},
	];

	return (
		<form className="mmwc-settings" onSubmit={submit}>
			{locked && <Notice tone="info">{__('Settings are locked while images are being converted.', 'merck-digital-media-to-webp-converter')}</Notice>}

			<fieldset className="mmwc-fieldset" disabled={locked || saving}>
				<section className="mmwc-card mmwc-setting">
					<div className="mmwc-setting-head">
						<h2 id="mmwc-quality-label">{__('Quality', 'merck-digital-media-to-webp-converter')}</h2>
						<p>{__('Applies to images converted from now on.', 'merck-digital-media-to-webp-converter')}</p>
					</div>
					<div className="mmwc-quality">
						<div className="mmwc-quality-row">
							<input
								type="range"
								min={1}
								max={100}
								value={draft.quality}
								aria-labelledby="mmwc-quality-label"
								aria-describedby="mmwc-quality-hint"
								style={{ '--fill': `${((draft.quality - 1) / 99) * 100}%` } as CSSProperties}
								onChange={(event) => set({ quality: Number(event.target.value) })}
							/>
							<output>{draft.quality}</output>
						</div>
						<p id="mmwc-quality-hint">{qualityHint(draft.quality)}</p>
					</div>
				</section>

				<section className="mmwc-card mmwc-setting">
					<div className="mmwc-setting-head">
						<h2>{__('What to convert', 'merck-digital-media-to-webp-converter')}</h2>
						<p>{__('JPG and PNG images.', 'merck-digital-media-to-webp-converter')}</p>
					</div>
					<div>
						<Toggle
							label={__('Convert new uploads', 'merck-digital-media-to-webp-converter')}
							help={__('Images are converted as soon as you upload them.', 'merck-digital-media-to-webp-converter')}
							checked={draft.auto_convert}
							onChange={(value) => set({ auto_convert: value })}
						/>
						<Toggle
							label={__('Convert all image sizes', 'merck-digital-media-to-webp-converter')}
							help={__('Includes the thumbnail, medium, large and other sizes WordPress creates.', 'merck-digital-media-to-webp-converter')}
							checked={draft.convert_thumbnails}
							onChange={(value) => set({ convert_thumbnails: value })}
						/>
					</div>
				</section>

				<section className="mmwc-card mmwc-setting">
					<div className="mmwc-setting-head">
						<h2 id="mmwc-originals-label">{__('Original images', 'merck-digital-media-to-webp-converter')}</h2>
						<p>{__('Choose which files your site uses after a conversion.', 'merck-digital-media-to-webp-converter')}</p>
					</div>
					<div className="mmwc-choices" role="radiogroup" aria-labelledby="mmwc-originals-label">
						{choices.map((choice) => (
							<label key={choice.value} className="mmwc-choice">
								<input type="radio" name="mmwc-originals" value={choice.value} checked={originalsOf(draft) === choice.value} onChange={() => setOriginals(choice.value)} />
								<span>
									<strong>{choice.label}</strong>
									<span>{choice.help}</span>
								</span>
							</label>
						))}
						{draft.replace_original && (
							<Notice tone={draft.delete_original ? 'warning' : 'info'}>
								{draft.delete_original
									? __('Posts and themes that link directly to a full-size JPG or PNG will show a broken image. Back up your uploads folder first.', 'merck-digital-media-to-webp-converter')
									: __('Images already placed in posts may keep their old link, and so keep showing the original.', 'merck-digital-media-to-webp-converter')}
							</Notice>
						)}
					</div>
				</section>
			</fieldset>

			{error && <Notice tone="error" title={__('Settings were not saved', 'merck-digital-media-to-webp-converter')}>{error}</Notice>}

			<div className={`mmwc-savebar ${dirty ? 'is-dirty' : ''}`}>
				<span role="status">{dirty ? __('You have unsaved changes.', 'merck-digital-media-to-webp-converter') : __('All changes saved.', 'merck-digital-media-to-webp-converter')}</span>
				{dirty && <Button onClick={() => onChange(saved)} disabled={saving}>{__('Discard', 'merck-digital-media-to-webp-converter')}</Button>}
				<Button type="submit" variant="primary" busy={saving} disabled={!dirty || locked}>{__('Save changes', 'merck-digital-media-to-webp-converter')}</Button>
			</div>

			{confirming && (
				<ConfirmDialog
					title={__('Delete originals after converting?', 'merck-digital-media-to-webp-converter')}
					confirmLabel={__('Turn on deletion', 'merck-digital-media-to-webp-converter')}
					cancelLabel={__('Cancel', 'merck-digital-media-to-webp-converter')}
					onConfirm={() => void save()}
					onCancel={() => setConfirming(false)}
				>
					<p>{__('From now on, the full-size JPG or PNG is deleted as soon as its WebP version is saved. This cannot be undone, so make sure you have a backup.', 'merck-digital-media-to-webp-converter')}</p>
				</ConfirmDialog>
			)}
		</form>
	);
}
