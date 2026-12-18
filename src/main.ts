import { Plugin } from 'obsidian';
import { compileRule, type Rule } from './rules';
import { TabTitlerSettings } from './settings';
import { TabTitles } from './tabs';

export default class TabTitler extends Plugin {
	async onload() {
		const data = await this.loadData() as { rules?: Rule[] } | null;
		const rules = data?.rules ?? [];
		const { workspace, vault } = this.app;
		const tabs = new TabTitles(workspace, rules.map(compileRule));
		this.addSettingTab(new TabTitlerSettings(this, rules, async () => {
			tabs.rules = rules.map(compileRule);
			tabs.refresh();
			await this.saveData({ rules });
		}));

		let frame: number | undefined;
		const refresh = () => {
			if (frame !== undefined) return;
			frame = window.requestAnimationFrame(() => {
				frame = undefined;
				tabs.refresh();
			});
		};
		this.registerEvent(workspace.on('layout-change', refresh));
		this.registerEvent(workspace.on('file-open', refresh));
		this.registerEvent(workspace.on('active-leaf-change', refresh));
		this.registerEvent(vault.on('rename', refresh));
		this.register(() => {
			if (frame !== undefined) window.cancelAnimationFrame(frame);
			tabs.restore();
		});
		refresh();
	}
}
