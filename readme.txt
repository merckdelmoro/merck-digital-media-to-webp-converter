=== Merck Del Moro - Media to WebP ===
Contributors: merckdelmoro
Donate link: https://paypal.me/MDelMoro
Tags: webp, images, optimization, media library, performance
Requires at least: 6.6
Tested up to: 7.2
Requires PHP: 7.4
Stable tag: 2.2.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Converts Media Library images to WebP: in bulk, one by one, or automatically on upload.

== Description ==

Open **Media > Media to WebP**.

* **Overview**: see how much lighter your images are as WebP, and convert everything that is left. Images are converted one at a time to avoid timeouts, and you can stop at any point. **Start over** converts everything again with your current settings, including images that are already converted, as long as the original JPG or PNG is still on the server.
* **Images**: search your JPG and PNG images, convert single images, and see the savings for each one.
* **Settings**: choose the WebP quality, automatic conversion of new uploads, whether all image sizes are converted, and what happens to the originals.

= What happens to the originals =

* **Keep using the originals** (default): WebP copies are saved next to them. Your site does not use the copies.
* **Use WebP, keep the originals as backup**: the Media Library switches to the WebP files.
* **Use WebP, delete the full-size originals**: as above, and the full-size JPG or PNG is deleted. Its smaller sizes stay, because posts may link to them.

Links to JPG and PNG files that are already written into posts are not changed.

= Requirements =

The server needs WebP support in the GD or Imagick PHP extension.

= Privacy =

Merck Del Moro - Media to WebP does not collect any data, set cookies, or contact any external service. Images are converted on your own server. The only external link the plugin adds is the optional PayPal donate link, which opens only when you click it.

== Installation ==

1. Install the plugin from Plugins > Add New Plugin, or upload the `merck-del-moro-media-to-webp` folder to `/wp-content/plugins/`.
2. Activate the plugin. If you used an older copy (Merck Digital WebP Converter, or Merck Digital - Media to WebP Converter), deactivate that one. Settings and converted images are kept.
3. Go to Media > Media to WebP.

== Source code and build ==

The JavaScript and CSS in `build/admin/` are compiled (not minified) from the TypeScript and CSS sources in `src/admin/`, which ship with the plugin.

The build tools ship with the plugin as well: `package.json`, `package-lock.json`, `webpack.config.js`, `postcss.config.js`, `tsconfig.json` and `tools/`. The build uses `@wordpress/scripts` (webpack). To regenerate `build/`, with Node.js 22 or newer, run these in the plugin folder:

`npm install`
`npm run build`

`src/DEVELOPMENT.md` describes the architecture and the other development commands.

== Changelog ==

= 2.2.0 =
* Changed: the plugin is now called "Merck Del Moro - Media to WebP", with the slug and text domain `merck-del-moro-media-to-webp`. Deactivate the older copy after installing; settings and converted images are kept.
* Changed: the TypeScript sources and build tools now ship with the plugin.

= 2.1.0 =
* New: "Start over" on the Overview tab converts all images again from their originals, for example after you change the quality. Images whose original was deleted are skipped.
* Changed: an existing WebP file is only replaced once its new version is complete.

= 2.0.0 =
* Changed: the plugin is now called "Merck Digital - Media to WebP Converter", with a new slug and text domain. Deactivate version 1 after installing; settings and converted images are kept.
* New: the admin screen is rebuilt in React, with Overview, Images and Settings tabs.
* New: file sizes and savings, for the library and for each image.
* New: convert single images, search, and see why an image failed.
* New: after you turn on "Use WebP", images that already have a WebP copy can be switched too.
* Changed: needs WordPress 6.6 or newer. The REST API replaces the admin-ajax actions.
* Upgrade: images converted by version 1 are recognised, and are not converted again.
* Fixed: in some copies the plugin could not start, because its main file loaded a class file that did not exist.
* Fixed: the quality setting was ignored.
* Fixed: originals could be deleted while the Media Library still pointed to them. Deleting now requires "Use WebP".
* Fixed: switching to WebP left the image's sizes pointing to JPG and PNG files.
* Fixed: photo.jpg and photo.png in the same folder shared one WebP file.
* Fixed: WebP files were left behind when an image was deleted.

= 1.0.0 =
* First version.

== Upgrade Notice ==

= 2.2.0 =
New name and slug. If an older copy is active, this one pauses until you deactivate the older copy. Settings and converted images are kept.
