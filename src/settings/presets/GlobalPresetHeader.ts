import { App, ButtonComponent, Menu, setIcon, setTooltip } from "obsidian";
import { t } from "../../i18n";
import ImageConverterPlugin from "../../main";
import { ConfirmDialog } from "../modals/ConfirmDialog";
import { SaveGlobalPresetModal } from "../modals/SaveGlobalPresetModal";
import { SettingsTabActions } from "../settingsSection";
import { GlobalPreset } from "../types";
import {
    getChangedCategories,
    getSelectedGlobalPreset,
    listCategories,
    saveSelectionInGlobalPreset,
} from "./globalPresets";
import { PresetCategory } from "./presetCategories";

/** The settings a preset sets, named so the panel says it leaves the rest of the tab alone. */
export const PRESET_SCOPE = "folder, filename, conversion, link format and resize";

/**
 * Puts a button's text in a span that can end in an ellipsis, so a long preset name shortens the
 * button instead of pushing the header's buttons onto a line of their own.
 */
function setShrinkingText(button: ButtonComponent, text: string): void {
    button.buttonEl.empty();
    button.buttonEl.addClass("image-converter-global-preset-shrink");
    button.buttonEl.createSpan({ cls: "image-converter-global-preset-button-text", text });
}

/**
 * The top of the Drop/paste preset panel: the global preset picker, whose tooltip says what it does.
 * Picking a card never changes the global preset. While the selection differs from what the preset
 * saved, the header offers Revert, Update and Save as new, and the tooltip says what differs.
 * With no preset selected it offers Save as new alone, so the picker's menu only lists presets.
 */
export class GlobalPresetHeader {
    private containerEl?: HTMLElement;
    /** The global preset menu while it is open. */
    private menu?: Menu;

    constructor(
        private readonly app: App,
        private readonly plugin: ImageConverterPlugin,
        private readonly tab: SettingsTabActions
    ) {}

    render(containerEl: HTMLElement): void {
        this.containerEl = containerEl;
        this.refresh();
    }

    /** Draws the header again from the settings, as picking a card needs. */
    refresh(): void {
        const { containerEl } = this;
        if (!containerEl) return;
        containerEl.empty();

        const selected = getSelectedGlobalPreset(this.plugin.settings);
        const changed = selected ? getChangedCategories(this.plugin.settings, selected) : [];

        const bar = containerEl.createDiv("image-converter-global-preset-bar");
        const picker = bar.createDiv("image-converter-global-preset-picker");
        setIcon(picker.createSpan({ cls: "image-converter-global-preset-icon" }), "layers");
        picker.createSpan({ cls: "image-converter-global-preset-label", text: t("Preset") });
        const menuButton = this.addMenuButton(picker, selected, changed);

        // What the preset does, or what differs from it, is the picker's tooltip and the button's
        // description rather than a line between the header and the categories. The tabs' change
        // dots and the Revert and Update buttons already show that something differs.
        const description = this.describe(selected, changed);
        setTooltip(picker, description);
        menuButton.setAttr("aria-description", description);

        const modified = selected !== undefined && changed.length > 0;
        // A selected preset that matches the selection has nothing to save
        if (!selected || modified) {
            const actions = bar.createDiv("image-converter-global-preset-actions");
            if (modified) {
                new ButtonComponent(actions)
                    .setButtonText(t("Revert"))
                    .setTooltip(t('Select what "{name}" saved again', { name: selected.name }))
                    .onClick(() => void this.tab.setControlValue("selectedGlobalPreset", selected.name));
                const update = new ButtonComponent(actions)
                    .setCta()
                    .setTooltip(t('Save the picks below in "{name}"', { name: selected.name }))
                    .onClick(() => void this.updatePreset(selected));
                setShrinkingText(update, t('Update "{name}"', { name: selected.name }));
            }
            new ButtonComponent(actions)
                .setButtonText(t("Save as new…"))
                .onClick(() => this.saveAsNewPreset());
        }
    }

    private describe(selected: GlobalPreset | undefined, changed: PresetCategory[]): string {
        if (selected && changed.length > 0) {
            const list = listCategories(changed);
            const capitalList = `${list.charAt(0).toUpperCase()}${list.slice(1)}`;
            return changed.length === 1
                ? t('{list} differs from "{name}". New images get what you picked below; "{name}" stays as saved until you update it.', { list: capitalList, name: selected.name })
                : t('{list} differ from "{name}". New images get what you picked below; "{name}" stays as saved until you update it.', { list: capitalList, name: selected.name });
        }
        if (selected) {
            return t('Sets folder, filename, conversion, link format and resize below. Picking another card leaves "{name}" as saved until you update it.', { name: selected.name });
        }
        if (this.plugin.settings.globalPresets.length > 0) {
            return t("Pick a preset to set folder, filename, conversion, link format and resize below in one go.");
        }
        return t("No presets yet. Save as new keeps the folder, filename, conversion, link format and resize below as one.");
    }

