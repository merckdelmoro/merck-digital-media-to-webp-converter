# Development

The admin screen (Media › Media to WebP) is a React and TypeScript app on WordPress' own React.

| Path | What it is |
| --- | --- |
| `merck-digital-media-to-webp-converter.php` | Plugin header, constants, loading |
| `includes/class-mdmwc-plugin.php` | Connects the classes to WordPress hooks |
| `includes/class-mdmwc-settings.php` | Reads, validates and saves settings (`mmwc_settings`) |
| `includes/class-mdmwc-converter.php` | Converts files, applies the replace and delete settings, cleans up |
| `includes/class-mdmwc-library.php` | Finds images and works out their state |
| `includes/class-mdmwc-rest.php` | REST API `mmwc/v1`, administrators only |
| `includes/class-mdmwc-admin.php` | Menu item, loads the app |
| `src/admin/` | The React app |
| `build/` | Compiled output. Never edit it by hand. |

## Commands

- `npm install`: once, to get the build tools
- `npm start`: rebuild on every change
- `npm run typecheck`, `npm test`, `npm run lint:css`: checks
- `npm run plugin-zip`: build, then create the zip to upload to WordPress

## Keep in mind

- `src/admin/types.ts` mirrors what `class-mdmwc-library.php` and `class-mdmwc-settings.php` return. Change them together.
- Bulk conversion sends one request per image (`runQueue.ts`), so no request runs long enough to time out.
- "Start over" sends `start_over` to `/queue` and `/images/<id>/convert`. `find_original()` decides whether an image still has its original.
- `delete_original` only works with `replace_original`. `MDMWC_Settings::sanitize()` enforces this.
- WebP files are named in the attachment's `_mmwc_conversion` record. Never assume `photo.webp` belongs to `photo.jpg`.
- Version 1 saved only `_mmwc_webp_file`. `known_files()` and `get_sizes()` support those images.
- The option, post meta, REST namespace and CSS classes keep the `mmwc` prefix from version 1, so upgrades keep their data. PHP classes, constants and functions use `mdmwc`, so both versions can be active without a crash.
