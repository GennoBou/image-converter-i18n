import { Setting } from "obsidian";
import { t } from "../../i18n";
import { LinkFormat, PathFormat, LinkFormatPreset } from "../LinkFormatSettings";

/** Form fields of a link format preset, with live examples. */
export class LinkFormatPresetForm {
    // New method to render form fields specifically for LinkFormatPreset
    renderLinkFormatFormFields(
        formContainer: HTMLElement,
        preset: LinkFormatPreset
    ): void {
        // Link Format (Dropdown)
        new Setting(formContainer)
            .setName(t("Link format"))
            .setDesc(t("Choose between wikilink and Markdown format"))
            .addDropdown((dropdown) => {
                dropdown
                    .addOptions({
                        wikilink: t("Wikilink"),
                        markdown: t("Markdown"),
                    })
                    .setValue(preset.linkFormat)
                    .onChange((value: LinkFormat) => {
                        preset.linkFormat = value;
                        this.updateExamples(formContainer, preset); // Update examples on change
                    });
            });

        // Path Format (Dropdown)
        new Setting(formContainer)
            .setName(t("Path format"))
            .setDesc(t("Choose how paths should be formatted"))
            .addDropdown((dropdown) => {
                dropdown
                    .addOptions({
                        shortest: t("Shortest"),
                        relative: t("Relative"),
                        absolute: t("Absolute"),
                    })
                    .setValue(preset.pathFormat)
                    .onChange((value: PathFormat) => {
                        preset.pathFormat = value;
                        this.updateExamples(formContainer, preset); // Update examples on change
                    });
            });

        // Collapsible Examples Section
        const examplesSection = formContainer.createEl("details", {
            cls: "image-converter-format-examples-section"
        });
        examplesSection.createEl("summary", { text: t("Examples") }); // Use summary for details

        examplesSection.createDiv({
            cls: "image-converter-format-examples-content"
        });

        // Examples table (Initially populated)
        this.updateExamples(formContainer, preset);
    }

    // Helper method to update examples content
    updateExamples(formContainer: HTMLElement, preset: LinkFormatPreset): void {
        const examplesSection = formContainer.querySelector(".image-converter-format-examples-section");
        if (!examplesSection) return;

        const content = examplesSection.querySelector(".image-converter-format-examples-content") as HTMLElement;
        content.empty();

        const table = content.createEl("table", { cls: "image-converter-format-examples-table" });

        const buildExample = (format: PathFormat) => {
            const { linkFormat } = preset;
            switch (format) {
                case "shortest":
                    return linkFormat === "wikilink" ? "![[image.jpg]]" : "![](image.jpg)";
                case "relative":
                    return linkFormat === "wikilink" ? "![[./subfolder/image.jpg]]" : "![](./subfolder/image.jpg)";
                case "absolute":
                    return linkFormat === "wikilink" ? "![[/subfolder/image.jpg]]" : "![](/subfolder/image.jpg)";
                default:
                    return "";
            }
        };

        const formats: Array<{ label: string; format: PathFormat; example: string }> = [
            { label: t("Shortest"), format: "shortest", example: buildExample("shortest") },
            { label: t("Relative"), format: "relative", example: buildExample("relative") },
            { label: t("Absolute"), format: "absolute", example: buildExample("absolute") }
        ];

        const appendCode = (parent: HTMLElement, text: string) => {
            parent.createEl("code", { text });
        };

        const appendFormatDescription = (parent: HTMLElement, format: PathFormat) => {
            if (format === "shortest") {
                parent.append(t("Uses just the file name, or the whole path when another file in the vault has the same name:"));
                const list = parent.createEl("ul");
                const wikilinkItem = list.createEl("li");
                wikilinkItem.createEl("b", { text: t("Wikilink") });
                wikilinkItem.append(": ![[image.jpg]]");
                const markdownItem = list.createEl("li");
                markdownItem.createEl("b", { text: t("Markdown") });
                markdownItem.append(": ![](image.jpg)");
                return;
            }

            if (format === "relative") {
                parent.append(t("Uses the path relative to the current note:"));
                const list = parent.createEl("ul");

                const sameFolderItem = list.createEl("li");
                sameFolderItem.append(t("Same folder: starts with "));
                appendCode(sameFolderItem, "./");
                sameFolderItem.append(" (e.g., ");
                appendCode(sameFolderItem, "./image.jpg");
                sameFolderItem.append(")");

                const parentFolderItem = list.createEl("li");
                parentFolderItem.append(t("Parent folder: starts with "));
                appendCode(parentFolderItem, "../");
                parentFolderItem.append(" (e.g., ");
                appendCode(parentFolderItem, "../image.jpg");
                parentFolderItem.append(")");

                const subfolderItem = list.createEl("li");
                subfolderItem.append(t("Subfolder: includes folder path (e.g., "));
                appendCode(subfolderItem, "./subfolder/image.jpg");
                subfolderItem.append(")");
                return;
            }

            parent.append(t("Uses the complete path from your vault root, always starting with "));
            appendCode(parent, "/");
            parent.append(t(". This ensures the link works from any note in your vault, regardless of its location."));
        };

        formats.forEach(({ label, format, example }) => {
            const row = table.createEl("tr");
            row.createEl("td", { cls: "image-converter-format-label", text: label });
            const descriptionCell = row.createEl("td", { cls: "image-converter-format-description" });
            appendFormatDescription(descriptionCell, format);
            row.createEl("td", { cls: "image-converter-format-example", text: example });
        });

        // Practical example
        const scenario = content.createDiv({ cls: "image-converter-format-scenario" });
        const paths = scenario.createDiv({ cls: "image-converter-format-paths" });
        paths.createDiv({ cls: "image-converter-path-label" }).setText(t("📄 Note location:"));
        paths.createDiv({ cls: "image-converter-path-value" }).setText("/Folder/Subfolder1/note.md");
        paths.createDiv({ cls: "image-converter-path-label" }).setText(t("🖼️ Image location:"));
        paths.createDiv({ cls: "image-converter-path-value" }).setText("/Folder/Subfolder2/image.jpg");

        const result = scenario.createDiv({ cls: "image-converter-format-result" });
        result.createDiv({ cls: "image-converter-result-label" }).setText(t("→ Path becomes:"));
        const resultValue = result.createDiv({ cls: "image-converter-result-value" });

        const updateResult = () => {
            const { linkFormat } = preset;

            // Clear previous content first
            resultValue.empty();

            // Create a new table
            const resultTable = resultValue.createEl("table");

            const addRow = (format: string, path: string) => {
                const row = resultTable.createEl("tr");
                row.createEl("td", { text: format, cls: "format-label" });
                row.createEl("td", { text: path, cls: "format-value" });
            };

            if (linkFormat === "wikilink") {
                addRow(t("Shortest:"), "![[Bäume.jpg]]");
                addRow(t("Relative:"), "![[../Subfolder2/Bäume.jpg]]");
                addRow(t("Absolute:"), "![[/Folder/Subfolder2/Bäume.jpg]]");
            } else {
                addRow(t("Shortest:"), "![](Bäume.jpg)");
                addRow(t("Relative:"), "![](../Subfolder2/Bäume.jpg)");
                addRow(t("Absolute:"), "![](/Folder/Subfolder2/Bäume.jpg)");
            }
        };

        updateResult();
    }
}
