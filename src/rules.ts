export interface Rule {
	pattern: string;
	replacement: string;
}

export function compileRule({ pattern, replacement }: Rule) {
	try {
		return { regex: new RegExp('^(?:' + pattern + ')$'), replacement };
	} catch (error) {
		return { error: String(error) };
	}
}

export type CompiledRule = ReturnType<typeof compileRule>;

export function tabTitle(title: string, rules: CompiledRule[]): string {
	for (const { regex, replacement } of rules) {
		const match = regex?.exec(title);
		if (!match || replacement === undefined) continue;

		return replacement.replace(/\\(\\|\d+)/g, (token, group: string) => {
			if (group === '\\') return '\\';
			const index = Number(group);
			return index < match.length ? match[index] ?? '' : token;
		});
	}
	return title;
}
