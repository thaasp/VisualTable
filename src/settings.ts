/*
 *  Table Display Visual - Settings
 *  Comprehensive formatting settings for table display
 */
"use strict";

import { formattingSettings } from "powerbi-visuals-utils-formattingmodel";

import FormattingSettingsCard = formattingSettings.SimpleCard;
import FormattingSettingsSlice = formattingSettings.Slice;
import FormattingSettingsModel = formattingSettings.Model;

/**
 * Table Layout Settings
 */
class TableSettingsCard extends FormattingSettingsCard {
    previewLimit = new formattingSettings.NumUpDown({
        name: "previewLimit",
        displayName: "Preview Row Limit",
        description: "Maximum rows to display in the visual preview",
        value: 20
    });

    columnWidthMode = new formattingSettings.ItemDropdown({
        name: "columnWidthMode",
        displayName: "Column Width Mode",
        description: "How column widths are calculated",
        items: [
            { value: "auto", displayName: "Auto" },
            { value: "fixed", displayName: "Fixed Width" },
            { value: "equal", displayName: "Equal Distribution" }
        ],
        value: { value: "auto", displayName: "Auto" }
    });

    columnWidth = new formattingSettings.NumUpDown({
        name: "columnWidth",
        displayName: "Column Width (px)",
        description: "Fixed width for all columns (when Fixed Width mode selected)",
        value: 120
    });

    rowHeight = new formattingSettings.NumUpDown({
        name: "rowHeight",
        displayName: "Row Height (px)",
        description: "Height of each data row",
        value: 28
    });

    showGridLines = new formattingSettings.ToggleSwitch({
        name: "showGridLines",
        displayName: "Show Grid Lines",
        description: "Display borders between cells",
        value: true
    });

    gridLineColor = new formattingSettings.ColorPicker({
        name: "gridLineColor",
        displayName: "Grid Line Color",
        description: "Color of the grid lines",
        value: { value: "#e0e0e0" }
    });

    alternateRowColor = new formattingSettings.ToggleSwitch({
        name: "alternateRowColor",
        displayName: "Alternate Row Colors",
        description: "Apply alternating background colors to rows",
        value: true
    });

    alternateRowColorValue = new formattingSettings.ColorPicker({
        name: "alternateRowColorValue",
        displayName: "Alternate Row Color",
        description: "Background color for alternate rows",
        value: { value: "#f8f9fa" }
    });

    textWrap = new formattingSettings.ToggleSwitch({
        name: "textWrap",
        displayName: "Text Wrap",
        description: "Wrap text in cells instead of truncating",
        value: false
    });

    showGrandTotal = new formattingSettings.ToggleSwitch({
        name: "showGrandTotal",
        displayName: "Show Grand Total",
        description: "Display a totals row (sums numeric columns)",
        value: false
    });

    grandTotalPosition = new formattingSettings.ItemDropdown({
        name: "grandTotalPosition",
        displayName: "Grand Total Position",
        description: "Where to display the grand total row",
        items: [
            { value: "bottom", displayName: "Bottom" },
            { value: "top", displayName: "Top (after headers)" }
        ],
        value: { value: "bottom", displayName: "Bottom" }
    });

    name: string = "tableSettings";
    displayName: string = "Table Layout";
    slices: Array<FormattingSettingsSlice> = [
        this.previewLimit,
        this.columnWidthMode,
        this.columnWidth,
        this.rowHeight,
        this.showGridLines,
        this.gridLineColor,
        this.alternateRowColor,
        this.alternateRowColorValue,
        this.textWrap,
        this.showGrandTotal,
        this.grandTotalPosition
    ];
}

/**
 * Header Formatting Settings
 */
class HeaderSettingsCard extends FormattingSettingsCard {
    fontSize = new formattingSettings.NumUpDown({
        name: "fontSize",
        displayName: "Font Size",
        description: "Header text size in pixels",
        value: 12
    });

    fontFamily = new formattingSettings.ItemDropdown({
        name: "fontFamily",
        displayName: "Font Family",
        description: "Header font",
        items: [
            { value: "Segoe UI", displayName: "Segoe UI" },
            { value: "Arial", displayName: "Arial" },
            { value: "Calibri", displayName: "Calibri" },
            { value: "Verdana", displayName: "Verdana" },
            { value: "Tahoma", displayName: "Tahoma" },
            { value: "Times New Roman", displayName: "Times New Roman" },
            { value: "Courier New", displayName: "Courier New" }
        ],
        value: { value: "Segoe UI", displayName: "Segoe UI" }
    });

    fontColor = new formattingSettings.ColorPicker({
        name: "fontColor",
        displayName: "Font Color",
        description: "Header text color",
        value: { value: "#ffffff" }
    });

    backgroundColor = new formattingSettings.ColorPicker({
        name: "backgroundColor",
        displayName: "Background Color",
        description: "Header background color",
        value: { value: "#217346" }
    });

    bold = new formattingSettings.ToggleSwitch({
        name: "bold",
        displayName: "Bold",
        description: "Make header text bold",
        value: true
    });

