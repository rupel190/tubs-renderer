import { App, PluginSettingTab, type SettingDefinitionItem } from "obsidian";
import type TubsPlugin from "./main";
import type { TubsSettings } from "./tubs/settings";

export class TubsSettingTab extends PluginSettingTab {
	plugin: TubsPlugin;

	constructor(app: App, plugin: TubsPlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	// Obsidian renders the tab from these (1.13+, the plugin's minAppVersion) and lists them
	// in settings search.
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

	// Saves each change; a blank bass root falls back to C2.
	async setControlValue(key: string, value: unknown): Promise<void> {
		const v = key === "defaultRoot" && typeof value === "string" ? value.trim() || "C2" : value;
		(this.plugin.settings as unknown as Record<string, unknown>)[key] = v;
		await this.plugin.saveSettings();
	}
}
