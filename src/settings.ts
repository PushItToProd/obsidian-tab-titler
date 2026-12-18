import { PluginSettingTab, Setting, type Plugin } from 'obsidian';
import { compileRule, type Rule } from './rules';

export class TabTitlerSettings extends PluginSettingTab {
	constructor(plugin: Plugin, private rules: Rule[], private save: () => Promise<void>) {
		super(plugin.app, plugin);
	}

	display(): void {
		const { containerEl, rules } = this;
		containerEl.empty();
		containerEl.createEl('p', {
			text: 'The first pattern that matches the entire filename without .md wins. Use \\1, \\2, etc. for captured groups.',
		});

		rules.forEach((rule, index) => {
			new Setting(containerEl)
				.setName('Rule ' + (index + 1))
				.setHeading()
				.addExtraButton(button => button.setIcon('arrow-up').setTooltip('Move up')
					.setDisabled(index === 0).onClick(() => this.move(index, index - 1)))
				.addExtraButton(button => button.setIcon('arrow-down').setTooltip('Move down')
					.setDisabled(index === rules.length - 1).onClick(() => this.move(index, index + 1)))
				.addExtraButton(button => button.setIcon('trash').setTooltip('Delete rule')
					.onClick(() => this.move(index)));

			const pattern = new Setting(containerEl).setName('Pattern');
			const validate = () => pattern.setDesc(compileRule(rule).error ?? '');
			pattern.addText(text => text.setValue(rule.pattern)
				.setPlaceholder('(\\d{12})\\s+(.+)')
				.onChange(async value => {
					rule.pattern = value;
					validate();
					await this.save();
				}));
			validate();
			new Setting(containerEl).setName('Replacement')
				.addText(text => text.setValue(rule.replacement).setPlaceholder('\\2')
					.onChange(async value => {
						rule.replacement = value;
						await this.save();
					}));
		});

		new Setting(containerEl).addButton(button => button.setButtonText('Add rule')
			.onClick(async () => {
				rules.push({ pattern: '', replacement: '' });
				this.display();
				await this.save();
			}));
	}

	private async move(from: number, to?: number) {
		const [rule] = this.rules.splice(from, 1);
		if (rule && to !== undefined) this.rules.splice(to, 0, rule);
		this.display();
		await this.save();
	}
}
