<?php
/**
 * Image conversion.
 *
 * @package MerckDigitalMediaToWebPConverter
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Converts attachments to WebP and keeps a record of the files it made.
 */
class MDMWC_Converter {

	const META_FILE         = '_mmwc_webp_file';
	const META_CONVERTED_AT = '_mmwc_converted_at';
	const META_ERROR        = '_mmwc_last_error';

	/**
	 * The conversion record:
	 *   files            array  Source file name => WebP file name, all in the attachment's folder.
	 *   original_bytes   int    Size of the converted sources.
	 *   webp_bytes       int    Size of their WebP versions.
	 *   original_deleted bool   Whether the main source file was deleted.
	 */
	const META_RECORD = '_mmwc_conversion';

	/**
	 * Mime types that can be converted.
	 */
	const SOURCE_TYPES = array( 'image/jpeg', 'image/png' );

	/**
	 * Settings.
	 *
	 * @var MDMWC_Settings
	 */
	private $settings;

	/**
	 * Constructor.
	 *
	 * @param MDMWC_Settings $settings Settings.
	 */
	public function __construct( MDMWC_Settings $settings ) {
		$this->settings = $settings;
	}

	/**
	 * Whether this server can write WebP files.
	 *
	 * @return bool
	 */
	public function is_supported() {
		return function_exists( 'imagewebp' ) || wp_image_editor_supports( array( 'mime_type' => 'image/webp' ) );
	}

	/**
	 * The conversion record of an attachment.
	 *
	 * @param int $attachment_id Attachment ID.
	 * @return array
	 */
	public function get_record( $attachment_id ) {
		$record = get_post_meta( $attachment_id, self::META_RECORD, true );

		return wp_parse_args(
			is_array( $record ) ? $record : array(),
			array(
				'files'            => array(),
				'original_bytes'   => 0,
				'webp_bytes'       => 0,
				'original_deleted' => false,
			)
		);
	}

	/**
	 * Sizes of an image's converted files and of their originals.
	 *
	 * @param int $attachment_id Attachment ID.
	 * @return array {
	 *     @type int $originalBytes Size of the originals, 0 if unknown.
	 *     @type int $webpBytes     Size of the WebP files, 0 if unknown.
	 *     @type int $fileCount     Number of files converted.
	 * }
	 */
	public function get_sizes( $attachment_id ) {
		$record = $this->get_record( $attachment_id );
		$sizes  = array(
			'originalBytes' => (int) $record['original_bytes'],
			'webpBytes'     => (int) $record['webp_bytes'],
			'fileCount'     => count( $record['files'] ),
		);

		if ( $record['files'] ) {
			return $sizes;
		}

		// Version 1 saved no sizes. Compare the main files, if the attachment still uses the original.
		$webp = $this->get_webp_path( $attachment_id );
		$file = get_attached_file( $attachment_id );

		if ( $webp && $file && wp_basename( $file ) !== wp_basename( $webp ) && file_exists( $file ) ) {
			$sizes = array(
				'originalBytes' => wp_filesize( $file ),
				'webpBytes'     => wp_filesize( $webp ),
				'fileCount'     => 1,
			);
		}

		return $sizes;
	}

	/**
	 * Full path of the attachment's main WebP file, or an empty string if it has none on disk.
	 *
	 * Only the file name is taken from the saved path, so records survive a move to another server.
	 *
	 * @param int $attachment_id Attachment ID.
	 * @return string
	 */
	public function get_webp_path( $attachment_id ) {
		$saved = get_post_meta( $attachment_id, self::META_FILE, true );
		$file  = get_attached_file( $attachment_id );

		if ( ! $saved || ! $file ) {
			return '';
		}

		$path = trailingslashit( dirname( $file ) ) . wp_basename( $saved );

		return file_exists( $path ) ? $path : '';
	}

	/**
	 * Whether the JPG or PNG an attachment was converted from, or will be, is still on the server.
	 *
	 * @param int $attachment_id Attachment ID.
	 * @return bool
	 */
	public function has_original( $attachment_id ) {
		$metadata = wp_get_attachment_metadata( $attachment_id );

		return '' !== $this->find_original( $attachment_id, is_array( $metadata ) ? $metadata : array() );
	}

