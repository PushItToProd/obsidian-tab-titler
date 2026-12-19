import { PluginSettingTab, Setting, type Plugin } from 'obsidian';
import { compileRule, type Rule } from './rules.ts';

interface Row {
	name: string;
	desc?: string;
	render: (setting: Setting) => void;
}

export class TabTitlerSettings extends PluginSettingTab {
	constructor(plugin: Plugin, private rules: Rule[], private save: () => Promise<void>) {
		super(plugin.app, plugin);
	}

	// Older versions render the same rows without the settings search API.
	display(): void {
		this.containerEl.empty();
		for (const row of this.getSettingDefinitions()) {
			const setting = new Setting(this.containerEl).setName(row.name);
			if (row.desc) setting.setDesc(row.desc);
			row.render(setting);
		}
	}

	getSettingDefinitions(): Row[] {
		const rows: Row[] = [{
			name: 'Tab title rules',
			desc: 'Use the first regular expression that matches the entire filename without .md. Use ${title} for a named group and ${1} or \\1 for the first group. Skip rules with empty replacements.',
			render: setting => { setting.setHeading(); },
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

			rows.push({
				name: 'Rule ' + (index + 1),
				render: setting => {
					setting.setHeading()
						.addExtraButton(button => button.setIcon('arrow-up').setTooltip('Move up')
							.setDisabled(index === 0).onClick(() => this.move(index, index - 1)))
						.addExtraButton(button => button.setIcon('arrow-down').setTooltip('Move down')
							.setDisabled(index === this.rules.length - 1).onClick(() => this.move(index, index + 1)))
						.addExtraButton(button => button.setIcon('trash').setTooltip('Delete rule')
							.onClick(() => this.move(index)));
				},
			},
			{ name: 'Pattern', render: input('pattern', '\\d{12}\\s+(?<title>.+)') },
			{ name: 'Replacement', render: input('replacement', '${title}') });
		});

		rows.push({
			name: 'New rule',
			render: setting => {
				setting.addButton(button => button.setButtonText('Add rule')
					.onClick(async () => {
						this.rules.push({ pattern: '', replacement: '' });
						await this.refreshRules();
					}));
			},
		});
		return rows;
	}

	private async move(from: number, to?: number) {
		const [rule] = this.rules.splice(from, 1);
		if (rule && to !== undefined) this.rules.splice(to, 0, rule);
		await this.refreshRules();
	}

	private async refreshRules() {
		const tab = this as PluginSettingTab & { update?: () => void };
		if (tab.update) tab.update();
		else this.display();
		await this.save();
	}
}
