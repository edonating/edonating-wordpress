/**
 * Block editor settings for the edonating form block. Plain JavaScript using WordPress's own packages, no build step.
 * The page shows the real form; in the editor we show a simple placeholder with the settings.
 */
( function ( wp ) {
	'use strict';
	var el = wp.element.createElement;
	var __ = wp.i18n.__;
	var be = wp.blockEditor;
	var c = wp.components;
	var UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
	// People paste the form's address, its embed code or the shortcode as often as the bare ID: keep just the ID.
	function pickId( v ) {
		var m = String( v || '' ).match( /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i );
		return m ? m[ 0 ].toLowerCase() : String( v || '' ).trim();
	}

	wp.blocks.registerBlockType( 'edonating/form', {
		edit: function ( props ) {
			var a = props.attributes;
			var set = props.setAttributes;
			var valid = UUID.test( ( a.form || '' ).trim() );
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
							help: __( 'Paste the form ID or its address (edonating.com/f/…) from Forms in your edonating dashboard.', 'edonating' ),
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
						} ),
						a.mode === 'button' && el( be.PanelColorSettings || c.Fragment, be.PanelColorSettings ? {
							title: __( 'Button colour', 'edonating' ),
							colorSettings: [ { value: a.color, onChange: function ( v ) { set( { color: v || '' } ); }, label: __( 'Colour', 'edonating' ) } ],
						} : null )
					)
				),
				el(
					c.Placeholder,
					{
						icon: 'heart',
						label: __( 'edonating form', 'edonating' ),
						instructions: valid
							? ( a.mode === 'button' ? __( 'A donate button that opens your form will show here.', 'edonating' ) : __( 'Your donation form will show here on the published page.', 'edonating' ) )
							: __( 'Paste your form ID or its address from your edonating dashboard.', 'edonating' ),
					},
					! valid && el( c.TextControl, {
						__nextHasNoMarginBottom: true,
						label: __( 'Form ID', 'edonating' ),
						hideLabelFromVision: true,
						value: a.form,
						placeholder: '00000000-0000-0000-0000-000000000000',
						onChange: function ( v ) { set( { form: pickId( v ) } ); },
					} )
				)
			);
		},
		save: function () { return null; },
	} );
} )( window.wp );
