/*
 *  Table Display Visual for Power BI
 *  A table visual with precise column width control and formatting options
 */
"use strict";

import powerbi from "powerbi-visuals-api";
import { FormattingSettingsService } from "powerbi-visuals-utils-formattingmodel";
import "./../style/visual.less";

import VisualConstructorOptions = powerbi.extensibility.visual.VisualConstructorOptions;
import VisualUpdateOptions = powerbi.extensibility.visual.VisualUpdateOptions;
import IVisual = powerbi.extensibility.visual.IVisual;
import IVisualHost = powerbi.extensibility.visual.IVisualHost;
import IVisualEventService = powerbi.extensibility.IVisualEventService;
import DataView = powerbi.DataView;
import DataViewTable = powerbi.DataViewTable;

import { VisualFormattingSettingsModel } from "./settings";

interface TableData {
    headers: string[];
    rows: any[][];
}

export class Visual implements IVisual {
    private target: HTMLElement;
    private container: HTMLElement;
    private headerContainer: HTMLElement;
    private tableContainer: HTMLElement;
    private footerContainer: HTMLElement;
    private table: HTMLTableElement;
    private rowCountElement: HTMLElement;
    private loadingIndicator: HTMLElement;
    private noDataMessage: HTMLElement;
    private formattingSettings: VisualFormattingSettingsModel;
    private formattingSettingsService: FormattingSettingsService;
    private currentData: TableData | null = null;
    private originalRows: any[][] | null = null;
    private host: IVisualHost;
    private events: IVisualEventService;
    private viewportWidth: number = 0;
    private viewportHeight: number = 0;
    private isLoadingMore: boolean = false;
    private sortColumnIndex: number = -1;
    private sortDirection: 'asc' | 'desc' | 'none' = 'none';

    constructor(options: VisualConstructorOptions) {
        this.formattingSettingsService = new FormattingSettingsService();
        this.target = options.element;
        this.host = options.host;
        this.events = options.host.eventService;
        
        this.createVisualStructure();
    }

    private createVisualStructure(): void {
        // Main container
        this.container = document.createElement("div");
        this.container.className = "table-display-container";
        
        // Header area (for row count when position is top)
        this.headerContainer = document.createElement("div");
        this.headerContainer.className = "header-container";
        this.container.appendChild(this.headerContainer);
        
        // Table container with scrolling
        this.tableContainer = document.createElement("div");
        this.tableContainer.className = "table-container";
        
        // Create the table
        this.table = document.createElement("table");
        this.table.className = "data-table";
        this.tableContainer.appendChild(this.table);
        this.container.appendChild(this.tableContainer);
        
        // Footer area (for row count when position is bottom)
        this.footerContainer = document.createElement("div");
        this.footerContainer.className = "footer-container";
        this.container.appendChild(this.footerContainer);
        
        // Row count display
        this.rowCountElement = document.createElement("div");
        this.rowCountElement.className = "row-count";
        
        // No data message
        this.noDataMessage = document.createElement("div");
        this.noDataMessage.className = "no-data-message";
        this.createNoDataContent();
        this.container.appendChild(this.noDataMessage);
        
        // Loading indicator
        this.loadingIndicator = document.createElement("div");
        this.loadingIndicator.className = "loading-indicator";
        this.loadingIndicator.style.display = "none";
        const spinner = document.createElement("div");
        spinner.className = "spinner";
        this.loadingIndicator.appendChild(spinner);
        const loadingText = document.createElement("span");
        loadingText.textContent = "Loading more data...";
        this.loadingIndicator.appendChild(loadingText);
        this.container.appendChild(this.loadingIndicator);
        
        this.target.appendChild(this.container);
    }