	/**
	 * Converts an existing attachment.
	 *
	 * @param int  $attachment_id Attachment ID.
	 * @param bool $start_over    Convert again from the original, even if a WebP version exists.
	 * @return true|WP_Error
	 */
	public function convert( $attachment_id, $start_over = false ) {
		$metadata = wp_get_attachment_metadata( $attachment_id );
		$result   = $this->process( $attachment_id, is_array( $metadata ) ? $metadata : array(), $start_over );

		if ( is_wp_error( $result ) ) {
			return $result;
		}

		if ( $result !== $metadata && ! empty( $result ) ) {
			wp_update_attachment_metadata( $attachment_id, $result );
		}

		return true;
	}

	/**
	 * Converts a new upload. WordPress saves the returned metadata.
	 *
	 * @param array $metadata      Attachment metadata.
	 * @param int   $attachment_id Attachment ID.
	 * @return array
	 */
	public function convert_on_upload( $metadata, $attachment_id ) {
		$settings = $this->settings->get();

		if ( ! $settings['auto_convert'] || ! in_array( get_post_mime_type( $attachment_id ), self::SOURCE_TYPES, true ) ) {
			return $metadata;
		}

		// A failed conversion must not fail the upload. process() records the error for the admin screen.
		$result = $this->process( $attachment_id, is_array( $metadata ) ? $metadata : array() );

		return is_wp_error( $result ) ? $metadata : $result;
	}

	/**
	 * Deletes the files this plugin added or detached, when their attachment is deleted.
	 *
	 * WordPress deletes the files listed in the attachment's metadata. That leaves the WebP copies
	 * or, after a switch to WebP, the original sizes.
	 *
	 * @param int $attachment_id Attachment ID.
	 */
	public function delete_generated_files( $attachment_id ) {
		$record = $this->get_record( $attachment_id );
		$file   = get_attached_file( $attachment_id );
		$upload = wp_get_upload_dir();

		if ( empty( $record['files'] ) || ! $file || empty( $upload['basedir'] ) ) {
			return;
		}

		$dir   = trailingslashit( dirname( $file ) );
		$names = array_values( $record['files'] );

		foreach ( array_keys( $record['files'] ) as $index => $source ) {
			// The main source comes first. Once deleted, its name may belong to a newer upload.
			if ( 0 === $index && $record['original_deleted'] ) {
				continue;
			}
			$names[] = $source;
		}

		foreach ( array_unique( $names ) as $name ) {
			wp_delete_file_from_directory( $dir . wp_basename( $name ), $upload['basedir'] );
		}
	}

	/**
	 * Converts an attachment and remembers why it failed, if it did.
	 *
	 * @param int   $attachment_id Attachment ID.
	 * @param array $metadata      Attachment metadata.
	 * @param bool  $start_over    Convert again from the original.
	 * @return array|WP_Error The attachment's new metadata.
	 */
	private function process( $attachment_id, array $metadata, $start_over = false ) {
		$result = $this->convert_files( $attachment_id, $metadata, $start_over );

		if ( is_wp_error( $result ) ) {
			update_post_meta( $attachment_id, self::META_ERROR, wp_slash( $result->get_error_message() ) );
		} else {
			delete_post_meta( $attachment_id, self::META_ERROR );
		}

		return $result;
	}

