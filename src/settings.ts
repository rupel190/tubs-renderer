import { App, PluginSettingTab, Setting, type SettingDefinitionItem } from "obsidian";
import type TubsPlugin from "./main";
import type { TubsSettings } from "./tubs/settings";

export class TubsSettingTab extends PluginSettingTab {
	plugin: TubsPlugin;

	constructor(app: App, plugin: TubsPlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	// Obsidian 1.13+ renders the tab from these and lists them in settings search. Older
	// versions never call this and use display() below, so both describe the same settings.
	getSettingDefinitions(): SettingDefinitionItem<keyof TubsSettings>[] {
		return [
			{
				name: "Default tempo (BPM)",
				desc: "Used when a tubs block has no @ bpm=… of its own.",
				control: {
					type: "number",
					key: "defaultBpm",
					min: 1,
					validate: (v) => (Number.isFinite(v) && v > 0 ? undefined : "Enter a tempo above 0."),
				},
			},
			{
				name: "Enable playback",
				desc: "Show the Play button and load audio. Turn off to render grids only.",
				control: { type: "toggle", key: "playbackEnabled" },
			},
			{
				name: "Show count header",
				desc: "Show the “1 e & a” counting row above each grid.",
				control: { type: "toggle", key: "showCountHeader" },
			},
			{
				name: "Default bass root",
				desc: "Pitch for a plain x on a bass row when no note name is given (e.g. C2, F1).",
				control: { type: "text", key: "defaultRoot", placeholder: "C2" },
			},
		];
	}

	// Persists like display()'s handlers do: a blank bass root falls back to C2.
	async setControlValue(key: string, value: unknown): Promise<void> {
		const v = key === "defaultRoot" && typeof value === "string" ? value.trim() || "C2" : value;
		(this.plugin.settings as unknown as Record<string, unknown>)[key] = v;
		await this.plugin.saveSettings();
	}

	display(): void {
		const { containerEl } = this;
		containerEl.empty();

		new Setting(containerEl)
			.setName("Default tempo (BPM)")
			.setDesc("Used when a tubs block has no @ bpm=… of its own.")
			.addText((t) =>
				t
					.setValue(String(this.plugin.settings.defaultBpm))
					.onChange(async (v) => {
						const n = Number(v);
						if (Number.isFinite(n) && n > 0) {
							this.plugin.settings.defaultBpm = n;
							await this.plugin.saveSettings();
						}
					}),
			);

		new Setting(containerEl)
			.setName("Enable playback")
			.setDesc("Show the Play button and load audio. Turn off to render grids only.")
			.addToggle((t) =>
				t
					.setValue(this.plugin.settings.playbackEnabled)
					.onChange(async (v) => {
						this.plugin.settings.playbackEnabled = v;
						await this.plugin.saveSettings();
					}),
			);

		new Setting(containerEl)
			.setName("Show count header")
			.setDesc("Show the “1 e & a” counting row above each grid.")
			.addToggle((t) =>
				t
					.setValue(this.plugin.settings.showCountHeader)
					.onChange(async (v) => {
						this.plugin.settings.showCountHeader = v;
						await this.plugin.saveSettings();
					}),
			);

		new Setting(containerEl)
			.setName("Default bass root")
			.setDesc(
				"Pitch for a plain x on a bass row when no note name is given (e.g. C2, F1).",
			)
			.addText((t) =>
				t
					.setValue(this.plugin.settings.defaultRoot)
					.onChange(async (v) => {
						this.plugin.settings.defaultRoot = v.trim() || "C2";
						await this.plugin.saveSettings();
					}),
			);
	}
}
