import { SettingDefinitionGroup } from "obsidian";
import { t } from "../../i18n";
import { SettingChangeHandlers, SettingKey, SettingsSection, showReloadNotice } from "../settingsSection";

/** The "Right-click menu" settings. */
export class ContextMenuSection implements SettingsSection {
    readonly onChange: SettingChangeHandlers = {
        enableContextMenu: (enabled) => showReloadNotice("Context menu", enabled),
    };

    getDefinition(): SettingDefinitionGroup<SettingKey> {
        return {
            type: "group",
            heading: t("Right-click menu"),
            items: [
                {
                    name: t("Enable right-click menu"),
                    desc: t("Right-click an image to convert, crop, annotate, copy or delete it, or open it elsewhere."),
                    aliases: ["context menu"],
                    control: { type: "toggle", key: "enableContextMenu" },
                },
            ],
        };
    }
}