    /**
     * The picker: a button that looks like a dropdown and opens Obsidian's menu, so the saved
     * presets and what to do with them share one themed list.
     */
    private addMenuButton(containerEl: HTMLElement, selected: GlobalPreset | undefined, changed: PresetCategory[]): HTMLButtonElement {
        const button = new ButtonComponent(containerEl);
        // Obsidian closes an open menu on mousedown, before the click, so a click on the button
        // would open it again. Note on pointerdown, which comes first, whether it was open.
        let menuWasOpen = false;
        button.buttonEl.addEventListener("pointerdown", () => {
            menuWasOpen = this.menu !== undefined;
        });
        setShrinkingText(button, selected?.name ?? t("None"));
        button
            .setClass("dropdown")
            .onClick(() => {
                if (menuWasOpen) {
                    menuWasOpen = false;
                    return;
                }
                this.openMenu(button.buttonEl, selected, changed);
            });
        button.buttonEl.setAttr("aria-haspopup", "menu");
        return button.buttonEl;
    }

    /** Lists the saved global presets, with a check on the selected one, then Delete for that one. */
    private openMenu(buttonEl: HTMLElement, selected: GlobalPreset | undefined, changed: PresetCategory[]): void {
        const selectedValue = selected?.name ?? "";
        const menu = new Menu();
        const choices = [{ value: "", label: t("None") }, ...this.plugin.settings.globalPresets.map(
            (preset) => ({ value: preset.name, label: preset.name })
        )];
        for (const { value, label } of choices) {
            menu.addItem((item) => item
                .setTitle(label)
                .setChecked(value === selectedValue)
                .onClick(() => {
                    if (value === selectedValue) return;
                    const select = () => void this.tab.setControlValue("selectedGlobalPreset", value);
                    if (selected && changed.length > 0) {
                        this.confirmSwitch(selected, changed, value ? `"${label}"` : t("None"), select);
                    } else {
                        select();
                    }
                }));
        }
        if (selected) {
            menu.addSeparator();
            menu.addItem((item) => item
                .setTitle(t('Delete "{name}"', { name: selected.name }))
                .setIcon("trash")
                .setWarning(true)
                .onClick(() => this.deletePreset(selected)));
        }
        menu.onHide(() => {
            if (this.menu === menu) this.menu = undefined;
        });
        this.menu = menu;
        // Under the button, lined up with its left edge
        const rect = buttonEl.getBoundingClientRect();
        menu.showAtPosition({ x: rect.left, y: rect.bottom }, buttonEl.doc);
    }

    /** Selecting another preset replaces picks the selected one never saved, so ask first. */
    private confirmSwitch(selected: GlobalPreset, changed: PresetCategory[], target: string, select: () => void): void {
        const categories = listCategories(changed);
        new ConfirmDialog(
            this.app,
            t("Switch preset"),
            changed.length === 1
                ? t('Your {categories} choice isn\'t saved in "{name}". Switching to {target} replaces it.', { categories, name: selected.name, target })
                : t('Your {categories} choices aren\'t saved in "{name}". Switching to {target} replaces them.', { categories, name: selected.name, target }),
            t("Switch"),
            select
        ).open();
    }

    /** Saves the five selected presets in the selected global preset. */
    private async updatePreset(preset: GlobalPreset): Promise<void> {
        saveSelectionInGlobalPreset(this.plugin.settings, preset);
        await this.plugin.saveSettings();
        this.tab.update();
    }

    private saveAsNewPreset(): void {
        new SaveGlobalPresetModal(this.app, this.plugin, (presetName) => {
            const newPreset: GlobalPreset = {
                name: presetName,
                folderPreset: "",
                filenamePreset: "",
                conversionPreset: "",
                linkFormatPreset: "",
                resizePreset: "",
            };
            saveSelectionInGlobalPreset(this.plugin.settings, newPreset);
            this.plugin.settings.globalPresets.push(newPreset);
            // Selecting it changes none of the five presets: it holds the ones already selected
            void this.tab.setControlValue("selectedGlobalPreset", presetName);
        }).open();
    }

    /** Deletes the global preset and selects "None", keeping the five presets as they are. */
    private deletePreset(preset: GlobalPreset): void {
        const { settings } = this.plugin;
        new ConfirmDialog(
            this.app,
            t("Confirm Delete"),
            t('Are you sure you want to delete the preset "{name}"?', { name: preset.name }),
            t("Delete"),
            () => {
                settings.globalPresets = settings.globalPresets.filter((presetItem) => presetItem.name !== preset.name);
                settings.selectedGlobalPreset = "";
                void this.plugin.saveSettings().then(() => this.tab.update());
            }
        ).open();
    }
}
