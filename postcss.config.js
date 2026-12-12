/**
 * PostCSS for the build: the plugins @wordpress/scripts uses, without cssnano, so the CSS in
 * build/ stays readable (see webpack.config.js).
 */
module.exports = {
	plugins: require( '@wordpress/postcss-plugins-preset' ),
};
