/*<%% note:
# `<closure-btn>`

Action button for the target-closure system. Renders a styled anchor
inside a shadow DOM. By default a click dispatches a bubbling
`btn-action` event that the enclosing `<target-closure>` picks up to
route the request to the matching `<closure-template>`. With the `menu`
attribute it becomes a dropdown that hosts `<closure-btn-item>` children.

Reach for it as the **action trigger** of a `<target-closure>` workflow: a click
emits the bubbling `btn-action` event and the closure routes the request to the
matching `<closure-template>`; with `menu` it instead opens a panel of
`<closure-btn-item>` actions. It is not a general-purpose `<button>` for
arbitrary scripting — its job is to fire a *routed* closure action (or a menu of
them); button state and form validation stay with the surrounding closure / form.

## Attributes

| Attribute | Description |
|---|---|
| `ct-role="x"`           | role used to match a `<closure-template>` template URL / response |
| `closure-template="x"`  | name of a specific `<closure-template>` to invoke |
| `icon="x"`              | icon text rendered above/before the label |
| `label="x"`             | tooltip text used together with `nolabel` |
| `width="x"`             | fixed visual button width (`28` means `28px`; CSS lengths pass through) |
| `align="left\|center\|right"` | horizontal alignment of the icon and label inside the button (default: centred). Sets `--form-btn-align`; on a `<btn-grid>` it applies to all its buttons, and a button's own `align` wins |
| `nolabel`               | hide the label, show only the icon (tooltip = `label` or `menu`) |
| `notooltip`             | when `nolabel`, suppress the tooltip |
| `menu="x"`              | turn the button into a dropdown; `x` is the panel header text |
| `disabled`              | disabled visual + non-interactive (also `disabled="true"`/`""`) |
| `readonly`              | rendered but hidden (used to keep grid alignment) |
| `class="primary\|red\|green\|gray\|small"` | colour / size variants |
| `free`                  | bypass target-closure: click POSTs to `url` (or fires the event itself) |
| `url="x"`               | (with `free`) destination URL of the auto-generated form |
| `get` / `post` / `method="get\|post"` | (with `free`) pick the submit method — quick boolean attributes win over `method=`. Default: **POST** (an action button). On GET the `data-*` fields become the query string, replacing any query on `url` (add `preserve` to keep it) |
| `target="x"`            | (with `free` and `url`) name of the window or frame the answer opens in, as the `target` of a form (`_blank`, or a name of your own to reuse one window) |
| `event="x"`             | event name to dispatch (default `btn-action`) |
| `target-id="x"`         | element to receive the dispatched event (default: self) |
| `target-selector="css"` | selector target for local client actions |
| `target-selector-all="css"` | selector targets for local client actions |
| `section="x"`           | section key when packaging `data-*` for the closure |
| `data-*`                | included in `getBtnData()`'s payload section |
| `field-names="A,b"`     | exact spelling of the `data-*` names listed, which an HTML parser lower-cases (`data-KitchenId` is sent as `kitchenid` without it); read from the button or from the nearest element that contains it — see *Helpers* |

## Events

| Event | Bubbles | Cancelable | Detail |
|---|---|---|---|
| `btn-action` (or custom `event`) | yes | no | `{ source }` — the button itself, so a `<target-closure>` reached through `target-id` still reads its `getBtnData()` |

`<target-closure>` reads the button's `getBtnData()` to extract
`ct-role`, `closure-template` and `data-*` fields when handling the event.

## Methods

| Method | Description |
|---|---|
| `getBtnData()` | `{ ctRole, closureTemplate, sections: { [section]: { …data-* fields } } }` |
| `click()`      | activates the button as a click of the user does — its action, or its menu. It is what `<response-item type="trigger-click">` calls |

## Example

```html
<!-- Standard target-closure button -->
<closure-btn ct-role="save" icon="💾" class="primary" data-id="42">
  Save
</closure-btn>

<!-- Free-mode: posts data-* to /logout -->
<closure-btn free url="/logout" class="red">
  Sign out
</closure-btn>

<!-- Dropdown menu -->
<closure-btn menu="Actions" icon="⋯">
  <closure-btn-item ct-role="export" icon="📥">Export</closure-btn-item>
  <closure-btn-item ct-role="archive" icon="🗄️">Archive</closure-btn-item>
</closure-btn>
```

## Local client actions

`client-action="set-value"` writes `value` to the resolved target's
`.value` property without a server round trip and without dispatching
the normal `btn-action` event. It **does** fire `input` and `change`
(bubbling) on each target afterwards, so dirty-state tracking and other
listeners react as if the user had edited the field.

```html
<input id="year" type="text">

<closure-btn client-action="set-value" target-id="year" value="2026" class="small">
  2026
</closure-btn>
```

Targets can be selected with `target-id`, `target-selector`, or
`target-selector-all`. This mirrors the server-side
`<response-item type="set-value">` action, but runs entirely in the
browser.

## CSS Variables

Consumed for styling the inner anchor (every value falls back if unset):

| Variable | Default | Description |
|---|---|---|
| `--form-btn-host-display`   | `inline-block`       | host `display` |
| `--form-btn-min-height`     | `0`                  | host minimum height |
| `--form-btn-padding`        | `10px 20px`          | inner padding |
| `--form-btn-font-size`      | `14px`               | label font size |
| `--form-btn-radius`         | `6px`                | border radius |
| `--form-btn-bg`             | `var(--primary,#4f46e5)` | background |
| `--form-btn-color`          | `#fff`               | text colour |
| `--form-btn-shadow`         | `none`               | resting shadow |
| `--form-btn-shadow-hover`   | `none`               | hover shadow |
| `--form-btn-direction`      | `column`             | flex direction inside the anchor |
| `--form-btn-icon-size`      | `2.4em`              | icon font size |
| `--form-btn-icon-display`   | `block`              | icon span display (`btn-grid no-icon` sets `none`) |
| `--form-btn-width`          | `100%`               | anchor width |
| `--form-btn-height`         | `auto`               | anchor height |
| `--form-btn-align`          | `center`             | horizontal alignment of the content (icon and label together): `left`, `center` or `right` (`start` / `end` also work) |

Class variants apply built-in colours and sizes:
`primary`, `red`, `green`, `gray`, `small`.

> **Note:** `--form-btn-align` (and the `align` attribute, which sets it)
> shows only when the button is wider than its content — a full-width
> button in a `<btn-grid>`, or one with a fixed `width`. Icon and label
> move together as one block, in both values of `--form-btn-direction`;
> a label that wraps follows the same side, and the vertical position
> does not change. `align` is a presentational hint: page CSS that sets
> `--form-btn-align` on the same element overrides it.
>
> ```css
> btn-grid { --form-btn-align: left; }
> ```

## Behaviour

> **Note:** the dropdown panel re-positions itself with `position: fixed`
> and clamps to the viewport with an 8px margin so it never overflows the
> screen. On widths ≤ 600px it switches to a centered modal layout.

> **Note:** Enter on the host activates the anchor; Space also activates
> when in `menu` mode. Arrow Up/Down + Enter move focus through items;
> Esc closes the panel. While the panel is open those keys are the
> menu's and nobody else acts on them: a `<closure-data-grid>` the button
> sits in does not move its rows, and Esc closes the panel only — a
> `<closure-lightbox>` around it stays open until Esc is pressed again.

> **Note:** `readonly` keeps the host laid out (visibility: hidden) so it
> still occupies the grid cell. Use `disabled` if you want the button
> visually present but inactive.

> **Note — read when it is pressed.** What a button does is decided when
> it is pressed: `free`, `url`, `target`, the method, `disabled`,
> `readonly` and the `data-*` are read at that moment, so a change made
> after the button was painted — a `set-attribute` of a response — counts.
> The `class` is followed too: a variant added or removed later
> (`add-class`, `remove-class`) shows at once, and an open menu stays open.

---
%%>*/

