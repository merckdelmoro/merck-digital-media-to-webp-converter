# Handoff: Merck Del Moro - Media to WebP

Version 2.2.0, as of 21 December 2026. Slug and text domain `merck-del-moro-media-to-webp`. Before 2.2.0 it was "Merck Digital - Media to WebP Converter" (`merck-digital-media-to-webp-converter`).

A WordPress plugin that converts Media Library JPG and PNG images to WebP: in bulk, one by one, or automatically on upload. The admin screen is at **Media > Media to WebP**.

- User documentation and changelog: [readme.txt](readme.txt)
- Repository: <https://github.com/merckdelmoro/merck-digital-media-to-webp-converter> (public, branch `main`)
- File map, commands and development rules: [src/DEVELOPMENT.md](src/DEVELOPMENT.md)
- WordPress.org submission checklist and lessons from Scene Slider's review: [docs/WORDPRESS-ORG-CHECKLIST.md](docs/WORDPRESS-ORG-CHECKLIST.md)

## Where it stands

### Rename for WordPress.org (21 December 2026)

- **Name:** "Merck Del Moro - Media to WebP" (the owner wrote "WepP"; read as a typo for WebP). **Slug and text domain:** `merck-del-moro-media-to-webp`. The owner first asked for `mdwp-media-to-webp`, but Plugin Check refused it (`trademarked_term`: "wp" is not allowed anywhere in a slug); the owner then chose `mdm-media-to-webp`, but the WordPress.org uploader refused it with `WordPress.WP.I18n.TextDomainMismatch` (it expects the slug made from the name, `merck-del-moro-media-to-webp`). The owner then chose `merck-del-moro-media-to-webp`, keeping the name.
- **The slug comes from the Plugin Name.** Changing the slug again means changing the name too. No slug request is needed in the submission.
- **Files:** main file is now `merck-del-moro-media-to-webp.php`; `includes/class-mdmwc-*.php` became `includes/class-mdwp-*.php`.
- **PHP prefix `MDMWC_`/`mdmwc_` became `MDWP_`/`mdwp_`.** Reason: an older 2.0-2.1 copy (classes `MDMWC_*`) and this copy can be active together; identical class names would crash the site. `mdwp_older_copy_active()` now pauses this copy while version 1 (`Merck_Media_WebP_Converter`) or 2.0-2.1 (`MDMWC_Plugin`) is active, with an admin notice. `mdm` alone was not used as prefix: reviewers want at least 4 characters.
- **Kept on purpose:** option `mmwc_settings`, post meta `_mmwc_*`, REST namespace `mmwc/v1`, CSS classes `mmwc-*`, DOM id `mmwc-root`, so settings and converted images carry over. Script handle is now `mdwp-admin`, the JS global `window.mdwpAdmin`.
- **Source code shipped (WordPress.org guideline 4, the reason Scene Slider's second review failed):** `tools/plugin-zip.mjs` now also packs `src/`, `tools/`, `package.json`, `package-lock.json`, `webpack.config.js`, `postcss.config.js`, `tsconfig.json`. `readme.txt` has a "Source code and build" section. New `.distignore` matches.
- **readme.txt:** new name, `Stable tag: 2.2.0`, "Privacy" section, new installation text, 2.2.0 changelog, "Upgrade Notice".
- **Other changed files:** `package.json` and its lock file (name, 2.2.0), `LICENSE.txt` (first line), `src/admin/*` (text domain, "by Merck Del Moro", header "Media to WebP", `window.mdwpAdmin`), `src/admin/admin.css` (comment no longer names merckdigital.com), `src/DEVELOPMENT.md`, `webpack.config.js` (comment), `build/admin/*` (rebuilt).
- `merck-del-moro-media-to-webp.zip` (33 files, 212 KB) is built from this state. Git ignores it. An older `mdm-media-to-webp.zip` may also be in the folder: do not upload it. The old `merck-digital-media-to-webp-converter.zip` is still in the folder.
- **Git:** the first rename (`mdm-media-to-webp`) is commit `d85776a`; the switch to `merck-del-moro-media-to-webp` is commit `185d3af`. Both are on GitHub `main`. The local branches `rename-mdm-media-to-webp` and `slug-merck-del-moro-media-to-webp` hold the same commits and can be deleted. The GitHub repository still has the old name.

### Before 21 December 2026

- 2.1.0 was on GitHub `main`, including the donate links (commit `a16760b`). It was never published on WordPress.org.
- `merck-digital-media-to-webp-converter.zip` in the project folder was built from that commit. Git ignores it.
- `docs/screenshots/` has 28 demo screenshots (11 MB). They are only on the development computer: not committed, and not in the plugin zip.
- `.wordpress-org/` holds the WordPress.org directory icon: `icon.svg` (source), `icon-128x128.png` and `icon-256x256.png`. Committed on 21 December 2026 (`d85776a`). The plugin zip leaves it out, because `tools/plugin-zip.mjs` ships only the files it lists.
- `_v1-backup/` holds the version 1 code. It is also local only, and can be deleted once version 2 is proven on a live site.

### History (12-13 December 2026)

1. **React rewrite (2.0.0).** The admin screen became a React and TypeScript app, and the PHP was split into classes. It also fixed version 1 bugs; see the changelog in `readme.txt`.
2. **Rename.** The name, slug and text domain changed to "Merck Digital - Media to WebP Converter" and `merck-digital-media-to-webp-converter`. The project folder on disk kept its old name, `merck-digital-webp-converter`.
3. **Start over (2.1.0).** Converts all images again from their originals.
4. **Plugin Check and GitHub.** Added `Tested up to`, then published the repository.
5. **Demo screenshots.**
6. **Donate links and author.** A PayPal card on the Overview tab, a link in the plugin's row on the Plugins screen, and `Donate link` in `readme.txt`. The author link now goes to the WordPress.org profile. The version stayed at 2.1.0.
7. **Directory icon (19 December 2026).** Added `.wordpress-org/` with the plugin icon. It reuses the admin header logo (`Logo` in `src/admin/App.tsx`): a large frame, an arrow pointing into it, and a smaller image card, on the admin blue (`#2563eb`). The PNGs were rendered from `icon.svg` with Playwright and Microsoft Edge (`chromium.launch({ channel: 'msedge' })`, one page per size, `omitBackground: true`) and checked by eye at both sizes. To change the icon, edit `icon.svg` and render both PNGs again.

## Requirements

| Part | Needs |
| --- | --- |
| WordPress | 6.6 or newer |
| PHP | 7.4 or newer, with WebP support in GD or Imagick |
| Development | Node.js 22.22.2 or newer |

## Get started

```sh
npm install
npm start            # rebuild on every change
npm run typecheck
npm test
npm run lint:css
npm run plugin-zip   # build, then create the zip to upload to WordPress
```

To try it, upload the zip under Plugins > Add New Plugin > Upload Plugin. `build/` is committed, so the repository also works as a plugin folder without building.

## How it works

1. `MDWP_Plugin` creates the classes and connects them to WordPress hooks.
2. The React app loads its settings from `window.mdwpAdmin` and uses the REST API for everything else.
3. For a bulk run, the app asks for the list of image IDs, then sends one request per image. The run lives in the browser tab: closing the tab ends it, and starting again continues with what is left.
4. `MDWP_Converter` writes the WebP files, records them, and then applies the "Use WebP" and "delete originals" settings.

"Start over" skips images whose original is gone, and replaces each WebP file only once the new one is complete. Images already switched to WebP stay on WebP, even if that setting is now off.

### REST API

Namespace `mmwc/v1`. Every route requires the `manage_options` capability.

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/overview` | Counts and sizes for the library |
| GET | `/queue` | IDs for a bulk run; `start_over` includes converted images |
| GET | `/images` | One page of images; `view`, `page`, `per_page`, `search` |
| POST | `/images/<id>/convert` | Convert one image; `start_over` converts again from the original |
| POST | `/settings` | Save settings |

### Stored data

| Name | Type | Content |
| --- | --- | --- |
| `mmwc_settings` | Option | The plugin's settings |
| `_mmwc_conversion` | Post meta | Source to WebP file names, sizes, and whether the original was deleted |
| `_mmwc_webp_file` | Post meta | Path of the main WebP file; only its file name is used |
| `_mmwc_converted_at` | Post meta | Time of the last conversion |
| `_mmwc_last_error` | Post meta | Why the last conversion failed |

### Default settings

Quality 82, automatic conversion on, all image sizes on, "Use WebP" off, "delete originals" off.

## Upgrading from version 1

The slug changed, so WordPress installs this as a new plugin instead of updating version 1.

1. Back up the uploads folder.
2. Install and activate this plugin, then deactivate the older copy (version 1, or 2.0-2.1 under the old slug). While both are active, this plugin pauses itself and shows a notice.
3. Start with "Use WebP, keep the originals as backup", and check some pages before considering deletion.

Settings and converted images carry over. "Start over" skips a version 1 image if its original is newer than its WebP file, because it could be a different upload with the same name.

## Handle with care

- **Deleting originals cannot be undone.** Images without their original cannot be converted again. Back up the uploads folder before turning this on.
- `delete_original` must never work without `replace_original`, or images break. `MDWP_Settings::sanitize()` enforces this.
- Keep the `mmwc` prefix on the option, post meta and REST namespace. Renaming it loses the data of existing sites.
- Do not add Claude as co-author or in "generated with" lines in commits or pull requests. This is the owner's decision; history was rewritten on 13 December 2026 to remove one. Clones made before that must be cloned again, not pushed.
- The version number is in four places: the plugin header, `MDWP_VERSION`, `package.json` (and its lock file), and `Stable tag` in `readme.txt`.

## Checks

Run 21 December 2026, on the 2.2.0 rename (before it was committed). Unless the row says otherwise, the plugin still had the slug `mdm-media-to-webp`; the switch to `merck-del-moro-media-to-webp` changed only the slug, text domain and file names, and was followed by the type check, tests, CSS lint, `php -l`, Plugin Check and an admin page check, not by the other rows again:

| Check | Result |
| --- | --- |
| `npm run typecheck` | Passed |
| `npm test` | 7 of 7 passed |
| `npm run lint:css` | Passed |
| `php -l` (PHP 8.4, WordPress Studio's binary), all 7 PHP files | No syntax errors |
| Plugin Check (latest from WordPress.org), all categories, errors and warnings, WordPress latest, PHP 8.4, WordPress Playground CLI 3.1.71 | "No errors found", with `mdm-media-to-webp` (twice) and again with `merck-del-moro-media-to-webp` (admin page then also checked on a fresh site). With the slug `mdwp-media-to-webp` it gave one warning, `trademarked_term`. |
| Fresh site, PHP 8.4: 3 JPG uploads converted on upload (87% smaller); "Use WebP" switched them, bulk run "3 images converted", media now `image/webp`; Plugins screen shows the new name and Donate link; REST without nonce returns 401 | Passed, no PHP errors from the plugin in `debug.log` |
| PHP 7.4 with the old 2.1.0 zip and the new copy (`mdm-media-to-webp`) both active | No crash; the "paused" notice shows. After deactivating the old copy the notice goes and the admin page loads. `debug.log` empty. |

Not tested on 21 December: a real host, multisite, the Images and Settings tabs by hand, uploads through the media modal (uploads were made by a script calling `media_handle_sideload()`).

Playground notes: in Git Bash use `MSYS_NO_PATHCONV=1` and `--mount-dir <windows path> <vfs path>`. The `--login` flag did not log in; the test site's own `admin` / `password` were used. Right after Plugin Check finishes, other pages can fail for a few seconds with "Failed opening required '/wordpress/wp-content/object-cache.php'": Plugin Check's temporary drop-in, not this plugin.

### Earlier checks

Run on 13 December 2026, on commit `a16760b`:

| Check | Result |
| --- | --- |
| `npm test` | 7 of 7 passed |
| `npm run typecheck` | Passed |
| `npm run lint:css` | Passed |
| PHP syntax (PHP 8.4) | Passed, all 7 files |

The unit tests cover the bulk queue and number formatting only.

Run earlier that day in a temporary WordPress 7.2 with PHP 8.3, **before the donate links were added**:

| Check | Result |
| --- | --- |
| After the rename: converting, version 1 images, both versions active | 25 of 25 passed |
| "Start over": missing, damaged and replaced originals, access, cleanup | 23 of 23 passed |
| Plugin Check 2.2.0 | No errors or warnings. Its checks that load live pages may have been skipped. |

Those test scripts were temporary and are not in the repository.

Not tested on 13 December (the PHP 7.4 and Plugins screen Donate link items were tested on 21 December):

- The donate links inside WordPress. The card was only checked in a preview with sample data, and the Plugins screen link with stubbed WordPress functions.
- PHP 7.4, the oldest supported version.
- A large library.
- A live site, or other plugins such as WooCommerce, Elementor and Jetpack.

### Testing without installing PHP

- WordPress Playground (`npm i @wp-playground/cli` in a temporary folder) runs the plugin in a real WordPress. In Git Bash, turn off path conversion (`MSYS_NO_PATHCONV=1`) or the mount paths break.
- WordPress Studio includes PHP under `~/.studio/php-bin/`, which is enough for `php -l`.

## Known limitations

- There are no automated tests for the PHP code, which includes converting, switching and deleting files.
- There is no CI. Checks are run by hand.
- There is no uninstall routine. Removing the plugin leaves its option, post meta and WebP files.
- The Library card on the Overview tab only updates when a bulk run ends, so it disagrees with the progress bar during a run.
- Converting again keeps the same file names, so browsers and CDNs may show old versions until their cache clears.
- A damaged PNG is reported as failed, but PHP also logs a harmless "is not a valid PNG file" warning.
- There is no undo for "Use WebP". Turning it off does not switch images back to JPG or PNG.
- Links to JPG and PNG files already written into posts are not changed.
- For large uploads that WordPress scales down, the plugin converts the `-scaled` file. The untouched upload (`original_image`) is never converted or deleted.
- `/overview` and `/queue` go through the whole library on each request, which may be slow on very large sites.

## Suggested next steps

1. Decide whether to rename the GitHub repository to `merck-del-moro-media-to-webp`.
2. Check that `Tested up to: 7.2` is still the current WordPress version on the day of submission.
3. Submit `merck-del-moro-media-to-webp.zip` to WordPress.org and follow [docs/WORDPRESS-ORG-CHECKLIST.md](docs/WORDPRESS-ORG-CHECKLIST.md).
4. Optional before submitting: add `== Screenshots ==` and `== Frequently Asked Questions ==` to `readme.txt`, and a banner.
5. When the plugin is approved, copy the three files in `.wordpress-org/` into the SVN `assets/` folder (not `trunk/`). Add a banner (`banner-772x250.png`, `banner-1544x500.png`) and the screenshots there too.
6. Decide whether to commit `docs/screenshots/`. Screenshot 25 shows the temporary site's address (`127.0.0.1:8899`); crop it before publishing.
7. Add PHP tests for `MDWP_Converter`, starting with "Use WebP", "delete originals" and "Start over".
8. Add CI for the existing checks and PHP linting.
9. Decide what uninstalling should remove. WebP files that the site uses must stay.
