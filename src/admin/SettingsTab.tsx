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
	if (quality < 60) return __('Smallest files. Blur and blocks are likely to show.', 'merck-del-moro-media-to-webp');
	if (quality < 75) return __('Small files. Fine detail may look soft.', 'merck-del-moro-media-to-webp');
	if (quality <= 85) return __('Recommended. Small files that look like the original.', 'merck-del-moro-media-to-webp');
	return __('Larger files, with little visible gain for most photos.', 'merck-del-moro-media-to-webp');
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
			label: __('Keep using the originals', 'merck-del-moro-media-to-webp'),
			help: __('WebP copies are saved next to them. Nothing changes on your site.', 'merck-del-moro-media-to-webp'),
		},
		{
			value: 'replace',
			label: __('Use WebP, keep the originals as backup', 'merck-del-moro-media-to-webp'),
			help: __('The Media Library switches to the WebP files. The originals stay on the server.', 'merck-del-moro-media-to-webp'),
		},
		{
			value: 'delete',
			label: __('Use WebP, delete the full-size originals', 'merck-del-moro-media-to-webp'),
			help: __('Frees up space. Deleted files cannot be restored by this plugin.', 'merck-del-moro-media-to-webp'),
		},
	];

	return (
		<form className="mmwc-settings" onSubmit={submit}>
			{locked && <Notice tone="info">{__('Settings are locked while images are being converted.', 'merck-del-moro-media-to-webp')}</Notice>}

			<fieldset className="mmwc-fieldset" disabled={locked || saving}>
				<section className="mmwc-card mmwc-setting">
					<div className="mmwc-setting-head">
						<h2 id="mmwc-quality-label">{__('Quality', 'merck-del-moro-media-to-webp')}</h2>
						<p>{__('Applies to images converted from now on.', 'merck-del-moro-media-to-webp')}</p>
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
						<h2>{__('What to convert', 'merck-del-moro-media-to-webp')}</h2>
						<p>{__('JPG and PNG images.', 'merck-del-moro-media-to-webp')}</p>
					</div>
					<div>
						<Toggle
							label={__('Convert new uploads', 'merck-del-moro-media-to-webp')}
							help={__('Images are converted as soon as you upload them.', 'merck-del-moro-media-to-webp')}
							checked={draft.auto_convert}
							onChange={(value) => set({ auto_convert: value })}
						/>
						<Toggle
							label={__('Convert all image sizes', 'merck-del-moro-media-to-webp')}
							help={__('Includes the thumbnail, medium, large and other sizes WordPress creates.', 'merck-del-moro-media-to-webp')}
							checked={draft.convert_thumbnails}
							onChange={(value) => set({ convert_thumbnails: value })}
						/>
					</div>
				</section>

				<section className="mmwc-card mmwc-setting">
					<div className="mmwc-setting-head">
						<h2 id="mmwc-originals-label">{__('Original images', 'merck-del-moro-media-to-webp')}</h2>
						<p>{__('Choose which files your site uses after a conversion.', 'merck-del-moro-media-to-webp')}</p>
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
									? __('Posts and themes that link directly to a full-size JPG or PNG will show a broken image. Back up your uploads folder first.', 'merck-del-moro-media-to-webp')
									: __('Images already placed in posts may keep their old link, and so keep showing the original.', 'merck-del-moro-media-to-webp')}
							</Notice>
						)}
					</div>
				</section>
			</fieldset>

			{error && <Notice tone="error" title={__('Settings were not saved', 'merck-del-moro-media-to-webp')}>{error}</Notice>}

			<div className={`mmwc-savebar ${dirty ? 'is-dirty' : ''}`}>
				<span role="status">{dirty ? __('You have unsaved changes.', 'merck-del-moro-media-to-webp') : __('All changes saved.', 'merck-del-moro-media-to-webp')}</span>
				{dirty && <Button onClick={() => onChange(saved)} disabled={saving}>{__('Discard', 'merck-del-moro-media-to-webp')}</Button>}
				<Button type="submit" variant="primary" busy={saving} disabled={!dirty || locked}>{__('Save changes', 'merck-del-moro-media-to-webp')}</Button>
			</div>

			{confirming && (
				<ConfirmDialog
					title={__('Delete originals after converting?', 'merck-del-moro-media-to-webp')}
					confirmLabel={__('Turn on deletion', 'merck-del-moro-media-to-webp')}
					cancelLabel={__('Cancel', 'merck-del-moro-media-to-webp')}
					onConfirm={() => void save()}
					onCancel={() => setConfirming(false)}
				>
					<p>{__('From now on, the full-size JPG or PNG is deleted as soon as its WebP version is saved. This cannot be undone, so make sure you have a backup.', 'merck-del-moro-media-to-webp')}</p>
				</ConfirmDialog>
			)}
		</form>
	);
}
