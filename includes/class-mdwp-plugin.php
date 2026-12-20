<?php
/**
 * Main plugin class: creates the parts and connects them to WordPress.
 *
 * @package MDWP_Media_To_WebP
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Plugin bootstrap.
 */
class MDWP_Plugin {

	/**
	 * Single instance.
	 *
	 * @var MDWP_Plugin|null
	 */
	private static $instance = null;

	/**
	 * Get instance.
	 *
	 * @return MDWP_Plugin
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
		$settings  = new MDWP_Settings();
		$converter = new MDWP_Converter( $settings );
		$library   = new MDWP_Library( $settings, $converter );
		$rest      = new MDWP_Rest( $settings, $converter, $library );
		$admin     = new MDWP_Admin( $settings, $converter );

		add_action( 'init', array( $settings, 'register' ) );
		add_action( 'rest_api_init', array( $rest, 'register_routes' ) );
		add_action( 'admin_menu', array( $admin, 'register_menu' ) );
		add_action( 'admin_enqueue_scripts', array( $admin, 'enqueue_assets' ) );
		add_filter( 'plugin_row_meta', array( $admin, 'add_row_meta' ), 10, 2 );

		add_filter( 'wp_generate_attachment_metadata', array( $converter, 'convert_on_upload' ), 20, 2 );
		add_action( 'delete_attachment', array( $converter, 'delete_generated_files' ) );
	}
}
