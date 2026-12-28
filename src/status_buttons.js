/*<%% note:
# `<status-buttons>`

Auto-laying button group inside `<closure-status-bar>`. Picks the column
count that minimises empty cells, optionally stretches one button to
fill the trailing gap, and paints separator borders between cells.

Use it for the **action cluster of a status bar** when a handful of buttons
should pack tidily and reflow as the bar narrows, instead of being laid out by
hand. It only handles *placement* (column count, the optional stretch,
separators) — the buttons' look, labels and behaviour are their own; for a
free-standing button grid outside a status bar use `<btn-grid>`.

## Attributes

| Attribute | Description |
|---|---|
| `flex="N"`           | flex grow factor (inline style) |
| `gap="x"`            | gap between buttons; bare numbers become px (default `2px`) |
| `wr="min,max"`       | width range (see [Helpers / `applyWidthRange`](#helpers)) |

## Children

Any button-like elements. Each child can opt in to stretching with:

| Attribute on child | Description |
|---|---|
| `stretch-priority="N"` | candidate for absorbing the trailing gap; lower N wins |

## Example

```html
<status-buttons gap="4">
  <closure-btn ct-role="approve" class="primary small">Approve</closure-btn>
  <closure-btn ct-role="reject"  class="red small">Reject</closure-btn>
  <closure-btn ct-role="defer"   class="small" stretch-priority="0">Defer</closure-btn>
</status-buttons>
```

## CSS Variables

| Variable | Default | Description |
|---|---|---|
| `--gap`     | `2px` | gap between buttons (mirrored from `gap` attribute) |
| `--border`  | `#e5e7eb` | colour of the inter-cell separators |

## Behaviour

> **Note:** the layout runs in two modes. **Mode 1**: all buttons fit
> in one row at their natural width, the gaps between them and their
> separators counted — only adds left-border separators.
> **Mode 2**: they do not — the buttons go into a grid of equal columns.
> A column count fits when its columns are at least as wide as the widest
> button, and it is lower than the number of buttons. Of the counts that
> fit, from two up, the one with the fewest empty cells is taken, and the
> highest one on a tie; one column is taken only when two do not fit. So
> with room for two columns or more the buttons are never stacked in one.
> One button is stretched over the empty cells: the candidate with the
> lowest `stretch-priority` that fits stretched in its row and, when none
> fits or none has the attribute, the last button.

> **Note:** the reflow is throttled by `_lastW` — repeat
> `ResizeObserver` callbacks at the same width are no-ops.

---
%%>*/

class StatusButtons extends HTMLElement {
  static _styleId = 'status-buttons-style';
  static _style = [
    'status-buttons {',
    '  display: flex;',
    '  flex-wrap: wrap;',
    '  flex: 0 1 auto;',
    '  align-self: stretch;',
    '  gap: var(--gap, 2px);',
    '  box-sizing: border-box;', /* Only changes how the width is measured; it draws nothing */
    '}',
  ].join('\n');

  connectedCallback() {
    if (this._initialized) {
      // Reconnect: resume observing instead of stacking a new observer
      if (this._resizeObserver) this._resizeObserver.observe(this);
      return;
    }
    this._initialized = true;
    if (!document.getElementById(StatusButtons._styleId)) {
      var s = document.createElement('style');
      s.id = StatusButtons._styleId;
      s.textContent = StatusButtons._style;
      document.head.appendChild(s);
    }
    var flex = this.getAttribute('flex');
    if (flex) this.style.flex = flex;

    var gap = this.getAttribute('gap');
    if (gap) this.style.setProperty('--gap', isNaN(gap) ? gap : gap + 'px');


    applyWidthRange(this);

    var self = this;
    this._reflowing = false;
    this._lastW = 0;
    requestAnimationFrame(function() { self._reflow(); });
    if (window.ResizeObserver) {
      this._resizeObserver = new ResizeObserver(function() {
        var w = self.clientWidth;
        if (w === self._lastW || self._reflowing) return;
        self._reflow();
      });
      this._resizeObserver.observe(this);
    }
  }

  disconnectedCallback() {
    if (this._resizeObserver) this._resizeObserver.disconnect();
  }

