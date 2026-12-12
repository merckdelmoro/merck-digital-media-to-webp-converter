<?php
/**
 * Media Library queries.
 *
 * @package MerckDigitalMediaToWebPConverter
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Finds images and describes their conversion state.
 *
 * States:
 *   converted  Has a WebP version and follows the current "replace" setting.
 *   pending    Needs converting, or has a WebP copy that the site does not use yet.
 *   missing    Its file is not on the server.
 *   native     Was uploaded as WebP.
 */
class MDMWC_Library {

	const CHUNK = 500;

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
	 * Constructor.
	 *
	 * @param MDMWC_Settings  $settings  Settings.
	 * @param MDMWC_Converter $converter Converter.
	 */
	public function __construct( MDMWC_Settings $settings, MDMWC_Converter $converter ) {
		$this->settings  = $settings;
		$this->converter = $converter;
	}

	/**
	 * Counts and sizes for the whole library.
	 *
	 * @return array
	 */
	public function get_overview() {
		$overview = array(
			'converted'     => 0,
			'pending'       => 0,
			'missing'       => 0,
			'native'        => 0,
			'withOriginal'  => 0,
			'originalBytes' => 0,
			'webpBytes'     => 0,
		);

		$this->each_image(
			function ( $id, $state ) use ( &$overview ) {
				++$overview[ $state ];

				if ( $this->can_start_over( $id, $state ) ) {
					++$overview['withOriginal'];
				}

				if ( 'converted' === $state ) {
					$sizes                      = $this->converter->get_sizes( $id );
					$overview['originalBytes'] += $sizes['originalBytes'];
					$overview['webpBytes']     += $sizes['webpBytes'];
				}
			}
		);

		return $overview;
	}

	/**
	 * IDs of every image a bulk conversion should process, newest first.
	 *
	 * @param bool $start_over Also include converted images, as long as their original is on the server.
	 * @return int[]
	 */
	public function get_queue_ids( $start_over = false ) {
		$ids = array();

		$this->each_image(
			function ( $id, $state ) use ( &$ids, $start_over ) {
				if ( $start_over ? $this->can_start_over( $id, $state ) : 'pending' === $state ) {
					$ids[] = $id;
				}
			}
		);

		return $ids;
	}

	/**
	 * One page of images.
	 *
	 * @param string $view     "pending" or "converted".
	 * @param int    $page     Page number, from 1.
	 * @param int    $per_page Images per page.
	 * @param string $search   Search text.
	 * @return array
	 */
	public function get_images( $view, $page, $per_page, $search ) {
		$settings = $this->settings->get();
		$args     = array(
			'post_type'      => 'attachment',
			'post_status'    => 'inherit',
			'post_mime_type' => MDMWC_Converter::SOURCE_TYPES,
			'posts_per_page' => $per_page,
			'paged'          => $page,
			'orderby'        => array(
				'date' => 'DESC',
				'ID'   => 'DESC',
			),
		);

		if ( '' !== $search ) {
			$args['s'] = $search;
		}

		if ( 'converted' === $view ) {
			$args['meta_key']       = MDMWC_Converter::META_FILE; // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key -- One page, admin only.
			$args['post_mime_type'] = $settings['replace_original'] ? 'image/webp' : array_merge( MDMWC_Converter::SOURCE_TYPES, array( 'image/webp' ) );
		} elseif ( ! $settings['replace_original'] ) {
			$args['meta_query'] = array( // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_query -- One page, admin only.
				array(
					'key'     => MDMWC_Converter::META_FILE,
					'compare' => 'NOT EXISTS',
				),
			);
		}

		$query = new WP_Query( $args );

		return array(
			'images'     => array_map( array( $this, 'describe' ), $query->posts ),
			'total'      => (int) $query->found_posts,
			'totalPages' => (int) $query->max_num_pages,
		);
	}

	/**
	 * Describes one image for the admin screen.
	 *
	 * @param WP_Post|int $attachment Attachment or its ID.
	 * @return array
	 */
	public function describe( $attachment ) {
		$attachment = get_post( $attachment );
		$id         = (int) $attachment->ID;
		$file       = (string) get_attached_file( $id );
		$webp       = $this->converter->get_webp_path( $id );
		$sizes      = $this->converter->get_sizes( $id );
		$thumbnail  = wp_get_attachment_image_url( $id, 'thumbnail' );

		return array(
			'id'            => $id,
			'title'         => html_entity_decode( get_the_title( $attachment ), ENT_QUOTES, 'UTF-8' ),
			'fileName'      => wp_basename( $file ),
			'webpName'      => wp_basename( $webp ),
			'thumbnail'     => $thumbnail ? $thumbnail : null,
			'editUrl'       => get_edit_post_link( $id, 'raw' ),
			'state'         => $this->get_state( $id, $attachment->post_mime_type ),
			'inUse'         => '' !== $webp && 'image/webp' === $attachment->post_mime_type,
			'fileBytes'     => $file && file_exists( $file ) ? wp_filesize( $file ) : 0,
			'originalBytes' => $sizes['originalBytes'],
			'webpBytes'     => $sizes['webpBytes'],
			'fileCount'     => $sizes['fileCount'],
			'error'         => (string) get_post_meta( $id, MDMWC_Converter::META_ERROR, true ),
		);
	}

	/**
	 * Whether an image can be converted from its original, again or for the first time.
	 *
	 * @param int    $id    Attachment ID.
	 * @param string $state Conversion state.
	 * @return bool
	 */
	private function can_start_over( $id, $state ) {
		// Pending images always have their original, and native ones never had one.
		return 'pending' === $state || ( 'native' !== $state && $this->converter->has_original( $id ) );
	}

	/**
	 * The conversion state of an image.
	 *
	 * @param int    $id   Attachment ID.
	 * @param string $mime Attachment mime type.
	 * @return string
	 */
	private function get_state( $id, $mime ) {
		$webp = $this->converter->get_webp_path( $id );

		if ( 'image/webp' === $mime ) {
			if ( ! get_post_meta( $id, MDMWC_Converter::META_FILE, true ) ) {
				return 'native';
			}
			return $webp ? 'converted' : 'missing';
		}

		$file = get_attached_file( $id );
		if ( ! $file || ! file_exists( $file ) ) {
			return 'missing';
		}

		$settings = $this->settings->get();

		return $webp && ! $settings['replace_original'] ? 'converted' : 'pending';
	}

	/**
	 * Calls a function with the ID and state of every JPG, PNG and WebP image.
	 *
	 * @param callable $callback Receives the ID and the state.
	 */
	private function each_image( callable $callback ) {
		$groups = array(
			array( 'image/jpeg', MDMWC_Converter::SOURCE_TYPES ),
			array( 'image/webp', array( 'image/webp' ) ),
		);

		foreach ( $groups as list( $mime, $types ) ) {
			$query = new WP_Query(
				array(
					'post_type'              => 'attachment',
					'post_status'            => 'inherit',
					'post_mime_type'         => $types,
					'posts_per_page'         => -1,
					'fields'                 => 'ids',
					'no_found_rows'          => true,
					'update_post_meta_cache' => false,
					'update_post_term_cache' => false,
				)
			);

			foreach ( array_chunk( $query->posts, self::CHUNK ) as $ids ) {
				// One query per chunk instead of one per image.
				update_meta_cache( 'post', $ids );

				foreach ( $ids as $id ) {
					$callback( (int) $id, $this->get_state( (int) $id, $mime ) );
				}
			}
		}
	}
}