    private createNoDataContent(): void {
        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("width", "48");
        svg.setAttribute("height", "48");
        svg.setAttribute("viewBox", "0 0 24 24");
        svg.setAttribute("fill", "none");
        svg.setAttribute("stroke", "currentColor");
        svg.setAttribute("stroke-width", "1");
        
        const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
        rect.setAttribute("x", "3");
        rect.setAttribute("y", "3");
        rect.setAttribute("width", "18");
        rect.setAttribute("height", "18");
        rect.setAttribute("rx", "2");
        svg.appendChild(rect);
        
        const line1 = document.createElementNS("http://www.w3.org/2000/svg", "line");
        line1.setAttribute("x1", "3");
        line1.setAttribute("y1", "9");
        line1.setAttribute("x2", "21");
        line1.setAttribute("y2", "9");
        svg.appendChild(line1);
        
        const line2 = document.createElementNS("http://www.w3.org/2000/svg", "line");
        line2.setAttribute("x1", "9");
        line2.setAttribute("y1", "21");
        line2.setAttribute("x2", "9");
        line2.setAttribute("y2", "9");
        svg.appendChild(line2);
        
        this.noDataMessage.appendChild(svg);
        
        const p = document.createElement("p");
        p.textContent = "Add data fields to display";
        this.noDataMessage.appendChild(p);
        
        const span = document.createElement("span");
        span.textContent = "Drag columns into the Data Fields well";
        this.noDataMessage.appendChild(span);
    }

    public update(options: VisualUpdateOptions) {
        // Signal rendering has started
        this.events.renderingStarted(options);
        
        try {
            // Store viewport dimensions
            this.viewportWidth = options.viewport.width;
            this.viewportHeight = options.viewport.height;
            
            // Update container size
            this.container.style.width = `${this.viewportWidth}px`;
            this.container.style.height = `${this.viewportHeight}px`;
            
            // Get formatting settings
            if (options.dataViews && options.dataViews[0]) {
                this.formattingSettings = this.formattingSettingsService.populateFormattingSettingsModel(
                    VisualFormattingSettingsModel, 
                    options.dataViews[0]
                );
            }
            
        const dataView = options.dataViews && options.dataViews[0];
        if (!dataView || !dataView.table) {
            this.currentData = null;
            this.originalRows = null;
            this.showNoDataUI();
            return;
        }
        
        // In segments aggregation mode, Power BI accumulates data for us
        // So we just parse the current dataView which contains all data loaded so far
        this.currentData = this.parseDataView(options.dataViews);
        
        // Store original row order for sorting reset
        if (this.currentData) {
            this.originalRows = [...this.currentData.rows.map(row => [...row])];
        }
        
        // Check if more data is available and fetch it
        const hasMoreData = dataView.metadata && dataView.metadata.segment;
        const wasLoadingMore = this.isLoadingMore;
        
        if (hasMoreData) {
            this.isLoadingMore = true;
            this.showLoadingIndicator(true);
            
            // Request more data - Power BI will call update() again with accumulated data
            const moreDataAccepted = this.host.fetchMoreData();
            
            if (!moreDataAccepted) {
                // Reached the 100MB limit or other constraint
                this.isLoadingMore = false;
                this.showLoadingIndicator(false);
            }
        } else {
            this.isLoadingMore = false;
            this.showLoadingIndicator(false);
        }
        
        // Update UI
        if (this.currentData && this.currentData.rows.length > 0) {
            this.showDataUI();
            
            // Only fully re-render table when:
            // 1. First load (wasLoadingMore was false and now we have data)
            // 2. Data loading just completed (was loading, now not loading)
            // 3. Not currently loading more data
            // This prevents constant DOM rebuilding during fetchMoreData
            if (!this.isLoadingMore || !wasLoadingMore) {
                this.renderTable();
                this.positionRowCount();
            }
            
            // Always update row count (lightweight operation)
            this.updateRowCount();
        } else {
            this.showNoDataUI();
        }
        
        // Signal rendering has finished
        this.events.renderingFinished(options);
        } catch (error) {
            // Signal rendering failed
            this.events.renderingFailed(options, String(error));
        }
    }
    
    private showLoadingIndicator(show: boolean): void {
        this.loadingIndicator.style.display = show ? "flex" : "none";
    }

    private parseDataView(dataViews: DataView[]): TableData | null {
        if (!dataViews || !dataViews[0] || !dataViews[0].table) {
            return null;
        }

        const table: DataViewTable = dataViews[0].table;
        const headers: string[] = table.columns.map(col => col.displayName);
        const rows: any[][] = table.rows.map(row => [...row]);

        return { headers, rows };
    }

    private showDataUI(): void {
        this.noDataMessage.style.display = "none";
        this.tableContainer.style.display = "block";
        this.rowCountElement.style.display = "block";
    }