class ClosureBtn extends HTMLElement {
  static _style = [
    ':host {',
    // A naked <closure-btn> is a normal, compact, inline button. The big
    // full-width "tile" look is opt-in via a container (<btn-grid>,
    // <status-buttons>, …) which sets --form-btn-min-height / -host-display /
    // -width itself; none rely on these defaults (grid items blockify anyway).
    '  display: var(--form-btn-host-display, inline-block);',
    '  min-height: var(--form-btn-min-height, 0);',
    '  position: relative;',
    '}',
    'a {',
    '  padding: var(--form-btn-padding, 10px 20px);',
    '  border: none;',
    '  border-radius: var(--form-btn-radius, 6px);',
    '  cursor: pointer;',
    '  font-family: var(--font, sans-serif);',
    '  font-size: var(--form-btn-font-size, 14px);',
    '  font-weight: 600;',
    '  text-decoration: none;',
    // The anchor is always a row holding ONE item, .content (icon + label),
    // so --form-btn-align is the horizontal axis whatever --form-btn-direction
    // says. As direct flex items of the anchor, icon and label would have the
    // horizontal axis as cross axis in `column` and as main axis in `row`, and
    // no single property aligns both.
    '  display: flex;',
    '  align-items: center;',
    '  justify-content: var(--form-btn-align, center);',
    '  width: var(--form-btn-width, 100%);',
    '  height: var(--form-btn-height, auto);',
    '  box-sizing: border-box;',
    '  transition: background 0.15s, box-shadow 0.15s, transform 0.1s;',
    '  text-align: var(--form-btn-align, center);',
    '  background: var(--form-btn-bg, var(--primary, #4f46e5));',
    '  color: var(--form-btn-color, #fff);',
    '  box-shadow: var(--form-btn-shadow, none);',
    '}',
    '.content {',
    '  display: flex;',
    '  flex-direction: var(--form-btn-direction, column);',
    '  align-items: center;',
    '  gap: 10px;',
    '}',
    '.icon { font-size: var(--form-btn-icon-size, 2.4em); line-height: 1; display: var(--form-btn-icon-display, block); }',
    // align="…" is a presentational hint, like no-icon on <btn-grid>: set on
    // the host, so page CSS on the same element overrides it, and it beats the
    // value inherited from a <btn-grid align>.
    ':host([align="left"])   { --form-btn-align: left; }',
    ':host([align="center"]) { --form-btn-align: center; }',
    ':host([align="right"])  { --form-btn-align: right; }',
    'a:hover {',
    '  box-shadow: var(--form-btn-shadow-hover, none);',
    '  transform: translateY(-1px);',
    '}',
    'a.disabled {',
    '  opacity: 0.4;',
    '  cursor: not-allowed;',
    '  pointer-events: none;',
    '}',
    ':host([readonly]) a {',
    '  visibility: hidden;',
    '}',
    'a.green { background: var(--green, #16a34a); color: #fff; }',
    'a.green:hover { background: var(--green-hover, #15803d); }',
    'a.gray { background: var(--gray, #6b7280); color: #fff; }',
    'a.gray:hover { background: var(--gray-hover, #4b5563); }',
    'a.primary { background: var(--primary, #4f46e5); color: #fff; }',
    'a.primary:hover { background: #4338ca; }',
    'a.red { background: var(--red, #dc2626); color: #fff; }',
    'a.red:hover { background: var(--red-hover, #b91c1c); }',
    'a.btn-full { width: 100%; }',
    'a.small { padding: 6px 12px; font-size: 12px; }',
    /* small: a compact, inline button (not the full-width 100px tile). Inside a
       status bar the inherited --form-btn-* vars already make it compact and the
       button is a flex item there, so this host override is a no-op in that
       context (verified pixel-identical) and only affects standalone small buttons. */
    ':host(.small) { display: inline-block; min-height: 0; vertical-align: middle; }',
    ':host(.small) a { width: var(--form-btn-width, auto); }',
    /* v-fill: make <a> stretch to host's full height so content centers */
    ':host([v-fill]) { display: flex; }',
    ':host([v-fill]) a { height: 100%; }',
    '.backdrop {',
    '  display: none;',
    '  position: fixed;',
    '  inset: 0;',
    '  background: rgba(0,0,0,0.4);',
    '  z-index: 998;',
    '}',
    '.backdrop.open { display: block; }',
    '.menu-panel {',
    '  display: none;',
    '  position: absolute;',
    '  top: 50%;',
    '  left: 50%;',
    '  transform: translate(-50%, -50%);',
    '  min-width: 200px;',
    '  background: #fff;',
    '  border: 1px solid var(--border, #e5e7eb);',
    '  border-radius: 8px;',
    '  box-shadow: 0 4px 20px rgba(0,0,0,0.15);',
    '  z-index: 999;',
    '  overflow: hidden;',
    '}',
    '.menu-panel.open { display: block; }',
    '.menu-panel-header {',
    '  padding: 12px 16px;',
    '  font-family: var(--font, sans-serif);',
    '  font-size: 13px;',
    '  font-weight: 700;',
    '  color: var(--text-muted, #6b7280);',
    '  text-transform: uppercase;',
    '  letter-spacing: 0.05em;',
    '  border-bottom: 1px solid var(--border, #e5e7eb);',
    '}',
    '@media (max-width: 600px) {',
    '  .menu-panel {',
    '    position: fixed;',
    '    left: 50%;',
    '    top: 50%;',
    '    transform: translate(-50%, -50%);',
    '    width: 90vw;',
    '    max-width: 360px;',
    '    border-radius: 12px;',
    '  }',
    '}',
  ].join('\n');

