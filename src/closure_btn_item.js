/*<%% note:
# `<closure-btn-item>`

Menu item for the `<closure-btn menu="…">` dropdown. Behaves like a
mini-button: clicking it dispatches the same action event as its parent
button (or POSTs to its own `url`), inheriting fields the user did not
override.

## Attributes

| Attribute | Description |
|---|---|
| `ct-role="x"`   | role for template matching (overrides the parent button's `ct-role`) |
| `icon="x"`      | icon text rendered before the label |
| `disabled`      | disabled visual + skips focus |
| `url="x"`       | when set, click submits the merged `data-*` to this URL (shared `closureFreeSubmit()` form) instead of dispatching the event. Default method: **POST**; `get`/`post`/`method=` pick another, as on `<closure-btn free>` |
| `target="x"`    | (with `url`) name of the window or frame the answer opens in, as the `target` of a form (defaults to parent's `target`) |
| `event="x"`     | event name to dispatch (defaults to parent's `event` then to `btn-action`) |
| `target-id="x"` | element to receive the dispatched event (defaults to parent's `target-id` then to the parent button) |
| `section="x"`   | section key when packaging `data-*` (defaults to parent's `section`) |
| `data-*`        | merged on top of parent's `data-*` (item wins on conflicts) |
| `field-names="A,b"` | exact spelling of the `data-*` names listed, which an HTML parser lower-cases; read from the item, its menu button or the nearest element that contains them — see *Helpers* |

## Methods

| Method | Description |
|---|---|
| `getBtnData()` | merged payload `{ ctRole, closureTemplate, sections: { [section]: { …data-* } } }` |
| `click()`      | activates the item as a click of the user does (submits to its `url`, or dispatches its event) |

## Example

```html
<closure-btn menu="Row actions" icon="⋯">
  <closure-btn-item ct-role="edit"   icon="✎" data-id="42">Edit</closure-btn-item>
  <closure-btn-item ct-role="delete" icon="🗑" data-id="42" class="red">Delete</closure-btn-item>
</closure-btn>
```

## Items that post to a URL

An item with `url` sends the merged `data-*` to that URL. Its answer opens in
the window named by its own `target`; an item without one takes the `target`
of its menu, and with none in either the answer replaces the page.

```html
<closure-btn menu="Order" target="order-win" data-order="1001">
  <closure-btn-item url="/orders/edit">Edit</closure-btn-item>
  <closure-btn-item url="/orders/view" get>View</closure-btn-item>
  <closure-btn-item url="/orders/print" target="print-win">Print</closure-btn-item>
</closure-btn>
```

The three items send `order=1001`. *Edit* and *View* open in `order-win`, the
window of the menu; *Print* opens in `print-win`, its own.

## CSS Variables

Consumed (with fallbacks):

| Variable | Default |
|---|---|
| `--btn-item-gap`        | `10px` |
| `--btn-item-padding`    | `10px 16px` |
| `--btn-item-font-size`  | `14px` |
| `--font`                | `sans-serif` |
| `--text`                | `#111827` |
| `--primary`             | `#4f46e5` |
| `--primary-light`       | `#e0e7ff` |

## Behaviour

> **Note:** the cascading data merge means the parent button's `data-*`
> attributes apply to **every** item by default. An item can shadow any
> single field by re-declaring `data-<name>` on itself.

> **Note:** when `url` is set, the inner anchor builds and submits a
> hidden form with the merged section-prefixed fields. This bypasses
> `<target-closure>` entirely — useful for "free" actions like signing
> out from inside a dropdown.

> **Note:** an item of a menu that is `disabled` or `readonly` does
> nothing, also when it is pressed by program (`click()`, a
> `trigger-click` directive): the user cannot open that menu, and a
> script does not act through it either.

---
%%>*/

class ClosureBtnItem extends HTMLElement {
  static _style = [
    ':host {',
    '  display: block;',
    '  cursor: pointer;',
    '}',
    'a {',
    '  display: flex;',
    '  align-items: center;',
    '  gap: var(--btn-item-gap, 10px);',
    '  padding: var(--btn-item-padding, 10px 16px);',
    '  text-decoration: none;',
    '  font-family: var(--font, sans-serif);',
    '  font-size: var(--btn-item-font-size, 14px);',
    '  font-weight: 500;',
    '  color: var(--text, #111827);',
    '  transition: background 0.1s;',
    '  white-space: nowrap;',
    '}',
    'a:hover {',
    '  background: var(--primary-light, #e0e7ff);',
    '}',
    ':host([focused]) a {',
    '  background: var(--primary-light, #e0e7ff);',
    '  outline: 2px solid var(--primary, #4f46e5);',
    '  outline-offset: -2px;',
    '}',
    ':host([disabled]) { cursor: not-allowed; }',
    ':host([disabled]) a {',
    '  opacity: 0.4;',
    '  cursor: not-allowed;',
    '}',
    ':host([disabled]) a:hover { background: none; }',
    '.icon {',
    '  font-size: 1.2em;',
    '  line-height: 1;',
    '}',
  ].join('\n');