	/**
	 * Converts the main file and, if enabled, its sizes. Then applies the replace and delete settings.
	 *
	 * @param int   $attachment_id Attachment ID.
	 * @param array $metadata      Attachment metadata.
	 * @param bool  $start_over    Convert again from the original.
	 * @return array|WP_Error The attachment's new metadata.
	 */
	private function convert_files( $attachment_id, array $metadata, $start_over ) {
		if ( ! $this->is_supported() ) {
			return new WP_Error( 'mmwc_no_support', __( 'This server cannot create WebP files. Ask your host to enable WebP in GD or Imagick.', 'merck-digital-media-to-webp-converter' ) );
		}

		$attached = get_attached_file( $attachment_id );
		$file     = $attached;

		if ( $start_over ) {
			$original = $this->find_original( $attachment_id, $metadata );
			$file     = $original ? trailingslashit( dirname( $attached ) ) . $original : '';
		}

		if ( ! $file || ! file_exists( $file ) ) {
			return new WP_Error( 'mmwc_missing_file', __( 'The original file is missing from the server.', 'merck-digital-media-to-webp-converter' ) );
		}

		$type = wp_check_filetype( $file );
		if ( ! in_array( $type['type'], self::SOURCE_TYPES, true ) ) {
			return new WP_Error( 'mmwc_invalid_type', __( 'Only JPG and PNG images can be converted.', 'merck-digital-media-to-webp-converter' ) );
		}

		$settings = $this->settings->get();
		$dir      = trailingslashit( dirname( $file ) );
		$main     = wp_basename( $file );
		$known    = $this->known_files( $attachment_id, $dir, $main, $metadata );
		$files    = array();
		$switched = wp_basename( $attached ) !== $main;

		if ( $switched && $settings['convert_thumbnails'] ) {
			$metadata = $this->restore_size_sources( $metadata, $dir, $known );
		}

		$webp = $this->convert_file( $dir, $main, $known, $settings['quality'], $start_over );
		if ( is_wp_error( $webp ) ) {
			return $webp;
		}
		$files[ $main ] = $webp;

		if ( $settings['convert_thumbnails'] && ! empty( $metadata['sizes'] ) && is_array( $metadata['sizes'] ) ) {
			foreach ( $metadata['sizes'] as $size ) {
				$name = isset( $size['file'] ) ? wp_basename( $size['file'] ) : '';

				if ( ! $name || isset( $files[ $name ] ) || ! file_exists( $dir . $name ) ) {
					continue;
				}

				// A size that cannot be converted keeps its original file, which still works.
				$size_webp = $this->convert_file( $dir, $name, $known, $settings['quality'], $start_over );
				if ( ! is_wp_error( $size_webp ) ) {
					$files[ $name ] = $size_webp;
				} elseif ( $switched && isset( $known[ $name ] ) && file_exists( $dir . $known[ $name ] ) ) {
					// The site already uses this size's WebP file, so keep it.
					$files[ $name ] = $known[ $name ];
				}
			}
		}

		$record = array(
			// Keeps older entries, so their files are still cleaned up with the attachment.
			'files'            => $files + $known,
			'original_bytes'   => $this->total_size( $dir, array_keys( $files ) ),
			'webp_bytes'       => $this->total_size( $dir, $files ),
			'original_deleted' => false,
		);

		// An attachment that already uses WebP keeps using it, whatever the setting says now.
		if ( $settings['replace_original'] || $switched ) {
			$metadata = $this->switch_to_webp( $attachment_id, $metadata, $dir, $main, $files );

			if ( is_wp_error( $metadata ) ) {
				return $metadata;
			}

			if ( $settings['delete_original'] ) {
				wp_delete_file( $file );
				$record['original_deleted'] = ! file_exists( $file );
			}
		}

		update_post_meta( $attachment_id, self::META_FILE, wp_slash( $dir . $webp ) );
		update_post_meta( $attachment_id, self::META_CONVERTED_AT, current_time( 'mysql' ) );
		update_post_meta( $attachment_id, self::META_RECORD, wp_slash( $record ) );

		return $metadata;
	}

	/**
	 * File name of the JPG or PNG an attachment was converted from, or will be.
	 *
	 * @param int   $attachment_id Attachment ID.
	 * @param array $metadata      Attachment metadata.
	 * @return string Empty if the original is not on the server.
	 */
	private function find_original( $attachment_id, array $metadata ) {
		$attached = get_attached_file( $attachment_id );

		if ( ! $attached ) {
			return '';
		}

		$dir  = trailingslashit( dirname( $attached ) );
		$name = wp_basename( $attached );

		if ( $this->is_source_file( $dir . $name ) ) {
			return $name;
		}

		$record = $this->get_record( $attachment_id );

		if ( $record['files'] ) {
			$source = array_search( $name, $record['files'], true );

			// Once deleted, the original's name may belong to a newer upload.
			return false !== $source && ! $record['original_deleted'] && $this->is_source_file( $dir . $source ) ? (string) $source : '';
		}

		// Version 1 kept no record, but left the original's name in the metadata.
		$saved  = get_post_meta( $attachment_id, self::META_FILE, true );
		$source = isset( $metadata['file'] ) ? wp_basename( $metadata['file'] ) : '';

		if ( ! $saved || ! $source || ! $this->is_source_file( $dir . $source ) ) {
			return '';
		}

		// It did not record deletions either. A file newer than the WebP version is another upload.
		$webp = $dir . $name;

		return file_exists( $webp ) && filemtime( $dir . $source ) <= filemtime( $webp ) ? $source : '';
	}

	/**
	 * Whether a path is an existing JPG or PNG file.
	 *
	 * @param string $path Full path.
	 * @return bool
	 */
	private function is_source_file( $path ) {
		$type = wp_check_filetype( $path );

		return in_array( $type['type'], self::SOURCE_TYPES, true ) && file_exists( $path );
	}

