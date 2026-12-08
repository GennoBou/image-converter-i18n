import { App, Modal, Notice, Setting } from "obsidian";
import { t } from "../../i18n";
import ImageConverterPlugin from "../../main";
import { LinkFormatPreset } from "../LinkFormatSettings";
import { NonDestructiveResizePreset } from "../NonDestructiveResizeSettings";
import { FolderPreset, FilenamePreset, ConversionPreset } from "../types";

export class SaveGlobalPresetModal extends Modal {
    plugin: ImageConverterPlugin;
    callback: (presetName: string) => void;
    presetName = "";

    constructor(app: App, plugin: ImageConverterPlugin, callback: (presetName: string) => void) {
        super(app);
        this.plugin = plugin;
        this.callback = callback;
    }

    onOpen() {
        const { contentEl } = this;
        contentEl.createEl("h2", { text: t("Save preset") });

        // Preset Name Input
        new Setting(contentEl)
            .setName(t("Preset name"))
            .addText((text) => {
                text.setPlaceholder(t("Enter preset name"))
                    .setValue(this.presetName)
                    .onChange((value) => {
                        this.presetName = value;
                    });
            });

        // Preset Summary
        const summaryEl = contentEl.createDiv({ cls: "image-converter-preset-summary" });
        this.updateSummary(summaryEl);

        // --- Buttons ---
        new Setting(contentEl)
            .addButton((btn) =>
                btn
                    .setButtonText(t("Save"))
                    .setCta()
                    .onClick(() => {
                        if (this.presetName) {
                            this.callback(this.presetName);
                            this.close();
                        } else {
                            new Notice(t("Please enter a preset name."));
                        }
                    })
            )
            .addButton((btn) =>
                btn
                    .setButtonText(t("Cancel"))
                    .onClick(() => {
                        this.close();
                    })
            );

    }

