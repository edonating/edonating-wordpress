<?php
/**
 * Plugin Name:       edonating Donation Forms
 * Plugin URI:        https://edonating.com/add-to-your-website
 * Description:       Add your edonating donation form to any page or post, with Gift Aid built in. Gifts are paid into your charity's own account.
 * Version:           1.0.0
 * Requires at least: 6.3
 * Requires PHP:      7.4
 * Author:            edonating
 * Author URI:        https://edonating.com
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       edonating
 *
 * @package edonating
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'EDONATING_VERSION', '1.0.0' );
// The service the forms come from. Can be pointed at a test copy from wp-config.php.
if ( ! defined( 'EDONATING_ORIGIN' ) ) {
	define( 'EDONATING_ORIGIN', 'https://edonating.com' );
}

/**
 * Whether a string is an edonating form ID (a UUID).
 *
 * @param string $id Possible form ID.
 * @return bool
 */
function edonating_is_form_id( $id ) {
	return is_string( $id ) && 1 === preg_match( '/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i', $id );
}

/**
 * Registers the small script that sizes the form and opens the popup. It ships with the plugin; nothing is loaded
 * from a CDN. The form itself is shown in a frame from edonating.com.
 */
function edonating_register_assets() {
	wp_register_script(
		'edonating-embed',
		plugins_url( 'assets/edonating.js', __FILE__ ),
		array(),
		EDONATING_VERSION,
		array(
			'in_footer' => true,
			'strategy'  => 'defer',
		)
	);
	wp_add_inline_script( 'edonating-embed', 'window.edonatingOrigin = ' . wp_json_encode( EDONATING_ORIGIN ) . ';', 'before' );
}
add_action( 'init', 'edonating_register_assets' );

/**
 * The markup for one form. Used by the shortcode and the block.
 *
 * @param array $args form, mode (inline or button), label, color.
 * @return string HTML.
 */
function edonating_render( $args ) {
	$form_id = isset( $args['form'] ) ? trim( (string) $args['form'] ) : '';
	// Accept the form's address too (https://edonating.com/f/ID), not only the bare ID.
	if ( preg_match( '/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i', $form_id, $found ) ) {
		$form_id = $found[0];
	}
	if ( ! edonating_is_form_id( $form_id ) ) {
		return current_user_can( 'edit_posts' )
			? '<p><em>' . esc_html__( 'edonating: add your form ID or its address. You can copy it from Forms in your edonating dashboard.', 'edonating' ) . '</em></p>'
			: '';
	}

	wp_enqueue_script( 'edonating-embed' );

	$is_button = isset( $args['mode'] ) && 'button' === $args['mode'];
	$label     = isset( $args['label'] ) && '' !== trim( (string) $args['label'] )
		? mb_substr( sanitize_text_field( $args['label'] ), 0, 40 )
		: __( 'Donate', 'edonating' );
	$color     = isset( $args['color'] ) ? sanitize_hex_color( $args['color'] ) : '';
	$hosted    = EDONATING_ORIGIN . '/f/' . rawurlencode( strtolower( $form_id ) );

	$html  = '<div class="edonating-form" data-edonating-form="' . esc_attr( strtolower( $form_id ) ) . '"';
	$html .= $is_button ? ' data-mode="button" data-label="' . esc_attr( $label ) . '"' : '';
	$html .= ( $is_button && $color ) ? ' data-color="' . esc_attr( $color ) . '"' : '';
	$html .= '>';
	// Works without JavaScript too: a plain link to the hosted donation page.
	$html .= '<noscript><a href="' . esc_url( $hosted ) . '">' . esc_html( $label ) . '</a></noscript>';
	$html .= '</div>';
	return $html;
}

/**
 * Shortcode: [edonating form="FORM_ID"] or [edonating form="FORM_ID" mode="button" label="Give now" color="#1d1707"].
 *
 * @param array|string $atts Shortcode attributes.
 * @return string HTML.
 */
function edonating_shortcode( $atts ) {
	$atts = shortcode_atts(
		array(
			'form'  => '',
			'mode'  => 'inline',
			'label' => '',
			'color' => '',
		),
		$atts,
		'edonating'
	);
	return edonating_render( $atts );
}
add_shortcode( 'edonating', 'edonating_shortcode' );

/**
 * The "edonating form" block for the block editor. It's rendered on the server with the same markup as the shortcode.
 */
function edonating_register_block() {
	register_block_type(
		__DIR__ . '/block',
		array( 'render_callback' => 'edonating_render' )
	);
}
add_action( 'init', 'edonating_register_block' );

/**
 * A link from the Plugins screen to the edonating dashboard, where forms are made.
 *
 * @param array $links Existing links.
 * @return array
 */
function edonating_action_links( $links ) {
	$links[] = '<a href="' . esc_url( EDONATING_ORIGIN . '/dashboard/appeals' ) . '" target="_blank" rel="noopener noreferrer">' . esc_html__( 'Your forms', 'edonating' ) . '</a>';
	return $links;
}
add_filter( 'plugin_action_links_' . plugin_basename( __FILE__ ), 'edonating_action_links' );