  connectedCallback() {
    if (!this._initialized) {
      this._initialized = true;
      this._boundDocClick = this._onDocClick.bind(this);
      this.attachShadow({ mode: 'open' });
      this._render();
    }
    // (Re-)register document listeners outside the init guard so they
    // survive a disconnect/reconnect cycle (e.g. DOM re-parenting)
    document.addEventListener('click', this._boundDocClick);
    if (this._menuKeydown) document.addEventListener('keydown', this._menuKeydown, true);
  }

  disconnectedCallback() {
    document.removeEventListener('click', this._boundDocClick);
    if (this._menuKeydown) document.removeEventListener('keydown', this._menuKeydown, true);
  }

  static get observedAttributes() { return ['icon', 'disabled', 'menu', 'nolabel', 'label', 'width', 'readonly', 'class']; }

  attributeChangedCallback(name) {
    if (!this.shadowRoot) return;
    // The class of the host is what colours the anchor (primary, red…): it
    // is copied there again, without painting the whole button — an open
    // menu stays open
    if (name === 'class') { this._syncClass(); return; }
    this._render();
  }

  _isDisabled() {
    const v = this.getAttribute('disabled');
    return v === '' || v === 'disabled' || v === 'true';
  }

  _syncClass() {
    const a = this.shadowRoot.querySelector('a');
    if (a) a.className = (this.getAttribute('class') || '') + (this._isDisabled() ? ' disabled' : '');
  }

