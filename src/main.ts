import { Plugin } from 'obsidian';
import { compileRule, loadRules } from './rules.ts';
import { TabTitlerSettings } from './settings.ts';
import { TabTitles } from './tabs.ts';

export default class TabTitler extends Plugin {
	async onload() {
		const rules = loadRules(await this.loadData());
		const { workspace, vault } = this.app;
		const tabs = new TabTitles(workspace, rules.map(compileRule));
		this.addSettingTab(new TabTitlerSettings(this, rules, async () => {
			tabs.rules = rules.map(compileRule);
			tabs.refresh();
			await this.saveData({ rules });
		}));

		let timer: number | undefined;
		const refresh = () => {
			if (timer !== undefined) return;
			timer = window.setTimeout(() => {
				timer = undefined;
				tabs.refresh();
			}, 0);
		};
		this.registerEvent(workspace.on('layout-change', refresh));
		this.registerEvent(workspace.on('file-open', refresh));
		this.registerEvent(workspace.on('active-leaf-change', refresh));
		this.registerEvent(vault.on('rename', refresh));
		this.register(() => {
			if (timer !== undefined) window.clearTimeout(timer);
			tabs.restore();
		});
		refresh();
	}
}
