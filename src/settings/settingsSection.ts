import { Notice, SettingDefinitionItem } from "obsidian";
import { t } from "../i18n";
import { ImageConverterSettings } from "./types";

/** A top-level settings key, as a declarative control's `key` names it. */
export type SettingKey = Extract<keyof ImageConverterSettings, string>;

/** Work to do once a control has stored a new value, before the settings are saved. */
export type SettingChangeHandlers = {
    [K in SettingKey]?: (value: ImageConverterSettings[K]) => void | Promise<void>;
};

/** One part of the settings tab: what it shows, and what its controls change besides their own value. */
export interface SettingsSection {
    getDefinition(): SettingDefinitionItem<SettingKey>;
    readonly onChange?: SettingChangeHandlers;
}

/** What a section can ask of the settings tab when one of its rows draws its own controls. */
export interface SettingsTabActions {
    /** Stores a value the way a control does: runs its change handler, then saves. */
    setControlValue(key: SettingKey, value: unknown): Promise<void>;
    /** Re-reads the definitions and refreshes what the tab shows. */
    update(): void;
}

/**
 * Reload notice message keys by feature name so static i18n extraction and
 * existing translations match verbatim.
 */
const RELOAD_NOTICE_MESSAGES: Record<string, { enabled: () => string; disabled: () => string }> = {
    "Context menu": {
        enabled: () => t("Context menu enabled. Reload Obsidian to see changes."),
        disabled: () => t("Context menu disabled. Reload Obsidian to see changes."),
    },
    "Image alignment": {
        enabled: () => t("Image alignment enabled. Reload Obsidian to see changes."),
        disabled: () => t("Image alignment disabled. Reload Obsidian to see changes."),
    },
    "Image captions": {
        enabled: () => t("Image captions enabled. Reload Obsidian to see changes."),
        disabled: () => t("Image captions disabled. Reload Obsidian to see changes."),
    },
    "Image resizing": {
        enabled: () => t("Image resizing enabled. Reload Obsidian to see changes."),
        disabled: () => t("Image resizing disabled. Reload Obsidian to see changes."),
    },
};

/** The notice for a feature that only turns on or off after Obsidian reloads. */
export function showReloadNotice(feature: string, enabled: boolean): void {
    const entry = RELOAD_NOTICE_MESSAGES[feature];
    const message = entry
        ? (enabled ? entry.enabled() : entry.disabled())
        : t("{feature} {state}. Reload Obsidian to see changes.", {
            feature,
            state: enabled ? t("enabled") : t("disabled"),
        });
    new Notice(message, 5000);
}