    private showNoDataUI(): void {
        this.noDataMessage.style.display = "flex";
        this.tableContainer.style.display = "none";
        this.rowCountElement.style.display = "none";
    }

    private renderTable(): void {
        if (!this.currentData) return;
        
        // Clear existing content
        while (this.table.firstChild) {
            this.table.removeChild(this.table.firstChild);
        }
        
        const settings = this.formattingSettings;
        const tableSettings = settings?.tableSettingsCard;
        const headerSettings = settings?.headerSettingsCard;
        const cellSettings = settings?.cellSettingsCard;
        
        // Calculate column width
        const columnWidth = this.calculateColumnWidth();
        const isFixedWidth = columnWidth !== "auto";
        
        // Apply table layout based on column width mode
        if (isFixedWidth) {
            this.table.style.tableLayout = "fixed";
            // Set total table width for fixed columns
            const totalWidth = this.currentData.headers.length * parseInt(columnWidth);
            this.table.style.width = `${totalWidth}px`;
            this.table.style.minWidth = `${totalWidth}px`;
        } else {
            this.table.style.tableLayout = "auto";
            this.table.style.width = "100%";
            this.table.style.minWidth = "auto";
        }
        
        // Create colgroup for column widths
        const colgroup = document.createElement("colgroup");
        this.currentData.headers.forEach(() => {
            const col = document.createElement("col");
            if (isFixedWidth) {
                col.style.width = columnWidth;
                col.style.minWidth = columnWidth;
                col.style.maxWidth = columnWidth;
            }
            colgroup.appendChild(col);
        });
        this.table.appendChild(colgroup);
        
        // Create header
        const thead = document.createElement("thead");
        const headerRow = document.createElement("tr");
        const headerOrientation = String(headerSettings?.orientation?.value?.value ?? "horizontal");
        const verticalAlignment = String(headerSettings?.verticalAlignment?.value?.value ?? "bottom");
        const rotationAngle = headerSettings?.rotationAngle?.value ?? -45;
        
        this.currentData.headers.forEach((header, colIndex) => {
            const th = document.createElement("th");
            th.title = `${header} (click to sort)`;
            th.style.cursor = "pointer";
            th.classList.add("sortable-header");
            
            // Create content wrapper for text and sort indicator
            const contentWrapper = document.createElement("div");
            contentWrapper.style.display = "flex";
            contentWrapper.style.alignItems = "center";
            contentWrapper.style.gap = "4px";
            
            const textSpan = document.createElement("span");
            textSpan.style.flex = "1";
            
            // Apply orientation based on setting
            if (headerOrientation === "vertical") {
                // Letter by letter vertical - use DOM methods instead of innerHTML
                textSpan.appendChild(this.formatVerticalText(header));
                th.classList.add("vertical-header");
                th.style.verticalAlign = verticalAlignment;
                th.style.lineHeight = "1.1";
                contentWrapper.style.flexDirection = "column";
                contentWrapper.style.alignItems = "center";
            } else if (headerOrientation === "angle") {
                // Angled rotation
                textSpan.textContent = header;
                th.classList.add("angled-header");
                th.style.verticalAlign = verticalAlignment;
                
                // Apply rotation to the content wrapper
                contentWrapper.style.transform = `rotate(${rotationAngle}deg)`;
                contentWrapper.style.transformOrigin = "left bottom";
                contentWrapper.style.whiteSpace = "nowrap";
                contentWrapper.style.display = "inline-block";
                
                // Calculate approximate height needed based on angle and text length
                const fontSize = headerSettings?.fontSize?.value ?? 12;
                const textLength = header.length * fontSize * 0.6; // approximate character width
                const angleRad = Math.abs(rotationAngle) * Math.PI / 180;
                const neededHeight = Math.abs(Math.sin(angleRad) * textLength) + fontSize;
                th.style.height = `${Math.max(60, neededHeight)}px`;
                th.style.position = "relative";
                th.style.overflow = "visible";
            } else {
                // Horizontal (default)
                textSpan.textContent = header;
                th.style.whiteSpace = "nowrap";
            }
            
            contentWrapper.appendChild(textSpan);
            
            // Add sort indicator
            const sortIndicator = document.createElement("span");
            sortIndicator.className = "sort-indicator";
            if (this.sortColumnIndex === colIndex) {
                if (this.sortDirection === 'asc') {
                    sortIndicator.textContent = "▲";
                } else if (this.sortDirection === 'desc') {
                    sortIndicator.textContent = "▼";
                }
            }
            contentWrapper.appendChild(sortIndicator);
            
            th.appendChild(contentWrapper);
            
            // Add click handler for sorting
            th.addEventListener("click", () => this.handleSort(colIndex));
            
            // Apply fixed width to header cells too
            if (isFixedWidth) {
                th.style.width = columnWidth;
                th.style.minWidth = columnWidth;
                th.style.maxWidth = columnWidth;
                if (headerOrientation !== "angle") {
                    th.style.overflow = "hidden";
                    th.style.textOverflow = "ellipsis";
                }
            }
            
            // Apply header formatting
            th.style.fontSize = `${headerSettings?.fontSize?.value ?? 12}px`;
            th.style.fontFamily = String(headerSettings?.fontFamily?.value?.value ?? "Segoe UI");
            th.style.color = headerSettings?.fontColor?.value?.value ?? "#ffffff";
            th.style.backgroundColor = headerSettings?.backgroundColor?.value?.value ?? "#217346";
            th.style.fontWeight = headerSettings?.bold?.value ? "bold" : "normal";
            th.style.textAlign = String(headerSettings?.alignment?.value?.value ?? "left");
            
            headerRow.appendChild(th);
        });
        
        thead.appendChild(headerRow);
        this.table.appendChild(thead);
        
        // Create body
        const tbody = document.createElement("tbody");
        const alternateColor = tableSettings?.alternateRowColor?.value ?? true;
        const alternateColorValue = tableSettings?.alternateRowColorValue?.value?.value ?? "#f8f9fa";
        const cellBgColor = cellSettings?.backgroundColor?.value?.value ?? "#ffffff";
        const rowHeight = tableSettings?.rowHeight?.value ?? 28;
        const textWrap = tableSettings?.textWrap?.value ?? false;
        const showGridLines = tableSettings?.showGridLines?.value ?? true;
        const gridLineColor = tableSettings?.gridLineColor?.value?.value ?? "#e0e0e0";
        const cellPadding = cellSettings?.padding?.value ?? 8;
        
        // Add Grand Total row at top if enabled and position is top
        const showGrandTotal = tableSettings?.showGrandTotal?.value ?? false;
        const grandTotalPosition = String(tableSettings?.grandTotalPosition?.value?.value ?? "bottom");
        
        if (showGrandTotal && !this.isLoadingMore && grandTotalPosition === "top") {
            const totalTr = this.createGrandTotalRow(headerSettings, cellSettings, cellPadding, isFixedWidth, columnWidth);
            tbody.appendChild(totalTr);
        }
        
        // Apply preview limit
        const previewLimit = tableSettings?.previewLimit?.value ?? 1000;
        const totalRows = this.currentData.rows.length;
        const rowsToRender = Math.min(previewLimit, totalRows);
        const hasMoreRows = totalRows > previewLimit;
        
        for (let rowIndex = 0; rowIndex < rowsToRender; rowIndex++) {
            const row = this.currentData.rows[rowIndex];
            const tr = document.createElement("tr");
            tr.style.height = `${rowHeight}px`;
            
            // Apply alternating row color
            if (alternateColor && rowIndex % 2 === 1) {
                tr.style.backgroundColor = alternateColorValue;
            } else {
                tr.style.backgroundColor = cellBgColor;
            }
            
            row.forEach(cell => {
                const td = document.createElement("td");
                td.textContent = this.formatCellValue(cell);
                td.title = String(cell ?? "");
                
                // Apply fixed width to cells
                if (isFixedWidth) {
                    td.style.width = columnWidth;
                    td.style.minWidth = columnWidth;
                    td.style.maxWidth = columnWidth;
                    td.style.overflow = "hidden";
                    td.style.textOverflow = "ellipsis";
                }
                
                // Apply cell formatting
                td.style.fontSize = `${cellSettings?.fontSize?.value ?? 11}px`;
                td.style.fontFamily = String(cellSettings?.fontFamily?.value?.value ?? "Segoe UI");
                td.style.color = cellSettings?.fontColor?.value?.value ?? "#333333";
                td.style.textAlign = String(cellSettings?.alignment?.value?.value ?? "left");
                td.style.padding = `0 ${cellPadding}px`;
                
                if (textWrap && !isFixedWidth) {
                    td.style.whiteSpace = "normal";
                    td.style.wordWrap = "break-word";
                } else {
                    td.style.whiteSpace = "nowrap";
                    td.style.overflow = "hidden";
                    td.style.textOverflow = "ellipsis";
                }
                
                if (showGridLines) {
                    td.style.borderBottom = `1px solid ${gridLineColor}`;
                    td.style.borderRight = `1px solid ${gridLineColor}`;
                }
                
                tr.appendChild(td);
            });
            
            tbody.appendChild(tr);
        }
        
        // Add "more rows" indicator if preview is limited
        if (hasMoreRows) {
            const moreRowsTr = document.createElement("tr");
            moreRowsTr.className = "more-rows-indicator";
            const moreRowsTd = document.createElement("td");
            moreRowsTd.colSpan = this.currentData.headers.length;
            moreRowsTd.style.textAlign = "center";
            moreRowsTd.style.padding = "12px";
            moreRowsTd.style.backgroundColor = "#f0f7ff";
            moreRowsTd.style.color = "#0066cc";
            moreRowsTd.style.fontStyle = "italic";
            moreRowsTd.style.fontSize = "12px";
            const hiddenRows = (totalRows - previewLimit).toLocaleString();
            moreRowsTd.textContent = `+ ${hiddenRows} more rows (not shown in preview, but will be exported)`;
            moreRowsTr.appendChild(moreRowsTd);
            tbody.appendChild(moreRowsTr);
        }
        
        // Add Grand Total row at bottom if enabled and position is bottom
        if (showGrandTotal && !this.isLoadingMore && grandTotalPosition === "bottom") {
            const totalTr = this.createGrandTotalRow(headerSettings, cellSettings, cellPadding, isFixedWidth, columnWidth);
            tbody.appendChild(totalTr);
        }
        
        this.table.appendChild(tbody);
        
        // Apply table-level grid settings
        if (showGridLines) {
            this.table.style.borderLeft = `1px solid ${gridLineColor}`;
            this.table.style.borderTop = `1px solid ${gridLineColor}`;
        } else {
            this.table.style.border = "none";
        }
    }

