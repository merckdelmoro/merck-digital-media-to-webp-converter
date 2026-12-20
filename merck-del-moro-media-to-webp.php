<?php
/**
 * Plugin Name:       Merck Del Moro - Media to WebP
 * Plugin URI:        https://wordpress.org/plugins/merck-del-moro-media-to-webp/
 * Description:       Converts Media Library images to WebP: in bulk, one by one, or automatically on upload, with optional replacement of the originals.
 * Version:           2.2.0
 * Requires at least: 6.6
 * Requires PHP:      7.4
 * Author:            merckdelmoro
 * Author URI:        https://profiles.wordpress.org/merckdelmoro/
 * License:           GPLv2 or later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       merck-del-moro-media-to-webp
 *
 * @package MDWP_Media_To_WebP
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'MDWP_VERSION', '2.2.0' );
define( 'MDWP_FILE', __FILE__ );
define( 'MDWP_PATH', plugin_dir_path( __FILE__ ) );
define( 'MDWP_URL', plugin_dir_url( __FILE__ ) );

require_once MDWP_PATH . 'includes/class-mdwp-settings.php';
require_once MDWP_PATH . 'includes/class-mdwp-converter.php';
require_once MDWP_PATH . 'includes/class-mdwp-library.php';
require_once MDWP_PATH . 'includes/class-mdwp-rest.php';
require_once MDWP_PATH . 'includes/class-mdwp-admin.php';
require_once MDWP_PATH . 'includes/class-mdwp-plugin.php';

/**
 * Starts the plugin once all plugins are loaded.
 */
function mdwp_run_plugin() {
	// Older copies had other slugs, so they can be active too. Both would convert the same uploads.
	if ( mdwp_older_copy_active() ) {
		add_action( 'admin_notices', 'mdwp_older_copy_notice' );
		return;
	}

	MDWP_Plugin::instance();
}
add_action( 'plugins_loaded', 'mdwp_run_plugin' );

/**
 * Whether an older copy of this plugin is active: version 1 ("Merck Digital WebP Converter") or
 * version 2.0 to 2.1 ("Merck Digital - Media to WebP Converter").
 *
 * @return bool
 */
function mdwp_older_copy_active() {
	return class_exists( 'Merck_Media_WebP_Converter', false ) || class_exists( 'MDMWC_Plugin', false );
}

/**
 * Asks to deactivate the older copy.
 */
function mdwp_older_copy_notice() {
	if ( ! current_user_can( 'activate_plugins' ) ) {
		return;
	}

	printf(
		'<div class="notice notice-warning"><p>%s</p></div>',
		esc_html__( 'Merck Del Moro - Media to WebP is paused because an older copy of this plugin (Merck Digital WebP Converter or Merck Digital - Media to WebP Converter) is still active. Deactivate the older plugin to continue. Your settings and converted images are kept.', 'merck-del-moro-media-to-webp' )
	);
}
