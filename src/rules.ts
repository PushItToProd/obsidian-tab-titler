export interface Rule {
	pattern: string;
	replacement: string;
}

export function loadRules(data: unknown): Rule[] {
	if (!data || typeof data !== 'object' || !('rules' in data) || !Array.isArray(data.rules)) return [];
	return data.rules.filter((item: unknown): item is Rule =>
		!!item && typeof item === 'object' &&
		'pattern' in item && typeof item.pattern === 'string' &&
		'replacement' in item && typeof item.replacement === 'string');
}

const token = /\\(\\|\d+)|\$\{(?:(\d+)|([$\p{ID_Start}_][$\p{ID_Continue}\u200C\u200D]*))\}/gu;

export function compileRule({ pattern, replacement }: Rule) {
	try {
		const source = new RegExp(pattern).source;
		// An empty first alternative always matches and reserves every capture slot.
		const captures = new RegExp('|' + source).exec('')!;
		for (const [reference, legacy, number, name] of replacement.matchAll(token)) {
			if (name ? !captures.groups || !(name in captures.groups) : Number(legacy ?? number) >= captures.length) {
				return { error: 'No capture group for ' + reference + '.', field: 'replacement' };
			}
		}
		return { regex: new RegExp('^(?:' + source + ')$'), replacement };
	} catch (error) {
		return { error: String(error), field: 'pattern' };
	}
}

export type CompiledRule = ReturnType<typeof compileRule>;

export function tabTitle(title: string, rules: CompiledRule[]): string {
	for (const { regex, replacement } of rules) {
		if (!replacement) continue;
		const match = regex.exec(title);
		if (!match) continue;

		return replacement.replace(token, (_, legacy: string | undefined, number: string | undefined, name: string | undefined) => {
			if (name) return match.groups?.[name] ?? '';
			return legacy === '\\' ? '\\' : match[Number(legacy ?? number)] ?? '';
		});
	}
	return title;
}
