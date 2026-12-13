<?php
/**
 * Main plugin class: creates the parts and connects them to WordPress.
 *
 * @package MerckDigitalMediaToWebPConverter
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Plugin bootstrap.
 */
class MDMWC_Plugin {

	/**
	 * Single instance.
	 *
	 * @var MDMWC_Plugin|null
	 */
	private static $instance = null;

	/**
	 * Get instance.
	 *
	 * @return MDMWC_Plugin
	 */
	public static function instance() {
		if ( null === self::$instance ) {
			self::$instance = new self();
		}

		return self::$instance;
	}

	/**
	 * Constructor.
	 */
	private function __construct() {
		$settings  = new MDMWC_Settings();
		$converter = new MDMWC_Converter( $settings );
		$library   = new MDMWC_Library( $settings, $converter );
		$rest      = new MDMWC_Rest( $settings, $converter, $library );
		$admin     = new MDMWC_Admin( $settings, $converter );

		add_action( 'init', array( $settings, 'register' ) );
		add_action( 'rest_api_init', array( $rest, 'register_routes' ) );
		add_action( 'admin_menu', array( $admin, 'register_menu' ) );
		add_action( 'admin_enqueue_scripts', array( $admin, 'enqueue_assets' ) );
		add_filter( 'plugin_row_meta', array( $admin, 'add_row_meta' ), 10, 2 );

		add_filter( 'wp_generate_attachment_metadata', array( $converter, 'convert_on_upload' ), 20, 2 );
		add_action( 'delete_attachment', array( $converter, 'delete_generated_files' ) );
	}
}
