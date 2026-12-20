# WordPress.org submission checklist: Merck Del Moro - Media to WebP

Written 21 December 2026 for version 2.2.0, slug `merck-del-moro-media-to-webp`. It combines what Plugin Check tests with what the plugin review team flagged on the owner's earlier plugin, Merck Del Moro - Scene Slider (approved December 2026).

## 1. Name, slug and text domain

| Item | Value | Status |
| --- | --- | --- |
| Display name (`Plugin Name` header, readme `=== ... ===` line) | Merck Del Moro - Media to WebP | Done. Both must stay identical. |
| Slug and plugin folder | `merck-del-moro-media-to-webp` | Done. Matches what WordPress.org makes from the name. |
| Main file | `merck-del-moro-media-to-webp.php` | Done |
| Text domain | `merck-del-moro-media-to-webp` | Done. Must equal the final slug. |
| Plugin URI | `https://wordpress.org/plugins/merck-del-moro-media-to-webp/` | Works only after approval |

- **"wp" is not allowed anywhere in a slug.** The first choice, `mdwp-media-to-webp`, failed Plugin Check with `trademarked_term`: the slug "contains the restricted term "wp" which cannot be used at all in your plugin slug". Other restricted terms include "wordpress", "woocommerce" and brand names such as "google" or "elementor".
- **WordPress.org makes the slug from the Plugin Name**, and the uploader requires the text domain to match it. `mdm-media-to-webp` was tried next: the upload failed with `WordPress.WP.I18n.TextDomainMismatch` ("Expected 'merck-del-moro-media-to-webp' but got 'mdm-media-to-webp'") on every translated string, plus a `textdomain_mismatch` warning on the header. A different slug would need a different Plugin Name. A slug cannot be changed after approval.
- **"Merck" is a well-known trademark** (the pharmaceutical companies). Scene Slider was approved as "Merck Del Moro - ...", so the same pattern should pass. If a reviewer asks, reply that Merck Del Moro is your own name and the plugin has no connection to the pharmaceutical companies.
- Never start the name with someone else's brand. "WebP" is a file format, which is fine.

## 2. Source code (Scene Slider was refused for this)

Guideline 4: reviewers must be able to read and rebuild every compiled file. Scene Slider's second review refused `build/` without its sources, even though it was not minified.

- Done: the zip ships `src/`, `tools/`, `package.json`, `package-lock.json`, `webpack.config.js`, `postcss.config.js` and `tsconfig.json`.
- Done: `readme.txt` has a "Source code and build" section (`npm install`, `npm run build`).
- `build/` stays unminified (`webpack.config.js`, `postcss.config.js`). Keep it so.

## 3. Code rules the reviewers check

| Rule | This plugin |
| --- | --- |
| Unique prefix of at least 4 characters on every global (functions, classes, constants, options, meta, REST namespace, script handles) | PHP: `MDWP_`, `mdwp_`. Data: `mmwc_settings`, `_mmwc_*`, `mmwc/v1` (kept so older installs keep their data). Script handle `mdwp-admin`. |
| `if ( ! defined( 'ABSPATH' ) ) exit;` at the top of every PHP file | Done in the main file and all of `includes/`. The generated `build/admin/index.asset.php` only returns an array and has no check; Plugin Check does not flag it. If a reviewer does, add the check to that file after each build. |
| Escape all output, sanitise all input, check capabilities and nonces | REST routes require `manage_options`; WordPress' REST nonce; arguments validated by schema; `MDWP_Settings::sanitize()` |
| Use WordPress functions for files (`wp_delete_file`, not `unlink`) | Done. One `rename()` is kept on purpose (atomic replace), with a `phpcs:ignore` that says why. |
| No remote calls, tracking or ads; no files loaded from other sites | None. The PayPal donate link opens only when clicked; the readme says so under "Privacy". |
| Scripts and styles enqueued, not printed | `wp_enqueue_script`, `wp_add_inline_script` |
| Only load on your own screens | The app loads only on Media > Media to WebP |
| GPL-compatible licence for everything bundled | GPL-2.0-or-later; no third-party code is bundled |
| Activation must not leave the site half set up | No database tables. Settings have defaults. |
| No "powered by" links on the front end; no admin notices that cannot be dismissed, other than real problems | The only notice appears while an older copy is still active. |

## 4. readme.txt

| Field | Value | Rule |
| --- | --- | --- |
| Contributors | `merckdelmoro` | WordPress.org usernames only |
| Tags | 5 | 5 or fewer |
| Requires at least / Requires PHP | 6.6 / 7.4 | Same as the plugin header |
| Tested up to | 7.2 | Must be the current WordPress version on submission day. Update it if a newer one is out. |
| Stable tag | 2.2.0 | Same as `Version` in the header and `MDWP_VERSION` |
| Short description | 87 characters | 150 at most |
| License | GPLv2 or later | Same as the header |

Optional but recommended: a `== Screenshots ==` section whose numbered captions match `screenshot-1.png`, `screenshot-2.png` and so on in SVN `assets/`, and a `== Frequently Asked Questions ==` section.

## 5. Plugin Check

Run 21 December 2026 on the zip as built (again after the switch to `merck-del-moro-media-to-webp`), in WordPress Playground (WordPress latest, PHP 8.4), all categories (General, Plugin Repo, Security, Performance, Accessibility), errors and warnings: **"Checks complete. No errors found."**

To run it again:

1. `npm run plugin-zip`
2. Install the zip on a test site that also has the "Plugin Check" plugin from WordPress.org.
3. Tools > Plugin Check, choose the plugin, tick every category and both types, then **Check it!**

In Playground, pages may return a "critical error" for a few seconds after a check: Plugin Check removes its temporary `object-cache.php`, and the other Playground workers notice late. This is not caused by this plugin.

## 6. Submitting

1. Sign in at wordpress.org as `merckdelmoro`. Turn on two-factor authentication: WordPress.org requires it for accounts that can commit to plugins.
2. Upload `merck-del-moro-media-to-webp.zip` on https://wordpress.org/plugins/developers/add/. Only one plugin of yours can be in review at a time.
3. Do not ask for a different slug in "Additional Information": the name already gives `merck-del-moro-media-to-webp`.
4. Answer every review email **in the same thread**, after uploading the fixed zip from the plugin's "Add your plugin" page. Say what changed, briefly.

## 7. After approval

1. Check out SVN: `svn co https://plugins.svn.wordpress.org/<slug> svn-repo`
2. `assets/` (not `trunk/`): `.wordpress-org/icon.svg`, `icon-128x128.png`, `icon-256x256.png`, a banner (`banner-772x250.png`, `banner-1544x500.png`) and screenshots (`screenshot-1.png` and so on). Set `svn:mime-type` to `image/png` or `image/svg+xml`.
3. `trunk/`: the contents of the zip. Then `svn cp trunk tags/2.2.0`.
4. Commit with your SVN password (Profile > Account & Security): `svn ci -m "Release 2.2.0" --username merckdelmoro`
5. The plugin page appears once `trunk/` has the code and `Stable tag` matches a tag.