  connectedCallback() {
    if (this._initialized) return;
    this._initialized = true;
    this.attachShadow({ mode: 'open' });
    this._render();
    this.tabIndex = this.hasAttribute('disabled') ? -1 : 0;
  }

  static get observedAttributes() { return ['icon', 'disabled']; }

  attributeChangedCallback() {
    if (this.shadowRoot) {
      this._render();
      this.tabIndex = this.hasAttribute('disabled') ? -1 : 0;
    }
  }

  _render() {
    const style = document.createElement('style');
    style.textContent = ClosureBtnItem._style;

    const a = document.createElement('a');
    a.href = '#';

    const icon = this.getAttribute('icon');
    if (icon) {
      const iconSpan = document.createElement('span');
      iconSpan.className = 'icon';
      iconSpan.setAttribute('aria-hidden', 'true');
      iconSpan.textContent = icon;
      a.appendChild(iconSpan);
    }

    const slot = document.createElement('slot');
    a.appendChild(slot);

    a.addEventListener('click', (e) => {
      e.preventDefault();
      this._activate();
    });

    this.shadowRoot.innerHTML = '';
    this.shadowRoot.appendChild(style);
    this.shadowRoot.appendChild(a);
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

  // The one activation of the item, for the mouse (the click above) and for
  // the keyboard (Enter in the menu of the parent <closure-btn>): with `url`
  // it submits there, without it it dispatches the event.
  _activate() {
    if (this.hasAttribute('disabled')) return;
    // Its menu counts too: the user cannot open a menu that is disabled or
    // readonly, so its items are not activated by program either (click(),
    // a trigger-click directive). `disabled` is read as the button reads it
    const menu = this.closest('closure-btn');
    if (menu && (menu.hasAttribute('readonly') ||
        (typeof menu._isDisabled === 'function' ? menu._isDisabled() : menu.hasAttribute('disabled')))) return;
    const url = this.getAttribute('url') || '';
    if (!url) { this._dispatch(); return; }
    // Shared free-mode form; getBtnData() keeps the parent-menu merge.
    // `target`: the window the answer opens in — its own, else the menu's
    const target = this.getAttribute('target') || (menu && menu.getAttribute('target')) || '';
    closureFreeSubmit(this, url, 'post', { target: target });
  }

  _dispatch() {
    if (this.hasAttribute('disabled')) return;
    var parent = this.closest('closure-btn');
    var eventName = this.getAttribute('event') || (parent && parent.getAttribute('event')) || 'btn-action';
    var targetId = this.getAttribute('target-id') || (parent && parent.getAttribute('target-id')) || '';
    var dest = targetId ? document.getElementById(targetId) : (parent || this);
    if (dest) {
      // detail.source carries the item so consumers (target-closure) use
      // the item's merged payload, not the parent button's
      dest.dispatchEvent(new CustomEvent(eventName, { bubbles: true, detail: { source: this } }));
    }
  }

  getBtnData() {
    var parent = this.closest('closure-btn');
    var section = this.getAttribute('section') || (parent && parent.getAttribute('section')) || '';
    // field-names: the spelling of the names, lost when the parser lower-cased them
    var names = closureFieldNames(this);
    var fields = {};
    if (parent) {
      for (const attr of parent.attributes) {
        if (attr.name.startsWith('data-')) fields[closureFieldName(names, attr.name.slice(5))] = attr.value;
      }
    }
    for (const attr of this.attributes) {
      if (attr.name.startsWith('data-')) fields[closureFieldName(names, attr.name.slice(5))] = attr.value;
    }
    var sections = {};
    sections[section] = fields;
    return {
      ctRole: this.getAttribute('ct-role') || (parent && parent.getAttribute('ct-role')) || '',
      closureTemplate: (parent && parent.getAttribute('closure-template')) || '',
      sections: sections
    };
  }
}

customElements.define('closure-btn-item', ClosureBtnItem);