    private createGrandTotalRow(headerSettings: any, cellSettings: any, cellPadding: number, isFixedWidth: boolean, columnWidth: string): HTMLTableRowElement {
        const totals = this.calculateTotals();
        const totalTr = document.createElement("tr");
        totalTr.className = "grand-total-row";
        
        totals.forEach((total, index) => {
            const td = document.createElement("td");
            td.textContent = total;
            td.style.fontWeight = "bold";
            td.style.backgroundColor = headerSettings?.backgroundColor?.value?.value ?? "#217346";
            td.style.color = headerSettings?.fontColor?.value?.value ?? "#ffffff";
            td.style.padding = `0 ${cellPadding}px`;
            td.style.fontSize = `${cellSettings?.fontSize?.value ?? 11}px`;
            td.style.fontFamily = String(cellSettings?.fontFamily?.value?.value ?? "Segoe UI");
            
            if (isFixedWidth) {
                td.style.width = columnWidth;
                td.style.minWidth = columnWidth;
                td.style.maxWidth = columnWidth;
                td.style.overflow = "hidden";
                td.style.textOverflow = "ellipsis";
            }
            
            // First column shows "Total" label
            if (index === 0 && total === "") {
                td.textContent = "Total";
            }
            
            totalTr.appendChild(td);
        });
        
        return totalTr;
    }

