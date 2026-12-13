<?php
/**
 * The admin screen: Media › Media to WebP.
 *
 * @package MerckDigitalMediaToWebPConverter
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Adds the menu item and loads the React app (src/admin, compiled to build/admin).
 */
class MDMWC_Admin {

	const PAGE = 'merck-digital-media-to-webp-converter';

	const DONATE_URL = 'https://paypal.me/MDelMoro';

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
	 * Hook suffix of the screen.
	 *
	 * @var string
	 */
	private $hook = '';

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
	 * Adds the menu item.
	 */
	public function register_menu() {
		$this->hook = (string) add_media_page(
			__( 'Media to WebP', 'merck-digital-media-to-webp-converter' ),
			__( 'Media to WebP', 'merck-digital-media-to-webp-converter' ),
			'manage_options',
			self::PAGE,
			array( $this, 'render' )
		);
	}

	/**
	 * Adds the Donate link to the plugin's row on the Plugins screen.
	 *
	 * @param string[] $links Links shown below the plugin's description.
	 * @param string   $file  Plugin file, relative to the plugins folder.
	 * @return string[]
	 */
	public function add_row_meta( $links, $file ) {
		if ( plugin_basename( MDMWC_FILE ) === $file ) {
			$links[] = sprintf(
				'<a href="%1$s" target="_blank" rel="noopener noreferrer">%2$s</a>',
				esc_url( self::DONATE_URL ),
				esc_html__( 'Donate', 'merck-digital-media-to-webp-converter' )
			);
		}

		return $links;
	}

	/**
	 * Loads the app, on its own screen only.
	 *
	 * @param string $hook Hook suffix of the current screen.
	 */
	public function enqueue_assets( $hook ) {
		$asset_file = MDMWC_PATH . 'build/admin/index.asset.php';

		if ( ! $this->hook || $hook !== $this->hook || ! file_exists( $asset_file ) ) {
			return;
		}

		$asset = require $asset_file;

		wp_enqueue_style( 'mmwc-admin', MDMWC_URL . 'build/admin/index.css', array(), $asset['version'] );
		wp_style_add_data( 'mmwc-admin', 'rtl', 'replace' );
		wp_enqueue_script( 'mmwc-admin', MDMWC_URL . 'build/admin/index.js', $asset['dependencies'], $asset['version'], true );
		wp_set_script_translations( 'mmwc-admin', 'merck-digital-media-to-webp-converter' );

		$data = array(
			'version'   => MDMWC_VERSION,
			'supported' => $this->converter->is_supported(),
			'settings'  => $this->settings->get(),
			'uploadUrl' => admin_url( 'media-new.php' ),
			'donateUrl' => self::DONATE_URL,
		);

		wp_add_inline_script( 'mmwc-admin', 'window.mmwcAdmin = ' . wp_json_encode( $data, JSON_HEX_TAG | JSON_HEX_AMP ) . ';', 'before' );
	}

	/**
	 * Prints the app's container.
	 */
	public function render() {
		?>
		<div class="wrap mmwc-wrap">
			<hr class="wp-header-end">
			<div id="mmwc-root">
				<?php if ( file_exists( MDMWC_PATH . 'build/admin/index.js' ) ) : ?>
					<p><?php esc_html_e( 'Loading Media to WebP Converter…', 'merck-digital-media-to-webp-converter' ); ?></p>
					<noscript><p><?php esc_html_e( 'Media to WebP Converter needs JavaScript. Enable it in your browser, then reload this page.', 'merck-digital-media-to-webp-converter' ); ?></p></noscript>
				<?php else : ?>
					<p><?php esc_html_e( 'The plugin is incomplete: its build folder is missing. Install it from the release zip, or run "npm install" and "npm run build".', 'merck-digital-media-to-webp-converter' ); ?></p>
				<?php endif; ?>
			</div>
		</div>
		<?php
	}
}
