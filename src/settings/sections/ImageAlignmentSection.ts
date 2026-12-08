import { SettingDefinitionGroup } from "obsidian";
import { t } from "../../i18n";
import ImageConverterPlugin from "../../main";
import { SettingChangeHandlers, SettingKey, SettingsSection, showReloadNotice } from "../settingsSection";

const MINUTE_MS = 60 * 1000;

/** The "Image alignment" settings. */
export class ImageAlignmentSection implements SettingsSection {
    readonly onChange: SettingChangeHandlers = {
        isImageAlignmentEnabled: (enabled) => showReloadNotice("Image alignment", enabled),
        imageAlignmentCacheLocation: () => {
            this.plugin.ImageAlignmentManager?.updateCacheFilePath();
            void this.plugin.ImageAlignmentManager?.loadCache();
        },
    };

    constructor(private readonly plugin: ImageConverterPlugin) {}

    getDefinition(): SettingDefinitionGroup<SettingKey> {
        const isEnabled = () => this.plugin.settings.isImageAlignmentEnabled;
        return {
            type: "group",
            heading: t("Image alignment"),
            items: [
                {
                    name: t("Enable image alignment"),
                    control: { type: "toggle", key: "isImageAlignmentEnabled" },
                },
                {
                    name: t("Default alignment for new images"),
                    desc: t("Automatically apply this alignment when inserting new images. Set to 'none' to disable."),
                    visible: isEnabled,
                    control: {
                        type: "dropdown",
                        key: "imageAlignmentDefaultAlignment",
                        options: {
                            none: t("None"),
                            left: t("Left"),
                            center: t("Center"),
                            right: t("Right"),
                        },
                    },
                },
                {
                    name: t("Image alignment cache location"),
                    desc: t("Choose where to store the cache file for image alignments. Note: App reload required. If you use Obsidian Sync, it is strongly recommended to use the SAME location on all your devices to ensure consistent behavior. Default: Obsidian's config folder (syncable)."),
                    visible: isEnabled,
                    control: {
                        type: "dropdown",
                        key: "imageAlignmentCacheLocation",
                        options: {
                            config: t("Within config folder (syncable)"),
                            plugin: t("Within plugin folder (not syncable)"),
                        },
                    },
                },
                {
                    name: t("Image alignment cache cleanup interval"),
                    desc: t("Interval (in minutes) to clean up redundant entries from image alignment cache. Default: 1 hour (0 to disable)"),
                    visible: isEnabled,
                    // Stored in milliseconds but chosen in minutes, so not a plain slider control
                    render: (setting) => {
                        setting.addSlider((slider) => slider
                            .setLimits(0, 120, 5)
                            .setValue(this.plugin.settings.imageAlignmentCacheCleanupInterval / MINUTE_MS)
                            .onChange(async (minutes) => {
                                this.plugin.settings.imageAlignmentCacheCleanupInterval = minutes * MINUTE_MS;
                                await this.plugin.saveSettings();
                                this.plugin.ImageAlignmentManager?.scheduleCacheCleanup();
                            }));
                    },
                },
            ],
        };
    }
}
