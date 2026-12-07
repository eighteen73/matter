/**
 * A new item like an existing one, for "Add slide" and "Add {item}": the same
 * block with its settings (style, scheme, heading level, placeholders…) and
 * the same blocks inside, but none of its content, so a new card looks like
 * the card before it rather than a bare default one.
 *
 * Content is what the block type marks as such (`role: content`, as for
 * pattern overrides and content-only editing: text, links, an image), and
 * browser-only data (`role: local`, an upload in progress). An item's
 * identity isn't copied either: its anchor, its IDs (Matter gives each block
 * a new one) and its metadata (name, bindings). A list or a row of buttons
 * keeps one empty item.
 */

/**
 * WordPress dependencies
 */
import { createBlock, getBlockType } from '@wordpress/blocks';

// An item's own identity, never copied.
const IDENTITY = ['anchor', 'metadata', 'matterId', 'overlayId'];

// Lists of like items, which keep one.
const ONE_ITEM = ['core/list', 'core/buttons', 'core/social-links'];

/**
 * Whether an attribute is content (or browser-only).
 *
 * @param {Object} [definition] Attribute definition.
 * @return {boolean} Content.
 */
const isContent = (definition) =>
	['content', 'local'].includes(
		definition?.role ?? definition?.__experimentalRole
	);

/**
 * A blank copy of a block.
 *
 * @param {Object}   block                  Block (`name`, `attributes`, `innerBlocks`).
 * @param {Object}   [options]
 * @param {Function} [options.create]       Creates a block (default: `createBlock`).
 * @param {Function} [options.attributesOf] A block type's attribute definitions.
 * @return {Object} New block.
 */
export function blankCopy(
	block,
	{
		create = createBlock,
		attributesOf = (name) => getBlockType(name)?.attributes ?? {},
	} = {}
) {
	const definitions = attributesOf(block.name);
	const attributes = Object.fromEntries(
		Object.entries(block.attributes ?? {}).filter(
			([key]) => !IDENTITY.includes(key) && !isContent(definitions[key])
		)
	);
	const inner = ONE_ITEM.includes(block.name)
		? block.innerBlocks.slice(0, 1)
		: block.innerBlocks;

	return create(
		block.name,
		attributes,
		inner.map((child) => blankCopy(child, { create, attributesOf }))
	);
}

/**
 * The item a new one copies and follows: the one the selection is in, or the
 * list's last item of the kind.
 *
 * @param {Object[]} items  The list's blocks.
 * @param {string}   [name] The kind of item (any, if not given).
 * @param {string}   [from] The item the selection is in.
 * @return {{ source: Object|undefined, index: number }} The item to copy and
 *                                                       where the new one goes.
 */
export function nextItem(items, name, from) {
	const matches = (block) => !name || block.name === name;
	const selected = items.findIndex(
		(block) => block.clientId === from && matches(block)
	);

	if (selected !== -1) {
		return { source: items[selected], index: selected + 1 };
	}

	const last = items.findLastIndex(matches);

	return {
		source: last === -1 ? undefined : items[last],
		index: items.length,
	};
}
