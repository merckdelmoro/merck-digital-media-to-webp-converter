# Handoff: Merck Digital - Media to WebP Converter

Version 2.1.0, as of 13 December 2026.

A WordPress plugin that converts Media Library JPG and PNG images to WebP: in bulk, one by one, or automatically on upload. The admin screen is at **Media > Media to WebP**.

- User documentation and changelog: [readme.txt](readme.txt)
- File map, commands and development rules: [src/DEVELOPMENT.md](src/DEVELOPMENT.md)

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

## Handle with care

- **Deleting originals cannot be undone.** Images without their original cannot be converted again. Back up the uploads folder before turning this on.
- `delete_original` must never work without `replace_original`, or images break. `MDMWC_Settings::sanitize()` enforces this.
- Keep the `mmwc` prefix on the option, post meta and REST namespace. Renaming it loses the data of existing sites.
- The version number is in four places: the plugin header, `MDMWC_VERSION`, `package.json` (and its lock file), and `Stable tag` in `readme.txt`.

## Checks

Run on 13 December 2026 with Node.js 24.21.0:

| Check | Result |
| --- | --- |
| `npm test` | 7 of 7 passed |
| `npm run typecheck` | Passed |
| `npm run lint:css` | Passed |
| Committed `build/` matches a fresh build | Passed |
| PHP syntax and behaviour in WordPress | Not checked for this handoff |

The tests cover the bulk queue and number formatting only.

## Known limitations

- There are no automated tests for the PHP code, which includes converting, switching and deleting files.
- There is no CI. Checks are run by hand.
- There is no uninstall routine. Removing the plugin leaves its option, post meta and WebP files.
- There is no undo for "Use WebP". Turning it off does not switch images back to JPG or PNG.
- Links to JPG and PNG files already written into posts are not changed.
- For large uploads that WordPress scales down, the plugin converts the `-scaled` file. The untouched upload (`original_image`) is never converted or deleted.
- `/overview` and `/queue` go through the whole library on each request, which may be slow on very large sites.

## Suggested next steps

1. Add PHP tests for `MDMWC_Converter`, starting with "Use WebP", "delete originals" and "Start over".
2. Add CI for the existing checks and PHP linting.
3. Decide what uninstalling should remove. WebP files that the site uses must stay.