    updateSummary(summaryEl: HTMLElement) {
        summaryEl.empty();
        summaryEl.createEl("h4", { text: t("Summary") });

        const folderPreset = this.plugin.settings.folderPresets.find(
            (presetItem) => presetItem.name === this.plugin.settings.selectedFolderPreset
        );
        const filenamePreset = this.plugin.settings.filenamePresets.find(
            (presetItem) => presetItem.name === this.plugin.settings.selectedFilenamePreset
        );
        const conversionPreset = this.plugin.settings.conversionPresets.find(
            (presetItem) => presetItem.name === this.plugin.settings.selectedConversionPreset
        );
        const linkFormatPreset = this.plugin.settings.linkFormatSettings.linkFormatPresets.find(
            (presetItem) => presetItem.name === this.plugin.settings.linkFormatSettings.selectedLinkFormatPreset
        );
        const resizePreset = this.plugin.settings.nonDestructiveResizeSettings.resizePresets.find(
            (presetItem) => presetItem.name === this.plugin.settings.nonDestructiveResizeSettings.selectedResizePreset
        );

        // Use DocumentFragment for efficient DOM updates
        const fragment = createFragment();

        // Helper function to create a section title
        const createSectionTitle = (title: string) => createDiv({ cls: "summary-section-title", text: title });

        // Helper function to create a summary item
        const createSummaryItem = (label: string, value: string | undefined | number | boolean, boldValue = false) => {
            const itemEl = createDiv({ cls: "summary-item" });
            itemEl.createSpan({ text: `${label}: `, cls: "summary-label" });
            itemEl.createSpan({
                text: value !== undefined && value !== null ? value.toString() : t("None"),
                cls: boldValue ? "summary-value-bold" : "summary-value",
            });
            return itemEl;
        };

        // Function to add a preset summary section
        const addPresetSummary = (presetType: string, preset: FolderPreset | FilenamePreset | ConversionPreset | LinkFormatPreset | NonDestructiveResizePreset | undefined) => {
            if (preset) {
                const sectionEl = createDiv({ cls: "summary-section" });
                sectionEl.appendChild(createSectionTitle(t("{type} Preset: {name}", { type: t(presetType), name: preset.name })));

                switch (presetType) {
                    case "Folder": {
                        const folderP = preset as FolderPreset;
                        sectionEl.appendChild(createSummaryItem(t("Type"), folderP.type));
                        if (folderP.type === "SUBFOLDER") {
                            sectionEl.appendChild(createSummaryItem(t("Subfolder template"), this.plugin.settings.subfolderTemplate));
                        } else if (folderP.type === "CUSTOM") {
                            sectionEl.appendChild(createSummaryItem(t("Custom template"), folderP.customTemplate));
                        }
                        break;
                    }
                    case "Filename": {
                        const filenameP = preset as FilenamePreset;
                        sectionEl.appendChild(createSummaryItem(t("Template"), filenameP.customTemplate));
                        break;
                    }
                    case "Conversion": {
                        const conversionP = preset as ConversionPreset;
                        sectionEl.appendChild(createSummaryItem(t("Output format"), conversionP.outputFormat));
                        if (conversionP.outputFormat !== "NONE") {
                            sectionEl.appendChild(createSummaryItem(t("Quality"), conversionP.quality));
                            if (conversionP.outputFormat === "PNG") {
                                sectionEl.appendChild(createSummaryItem(t("Color depth"), conversionP.colorDepth));
                            }
                            sectionEl.appendChild(createSummaryItem(t("Resize mode"), conversionP.resizeMode));
                            switch (conversionP.resizeMode) {
                                case "Fit":
                                case "Fill":
                                    sectionEl.appendChild(createSummaryItem(t("Dimensions"), `${conversionP.desiredWidth}x${conversionP.desiredHeight}`));
                                    break;
                                case "Width":
                                    sectionEl.appendChild(createSummaryItem(t("Width"), conversionP.desiredWidth));
                                    break;
                                case "Height":
                                    sectionEl.appendChild(createSummaryItem(t("Height"), conversionP.desiredHeight));
                                    break;
                                case "LongestEdge":
                                case "ShortestEdge":
                                    sectionEl.appendChild(createSummaryItem(t("Edge"), conversionP.desiredLongestEdge));
                                    break;
                            }
                            if (conversionP.resizeMode !== "None") {
                                sectionEl.appendChild(createSummaryItem(t("Scale"), conversionP.enlargeOrReduce));
                            }
                            sectionEl.appendChild(createSummaryItem(t("Allow larger files"), conversionP.allowLargerFiles ? t("Yes") : t("No")));
                            if (conversionP.revertToOriginalIfLarger) {
                                sectionEl.appendChild(createSummaryItem(t("Revert to original if larger"), t("Yes")));
                                sectionEl.appendChild(createSummaryItem(t("Minimum compression savings (KB)"), conversionP.minimumCompressionSavingsInKB));
                            }
                            sectionEl.appendChild(createSummaryItem(t("Skip patterns"), conversionP.skipConversionPatterns));
                        }
                        break;
                    }
                    case "Link format": {
                        const linkP = preset as LinkFormatPreset;
                        sectionEl.appendChild(createSummaryItem(t("Link type"), linkP.linkFormat));
                        sectionEl.appendChild(createSummaryItem(t("Path format"), linkP.pathFormat));
                        break;
                    }
                    case "Resize":
                        if (resizePreset) { // Add this check here
                            let resizeDimensionSummary = "";
                            switch (resizePreset.resizeDimension) {
                                case "width":
                                    resizeDimensionSummary = `${t("Width")}: ${resizePreset.width}${resizePreset.resizeUnits === "percentage" ? "%" : "px"}`;
                                    break;
                                case "height":
                                    resizeDimensionSummary = `${t("Height")}: ${resizePreset.height}${resizePreset.resizeUnits === "percentage" ? "%" : "px"}`;
                                    break;
                                case "both":
                                    resizeDimensionSummary = `${t("Custom")}: ${resizePreset.customValue}`;
                                    break;
                                case "longest-edge":
                                    resizeDimensionSummary = `${t("Longest edge")}: ${resizePreset.longestEdge}${resizePreset.resizeUnits === "percentage" ? "%" : "px"}`;
                                    break;
                                case "shortest-edge":
                                    resizeDimensionSummary = `${t("Shortest edge")}: ${resizePreset.shortestEdge}${resizePreset.resizeUnits === "percentage" ? "%" : "px"}`;
                                    break;
                                case "original-width":
                                    resizeDimensionSummary = t("Original width");
                                    break;
                                case "original-height":
                                    resizeDimensionSummary = t("Original height");
                                    break;
                                case "editor-max-width":
                                    resizeDimensionSummary = `${t("Editor max width")}: ${resizePreset.editorMaxWidthValue}${resizePreset.resizeUnits === "percentage" ? "%" : "px"}`;
                                    break;
                                case "none":
                                    resizeDimensionSummary = t("No resizing");
                                    break;
                            }
                            sectionEl.appendChild(createSummaryItem(t("Dimension"), resizeDimensionSummary));

                            // Add scale mode, respect editor max width, and maintain aspect ratio
                            if (resizePreset.resizeDimension !== "none") {
                                sectionEl.appendChild(createSummaryItem(t("Scale mode"), resizePreset.resizeScaleMode));
                                sectionEl.appendChild(createSummaryItem(t("Respect editor max width"), resizePreset.respectEditorMaxWidth ? t("Yes") : t("No")));
                                if (resizePreset.resizeDimension !== "original-width" && resizePreset.resizeDimension !== "original-height" && resizePreset.resizeDimension !== "editor-max-width") {
                                    sectionEl.appendChild(createSummaryItem(t("Maintain aspect ratio"), resizePreset.maintainAspectRatio ? t("Yes") : t("No")));
                                }
                            }
                        } // end of if (resizePreset) check
                        break;
                }

                fragment.appendChild(sectionEl);
            }
        };

        addPresetSummary("Folder", folderPreset);
        addPresetSummary("Filename", filenamePreset);
        addPresetSummary("Conversion", conversionPreset);
        addPresetSummary("Link format", linkFormatPreset);
        addPresetSummary("Resize", resizePreset);

        // Append the fragment to the summary container
        summaryEl.appendChild(fragment);
    }

    onClose() {
        const { contentEl } = this;
        contentEl.empty();
    }
}
