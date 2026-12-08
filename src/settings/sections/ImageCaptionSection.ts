import { SettingDefinitionGroup } from "obsidian";
import { t } from "../../i18n";
import ImageConverterPlugin from "../../main";
import { SettingChangeHandlers, SettingKey, SettingsSection, showReloadNotice } from "../settingsSection";

/** The settings that style captions, so a change to any of them restyles the captions on screen. */
const CAPTION_STYLE_KEYS = [
    "captionAlignment",
    "captionTextTransform",
    "captionFontSize",
    "captionFontWeight",
    "captionColor",
    "captionFontStyle",
    "captionBackgroundColor",
    "captionBorder",
    "captionBorderRadius",
    "captionMarginTop",
    "captionPadding",
] as const satisfies readonly SettingKey[];

/** The "Captions" settings. */
export class ImageCaptionSection implements SettingsSection {
    readonly onChange: SettingChangeHandlers = {
        enableImageCaptions: (enabled) => showReloadNotice("Image captions", enabled),
        // Hides or shows the captions on screen as the list changes, both ways
        skipCaptionExtensions: () => this.plugin.captionManager?.refresh(),
        ...Object.fromEntries(CAPTION_STYLE_KEYS.map((key) => [key, () => this.plugin.captionManager?.applyCaptionStyles()])),
    };

    constructor(private readonly plugin: ImageConverterPlugin) {}

    getDefinition(): SettingDefinitionGroup<SettingKey> {
        const visible = () => this.plugin.settings.enableImageCaptions;
        return {
            type: "group",
            heading: t("Captions"),
            items: [
                {
                    name: t("Enable captions"),
                    control: { type: "toggle", key: "enableImageCaptions" },
                },
                {
                    name: t("Text alignment within caption"),
                    visible,
                    control: {
                        type: "dropdown",
                        key: "captionAlignment",
                        options: { left: t("Left"), center: t("Center"), right: t("Right") },
                    },
                },
                {
                    name: t("Text transform"),
                    desc: t("Set text transformation"),
                    visible,
                    control: {
                        type: "dropdown",
                        key: "captionTextTransform",
                        options: {
                            none: t("None"),
                            uppercase: t("UPPERCASE"),
                            lowercase: t("lowercase"),
                            capitalize: t("Capitalize"),
                        },
                    },
                },
                {
                    name: t("Font size"),
                    desc: t("Set the font size for image captions (e.g., 12px, 1.2em)."),
                    visible,
                    control: { type: "text", key: "captionFontSize" },
                },
                {
                    name: t("Weight"),
                    desc: t("Set font weight (e.g., normal, bold, 600)"),
                    visible,
                    control: {
                        type: "dropdown",
                        key: "captionFontWeight",
                        options: {
                            normal: t("Normal"),
                            bold: t("Bold"),
                            300: t("Light"),
                            400: t("Regular"),
                            500: t("Medium"),
                            600: t("Semi-bold"),
                            700: t("Bold"),
                        },
                    },
                },
                {
                    name: t("Color"),
                    desc: t("Choose a color for image captions e.g.: Red, grey, white, black, hsl(50, 50%, 50%), rgb(50%, 75%, 100%) "),
                    visible,
                    control: { type: "text", key: "captionColor" },
                },
                {
                    name: t("Font style"),
                    desc: t("Set the font style (e.g., italic, normal)."),
                    visible,
                    control: {
                        type: "dropdown",
                        key: "captionFontStyle",
                        options: { italic: t("Italic"), normal: t("Normal") },
                    },
                },
                {
                    name: t("Background color"),
                    desc: t("Choose a background color for image captions (e.g.: Transparent, #f5f5f5, rgba(255,255,255,0.8))"),
                    visible,
                    control: { type: "text", key: "captionBackgroundColor" },
                },
                {
                    name: t("Border"),
                    desc: t("Set border style (e.g., 1px solid gray)"),
                    visible,
                    control: { type: "text", key: "captionBorder" },
                },
                {
                    name: t("Border corner radius"),
                    desc: t("Set border radius for caption (e.g., make it slightly rounded: 4px)"),
                    visible,
                    control: { type: "text", key: "captionBorderRadius" },
                },
                {
                    name: t("Space at the top"),
                    desc: t("Set space between image and caption (e.g., 4px, 8px)"),
                    visible,
                    control: { type: "text", key: "captionMarginTop" },
                },
                {
                    name: t("Padding"),
                    desc: t("Set padding around caption (e.g., 4px 8px)"),
                    visible,
                    control: { type: "text", key: "captionPadding" },
                },
                {
                    name: t("Skip caption extensions"),
                    desc: t("Comma-separated list of image extensions to exclude from captions (e.g., PNG, JPG)."),
                    visible,
                    control: { type: "text", key: "skipCaptionExtensions" },
                },
            ],
        };
    }
}
