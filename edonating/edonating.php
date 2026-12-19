<?php
/**
 * Plugin Name:       edonating: Donation Forms with Gift Aid for UK Charities
 * Plugin URI:        https://edonating.com/add-to-your-website
 * Description:       Free donation forms for UK charities, with Gift Aid built in. Add your edonating form to any page or post, in the design, font and colour you choose.
 * Version:           1.2.0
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

define( 'EDONATING_VERSION', '1.2.0' );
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
 * Asks the browser to start connecting to edonating while the page is still loading, so the form arrives sooner. Only
 * on pages that show a form: posts and pages whose content has the block or the shortcode.
 *
 * @param array  $urls          Resource hints for this relation type.
 * @param string $relation_type The relation type the hints are for.
 * @return array
 */
function edonating_resource_hints( $urls, $relation_type ) {
	if ( 'preconnect' !== $relation_type || ! is_singular() ) {
		return $urls;
	}
	$post = get_post();
	if ( $post && ( has_block( 'edonating/form', $post ) || has_shortcode( $post->post_content, 'edonating' ) ) ) {
		$urls[] = array( 'href' => EDONATING_ORIGIN );
	}
	return $urls;
}
add_filter( 'wp_resource_hints', 'edonating_resource_hints', 10, 2 );

/**
 * The choices a page can make about how a form looks, and the values each accepts. Anything else is ignored, and an
 * empty value means "as set in the edonating dashboard".
 *
 * @return array
 */
function edonating_look_options() {
	return array(
		'design' => array( 'soft', 'outline', 'bold' ),
		'font'   => array( 'modern', 'classic', 'plain' ),
		'layout' => array( 'narrow', 'wide' ),
		'steps'  => array( 'auto', 'one', 'two' ),
		'width'  => array( 'narrow', 'wide', 'full' ),
		'align'  => array( 'left', 'center', 'right' ),
	);
}

/**
 * Parts of the form a page can leave out. "title" is the older single choice for the charity name, title and
 * description together, kept so pages made with it still work.
 *
 * @return array
 */
function edonating_hideable_parts() {
	return array( 'name', 'heading', 'description', 'title', 'impact', 'giftaid', 'fees', 'updates' );
}

/**
 * The markup for one form. Used by the shortcode and the block.
 *
 * @param array $args form, mode (inline or button), label, color, design, font, layout, steps, accent, hide, width, align.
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
			? '<p><em>' . esc_html__( 'edonating: add your form ID or its address. You can copy it from Appeals in your edonating dashboard.', 'edonating' ) . '</em></p>'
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
	foreach ( edonating_look_options() as $key => $allowed ) {
		$value = isset( $args[ $key ] ) ? (string) $args[ $key ] : '';
		if ( in_array( $value, $allowed, true ) ) {
			$html .= ' data-' . $key . '="' . esc_attr( $value ) . '"';
		}
	}
	$accent = isset( $args['accent'] ) ? sanitize_hex_color( $args['accent'] ) : '';
	$html  .= $accent ? ' data-accent="' . esc_attr( $accent ) . '"' : '';
	$hide   = isset( $args['hide'] ) ? $args['hide'] : array();
	$hide   = is_array( $hide ) ? $hide : explode( ',', (string) $hide );
	$hide   = array_values( array_intersect( array_map( 'trim', array_map( 'strval', $hide ) ), edonating_hideable_parts() ) );
	$html  .= $hide ? ' data-hide="' . esc_attr( implode( ',', $hide ) ) . '"' : '';
	$html  .= '>';
	// Works without JavaScript too: a plain link to the hosted donation page.
	$html .= '<noscript><a href="' . esc_url( $hosted ) . '">' . esc_html( $label ) . '</a></noscript>';
	$html .= '</div>';
	return $html;
}

/**
 * Shortcode: [edonating form="FORM_ID"] or [edonating form="FORM_ID" mode="button" label="Give now" color="#1d1707"].
 * Looks: design="soft|outline|bold" font="modern|classic|plain" layout="narrow|wide" steps="auto|one|two"
 * accent="#2f6b4f" hide="name,heading,description,impact,giftaid,fees,updates" width="narrow|wide|full"
 * align="left|center|right".
 *
 * @param array|string $atts Shortcode attributes.
 * @return string HTML.
 */
function edonating_shortcode( $atts ) {
	$atts = shortcode_atts(
		array(
			'form'   => '',
			'mode'   => 'inline',
			'label'  => '',
			'color'  => '',
			'design' => '',
			'font'   => '',
			'layout' => '',
			'steps'  => '',
			'accent' => '',
			'hide'   => '',
			'width'  => '',
			'align'  => '',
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
	// The editor shows a live preview of the form, from the same service as the page.
	wp_add_inline_script( generate_block_asset_handle( 'edonating/form', 'editorScript' ), 'window.edonatingOrigin = ' . wp_json_encode( EDONATING_ORIGIN ) . ';', 'before' );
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
