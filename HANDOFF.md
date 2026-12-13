# Handoff: Merck Digital - Media to WebP Converter

Version 2.1.0, as of 13 December 2026.

A WordPress plugin that converts Media Library JPG and PNG images to WebP: in bulk, one by one, or automatically on upload. The admin screen is at **Media > Media to WebP**.

- User documentation and changelog: [readme.txt](readme.txt)
- Repository: <https://github.com/merckdelmoro/merck-digital-media-to-webp-converter> (public, branch `main`)
- File map, commands and development rules: [src/DEVELOPMENT.md](src/DEVELOPMENT.md)

## Where it stands

- 2.1.0 is on GitHub `main`, including the donate links (commit `a16760b`). It is not published on WordPress.org.
- `merck-digital-media-to-webp-converter.zip` in the project folder was built from that commit. Git ignores it.
- `docs/screenshots/` has 28 demo screenshots (11 MB). They are only on the development computer: not committed, and not in the plugin zip.
- `_v1-backup/` holds the version 1 code. It is also local only, and can be deleted once version 2 is proven on a live site.

### History (12-13 December 2026)

1. **React rewrite (2.0.0).** The admin screen became a React and TypeScript app, and the PHP was split into classes. It also fixed version 1 bugs; see the changelog in `readme.txt`.
2. **Rename.** The name, slug and text domain changed to "Merck Digital - Media to WebP Converter" and `merck-digital-media-to-webp-converter`. The project folder on disk kept its old name, `merck-digital-webp-converter`.
3. **Start over (2.1.0).** Converts all images again from their originals.
4. **Plugin Check and GitHub.** Added `Tested up to`, then published the repository.
5. **Demo screenshots.**
6. **Donate links and author.** A PayPal card on the Overview tab, a link in the plugin's row on the Plugins screen, and `Donate link` in `readme.txt`. The author link now goes to the WordPress.org profile. The version stayed at 2.1.0.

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

1. `MDMWC_Plugin` creates the classes and connects them to WordPress hooks.
2. The React app loads its settings from `window.mmwcAdmin` and uses the REST API for everything else.
3. For a bulk run, the app asks for the list of image IDs, then sends one request per image. The run lives in the browser tab: closing the tab ends it, and starting again continues with what is left.
4. `MDMWC_Converter` writes the WebP files, records them, and then applies the "Use WebP" and "delete originals" settings.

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
2. Install and activate this plugin, then deactivate version 1. While both are active, this plugin pauses itself and shows a notice.
3. Start with "Use WebP, keep the originals as backup", and check some pages before considering deletion.

Settings and converted images carry over. "Start over" skips a version 1 image if its original is newer than its WebP file, because it could be a different upload with the same name.

## Handle with care

- **Deleting originals cannot be undone.** Images without their original cannot be converted again. Back up the uploads folder before turning this on.
- `delete_original` must never work without `replace_original`, or images break. `MDMWC_Settings::sanitize()` enforces this.
- Keep the `mmwc` prefix on the option, post meta and REST namespace. Renaming it loses the data of existing sites.
- Do not add Claude as co-author or in "generated with" lines in commits or pull requests. This is the owner's decision; history was rewritten on 13 December 2026 to remove one. Clones made before that must be cloned again, not pushed.
- The version number is in four places: the plugin header, `MDMWC_VERSION`, `package.json` (and its lock file), and `Stable tag` in `readme.txt`.

## Checks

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

Not tested:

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

1. Install the zip on a staging site and click both donate links.
2. If 2.1.0 was already released without the donate links, release this as 2.1.1 with a changelog line.
3. Before submitting to WordPress.org, run **Tools > Plugin Check** on a real site. The `Plugin URI` points to the WordPress.org page, so it only works once the plugin is published there.
4. Decide whether to commit `docs/screenshots/`. Screenshot 25 shows the temporary site's address (`127.0.0.1:8899`); crop it before publishing.
5. Add PHP tests for `MDMWC_Converter`, starting with "Use WebP", "delete originals" and "Start over".
6. Add CI for the existing checks and PHP linting.
7. Decide what uninstalling should remove. WebP files that the site uses must stay.
