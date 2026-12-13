<?php
/**
 * Plugin Name:       Merck Digital - Media to WebP Converter
 * Plugin URI:        https://wordpress.org/plugins/merck-digital-media-to-webp-converter/
 * Description:       Converts Media Library images to WebP: in bulk, one by one, or automatically on upload, with optional replacement of the originals.
 * Version:           2.1.0
 * Requires at least: 6.6
 * Requires PHP:      7.4
 * Author:            merckdelmoro
 * Author URI:        https://profiles.wordpress.org/merckdelmoro/
 * License:           GPLv2 or later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       merck-digital-media-to-webp-converter
 *
 * @package MerckDigitalMediaToWebPConverter
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'MDMWC_VERSION', '2.1.0' );
define( 'MDMWC_FILE', __FILE__ );
define( 'MDMWC_PATH', plugin_dir_path( __FILE__ ) );
define( 'MDMWC_URL', plugin_dir_url( __FILE__ ) );

require_once MDMWC_PATH . 'includes/class-mdmwc-settings.php';
require_once MDMWC_PATH . 'includes/class-mdmwc-converter.php';
require_once MDMWC_PATH . 'includes/class-mdmwc-library.php';
require_once MDMWC_PATH . 'includes/class-mdmwc-rest.php';
require_once MDMWC_PATH . 'includes/class-mdmwc-admin.php';
require_once MDMWC_PATH . 'includes/class-mdmwc-plugin.php';

/**
 * Starts the plugin once all plugins are loaded.
 */
function mdmwc_run_plugin() {
	// Version 1 had another slug, so it can be active too. Both would convert the same uploads.
	if ( class_exists( 'Merck_Media_WebP_Converter', false ) ) {
		add_action( 'admin_notices', 'mdmwc_version_1_notice' );
		return;
	}

	MDMWC_Plugin::instance();
}
add_action( 'plugins_loaded', 'mdmwc_run_plugin' );

/**
 * Asks to deactivate version 1.
 */
function mdmwc_version_1_notice() {
	if ( ! current_user_can( 'activate_plugins' ) ) {
		return;
	}

	printf(
		'<div class="notice notice-warning"><p>%s</p></div>',
		esc_html__( 'Merck Digital - Media to WebP Converter is paused because the older Merck Digital WebP Converter is still active. Deactivate the older plugin to continue. Your settings and converted images are kept.', 'merck-digital-media-to-webp-converter' )
	);
}
