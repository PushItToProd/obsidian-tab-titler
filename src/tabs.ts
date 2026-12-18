import type { Workspace, WorkspaceLeaf } from 'obsidian';
import { tabTitle, type CompiledRule } from './rules.ts';

export class TabTitles {
	private changes = new Map<HTMLElement, string>();
	private observer = new MutationObserver(() => this.refresh());

	private workspace: Workspace;
	rules: CompiledRule[];

	constructor(workspace: Workspace, rules: CompiledRule[]) {
		this.workspace = workspace;
		this.rules = rules;
	}

	restore(): void {
		this.refresh([]);
	}

	refresh(rules = this.rules): void {
		this.observer.disconnect();
		if (!rules.length && !this.changes.size) return;

		const previous = this.changes;
		this.changes = new Map();
		for (const leaf of this.workspace.getLeavesOfType('markdown')) {
			// Obsidian exposes the tab label at runtime only.
			const { tabHeaderInnerTitleEl: label } = leaf as WorkspaceLeaf & {
				tabHeaderInnerTitleEl?: HTMLElement;
			};
			const path = leaf.getViewState().state?.file;
			if (!label || typeof path !== 'string' || !path.endsWith('.md')) continue;

			// A reused tab may already show the next file's title.
			const title = path.slice(path.lastIndexOf('/') + 1, -3);
			const displayed = tabTitle(title, rules);
			if (displayed === title) {
				if (previous.get(label) === label.textContent && label.textContent !== title) {
					label.textContent = title;
				}
				continue;
			}

			this.changes.set(label, displayed);
			if (label.textContent !== displayed) label.textContent = displayed;
			// Obsidian can redraw the label after a rename or file switch.
			this.observer.observe(label, { childList: true, characterData: true, subtree: true });
		}
	}
}
