# edonating for WordPress

Put an [edonating](https://edonating.com) donation form on any WordPress page or post, with a block or a shortcode.
Gifts are paid into the charity's own account, with Gift Aid declarations in HMRC's wording.

This repository is the plugin's source: `edonating/` is the plugin as it ships, and `assets/` holds the images for its
WordPress.org listing. You need a free edonating account to make forms.

```
[edonating form="FORM_ID"]
[edonating form="FORM_ID" mode="button" label="Give now" color="#1d1707"]
[edonating form="FORM_ID" design="outline" font="classic" layout="wide" width="wide" hide="giftaid,updates"]
```

The block and the shortcode take the form's ID or its address (`https://edonating.com/f/FORM_ID`), and can set the
form's design (`soft`, `outline`, `bold`), font (`modern`, `classic`, `plain`), layout (`narrow`, `wide`), `accent`
colour, `width` (`narrow`, `wide`, `full`) and `align` (`left`, `center`, `right`), and leave out parts (`hide`: any of
`title`, `impact`, `giftaid`, `fees`, `updates`). Unknown values are ignored.

## How it fits together

The plugin only places the form on your page. The form itself comes from edonating.com, and card details go to
our payment processor; the browser keeps each part separate, so none can read what is typed into another.

```mermaid
flowchart LR
  subgraph Page["Your WordPress page"]
    Form["Donation form<br/>(from edonating.com)"]
  end
  Form -- "card details" --> Processor["Payment processor"]
  Processor -- "gift" --> Bank["Your charity's own account"]
```

| Where | What happens there |
| --- | --- |
| Your WordPress site | The plugin prints a placeholder and its script. It makes no outgoing requests, stores nothing, and adds no settings, tables or cookies. |
| The visitor's browser | The script shows the form (or a button that opens it), sizes it, and shows a link if it can't load. |
| edonating.com and its payment processor | The donation itself, paid into your charity's own account. |

## Security

**Code on the WordPress server.** Only `edonating_render()` runs for visitors. The form ID must be a UUID (anything else
prints nothing for visitors, and a hint for editors). The button text goes through `sanitize_text_field` and is cut to 40
characters, the colours through `sanitize_hex_color`, the look options against fixed lists, and every value printed is escaped (`esc_attr`, `esc_url`,
`esc_html`). The only setting, `EDONATING_ORIGIN`, can only be set in `wp-config.php` and is printed with
`wp_json_encode`. Every file stops if loaded outside WordPress. Checked with Plugin Check's rules and the WordPress
coding standards (security sniffs included): no problems.

**Code in the browser.** The script comes from the plugin folder, not from a CDN or edonating.com, so a problem on our
side can't change the code running on a charity's page. It writes text with `textContent`, never HTML. It accepts
messages only from the edonating origin and only from frames it created, caps the height at 2,000px, and accepts
only a six-digit hex colour. It accepts an origin only if it's `https://` (or localhost for testing).

**Interception.** The form and everything sent from it use HTTPS, and card details go only to our payment processor. The charity's own page is outside our control: served over plain HTTP, it
could be changed by someone on the same network. Charities should use HTTPS (most hosts give it free).

**edonating unreachable, or the frame blocked.** The page loads as normal. A "Loading the donation form" line shows
until the form reports in; if it hasn't a few seconds after the frame loads, the empty space is hidden and a link to the
donation page is shown. With JavaScript off, visitors get a plain link.

**Where forms can appear.** By default a form can be shown on any website; a copy elsewhere still shows your
charity's name and pays only into your account. To allow only your own sites, list them under Settings in your
edonating dashboard.

## Installing

1. In WordPress: Plugins, Add New Plugin, search for **edonating**, Install Now, Activate. It's listed at
   [wordpress.org/plugins/edonating](https://wordpress.org/plugins/edonating/).
2. Or download `edonating.zip` from the [latest release](https://github.com/edonating/edonating-wordpress/releases/latest)
   and use Upload Plugin instead.
3. Edit a page, add the **edonating form** block, paste the form ID or its address, and publish.

To try it without a site of your own, [WordPress Playground](https://playground.wordpress.net/) runs WordPress in the
browser.

Only install the plugin from WordPress.org or this repository's releases. Copies from anywhere else aren't ours and may have been
changed.

Requires WordPress 6.3 or later and PHP 7.4 or later. Versions are tagged here (`v1.1.0`); see the
[releases](https://github.com/edonating/edonating-wordpress/releases) for what changed. Pushing a version tag publishes
that version to WordPress.org (`.github/workflows/release.yml`).

## Reporting problems

Bugs and questions: open an issue. Security problems: please don't open a public issue; see [SECURITY.md](SECURITY.md).

## Licence

GPL-2.0-or-later, like WordPress itself. See [LICENSE](LICENSE). edonating is a trading name of Fenquist Ltd, a
company registered in England and Wales (no. 17539985).
