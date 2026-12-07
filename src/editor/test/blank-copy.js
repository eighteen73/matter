/**
 * Internal dependencies
 */
import { blankCopy, nextItem } from '../blank-copy';

// Provided by WordPress, not installed; the tests pass their own.
jest.mock(
	'@wordpress/blocks',
	() => ({ createBlock: jest.fn(), getBlockType: jest.fn() }),
	{ virtual: true }
);

const DEFINITIONS = {
	'pulsar/card': { scheme: {}, className: {} },
	'matter/slot': { name: {} },
	'core/heading': { content: { role: 'content' }, level: {} },
	'core/paragraph': { content: { role: 'content' }, placeholder: {} },
	'core/image': {
		id: { role: 'content' },
		url: { role: 'content' },
		alt: { role: 'content' },
		blob: { role: 'local' },
		sizeSlug: {},
	},
	'core/list': { ordered: { role: 'content' } },
	'core/list-item': { content: { role: 'content' } },
	'matter/tab': { label: { role: 'content' }, icon: {} },
};

const block = (name, attributes = {}, innerBlocks = []) => ({
	name,
	clientId: `${name}-${Math.random()}`,
	attributes,
	innerBlocks,
});

const options = {
	create: (name, attributes, innerBlocks) => ({
		name,
		attributes,
		innerBlocks,
	}),
	attributesOf: (name) => DEFINITIONS[name] ?? {},
};

const strip = ({ name, attributes, innerBlocks }) => ({
	name,
	attributes,
	innerBlocks: innerBlocks.map(strip),
});

describe('blankCopy', () => {
	it('keeps settings and structure, not content or uploads', () => {
		const card = block(
			'pulsar/card',
			{ className: 'is-style-icon', scheme: 'accent' },
			[
				block('matter/slot', { name: 'media' }, [
					block('core/image', {
						id: 12,
						url: 'icon.svg',
						alt: 'Leaf',
						blob: 'blob:1',
						sizeSlug: 'full',
					}),
				]),
				block('matter/slot', { name: 'content' }, [
					block('core/heading', { content: 'Growing', level: 4 }),
					block('core/paragraph', {
						content: 'Text',
						placeholder: 'Describe this step…',
					}),
				]),
			]
		);

		expect(strip(blankCopy(card, options))).toEqual({
			name: 'pulsar/card',
			attributes: { className: 'is-style-icon', scheme: 'accent' },
			innerBlocks: [
				{
					name: 'matter/slot',
					attributes: { name: 'media' },
					innerBlocks: [
						{
							name: 'core/image',
							attributes: { sizeSlug: 'full' },
							innerBlocks: [],
						},
					],
				},
				{
					name: 'matter/slot',
					attributes: { name: 'content' },
					innerBlocks: [
						{
							name: 'core/heading',
							attributes: { level: 4 },
							innerBlocks: [],
						},
						{
							name: 'core/paragraph',
							attributes: { placeholder: 'Describe this step…' },
							innerBlocks: [],
						},
					],
				},
			],
		});
	});

	it('leaves out identity', () => {
		const tab = block('matter/tab', {
			label: 'One',
			icon: 'leaf',
			anchor: 'one',
			metadata: { name: 'First' },
		});

		expect(blankCopy(tab, options).attributes).toEqual({ icon: 'leaf' });
	});

	it('keeps one item of a list', () => {
		const list = block('core/list', { ordered: true }, [
			block('core/list-item', { content: 'a' }),
			block('core/list-item', { content: 'b' }),
		]);

		expect(strip(blankCopy(list, options))).toEqual({
			name: 'core/list',
			attributes: {},
			innerBlocks: [
				{ name: 'core/list-item', attributes: {}, innerBlocks: [] },
			],
		});
	});
});

describe('nextItem', () => {
	const items = [
		block('matter/filter'),
		block('core/paragraph'),
		block('matter/filter'),
		block('core/separator'),
	];

	it('follows the item the selection is in', () => {
		expect(nextItem(items, 'matter/filter', items[0].clientId)).toEqual({
			source: items[0],
			index: 1,
		});
	});

	it("otherwise copies the last of the kind, at the list's end", () => {
		expect(nextItem(items, 'matter/filter')).toEqual({
			source: items[2],
			index: 4,
		});
	});

	it('ignores a selected block of another kind', () => {
		expect(nextItem(items, 'matter/filter', items[1].clientId).source).toBe(
			items[2]
		);
	});

	it('copies nothing from an empty list', () => {
		expect(nextItem([], 'matter/filter')).toEqual({
			source: undefined,
			index: 0,
		});
	});
});