    alignment = new formattingSettings.ItemDropdown({
        name: "alignment",
        displayName: "Text Alignment",
        description: "Header text alignment",
        items: [
            { value: "left", displayName: "Left" },
            { value: "center", displayName: "Center" },
            { value: "right", displayName: "Right" }
        ],
        value: { value: "left", displayName: "Left" }
    });

    orientation = new formattingSettings.ItemDropdown({
        name: "orientation",
        displayName: "Text Orientation",
        description: "Header text direction",
        items: [
            { value: "horizontal", displayName: "Horizontal (0°)" },
            { value: "vertical", displayName: "Vertical (letter by letter)" },
            { value: "angle", displayName: "Angled (custom angle)" }
        ],
        value: { value: "horizontal", displayName: "Horizontal (0°)" }
    });

    rotationAngle = new formattingSettings.NumUpDown({
        name: "rotationAngle",
        displayName: "Rotation Angle (°)",
        description: "Angle for header text rotation (-90 to 90 degrees)",
        value: -45
    });

    verticalAlignment = new formattingSettings.ItemDropdown({
        name: "verticalAlignment",
        displayName: "Vertical Alignment",
        description: "Where header text starts (for vertical orientation)",
        items: [
            { value: "top", displayName: "Top" },
            { value: "middle", displayName: "Middle" },
            { value: "bottom", displayName: "Bottom" }
        ],
        value: { value: "bottom", displayName: "Bottom" }
    });

    name: string = "headerSettings";
    displayName: string = "Header Formatting";
    slices: Array<FormattingSettingsSlice> = [
        this.fontSize,
        this.fontFamily,
        this.fontColor,
        this.backgroundColor,
        this.bold,
        this.alignment,
        this.orientation,
        this.rotationAngle,
        this.verticalAlignment
    ];
}

/**
 * Cell Formatting Settings
 */
class CellSettingsCard extends FormattingSettingsCard {
    fontSize = new formattingSettings.NumUpDown({
        name: "fontSize",
        displayName: "Font Size",
        description: "Cell text size in pixels",
        value: 11
    });

    fontFamily = new formattingSettings.ItemDropdown({
        name: "fontFamily",
        displayName: "Font Family",
        description: "Cell font",
        items: [
            { value: "Segoe UI", displayName: "Segoe UI" },
            { value: "Arial", displayName: "Arial" },
            { value: "Calibri", displayName: "Calibri" },
            { value: "Verdana", displayName: "Verdana" },
            { value: "Tahoma", displayName: "Tahoma" },
            { value: "Times New Roman", displayName: "Times New Roman" },
            { value: "Courier New", displayName: "Courier New" }
        ],
        value: { value: "Segoe UI", displayName: "Segoe UI" }
    });

    fontColor = new formattingSettings.ColorPicker({
        name: "fontColor",
        displayName: "Font Color",
        description: "Cell text color",
        value: { value: "#333333" }
    });

    backgroundColor = new formattingSettings.ColorPicker({
        name: "backgroundColor",
        displayName: "Background Color",
        description: "Cell background color",
        value: { value: "#ffffff" }
    });

    alignment = new formattingSettings.ItemDropdown({
        name: "alignment",
        displayName: "Text Alignment",
        description: "Cell text alignment",
        items: [
            { value: "left", displayName: "Left" },
            { value: "center", displayName: "Center" },
            { value: "right", displayName: "Right" }
        ],
        value: { value: "left", displayName: "Left" }
    });

    padding = new formattingSettings.NumUpDown({
        name: "padding",
        displayName: "Cell Padding (px)",
        description: "Padding inside each cell",
        value: 8
    });

    numberFormat = new formattingSettings.ItemDropdown({
        name: "numberFormat",
        displayName: "Number Format",
        description: "How to format numbers (thousand/decimal separators)",
        items: [
            { value: "en-US", displayName: "1,000.00 (US/UK)" },
            { value: "da-DK", displayName: "1.000,00 (DK/EU)" },
            { value: "de-DE", displayName: "1.000,00 (DE)" },
            { value: "fr-FR", displayName: "1 000,00 (FR)" },
            { value: "none", displayName: "1000 (No separators)" }
        ],
        value: { value: "da-DK", displayName: "1.000,00 (DK/EU)" }
    });

    decimalPlaces = new formattingSettings.NumUpDown({
        name: "decimalPlaces",
        displayName: "Decimal Places",
        description: "Number of decimal places for non-integer numbers",
        value: 2
    });

    name: string = "cellSettings";
    displayName: string = "Cell Formatting";
    slices: Array<FormattingSettingsSlice> = [
        this.fontSize,
        this.fontFamily,
        this.fontColor,
        this.backgroundColor,
        this.alignment,
        this.padding,
        this.numberFormat,
        this.decimalPlaces
    ];
}

/**
 * Visual Settings Model
 */
export class VisualFormattingSettingsModel extends FormattingSettingsModel {
    tableSettingsCard = new TableSettingsCard();
    headerSettingsCard = new HeaderSettingsCard();
    cellSettingsCard = new CellSettingsCard();
    
    cards = [
        this.tableSettingsCard,
        this.headerSettingsCard,
        this.cellSettingsCard
    ];
}
