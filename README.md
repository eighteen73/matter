# Matter

Blocks, sections, menus and site settings for eighteen73 WordPress builds.

Matter 1.0 is the shared foundation for Pulsar 6 sites. Clients edit **content**; layout, components and styling are developer-owned and version controlled:

- **Sections**: developer-built layout blocks with named slots for core content blocks.
- **UI blocks**: accordion, tabs, carousel, gallery, modal, drawer, collapsible and Gravity Forms, each configured by theme-defined variants rather than per-instance design controls.
- **Colour schemes**: one visual control instead of colour pickers.
- **Menus and panels**: Appearance › Menus rendered with interactive dropdown, accordion and drill-down menus, and a responsive off-canvas panel.
- **Site settings**: a config-driven settings page for site-wide content.

Matter ships behaviour and functional CSS. Presentational defaults are wrapped in `:where()`, so the theme styles everything with plain class selectors.

**Contents**

- Getting started: [Requirements](#requirements), [Installing](#installing)
- Theme set-up: [Breakpoints](#breakpoints), [Colour schemes](#colour-schemes), [Variants](#variants), [Allowed blocks](#allowed-blocks), [Theme icons](#theme-icons), [Site settings](#site-settings)
- Content: [Sections](#sections), [Blocks](#blocks), [Posts as carousels, accordions or tabs](#posts-as-carousels-accordions-or-tabs), [Loop items](#loop-items), [Core block extensions](#core-block-extensions)
- Navigation and archives: [Menus](#menus), [Panels](#panels), [Archives](#archives)
- Filtering: [Filters](#filters), [Live blocks](#live-blocks), [Prerendered loop items](#prerendered-loop-items)
- Styling and scripting: [CSS conventions](#css-conventions), [Without JavaScript](#without-javascript), [JavaScript API](#javascript-api)
- Reference: [CSS classes](#css-classes), [CSS variables](#css-variables), [Hooks](#hooks), [Integrations](#integrations), [Theme contract](#theme-contract), [Translation](#translation)
- [Development](#development)

## Requirements

- WordPress 7.1+ (from 7.1 beta 1: an alpha build of 7.1 may not have the icon registry Matter uses, so it is refused like an older version; betas, release candidates and later versions' alphas are fine)
- PHP 8.3+
- WooCommerce 11+, only for the WooCommerce integration (an older version switches it off, with a notice for users who can activate plugins)

On an older PHP or WordPress, Matter loads nothing and shows an admin notice. The check runs before anything else loads, and Matter's Composer package turns off Composer's platform check (`config.platform-check`), so that this notice appears instead of a fatal error from the autoloader.

**Who can do what.** Matter adds no roles. Editing content needs `edit_posts` (Contributors and up), and so do the editor's REST routes (`matter/v1/template-part`, `loop-items`, `query-display`). Archive entries and their picker (`matter/v1/archive-targets`) need an Editor (`edit_pages`). **Site details** and the megamenu fields in Appearance › Menus need `edit_theme_options` (`matter_settings_capability` changes the first): Administrators have it, Editors don't, unless the project gives it to them. `matter/v1/live` is public, and answers for the visitor asking.

## Installing

Matter is a must-use plugin, so it's always active and themes can rely on it without checking. Its Composer package type is `wordpress-muplugin`, which Bedrock-style installers put in `web/app/mu-plugins/matter/`:

```bash
composer require eighteen73/matter:^1.0
```

A must-use plugin in a subfolder needs a loader; Nebula's autoloader (`nebula-autoloader.php`) loads it.

**Unreleased versions.** The `release` branch is built (`build/` and `vendor/` are committed), so `composer require eighteen73/matter:dev-release` installs the latest built code before it's tagged. Other branches, `next` included, aren't built: a clone or `dev-next` needs `npm install && npm run build` (Node 26) before WordPress can use it.

### Upgrading from 0.x

1.0 is not compatible with 0.x content: blocks were merged, renamed or removed. Keep existing sites on 0.x (`"eighteen73/matter": "^0.7"` does not resolve to 1.0).

### Upgrading within 1.x

Updating Matter within 1.x (`^1.0`) doesn't break a theme or saved content: what the [theme contract](#theme-contract) lists stays as it is. A minor or patch release may:
- **add** blocks, options, hooks, classes, CSS variables and editor features (a new element or state class in existing markup, a new argument at the end of a hook);
- **fix bugs**, accessibility failures included, and change markup or the default skin to do it. The skin (everything in `:where()`) otherwise changes only in a major version, and every change to it, in any release, is listed under **Visual changes** in the [changelog](CHANGELOG.md): read that list when updating, as a theme that relies on the skin sees it;
- **change anything the contract doesn't list**: editor internals, PHP classes, script modules (`matter/inert`, `matter/focus-trap`), hooks that aren't in the [Hooks](#hooks) list, the carousel's `embla` and `reInit()`, and generated names such as `is-types-{hash}`.

It may not rename or remove anything the contract lists (a block, attribute, hook, function, class, variable or stored key a theme or content uses), change a hook's arguments or a stored format, or change saved content so that it needs migrating. Those wait for 2.0, with a changelog entry, and a migration command if saved content is affected.

## Breakpoints

Breakpoints are owned by the theme:

```php
add_filter( 'matter_breakpoints', fn() => [ 'sm' => '640px', 'md' => '768px', 'lg' => '1024px' ] );
```

`config/breakpoints.json` is the fallback. Widths may be in `px`, `em` or `rem` (or `0`) and keep their unit in the media queries, so an `em` breakpoint follows the visitor's text size; they're ordered by their size in px (an em is 16px), and equal widths keep the order given. Any other unit is ignored with a `_doing_it_wrong` notice. Use one unit for the whole map: mixing `px` with `em` or `rem` is unsupported and reported once with a `_doing_it_wrong` notice, because an `em` query follows the visitor's text size while a `px` one doesn't, so with a text size other than 16px the ranges overlap or leave gaps (`0` is fine beside any unit). A responsive value map (a menu's `type`) with no base entry starts at its first entry's value: `[ 'lg' => 'dropdown', 'xl' => 'accordion' ]` is a dropdown below `xl`, not nothing below `lg`.

## Colour schemes

Define schemes in the theme's `theme.json`. Every scheme sets the same roles, usually from the palette (palette colours can themselves be `color-mix()` of other palette colours):

```json
"custom": {
	"scheme": {
		"default": {
			"background": "var:preset|color|base",
			"background-surface": "var:preset|color|base-subtle",
			"background-fill": "var:preset|color|brand-primary",
			"text": "var:preset|color|contrast",
			"text-subtle": "var:preset|color|contrast-subtle",
			"text-heading": "var:preset|color|contrast",
			"text-link": "var:preset|color|brand-primary",
			"text-fill": "var:preset|color|base",
			"border": "var:preset|color|border",
			"border-strong": "var:preset|color|border-strong",
			"highlight": "var:preset|color|brand-secondary"
		},
		"brand": { "background": "var:preset|color|brand-primary", "…": "…" }
	}
}
```

| Role | For |
|---|---|
| `background` | The section's background. |
| `background-surface` | Things that sit on it and need to stand apart: cards, inputs, accordion panels. |
| `background-fill` | Strong solid fills: buttons, badges, the active tab. |
| `text` | Body text. |
| `text-subtle` | Secondary text: dates, captions, help text. |
| `text-heading` | Headings. |
| `text-link` | Links. |
| `text-fill` | Text and icons on `background-fill`. |
| `border` | Dividers and card outlines. |
| `border-strong` | Input borders and anything that must be seen (3:1 contrast). |
| `highlight` | Small accents: eyebrows, icons, active indicators. |

Slugs and the number of schemes are the theme's choice. The default is `default` if there is one, otherwise the first (`matter_default_scheme`); editors see each slug title-cased unless the scheme has a `label` (a string next to its roles, which isn't a colour and makes no variable) or `matter_scheme_labels` names it.

Matter outputs:
- `:root` with the default scheme;
- `.has-scheme-{slug}` rules mapping each role to `--scheme--{role}` (e.g. `--scheme--text-heading`), each read from WordPress's variable for it, `--wp--custom--scheme--{slug}--{role}`. A scheme the `matter_schemes` filter adds has no such variables, so its values (CSS, or `var:preset|color|slug` shorthand) are written out as they are, as is any role a filter changed.

**A scheme that doesn't exist** (a slug saved in content that the theme has since removed) adds no class, in the editor as on the front end, so the block inherits its parent's scheme. The same goes for a **variant that doesn't exist**: its `is-style-*` class stays in the markup, harmlessly, and the block gets the default variant's class (`is-style-default`).

A class can't change with the screen width, so for a wrapper whose scheme does (a header bar that's one scheme on phones and another from `lg`), set each `--scheme--{role}` variable from `--wp--custom--scheme--{slug}--{role}` in the theme's CSS inside a media query, as `.has-scheme-{slug}` does. Both names are part of the [theme contract](#theme-contract). (Pulsar has a `scheme()` mixin for this.)

Matter's own default styles use only `--scheme--background`, `--scheme--text` and `--scheme--border`, each with a fallback, so Matter works on a theme without schemes.

Blocks declaring `supports.matter.scheme` get a swatch control in the Styles tab, each swatch named under it (the scheme's `label`). Selecting the active scheme again inherits the surrounding scheme.

Filters: `matter_schemes` (always applied, whether or not theme.json defines schemes), `matter_default_scheme`, `matter_scheme_labels`.

## Variants

Variants are named presets that the theme defines. Editors pick one as a block style; it sets behaviour options, and the theme styles it via `.is-style-{slug}`.

```php
add_filter( 'matter_variants', fn( $variants ) => array_replace_recursive( $variants, [
	'matter/carousel' => [
		'cards'  => [ 'label' => 'Cards', 'slidesToScroll' => 'auto' ],
		'slides' => [ 'label' => 'Slideshow', 'loop' => true, 'autoplay' => 6, 'arrows' => false ],
	],
] ) );
```

Carousel options: `loop`, `align` (start/center/end), `slidesToScroll` (number or `auto`), `autoplay` (seconds per slide, 0 = off), `autoScroll` (a continuous scroll speed, e.g. `1` for a ticker of logos; 0 = off), `controls` and `thumbnailSize` (the thumbnails' image size, default `thumbnail`). Slides per view and the gap between slides are theme CSS settings (see [CSS variables](#carousel)):

```scss
.wp-block-matter-carousel.is-style-cards {
	--carousel-gap: var(--wp--preset--spacing--lg);
	--carousel-per-view: 1;

	@media (--md) {
		--carousel-per-view: 3;
	}
}
```

**Controls** are groups of parts by position: `before` the slides, over them on the `stage`, or `after` them. Matter renders each group as `.wp-block-matter-carousel__controls.is-{position}` with its parts in order, and wires up their behaviour and accessibility; the theme's CSS places the group and each part (`.wp-block-matter-carousel__{part}`).

**Accessibility:** the carousel is a `role="region"` with `aria-roledescription="carousel"`, and its name (the block's label) is unique on the page: a second carousel or gallery given the same label is named "Label (2)", and so on. Each slide has `aria-roledescription="slide"` and a name ("1 of 5"), and is a `role="group"` where its element takes that role (`div`, `section`, `p`, `span`); an element that has a role of its own (`li` of a query's list, `article`, `figure`, `aside`) keeps it, and its list stays a list.

```php
'controls' => [ 'after' => [ 'prev', 'dots', 'next' ] ],                     // Matter's default
'controls' => [ 'stage' => [ 'prev', 'next' ] ],                              // arrows over the slides
'controls' => [ 'after' => [ 'prev', 'next', 'progress', 'play' ] ],          // a progress bar between buttons
'controls' => [ 'stage' => [ 'prev', 'next', 'expand' ], 'after' => [ 'thumbnails' ] ], // gallery with thumbnails
'controls' => [],                                                             // none (e.g. a ticker)
```

| Part | What it is |
|---|---|
| `prev`, `next` | Arrow buttons; disabled at the ends unless the carousel loops. |
| `dots` | One button per scroll position. The current dot has `aria-current`; each dot has `data-distance` (from the current dot), for shrinking far dots. |
| `progress` | A track (`__progress`) and bar (`__progress-bar`) scaled by `--carousel-progress`: how far through the carousel, so it's empty at the start. For a bar that steps, filling a part for each position from the first, scale it by position instead: `.wp-block-matter-carousel__progress-bar { transform: scaleX(calc((var(--carousel-index) + 1) / var(--carousel-count))); }`. |
| `timer` | The same, filling over each slide's autoplay time: runs while the carousel has `.is-timing` and `.is-playing`, over `--carousel-autoplay`. |
| `counter` | "2 / 6": `__counter-current`, `__counter-separator`, `__counter-total`. |
| `play` | Pause/play. Carousels that move by themselves (autoplay, autoScroll) always have one; it's added after the other controls if not placed. |
| `thumbnails` | A strip of the slides' images (image slides and galleries only) that go to their slide; the current one has `aria-current`. Scrolls when it overflows. |
| `expand` | Gallery only: opens the lightbox at the current image. |

The stage group covers the slides (`position: absolute; inset: 0`) with clickable parts; by default arrows sit at the sides and other parts at the bottom. Controls hide when everything fits (no `.is-scrollable`).

State for theme CSS, on the carousel: `--carousel-progress` (0–1), `--carousel-index` and `--carousel-count` (the current scroll position and how many), `--carousel-autoplay`, and the classes `is-playing`, `is-start`, `is-end`, `is-scrollable` and `is-timing`. Slides get `is-selected` (at the current position) and `is-in-view`.

Carousel slide types: a new carousel offers images, posts and products (with WooCommerce). `matter_carousel_slides` adds the theme's own slide blocks, and sets the variant each type starts as, unless the carousel already has a variant: a section's slot template can start its carousel in one (`[ "matter/carousel", { "className": "is-style-reel" } ]`), and choosing posts or slides keeps it. With slide types set, a carousel's slides are limited to them, images and queries. A slide block needs `matter/carousel` in its block.json `parent` if it has one.

A type meant for one section's carousel (a hero's features, say) lists that section in `within`: it's offered in, and allowed in, only carousels inside those blocks, so other carousels don't offer it.

```php
add_filter( 'matter_carousel_slides', fn() => [
	'pulsar/card'    => [ 'label' => 'Cards', 'variant' => 'cards' ],
	'pulsar/feature' => [ 'label' => 'Features', 'within' => [ 'pulsar/hero' ] ],
	'core/image'     => [ 'variant' => 'slides' ],
	'core/query'     => [ 'variant' => 'cards' ],
] );
```

Carousels of only images also take `aspectRatio`: the default crop, a slug from theme.json's `settings.dimensions.aspectRatios`, or `auto` for the images' own shape (default `auto`). Editors can choose another preset.

Gallery options: `imageSize` (a registered image size), `columns` (column counts editors can choose, default `[ 2, 3, 4 ]`; `[]` hides the control so theme CSS sets the columns), `defaultColumns` (default `3`) and `aspectRatio` (as above, default `square`). The grid shows the chosen columns where there's room and fewer where images would be narrower than `--gallery-min-width` (default `10rem`); `--gallery-gap` sets the gap. Images are cropped with `--image-aspect-ratio`. The gallery's carousel layout reads its `matter/gallery` variant's options (falling back to the carousel defaults). It uses the carousel's markup and Matter's carousel stylesheet, but isn't a `matter/carousel` block, so a theme's own carousel stylesheet loaded per block (`wp_enqueue_block_style( 'matter/carousel', … )`) doesn't load with it: make the theme's gallery stylesheet depend on it.

Tabs options: `dropdownBelow`, the breakpoint below which tabs set to "Show as a dropdown on smaller screens" switch to the dropdown (default `md`). Set it to `false` to do the switch in theme CSS instead: below your breakpoint, `.wp-block-matter-tabs.has-dropdown` shows its `__toggle` button and turns `__nav > __list` into a menu, open when the block has `.is-menu-open`. `Eighteen73\Matter\Blocks\Tabs::dropdown_css( $scope, $media )` returns the rules Matter uses, to output for your own scope and media query. The dropdown's menu is the same `__list` and `__tab` elements, so a variant's tab list styles (gaps, borders, tab shapes) apply to the menu too; limit them to the widths where the dropdown isn't shown (from `dropdownBelow`'s breakpoint) if the menu should keep Matter's look.

## Allowed blocks

The theme lists the blocks content editors can add, and Matter enforces the list in the post editor. Templates are developer-owned and the Site Editor keeps every block. Entries ending in `/*` allow a whole namespace; an empty list leaves the editor unrestricted. A list set earlier by other code still applies (the two are intersected).

```php
add_filter( 'matter_allowed_blocks', fn( $blocks ) => [ ...$blocks, 'core/heading', 'core/paragraph', 'pulsar/*', 'matter/*' ] );
```

A block a section's slot allows (`allowedBlocks`) doesn't need to be on the list. If it isn't, it's allowed only in the sections that name it: the editor sets those sections as its `ancestor`, so the inserter offers it inside them (in the slots that allow it) and not at the top level of a page. E.g. core's Icon block for card icons, without offering icons anywhere else.

## Theme icons

The theme's SVGs in `assets/svg/icons/` (a child theme's override the parent's) are registered as an icon collection, so editors can choose them for button and tab icons. The collection is named after the theme's namespace (`matter_theme_namespaces`, see [Loop items](#loop-items)); icon names are saved in content (`pulsar/arrow-right`), so a theme whose folder may change should name its namespace. The label, and the collection itself, can be set too:

```php
add_filter( 'matter_icon_theme_collection', fn( $icons ) => [ ...$icons, 'label' => 'Theme icons' ] );
```

`directories` changes the folders.

The icons are registered on `init`, on every request, so core's Icon block and `wp_get_icon()` find them too. WordPress cleans each SVG as it registers it: only `svg`, `path` and `polygon` elements survive, with a handful of attributes (`class`, `viewBox`, `width`, `height`, `fill`, `fill-rule`, `d`, `points`, `transform`), so draw icons as filled paths (outline strokes, circles, rectangles, groups, gradients and `style` are dropped). An icon has no size or colour of its own: Matter renders the SVG with its own `width` and `height`, and the theme sets size and colour in CSS (`.wp-block-button__icon`, `.wp-block-matter-tabs__icon`, with `fill: currentColor`).

## Site settings

The theme declares fields, and Matter adds a **Site details** page under Appearance. The page needs `edit_theme_options` (filter: `matter_settings_capability`).

```php
add_filter( 'matter_settings_fields', fn() => [
	'contact' => [
		'title'  => 'Contact details',
		'fields' => [
			'phone' => [ 'type' => 'tel', 'label' => 'Phone' ],
		],
	],
] );
```

**Field types:**
- `text`, `textarea`, `email`, `url`, `tel`. A `url` field takes an address as people copy it (`instagram.com/name`) and adds `https://`; a relative address (starting `/`, `#` or `?`, or a word or path with no dot in its first segment, such as `contact-us`, or one starting `./` or `../`) is kept as it is. A stored value is cleaned again when it is bound, so a relative path can't become another site's address (`/<tab>/evil.com`). A `number` field must be a finite number (saving anything else shows an error on the page). Saving leaves out nothing it isn't sent: a field missing from a REST save keeps its stored value, and `Matter\setting()` treats a media field with no image as empty.
- `number`, `toggle`
- `select` (with `options`)
- `media` (attachment ID)
- `repeater` (with `fields`)

**Reading values:**
- In PHP: `Eighteen73\Matter\setting( 'contact.phone' )`. The value is as stored, **not escaped** (a `textarea` keeps its line breaks and any characters typed): escape it where you print it (`esc_html()`, `esc_url()`, `esc_attr()`). An unknown path, or an empty value, gives the default you pass.
- In blocks: bind with the `matter/setting` source, `"args": { "key": "contact.phone" }`. Bound values are escaped for you (a `textarea` keeps its line breaks), and an unknown key, or a repeater, gives nothing, so the block keeps its own content. Email and telephone values bound to a `url` attribute become `mailto:`/`tel:` links, and a `url` field is made safe (relative addresses stay relative).

Hooks:
- `matter_settings_page_title`: the page and menu title (default "Site details").
- `matter_settings_parent`: the admin menu it sits under (default `themes.php`, Appearance; empty for a top-level item).
- `matter_settings_saved`: fires after saving.

## Sections

A section is a dynamic block whose `block.json` declares slots. Matter registers it in the editor, so it needs no `edit.js`:

```json
{
	"name": "pulsar/hero",
	"title": "Hero",
	"category": "sections",
	"supports": {
		"matter": {
			"scheme": true,
			"align": "full",
			"tagName": "section",
			"slots": {
				"content": {
					"allowedBlocks": [ "core/heading", "core/paragraph", "core/buttons" ],
					"template": [ [ "core/heading", { "level": 1 } ], [ "core/paragraph" ] ]
				},
				"media": {
					"allowedBlocks": [ "core/image" ],
					"template": [ [ "core/image" ] ],
					"templateLock": "all"
				}
			}
		}
	}
}
```

**In the inserter** a section is previewed from its slots' templates, unless its `block.json` has its own `example`: placeholders become the text ("Page heading"), images a grey picture, and a section in a template (a card in Cards) is filled from its own slots. Write placeholders that read as a preview. Modals, drawers and collapsibles are previewed the same way, shown open; Matter's other blocks have sample content, and posts, products and terms displays preview a few items.

**In List View** a section is named after its first heading ("Showcase: The perfect backdrop…"), unless the client has renamed it, and its slots after their names (`media-end` is "Media end").

**Adding items.** A slot that allows one block type, not a core one (Cards' items), gets "Add {item}" ("Add card") on the toolbar of its section, the slot, and each item and anything in it, so it's to hand wherever the client is editing. Tabs ("Add tab"), accordions ("Add item"), carousels ("Add slide") and galleries ("Edit images") work the same way. The nearest list wins, and a slot that's locked, or allows several block types, gets none. The new item is a blank copy of the one being edited, placed after it (from the section or the list itself, of the last item, at the end): the same style, scheme and settings, and the same blocks inside with their settings (a heading's level, a placeholder), but no content. Content is what a block's attributes mark as such (`"role": "content"`), so mark your own blocks' text, links and media that way; an item's anchor, IDs and metadata aren't copied, and a list or row of buttons keeps one empty item.

**Markup.** The editor and the default renderer produce the same markup, so one stylesheet serves both:

```html
<section class="wp-block-pulsar-hero is-section alignfull has-scheme has-scheme-…">
	<div class="wp-block-pulsar-hero__inner">
		<div class="wp-block-matter-slot wp-block-pulsar-hero__content">…</div>
		<div class="wp-block-matter-slot wp-block-pulsar-hero__media">…</div>
	</div>
</section>
```

A slot that renders nothing is still output, with `is-empty`, so a layout can rely on it; in the editor, a slot with no blocks has it.

**In the editor** the classes are the same, but the editor adds its own wrappers and styles to them. Write section CSS that works in both:
- **Positioning.** The inner wrapper is also the editor's block list, which core positions; Matter resets that, so something placed against the section (an image behind the content) lines up as on the site. Every slot, and every block in it, is an editor block with `position: relative` (0,2,0): to place something against the section, position the slot itself (a section's slot rule, with two classes, wins), not a block inside it.
- **Outlines.** The editor draws a block's selected, highlighted and multi-selected outline on the block's own `::after` (`inset: 0`, 0,3,1), so decoration on a section's or card's `::after` jumps to cover the block while it's highlighted. Decorate `::before`, or the inner wrapper's or a slot's pseudo-elements.
- **Things behind the content.** A slot behind the content (`z-index: -1`) is under the content's slot in the editor too, so clicks never reach it, and an empty one's placeholder or appender can't be used. Give the slots in front `pointer-events: none` and their blocks `auto`, and keep an empty slot (`.is-empty`, or `:not(:has(img))` for an image slot whose image isn't chosen yet) in the flow, where the client can fill it.

**Custom `render.php`.** Use one only when the markup needs to differ (e.g. conditional slots), and keep the same classes:

```php
$slots = Eighteen73\Matter\slots( $content, $block );
?>
<section <?php echo get_block_wrapper_attributes(); ?>>
	<div class="wp-block-pulsar-hero__inner">
		<div class="wp-block-matter-slot wp-block-pulsar-hero__content"><?php echo $slots['content']; ?></div>
	</div>
</section>
```

**Supports options:**
- `scheme`: adds the colour scheme control.
- `align: "full"`: full-width band (`alignfull`).
- `tagName`: element for the default renderer (`section` by default). It is the section's choice, and a custom `render.php` may use another, so theme CSS should select the block's class (`.wp-block-pulsar-hero`), not `section.…`.
- `link`: the whole block can link somewhere, set from a link button on its toolbar (e.g. a card), saved in the block's `matterLink` attribute (`{ url, opensInNewTab }`). On the front end its first heading becomes the link, stretched over the block, so the link is named by the heading; links and buttons inside stay clickable (they get `position: relative; z-index: 2` at zero specificity: a theme positioning its own, such as a wishlist button in a corner, keeps a `z-index` above 1). Without a heading, a visually hidden link is added, named after the block's first paragraph (shortened) or first image description, else "Read more" (`matter_link_label` filter). A link that opens in a new tab says so: the hidden link has it in its name, and a heading link is described by a `<span class="matter-link__cue" hidden>` right after the heading (`aria-describedby`), so the heading's own text stays clean. The cue stays hidden whatever a theme's rules for `span` or `> *` say (`:where(.matter-link__cue[hidden]){display:none!important}`), but it is an element of the block, so a theme's `:last-child` or `:nth-child` rules on the block's children count it (it follows the heading, and is the block's last child when the heading is). The block gets `has-link` and the link `matter-link`, for hover and focus styles. Works with a custom `render.php` too.
- `slots`: per slot (named with letters, numbers, hyphens and underscores only: another name is reported as incorrect usage when the block registers, and never matches its content), `allowedBlocks`, `template`, `templateLock`, `previously` (old names, for a renamed slot) and `alignments`.
  - `allowedBlocks` limits what the editor offers in the slot, and nothing else: content already saved, a pattern or template inserted into it, or a post written through the REST API isn't filtered on the server.
  - `alignments` lists the alignments blocks in the slot offer on their toolbar, for blocks that support them, e.g. `[ "wide", "full" ]` (a carousel, gallery, tabs, accordion, image or video wider than the text around it). Without it they offer left, centre and right. The theme styles them in the slot (`.wp-block-{section}__{slot} > .alignwide`); a slot isn't a WordPress layout, so core's alignment styles don't apply.

**Variants.** A section's variants are block styles, `styles` in its `block.json` (or `register_block_style()` in PHP), styled as `.is-style-{name}`. Don't register a variant only in JavaScript (`registerBlockStyle`). The server doesn't know about it, so the front end treats it as a variant that no longer exists and adds the default's class as well:

```json
"styles": [
	{ "name": "default", "label": "Image first", "isDefault": true },
	{ "name": "image-last", "label": "Image last" }
]
```

The default (`isDefault`) gets its class too, `is-style-default`, on the front end and in the editor, though core saves no class for it (it also gets it when the saved variant is no longer registered), so the default's own styles don't have to exclude every other variant. A variant changes CSS only: every variant has the same slots, with the same templates and locks. A layout that needs different slots (two images where the others have one) is a separate section.

**Updating sections.** Markup and CSS changes reach every instance immediately. Slots are matched by **name**, in the editor and on the front end, so make `render.php` cope with an empty slot, and:
- **Add or reorder** slots anywhere in `block.json`. Existing instances get a new slot (filled from its `template`) the next time they're edited.
- **Rename** a slot by listing its old name: `"image": { "previously": [ "media" ] }`. Content saved under the old name shows in the slot at once, and moves to the new name when the page is next edited and saved.
- **Remove** a slot and its content stops showing on the site. The editor keeps the content, marked as no longer shown, so the client can move it into another slot or remove it.

An unlocked slot is filled from its `template` when it's created; if the client empties it, it stays empty. A slot with `templateLock` keeps its template's blocks. What a locked slot does when its template changes after content was saved: a block the template **adds** is added to existing content the next time it is edited; but a template that would replace a saved block with one of another type (or a saved block's inner blocks with fewer) is not applied, so saved blocks are never overwritten. The slot keeps what was saved, and the new template applies to new sections.

**Locking a slot.** Use `"all"` to fix a slot's blocks (exactly one image, say) or `"insert"` to fix their number but allow reordering. Both leave the blocks' own settings in place. Avoid `"contentOnly"`: core then hides the blocks' settings (an image's focal point, its menu) behind an "Edit pattern" button that clients don't find, and the slot's `allowedBlocks` already limits what goes in.

## Blocks

| Block | Purpose | Editor options |
| --- | --- | --- |
| `matter/accordion` › `matter/accordion-item` | Expandable items written in the editor. An accordion of posts is a Query Loop shown as one ("Posts accordion", see [Posts as carousels, accordions or tabs](#posts-as-carousels-accordions-or-tabs)). | Heading level, one open at a time, open first, FAQ schema (JSON-LD). Item: open by default. |
| `matter/tabs` › `matter/tab` | Tabbed content written in the editor. Tabs of posts are a Query Loop shown as tabs ("Posts tabs"). | Name, link to tabs (updates the URL hash), horizontal/vertical, show as a dropdown on smaller screens (a button showing the current tab's icon and name opens the tab list; the theme sets where, see Variants). Tab: icon, chosen from the icon library on the block toolbar. Backspace in an empty tab name, or "Delete tab" in the block's options menu, removes a tab. |
| `matter/carousel` | Each inner block is a slide. A carousel of posts, products or terms is a Query Loop, Product Collection or Terms Query shown as one ("Posts carousel", "Products carousel", "Terms carousel"). A new carousel asks what the slides will be: images (chosen in the media library), the theme's slide types (see [Variants](#variants)), posts, products or terms. Live in the editor (arrows, dots and real slide widths; no dragging); "Add slide" adds a blank copy of the slide being edited after it, or of the last slide at the end (see "Adding items" under [Sections](#sections)). When every slide is an image, "Edit images" manages them in the media library's gallery mode instead. Both toolbar buttons also show on the toolbar of each slide and anything in it. Posts, products and terms: see [Posts as carousels, accordions or tabs](#posts-as-carousels-accordions-or-tabs). | Name; aspect ratio when every slide is an image. Behaviour comes from the chosen variant. |
| `matter/gallery` | `core/image` blocks in a grid or carousel, with a lightbox. Every image is cropped to one aspect ratio and uses the variant's image size (`imageSize`), so images always match. "Edit images" opens the media library's gallery mode (add, remove, reorder), like core's Gallery; each image stays an editable `core/image`, and its toolbar keeps the "Edit images" button. | Layout (grid/carousel), columns (the theme's choices; fewer show where there's less room), images to show (in whole rows of the columns; at any width the grid shows full rows, and the rest open from "View all N images"), aspect ratio (theme.json presets, or the images' own), show captions, and their style (Toggle: behind an info button; Overlay: over the image, in the lightbox too, by the same rule; each image's own caption, else its media library caption, also shown in the lightbox), lightbox on/off, name. In the lightbox, the arrow keys step between images, Home and End go to the first and last, and Escape closes it. |
| `matter/modal` | An optional trigger area plus content shown in a dialog. | ID, name, can be closed, group, open automatically (load, scroll, URL parameter), stay closed for N days. |
| `matter/drawer` | An optional trigger area plus content that slides in from the start or end of the line (the left or right in left-to-right languages; `.is-position-start`, `.is-position-end`). | ID, name, can be closed, open automatically, side. |
| `matter/collapsible` | An optional trigger area plus content hidden in place until revealed. | ID. |
| `matter/gravity-form` | A Gravity Forms form. | Form, title, description, AJAX, tabindex, field values. |
| `matter/slot` | A named content area inside a section (added automatically). | None. |
| `matter/loop-item` | The theme's design for the current item in a loop (Query Loop, Product Collection, Terms Query, or a carousel's posts or terms). Not in the inserter: templates and carousels add it. See [Loop items](#loop-items). | None. |
| `matter/template-part` | A PHP file from the theme's `template-parts/` folder, e.g. `<!-- wp:matter/template-part {"slug":"header"} /-->` in a block template. The slug is the file's path there without `.php`; only files with a `Title:` header render (a slug that isn't listed, and anything in `megamenu/`, renders nothing, and the editor says the part couldn't be shown). The part gets its `slug` and the block's context (`postId`, `postType`, `queryId`) as `$args`; other attributes aren't passed, as anyone who can edit content could set them. Not in the inserter: developers place it in templates. The Site Editor previews the part with the stylesheets its render enqueues (e.g. a menu's or panel's), so it looks as on the front end. WooCommerce's mini-cart renders nothing in the editor. | Template part (files with a `Title:` header; filter with `matter_template_parts`). |

**Opening overlays.**
- The block's **trigger area** opens it: the first link or button inside (a button block without a link works), or the whole area when it has neither.
- Any link to `#id` on the same page (same address and query; a link to another page ending in `#id` just goes there), or element with `aria-controls="id"`, anywhere on the page also opens it. One click listener serves the page, so triggers added later (live filter results, a lazy-loaded section) work; a click with a modifier key or a button other than the primary one is left to the browser. Matter adds `aria-controls`, `aria-expanded` and `aria-haspopup` to the triggers present when the overlay starts, and to later ones the next time the overlay opens or closes. So does the address changing to `#id` after the page loads.
- **Where it sits:** a modal or drawer inside an inactive tab, a closed accordion item, a closed collapsible or another closed dialog opens those first, then itself. If it still can't be seen (e.g. the theme hides its container), it isn't opened, and a console warning says why.
- **Query Loops:** an overlay inside a post template gets one instance per post, with the ID `{id}-{postId}`. Modals in a Query Loop are grouped automatically.
- **Groups:** modals with the same group get previous/next buttons and an "n / N" position, cycling in page order.
- **URL parameters** open an overlay even after it was dismissed (they're asked for, e.g. a campaign link); dismissals stop the automatic opens on load and on scroll.
- **Moving between grouped modals** keeps the backdrop: the current modal goes at once and the next fades in from the side it comes from.
- **Can be closed** (modal, drawer): when off, there's no close button and Escape and backdrop clicks do nothing (e.g. an age gate): the dialog has `closedby="none"`, and reopens if the browser closes it anyway. A link to its `#id` inside it closes it, and an automatic open stays dismissed for the configured number of days.
- **Backdrop clicks** close a modal or drawer only when pressed on the backdrop, not when a drag (e.g. selecting text) ends there.
- **Focus return:** closing a modal or drawer gives focus back to the control that opened it (a click, Enter or a script: the trigger is remembered, as a click doesn't focus a button or link in Safari, so the browser has nothing to return to). If the trigger has gone, the first visible control that opens it takes focus.
- **Scroll lock:** while a modal or drawer is open, `<html>` has `has-overlay-open` and the page doesn't scroll.
- **Closing animates in every browser:** a closing modal, drawer or gallery lightbox stays open with `is-closing` while its transitions run, then closes (up to a second). Style a theme's exit on `[open].is-closing` (e.g. `.wp-block-matter-modal[open].is-closing { opacity: 0; }`); the entry uses `@starting-style`. Without a transition (reduced motion) it closes at once, and reopening while closing cancels it.

**In the editor**, the canvas shows what the front end shows.
- **Closed:** only the trigger area shows (when "Trigger on the page" is on). An overlay without a trigger takes no space.
- **Open:** an overlay opens while it, or anything in its content, is selected, and closes when the selection moves on (or its close button or backdrop is clicked). A modal or drawer opens as it does on the front end, with the same markup: the block is the `-host`, so its trigger area stays in the page, and the content sits in a dialog element (with the dialog's class and `open` attribute) shown as a popover in the top layer, so the theme's dialog styles, `::backdrop` and transitions all apply. Grouped modals show their previous/next buttons, which open the group's other modals. A collapsible opens in place, including while its trigger is selected.
- **Overlays sidebar** (top bar): lists the modals and drawers being edited, with their name (or first heading, or trigger text), `#id` and how they open automatically. Click one to open it, or add a modal or drawer (added at the end of the content, where it sits doesn't matter). Collapsibles sit in the page, so aren't listed.
- **IDs:** a new overlay gets an ID; a copy (duplicated or pasted) gets a new one. The ID field applies when it loses focus, and refuses an empty ID or one another block has, so editing one overlay's ID never changes another's.
- **Linking:** link search suggests the page's overlays by name. A button block (or other block with a link setting) linking to one gets **Edit modal** / **Edit drawer** / **Edit collapsible** on its toolbar, as does a block in a modal's or drawer's trigger area. Links within text don't.

Scripting: `matter.overlay( id )` and the `matter/overlay` store; see [JavaScript API](#javascript-api).

**Links to tabs and accordion items.** A tabs or accordion block (and a posts display) gets an ID of its own when it's added (e.g. `tabs-x7k2p`, in `matterId`, so the HTML anchor field stays the client's and the list view doesn't show it), so its items keep their IDs: `#{id}-2` is the second. An HTML anchor set under Advanced replaces it. In posts tabs and accordions, an item is named after its post, `#{id}-post-{postId}`, so links survive new posts. A link to an item, or to anything inside one, opens it (and any tab or item it's nested in), on load and when the address's `#hash` changes. An untitled item shows its post's title only in a Query Loop. An accordion item or tab whose content renders nothing to show (no text, media or form controls, e.g. a product's specifications when it has none) isn't output; a skipped tab is left out of the tab list too.

**IDs are unique on a page.** The same block can render twice (a synced pattern used twice, a template part in two places). The first keeps its ID; later ones get `-2`, `-3` (tabs, accordions, overlays, menus and panels, a carousel's or gallery's HTML anchor, and their items' IDs), so `aria-controls` and links never point at the wrong copy. Only a saved ID (`matterId`, `overlayId`, an HTML anchor) is stable: a repeat's suffix depends on render order, and a modal without a saved ID has a generated one, so it can't be linked to and its "remember dismissal" is off. A saved overlay ID is cleaned as the editor cleans it (lowercase, letters, numbers, hyphens and underscores), so links to it must be lowercase too: `#promo`, not `#Promo`; a URL parameter trigger's name is matched in any case. A menu's items are `{menu ID}-item-{menu item ID}`. A tabs or accordion block with nothing to show outputs nothing. Each page starts with no IDs claimed (block themes: just before the template renders; each item of a REST collection counts as a page of its own). A classic theme whose plugin renders block content in `wp_head` can see its body IDs suffixed. IDs the Filters blocks output are not claimed this way.

Opt out of a block with the `matter_register_block` filter (see [Hooks](#hooks)): `add_filter( 'matter_register_block', fn( $register, $name ) => 'matter/tabs' === $name ? false : $register, 10, 2 );`.

## Posts as carousels, accordions or tabs

In the inserter, the posts displays are also found by the names of the site's post types ("faq" finds Posts accordion). A new one (or a carousel whose slides are posts) first asks what it lists: posts, pages or another viewable post type (not media, archives or products). A site with only one gets it without asking. Posts accordions and tabs start at 100 items per page (core's most), since nothing pages through them; carousels at 9.

A carousel, accordion or tabs of posts is the Query Loop itself (for carousels, also a Product Collection or a Terms Query): one block, one row in List View, with WordPress's own query controls. A `matterDisplay` attribute makes the query that block: `type` (`carousel`, `accordion` or `tabs`), `style` (the block's variant), `scheme`, and the block's own settings (a carousel's `label`; an accordion's `headingLevel`, `autoclose`, `openFirst`, `faqSchema`; tabs' `label`, `orientation`, `deepLink`, `dropdown`).

- **Front end:** the query's output is rendered inside the block (`Blocks\QueryDisplay`), so its markup, script, styles (Matter's and the theme's) and colour scheme apply as for the block itself. The query's alignment moves to the block. Accordion and tabs items are the post template's `matter/accordion-item` or `matter/tab` (titled with the post's title) holding the theme's [loop item](#loop-items) for that block; the query counts as their accordion or tabs (`Blocks\Instances`), so open first, FAQ schema, the heading level and the tab list work as usual. The post template's list is marked `role="presentation"`.
- **Items:** fixed per type. A carousel's slides are the theme's [loop items](#loop-items). They can't be selected, edited or added to.
- **Editor:** the sidebar has the block's panel (**Carousel**, **Accordion** or **Tabs**: style, colour scheme and the block's own settings, the same controls as the block) above WordPress's or WooCommerce's controls, trimmed to suit:
  - Posts: "Posts carousel", "Posts accordion" and "Posts tabs" Query Loop variations (`namespace`: `matter/carousel-posts`, `matter/accordion-posts`, `matter/tabs-posts`), allowing post type, number of items, order, sticky posts, taxonomies, author, keyword and "exclude current".
  - Products (carousels only, from the [WooCommerce integration](#integrations)): a "Products carousel" Product Collection collection (`collection: matter/product-collection/carousel`, registered with WooCommerce's `__experimentalRegisterProductCollection`) hiding pagination, offset, "inherit from template" and filterable, with no "Choose collection". WooCommerce's Layout and Width settings can't be hidden that way, so the editor stylesheet hides them.
  - Terms (carousels only): a "Terms carousel" Terms Query variation (`matter/carousel-terms`, matched by its `matterDisplay`, as a Terms Query has no `namespace`), with core's own controls: taxonomy, order, empty terms, nested terms, chosen terms and "inherit" (a term archive's child terms). Its term template holds the loop item, so each slide is the theme's [term loop item](#loop-items). E.g. "Shop by category": a Terms carousel of Product categories, with the chosen categories.
  - A carousel is a live carousel around the query. An accordion or tabs is the server's rendering, as on the front end (`POST matter/v1/query-display`, with the styles it enqueued), refreshed as its settings change; items open and tabs switch when clicked, and links don't navigate.
- **Inserting:** a carousel's picker offers posts, products and terms, which replace the carousel block with the query. In the post editor the three posts variations, "Products carousel" and "Terms carousel" replace the plain Query Loop, Product Collection (and WooCommerce's other collections) and Terms Query in the inserter; the Site Editor keeps those for templates.
- Wherever the theme allows `matter/carousel`, `matter/accordion` or `matter/tabs` (in its allowed blocks, or a section slot's `allowedBlocks`), Matter also allows the query blocks they use (for a carousel, `core/query`, `woocommerce/product-collection` and `core/terms-query`), so they can be inserted, duplicated, pasted and moved. The theme's lists don't name them.
- If Matter's handling ever stops, the live site shows the query as a normal list. Saving the page in the editor then drops `matterDisplay`, and it stays a list.

**Writing one by hand** (a pattern, a template or test content): this is a products carousel as the editor saves it. WooCommerce replaces a Product Collection's whole `query` with what's saved, so keep every key; change `perPage`, the order, `taxQuery` or `woocommerceHandPickedProducts` to choose the products, and `matterDisplay` for the variant (`style`), `scheme` and `label`.

```html
<!-- wp:woocommerce/product-collection {"query":{"perPage":9,"pages":0,"offset":0,"postType":"product","order":"desc","orderBy":"date","search":"","exclude":[],"inherit":false,"taxQuery":{},"isProductCollectionBlock":true,"featured":false,"woocommerceOnSale":false,"woocommerceAttributes":[],"woocommerceHandPickedProducts":[],"filterable":false,"relatedBy":{"categories":true,"tags":true}},"tagName":"div","collection":"matter/product-collection/carousel","hideControls":["inherit","filterable","offset","max-pages-to-show","default-order","related-by"],"displayLayout":{"type":"list"},"dimensions":{"widthType":"fill"},"queryContextIncludes":["collection"],"forcePageReload":false,"matterDisplay":{"type":"carousel","style":"cards","label":"Our favourites"}} -->
<div class="wp-block-woocommerce-product-collection"><!-- wp:woocommerce/product-template --><!-- wp:matter/loop-item /--><!-- /wp:woocommerce/product-template --></div>
<!-- /wp:woocommerce/product-collection -->
```

A posts carousel, accordion or tabs is a `core/query` with the variation's `namespace`, its `matterDisplay`, and a `core/post-template` holding what [`ITEMS`](src/query-display/templates.js) lists for that type (a carousel: `matter/loop-item`; an accordion: `matter/accordion-item` around one; tabs: `matter/tab` around one).

## Loop items

Every loop shows the same design for a post type: the shop, a category, related products and a carousel of products all use one loop item, and changing it changes them all, including carousels already placed in content.

- The theme registers a pattern per post type, `{namespace}/loop-item-{post_type}` (e.g. `pulsar/loop-item-product`), and `{namespace}/loop-item` for any other post type. Give the patterns `Inserter: false` so they stay out of the Patterns panel.
- `{namespace}` is the theme's folder name (a child theme's, then its parent's), unless the theme names it, so renaming the folder doesn't break anything: `add_filter( 'matter_theme_namespaces', fn() => 'pulsar' );`. It's also the theme's icon collection.
- **In a carousel, accordion or tabs of posts** ([above](#posts-as-carousels-accordions-or-tabs)) the block can have its own patterns, named after it. The first that exists is used, most specific first, like WordPress's template hierarchy (child theme first at each step):

  | In | Patterns, in order |
  | --- | --- |
  | A loop (no block) | `loop-item-{post_type}`, `loop-item` |
  | Carousel | `loop-item-{post_type}-carousel`, `loop-item-{post_type}`, `loop-item-carousel`, `loop-item` |
  | Accordion | `loop-item-{post_type}-accordion`, `loop-item-accordion`, else the item's excerpt |
  | Tabs | `loop-item-{post_type}-tabs`, `loop-item-tabs`, else the item's excerpt |

  A carousel's slides keep the post type's design before a general carousel one (a product carousel shows prices). An accordion's or tabs' don't fall back to the post type's design: the post's title is already the heading or tab, so their patterns are just what's under it (e.g. an FAQ post type's `loop-item-faq-accordion.php` shows the whole answer).

  **In a variant** other than the block's default, a pattern for the variant comes before each of the block's: `loop-item-{post_type}-carousel-{variant}` before `loop-item-{post_type}-carousel`, and `loop-item-carousel-{variant}` before `loop-item-carousel`. So a "Case studies" carousel variant can have its own slide (`loop-item-carousel-case-studies`) while other carousels keep theirs. The post type's design still comes first: with a `loop-item-post-carousel`, posts in that variant need `loop-item-post-carousel-case-studies`.
- The block and variant come from the query the loop item is in, not from the content, so a new pattern applies to blocks already placed. Override the choice with the `matter_loop_item_pattern` filter (`$slug`, `$post_type`, `$block`, `$variant`). `$block` is the block's type (`carousel`, `accordion`, `tabs`, or empty in a plain loop), and `$variant` its variant (empty for the default).
- A loop's post template contains just `<!-- wp:matter/loop-item /-->`. Matter renders the pattern with the item's block context and sets the global post, so post, product and term blocks inside it show that item.
- In the editor the loop item is a server-rendered preview of the real thing, and it can't be selected: clicks go to the loop or carousel around it. Items that load together (a carousel's or an archive's) share one request to `matter/v1/loop-items`, which renders only items the user can read. List View and the breadcrumb name it after the post type ("Product", "Post").
- Without a pattern, the block falls back to a link to the item.
- **Terms** (in a Terms Query's term template, e.g. "Shop by category" on a product page) have their own patterns: `{namespace}/loop-item-term-{taxonomy}` (e.g. `pulsar/loop-item-term-product_cat`), then `{namespace}/loop-item-term`. They never use the post patterns; without one, the item is a link to the term (its name). A Terms Query can only be shown as a carousel:

  | In | Patterns, in order |
  | --- | --- |
  | A Terms Query (no block) | `loop-item-term-{taxonomy}`, `loop-item-term` |
  | Carousel | `loop-item-term-{taxonomy}-carousel`, `loop-item-term-{taxonomy}`, `loop-item-term-carousel`, `loop-item-term` (in a variant, the `-carousel-{variant}` ones first, as for posts) |

  The pattern renders with the term's block context, `termId` and `taxonomy`, as core's term blocks (Term Name, Term Description, Term Count) read it. Inside a term template `termId` wins over `postId` (the page's there); a Query Loop inside a term's pattern lists posts as usual (the innermost loop decides). Only terms of public (viewable) taxonomies render. Override the choice with `matter_loop_item_term_pattern` (`$slug`, `$taxonomy`, `$block`, `$variant`). The editor previews terms through `matter/v1/loop-items/terms`, and List View names the item after the taxonomy ("Category").
- Differences between loops (e.g. no add-to-basket button in related products) belong in CSS on the loop, not in a second pattern.

The theme's pattern files are cached when `WP_DEVELOPMENT_MODE` isn't `theme`; clear the cache after adding a new loop item pattern (`wp eval 'wp_get_theme()->delete_pattern_cache();'`).

### When loop items change

A list's loop items can change without a page load: a filter, pagination, Back, or a results provider's HTML (Seek). Scripts that add to items (review stars, tracking, a quick view) set them up on load, so they also need to know when that happens. `matter-loop-items-update` bubbles from the list (the `<ul>` around the items) once per change, from Matter's `matter/loop-items` module, which every loop item loads:

| `detail` | |
| --- | --- |
| `items` | The list's loop items now (`.wp-block-matter-loop-item`), in order. An item's position is its index here, plus the page's offset. |
| `added` | Those new to the page (or moved), to set up. The router keeps items that were already showing, so this can be fewer than `items`. |
| `filled` | A promise that settles once the items' [live blocks](#live-blocks) (prices) are filled: `true`, or `false` if they weren't after 10 seconds. |

It's sent when items are only removed, too (`added` empty), as positions change. Items already in the page when it loads don't send it: set them up on load as before.

```js
document.addEventListener( 'matter-loop-items-update', ( event ) => {
	event.detail.added.forEach( setUpStars );

	event.detail.filled.then( () => reportImpressions( event.detail.items ) );
} );
```

Anything a script adds should go inside the loop item, not beside it in the list item: a results provider (Seek) shows items from their stored copies and won't build a list whose items hold anything else.

## Core block extensions

- **Button icon.** An icon from the icon registry on `core/button` (attribute `matterIcon`), rendered as `.wp-block-button__icon` inside a `.has-icon` link. Chosen from a library modal like core's Icon block. Limit the collections offered (for button and tab icons) with `matter_icon_collections`.
- **Buttons without a link.** In the editor, a `core/button` with text but no link (or only `#`) is outlined and tagged "No link" (`.matter-has-hint`: an outline in the admin colour, its `data-matter-hint` in the block's corner; archive content and the archive list are marked the same way). Form buttons (`tagName: button`) and links from a binding aren't marked. Editor only: the site is unchanged.
- **Focal point.** On `core/image`, using core's own `focalPoint` attribute, and on featured images (post meta `_thumbnail_focal_point`). Outputs `object-position` for cropped images. Core offers its focal point only for images with a scale set; Matter offers it on every image (sections crop images in CSS) and hides its own control where core's shows.
- **Image sizes.** Wide and full-width images (`core/image`, `core/post-featured-image`) get `sizes` from their alignment: `100vw` for full, the theme's `wideSize` for wide. Core writes it from the size chosen ("Large" is 1024px), so a full-width image was downloaded at 1024px and stretched. Lazy-loaded images still get core's `auto, ` first.

Matter also hides from the inserter the core blocks it replaces (gallery, accordion and tabs), and what its integrations replace (`gravityforms/form`). Add to the list with `matter_hidden_blocks`.

## Menus

Menus come from Appearance › Menus:

```php
Eighteen73\Matter\menu( [
	'location' => 'main',
	'type'     => [ 'drill-down', 'lg' => 'dropdown' ],
] );
```

**Arguments:**
- `location` or `menu`
- `type`: `dropdown`, `accordion` or `drill-down`, or a mobile-first breakpoint map. Each range gets that type's CSS through generated media queries, so the right layout shows before JavaScript loads.
- `opens_on`: `hover` or `click`. With `click`, a parent item's link is replaced by its toggle, and its submenu starts with a "View all" link to the parent page (always shown, whatever `view_all` says). With `hover`, a submenu closes 300ms after the pointer leaves; clicking the toggle of a submenu opened by hovering keeps it open.
- `orientation`: `horizontal` or `vertical`
- `depth`
- `label`
- `class`
- `id`
- `view_all`: show the drill-down "View all" link (click menus always show it)

Also available: `get_menu()` returns the HTML rather than echoing it.

**Megamenus.** On a top-level menu item in Appearance › Menus, tick "Display submenu as a megamenu" (and choose its width). Its second-level items become column headings (use `#` links) and third-level items the links under them. Matter lays out the columns; the theme styles them, e.g.:

```scss
// Column headings (second-level items) and their links.
.is-megamenu .is-column > .matter-menu__link {
	font-size: var(--wp--preset--font-size--sm);
	text-transform: uppercase;
}

.matter-menu__column-items {
	display: flex;
	flex-direction: column;
	gap: var(--wp--preset--spacing--xs);
}
```

Without JavaScript a megamenu isn't centred or measured: it spans its nearest positioned ancestor (the theme's header, so give the header `position: relative` or similar), and a plain dropdown hangs from its item. The enhanced menu places panels itself.

A megamenu can also show a **panel** beside its columns: a PHP file in the theme's `template-parts/megamenu/` with a `Title:` header, chosen in the item's "Megamenu panel" list (`matter_megamenu_panels` filters the list). Panels are read from the parent theme and the child theme, the child's winning a shared name. It receives the menu item as `$args['item']`, so it can use the item's description, and settings from Appearance › Site details:

```php
<?php
/**
 * Megamenu panel: get in touch.
 *
 * Title: Get in touch
 */

use function Eighteen73\Matter\setting;

$item  = $args['item'] ?? null;
$phone = setting( 'contact.phone' );
?>
<div class="megamenu-panel has-scheme has-scheme-tint">
	<p class="megamenu-panel__title"><?php esc_html_e( 'Get in touch', 'theme' ); ?></p>
	<?php if ( $item instanceof WP_Post && $item->description ) : ?>
		<p><?php echo esc_html( $item->description ); ?></p>
	<?php endif; ?>
	<?php if ( $phone ) : ?>
		<a href="tel:<?php echo esc_attr( preg_replace( '/[^0-9+]/', '', $phone ) ); ?>"><?php echo esc_html( $phone ); ?></a>
	<?php endif; ?>
</div>
```

The panel sits in `.matter-menu__panel`; give it a width beside the columns, e.g. `@media (--lg) { .matter-menu__panel { flex: 0 0 18rem; } }`.

**Accessibility:**
- Arrow, Home and End keys move between items (not inside a field, such as a search in a megamenu panel); Escape closes the innermost submenu, and closes open dropdowns wherever focus is. Left and Right follow the screen: in a right-to-left menu (the direction is the menu's own, so a right-to-left section in a left-to-right page works) Left is the next item. A dropdown that would run off the inline end of the screen (the right edge, or the left in a right-to-left menu) opens the other way.
- Drill-down panels trap focus, and expose only the open level: while a submenu is open the level it covers (the other items, its toggle) is `inert`, and focus is on its Back button, whose name says which level it is. Back, Escape, closing the panel and a change of menu type all put it back. The panel's "Close menu" button stays exposed and in the Tab cycle (after the open level's controls), so closing the whole menu from a submenu is a Tab away.
- `aria-expanded` is rendered on the server. A closed submenu is `inert` once the script has started, not before (see [Without JavaScript](#without-javascript)).
- The default skin gives toggles, back buttons and links at least a 24px target (WCAG 2.5.8).

Filters: `matter_menu_args`, `matter_menu_back_text`, `matter_menu_view_all_text`, `matter_megamenu_panels`.

## Panels

A panel is off-canvas below a breakpoint and inline above it. It's usually the header navigation:

```php
Eighteen73\Matter\panel_toggle( 'site-nav', [ 'collapse_below' => 'lg' ] );
Eighteen73\Matter\panel( 'site-nav', function () {
	Eighteen73\Matter\menu( [ 'location' => 'main', 'type' => [ 'drill-down', 'lg' => 'dropdown' ] ] );
}, [ 'collapse_below' => 'lg' ] );
```

- **A panel rendered twice** (a template part used in two places) gets `site-nav`, then `site-nav-2`. A toggle names the ID it was given (`data-matter-panel`), and the panel script pairs it with the panel of that name nearest to it in the page (the one that shares its closest ancestor, such as the same header; then the nearest in document order, the one after it if two are as near) and sets its `aria-controls`, so the order they render in doesn't matter.
- **Arguments** (both functions): `collapse_below` (a breakpoint; empty for always off-canvas); for `panel()`, `position` (`end`, the default, `start` or `top`: where it comes in from; start and end are the left and right in left-to-right languages), `label`, `close_label` and `class`.
- **Off-canvas:** a dialog (`role="dialog"`, `aria-modal`) with a focus trap, Escape to close, backdrop, scroll lock and a close button, which is inside the dialog, not part of the page. It sits below the admin bar. While it is open the rest of the page is `inert` (its toggle included), so only the dialog is exposed to assistive technology; what was inert before stays so, and Matter's `inert` comes off exactly where it went on. Live regions keep announcing (`aria-live` other than `off`, `role="status"`, `alert` or `log`): an element that is, or sits in, one isn't made inert, nor is a modal or an open dialog already on the page (a cookie banner that is a dialog or a live region), while a banner that is a plain element is inert behind the panel, as it would be behind a native modal dialog; a modal opened from the panel (a button or a link in it) works as usual, and the panel's trap rests until it closes. The same holds for a drill-down menu's open level (`matter/inert` holds both). Following a link inside it (except a click that opens a new tab or window, or a link to a modal or drawer on the page, which opens over the panel as a button does; a link to a collapsible is navigation, so it closes the panel), or a `#hash` change, closes it. Escape closes a submenu open in it first, a modal opened from it, then the panel, and with several panels open only the topmost. When it closes, focus returns to the control that opened it (its toggle, even in Safari, where a click doesn't focus a button), even with a drill-down submenu open. When the screen grows past the breakpoint with it open, it closes and focus stays where it was.
- **Inside a panel:** `.is-panel-only` and `.is-inline-only` show content in one mode only.
- **Events:** `matter-panel-open` and `matter-panel-close`, with `detail.id` and `detail.instance`.

## Archives

Marketing teams and clients can add content above and below an archive's list, and give an archive its own design, without the Site Editor. The database holds only content; the templates, and the list in them, stay in the theme.

**In a template**, wrap the list of posts or products in `matter/archive-content`:

```html
<!-- wp:matter/archive-content -->
	<!-- wp:query {"query":{"inherit":true}} --> … <!-- /wp:query -->
<!-- /wp:matter/archive-content -->
```

In the Site Editor it's outlined and tagged, as a button without a link is, with where editors add content around it; so is the archive list in an entry, with that the theme sets it.

It renders the archive's **Archive** entry (post type `matter_archive`). Entries are edited like pages, with sections. Each one contains an "Archive list" block (`matter/archive-loop`) marking where the template's list goes. Editors can move this block but not remove it, and choose its variant, for example "Four across", and a colour scheme (for a list in a band of colour). If it's removed anyway (by grouping it first), it can be added again from the inserter, which offers it only in entries and only once. In the editor it previews the real list for the archive. Without the block, the list goes at the end.

**Which entry shows.** An entry is for one archive (`_matter_archive_target`): a post type archive (`post_type:product`), all terms of a taxonomy (`taxonomy:product_cat`), one term (`term:product_cat:42`), every author archive (`author`), every date archive (`date`: year, month and day), `search` or `404`. Orbit returns a 404 for author archives unless a site turns them on (`add_filter( 'orbit_enable_author_pages', '__return_true' )`), so an `author` entry shows only there. Matter looks in this order:
1. the term's entry;
2. its parent terms' entries, if set to show on the categories inside them;
3. the taxonomy's entry;
4. the post type archive's entry (the blog's for categories, tags, author and date archives), if set to show on its category and tag pages; an author or date archive looks only at its own entry, then the blog's;
5. the theme's default content.

Whether a term's or post type archive's entry also shows further down is the entry's choice ("Include subcategories", or for a post type "Include category and tag pages", and for the blog also "author and date", in Shows on; `_matter_archive_cascade`), off by default: usually a category's content is about that category only. A taxonomy's entry is for each of its terms. Only published entries count (not password-protected ones: an archive has no password form), only taxonomies with a front end can have one, and a parent's or post type's newest entry decides: if it doesn't cascade, an older one that did doesn't either. Among several for one archive the newest wins (a password-protected newest entry is skipped, so the archive shows the default content, not an older entry), so a scheduled version takes over on its date and unpublishing it falls back.

**Default content.** Filter `matter_archive_default_content( $content, $target )` with block markup; it's also where a customised entry starts.

**Page 2 and later.** An entry's intro belongs to the first page (its first section may hold the H1), so on a paged archive Matter shows only the archive's title as the page's one H1, then the list. Filter `matter_archive_paged_content( $content, $target )` to change it.

**Bindings.** `matter/archive` gives the archive's `title`, `description`, `count` and `image` (a term's `thumbnail_id`), so one layout serves every term. For author and date archives the title is WordPress's own (`get_the_archive_title()`, e.g. "Author: Ada", "Year: 2026"), and an author's description is their biography:

```json
"metadata": { "bindings": { "content": { "source": "matter/archive", "args": { "key": "title" } } } }
```

A bound paragraph that comes out empty (a term without a description) isn't output. Bound blocks can't be typed into: selecting one shows where its text comes from, with a link ("Edit the category").

**Where editors find it:**
- Appearance › Archives: every entry and what it shows on. "Customise an archive" (Add new) lists each archive, grouped by post type, with a status badge (Customised, Shared, Theme default, Draft, Scheduled), plus a picker for a single term; the Help tab explains the lookup order and scheduling.
- "Customise archive" / "Edit archive" in the admin bar on any archive, after the core edit link. Customise starts an unsaved draft (an auto-draft, as Add New does), so the archive has an entry only once it's saved.
- An "Archive" row on term edit screens (where its content comes from, then Edit or Customise), and a link for the taxonomy's default below term lists.
- "Archive" under each post type with an archive, and under Posts.
- "New version" on an entry: a draft copy to schedule as its replacement.

Preview shows the entry, including unsaved changes, on its archive. An entry that isn't published has `preview_id=<its ID>` on its link (what the editor reads), so "Preview in new tab" (the link plus `preview=true`) shows exactly that entry, even when there are other drafts for the archive: to a signed-in user who can edit it, with or without a `preview_nonce` (an autosave's preview link has one, and shows the autosave when it is newer), as core does for a draft. It is never cached; nobody else sees it. The entry editor's "Shows on" panel changes which archive it's for.

**Entries aren't pages.** The post type is viewable (the editor offers Preview only for those), but it can't be listed: a front-end request for it that isn't an entry's own address (`/?post_type=matter_archive`, its feed, `?p=<ID>` of an entry that isn't published) is a 404, an entry's own address goes to its archive, and entries are left out of the core sitemap. The REST API (`/wp/v2/matter_archive`) serves them only to users who can edit them. SEO plugins that index only public post types leave entries out without an integration: Yoast SEO (checked with 28.8) has no indexables, sitemap or SEO box for them.

## Filters

Filters for a listing, replacing FacetWP. A listing is a Query Loop (or, with the [WooCommerce integration](#integrations), a Product Collection) with a `matter/filters` block inside: one per page. Every filter block goes inside the query block, which becomes the one region the Interactivity router updates.

| Block | What it is |
| --- | --- |
| `matter/filters` | The filters, in a form: `matter/filter` blocks, and any others between them (a heading, a note). Its "+" and "Add filter" add a filter, and filters come first in its quick inserter; it doesn't allow filters only, as a block that does gets a group of its own above a line at the top of the inserter. A sidebar at and above its variant's `collapseBelow` breakpoint, and below it a drawer (a [panel](#panels), ID `filters-{queryId}`) opened by `matter/filters-toggle`, with Clear all and "Show N results" at its foot. Its `label` names the drawer and the button (default "Filters"). Its variant's `layout` is how they sit inline: `sidebar` (the default, a column) or `bar`, a row of buttons each opening its filter's options in a dropdown (a popover: it closes on Escape or a click outside, and stays open while choosing, as the listing updates behind it). The dropdowns sit under their button where the browser has anchor positioning, and in the middle of the window where it hasn't; in the drawer the options are shown as in a sidebar. |
| `matter/filter` | One filter: a `source` (what it filters by), shown as `checkboxes`, `chips`, `swatches`, `radio`, `dropdown`, `stars` (a source with ordered values: ratings) or, for a range, `range`. `atLeast` makes each of an ordered source's options include those above it ("4 & up": a single choice, its count the sum, one chip). `slider` gives a range two thumbs on one track above its fields (native range inputs; dragging shows what they span, letting go filters, a thumb at its end is no bound). `collapsible` puts its options in a disclosure (`details`) whose summary is its name and how many are chosen, `open` at first unless set otherwise; whether it's open is the listing's state, so it stays as the shopper left it when the listing changes; its options slide open and closed as an accordion item's panel does (`__group-body`, `__group-content`). `showCounts`, `operator` (`or`: results with any chosen option; `and`: with all), `limit` (options shown before "Show more"). The inserter has a variation per source, named as the source is ("Category", "Colour"…: they're in the Filters category, and only go in a listing's filters), each with its source's icon, so a new taxonomy or attribute is there by itself. A listing offers the ones for what it lists, so a blog's offers a post's category and a shop's a product's. **In the editor** it's the front end's markup, so it looks as it will: its name is edited in place (empty, it's the source's), a collapsible one starts open or closed as set and a click on its row opens or closes it, and in a bar its options open below its button while it's selected. Its settings are a tools panel; "Filter by" offers the sources for what the listing lists. The options are a preview: the source's `examples()`, else samples. Options with no results are hidden, unless chosen, and a filter with nothing to choose isn't shown. |
| `matter/filters-toggle` | Opens the drawer, with the number of filters applied. Hidden while the filters are inline. |
| `matter/active-filters` | A chip per filter applied, which removes it, and Clear all. Hidden when there are none. |
| `matter/results-count` | "Showing 1–12 of 48 results", "48 results" or "No results", announced politely. |

Pagination is core's Query Pagination, which works inside the router region.

**Long lists.** A theme sets `--matter-filter-options-max-size` (`18rem`, say) on a filter or a display (`.is-display-checkboxes`), and a list of options longer than that scrolls in a pane of its own, with room kept for the options' focus outlines. Unset, a list is as long as its options.

**The URL is the state.** Each source owns its parameters, so a filtered listing is a plain URL the server renders the same way however it's reached: a click, a reload, a shared link, or the form submitted without JavaScript (its Apply button shows only then; checkboxes arrive as `filter_x[]=…` and are joined into the comma form before WordPress reads the request). Changing a filter goes back to the first page.

**Search engines.** A filtered listing is `noindex, follow` (through core's `wp_robots`, which Yoast SEO keeps): every combination of filters is a URL of its own, each a copy of part of the listing, but its links are followed. The unfiltered listing is left alone. `matter_filters_noindex` (default true) lets a project index filtered listings.

Parameters follow one convention, for every source:

| Kind | Parameters |
| --- | --- |
| A choice | `filter_{name}=a,b` (comma-separated values), with `filter_{name}_match=all` when every value must match (else any) |
| A range | `filter_{name}_min`, `filter_{name}_max` |

`{name}` is short and readable, not a taxonomy's slug. A post's and a product's category can share `category`, because a source applies only to queries for its own post types. `matter_filters_param_name` (`$name, $taxonomy`) renames a taxonomy's filter.

| Source (`source`) | Parameters | From |
| --- | --- | --- |
| `taxonomy:category`, `taxonomy:post_tag` | `filter_category`, `filter_tag` (`_match=all`) | Core (`Filters\TaxonomySource`) |
| `taxonomy:{taxonomy}`, any other public taxonomy | `filter_{taxonomy}` (`_match=all`) | Core |
| `taxonomy:product_cat`, `product_tag`, `product_brand` | `filter_category`, `filter_tag`, `filter_brand` | WooCommerce integration |
| `taxonomy:pa_{name}` (attributes) | `filter_{name}` (`_match=all`), e.g. `filter_color` | WooCommerce integration |
| `price` | `filter_price_min`, `filter_price_max` | WooCommerce integration |
| `stock` | `filter_stock` | WooCommerce integration |
| `rating` | `filter_rating` | WooCommerce integration |

**WooCommerce's parameters.** WooCommerce applies its own filters, from its own parameters (`categories`, `filter_color` with `query_type_color=and`, `min_price`, `filter_stock_status`, `rating_filter`). Its sources implement `Filters\QueryParams`: as the request starts (`wp_loaded`), Matter adds WooCommerce's parameters for each selection to it, so WooCommerce and Seek read them as before. Links that use WooCommerce's parameters still filter the results, but the filter blocks don't show those choices.

**Queries.** Core sources apply their selection to the listing's Query Loop (`query_loop_block_query_vars`) and to an archive's main query (`pre_get_posts`, on archive, blog and search requests with a filter parameter), so a template's inheriting Query Loop can be filtered too.

A query block with filters inside gets `enhancedPagination: true` (Product Collection: `forcePageReload: false` and `query.filterable: true`), so it navigates without a page load.
- **Nested query blocks** (a template's list inside a group) get it too. WordPress builds a nested block, reading its attributes, before filtering its data, and doesn't read them again. So Matter sets the attributes from the top-level block, before anything inside it is built.
- **Client navigation:** every block inside the query block must support it (`supports.interactivity.clientNavigation`), as Matter's do, or core turns navigation off.

**Counts.** A core filter's counts are the listing's results per term, with the other filters applied (and its own too when its operator is `and`); a parent term counts its children's. They're counted in one grouped query over the listing's SQL, and cached until a post or term changes. `matter_filters_pre_counts` (`$counts, $taxonomy, $query_vars`) answers first when it returns term ID => count (Seek, from Meilisearch). Product filters' counts are WooCommerce's own, which Seek already answers.

**Prices of their own.** WooCommerce filters (`min_price`, `max_price`) and sorts (`orderby=price`) by its own prices. A shopper with prices of their own, such as a trade customer's group prices, would get a list that disagrees with what they're shown. So when a pricing plugin says a shopper has them (`matter_own_prices`), and a price filter or price sort is active, the WooCommerce integration:
1. finds every product the listing matches without its price filter;
2. prices them for the shopper (`matter_product_prices`: each product's lowest and highest price for one);
3. keeps those whose range overlaps the filter, as WooCommerce does;
4. sorts them, lowest going up or highest coming down, then by ID;
5. limits the query to them, in that order (`post__in`).

Counts and the results count follow, because they're worked out from the same query. This works for the shop's main query (its archive and product taxonomies) and for Product Collections. It prices every product the listing matches, so it's for listings of hundreds, not tens of thousands. Other shoppers stay with WooCommerce's prices. Prices are compared as the hook gives them, which should be how the shop stores them, as WooCommerce's own lookup table does.

**In the browser** the `matter/filters` store (script module `matter/filters`) builds the URL from the listing's state and goes there: through a results provider if one answers, else the router. Hovering or focusing an option prefetches where it leads. After each navigation the listing's state (selection, counts, results) is the server's.

```js
import { registerProvider, resultsState } from 'matter/filters';

// Given { url, listing, filters }, return { html } (a page with the listing's
// region, which the router renders and hydrates), or nothing for the next
// provider and finally the router.
registerProvider( async ( { url, listing, filters } ) => { … } );

// The listing's results state as the server words it: total, resultsText
// ("Showing 1–12 of 48 results") and showText ("Show 48 results").
resultsState( 48, 1, 12 );
```

The page a provider returns needs everything the router reads from a page:
- every router region on the page (a region missing from the new page is emptied);
- the Interactivity data script, with the listing's `matter/filters` state (`filters` with each `values` and `counts`, plus `total`, `resultsText` and `showText`);
- the page's stylesheets (the router turns off any the new page doesn't list).

Seek's provider (its Matter integration) answers from Meilisearch in the browser.

**What the server gives a provider.** Once a listing's query block has rendered, `matter_filters_listing` fires with the `Filters\Listing`. It has:
- `options()`: each choice filter's option values;
- `selections()`: each filter's source and settings;
- `base_query_vars()`: its query without filters or paging;
- `page_param()`: the parameter that pages it.

A provider that adds placeholders a page didn't render calls `Live\Live::expect()`, so the page loads the live module and its config.

`matter.filters( target )` returns a listing's instance (`selection`, `set( filterId, values )`, `clear()`); `matter-filters-ready` and `matter-filters-change` (`detail.url`) bubble from the filters block.

**Hooks:**

| Hook | Value |
| --- | --- |
| `matter_filters_sources` (action) | Given the `Filters\Sources` registry: `register()` a `Filters\Source`, or replace one by key. A source can also have `ordered()` (ratings: stars, "& up"), `default_display()`, `icon()` (its filter's icon in the editor: `category`, `tag`, `brand`, `color`, `attribute`, `currency-pound`, `currency-euro`, `currency-dollar`, `price`, `stock` or `rating`) and `examples()` (options to preview its filter with in the editor). |
| `matter_filters_query_blocks` | Query blocks that can be filtered, and the attributes that make them navigate. |
| `matter_filters_pre_counts` | Counts from elsewhere (Seek). |
| `matter_filters_noindex` | `$noindex`: whether a filtered listing is hidden from search engines (`noindex, follow`; default true). |
| `matter_filters_swatch` | `$swatch, $term`: a term's swatch, for the swatches display: any CSS background (a colour, or an image as `url(…) center / cover`). The WooCommerce integration gives attributes' colour and image swatches (WooCommerce 10.9's visual attributes), and a filter for one of those shows swatches at first. |
| `matter_filters_listing` (action) | A listing's query block has rendered (`$listing`). |
| `matter_filters_base_query_vars` | `$vars, $listing, $block`: a listing's query vars without filters, for query blocks that build theirs differently (the WooCommerce integration's Product Collection). |
| `matter_filters_page_param` | `$param, $listing`: the parameter that pages a listing. |
| `matter_own_prices` | Whether the shopper may pay prices of their own (default false). When true, `ownPrices` is in the `matter/filters` config, so a results provider leaves price filters and sorting to the server. |
| `matter_product_prices` | `$prices, $product_ids`: the shopper's price for one of each product, as `[ 'min' => …, 'max' => … ]` by ID. Products left out keep the shop's. |

## Live blocks

Some blocks show something that can't be part of a copy everyone shares, a cached page or a loop item in a search index. Either it depends on who is looking (a trade customer's price, a member's discount) or it changes too often to be stored (a stock level). A plugin declares such blocks as live: Abacus declares the product price, the sale badge and its own offer blocks. In a loop item they then become placeholders. The browser fills them from `matter/v1/live`, which renders them for that visitor, now.

```html
<div class="matter-live is-woocommerce-product-price" data-matter-live="12:0" data-wp-key="matter-live-12-0" aria-busy="true"></div>
```

That's item 12's first live block. Placeholders are only made in plain loop items (`matter/loop-item` rendering the item's pattern, not a carousel's), because the endpoint renders that pattern.

**When.** By default, pages render live blocks as usual: a page is rendered for its visitor. Placeholders are made:
- in a render wrapped in `Live::with_placeholders( fn() => … )`, such as a loop item stored in a search index;
- on pages too, when `matter_live_placeholders` returns true, so a listing can be cached for everyone (never in admin, REST or WP-CLI).

**The endpoint.** `GET /wp-json/matter/v1/live?ids[]=12&ids[]=13&v={version}` (up to 100 IDs) returns `{ items: { 12: [ html, … ] }, expires }`, each item's live blocks in their order, for published items the visitor can see.
- **Guests:** `Cache-Control: public` until `expires` (at most a minute), so a CDN can share it. A live block must therefore show every guest the same thing: anything that depends on a guest's session, such as their basket, doesn't belong in one.
- **Logged-in visitors:** private. A request that carries a login cookie but no REST nonce, from a page cached without one, would otherwise be answered as a guest. It's refused with a 403 (`matter_live_nonce`) carrying a nonce, and the browser asks again with it.

`v` changes whenever what live blocks show does (for Abacus, any price or promotion), so a cached answer isn't reused after a change.

**In the browser** the `matter/live` script module, loaded on pages with placeholders, fills them in one request. It also fills new ones as they appear (a router navigation, a results provider's loop items), asking only for items it hasn't fetched. What it fetches is kept until `expires`, so a placeholder seen again fills at once. On failure a placeholder stays empty: never a stale price, or someone else's.

```js
import { fill, prefetch } from 'matter/live';

await prefetch( [ 12, 13 ] ); // Fetch ahead, e.g. for results about to render.
await fill( element );        // Fill the placeholders in an element.
```

**Hooks:**

| Filter | Value |
| --- | --- |
| `matter_live_blocks` | Block names whose output can't be shared: it depends on the visitor, or changes too often to store. |
| `matter_live_placeholders` | Whether pages render them as placeholders (default false). |
| `matter_live_version` | A version of what they show, changed whenever it changes (sent as `v`). |
| `matter_live_expires` | Unix time when what they show next changes by itself, e.g. a promotion starting. Capped at five minutes. |

An empty placeholder is reserved one line's height (`:where(.matter-live[aria-busy])`), so filling it doesn't move what's around it much. A theme can style `.matter-live.is-{block}` to fit.

## Prerendered loop items

A prerendered loop item is an item's loop item, rendered ahead of time so it can be stored and shown somewhere else. A search index can hold each item's prerendered loop item, so a listing's results can be shown without a page render. Seek does this through its Matter integration.

```php
use Eighteen73\Matter\LoopItems\Prerendered;

$item = Prerendered::render( $post_id ); // Null if the item isn't public, or the theme has no loop item pattern for its type.
```

| Key | What it is |
| --- | --- |
| `html` | What `matter/loop-item` renders in a plain loop's item: the theme's `loop-item-{post_type}` pattern. [Live blocks](#live-blocks) are placeholders, filled in the browser as on a page. Apart from those, it's the same markup the page's loop item has. |
| `classes` | The item's post classes, for its list item, sorted. |
| `data` | The Interactivity API `state` and `config` its blocks add, without derived state (closures). The page being served keeps its own. A product's has its `woocommerce/products` data, which its list item and Add to Cart button need, without prices, images or descriptions. |
| `version` | `Prerendered::version( $post_type )`: which pattern and code rendered it. |

**Everyone sees the same loop item.** Anything in a search index can be read by anyone who can search it. So a loop item is always rendered as a guest, whoever is logged in, with live blocks as placeholders. It renders the same from a page, admin, REST, cron or WP-CLI.

**Versions.** A loop item goes stale when what renders it changes, even though the item itself hasn't. Its version is a hash of:
- the theme's pattern;
- Matter's and the theme's versions;
- which blocks are live;
- whatever `matter_prerender_loop_item_version` adds (WooCommerce's version, from the [WooCommerce integration](#integrations)).

A loop item with another version than `Prerendered::version()` gives today is stale, and whatever stores loop items renders it again (Seek does this by itself). Other changes to blocks' code aren't detected.

**Hooks:**

| Hook | Value |
| --- | --- |
| `matter_prerender_loop_item` (filter) | The loop item (`$item, $post`), e.g. without classes or state that belong to the page. |
| `matter_prerender_loop_item_version` (filter) | What a type's version is made from (`$parts, $post_type`). Add a plugin's version for its blocks. |
| `matter_prerender_loop_item_start`, `matter_prerender_loop_item_end` (actions) | Around a loop item's render (`$post`), to hide something of the visitor's that a block reads, such as a shop's cart. |

## Quick add

With WooCommerce, the Quick add block (`matter/quick-add`) is a product's button that opens its options and add to basket in a modal. Place it in the product loop item pattern: `<!-- wp:matter/quick-add /-->` (its text is `label`, "Quick add" when empty). It's a link to the product, so without JavaScript it goes to the product page, and a card holding it can be prerendered and stored: the button is the same for everyone.

Nothing of what the modal shows is in the listing. The page has one empty modal, the [Modal block](#blocks) printed once in the footer (the theme must register `matter/modal` and `matter/slot`; without them buttons stay links). When a button is clicked, the modal opens with a loading status and the product's content is fetched from its own URL with `?matter-quick-add=1`. That's a bare document: the theme's pattern rendered for the product as the visitor (their prices), with the styles, script modules and Interactivity API data its blocks need. The script adds what the page doesn't have and renders the content into the modal, where its blocks run as on the product page. The content is fetched ahead when the pointer rests on a button or it's focused, and used once, within a minute. It's sent with `Cache-Control: no-store`, as it holds the visitor's prices: check a host's page cache honours that for URLs with the parameter.

- **What it shows** is the theme's pattern `{namespace}/quick-add-{post_type}`, then `{namespace}/quick-add` (`matter_quick_add_pattern`), rendered inside WooCommerce's Single Product block, which gives the blocks in it their product. A theme lays out the product's gallery, title, price and add to basket there as it likes. Without a pattern: the title (a link to the product), price and add to basket form.
- **The add to basket form** should be WooCommerce's block-based one (`woocommerce/add-to-cart-with-options`), which adds in place and shows variations' options as buttons, without jQuery. It falls back to posting the page when anything hooked into the classic form's hooks prints a form element, so in quick add WooCommerce's compatibility layer, which fires them, is off (`matter_quick_add_classic_hooks`). Something a site hooks in there (a favourites button) goes in the pattern as a block. `matter_quick_add_render` fires before the content renders, to unhook anything else meant for the product page.
- **Products it shows** are purchasable simple and variable products (`matter_quick_add_product`); others' buttons are links to their page. A product whose options aren't in the block-based form (one whose price the shopper names) should be left out.
- **Blocks in the pattern** must load their scripts as script modules (WooCommerce's product blocks do): classic scripts in the content don't run. Content needing a module the page's import map doesn't have isn't shown in place.
- **When it can't** (the content can't be fetched or needs such a module, or the Interactivity API's private functions it renders with have changed) the button is followed as a link. Rendering into the modal alone, rather than through the router (which would replace the page's other regions: the listing), uses the private functions the router is built on, so check quick add after a WordPress update.

Events `matter-quick-add-open` and `matter-quick-add-load` (`detail.url`) bubble from the button.

| Hook | |
| --- | --- |
| `matter_quick_add_product` | `$shows, $product`: whether quick add shows a product (default: purchasable simple and variable). Rendered into stored cards, so not per visitor. |
| `matter_quick_add_pattern` | `$slug, $post_type`: the pattern it shows a post type's products with (null for Matter's default). |
| `matter_quick_add_classic_hooks` | `$classic, $product`: whether WooCommerce's classic add to cart hooks fire in quick add (default false). |
| `matter_quick_add_render` (action) | `$product`: before a product's quick add content renders. |

## CSS conventions

Themes restyle Matter with plain class selectors, wherever their stylesheet loads, and never need `!important`.

**Specificity**
- **Functional rules** (what makes a block work: display, visibility, positioning, overflow, grid and flex mechanics) are one class per selector, plus the element's own state (`[open]`, `[hidden]`, `.is-*`, `:dir()`, a pseudo-element). Context, such as an ancestor's state or a menu's type, is in `:where()`: `:where(.wp-block-matter-accordion-item.is-open) > .wp-block-matter-accordion-item__panel` is 0,1,0.
- **The default skin** (everything else: colours, spacing, borders, sizes, icons, motion) is wrapped in `:where()` entirely, so it has zero specificity and any theme selector beats it. Motion is skin too: a theme restyling it sets the states it changes (`[open]`, `[open].is-closing`, `.is-open`), as the skin does.
- **Exceptions**, where Matter must win over other code:
  - modal and drawer margins use `:root dialog.wp-block-matter-modal` (and `-drawer`), to outrank core's layout margins on post content (`:root :where(.is-layout-*) > :last-child`, 0,2,0);
  - resets of element and layout styles stay at one class (or two, for core's layout): an accordion heading's margins, a posts accordion's list spacing, image sizing in galleries and carousels; their crops stay at zero;
  - hidden states outrank a theme's `display` (e.g. carousel controls when there's nothing to scroll, `[hidden]` parts, hidden captions, the panel toggle above its breakpoint);
  - a carousel's track and slides beat core's and WooCommerce's query layouts (`body .is-layout-grid`, `.is-flex-container`).
- Matter shows and hides parts per mode (a parent's link in a drill-down menu, a submenu's header, a panel's close button): themes shouldn't set `display` on these.
- Stylelint enforces it: front-end selectors are at most 0,2,1 (with each exception marked), no IDs, no `!important`.

**Selectors**
- Every class is written out in full: no `&__` or `&-` concatenation, so any class can be found by searching for it.
- Nesting is only for the same element: `&:hover`, `&::before`, `&[aria-expanded]`, `&.is-open`, and at-rules (`@media`, `@supports`, `@starting-style`).

**Class names**
- `.wp-block-matter-{block}` and `__{element}` for its parts.
- `.is-style-{variant}` for variants, `.has-{option}` for options (`.has-columns-3`, `.has-captions-overlay`), `.is-{state}` for states set by JavaScript or PHP (`.is-open`, `.is-collapsed`), `.has-scheme-{slug}` for schemes.

**Direction**
- Logical properties throughout, and `:dir(rtl)` for icons and movement, in one stylesheet: right-to-left content works on any site, including a right-to-left section on a left-to-right site. There are no `-rtl.css` files.
- Sides are named `start` and `end` (drawer `position`, panel `position`), not left and right.

**Accessibility**
- Reduced motion turns off the skin's transitions (rules at the end of each stylesheet, so they win over the skin's own).
- Icons are masks painted in the text colour with `forced-color-adjust: none`, so they stay visible in forced colours (Windows high contrast). So are the carousel's dots, progress and timer, and the panel toggle's bars.
- Buttons in the skin are at least 24px to tap or click (WCAG 2.5.8).
- A modal or drawer is named by its `label`, else by its first heading (the server gives the heading an ID and the dialog `aria-labelledby`, so it works without JavaScript), else "Dialog".
- Accordion panels are `role="region"` (named by their button) only in an accordion of six or fewer items; a longer one would flood a screen reader's landmark list. A Query Loop accordion counts the query's posts in all, not those on the page, so every page of a paginated one decides the same. Accordion titles and tab labels keep inline formatting only (`strong`, `em`, `span`, `br`, `code`, `abbr`, `sub`, `sup`), as they sit in a button.
- Tabs and accordions leave keys pressed with Alt, Ctrl or Meta to the browser (Alt+Left is Back).
- The gallery lightbox has one polite live region that says "Image 2 of 5: the image's description" as the image changes.
- In forced colours (Windows high contrast), a modal, drawer, off-canvas panel and lightbox get a border and a 1px outline, as the dialog's background and backdrop tint aren't shown (in `:where()`, so a theme restyles it). A theme that resets `border` on them (`border: 0`) outranks the border, so the outline is the edge it keeps: reset `outline` too, in forced colours, only if the theme draws its own.
- While a modal, drawer or panel is open the page's scrollbar space is kept (`scrollbar-gutter: stable`, set by the shared `has-scroll-gutter`, which the scripts add only when the page has a scrollbar that takes space, measured, so a theme's `overflow-y: scroll` counts and an overlay scrollbar does not; one reference-counted lock is shared by modals, drawers and panels, so the first to open decides and the last to close removes it), so the page doesn't shift sideways when it stops scrolling, and a page too short to scroll reserves nothing. The kept space also keeps fixed headers steady, which would otherwise widen when the scrollbar goes; the backdrop stops at the reserved gutter, so a strip the width of the scrollbar stays uncovered beside it. One side effect, in Chromium: with the root's `overflow: hidden` and the gutter, `100vw` is the viewport without the gutter (1265 px, not 1280, with a 15 px scrollbar), so a width a theme works out in `vw` (a fluid container padding such as `clamp(1rem, 6.7vw, …)`) comes out up to a pixel smaller while it is open and the content shifts by a fraction of a pixel. Layout widths in `%` or `cqw` don't move.

**CSS variables**
- Colours come from the scheme (`--scheme--{role}`) and other values from theme.json (`--wp--preset--…`, `--wp--custom--…`). The skin's colours fall back to system colours (`Canvas`, `CanvasText`), so Matter works on a theme without schemes.
- `--{block}-*` names are Matter's: a theme's own variables use its own prefix (or `--_` for private ones), so a later Matter variable can't collide with them.
- A block's own variables are named `--{block}-{setting}`, with no `matter-` prefix and single hyphens, and exist only for:
  - **theme settings**: Matter only reads them, with a fallback (`var(--gallery-gap, 1rem)`), and never declares them, so a theme can set them on `:root` or on the block's class;
  - **runtime values**: set inline by JavaScript or PHP for one instance (submenu offsets, carousel progress, the crop a client picked).
- Private helpers a block computes for itself are `--_{block}-{name}` (`--_gallery-columns`). Themes don't set these.
- A value used once is written as a property, not a variable.

## Without JavaScript

Content is reachable without JavaScript, and when a block's script fails or is blocked. Nothing is hidden or made `inert` by the server: hiding waits for the script. A small script in the page's head adds `matter-js` to `<html>` (JavaScript is running) and, four seconds after the page is parsed (or at once, if it runs after that), `matter-late`. A block's script adds `is-enhanced` to the block when it starts (to an accordion, its items; to tabs, their panels; to a modal, drawer or collapsible, the block itself; to a panel, its toggles too; never to a block nested in it), and `matter-ready-{type}` (`accordion`, `tabs`, `menu`, `panel`, `overlay`, `carousel`, `gallery`, `filters`) to `<html>`. The CSS that hides content applies to a block that is `is-enhanced`, or is about to be: `matter-js` and either not yet `matter-late` or `matter-ready-{type}` (that type's script has run on this page, so a block of it inserted later, by client-side navigation or Live results, is about to start too). The mark is the element's own: an enhanced block around it never counts, so a nested accordion or tabs whose script didn't start isn't hidden by the running block it sits in, and a theme's own `.is-enhanced` wrapper changes nothing. So an enhanced page doesn't flash its content before a script starts, and a block type whose script never starts shows its content after four seconds, whatever the other types do. `matter.ready()` and the other scripting are in [JavaScript API](#javascript-api); the classes are for CSS:

```css
/* Something that should look different until the script has started. */
.my-block:not(.is-enhanced) { … }
html:not(.matter-js) .my-block { … } /* Only where there is no JavaScript. */
```

Per block, with no JavaScript:

- **Accordion:** every answer shows. An item the accordion opens by default says so (`is-open`, `aria-expanded="true"`); the others say nothing about their state, since their answer isn't collapsed. The headings have no caret, since they do nothing.
- **Collapsible:** the content shows.
- **Modal and drawer:** a closed `<dialog>` is closed by the browser, so nothing shows until it is linked to. The trigger area's first link is rendered as a real link to the dialog (`href="#{id}"`): a link with no URL, or the `#` placeholder (a button block with no URL renders an `<a>` with neither a role nor an `href`), gets `#{id}`. Following the link shows the dialog in the page, where it is, as ordinary content (`.wp-block-matter-modal:not(.is-enhanced):target`, and the drawer's), without its close and group buttons, only where there is no JavaScript or the script didn't start within the four seconds (`html:not(.matter-js)`, or `matter-late` without `matter-ready-overlay`); while the script is about to start, a link to the dialog (`/page#offer`) leaves it closed and the script opens it as a modal. A trigger area with no link or button is only a button once the script runs. Dialogs that open on load, on scroll or from a URL parameter aren't shown.
- **Tabs:** every panel shows, each under its tab's name (`.wp-block-matter-tab__label`, a heading at level 3, or the level the `matter_tab_label_level` filter returns (2 to 6); the script hides it); the tab list, and the dropdown button, aren't shown, since they can't switch anything. The panels aren't `role="tabpanel"`, and have no `tabindex` or `aria-labelledby`, until the script adds them: with no tab list there is nothing for them to be panels of. The server marks the active panel `is-active`, as the script does.
- **Menus:** every link is reachable and on screen. Parent links show and the toggles, "View all" headers and back buttons (which need the script) don't, except that a dropdown parent that is only a label (no link) shows its toggle in the label's place, as a button that takes focus, so its submenu can be reached from the keyboard. A dropdown opens as its item is hovered or has focus inside it (`:hover`, `:focus-within`), so a keyboard user tabs into a submenu and never loses sight of what has focus; accordion and drill-down menus are nested lists, all open. Nothing is `inert` (once the script starts, a closed submenu is).
- **Panels:** inline at every width, as above the panel's breakpoint: no off-canvas styles, no backdrop or close button, no toggle, and `is-panel-only` content doesn't show. Filters in a panel are the form with its Apply button, inline.
- **Carousel:** the slides scroll natively.
- **Filters:** a form with an Apply button, which the server filters.

**Closed panels** (an accordion item, a collapsible's content, an inactive tab's panel) are `hidden="until-found"` once the script has started: the browser's find-in-page, a text fragment (`#:~:text=`) or a link to something inside opens the item or selects the tab (`beforematch`; with `deepLink`, the tab updates the address as a click would), in the browsers that support it (Chrome, Firefox and Safari today; the tests run on Chromium 158, Firefox 159 and WebKit 27.2, which all do). Elsewhere the panel is plainly hidden and opens with its button. A panel is closed with `grid-template-rows: 0fr` and, unless it is `until-found`, `visibility: hidden`, which keeps what is in it out of the tab order and the accessibility tree; a theme that restyles the open and closed states does the same for both. A closed collapsible's content and an inactive tab's panel have their margin, padding, border width and minimum height zeroed (`content-visibility: hidden` skips only what is inside it, so a theme's padding or border would show on it); a theme that sets these with more specificity does the same for `[hidden="until-found"]`. The server renders no `inert` or `hidden`.

## JavaScript API

Every interactive block can be driven from theme scripts. `matter.{block}( target )` returns a block's instance, where `target` is an element ID (usually the block's HTML anchor, set under Advanced; `'#faq'` works too) or an element. It resolves to that block when it is one, else the first one of its type inside it (in page order), else the one around it. Instances exist once a block has started, so wait with `matter.ready( target )`, which resolves with the target block itself when it is one (not a block nested inside it), else the first block inside it, else the one around it. Once the page has loaded, `ready()` resolves with `null` if the target isn't, or isn't in or around, a block (a typo, or a block that isn't on this page), so a script that waits never hangs; a block that is there but hasn't started is still waited for, until it is removed from the page (then `null`). A block that is not on the page yet, because client-side navigation inserts it later, gets `null` as well: listen for `matter-{block}-ready` for those.

`window.matter` exists from the page's `<head>` (a small inline stub), so theme scripts can call `matter.ready()` before Matter's modules load, and `matter.carousel()` and the others return `null` rather than throwing on pages without the block.

```js
matter.ready( 'faq' ).then( ( faq ) => faq?.open( 0 ) );

const hero = matter.carousel( 'hero' );
hero?.goTo( 2 );

document.addEventListener( 'matter-tabs-change', ( event ) => {
	console.log( event.detail.id, event.detail.index );
} );
```

| Block | `matter.…( target )` | Methods | Read-only state | Events (`matter-…`) |
|---|---|---|---|---|
| Carousel | `carousel` | `goTo( index, instant )`, `goToSlide( slide, instant )`, `next( instant )`, `prev( instant )`, `play()`, `pause()` (holds until `play()`) | `index`, `count` (scroll positions), `slides`, `selectedSlides`, `progress`, `isPlaying`, `canPrev`, `canNext` | `carousel-select` (`index`, `count`, `slides`), `carousel-settle`, `carousel-play`, `carousel-pause` |
| Tabs | `tabs` | `select( tab )` (index or panel ID), `next()`, `prev()` | `tabs` and `active` (`{ index, id, label }`) | `tabs-change` (`index`, `tabId`, `previous`) |
| Accordion | `accordion` | `open( item )`, `close( item )`, `toggle( item )` (index or item ID), `openAll()`, `closeAll()`, `isOpen( item )` | `items` (`{ index, id, title, isOpen }`) | `accordion-open`, `accordion-close` (`itemId`, `index`) |
| Gallery | `gallery` | `open( index )`, `close()`, `next()`, `prev()` (the lightbox) | `isOpen`, `index`, `count` | `gallery-open`, `gallery-change`, `gallery-close` (`index`) |
| Modal, drawer, collapsible | `overlay` | `open()`, `close()`, `toggle()`, `next()`, `prev()` (grouped modals), `closeAll()` (every overlay on the page) | `id`, `isOpen` | `overlay-open`, `overlay-close` |
| Panel | `panel` | `open()`, `close()`, `toggle()` (`open()` and `toggle()` do nothing while the panel is inline, above its breakpoint: it is always showing, and would be left half open when the screen narrows) | `id`, `isOpen`, `isCollapsed` | `panel-open`, `panel-close` |
| Filters | `filters` | `set( filterId, values )`, `clear()` | `id` (the listing's `queryId`), `selection` (each filter's `values`, `min`, `max`, `operator`) | `filters-change` (`url`) |
| Loop items | | | | `loop-items-update` (`items`, `added`, `filled`), from the list: see [When loop items change](#when-loop-items-change) |

Every instance also has `element` and `id`, and every block dispatches `matter-{block}-ready` when it starts. Events bubble from the block's element, and every one has `detail.id` (the element's ID, or `null`) and `detail.instance` (the block's instance; `null` only before it has started), plus the details in the table. A dialog's `overlay-open` fires once it is shown (including an open from the URL hash on load), and `overlay-close` once it is closed; a collapsible's when it opens and closes. Panels and overlays dispatch like every other block.

**Not part of the API:**
- The carousel's Embla instance (`embla`) and `reInit( options )` are available for now but may change with the carousel library.
- Anything else on `window.matter` that isn't in the tables above. Matter's own state (the stub's queue, the shared registry of instances) is kept under `window.matter[ Symbol.for( 'matter' ) ]`, so nothing on `window.matter` itself starts with an underscore, and a theme that enumerates it sees only the API.
- The other globals, which are for Matter's editor and admin screens: `window.matterEditor` (only `queryDisplay` is for integrations, see [Integrations](#integrations)), `window.matterSettings`, `window.matterGravityForm` and `window.matterActiveTabContext`.
- The script modules Matter registers for its own blocks to share (`matter/focus-trap`, `matter/inert`, and the others loaded by their blocks): one copy each per page, so a modal can tell an open panel to let go of the page. A theme script shouldn't import them. (`matter/filters`' `registerProvider()` and `matter/live` are documented with their features.)

Scripts built with the Interactivity API can use the stores instead: `store( 'matter/carousel' ).actions.goTo( 'hero', 2 )` (and `reInit( target, options )`), and likewise `matter/tabs` (`select`, `next`, `prev`), `matter/accordion` (`open`, `close`, `toggle`, `openAll`, `closeAll`), `matter/gallery` (`open`, `close`, `next`, `prev`) and `matter/overlay` (`open`, `close`, `toggle`, `next`, `prev`, `closeAll`), each taking the target (an ID or element) first. (The carousel store's `reInit( target, options )` is as unstable as the method.)

Blocks clean up when removed (e.g. by the Interactivity API's client-side navigation): carousels destroy their Embla instance, and listeners outside the block are removed.

## CSS classes

The classes a theme styles, by block (the markup is checked by snapshot tests: see the [theme contract](#theme-contract)). Elements are `.wp-block-matter-{block}__{element}`; a class that is only on while something is true (`is-open`) is a state, set by PHP or the script. Anything not listed here (the editor's own classes, `is-types-{hash}` on a responsive menu, the `is-collapsed` and `is-expanded` placeholders in a component's generated CSS, `is-initialised` and `is-measuring`) is internal and may change in any release. [Filters](#filters), [Live blocks](#live-blocks) and the [CSS variables](#css-variables) are listed with their features.

| Block | Elements | On the block, and states |
| --- | --- | --- |
| Accordion | The item is `.wp-block-matter-accordion-item`, with `__heading`, `__toggle` (the button), `__title`, `__panel` and `__content` | Item: `is-open`. An item the accordion opens by default has it before the script runs. |
| Tabs | `__nav`, `__list` (the tab list), `__tab` (a button, `aria-selected`), `__label` (in a tab button, and in the dropdown's `__current`), `__toggle` and `__current` (the dropdown button and the tab it shows), `__icon`, `__panels`; a panel is `.wp-block-matter-tab` with `__label` (its name without JavaScript) | `is-vertical`, `has-dropdown`, `has-dropdown-below-{breakpoint}`, `is-menu-open` (dropdown open). Panel: `is-active`. |
| Carousel | `__stage`, `__viewport`, `__track`, `__controls` (`.is-before`, `.is-stage` or `.is-after`) and its parts (see [Variants](#variants)): `__prev`, `__next`, `__dots` and `__dot`, `__progress` and `__progress-bar`, `__timer` and `__timer-bar`, `__counter` (`-current`, `-separator`, `-total`), `__play`, `__thumbnails` and `__thumbnail`, `__expand` | `is-style-{variant}`, `is-query` (the slides are a query's items), `has-image-aspect-ratio`, and the state classes under [Variants](#variants). |
| Gallery | `__items`, `__open` (a figure's enlarge button), `__more` ("View all"), `__caption-toggle`, and the lightbox: `__lightbox` (the dialog), `__close`, `__figure`, `__nav`, `__prev`, `__counter`, `__next` | `is-grid` or `is-carousel`; `has-columns` and `has-columns-{n}`; `has-captions-{tooltip,overlay,hidden}`. Lightbox: `[open]`, `is-closing`. |
| Modal | `.wp-block-matter-modal` is the `<dialog>`; around it `.wp-block-matter-modal-host` holds the trigger area `__trigger` (and the dialog); in the dialog `__close`, `__content` and, for a group, `__group-nav`, `__previous`, `__position`, `__next` | `[open]`, `is-closing`, `is-switching-in` and `is-switching-out` (between grouped modals). |
| Drawer | The same: `.wp-block-matter-drawer`, `-host`, `__trigger`, `__close`, `__content` | `is-position-start` or `is-position-end`; `[open]`, `is-closing`. |
| Collapsible | `.wp-block-matter-collapsible`, `__trigger`, `__content` | `is-open`. |
| Section | `.wp-block-{section}__inner`, and each slot `.wp-block-matter-slot.wp-block-{section}__{slot}` | `is-section`, `has-scheme` and `has-scheme-{slug}`, `is-style-{variant}` (the default's too), `alignfull`; slot: `is-empty`. |
| Whole-block link | `.matter-link` (the link), `.matter-link__cue` (the new-tab description) | `has-link`. |
| Button icon | `.wp-block-button__icon` in the link | `has-icon` on the link. |
| Menu | `.matter-menu` (the `<nav>`), `__items`, `__item` (each `<li>`), `__link` (`is-label` for an item with no address), `__toggle` and `__toggle-text`, `__submenu`, `__submenu-header`, `__back` and `__back-text`, `__parent-label`, `__view-all`, `__submenu-items`, `__description`, and in a megamenu `__columns`, `__column-items` and `__panel` | `matter-menu--{location}`; `is-horizontal` or `is-vertical`; `opens-on-hover` or `opens-on-click`; `is-type-{dropdown,accordion,drill-down}` (a responsive menu has `is-type-responsive` instead). Item: `has-submenu`, `is-open`, `is-column`, `is-megamenu` with `is-megamenu-{content,wide,full}`. Dropdown submenus: `is-positioned`, `is-flipped` (opened the other way) and `is-scrollable` (taller than the room, so it scrolls). |
| Panel | `.matter-panel` (the container), `__backdrop`, `__content` (the dialog), `__close` and `__close-label`; toggle: `.matter-panel-toggle` (with `data-matter-panel`, the ID of its panel), `__icon` (the three bars) and `__label` | Panel: `is-panel-{breakpoint}` (`is-panel-always` without one), `is-from-{start,end,top}`, `is-open`. Toggle: `is-panel-{breakpoint}`, `has-hamburger`, `has-hidden-label`, `is-active` while its panel is open. Inside a panel: `is-panel-only`, `is-inline-only`. |
| Page | | `<html>`: `matter-js`, `matter-late`, `matter-ready-{type}`, `has-overlay-open` (a modal or drawer is open), `has-panel-open`, `has-scroll-gutter` (see Accessibility under [CSS conventions](#css-conventions)). |

Any interactive block also gets `is-enhanced` once its script has started (see [Without JavaScript](#without-javascript)).

## CSS variables

### Menu

Runtime values, set on `.matter-menu`'s submenus.

| Variable | Default | |
|---|---|---|
| `--menu-offset-x`, `--menu-offset-y` | `0` | Runtime, on dropdown submenus: nudges them inside the viewport. |
| `--menu-max-height` | `none` | Runtime, on dropdown submenus: the room below, so long menus scroll. |
| `--menu-max-width` | `100vw` | Runtime, on megamenus: the room available. |
| `--menu-megamenu-width` | `100vw` | Runtime, on full-width megamenus: the viewport's width. |

### Gallery

On `:root` or `.wp-block-matter-gallery` (or one of its variants).

| Variable | Default | |
|---|---|---|
| `--gallery-gap` | `1rem` | Theme setting: the grid's gap. |
| `--gallery-min-width` | `10rem` | Theme setting: images never get narrower; the grid drops columns instead. |
| `--gallery-counter-width` | (from the count) | Runtime, on the lightbox's counter: room for the widest count ("12 / 12"), so the arrows stay put. |

### Carousel

On `.wp-block-matter-carousel` (or a variant's class).

| Variable | Default | |
|---|---|---|
| `--carousel-per-view` | `1` | Theme setting: slides in view (the slide width). A theme's own slide widths win too. |
| `--carousel-gap` | `0` | Theme setting: the gap between slides. |
| `--carousel-progress` | `0` | Runtime: how far through the carousel (0–1). |
| `--carousel-index` | — | Runtime: the current scroll position, from `0` (as the API's `index`). In the editor, on the progress control. |
| `--carousel-count` | — | Runtime: how many scroll positions there are (as the API's `count`). In the editor, on the progress control. |
| `--carousel-autoplay` | `5000ms` | Runtime: each slide's autoplay time. |

### Modal

On the modal's dialog.

| Variable | Default | |
|---|---|---|
| `--modal-max-inline-size` | `calc(100vw - 2rem)` | Theme setting: the most the dialog's width can be, so it fits the screen whatever its `width`. A full-screen variant sets it to `100vw`. |
| `--modal-switch` | `1` | Runtime, while moving between grouped modals: `1` for next, `-1` for previous. |

### Images

Inline on galleries and image carousels, from the aspect ratio the client picks (the variant's ratio is the default). To change a crop for a variant, set `aspect-ratio` on its images with a class selector; there's no need to override the variable.

| Variable | Default | |
|---|---|---|
| `--image-aspect-ratio` | `auto` | Runtime: the crop. |
| `--image-object-fit` | `cover` | Runtime: `contain` when the ratio is `auto`. |

### Editor

The editor also sets `--button-icon` and `--image-focal-point` on blocks in the canvas, for its button icon and focal point previews.

## Hooks

Every hook Matter fires, with its arguments, except the [Filters](#filters), [Live blocks](#live-blocks) and [Prerendered loop items](#prerendered-loop-items) hooks, which are listed with their features. Names follow `matter_{area}_{thing}`: the area is the feature or block (`menu`, `archive`, `settings`, `icon`, `loop_item`…). Filters return the (possibly changed) first argument; the arguments after it are context. A hook not listed here is internal and may change in any release.

**Blocks**

| Hook | Arguments and what it does |
| --- | --- |
| `matter_register_block` | `bool $register, string $name, string $folder`: whether a block registers. `$name` is the block's name (`matter/carousel`), `$folder` its build folder. The Gravity Form block starts off, and its integration turns it on. Use one callback to opt out of several blocks. |
| `matter_hidden_blocks` | `string[] $blocks`: block names hidden from the inserter because Matter replaces them. |
| `matter_allowed_blocks` | `string[] $blocks, WP_Block_Editor_Context $editor_context`: the blocks content editors can add (`namespace/*` allowed). Called per editor, so the list can depend on the post type. |
| `matter_template_parts` | `array<string,string> $parts`: slug => title of the theme's template parts the block offers and renders. |
| `matter_carousel_slides` | `array $types`: block name => label, or `[ 'label', 'variant', 'within' ]`, the carousel's slide types. |
| `matter_query_blocks` | `array<string,string[]> $blocks`: query block name => the displays it can be shown as. |
| `matter_query_loops` | `array<string,string> $loops`: loop template block name => `post` or `term`. |
| `matter_query_display_post_types` | `array $types`: the post types a posts carousel, accordion or tabs can list (`[ 'name', 'label' ]` each). |
| `matter_loop_item_pattern` | `?string $slug, string $post_type, string $block, string $variant`: the loop item's pattern for a post. |
| `matter_loop_item_term_pattern` | `?string $slug, string $taxonomy, string $block, string $variant`: the same for a term. |
| `matter_link_label` | `string $label, array $block`: the hidden label of a whole-block link without a heading (default: the block's first paragraph or image description, else "Read more"; "(opens in a new tab)" is added after it, as in the link's name). `$block` is the parsed block. |
| `matter_tab_label_level` | `int $level, array $attributes`: the heading level (2 to 6) of a tab panel's name, shown without JavaScript. `$attributes` are the tab's. |
| `matter_gallery_view_all_text` | `string $text, int $total`: the gallery's "View all" button text. |
| `matter_overlay_close_label` | `string $label, string $block_class`: the hidden label of an overlay's close button (default "Close"). `$block_class` is the block's class, e.g. `wp-block-matter-modal`. |

**Theme, schemes, variants, breakpoints, icons**

| Hook | Arguments and what it does |
| --- | --- |
| `matter_theme_namespaces` | `string[] $namespaces`: the theme's namespace(s), most specific first; a string is fine. Prefix of its pattern slugs and its icon collection. The same list as `theme_namespaces()` returns. |
| `matter_schemes` | `array $schemes`: colour schemes keyed by slug. |
| `matter_default_scheme` | `string $default, array $schemes`: the default scheme's slug. |
| `matter_scheme_labels` | `array $labels`: scheme slug => label shown in the editor. |
| `matter_variants` | `array $variants`: variants keyed by block name, then slug. |
| `matter_breakpoints` | `array $breakpoints`: name => min-width, in `px`, `em` or `rem` (a bare number is px; all are used as px, an em being 16px). Another unit is ignored with a notice. |
| `matter_icon_theme_collection` | `array $args`: the theme's icon collection: `collection` (slug), `label`, `directories`. |
| `matter_icon_collections` | `string[] $collections`: collections editors can choose icons from; empty allows all. |

**Menus**

| Hook | Arguments and what it does |
| --- | --- |
| `matter_menu_args` | `array $args`: the arguments `Matter\menu()` renders with. |
| `matter_menu_back_text` | `string $text, array $context`: the drill-down back button. `$context` is the parent item's label and url. |
| `matter_menu_view_all_text` | `string $text, array $context`: the drill-down "View all" link; same `$context`. |
| `matter_megamenu_panels` | `array<string,string> $panels`: slug => title of the panels a menu item can show. |

**Settings**

| Hook | Arguments and what it does |
| --- | --- |
| `matter_settings_fields` | `array $sections`: the site settings' fields, in sections keyed by slug. |
| `matter_settings_capability` | `string $capability`: who can edit them (default `edit_theme_options`). |
| `matter_settings_page_title` | `string $title`: the page's and menu item's title. |
| `matter_settings_parent` | `string $parent`: the admin menu it sits under (default `themes.php`; empty for a top-level item). |
| `matter_settings_saved` (action) | `array $clean`: after the settings are saved. |

**Archives**

| Hook | Arguments and what it does |
| --- | --- |
| `matter_archive_lowercase_names` | `bool $lowercase`: whether registered taxonomy and post type names are lowercased where archive entries' descriptions use them mid-sentence. True for English locales (`en_*`), false for others, which keep the registered case. |
| `matter_archive_default_content` | `string $content, Target $target`: the content of an archive without an entry. `Target` is `Eighteen73\Matter\Archives\Target`. |
| `matter_archive_paged_content` | `string $content, Target $target`: the content around the list on page 2 and later, in place of the entry's. Default: the archive's title as the H1, then the list. |
| `matter_archive_term_image_id` | `int $image, WP_Term $term`: a term archive's image (attachment ID). |
| `matter_archive_post_type_title` | `?string $title, string $post_type`: a post type archive's title; null works it out. |

**Integrations**

| Hook | Arguments and what it does |
| --- | --- |
| `matter_integrations` | `array $classes`: integration class names. |

**Editor (`wp.hooks` filters)**

| Hook | Arguments and what it does |
| --- | --- |
| `matter.queryDisplay.carouselTemplate` | `?array $template, string $name, string $style`: the blocks of a new carousel of a query block's items. |
| `matter.queryDisplay.displayAttributes` | `object $changes, string $name, object $attributes, object $display`: attributes that mark a displayed query as Matter's. |
| `matter.carousel.queryOptions` | `array $options, object $theme`: query blocks the carousel picker offers (`{ name, title, description }`). |

## Integrations

Matter's PHP never calls another plugin outside an integration. What it does with WooCommerce and Gravity Forms lives in an integration (`includes/classes/Integrations/`), which boots on `plugins_loaded` only when that plugin is active, and adds to Matter through the filters below. Without the plugin, nothing of it loads. One part of an integration sits with Matter's blocks: the Gravity Form and Quick add blocks' sources are in `src/blocks/` and the block registry lists their folders (`INTEGRATION_BLOCKS`), so it builds like the other blocks, but it registers only when the integration turns it on.

| Integration | Boots when | Adds |
| --- | --- | --- |
| WooCommerce (`Integrations\WooCommerce\WooCommerce`) | `class_exists( 'WooCommerce' )` | The Product Collection as a query block shown as a carousel, and its product template as a loop template (so products get `loop-item-product`). Products out of the posts displays' choices. The shop page's title for the products archive, and a product category's thumbnail as its archive image. An editor script (`build/integrations/woocommerce/editor.js`): the "Products carousel" collection, the carousel picker's Products option, and the attributes that mark a products carousel as Matter's. [Filters](#filters) for products: the Product Collection as a filterable listing, and sources for product categories, tags, brands and attributes, price, stock and rating, with WooCommerce's parameters and counts; WooCommerce's own filter blocks are hidden. [Prerendered loop items](#prerendered-loop-items) for products: rendered without the shopper's cart, and kept without the cart's state or the `first`, `last` and `sale` classes, with the product's data for its Add to Cart button (without prices); WooCommerce's version is part of their version. A Product Collection's query vars without filters (`matter_filters_base_query_vars`), as WooCommerce's filter blocks read them. Price filters and sorting by the shopper's own prices (`Integrations\WooCommerce\OwnPrices`), when a pricing plugin says they have them. The [Quick add](#quick-add) block and the content it loads (`Integrations\WooCommerce\QuickAdd`). |
| Gravity Forms (`Integrations\GravityForms\GravityForms`) | `class_exists( 'GFAPI' )` | Registers `matter/gravity-form`, hides `gravityforms/form`, gives the block's editor its forms, and keeps forms out of Interactivity API hydration (`data-wp-ignore`). |

The hooks they use are open to a project's own code, or its own integration:

| Filter | Value |
| --- | --- |
| `matter_integrations` | Integration classes (implementing `Eighteen73\Matter\Integrations\Integration`: `can_boot()` and `boot()`). A project can add its own. |
| `matter_query_blocks` | Query block name => the displays it can be shown as (`carousel`, `accordion`, `tabs`). Core's: `core/query` (all three) and `core/terms-query` (carousel). |
| `matter_query_loops` | Loop template block name => `post` or `term`. Core's: `core/post-template`, `core/term-template`. Every loop template's list gets the class `matter-query-list`. |
| `matter_query_display_post_types` | The post types a posts carousel, accordion or tabs can list. |
| `matter_archive_post_type_title` | A post type archive's title (null to work it out). |
| `matter_archive_term_image_id` | A term archive's image, an attachment ID (core terms have none). |
| `matter_hidden_blocks` | Blocks hidden from the inserter because Matter replaces them. |
| `matter_register_block` | `$register, $name, $folder`: whether one of Matter's blocks registers. Blocks for another plugin's content (`matter/gravity-form`, `matter/quick-add`) start off. |

In the editor, an integration's script loads after Matter's (`matter-editor` is its dependency) and adds to it with these `wp.hooks` filters: `matter.queryDisplay.carouselTemplate` (a new carousel of a query block's items), `matter.queryDisplay.displayAttributes` (the attributes that mark a displayed query as Matter's) and `matter.carousel.queryOptions` (the carousel picker's query options). `window.matterEditor.queryDisplay` has the helpers they need (`ATTRIBUTE`, `ITEMS`, `isPostEditor()`, `queryExample()`).

## Theme contract

What a theme's files and saved content depend on. Each project's theme is its own copy and isn't updated with Matter, so these change only in a major version, with a changelog entry. When a change affects saved content, the release that makes it adds a `wp matter migrate` WP-CLI command (with `--dry-run`) to convert existing content. No such change has been made yet, so the command doesn't exist yet. Everything else (editor internals, PHP classes, JavaScript modules) can change in any release.

The contract's markup is checked by snapshot tests (`tests/php/__snapshots__`); a change to a snapshot is a contract change.

- **Block names and attributes** saved in templates and content: `matter/*` blocks, `matterDisplay` (`type`, `style`, `scheme` and the block's settings) on queries (Query Loop, Product Collection, and `core/terms-query` as a carousel), the posts variations' `namespace` (`matter/carousel-posts`, `matter/accordion-posts`, `matter/tabs-posts`) and the products carousel's `collection: matter/product-collection/carousel`.
- **Theme files Matter looks for:** `template-parts/{slug}.php` (with `Title:` headers, and the block's context as `$args`), `template-parts/megamenu/*.php`, `assets/svg/icons/*.svg`, and the loop item patterns (`{namespace}/loop-item-{post_type}`, `{namespace}/loop-item`, and `-carousel`, `-accordion` and `-tabs` ones, with `-{variant}` after those for a variant; for terms `{namespace}/loop-item-term-{taxonomy}`, `{namespace}/loop-item-term` and their `-carousel` ones; in the order under [Loop items](#loop-items)).
- **Hooks and functions** in this README (the [Hooks](#hooks) list and the Filters, Live blocks and Prerendered sections: `matter_*`, and `menu()`, `panel()`, `panel_toggle()` (with `get_menu()`, `get_panel()` and `get_panel_toggle()`, which return the HTML), `setting()`, `slots()` and `theme_namespaces()` in the `Eighteen73\Matter` namespace), and the `matter/setting` and `matter/archive` bindings sources.
- **Markup theme CSS targets:** the block classes and BEM elements in [CSS classes](#css-classes) and the other sections (e.g. `.wp-block-matter-carousel__viewport` and `__track`; in a posts, products or terms carousel the slides are the items of the post, product or term template inside the track, whose list has the class `matter-query-list` (`.matter-query-list > li.wp-block-term` for terms); in an accordion or tabs of posts the items are inside the post template's list, `.matter-query-list`), state classes (`is-*`, `has-*`), live block placeholders (`.matter-live.is-{block}`, `data-matter-live`), the `--scheme--*` roles, the `--wp--custom--scheme--{slug}--{role}` variables they're read from (for schemes in `theme.json`) and the variables under [CSS variables](#css-variables).
- **Icon names** (`{collection}/{icon}`), saved in content (a button's `matterIcon`, a tab's `icon`).
- **Stored data**, which content and the database hold and a theme may read:

  | Where | Key | Value |
  | --- | --- | --- |
  | Block attributes (saved in content) | `matterId` (tabs, accordions, query displays), `overlayId` (modals, drawers, collapsibles), `matterLink` (`{ url, opensInNewTab }`), `matterIcon` (button), `icon` (tab), `matterDisplay` (queries), `scheme`; and the HTML anchor | An ID or name as described with each block; the only IDs that stay the same (see [IDs are unique on a page](#blocks)). |
  | Post meta on posts with a featured image | `_thumbnail_focal_point` | `{ "x": 0.2, "y": 0.8 }`, each 0 to 1: the featured image's focal point. Registered, with REST access, for post types that support thumbnails. |
  | Post meta on menu items | `_matter_megamenu` | `1` when the top-level item is a megamenu (absent otherwise). |
  | | `_matter_megamenu_width` | `content`, `wide` (the default) or `full`. |
  | | `_matter_megamenu_panel` | A panel's slug, a file in `template-parts/megamenu/` (the file name without `.php`). |
  | Archive entries (post type `matter_archive`) | `_matter_archive_target` | Which archive the entry is for: `post_type:{name}` (`post_type:product`), `taxonomy:{name}` (all terms), `term:{taxonomy}:{id}` (`term:product_cat:42`), `author`, `date`, `search` or `404`. |
  | | `_matter_archive_cascade` | `1` when it also shows further down: a term's on its child terms, a post type's on its category and tag pages (and, for the blog, author and date archives). |
  | Option | `matter_site_settings` | The site details, `{ section: { field: value } }` as the settings fields declare them, sanitised on save and merged over what is stored (a save leaves out nothing it isn't sent). |
  | Browser `localStorage` | `matter_overlay_dismissed_{overlayId}` | A time in milliseconds (`Date.now()`) until which a dismissed overlay stays closed after its automatic open ("stay closed for N days"). Only for an overlay with a saved ID. |

  A change to any of these is a breaking change, so it waits for a major version.

**The default skin** (everything in `:where()`) is minimal: what a block needs to be usable and accessible on a theme with no styles for it (unstyled buttons, icons, the scheme's background and text colours, a backdrop, spacing, motion). It isn't a design: no radii, shadows, font weights or decorative borders. Themes are expected to style every Matter block they use (Pulsar ships base styles for each), and not to rely on the skin.

The skin changes only in a major version, except to fix a bug or an accessibility failure. Every change, in any release, is listed under **Visual changes** in the changelog.

## Translation

Matter's text domain is `matter`. The strings are in `languages/matter.pot`, which is committed (translators and reviewers work from it, and a changed string shows in a diff). Regenerate it with `npm run make-pot` whenever strings change, and before tagging a release.

Translations (`matter-{locale}.mo` and `.po`) go in `languages/` (or, for a site, `wp-content/languages/plugins/`). PHP strings load from there. The editor's JavaScript strings load from JSON files named for the built script, so convert a `.po` once the plugin is built (`wp i18n make-json languages --no-purge`, after pointing the `.po`'s references at `build/`); `languages/` is passed to `wp_set_script_translations()`, and Matter also looks there for its blocks' scripts. Labels that need a count (a carousel's "1 of 3", the lightbox's "Image 2 of 5") are translated in PHP and filled in by the browser, and read `%d`, `%s` and numbered `%1$d`.

## Development

Node 26 (the LTS, in `.nvmrc`) and npm 11.

```bash
npm install
npm run start   # watch
npm run build   # production build (empties build/ first)
npm run lint:js && npm run lint:css && composer run lint
```

**Tests** run against [wp-env](https://www.npmjs.com/package/@wordpress/env) (Docker): WordPress, WooCommerce, Matter as a must-use plugin and a small fixture theme (`tests/fixtures/matter-test-theme`). They use `build/`, so build first.

There are two sites, each with its own containers and database: a development site to look around (`.wp-env.json`, http://localhost:8888) and a test site (`.wp-env.tests.json`, http://localhost:8889) that PHPUnit reinstalls and the browser tests fill. Keep the two configs alike apart from their ports. To change the test site for a run (another WordPress, say), put the changes in `.wp-env.tests.override.json` (git-ignored).

```bash
npm run env:start          # the development site
npm run env:start:tests    # the test site (the browser tests start it if it isn't running)
npm run env:stop           # both
npm run test:unit    # JavaScript unit tests
npm run test:php     # PHPUnit, including contract snapshots (or composer test)
npm run test:php:update   # PHPUnit, writing the contract snapshots afresh
npm run test:e2e     # browser tests with Playwright and axe (npx playwright install chromium firefox webkit first)
npm run env:start:tests:nowc   # the test site without WooCommerce (see below)
npm run test:php:nowc          # PHPUnit on that site, with no Gravity Forms stub
npm run test:e2e:nowc          # the browser smoke specs on that site
```

PHPUnit never loads WooCommerce (its tables have their own prefix, where no plugin is active), and loads a stub of Gravity Forms' API (`tests/fixtures/gravity-forms-stub`) so that integration and its block can be tested. `test:php` skips the tests tagged `without-plugins`, which need Gravity Forms absent: a saved Gravity Form block and a saved Products carousel, rendering nothing and raising no warning. `test:php:nowc` runs them on a site without WooCommerce (`.wp-env.tests.nowc.json`), without the stub, and fails on any skipped test. That site uses port 8889 like the test site, so stop one before starting the other (`npm run env:stop`); a browser run says so if it finds the wrong one.

CI runs the linters and all three suites on pushes to `next` and pull requests (with PHPUnit and the browser smoke specs again on the site without WooCommerce), and weekly against WordPress nightly and the latest WooCommerce (`.github/workflows/compatibility.yml`).

Lefthook runs the linters on commit. `npm install` sets up the hook only in Matter's own repository (`bin/install-hooks.js`, using lefthook from npx), so building Matter inside a project leaves the project's hooks alone. If commits stop running the linters ("Can't find lefthook"), run `npm run prepare`. **Dependencies are locked** by `package-lock.json` and `composer.lock` (CI installs with `npm ci`), and the shared GitHub workflows (`release.yml`, `lint.yml`) are referenced by commit, not branch, so a change to their repository can't change Matter's release: bump the commit deliberately.

**Releasing.** Pushing to `main` runs the shared release workflow (`.github/workflows/release.yml`), which builds with Node 26, installs Composer's production dependencies (`--no-dev --optimize-autoloader`) and updates the built `release` branch, with `build/` and `vendor/` committed, and tags the release. Before merging one, run `npm run make-pot` and complete the [changelog](CHANGELOG.md): new hooks, renames and every change to the skin.