  // ---
  _reflow() {
    this._reflowing = true;
    var children = Array.from(this.children);
    if (!children.length) { this._reflowing = false; return; }
    var n = children.length;
    var borderColor = '1px solid var(--border, #e5e7eb)';

    // Reset all styles
    children.forEach(function(c) {
      c.style.width = '';
      c.style.height = '';
      c.style.flex = '';
      c.style.borderLeft = '';
      c.style.borderBottom = '';
      c.style.boxSizing = 'border-box';
    });

    // Measure total natural width of all buttons
    var totalW = 0;
    var maxBtnW = 0;
    children.forEach(function(c) {
      var w = c.offsetWidth;
      totalW += w;
      if (w > maxBtnW) maxBtnW = w;
    });
    if (maxBtnW <= 0) maxBtnW = 40;

    var containerW = this.clientWidth;
    this._lastW = containerW;
    if (containerW <= 0) { this._reflowing = false; return; }

    // The gap between buttons takes its part of the width in every count
    var gapCss = getComputedStyle(this).columnGap;
    if (!gapCss || gapCss === 'normal') gapCss = '0px';
    var gap = parseFloat(gapCss) || 0;
    if (/%$/.test(gapCss)) gap = containerW * gap / 100;

    var rowLacksRoom = false;

    // MODE 1: All fit in one row — natural sizes, just borders
    if (totalW + gap * (n - 1) <= containerW) {
      children.forEach(function(c, i) {
        c.style.borderLeft = (i === 0) ? 'none' : borderColor;
      });
      // A separator makes a button of natural width 1px wider, and a group
      // as wide as its buttons grows with them: both are measured again with
      // the separators on. When the row no longer holds them, it is the grid.
      var rowW = this.clientWidth;
      var rowGap = /%$/.test(gapCss) ? rowW * parseFloat(gapCss) / 100 : gap;
      var sepW = 0;
      children.forEach(function(c) { sepW += c.offsetWidth; });
      if (sepW + rowGap * (n - 1) <= rowW) {
        this._lastW = rowW; // the width the row ends with: the one the observer sees
        this._reflowing = false;
        return;
      }
      rowLacksRoom = true;
    }

    // MODE 2: Need grid
    // The columns that fit in the available width, each as wide as the widest button
    var maxCols = Math.max(1, Math.floor((containerW + gap) / (maxBtnW + gap)));
    if (maxCols > n) maxCols = n;
    // The buttons do not fit in one row, so the grid has fewer columns than buttons
    if (maxCols > n - 1) maxCols = Math.max(1, n - 1);

    // Of the counts that fit, the one with the fewest empty cells; on a tie,
    // more columns. The search starts at two columns: one column leaves no
    // empty cell, so it would win always. It is taken only when two do not fit.
    var cols = 1;
    var fewestEmpty = n; // more than any count can leave
    for (var tryC = (maxCols >= 2 ? 2 : 1); tryC <= maxCols; tryC++) {
      var tryRows = Math.ceil(n / tryC);
      var tryEmpty = (tryC * tryRows) - n;
      if (tryEmpty < fewestEmpty || (tryEmpty === fewestEmpty && tryC > cols)) {
        fewestEmpty = tryEmpty;
        cols = tryC;
      }
    }
    var rows = Math.ceil(n / cols);
    var emptyCells = (cols * rows) - n;

    // Find stretch candidate by priority
    var stretchIdx = -1;
    if (emptyCells > 0) {
      stretchIdx = n - 1; // default: last button
      var bestPriority = Infinity;
      for (var i = 0; i < n; i++) {
        if (!children[i].hasAttribute('stretch-priority')) continue;
        var p = parseInt(children[i].getAttribute('stretch-priority'), 10);
        if (isNaN(p)) p = 999; // `|| 999` would turn priority 0 into 999
        if (p >= bestPriority) continue;
        // Check: can this button stretch without creating extra rows?
        // It stretches by taking `emptyCells` extra cells in its row.
        // Items after it shift down. New total rows must not increase.
        var rowOfBtn = Math.floor(i / cols);
        var posInRow = i % cols;
        var itemsAfter = n - i - 1;
        var colsUsedByBtnRow = posInRow + 1 + emptyCells; // btn takes extra
        if (colsUsedByBtnRow > cols) continue; // can't fit stretch in this row
        var remainingCells = (cols * rows) - (i + 1 + emptyCells); // cells left after stretched btn
        if (itemsAfter > remainingCells) continue; // would need extra row
        bestPriority = p;
        stretchIdx = i;
      }
    }

    // Build layout with stretch
    var layout = [];
    var colSpans = {}; // index -> colspan
    if (stretchIdx >= 0 && emptyCells > 0) {
      colSpans[stretchIdx] = 1 + emptyCells;
    }

    var col = 0;
    var currentRow = [];
    for (var i = 0; i < n; i++) {
      var span = colSpans[i] || 1;
      if (col + span > cols && currentRow.length > 0) {
        layout.push(currentRow);
        currentRow = [];
        col = 0;
      }
      currentRow.push({ el: children[i], span: span });
      col += span;
      if (col >= cols) {
        layout.push(currentRow);
        currentRow = [];
        col = 0;
      }
    }
    if (currentRow.length) layout.push(currentRow);

    // Apply grid widths and borders. A cell is what is left of the row once
    // the gaps are taken out, shared by the columns; a button over several
    // columns also covers the gaps between them.
    var cellW = function(span) {
      if (gap === 0) return (100 * span / cols) + '%';
      return 'calc((100% - ' + (cols - 1) + ' * ' + gapCss + ') * ' + span + ' / ' + cols +
        ' + ' + (span - 1) + ' * ' + gapCss + ')';
    };
    for (var r = 0; r < layout.length; r++) {
      var row = layout[r];
      var isLastRow = (r === layout.length - 1);
      var colPos = 0;

      for (var c = 0; c < row.length; c++) {
        var item = row[c];
        var btn = item.el;
        var isFirstCol = (colPos === 0);

        btn.style.width = cellW(item.span);
        btn.style.borderLeft = isFirstCol ? 'none' : borderColor;
        // A group as wide as its buttons asks, as a grid, for less width than
        // its row needs: the first button of a row has no separator. Given
        // more room it would not grow, and nothing would tell it that the row
        // fits now. So where the row lacks only the room of its separators,
        // every button keeps that room: an unseen border at the start of a row.
        if (rowLacksRoom && isFirstCol && btn !== children[0]) btn.style.borderLeft = '1px solid transparent';
        btn.style.borderBottom = isLastRow ? 'none' : borderColor;
        btn.style.setProperty('--form-btn-width', '100%');
        btn.style.setProperty('--form-btn-height', '100%');

        colPos += item.span;
      }
    }
    this._reflowing = false;
  }

}

customElements.define('status-buttons', StatusButtons);
