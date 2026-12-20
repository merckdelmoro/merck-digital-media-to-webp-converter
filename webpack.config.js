/**
 * Build: @wordpress/scripts' own webpack setup with one entry, the admin screen (build/admin/).
 *
 * React and the WordPress packages stay external: they come from WordPress itself and are listed
 * in build/admin/index.asset.php.
 */
const path = require( 'path' );
const scriptsConfig = require( '@wordpress/scripts/config/webpack.config' );

// Newer @wordpress/scripts versions may export one config per module type.
const defaultConfig = Array.isArray( scriptsConfig ) ? scriptsConfig[ 0 ] : scriptsConfig;

module.exports = {
	...defaultConfig,
	entry: {
		'admin/index': path.resolve( __dirname, 'src/admin/index.tsx' ),
	},
	output: {
		...defaultConfig.output,
		path: path.resolve( __dirname, 'build' ),
	},
	// Not minified, so the built files stay readable for review. The sources (src/) ship in the zip too.
	optimization: {
		...defaultConfig.optimization,
		minimize: false,
	},
};