    private calculateColumnWidth(): string {
        const settings = this.formattingSettings?.tableSettingsCard;
        const mode = String(settings?.columnWidthMode?.value?.value ?? "auto");
        const fixedWidth = settings?.columnWidth?.value ?? 120;
        const columnCount = this.currentData?.headers?.length ?? 1;
        
        switch (mode) {
            case "fixed":
                return `${fixedWidth}px`;
            case "equal":
                // Account for scrollbar and padding
                const availableWidth = this.viewportWidth - 40;
                return `${Math.floor(availableWidth / columnCount)}px`;
            case "auto":
            default:
                return "auto";
        }
    }

    private formatCellValue(value: any): string {
        if (value === null || value === undefined) {
            return "";
        }
        
        if (value instanceof Date) {
            return value.toLocaleDateString();
        }
        
        if (typeof value === "number") {
            return this.formatNumber(value);
        }
        
        return String(value);
    }

    private formatNumber(value: number): string {
        const cellSettings = this.formattingSettings?.cellSettingsCard;
        const locale = String(cellSettings?.numberFormat?.value?.value ?? "da-DK");
        const decimalPlaces = cellSettings?.decimalPlaces?.value ?? 2;
        
        if (locale === "none") {
            // No thousand separators
            if (Number.isInteger(value)) {
                return String(value);
            }
            return value.toFixed(decimalPlaces);
        }
        
        if (Number.isInteger(value)) {
            return value.toLocaleString(locale);
        }
        return value.toLocaleString(locale, { 
            minimumFractionDigits: 0,
            maximumFractionDigits: decimalPlaces 
        });
    }