  _render() {
    const hasMenu = this.hasAttribute('menu');
    const disabled = this._isDisabled();
    const readonly = this.hasAttribute('readonly');
    this.tabIndex = (disabled || readonly) ? -1 : 0;
    this.onkeydown = (e) => {
      // A key that somebody already took is not this button's. The open
      // menu takes its own first (_menuKeydown): Enter on an item must not
      // open the menu again here.
      if (e.defaultPrevented) return;
      // Space activates too (native <button> behaviour) — the inner <a> only
      // reacts to Enter, so a keyboard user pressing Space on a plain button
      // would otherwise get nothing (a11y).
      if (e.key === 'Enter' || e.key === ' ') {
        // With the menu open and an item focused, let the document-level
        // keydown handler activate the item — clicking the anchor here
        // would just close the panel without dispatching anything
        if (hasMenu && e.key === 'Enter' && this._focusedItem &&
            this._panel && this._panel.classList.contains('open')) {
          return;
        }
        e.preventDefault();
        this.shadowRoot.querySelector('a').click();
      }
    };

    const style = document.createElement('style');
    style.textContent = ClosureBtn._style;

    const nolabel = this.hasAttribute('nolabel');
    const a = document.createElement('a');
    a.href = '#';
    a.tabIndex = -1;
    a.className = (this.getAttribute('class') || '') + (disabled ? ' disabled' : '');
    const width = this._cssLength(this.getAttribute('width') || '');
    if (width) {
      this.style.width = width;
      a.style.width = width;
      a.style.minWidth = width;
      a.style.maxWidth = width;
    } else {
      this.style.width = '';
    }
    if (nolabel && !this.hasAttribute('notooltip')) {
      const tooltip = this.getAttribute('label') || this.getAttribute('menu') || '';
      if (tooltip) a.title = tooltip;
    }

    // Icon and label go in one box (see .content in the style sheet)
    const content = document.createElement('span');
    content.className = 'content';
    a.appendChild(content);

    const icon = this.getAttribute('icon');
    if (icon) {
      const iconSpan = document.createElement('span');
      iconSpan.className = 'icon';
      iconSpan.setAttribute('aria-hidden', 'true');
      iconSpan.textContent = icon;
      content.appendChild(iconSpan);
    }

    const slot = document.createElement('slot');
    if (!nolabel) slot.innerHTML = '&nbsp;';

    if (hasMenu) {
      if (!nolabel) {
        const labelSlot = document.createElement('slot');
        labelSlot.name = 'label';
        labelSlot.innerHTML = this.getAttribute('menu') || '&nbsp;';
        content.appendChild(labelSlot);
      }

      const backdrop = document.createElement('div');
      backdrop.className = 'backdrop';

      const panel = document.createElement('div');
      panel.className = 'menu-panel';

      const header = document.createElement('div');
      header.className = 'menu-panel-header';
      header.textContent = this.getAttribute('menu') || '';
      panel.appendChild(header);
      panel.appendChild(slot);

      const toggle = (open) => {
        if (!open) {
          panel.style.top = '';
          panel.style.left = '';
          panel.style.transform = '';
          panel.style.position = '';
          this._focusItem(Array.from(this.querySelectorAll('closure-btn-item')), -1);
          this._focusedItem = null;
        }
        panel.classList.toggle('open', open);
        backdrop.classList.toggle('open', open);
        if (open) this._reposition(panel);
      };

      a.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!this._isDisabled() && !this.hasAttribute('readonly')) toggle(!panel.classList.contains('open'));
      });

      backdrop.addEventListener('click', () => toggle(false));
      // Close the panel when a menu item is activated by mouse — the
      // item's own click handler (which dispatches) runs first
      if (this._menuItemClick) this.removeEventListener('click', this._menuItemClick);
      this._menuItemClick = (e) => {
        if (e.target.closest && e.target.closest('closure-btn-item')) toggle(false);
      };
      this.addEventListener('click', this._menuItemClick);
      // Keep a single document keydown listener per instance: remove the
      // previous one before re-rendering, and let disconnectedCallback
      // clean it up. It listens in the capture phase and prevents the
      // default of the keys it takes — the arrows, Enter on an item and
      // Escape — so that, while the menu is open, nobody else acts on them:
      // not a grid the button sits in, nor a dialog that Escape would close.
      if (this._menuKeydown) document.removeEventListener('keydown', this._menuKeydown, true);
      this._menuKeydown = (e) => {
        if (!panel.classList.contains('open')) return;
        if (e.key === 'Escape') { e.preventDefault(); toggle(false); return; }
        const items = Array.from(this.querySelectorAll('closure-btn-item:not([disabled])'));
        if (!items.length) return;
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          let idx = items.indexOf(this._focusedItem || null);
          idx = e.key === 'ArrowDown' ? Math.min(idx + 1, items.length - 1) : Math.max(idx - 1, 0);
          this._focusItem(items, idx);
        } else if (e.key === 'Enter' && this._focusedItem) {
          // The item that had the focus may have left the menu since, or
          // been disabled: it is not activated, and it is let go of
          if (items.indexOf(this._focusedItem) < 0) { this._focusedItem = null; return; }
          e.preventDefault();
          // same activation as a click on the item: an item with `url`
          // submits there, the others dispatch the event
          this._focusedItem._activate();
          toggle(false);
        }
      };
      // While detached, disconnectedCallback already ran — let the next
      // connectedCallback re-register instead of leaking a doc listener
      if (this.isConnected) document.addEventListener('keydown', this._menuKeydown, true);

      this._panel = panel;
      this._backdrop = backdrop;
      this.shadowRoot.innerHTML = '';
      this.shadowRoot.appendChild(style);
      this.shadowRoot.appendChild(backdrop);
      this.shadowRoot.appendChild(a);
      this.shadowRoot.appendChild(panel);
    } else {
      // Drop any leftover menu state from a previous render
      if (this._menuKeydown) {
        document.removeEventListener('keydown', this._menuKeydown, true);
        this._menuKeydown = null;
      }
      if (this._menuItemClick) {
        this.removeEventListener('click', this._menuItemClick);
        this._menuItemClick = null;
      }
      this._panel = null;
      this._backdrop = null;
      this._focusedItem = null;

      content.appendChild(slot);

      // What the button does is read when it is pressed, not when it was
      // painted: `free`, `url`, `target`, `disabled` and `readonly` may have
      // changed since (a set-attribute of a response)
      a.addEventListener('click', (e) => {
        e.preventDefault();
        if (this._isDisabled() || this.hasAttribute('readonly')) return;
        // Free mode with a url: the form is sent there. `target`: the
        // window (or frame) the answer opens in
        const url = this.hasAttribute('free') ? (this.getAttribute('url') || '') : '';
        if (url) closureFreeSubmit(this, url, 'post', { target: this.getAttribute('target') || '' });
        else this._dispatch();
      });

      this.shadowRoot.innerHTML = '';
      this.shadowRoot.appendChild(style);
      this.shadowRoot.appendChild(a);
    }
  }

  // A click made by program (`el.click()`, the `trigger-click` directive)
  // lands on the host, but what listens is the anchor inside the shadow
  // root: pass it on, so it does what a click of the user does. The click
  // of the anchor still reaches the host and the page, as a real one.
  click() {
    const a = this.shadowRoot && this.shadowRoot.querySelector('a');
    if (a) a.click();
    else super.click();
  }

  _dispatch() {
    if (this._runClientAction()) return;
    const eventName = this.getAttribute('event') || 'btn-action';
    const targetId = this.getAttribute('target-id') || '';
    const dest = targetId ? document.getElementById(targetId) : this;
    if (dest) {
      // detail.source: with target-id the event starts at another element (a
      // <target-closure>), which then finds the button and its getBtnData()
      // here, as it does for <closure-btn-item>
      dest.dispatchEvent(new CustomEvent(eventName, { bubbles: true, detail: { source: this } }));
    }
  }

  _runClientAction() {
    const action = this.getAttribute('client-action') || '';
    if (action !== 'set-value') return false;

    const value = this.getAttribute('value') || '';
    this._resolveTargets().forEach(el => {
      el.value = value;
      // Assigning .value in JS does NOT fire input/change, so dirty-state
      // tracking (target-closure listens for them) and any other listeners
      // would miss the edit. Dispatch both, as a real user edit would.
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });
    return true;
  }

  _cssLength(value) {
    const v = String(value || '').trim();
    if (!v) return '';
    if (/^-?\d+(\.\d+)?$/.test(v)) return v + 'px';
    return v;
  }

  _resolveTargets() {
    const results = [];
    const id = this.getAttribute('target-id') || '';
    if (id) {
      const el = document.getElementById(id);
      if (el) results.push(el);
    }

    const selector = this.getAttribute('target-selector') || '';
    if (selector) {
      const el = document.querySelector(selector);
      if (el) results.push(el);
    }

    const selectorAll = this.getAttribute('target-selector-all') || '';
    if (selectorAll) {
      document.querySelectorAll(selectorAll).forEach(el => results.push(el));
    }

    return results;
  }

  getBtnData() {
    var section = this.getAttribute('section') || '';
    // field-names: the spelling of the names, lost when the parser lower-cased them
    var names = closureFieldNames(this);
    var fields = {};
    for (const attr of this.attributes) {
      if (attr.name.startsWith('data-')) fields[closureFieldName(names, attr.name.slice(5))] = attr.value;
    }
    var sections = {};
    sections[section] = fields;
    return {
      ctRole: this.getAttribute('ct-role') || '',
      closureTemplate: this.getAttribute('closure-template') || '',
      sections: sections
    };
  }

  _focusItem(items, idx) {
    items.forEach((item, i) => item.toggleAttribute('focused', i === idx));
    this._focusedItem = items[idx] || null;
  }

  _reposition(panel) {
    // Narrow viewports use the centered-modal layout from the media
    // query — inline styles would override it, so clear them instead
    if (window.matchMedia('(max-width: 600px)').matches) {
      panel.style.transform = '';
      panel.style.position = '';
      panel.style.top = '';
      panel.style.left = '';
      return;
    }
    const hostRect = this.getBoundingClientRect();
    const pw = panel.offsetWidth;
    const ph = panel.offsetHeight;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    let left = hostRect.left + (hostRect.width - pw) / 2;
    let top = hostRect.top + (hostRect.height - ph) / 2;

    if (left < 8) left = 8;
    if (top < 8) top = 8;
    if (left + pw > vw - 8) left = vw - pw - 8;
    if (top + ph > vh - 8) top = vh - ph - 8;

    panel.style.transform = 'none';
    panel.style.position = 'fixed';
    panel.style.top = top + 'px';
    panel.style.left = left + 'px';
  }

  _onDocClick(e) {
    if (this._panel && !this.contains(e.target)) {
      this._panel.classList.remove('open');
      if (this._backdrop) this._backdrop.classList.remove('open');
    }
  }
}

customElements.define('closure-btn', ClosureBtn);
