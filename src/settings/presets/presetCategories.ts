import { t } from "../../i18n";
import { LinkFormatPreset } from "../LinkFormatSettings";
import { NonDestructiveResizePreset } from "../NonDestructiveResizeSettings";
import { PresetUIState } from "../presetUIState";
import { ActivePresetSetting, ConversionPreset, FilenamePreset, FolderPreset, ImageConverterSettings } from "../types";

export type AnyPreset = FolderPreset | FilenamePreset | ConversionPreset | LinkFormatPreset | NonDestructiveResizePreset;

/** One kind of preset, with its own segment in the Drop/paste group. */
export interface PresetCategory {
    setting: ActivePresetSetting;
    uiStateKey: keyof PresetUIState;
    /** The segment's label. */
    name: string;
    /** A short line, shown as the segment's tooltip. */
    summary: string;
    /** The explanation above the category's cards. */
    description: string;
}

export const PRESET_CATEGORIES: readonly PresetCategory[] = [
    {
        setting: "selectedFolderPreset",
        uiStateKey: "folder",
        get name() {
            return t("Folder");
        },
        get summary() {
            return t("Where images are saved.");
        },
        get description() {
            return t("Define where converted images will be stored. Choose from predefined locations or create custom paths using variables.");
        },
    },
    {
        setting: "selectedFilenamePreset",
        uiStateKey: "filename",
        get name() {
            return t("Filename");
        },
        get summary() {
            return t("How images are named.");
        },
        get description() {
            return t("Control how converted images are named. Use variables like {notename}, {timestamp}, {uuid}, or {MD5:filename} to create unique filenames.");
        },
    },
    {
        setting: "selectedConversionPreset",
        uiStateKey: "conversion",
        get name() {
            return t("Conversion");
        },
        get summary() {
            return t("Output format, quality and size.");
        },
        get description() {
            return t("Control the output format, quality, and resizing options for converted images. This allows to significantly reduce file size and keep vault size small.");
        },
    },
    {
        setting: "selectedLinkFormatPreset",
        uiStateKey: "linkformat",
        get name() {
            return t("Link format");
        },
        get summary() {
            return t("How image links are written into notes.");
        },
        get description() {
            return t("Determine how image links are inserted into notes. Choose between Wikilinks and Markdown links, and specify how the file path should be formatted. This allows to use a different link style for images than your vault's default, offering better cross-compatibility with other applications.");
        },
    },
    {
        setting: "selectedResizePreset",
        uiStateKey: "resize",
        get name() {
            return t("Resize");
        },
        get summary() {
            return t("Display size set in the link, without changing the file.");
        },
        get description() {
            return t("Configure non-destructive resizing options for images directly within the editor. This allows to adjust the display size without altering the original file.");
        },
    },
];

/** The stored presets of one category, as the live array (changes to it change the settings). */
export function getPresets(settings: ImageConverterSettings, activePresetSetting: ActivePresetSetting): AnyPreset[] {
    switch (activePresetSetting) {
        case "selectedFolderPreset":
            return settings.folderPresets;
        case "selectedFilenamePreset":
            return settings.filenamePresets;
        case "selectedConversionPreset":
            return settings.conversionPresets;
        case "selectedLinkFormatPreset":
            return settings.linkFormatSettings.linkFormatPresets;
        case "selectedResizePreset":
            return settings.nonDestructiveResizeSettings.resizePresets;
    }
}

export function getSelectedPresetName(settings: ImageConverterSettings, activePresetSetting: ActivePresetSetting): string | undefined {
    switch (activePresetSetting) {
        case "selectedFolderPreset":
            return settings.selectedFolderPreset;
        case "selectedFilenamePreset":
            return settings.selectedFilenamePreset;
        case "selectedConversionPreset":
            return settings.selectedConversionPreset;
        case "selectedLinkFormatPreset":
            return settings.linkFormatSettings.selectedLinkFormatPreset;
        case "selectedResizePreset":
            return settings.nonDestructiveResizeSettings.selectedResizePreset;
        default:
            return undefined;
    }
}

/** Selects the named preset of one category. */
export function setSelectedPresetName(settings: ImageConverterSettings, activePresetSetting: ActivePresetSetting, name: string): void {
    switch (activePresetSetting) {
        case "selectedFolderPreset":
            settings.selectedFolderPreset = name;
            break;
        case "selectedFilenamePreset":
            settings.selectedFilenamePreset = name;
            break;
        case "selectedConversionPreset":
            settings.selectedConversionPreset = name;
            break;
        case "selectedLinkFormatPreset":
            settings.linkFormatSettings.selectedLinkFormatPreset = name;
            break;
        case "selectedResizePreset":
            settings.nonDestructiveResizeSettings.selectedResizePreset = name;
            break;
    }
}