    private formatVerticalText(text: string): DocumentFragment {
        // Create a document fragment to hold the vertical text
        const fragment = document.createDocumentFragment();
        
        // Split text into words
        const words = text.trim().split(/\s+/);
        
        words.forEach((word, wordIndex) => {
            // Add each letter as a text node with line breaks
            word.split('').forEach((letter, letterIndex) => {
                fragment.appendChild(document.createTextNode(letter));
                // Add line break after each letter except the last
                if (letterIndex < word.length - 1) {
                    fragment.appendChild(document.createElement("br"));
                }
            });
            
            // Add extra spacing between words (two line breaks)
            if (wordIndex < words.length - 1) {
                fragment.appendChild(document.createElement("br"));
                fragment.appendChild(document.createElement("br"));
            }
        });
        
        return fragment;
    }

    private handleSort(columnIndex: number): void {
        if (!this.currentData || !this.originalRows) return;
        
        // Cycle through: none -> asc -> desc -> none
        if (this.sortColumnIndex !== columnIndex) {
            // New column, start with ascending
            this.sortColumnIndex = columnIndex;
            this.sortDirection = 'asc';
        } else {
            // Same column, cycle through
            if (this.sortDirection === 'none') {
                this.sortDirection = 'asc';
            } else if (this.sortDirection === 'asc') {
                this.sortDirection = 'desc';
            } else {
                this.sortDirection = 'none';
                this.sortColumnIndex = -1;
            }
        }
        
        // Apply sort
        if (this.sortDirection === 'none') {
            // Restore original order
            this.currentData.rows = [...this.originalRows.map(row => [...row])];
        } else {
            this.currentData.rows.sort((a, b) => {
                const valA = a[columnIndex];
                const valB = b[columnIndex];
                
                // Handle nulls/undefined
                if (valA === null || valA === undefined) return this.sortDirection === 'asc' ? 1 : -1;
                if (valB === null || valB === undefined) return this.sortDirection === 'asc' ? -1 : 1;
                
                // Compare values
                let comparison = 0;
                if (typeof valA === 'number' && typeof valB === 'number') {
                    comparison = valA - valB;
                } else if (valA instanceof Date && valB instanceof Date) {
                    comparison = valA.getTime() - valB.getTime();
                } else {
                    comparison = String(valA).localeCompare(String(valB));
                }
                
                return this.sortDirection === 'asc' ? comparison : -comparison;
            });
        }
        
        // Re-render table
        this.renderTable();
    }

    private calculateTotals(): string[] {
        if (!this.currentData) return [];
        
        const totals: string[] = [];
        const colCount = this.currentData.headers.length;
        
        for (let colIndex = 0; colIndex < colCount; colIndex++) {
            let sum = 0;
            let hasNumeric = false;
            
            for (const row of this.currentData.rows) {
                const value = row[colIndex];
                if (typeof value === "number" && !isNaN(value)) {
                    sum += value;
                    hasNumeric = true;
                }
            }
            
            if (hasNumeric) {
                totals.push(this.formatNumber(sum));
            } else {
                totals.push("");
            }
        }
        
        return totals;
    }

