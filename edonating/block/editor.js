/**
 * Block editor settings for the edonating form block. Plain JavaScript using WordPress's own packages, no build step.
 * The editor shows a live preview of the form with the chosen look; the page shows the real form.
 */
( function ( wp ) {
	'use strict';
	var el = wp.element.createElement;
	var __ = wp.i18n.__;
	var be = wp.blockEditor;
	var c = wp.components;
	var UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
	var given = typeof window.edonatingOrigin === 'string' ? window.edonatingOrigin : '';
	var ORIGIN = /^(https:\/\/[a-z0-9.-]+|http:\/\/(localhost|127\.0\.0\.1))(:\d+)?$/i.test( given ) ? given : 'https://edonating.com';
	// People paste the form's address, its embed code or the shortcode as often as the bare ID: keep just the ID.
	function pickId( v ) {
		var m = String( v || '' ).match( /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i );
		return m ? m[ 0 ].toLowerCase() : String( v || '' ).trim();
	}
	// Buttons have white text, so a colour has to be dark enough to read it (4.5:1). Lighter ones are ignored.
	function readable( hex ) {
		if ( ! /^#[0-9a-f]{6}$/i.test( hex || '' ) ) {
			return true;
		}
		var n = parseInt( hex.slice( 1 ), 16 );
		var lum = [ ( n >> 16 ) & 255, ( n >> 8 ) & 255, n & 255 ].map( function ( v ) {
			var s = v / 255;
			return s <= 0.03928 ? s / 12.92 : Math.pow( ( s + 0.055 ) / 1.055, 2.4 );
		} );
		return 1.05 / ( 0.2126 * lum[ 0 ] + 0.7152 * lum[ 1 ] + 0.0722 * lum[ 2 ] + 0.05 ) >= 4.5;
	}
	var SAME = { label: __( 'As set in edonating', 'edonating' ), value: '' };
	var PARTS = [
		[ 'name', __( 'Charity name', 'edonating' ) ],
		[ 'heading', __( 'Title', 'edonating' ) ],
		[ 'description', __( 'Description', 'edonating' ) ],
		[ 'impact', __( 'What the gift pays for', 'edonating' ) ],
		[ 'giftaid', __( 'Gift Aid', 'edonating' ) ],
		[ 'fees', __( 'Cover the card fee', 'edonating' ) ],
		[ 'updates', __( 'Keep me updated by email', 'edonating' ) ],
	];

	var TOP = [ 'name', 'heading', 'description' ];
	// Ready-made versions: they set the steps and the top three parts, and keep the design, font and colour.
	var VERSIONS = [
		[ 'full', __( 'Full', 'edonating' ), [], 'auto' ],
		[ 'compact', __( 'Compact', 'edonating' ), TOP, 'one' ],
		[ 'quick', __( 'Quick give', 'edonating' ), TOP, 'two' ],
	];
	// "title" is the older single choice for all three top parts.
	function partsOf( hide ) {
		return hide.indexOf( 'title' ) === -1 ? hide : hide.filter( function ( h ) { return h !== 'title'; } ).concat( TOP );
	}

	function previewUrl( a ) {
		var q = '?embed=0';
		[ 'design', 'font', 'layout', 'steps' ].forEach( function ( k ) {
			if ( a[ k ] ) {
				q += '&' + k + '=' + a[ k ];
			}
		} );
		if ( a.accent && readable( a.accent ) ) {
			q += '&accent=' + a.accent.replace( '#', '' );
		}
		if ( a.hide && a.hide.length ) {
			q += '&hide=' + a.hide.join( ',' );
		}
		return ORIGIN + '/f/' + encodeURIComponent( a.form ) + q;
	}

	wp.blocks.registerBlockType( 'edonating/form', {
		edit: function ( props ) {
			var a = props.attributes;
			var set = props.setAttributes;
			var valid = UUID.test( ( a.form || '' ).trim() );
			var hide = partsOf( a.hide || [] );
			var wide = a.width === 'wide' || a.width === 'full' || ( ! a.width && a.layout === 'wide' );
			var colour = function ( key ) {
				return function ( v ) {
					var o = {};
					o[ key ] = v || '';
					set( o );
				};
			};
			return el(
				'div',
				be.useBlockProps(),
				el(
					be.InspectorControls,
					null,
					el(
						c.PanelBody,
						{ title: __( 'Form', 'edonating' ) },
						el( c.TextControl, {
							label: __( 'Form ID', 'edonating' ),
							help: __( 'Paste the form ID or its address (edonating.com/f/…) from Appeals in your edonating dashboard.', 'edonating' ),
							value: a.form,
							onChange: function ( v ) { set( { form: pickId( v ) } ); },
						} ),
						el( c.SelectControl, {
							label: __( 'Show as', 'edonating' ),
							value: a.mode,
							options: [
								{ label: __( 'The form on the page', 'edonating' ), value: 'inline' },
								{ label: __( 'A button that opens it', 'edonating' ), value: 'button' },
							],
							onChange: function ( v ) { set( { mode: v } ); },
						} ),
						a.mode === 'button' && el( c.TextControl, {
							label: __( 'Button text', 'edonating' ),
							value: a.label,
							placeholder: __( 'Donate', 'edonating' ),
							onChange: function ( v ) { set( { label: v } ); },
						} )
					),
					el(
						c.PanelBody,
						{ title: __( 'Ready-made versions', 'edonating' ) },
						el(
							'div',
							{ style: { display: 'flex', flexWrap: 'wrap', gap: '8px' } },
							VERSIONS.map( function ( v ) {
								var on = ( a.steps || 'auto' ) === v[ 3 ] && TOP.every( function ( t ) { return ( hide.indexOf( t ) !== -1 ) === ( v[ 2 ].indexOf( t ) !== -1 ); } );
								return el( c.Button, {
									key: v[ 0 ],
									variant: on ? 'primary' : 'secondary',
									'aria-pressed': on,
									onClick: function () {
										set( { steps: v[ 3 ] === 'auto' ? '' : v[ 3 ], hide: hide.filter( function ( h ) { return TOP.indexOf( h ) === -1; } ).concat( v[ 2 ] ) } );
									},
								}, v[ 1 ] );
							} )
						),
						el( 'p', { style: { marginTop: '12px', color: '#757575' } }, __( 'Full shows everything. Compact goes straight to the amount. Quick give asks for the amount first, then the details. Your design, font and colour stay as they are.', 'edonating' ) )
					),
					el(
						c.PanelBody,
						{ title: __( 'Look', 'edonating' ) },
						el( c.SelectControl, {
							label: __( 'Design', 'edonating' ),
							value: a.design,
							options: [ SAME,
								{ label: __( 'Soft: filled fields, round buttons', 'edonating' ), value: 'soft' },
								{ label: __( 'Outline: white fields, thin borders', 'edonating' ), value: 'outline' },
								{ label: __( 'Bold: strong borders, square corners', 'edonating' ), value: 'bold' },
							],
							onChange: function ( v ) { set( { design: v } ); },
						} ),
						el( c.SelectControl, {
							label: __( 'Font', 'edonating' ),
							value: a.font,
							options: [ SAME,
								{ label: __( 'Modern', 'edonating' ), value: 'modern' },
								{ label: __( 'Classic (serif)', 'edonating' ), value: 'classic' },
								{ label: __( 'Plain (the visitor’s system font)', 'edonating' ), value: 'plain' },
							],
							onChange: function ( v ) { set( { font: v } ); },
						} ),
						el( c.SelectControl, {
							label: __( 'Layout', 'edonating' ),
							value: a.layout,
							options: [ SAME,
								{ label: __( 'One column', 'edonating' ), value: 'narrow' },
								{ label: __( 'Two columns on wide screens', 'edonating' ), value: 'wide' },
							],
							help: __( 'Two columns need the Wide or Full width below. Phones always get one column.', 'edonating' ),
							onChange: function ( v ) { set( { layout: v } ); },
						} ),
						el( c.SelectControl, {
							label: __( 'Steps', 'edonating' ),
							value: a.steps,
							options: [ SAME,
								{ label: __( 'One step: amount and details together', 'edonating' ), value: 'one' },
								{ label: __( 'Two steps: the amount first, then the details', 'edonating' ), value: 'two' },
							],
							onChange: function ( v ) { set( { steps: v } ); },
						} ),
						el( c.SelectControl, {
							label: __( 'Width', 'edonating' ),
							value: a.width,
							options: [
								{ label: __( 'Automatic', 'edonating' ), value: '' },
								{ label: __( 'Narrow (480 pixels)', 'edonating' ), value: 'narrow' },
								{ label: __( 'Wide (860 pixels)', 'edonating' ), value: 'wide' },
								{ label: __( 'Full width of the column', 'edonating' ), value: 'full' },
							],
							onChange: function ( v ) { set( { width: v } ); },
						} ),
						el( c.SelectControl, {
							label: __( 'Alignment', 'edonating' ),
							value: a.align,
							options: [
								{ label: __( 'Centre', 'edonating' ), value: '' },
								{ label: __( 'Left', 'edonating' ), value: 'left' },
								{ label: __( 'Right', 'edonating' ), value: 'right' },
							],
							onChange: function ( v ) { set( { align: v } ); },
						} )
					),
					be.PanelColorSettings && el( be.PanelColorSettings, {
						title: __( 'Colours', 'edonating' ),
						initialOpen: false,
						colorSettings: [
							{ value: a.accent, onChange: colour( 'accent' ), label: __( 'Form colour (buttons and ticks)', 'edonating' ) },
						].concat( a.mode === 'button' ? [ { value: a.color, onChange: colour( 'color' ), label: __( 'Donate button on the page', 'edonating' ) } ] : [] ),
					},
					( ! readable( a.accent ) || ( a.mode === 'button' && ! readable( a.color ) ) ) && el(
						c.Notice,
						{ status: 'warning', isDismissible: false },
						__( 'That colour is too light for the white text on the buttons, so your colour from edonating is used instead. Choose a darker one.', 'edonating' )
					) ),
					el(
						c.PanelBody,
						{ title: __( 'Leave out', 'edonating' ), initialOpen: false },
						PARTS.map( function ( p ) {
							return el( c.CheckboxControl, {
								key: p[ 0 ],
								label: p[ 1 ],
								checked: hide.indexOf( p[ 0 ] ) !== -1,
								onChange: function ( on ) {
									var next = hide.filter( function ( h ) { return h !== p[ 0 ]; } );
									if ( on ) {
										next.push( p[ 0 ] );
									}
									set( { hide: next } );
								},
							} );
						} )
					)
				),
				! valid
					? el(
						c.Placeholder,
						{
							icon: 'heart',
							label: __( 'edonating form', 'edonating' ),
							instructions: __( 'Paste your form ID or its address from your edonating dashboard.', 'edonating' ),
						},
						el(
							'div',
							{ style: { width: '100%', maxWidth: '32rem' } },
							el( c.TextControl, {
								__nextHasNoMarginBottom: true,
								label: __( 'Form ID', 'edonating' ),
								hideLabelFromVision: true,
								value: a.form,
								placeholder: __( 'Form ID or address', 'edonating' ),
								onChange: function ( v ) { set( { form: pickId( v ) } ); },
							} )
						)
					)
					: a.mode === 'button'
						? el(
							'div',
							{ style: { textAlign: a.align || 'center', padding: '8px 0' } },
							el( 'span', {
								style: {
									display: 'inline-block',
									background: a.color && readable( a.color ) ? a.color : ( a.accent && readable( a.accent ) ? a.accent : '#1d1707' ),
									color: '#fff',
									borderRadius: '999px',
									padding: '12px 28px',
									font: '600 15px/1 system-ui, sans-serif',
								},
							}, a.label || __( 'Donate', 'edonating' ) )
						)
						: el( 'iframe', {
							src: previewUrl( a ),
							title: __( 'Preview of the donation form', 'edonating' ),
							tabIndex: -1,
							style: {
								display: 'block',
								width: '100%',
								maxWidth: a.width === 'full' ? 'none' : wide ? '860px' : '480px',
								margin: a.align === 'left' ? '0 auto 0 0' : a.align === 'right' ? '0 0 0 auto' : '0 auto',
								height: '720px',
								border: 0,
								pointerEvents: 'none',
							},
						} )
			);
		},
		save: function () { return null; },
	} );
} )( window.wp );
