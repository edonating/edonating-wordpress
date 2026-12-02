=== edonating Donation Forms ===
Contributors: edonating
Tags: donations, charity, gift aid, fundraising, donate
Requires at least: 6.3
Tested up to: 7.1
Requires PHP: 7.4
Stable tag: 1.0.1
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Donation forms for UK charities, with Gift Aid built in. Add your edonating form to any page with a block or a shortcode.

== Description ==

edonating gives UK charities and community groups a donation form for their own website. This plugin puts your form on any page or post.

* One-off and monthly gifts, by card, Apple Pay and Google Pay
* Gift Aid declarations in HMRC's wording, stored with each gift, and claim files ready for HMRC
* Gifts are paid into a payment account in your charity's own name; edonating never holds them
* Show the form on the page, or a button that opens it in a popup
* Works with any theme, and the form resizes itself to fit

You need a free edonating account to make forms. The plugin itself has no settings and stores nothing in your database.

== Installation ==

1. Install and activate the plugin.
2. Sign up at [edonating.com](https://edonating.com/signup), set up your organisation and create a form.
3. In your edonating dashboard, open the form and copy its form ID or its address.
4. In the block editor, add the **edonating form** block and paste the ID. Or use the shortcode:

`[edonating form="YOUR_FORM_ID"]`

For a button that opens the form in a popup:

`[edonating form="YOUR_FORM_ID" mode="button" label="Give now" color="#1d1707"]`

== Frequently Asked Questions ==

= Does it cost anything? =

The plugin and the edonating Free plan cost nothing. Card processing is charged at the standard rate on each gift, and donors can choose to cover it. Details are at [edonating.com/fees](https://edonating.com/fees).

= Where does the money go? =

Into a payment account in your charity's name, set up when you join edonating, and from there to your bank.

= Can we claim Gift Aid? =

Yes, if HMRC recognises your charity. Donors make a declaration in HMRC's wording as they give, and edonating prepares your claim.

= Do donors need an account? =

No.

= What if JavaScript is off? =

Visitors see a link to your hosted donation page instead.

== External services ==

This plugin shows your donation form from **edonating** (https://edonating.com), a donation service run by Fenquist Ltd. It's needed for the plugin to work.

* **What is sent, and when:** when a visitor opens a page with your form, their browser loads the form from edonating.com in a frame, which shares the usual request details (such as IP address and the page address). If they give, the details they type (name, email, amount, and address for Gift Aid) are sent to edonating to make the payment, send a receipt and record Gift Aid. Nothing is sent from your WordPress site's server, and nothing is sent until a page with a form is visited.
* edonating's [terms](https://edonating.com/terms) and [privacy notice](https://edonating.com/privacy).

Card payments inside the form are processed by **Stripe** (https://stripe.com) for your charity. Card details go straight to Stripe and never reach your site or edonating. Stripe's [terms](https://stripe.com/legal/ssa) and [privacy policy](https://stripe.com/privacy).

== Screenshots ==

1. A donation form on a page, with Gift Aid.
2. The edonating form block in the editor.

== Changelog ==

= 1.0.1 =
* The donation popup is named for screen readers, and closing it returns focus to its button.

= 1.0.0 =
* First release: the edonating form block and the [edonating] shortcode, shown on the page or as a button that opens a popup.
* Takes the form's ID or its address.
* Shows a loading line while the form loads, and a link to the donation page if it can't load or JavaScript is off.
