import { MarkdownRenderChild, Plugin } from "obsidian";
import { mount, unmount } from "svelte";
import { parseTubs } from "./tubs/parse";
import { TubsError } from "./tubs/model";
import { stopActivePlayback } from "./tubs/playback";
import { TubsSettingTab } from "./settings";
import { DEFAULT_SETTINGS, type TubsSettings } from "./tubs/settings";
import TubsBlock from "./svelte/TubsBlock.svelte";
import TubsErrorView from "./svelte/TubsError.svelte";
import "./styles.css";

export default class TubsPlugin extends Plugin {
	settings!: TubsSettings;

	async onload(): Promise<void> {
		await this.loadSettings();

		this.registerMarkdownCodeBlockProcessor("tubs", (source, el, ctx) => {
			// Tie the Svelte component's lifetime to the rendered block: when the block
			// leaves the DOM (re-render, note close), unmount() runs and playback stops.
			const child = new MarkdownRenderChild(el);
			ctx.addChild(child);

			try {
				const model = parseTubs(source, {
					bpm: this.settings.defaultBpm,
					root: this.settings.defaultRoot,
				});
				const view = mount(TubsBlock, {
					target: el,
					props: { model, settings: this.settings },
				});
				child.register(() => unmount(view));
			} catch (e) {
				const message =
					e instanceof TubsError || e instanceof Error ? e.message : String(e);
				const view = mount(TubsErrorView, { target: el, props: { message } });
				child.register(() => unmount(view));
			}
		});

		this.addSettingTab(new TubsSettingTab(this.app, this));
	}

	onunload(): void {
		stopActivePlayback();
	}

	async loadSettings(): Promise<void> {
		const saved = (await this.loadData()) as Partial<TubsSettings> | null;
		this.settings = { ...DEFAULT_SETTINGS, ...saved };
	}

	async saveSettings(): Promise<void> {
		await this.saveData(this.settings);
	}
}
