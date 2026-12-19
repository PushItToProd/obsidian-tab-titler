import assert from 'node:assert/strict';
import test from 'node:test';
import { compileRule, loadRules, tabTitle } from '../src/rules.ts';
import { TabTitles } from '../src/tabs.ts';
const timestamp = compileRule({ pattern: '(\\d{12})\\s+(.+)', replacement: '\\2' });

test('strip only a complete timestamp prefix', () => {
	assert.equal(tabTitle('202611010637 agent skills and plugins to check out', [timestamp]),
		'agent skills and plugins to check out');
	for (const title of ['my note', '2026-11-01', '45 ideas', '123 test', '20261101063',
		'prefix 202611010637 note', '202611010637']) {
		assert.equal(tabTitle(title, [timestamp]), title);
	}
});

test('anchor alternatives and stop after the first valid match', () => {
	const either = compileRule({ pattern: 'a|b', replacement: 'b' });
	const any = compileRule({ pattern: '.*', replacement: 'other' });
	const invalid = compileRule({ pattern: '[', replacement: 'bad' });
	assert.ok(invalid.error);
	assert.equal(tabTitle('ab', [either]), 'ab');
	assert.equal(tabTitle('a', [invalid, either, any]), 'b');
	assert.equal(tabTitle('a', [any, either]), 'other');
	assert.equal(tabTitle('a', []), 'a');
});

test('expand captures once and preserve literal dollars and escaped backslashes', () => {
	const rule = compileRule({ pattern: '(.*) (.*)', replacement: '\\2 $1 \\\\1 \\1' });
	assert.equal(tabTitle('hello world', [rule]), 'world $1 \\1 hello');
});

test('redraw and restore only the Markdown tab label', t => {
	let redraw;
	globalThis.MutationObserver = class {
		constructor(callback) { redraw = callback; }
		observe() {}
		disconnect() {}
	};
	t.after(() => { delete globalThis.MutationObserver; });
	const title = '202611010637 my.note';
	const label = { textContent: title };
	const state = { file: 'folder/' + title + '.md' };
	const leaf = { tabHeaderInnerTitleEl: label, getViewState: () => ({ state }) };
	const tabs = new TabTitles({ getLeavesOfType(type) {
		assert.equal(type, 'markdown');
		return [leaf];
	} }, [timestamp]);
	tabs.refresh();
	assert.equal(label.textContent, 'my.note');
	label.textContent = title;
	redraw();
	assert.equal(label.textContent, 'my.note');
	tabs.restore();
	assert.equal(label.textContent, title);
	tabs.refresh();
	state.file = 'folder/new.md';
	label.textContent = 'new';
	tabs.refresh();
	assert.equal(label.textContent, 'new');
});

test('a new file can have the same title as the previous replacement', t => {
	globalThis.MutationObserver = class {
		observe() {}
		disconnect() {}
	};
	t.after(() => { delete globalThis.MutationObserver; });
	const state = { file: '202611010637 note.md' };
	const label = { textContent: '202611010637 note' };
	const leaf = { tabHeaderInnerTitleEl: label, getViewState: () => ({ state }) };
	const tabs = new TabTitles({ getLeavesOfType: () => [leaf] }, [timestamp]);
	tabs.refresh();
	state.file = 'note.md';
	label.textContent = 'note';
	tabs.refresh();
	assert.equal(label.textContent, 'note');
});

test('ignore unfinished replacements and reject patterns that escape the anchors', () => {
	assert.equal(tabTitle('note', [compileRule({ pattern: '.*', replacement: '' })]), 'note');
	assert.ok(compileRule({ pattern: 'a)|(b', replacement: 'bad' }).error);
});

test('read all digits as one capture number and skip invalid rules', () => {
	const invalid = compileRule({ pattern: '(.*?)zero', replacement: '\\10' });
	assert.match(invalid.error ?? '', /\\10/);
	assert.equal(tabTitle('foozero', [invalid, compileRule({ pattern: '.*', replacement: 'next' })]), 'next');
	const ten = compileRule({ pattern: '(.)'.repeat(10), replacement: '\\10' });
	assert.equal(tabTitle('abcdefghij', [ten]), 'j');
	assert.ok(compileRule({ pattern: '(?:a)(?<letter>b)?[(]', replacement: '\\2' }).error);
	const optional = compileRule({ pattern: '(?:a)(?<letter>b)?[(]', replacement: '\\0-\\1' });
	assert.equal(tabTitle('a(', [optional]), 'a(-');
});

test('keep only complete string pairs from saved data', () => {
	const valid = { pattern: 'a', replacement: 'b' };
	assert.deepEqual(loadRules({ rules: {} }), []);
	assert.deepEqual(loadRules({ rules: [null, { replacement: 'a' }, valid, { pattern: 'a', replacement: 2 }] }), [valid]);
});

test('interpolate named and numbered groups once', () => {
	const rule = compileRule({ pattern: '\\d{12}\\s+(?<title>.+)', replacement: '${title}' });
	assert.equal(tabTitle('202611010637 note ${title}', [rule]), 'note ${title}');
	const suffix = compileRule({ pattern: '(.*?)zero', replacement: '${1}0' });
	assert.equal(tabTitle('foozero', [suffix]), 'foo0');
	const mixed = compileRule({ pattern: '(?<π>a)(?<b>b)?', replacement: '${π}-${b}-${0}-\\1' });
	assert.equal(tabTitle('a', [mixed]), 'a--a-a');
});

test('reject unknown braced captures', () => {
	for (const replacement of ['${missing}', '${2}', '${constructor}']) {
		assert.equal(compileRule({ pattern: '(?<a>a)', replacement }).field, 'replacement');
	}
});