	/**
	 * Points sizes that use a WebP file back to the file it was made from, so they can be converted again.
	 *
	 * @param array  $metadata Attachment metadata.
	 * @param string $dir      Attachment folder, with trailing slash.
	 * @param array  $known    Source file name => WebP file name.
	 * @return array
	 */
	private function restore_size_sources( array $metadata, $dir, array $known ) {
		if ( empty( $metadata['sizes'] ) || ! is_array( $metadata['sizes'] ) ) {
			return $metadata;
		}

		foreach ( $metadata['sizes'] as $key => $size ) {
			$source = isset( $size['file'] ) ? array_search( wp_basename( $size['file'] ), $known, true ) : false;

			if ( false !== $source && file_exists( $dir . $source ) ) {
				$metadata['sizes'][ $key ]['file'] = (string) $source;
			}
		}

		return $metadata;
	}

	/**
	 * Points the attachment and its converted sizes to the WebP files.
	 *
	 * @param int    $attachment_id Attachment ID.
	 * @param array  $metadata      Attachment metadata.
	 * @param string $dir           Attachment folder, with trailing slash.
	 * @param string $main          Main source file name.
	 * @param array  $files         Source file name => WebP file name.
	 * @return array|WP_Error The new metadata.
	 */
	private function switch_to_webp( $attachment_id, array $metadata, $dir, $main, array $files ) {
		$updated = wp_update_post(
			array(
				'ID'             => $attachment_id,
				'post_mime_type' => 'image/webp',
			),
			true
		);

		if ( is_wp_error( $updated ) ) {
			return $updated;
		}

		update_attached_file( $attachment_id, $dir . $files[ $main ] );

		if ( empty( $metadata ) ) {
			return $metadata;
		}

		$metadata['file']     = _wp_relative_upload_path( $dir . $files[ $main ] );
		$metadata['filesize'] = wp_filesize( $dir . $files[ $main ] );

		if ( ! empty( $metadata['sizes'] ) && is_array( $metadata['sizes'] ) ) {
			foreach ( $metadata['sizes'] as $key => $size ) {
				$name = isset( $size['file'] ) ? wp_basename( $size['file'] ) : '';

				if ( isset( $files[ $name ] ) ) {
					$metadata['sizes'][ $key ]['file']      = $files[ $name ];
					$metadata['sizes'][ $key ]['mime-type'] = 'image/webp';
					$metadata['sizes'][ $key ]['filesize']  = wp_filesize( $dir . $files[ $name ] );
				}
			}
		}

		return $metadata;
	}

	/**
	 * WebP files already made for this attachment: source file name => WebP file name.
	 *
	 * @param int    $attachment_id Attachment ID.
	 * @param string $dir           Attachment folder, with trailing slash.
	 * @param string $main          Main source file name.
	 * @param array  $metadata      Attachment metadata.
	 * @return array
	 */
	private function known_files( $attachment_id, $dir, $main, array $metadata ) {
		$record = $this->get_record( $attachment_id );
		$saved  = get_post_meta( $attachment_id, self::META_FILE, true );

		if ( ! empty( $record['files'] ) || ! $saved ) {
			return $record['files'];
		}

		// Version 1 saved only the main file, and always named a size's copy after the size.
		$known = array( $main => wp_basename( $saved ) );
		$sizes = isset( $metadata['sizes'] ) && is_array( $metadata['sizes'] ) ? $metadata['sizes'] : array();

		foreach ( $sizes as $size ) {
			$name = isset( $size['file'] ) ? wp_basename( $size['file'] ) : '';
			$webp = pathinfo( $name, PATHINFO_FILENAME ) . '.webp';

			if ( $name && file_exists( $dir . $webp ) ) {
				$known[ $name ] = $webp;
			}
		}

		return $known;
	}

	/**
	 * Converts one file.
	 *
	 * @param string $dir        Folder, with trailing slash.
	 * @param string $name       Source file name.
	 * @param array  $known      WebP files already made for this attachment.
	 * @param int    $quality    WebP quality, 1 to 100.
	 * @param bool   $start_over Convert even if an up-to-date WebP file exists.
	 * @return string|WP_Error WebP file name.
	 */
	private function convert_file( $dir, $name, array $known, $quality, $start_over ) {
		$source = $dir . $name;

		if ( isset( $known[ $name ] ) ) {
			$webp = $known[ $name ];

			if ( ! $start_over && file_exists( $dir . $webp ) && filemtime( $dir . $webp ) >= filemtime( $source ) ) {
				return $webp;
			}
		} else {
			$webp = $this->free_webp_name( $dir, $name );
		}

		if ( ! file_exists( $dir . $webp ) ) {
			$saved = $this->save_webp( $source, $dir . $webp, $quality );

			return is_wp_error( $saved ) ? $saved : $webp;
		}

		// The site may be using the current file, so only replace it with a complete new one.
		$temp  = $dir . wp_unique_filename( $dir, 'mmwc-temp-' . $webp );
		$saved = $this->save_webp( $source, $temp, $quality );

		if ( ! is_wp_error( $saved ) && ! rename( $temp, $dir . $webp ) ) { // phpcs:ignore WordPress.WP.AlternativeFunctions.rename_rename -- Replaces the file in one step.
			$saved = $this->save_error();
		}

		if ( is_wp_error( $saved ) ) {
			if ( file_exists( $temp ) ) {
				wp_delete_file( $temp );
			}
			return $saved;
		}

		return $webp;
	}

