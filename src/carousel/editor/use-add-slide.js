/**
 * WordPress dependencies
 */
import { store as blockEditorStore } from '@wordpress/block-editor';
import { createBlock } from '@wordpress/blocks';
import { useDispatch, useRegistry, useSelect } from '@wordpress/data';

/**
 * Internal dependencies
 */
import { blankCopy, nextItem } from '../../editor/blank-copy';

/**
 * Add a slide to a carousel: a blank copy of the slide being edited, after
 * it, or of the last slide, at the end (e.g. another card, in the same style
 * and scheme); an image if there are none.
 *
 * @param {string} clientId Carousel client ID.
 * @return {Object} `lastSlide` (block), `slideCount` and `addSlide( from )`
 *                  (`from`: the slide the selection is in, if any).
 */
export function useAddSlide(clientId) {
	const { lastSlide, slideCount } = useSelect(
		(select) => {
			const blocks = select(blockEditorStore).getBlocks(clientId);

			return {
				lastSlide: blocks[blocks.length - 1],
				slideCount: blocks.length,
			};
		},
		[clientId]
	);
	const registry = useRegistry();
	const { insertBlock } = useDispatch(blockEditorStore);

	const addSlide = (from) => {
		const slides = registry.select(blockEditorStore).getBlocks(clientId);
		const { source, index } = nextItem(slides, undefined, from);

		insertBlock(
			source ? blankCopy(source) : createBlock('core/image'),
			index,
			clientId
		);
	};

	return { lastSlide, slideCount, addSlide };
}
