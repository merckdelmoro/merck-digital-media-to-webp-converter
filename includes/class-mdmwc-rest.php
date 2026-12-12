<?php
/**
 * REST API for the admin screen (mmwc/v1).
 *
 * @package MerckDigitalMediaToWebPConverter
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Registers and handles the routes. Requests are authenticated by WordPress' REST nonce.
 */
class MDMWC_Rest {

	const ROUTE_NAMESPACE = 'mmwc/v1';

	/**
	 * Settings.
	 *
	 * @var MDMWC_Settings
	 */
	private $settings;

	/**
	 * Converter.
	 *
	 * @var MDMWC_Converter
	 */
	private $converter;

	/**
	 * Library.
	 *
	 * @var MDMWC_Library
	 */
	private $library;

	/**
	 * Constructor.
	 *
	 * @param MDMWC_Settings  $settings  Settings.
	 * @param MDMWC_Converter $converter Converter.
	 * @param MDMWC_Library   $library   Library.
	 */
	public function __construct( MDMWC_Settings $settings, MDMWC_Converter $converter, MDMWC_Library $library ) {
		$this->settings  = $settings;
		$this->converter = $converter;
		$this->library   = $library;
	}

	/**
	 * Registers the routes.
	 */
	public function register_routes() {
		$boolean    = array( 'type' => 'boolean' );
		$start_over = array(
			'start_over' => array(
				'type'    => 'boolean',
				'default' => false,
			),
		);

		$this->route( '/overview', WP_REST_Server::READABLE, 'get_overview' );
		$this->route( '/queue', WP_REST_Server::READABLE, 'get_queue', $start_over );
		$this->route(
			'/settings',
			WP_REST_Server::CREATABLE,
			'save_settings',
			array(
				'quality'            => array(
					'type'    => 'integer',
					'minimum' => 1,
					'maximum' => 100,
				),
				'auto_convert'       => $boolean,
				'convert_thumbnails' => $boolean,
				'replace_original'   => $boolean,
				'delete_original'    => $boolean,
			)
		);
		$this->route(
			'/images',
			WP_REST_Server::READABLE,
			'get_images',
			array(
				'view'     => array(
					'type'    => 'string',
					'enum'    => array( 'pending', 'converted' ),
					'default' => 'pending',
				),
				'page'     => array(
					'type'    => 'integer',
					'minimum' => 1,
					'default' => 1,
				),
				'per_page' => array(
					'type'    => 'integer',
					'minimum' => 1,
					'maximum' => 100,
					'default' => 20,
				),
				'search'   => array(
					'type'              => 'string',
					'default'           => '',
					'sanitize_callback' => 'sanitize_text_field',
				),
			)
		);
		$this->route( '/images/(?P<id>\d+)/convert', WP_REST_Server::CREATABLE, 'convert_image', $start_over );
	}

	/**
	 * Whether the current user may use the API.
	 *
	 * @return bool
	 */
	public function can_manage() {
		return current_user_can( 'manage_options' );
	}

	/**
	 * Library counts and sizes.
	 *
	 * @return WP_REST_Response
	 */
	public function get_overview() {
		return rest_ensure_response( $this->library->get_overview() );
	}

	/**
	 * IDs to convert in bulk.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 */
	public function get_queue( WP_REST_Request $request ) {
		return rest_ensure_response( array( 'ids' => $this->library->get_queue_ids( $request['start_over'] ) ) );
	}

	/**
	 * One page of images.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 */
	public function get_images( WP_REST_Request $request ) {
		return rest_ensure_response(
			$this->library->get_images( $request['view'], $request['page'], $request['per_page'], $request['search'] )
		);
	}

	/**
	 * Saves the settings sent in the request. Others stay as they are.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 */
	public function save_settings( WP_REST_Request $request ) {
		$changes = array();

		foreach ( array_keys( $this->settings->defaults() ) as $key ) {
			if ( $request->has_param( $key ) ) {
				$changes[ $key ] = $request[ $key ];
			}
		}

		return rest_ensure_response( $this->settings->update( $changes ) );
	}

	/**
	 * Converts one image.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response|WP_Error
	 */
	public function convert_image( WP_REST_Request $request ) {
		$id = absint( $request['id'] );

		if ( 'attachment' !== get_post_type( $id ) ) {
			return new WP_Error( 'mmwc_not_found', __( 'This image no longer exists.', 'merck-digital-media-to-webp-converter' ), array( 'status' => 404 ) );
		}

		$result = $this->converter->convert( $id, $request['start_over'] );

		if ( is_wp_error( $result ) ) {
			return new WP_Error( $result->get_error_code(), $result->get_error_message(), array( 'status' => 422 ) );
		}

		return rest_ensure_response( $this->library->describe( $id ) );
	}

	/**
	 * Registers one route, for administrators only.
	 *
	 * @param string $path     Route path.
	 * @param string $methods  HTTP methods.
	 * @param string $callback Method of this class.
	 * @param array  $args     Arguments schema.
	 */
	private function route( $path, $methods, $callback, array $args = array() ) {
		register_rest_route(
			self::ROUTE_NAMESPACE,
			$path,
			array(
				'methods'             => $methods,
				'callback'            => array( $this, $callback ),
				'permission_callback' => array( $this, 'can_manage' ),
				'args'                => $args,
			)
		);
	}
}
