/**
 * WordPress dependencies
 */
import {
	BlockControls,
	InspectorControls,
	store as blockEditorStore,
	useBlockProps,
	useInnerBlocksProps,
} from '@wordpress/block-editor';
import {
	TextControl,
	ToolbarButton,
	ToolbarGroup,
} from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { useEffect, useMemo } from '@wordpress/element';
import { __ } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import { ToolsPanel, ToolsPanelItem } from '../../components/compat';
import {
	CarouselFrame,
	carouselClasses,
	selectedSlideIndex,
	useLiveCarousel,
	variantOptions,
} from '../../carousel/editor/live-carousel';
import { useAddSlide } from '../../carousel/editor/use-add-slide';
import {
	AspectRatioControl,
	aspectRatioStyle,
	useAspectRatios,
} from '../../components/aspect-ratio';
import {
	GalleryMediaUpload,
	useGalleryMedia,
} from '../../components/gallery-media';
import SlidePicker, { slideTypesFor, themeSlideTypes } from './slide-picker';
import { queryBlocks } from '../../query-display/templates';

// With theme slide types, slides are limited to images and the types this
// carousel has (slideTypesFor(): a type with `within` only inside those
// blocks). Posts and products carousels are query blocks of their own.
const allowedSlides = (types) => {
	if (!Object.keys(themeSlideTypes()).length) {
		return undefined;
	}

	return [
		...new Set([
			'core/image',
			...Object.keys(types).filter(
				(name) => !queryBlocks().includes(name)
			),
		]),
	];
};

/**
 * A live carousel: the variant (block style) decides behaviour and the theme's
 * CSS decides slide widths, as on the front end. Slides can't be dragged in
 * the editor; use the arrows, dots or select a block to move.
 *
 * @param {Object}   props
 * @param {Object}   props.attributes    Block attributes.
 * @param {Function} props.setAttributes Attribute setter.
 * @param {string}   props.clientId      Block client ID.
 * @return {Element} Carousel editor.
 */
export default function Edit({ attributes, setAttributes, clientId }) {
	const options = variantOptions('matter/carousel', attributes.className);
	const carousel = useLiveCarousel(options);

	const selectedSlide = useSelect(
		(select) => selectedSlideIndex(select, clientId, blockEditorStore),
		[clientId]
	);
	const { slideCount, addSlide } = useAddSlide(clientId);
	const { scrollToSlide } = carousel;

	// Bring the slide being edited into view.
	useEffect(() => {
		scrollToSlide(selectedSlide);
	}, [selectedSlide, slideCount, scrollToSlide]);

	// A carousel holding a Query Loop or Product Collection (made before
	// those were carousels themselves) becomes that query.

	// Image-only carousels (e.g. a slideshow) are managed like a gallery.
	const media = useGalleryMedia(clientId);
	const isImages = media.isImageOnly;

	// Image slides share an aspect ratio (the variant's by default).
	const aspectRatios = useAspectRatios();
	const currentRatio =
		attributes.aspectRatio || options.aspectRatio || 'auto';
	const ratioStyle = isImages
		? aspectRatioStyle(currentRatio, aspectRatios)
		: undefined;

	const blockProps = useBlockProps({
		className: [
			carouselClasses(carousel),
			ratioStyle && 'has-image-aspect-ratio',
		]
			.filter(Boolean)
			.join(' '),
		style: ratioStyle,
	});
	// The blocks it's inside, for slide types limited to some (`within`).
	const ancestors = useSelect(
		(select) => {
			const { getBlockParents, getBlockName } = select(blockEditorStore);

			return getBlockParents(clientId).map(getBlockName).join(',');
		},
		[clientId]
	);
	const types = useMemo(
		() => slideTypesFor(ancestors ? ancestors.split(',') : []),
		[ancestors]
	);
	const allowedBlocks = useMemo(() => allowedSlides(types), [types]);
	const innerBlocksProps = useInnerBlocksProps(
		{ className: 'wp-block-matter-carousel__track' },
		{
			allowedBlocks,
			orientation: 'horizontal',
			renderAppender: false,
		}
	);

	// A new carousel: choose what the slides will be.
	if (!slideCount) {
		return (
			<div {...blockProps}>
				<SlidePicker
					clientId={clientId}
					className={attributes.className}
					types={types}
					setAttributes={setAttributes}
					onImages={media.update}
				/>
			</div>
		);
	}

	return (
		<>
			{isImages && (
				<BlockControls group="other">
					<GalleryMediaUpload
						ids={media.ids}
						onSelect={media.update}
						render={({ open, label }) => (
							<ToolbarButton onClick={open}>
								{label}
							</ToolbarButton>
						)}
					/>
				</BlockControls>
			)}
			{!isImages && (
				<BlockControls group="block">
					<ToolbarGroup>
						<ToolbarButton onClick={() => addSlide()}>
							{__('Add slide', 'matter')}
						</ToolbarButton>
					</ToolbarGroup>
				</BlockControls>
			)}
			<InspectorControls>
				<ToolsPanel
					label={__('Settings', 'matter')}
					resetAll={() =>
						setAttributes({
							label: undefined,
							aspectRatio: undefined,
						})
					}
				>
					<ToolsPanelItem
						label={__('Name', 'matter')}
						hasValue={() => !!attributes.label}
						onDeselect={() => setAttributes({ label: undefined })}
						isShownByDefault
					>
						<TextControl
							__nextHasNoMarginBottom
							__next40pxDefaultSize
							label={__('Name', 'matter')}
							help={__(
								'Describes the carousel to screen readers, e.g. "Customer stories".',
								'matter'
							)}
							value={attributes.label ?? ''}
							onChange={(label) => setAttributes({ label })}
						/>
					</ToolsPanelItem>
					{isImages && (
						<ToolsPanelItem
							label={__('Aspect ratio', 'matter')}
							hasValue={() => !!attributes.aspectRatio}
							onDeselect={() =>
								setAttributes({ aspectRatio: undefined })
							}
							isShownByDefault
						>
							<AspectRatioControl
								value={currentRatio}
								presets={aspectRatios}
								onChange={(value) =>
									setAttributes({ aspectRatio: value })
								}
							/>
						</ToolsPanelItem>
					)}
				</ToolsPanel>
			</InspectorControls>
			<div {...blockProps}>
				<CarouselFrame
					carousel={carousel}
					options={options}
					thumbnails={isImages ? media.urls : []}
				>
					<div
						className="wp-block-matter-carousel__viewport"
						ref={carousel.ref}
					>
						<div {...innerBlocksProps} />
					</div>
				</CarouselFrame>
			</div>
		</>
	);
}
