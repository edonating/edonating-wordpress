=== edonating: Donation Forms with Gift Aid for UK Charities ===
Contributors: edonating
Tags: donation, donations, gift aid, charity, fundraising
Requires at least: 6.3
Tested up to: 7.1
Requires PHP: 7.4
Stable tag: 1.2.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Free donation forms for UK charities, with Gift Aid built in, monthly giving and no platform fee. Add your form with a block or a shortcode.

== Description ==

edonating gives UK charities, churches, sports clubs and community groups a donation form for their own website. This plugin puts your form on any page or post.

* One-off and monthly donations, by card, Apple Pay and Google Pay
* Gift Aid declarations in HMRC's wording, stored with each gift, and claim files ready for HMRC
* Donations are paid into a payment account in your charity's own name; edonating never holds them
* No platform fee on the Free plan: donors can cover the card fee
* Show the form on the page, or a donate button that opens it in a popup
* Make it yours: three designs, three fonts, your colours, one or two columns, and the width and alignment you want
* Leave out parts you don't use, such as Gift Aid or the email updates box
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

To change its look on one page (the block has the same options in its settings panel):

`[edonating form="YOUR_FORM_ID" design="outline" font="classic" layout="wide" width="wide" accent="#2f6b4f" hide="giftaid,updates"]`

* design: soft, outline or bold
* font: modern, classic or plain
* layout: narrow or wide (two columns where there's room)
* steps: one (amount and details together) or two (the amount first, then the details)
* width: narrow, wide or full; align: left, center or right
* accent: a colour dark enough for white text
* hide: any of name, heading, description, impact, giftaid, fees, updates (title still hides the name, heading and description together)

== Frequently Asked Questions ==

= Does it cost anything? =

The plugin and the edonating Free plan cost nothing. Card processing is charged at the standard rate on each gift, and donors can choose to cover it. Details are at [edonating.com/fees](https://edonating.com/fees).

= Where does the money go? =

Into a payment account in your charity's name, set up when you join edonating, and from there to your bank.

= Can we claim Gift Aid? =

Yes, if HMRC recognises your charity. Donors make a declaration in HMRC's wording as they give, and edonating prepares your claim.

= Do donors need an account? =

No.

= Can we match our website's colours and fonts? =

Yes. Choose the design, font and colours in the block's settings, or set them once for each appeal in your edonating dashboard under Look. The form sits in a secure frame, so it can't take your theme's own fonts, but the Plain font uses the visitor's system font, which blends in with most themes.

= What if JavaScript is off? =

Visitors see a link to your hosted donation page instead.

== External services ==

This plugin shows your donation form from **edonating** (https://edonating.com), a donation service run by Fenquist Ltd. It's needed for the plugin to work.

* **What is sent, and when:** when a visitor opens a page with your form, their browser loads the form from edonating.com in a frame, which shares the usual request details (such as IP address and the page address). If they give, the details they type (name, email, amount, and address for Gift Aid) are sent to edonating to make the payment, send a receipt and record Gift Aid. Nothing is sent from your WordPress site's server, and nothing is sent until a page with a form is visited. In the block editor, a preview of your form is loaded from edonating.com in the same way. If a form doesn't load on a page, or takes more than 3 seconds to appear, the visitor's browser tells edonating the page address, how long it took and the kind of browser (such as "Safari on iOS"), so edonating can help you fix it; nothing about the visitor is sent with it. The first time a form shows, the browser also tells edonating the page address, so the form appears in your dashboard under "On your website".
* edonating's [terms](https://edonating.com/terms) and [privacy notice](https://edonating.com/privacy).

Card payments inside the form are processed by **Stripe** (https://stripe.com) for your charity. Card details go straight to Stripe and never reach your site or edonating. Stripe's [terms](https://stripe.com/legal/ssa) and [privacy policy](https://stripe.com/privacy).

== Screenshots ==

1. A donation form on a page, with Gift Aid.
2. The edonating form block in the editor.

== Changelog ==

= 1.2.0 =
* Ready-made versions in the block: Full, Compact (straight to the amount) and Quick give (the amount first, then the details).
* Leave out the charity name, the title and the description separately, and choose one or two steps. The shortcode takes them too: steps="two" hide="name,description".
* Forms appear much sooner: a placeholder the size of the form shows straight away, the form starts loading at once, and the browser connects to edonating early on pages with a form.
* The form's height always fits, on phones too, with no scroll bar or gap, as donors change the amount, Gift Aid or monthly.
* If a form doesn't load or is slow on a page, edonating is told the page (see External services), so it can help.

= 1.1.0 =
* Choose the form's design, font, layout and colour, its width and alignment, and leave out parts you don't use. The block and the shortcode both take them.
* A live preview of the form in the block editor.
* A wider box for the form ID.

= 1.0.1 =
* The donation popup is named for screen readers, and closing it returns focus to its button.

= 1.0.0 =
* First release: the edonating form block and the [edonating] shortcode, shown on the page or as a button that opens a popup.
* Takes the form's ID or its address.
* Shows a loading line while the form loads, and a link to the donation page if it can't load or JavaScript is off.
