<?php
/**
 * Plugin settings.
 *
 * @package MerckDigitalMediaToWebPConverter
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Reads, validates and saves the plugin's settings.
 */
class MDMWC_Settings {

	const OPTION = 'mmwc_settings';

	/**
	 * Default settings.
	 *
	 * @return array
	 */
	public function defaults() {
		return array(
			'quality'            => 82,
			'auto_convert'       => true,
			'convert_thumbnails' => true,
			'replace_original'   => false,
			'delete_original'    => false,
		);
	}

	/**
	 * Registers the option, so every save goes through sanitize().
	 */
	public function register() {
		register_setting(
			'mmwc_settings_group',
			self::OPTION,
			array(
				'type'              => 'array',
				'sanitize_callback' => array( $this, 'sanitize' ),
				'default'           => $this->defaults(),
			)
		);
	}

	/**
	 * Current settings, always complete and valid.
	 *
	 * @return array
	 */
	public function get() {
		$saved = get_option( self::OPTION, array() );

		return $this->sanitize( wp_parse_args( is_array( $saved ) ? $saved : array(), $this->defaults() ) );
	}

	/**
	 * Saves changes on top of the current settings.
	 *
	 * @param array $changes Settings to change.
	 * @return array The saved settings.
	 */
	public function update( array $changes ) {
		update_option( self::OPTION, $this->sanitize( array_merge( $this->get(), $changes ) ) );

		return $this->get();
	}

	/**
	 * Validates settings.
	 *
	 * @param mixed $input Raw settings.
	 * @return array
	 */
	public function sanitize( $input ) {
		$input   = is_array( $input ) ? $input : array();
		$quality = isset( $input['quality'] ) ? absint( $input['quality'] ) : 82;
		$replace = ! empty( $input['replace_original'] );

		return array(
			'quality'            => min( 100, max( 1, $quality ) ),
			'auto_convert'       => ! empty( $input['auto_convert'] ),
			'convert_thumbnails' => ! empty( $input['convert_thumbnails'] ),
			'replace_original'   => $replace,
			// Deleting a file the attachment still points to would break the image.
			'delete_original'    => $replace && ! empty( $input['delete_original'] ),
		);
	}
}
