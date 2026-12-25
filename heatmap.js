(() => {
  "use strict";

  // Plain canvas keeps the direct-open frontend free of an additional chart dependency.
  class MigrationHeatmap {
    static isHeatmap(type) {
      return type === "heatmap-h" || type === "heatmap-v";
    }

    static kingdomLabel(id) {
      return `K${String(id).padStart(4, "0")}`;
    }

    static countStatus(chart, index) {
      const status = chart?.countStatus?.[index];
      if (status === "exact" || status === "minimum" || status === "unavailable") return status;
      return chart?.available?.[index] === false ? "unavailable" : "exact";
    }

    static totalStatus(chart) {
      if (chart.totalStatus) return chart.totalStatus;
      const statuses = (chart?.counts || []).map((_, index) => this.countStatus(chart, index));
      if (statuses.some((status) => status === "unavailable")) return "unavailable";
      if (statuses.some((status) => status === "minimum")) return "minimum";
      return "exact";
    }

    static totalValue(chart) {
      // Endpoints can establish a total even with missing intermediate bands.
      // Never substitute the sum of individual bands for a rejected total.
      const status = this.totalStatus(chart);
      if (status === "inconsistent" || status === "unavailable") return null;
      return Number.isFinite(chart.total) ? chart.total : chart.counts.reduce((sum, count) => sum + count, 0);
    }

    static totalText(chart, unavailableLabel = "Unavailable") {
      const total = this.totalValue(chart);
      if (total === null) return unavailableLabel;
      if (this.totalStatus(chart) === "exact") return String(total);
      return `≥${total}${chart.incomplete ? "*" : ""}`;
    }

    static orderedCharts(charts, sort = "kingdom-asc") {
      const byTotal = sort === "total-asc" || sort === "total-desc";
      const byAverage = sort === "average-asc" || sort === "average-desc";
      const direction = sort.endsWith("-desc") ? -1 : 1;
      return [...charts].sort((a, b) => {
        const left = byAverage ? a.average : byTotal ? this.totalValue(a) : a.kingdomId;
        const right = byAverage ? b.average : byTotal ? this.totalValue(b) : b.kingdomId;
        if (Number.isFinite(left) !== Number.isFinite(right)) return Number.isFinite(left) ? -1 : 1;
        return (left - right) * direction || a.kingdomId - b.kingdomId;
      });
    }

    static layout(type, interactive = false) {
      const vertical = type === "heatmap-v";
      return {
        top: (vertical ? 174 : 142) - (interactive ? 60 : 0),
        cellHeight: vertical ? 20 : 40,
        footer: vertical ? 124 : 76,
      };
    }

    static imageHeight(type, rows, interactive = false, cellHeight = null) {
      const layout = this.layout(type, interactive);
      return layout.top + rows * (Number.isFinite(cellHeight) ? cellHeight : layout.cellHeight) + layout.footer;
    }

    static exportCellHeight(type, { maxHeight = 5000, scale = 2, sourceHeight = 0, rows = 0 } = {}) {
      const layout = this.layout(type, false);
      if (type !== "heatmap-v" || rows <= 0 || !Number.isFinite(maxHeight) || maxHeight <= 0) {
        return layout.cellHeight;
      }
      const maxCssHeight = maxHeight / Math.max(1, Number(scale) || 1);
      const available = maxCssHeight - Math.max(0, sourceHeight) - layout.top - layout.footer;
      return Math.max(1, Math.min(layout.cellHeight, available / rows));
    }

    static rowsPerImage(type, { maxHeight = 5000, maxPixels, scale = 2, sourceHeight = 0 } = {}) {
      const heightLimit = Number.isFinite(maxHeight) ? maxHeight : maxPixels;
      if (!Number.isFinite(heightLimit) || heightLimit <= 0) return Infinity;
      const layout = this.layout(type, false);
      const maxCssHeight = heightLimit / Math.max(1, Number(scale) || 1);
      return Math.max(1, Math.floor((maxCssHeight - Math.max(0, sourceHeight) - layout.top - layout.footer) / layout.cellHeight));
    }

    static columnsPerImage(type, { width = 1440, minCellWidth = 16 } = {}) {
      if (type !== "heatmap-v") return Infinity;
      const gridWidth = width - 132 - 24;
      return Math.max(1, Math.floor(gridWidth / Math.max(1, minCellWidth)));
    }

    static pages(snapshot, type, options = {}) {
      const settings = options && typeof options === "object" ? options : {};
      const sort = settings.sort || "kingdom-asc";
      const charts = this.orderedCharts(snapshot.charts, sort);
      const vertical = type === "heatmap-v";
      const rowsPerImage = Number.isFinite(settings.rowsPerImage)
        ? Math.max(1, Math.floor(settings.rowsPerImage))
        : settings.forDisplay ? Infinity : this.rowsPerImage(type, settings);
      const columnsPerImage = Number.isFinite(settings.columnsPerImage)
        ? Math.max(1, Math.floor(settings.columnsPerImage))
        : settings.forDisplay ? Infinity : this.columnsPerImage(type, settings);
      const cellHeight = settings.forDisplay
        ? this.layout(type, true).cellHeight
        : Number.isFinite(settings.cellHeight)
          ? Math.max(1, settings.cellHeight)
          : this.exportCellHeight(type, { ...settings, rows: snapshot.labels.length });
      const pages = [];
      const makeChart = (chart, start, end) => ({
        ...chart,
        // Keep the complete-range total, even when a page only contains part of the selection.
        total: this.totalValue(chart),
        totalStatus: this.totalStatus(chart),
        incomplete: chart.incomplete ?? (chart.countStatus
          ? chart.countStatus.some((status) => status === "unavailable")
          : chart.available ? chart.available.some((value) => !value) : false),
        counts: chart.counts.slice(start, end),
        available: chart.available?.slice(start, end),
        countStatus: chart.countStatus?.slice(start, end),
      });

      if (!vertical) {
        // Horizontal heatmaps keep every power band in every image. Only the
        // kingdom rows are split when the rendered image becomes too tall.
        for (let row = 0; row < charts.length; row += rowsPerImage) {
          pages.push({
            labels: [...snapshot.labels],
            powers: snapshot.powers ? [...snapshot.powers] : snapshot.powers,
            cellHeight,
            charts: charts.slice(row, row + rowsPerImage).map((chart) => makeChart(chart, 0, snapshot.labels.length)),
          });
        }
        return pages;
      }

      // Vertical heatmaps keep every power band in every image. Split only the
      // kingdom columns, from left to right in the selected screen order.
      for (let column = 0; column < charts.length; column += columnsPerImage) {
        pages.push({
          labels: [...snapshot.labels],
          powers: snapshot.powers ? [...snapshot.powers] : snapshot.powers,
          cellHeight,
          charts: charts.slice(column, column + columnsPerImage).map((chart) => makeChart(
            chart, 0, snapshot.labels.length
          )),
        });
      }
      return pages;
    }

    static maxCount(snapshot) {
      return snapshot.charts.reduce((max, chart) =>
        chart.counts.reduce((current, count) => Math.max(current, count), max), 0);
    }

    constructor(canvas, snapshot, options) {
      this.canvas = canvas;
      this.snapshot = snapshot;
      this.options = options;
      this.vertical = options.type === "heatmap-v";
      this.width = options.width;
      this.rows = this.vertical ? snapshot.labels.length : snapshot.charts.length;
      this.columns = this.vertical ? snapshot.charts.length : snapshot.labels.length;
      const layout = MigrationHeatmap.layout(options.type, options.interactive);
      this.top = layout.top;
      this.left = this.vertical ? 132 : 76;
      this.right = this.vertical ? 24 : 160;
      this.cellHeight = Number.isFinite(options.cellHeight) ? Math.max(1, options.cellHeight) : layout.cellHeight;
      this.gridWidth = this.width - this.left - this.right;
      this.cellWidth = this.gridWidth / this.columns;
      this.height = MigrationHeatmap.imageHeight(options.type, this.rows, options.interactive, this.cellHeight);
      this.maxCount = Math.max(1, options.maxCount);
      this.maxTotal = Math.max(1, options.maxTotal);
      this.primary = options.primary;
      this.palette = options.palette;
      this.scale = options.scale || 1;
      canvas.width = Math.round(this.width * this.scale);
      canvas.height = Math.round(this.height * this.scale);
      canvas.style.width = `${this.width}px`;
      canvas.style.height = `${this.height}px`;
      canvas.setAttribute("role", "img");
      canvas.setAttribute("aria-label", `${options.title}. ${options.description}`);
      this.ctx = canvas.getContext("2d");
      this.ctx.scale(this.scale, this.scale);
      this.draw();
      this.addAccessibleTable();
      if (options.interactive) this.bindTooltip();
    }

    color(count, available = true) {
      if (!available) return "#e2e5e9";
      if (count === 0) return "#ffffff";
      const ratio = 0.14 + 0.86 * Math.min(count / this.maxCount, 1);
      const rgb = this.primary.map((value) => Math.round(255 + (value - 255) * ratio));
      return `rgb(${rgb.join(",")})`;
    }

    text(value, x, y, { size = 12, weight = 400, align = "left", color = this.palette.strong, family = "system-ui, sans-serif", maxWidth = this.width } = {}) {
      this.ctx.font = `${weight} ${size}px ${family}`;
      this.ctx.fillStyle = color;
      this.ctx.textAlign = align;
      this.ctx.fillText(value, x, y, maxWidth);
    }

    hatch(x, y, width, height) {
      const ctx = this.ctx;
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, width, height);
      ctx.clip();
      ctx.strokeStyle = "#9ba3ad";
      ctx.lineWidth = 1;
      for (let offset = -height; offset < width; offset += 6) {
        ctx.beginPath();
        ctx.moveTo(x + offset, y + height);
        ctx.lineTo(x + offset + height, y);
        ctx.stroke();
      }
      ctx.restore();
    }

    cell(row, column) {
      const chartIndex = this.vertical ? column : row;
      const bandIndex = this.vertical ? this.snapshot.labels.length - 1 - row : column;
      const chart = this.snapshot.charts[chartIndex];
      const status = MigrationHeatmap.countStatus(chart, bandIndex);
      return {
        kingdomId: chart.kingdomId,
        label: this.snapshot.labels[bandIndex],
        count: chart.counts[bandIndex],
        status,
        available: status !== "unavailable",
      };
    }

    draw() {
      const ctx = this.ctx;
      const { labels, charts } = this.snapshot;
      ctx.fillStyle = this.palette.background;
      ctx.fillRect(0, 0, this.width, this.height);
      if (!this.options.interactive) {
        ctx.fillStyle = `rgb(${this.primary.join(",")})`;
        ctx.fillRect(24, 22, 4, 35);
        this.text(this.options.title, 40, 40, { size: 21, weight: 700 });
        this.text(this.options.description, 40, 62, { size: 11, color: this.palette.text });
      }
      this.drawLegend();

      for (let row = 0; row < this.rows; row += 1) {
        for (let column = 0; column < this.columns; column += 1) {
          const cell = this.cell(row, column);
          const x = this.left + column * this.cellWidth;
          const y = this.top + row * this.cellHeight;
          ctx.fillStyle = this.color(cell.count, cell.available);
          ctx.fillRect(x, y, this.cellWidth, this.cellHeight);
          if (!cell.available) this.hatch(x, y, this.cellWidth, this.cellHeight);
          if (cell.status === "minimum") {
            const size = Math.max(9, Math.min(12, this.cellHeight * 0.45));
            const fullLabel = `≥${cell.count}`;
            this.ctx.font = `600 ${size}px system-ui, sans-serif`;
            // Keep the marker inside narrow cells (for example, 75 bands in
            // a 1440px export). The accessible table and tooltip retain the
            // full lower-bound count even when the canvas can only fit `≥`.
            const label = this.ctx.measureText(fullLabel).width + 2 <= this.cellWidth ? fullLabel : "≥";
            this.text(label, x + this.cellWidth / 2, y + this.cellHeight / 2 + 4, {
              size,
              align: "center",
              weight: 600,
            });
          }
        }
      }
      ctx.strokeStyle = this.palette.border;
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      for (let i = 0; i <= this.columns; i += 1) {
        const x = this.left + i * this.cellWidth;
        ctx.moveTo(x, this.top);
        ctx.lineTo(x, this.top + this.rows * this.cellHeight);
      }
      for (let i = 0; i <= this.rows; i += 1) {
        const y = this.top + i * this.cellHeight;
        ctx.moveTo(this.left, y);
        ctx.lineTo(this.left + this.gridWidth, y);
      }
      ctx.stroke();
      this.drawAverageMarkers();

      if (this.vertical) {
        charts.forEach((chart, index) => {
          ctx.save();
          ctx.translate(this.left + (index + 0.5) * this.cellWidth, this.top - 10);
          ctx.rotate(-Math.PI / 3);
          this.text(MigrationHeatmap.kingdomLabel(chart.kingdomId), 0, 0, { size: 11, family: "ui-monospace, SFMono-Regular, Menlo, monospace" });
          ctx.restore();
        });
        // Every band remains addressable; visible ticks are spaced to avoid overlapping.
        const step = Math.max(1, Math.ceil(labels.length / 18));
        for (let row = 0; row < this.rows; row += 1) {
          if (row % step === 0 || row === this.rows - 1) {
            this.text(labels[labels.length - 1 - row], this.left - 8,
              this.top + row * this.cellHeight + this.cellHeight / 2 + 4, { align: "right", size: 10 });
          }
        }
        this.drawColumnSummaries();
      } else {
        this.text(this.options.totalLabel, this.width - this.right + 12, this.top - 30,
          { size: 12, weight: 700 });
        this.text(this.options.summaryLabel, this.width - this.right + 12, this.top - 12,
          { size: 9.5 });
        charts.forEach((chart, row) => {
          const y = this.top + row * this.cellHeight;
          this.text(MigrationHeatmap.kingdomLabel(chart.kingdomId), 24, y + this.cellHeight / 2 + 4,
            { align: "left", weight: 600, family: "ui-monospace, SFMono-Regular, Menlo, monospace" });
          const trackX = this.width - this.right + 12;
          const trackWidth = this.right - 24;
          const averageText = Number.isFinite(chart.average) ? `${(chart.average / 1000).toFixed(2)} B` : "—";
          const { total, issue } = this.options.summaries[row];
          this.text(`${total} / ${averageText}`, trackX, y + 12,
            { size: 11, weight: 600, maxWidth: trackWidth });
          const coverage = [chart.averageCount, `${chart.exactBands}/${labels.length}`, issue].filter(value => value !== "");
          this.text(coverage.join(" · "), trackX, y + 25, { size: 10, maxWidth: trackWidth });
          ctx.fillStyle = this.palette.border;
          ctx.fillRect(trackX, y + 30, trackWidth, 6);
          if (chart.total === null) this.hatch(trackX, y + 30, trackWidth, 6);
          else {
            ctx.fillStyle = `rgb(${this.primary.join(",")})`;
            ctx.fillRect(trackX, y + 30, trackWidth * chart.total / this.maxTotal, 6);
          }
          if (Number.isFinite(chart.average)) {
            const ratio = (chart.average - this.options.fromPower) / (this.options.toPower - this.options.fromPower);
            this.drawAverageBar(trackX + Math.max(0, Math.min(1, ratio)) * trackWidth, y + 33, false, 9);
          }
        });
        const step = Math.max(1, Math.ceil(64 / this.cellWidth));
        labels.forEach((label, index) => {
          if (index % step !== 0 && index !== labels.length - 1) return;
          if (index !== labels.length - 1 && labels.length - 1 - index < step * 0.75) return;
          const x = this.left + (index + 0.5) * this.cellWidth;
          const start = label.split(" - ")[0];
          this.text(start, x, this.top - 12, { size: 10, align: "center" });
        });
        this.text(this.options.coverageKey, 24, this.height - 56, { size: 10, weight: 600 });
      }
      const noteStyle = { size: 10, color: this.palette.text, maxWidth: this.width - 48 };
      this.text(this.options.averageNote, 24, this.height - 38, noteStyle);
      this.text(this.options.footnote, 24, this.height - 20, noteStyle);
    }

    drawColumnSummaries() {
      const top = this.top + this.rows * this.cellHeight + 18;
      const { summaries, meanPlayersLabel, confirmedBandsLabel, issuesLabel } = this.options;
      const labels = [meanPlayersLabel, confirmedBandsLabel];
      if (summaries.some((entry) => entry.issue)) labels.push(issuesLabel);
      labels.forEach((label, row) => this.text(label, this.left - 8, top + row * 16,
        { align: "right", size: 10, weight: 600, maxWidth: this.left - 20 }));
      // Use a keyed symbol only for columns too narrow for the localized issue.
      const symbols = { inverted: "↕", expired: "×", mixed: "≠", missing: "?" };
      const legend = new Map();
      const style = { align: "center", size: 10, maxWidth: this.cellWidth - 1 };
      this.snapshot.charts.forEach((chart, index) => {
        const x = this.left + (index + 0.5) * this.cellWidth;
        this.text(String(chart.averageCount), x, top, style);
        this.text(String(chart.exactBands), x, top + 16, style);
        const { issue } = summaries[index];
        if (!issue) return;
        const short = this.ctx.measureText(issue).width > style.maxWidth;
        if (short) legend.set(symbols[chart.quality], issue);
        this.text(short ? symbols[chart.quality] : issue, x, top + 32, style);
      });
      const key = Array.from(legend, ([symbol, issue]) => `${symbol} ${issue}`).join("     ");
      if (key) this.text(key, 24, this.height - 56, { size: 10, weight: 600 });
    }

    drawAverageBar(x, y, horizontal = false, length = 16, thickness = 3) {
      const ctx = this.ctx;
      const width = horizontal ? length : thickness;
      const height = horizontal ? thickness : length;
      const outline = thickness / 2;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(x - width / 2 - outline, y - height / 2 - outline, width + outline * 2, height + outline * 2);
      ctx.fillStyle = this.palette.strong;
      ctx.fillRect(x - width / 2, y - height / 2, width, height);
    }

    drawAverageMarkers() {
      const powers = this.options.pagePowers;
      if (!powers || powers.length < 2) return;
      const from = powers[0];
      const to = powers[powers.length - 1];
      this.snapshot.charts.forEach((chart, index) => {
        if (!Number.isFinite(chart.average) || chart.average < from || chart.average > to) return;
        const ratio = (chart.average - from) / (to - from);
        const x = this.vertical ? this.left + (index + 0.5) * this.cellWidth : this.left + ratio * this.gridWidth;
        const y = this.vertical ? this.top + (1 - ratio) * this.rows * this.cellHeight
          : this.top + (index + 0.5) * this.cellHeight;
        if (this.vertical) {
          this.drawAverageBar(x, y, true, Math.max(6, Math.min(18, this.cellWidth * 0.7)));
        } else {
          // Keep the full-height marker and its outline inside this kingdom's row.
          this.ctx.save();
          this.ctx.beginPath();
          this.ctx.rect(this.left, this.top + index * this.cellHeight, this.gridWidth, this.cellHeight);
          this.ctx.clip();
          this.drawAverageBar(x, y, false, this.cellHeight, 1);
          this.ctx.restore();
        }
      });
    }

    drawLegend() {
      const ctx = this.ctx;
      const y = this.options.interactive ? 24 : 84;
      this.text(this.options.countLabel, 24, y + 12, { size: 12, weight: 600 });
      const x = Math.max(96, 40 + ctx.measureText(this.options.countLabel).width);
      ctx.font = "400 11px system-ui, sans-serif";
      const keys = [this.options.zeroLabel, this.options.minimumLabel, this.options.unavailableLabel, this.options.averageLabel];
      const keyWidths = keys.map((label) => Math.ceil(ctx.measureText(label).width));
      const keySpace = keyWidths.reduce((sum, width) => sum + width + 40, 0);
      const width = Math.min(300, Math.max(64, this.width - x - keySpace - 32));
      for (let i = 0; i < width; i += 1) {
        ctx.fillStyle = this.options.maxCount === 0 ? "#ffffff" : this.color(this.maxCount * i / width);
        ctx.fillRect(x + i, y, 1, 12);
      }
      this.text("0", x, y + 27, { size: 10 });
      this.text(String(this.options.maxCount), x + width, y + 27, { size: 10, align: "right" });
      let left = x + width + 24;
      keys.forEach((label, index) => {
        if (index === 3) {
          this.drawAverageBar(left + 9, y + 6, this.vertical, 14);
        } else {
          ctx.fillStyle = this.color(0, index !== 2);
          ctx.fillRect(left, y, 18, 12);
          ctx.strokeStyle = this.palette.border;
          ctx.strokeRect(left, y, 18, 12);
          if (index === 2) this.hatch(left, y, 18, 12);
        }
        this.text(label, left + 24, y + 11, { size: 11, maxWidth: this.width - left - 40 });
        left += keyWidths[index] + 40;
      });
    }

    addAccessibleTable() {
      const table = document.createElement("table");
      const caption = document.createElement("caption");
      caption.textContent = this.options.title;
      table.appendChild(caption);
      const head = document.createElement("tr");
      for (const label of [this.options.kingdomLabel, ...this.snapshot.labels]) {
        const th = document.createElement("th");
        th.textContent = label;
        th.scope = "col";
        head.appendChild(th);
      }
      table.appendChild(head);
      for (const [index, chart] of this.snapshot.charts.entries()) {
        const tr = document.createElement("tr");
        const th = document.createElement("th");
        th.scope = "row";
        th.textContent = MigrationHeatmap.kingdomLabel(chart.kingdomId);
        th.setAttribute("aria-label", [th.textContent, ...this.summaryLines(index)].join(", "));
        tr.appendChild(th);
        chart.counts.forEach((count, index) => {
          const td = document.createElement("td");
          const status = MigrationHeatmap.countStatus(chart, index);
          td.textContent = status === "unavailable"
            ? this.options.unavailableLabel
            : status === "minimum"
              ? this.options.countAtLeastLabel.replace("{count}", String(count))
              : String(count);
          tr.appendChild(td);
        });
        table.appendChild(tr);
      }
      this.canvas.appendChild(table);
    }

    summaryLines(index) {
      const { average } = this.snapshot.charts[index];
      const { total, coverage, issue } = this.options.summaries[index];
      const value = Number.isFinite(average) ? `${(average / 1000).toFixed(2)} B` : this.options.averageUnavailable;
      return [`${this.options.totalLabel}: ${total}`, `${this.options.averageLabel}: ${value}`, coverage, issue].filter(Boolean);
    }

    bindTooltip() {
      this.tooltip = document.createElement("div");
      this.tooltip.className = "rank-heatmap-tooltip";
      this.tooltip.hidden = true;
      this.tooltip.setAttribute("role", "tooltip");
      document.body.appendChild(this.tooltip);
      this.onMove = (event) => {
        const rect = this.canvas.getBoundingClientRect();
        const x = (event.clientX - rect.left) * this.width / rect.width;
        const y = (event.clientY - rect.top) * this.height / rect.height;
        const row = Math.floor((y - this.top) / this.cellHeight);
        const column = Math.floor((x - this.left) / this.cellWidth);
        if (row < 0 || row >= this.rows || column < 0 || column >= this.columns) {
          this.tooltip.hidden = true;
          return;
        }
        const cell = this.cell(row, column);
        const countText = cell.status === "unavailable"
          ? this.options.unavailableLabel
          : cell.status === "minimum"
            ? this.options.countAtLeastLabel.replace("{count}", String(cell.count))
            : `${this.options.countLabel}: ${cell.count}`;
        this.tooltip.textContent = [MigrationHeatmap.kingdomLabel(cell.kingdomId), cell.label, countText,
          ...this.summaryLines(this.vertical ? column : row)].join("\n");
        this.tooltip.hidden = false;
        this.tooltip.style.left = `${Math.max(8, Math.min(event.clientX + 12, window.innerWidth - this.tooltip.offsetWidth - 8))}px`;
        this.tooltip.style.top = `${Math.max(8, Math.min(event.clientY + 12, window.innerHeight - this.tooltip.offsetHeight - 8))}px`;
      };
      this.onLeave = () => { this.tooltip.hidden = true; };
      this.canvas.addEventListener("pointermove", this.onMove);
      this.canvas.addEventListener("pointerleave", this.onLeave);
    }

    destroy() {
      if (this.onMove) this.canvas.removeEventListener("pointermove", this.onMove);
      if (this.onLeave) this.canvas.removeEventListener("pointerleave", this.onLeave);
      this.tooltip?.remove();
    }
  }

  window.MigrationHeatmap = MigrationHeatmap;
})();
