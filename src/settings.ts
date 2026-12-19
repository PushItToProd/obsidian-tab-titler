import { PluginSettingTab, Setting, requireApiVersion, type ExtraButtonComponent, type Plugin } from 'obsidian';
import { compileRule, type Rule } from './rules.ts';

// The subset of Obsidian's setting definitions this tab uses. Keeping it
// narrow lets display() render the same definitions on Obsidian < 1.13.
type Row = { name: string; desc?: string }
	& ({ render: (setting: Setting) => void } | { render?: never });

interface Group {
	type: 'group';
	heading: string;
	extraButtons: ((button: ExtraButtonComponent) => void)[];
	items: Row[];
}

export class TabTitlerSettings extends PluginSettingTab {
	constructor(plugin: Plugin, private rules: Rule[], private save: () => Promise<void>) {
		super(plugin.app, plugin);
	}

	// Obsidian 1.13+ renders getSettingDefinitions() itself and skips display().
	display(): void {
		this.renderFallback();
	}

	private renderFallback() {
		this.containerEl.empty();
		const addRow = (row: Row) => {
			const setting = new Setting(this.containerEl).setName(row.name);
			if (row.desc) setting.setDesc(row.desc);
			row.render?.(setting);
		};
		for (const item of this.getSettingDefinitions()) {
			if ('type' in item) {
				const heading = new Setting(this.containerEl).setName(item.heading).setHeading();
				for (const cb of item.extraButtons) heading.addExtraButton(cb);
				item.items.forEach(addRow);
			} else {
				addRow(item);
			}
		}
	}

	getSettingDefinitions(): (Row | Group)[] {
		const items: (Row | Group)[] = [{
			name: 'Tab title rules',
			desc: 'Use the first regular expression that matches the entire filename without .md. Use ${title} for a named group and ${1} or \\1 for the first group. Skip rules with empty replacements.',
		}];

		this.rules.forEach((rule, index) => {
			const fields: Partial<Record<keyof Rule, Setting>> = {};
			const validate = () => {
				const result = compileRule(rule);
				for (const key of ['pattern', 'replacement'] as const) {
					fields[key]?.setDesc(result.field === key ? result.error : '');
				}
			};
			const input = (key: keyof Rule, placeholder: string) => (setting: Setting) => {
				fields[key] = setting;
				setting.addText(text => text.setValue(rule[key]).setPlaceholder(placeholder)
					.onChange(async value => {
						rule[key] = value;
						validate();
						await this.save();
					}));
				validate();
			};

			items.push({
				type: 'group',
				heading: 'Rule ' + (index + 1),
				extraButtons: [
					button => button.setIcon('arrow-up').setTooltip('Move up')
						.setDisabled(index === 0).onClick(() => this.move(index, index - 1)),
					button => button.setIcon('arrow-down').setTooltip('Move down')
						.setDisabled(index === this.rules.length - 1).onClick(() => this.move(index, index + 1)),
					button => button.setIcon('trash').setTooltip('Delete rule')
						.onClick(() => this.move(index)),
				],
				items: [
					{ name: 'Pattern', render: input('pattern', '\\d{12}\\s+(?<title>.+)') },
					{ name: 'Replacement', render: input('replacement', '${title}') },
				],
			});
		});

		items.push({
			name: 'New rule',
			render: setting => {
				setting.addButton(button => button.setButtonText('Add rule')
					.onClick(async () => {
						this.rules.push({ pattern: '', replacement: '' });
						await this.refreshRules();
					}));
			},
		});
		return items;
	}

	private async move(from: number, to?: number) {
		const [rule] = this.rules.splice(from, 1);
		if (rule && to !== undefined) this.rules.splice(to, 0, rule);
		await this.refreshRules();
	}

	private async refreshRules() {
		if (requireApiVersion('1.13.0')) this.update();
		else this.renderFallback();
		await this.save();
	}
}