    private updateRowCount(): void {
        if (!this.currentData) return;
        
        // Always show row count
        const showRowCount = true;
        
        // Clear existing content
        while (this.rowCountElement.firstChild) {
            this.rowCountElement.removeChild(this.rowCountElement.firstChild);
        }
        
        if (showRowCount) {
            const totalRows = this.currentData.rows.length;
            const colCount = this.currentData.headers.length;
            const previewLimit = this.formattingSettings?.tableSettingsCard?.previewLimit?.value ?? 1000;
            const previewRows = Math.min(previewLimit, totalRows);
            const isLimited = totalRows > previewLimit;
            
            if (isLimited) {
                // Show "Showing X of Y rows"
                const showingText = document.createElement("span");
                showingText.textContent = "Showing ";
                this.rowCountElement.appendChild(showingText);
                
                const previewBadge = document.createElement("span");
                previewBadge.className = "count-badge";
                previewBadge.textContent = previewRows.toLocaleString();
                this.rowCountElement.appendChild(previewBadge);
                
                const ofText = document.createElement("span");
                ofText.textContent = " of ";
                this.rowCountElement.appendChild(ofText);
                
                const totalBadge = document.createElement("span");
                totalBadge.className = "count-badge total-badge";
                totalBadge.textContent = totalRows.toLocaleString();
                if (this.isLoadingMore) {
                    totalBadge.textContent += "+";
                }
                this.rowCountElement.appendChild(totalBadge);
                
                const rowsText = document.createElement("span");
                rowsText.textContent = " rows × ";
                this.rowCountElement.appendChild(rowsText);
                
                const colBadge = document.createElement("span");
                colBadge.className = "count-badge";
                colBadge.textContent = String(colCount);
                this.rowCountElement.appendChild(colBadge);
                
                const colText = document.createElement("span");
                colText.textContent = " columns";
                this.rowCountElement.appendChild(colText);
                
                // Add loading or export note
                const noteDiv = document.createElement("div");
                noteDiv.className = "export-note";
                if (this.isLoadingMore) {
                    noteDiv.textContent = "Loading more data...";
                    noteDiv.style.color = "#0066cc";
                } else {
                    noteDiv.textContent = "All rows will be exported";
                }
                this.rowCountElement.appendChild(noteDiv);
            } else {
                const rowBadge = document.createElement("span");
                rowBadge.className = "count-badge";
                rowBadge.textContent = totalRows.toLocaleString();
                if (this.isLoadingMore) {
                    rowBadge.textContent += "+";
                }
                
                const colBadge = document.createElement("span");
                colBadge.className = "count-badge";
                colBadge.textContent = String(colCount);
                
                this.rowCountElement.appendChild(rowBadge);
                this.rowCountElement.appendChild(document.createTextNode(" rows × "));
                this.rowCountElement.appendChild(colBadge);
                this.rowCountElement.appendChild(document.createTextNode(" columns"));
                
                if (this.isLoadingMore) {
                    const loadingNote = document.createElement("div");
                    loadingNote.className = "export-note";
                    loadingNote.textContent = "Loading more data...";
                    loadingNote.style.color = "#0066cc";
                    this.rowCountElement.appendChild(loadingNote);
                }
            }
            
            this.rowCountElement.style.display = "block";
        } else {
            this.rowCountElement.style.display = "none";
        }
    }

    private positionRowCount(): void {
        // Remove from current parent
        if (this.rowCountElement.parentNode) {
            this.rowCountElement.parentNode.removeChild(this.rowCountElement);
        }
        
        // Clear containers
        while (this.headerContainer.firstChild) {
            this.headerContainer.removeChild(this.headerContainer.firstChild);
        }
        while (this.footerContainer.firstChild) {
            this.footerContainer.removeChild(this.footerContainer.firstChild);
        }
        
        // Position row count in footer
        this.footerContainer.appendChild(this.rowCountElement);
        this.footerContainer.style.display = "flex";
        this.headerContainer.style.display = "none";
    }

    public getFormattingModel(): powerbi.visuals.FormattingModel {
        return this.formattingSettingsService.buildFormattingModel(this.formattingSettings);
    }
}