	/**
	 * Saves a JPG or PNG as WebP.
	 *
	 * @param string $source  Source path.
	 * @param string $webp    Destination path.
	 * @param int    $quality WebP quality, 1 to 100.
	 * @return true|WP_Error
	 */
	private function save_webp( $source, $webp, $quality ) {
		$error  = null;
		$editor = wp_get_image_editor( $source, array( 'output_mime_type' => 'image/webp' ) );

		if ( is_wp_error( $editor ) ) {
			$error = $editor;
		} else {
			// Editors reset the quality when the output type changes, and then ask this filter.
			$use_quality = static function () use ( $quality ) {
				return $quality;
			};

			add_filter( 'wp_editor_set_quality', $use_quality, 99 );
			$editor->set_quality( $quality );
			$saved = $editor->save( $webp, 'image/webp' );
			remove_filter( 'wp_editor_set_quality', $use_quality, 99 );

			if ( is_wp_error( $saved ) ) {
				$error = $saved;
			} elseif ( file_exists( $webp ) && filesize( $webp ) > 0 ) {
				return true;
			}
		}

		if ( $this->convert_with_gd( $source, $webp, $quality ) ) {
			return true;
		}

		return $error ? $error : $this->save_error();
	}

	/**
	 * The error for a WebP file that could not be written.
	 *
	 * @return WP_Error
	 */
	private function save_error() {
		return new WP_Error( 'mmwc_save_failed', __( 'The WebP file could not be saved. Check that the uploads folder is writable.', 'merck-digital-media-to-webp-converter' ) );
	}

	/**
	 * Fallback for servers where WordPress' image editor fails but GD can write WebP.
	 *
	 * @param string $source  Source path.
	 * @param string $webp    Destination path.
	 * @param int    $quality WebP quality, 1 to 100.
	 * @return bool Whether the file was saved.
	 */
	private function convert_with_gd( $source, $webp, $quality ) {
		if ( ! function_exists( 'imagewebp' ) ) {
			return false;
		}

		$type  = wp_check_filetype( $source );
		$image = false;

		if ( 'image/jpeg' === $type['type'] && function_exists( 'imagecreatefromjpeg' ) ) {
			$image = imagecreatefromjpeg( $source );
		} elseif ( 'image/png' === $type['type'] && function_exists( 'imagecreatefrompng' ) ) {
			$image = imagecreatefrompng( $source );
			if ( $image ) {
				imagepalettetotruecolor( $image );
				imagealphablending( $image, true );
				imagesavealpha( $image, true );
			}
		}

		if ( ! $image ) {
			return false;
		}

		if ( imagewebp( $image, $webp, $quality ) && file_exists( $webp ) && filesize( $webp ) > 0 ) {
			return true;
		}

		// Never leave a partial file behind.
		if ( file_exists( $webp ) ) {
			wp_delete_file( $webp );
		}

		return false;
	}

	/**
	 * A WebP file name that is not taken, e.g. by photo.png when converting photo.jpg.
	 *
	 * @param string $dir  Folder, with trailing slash.
	 * @param string $name Source file name.
	 * @return string
	 */
	private function free_webp_name( $dir, $name ) {
		$base = pathinfo( $name, PATHINFO_FILENAME );
		$webp = $base . '.webp';

		if ( ! file_exists( $dir . $webp ) ) {
			return $webp;
		}

		return wp_unique_filename( $dir, $base . '-' . strtolower( pathinfo( $name, PATHINFO_EXTENSION ) ) . '.webp' );
	}

	/**
	 * Combined size of files, in bytes.
	 *
	 * @param string $dir   Folder, with trailing slash.
	 * @param array  $names File names.
	 * @return int
	 */
	private function total_size( $dir, array $names ) {
		$total = 0;
		foreach ( $names as $name ) {
			$total += wp_filesize( $dir . $name );
		}

		return $total;
	}
}
