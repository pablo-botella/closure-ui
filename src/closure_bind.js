/*<%% note:
# `<closure-bind>`

Declarative one-way binding from browser storage to the page. It reads a
key from sessionStorage or localStorage and writes the value as content, or
as an attribute.

- **With no `target-*` attribute it is its own target**: it acts as a
  `<span>` — inline, visible — and the value becomes its text.
- **With a target it renders nothing** (`display: none`) and writes into the
  elements it points at. They stay plain HTML; the binding sits beside
  them, not around them.
- **It can be both**: an empty entry in `target-id` (`",other"`) stands for
  the element itself, next to the others.

Use it to print something the page keeps in storage (a name, a label), to
fill a hidden field of every form with a stored id, or to set an attribute
that the CSS reacts to.

## Attributes

| Attribute | Description |
|---|---|
| `session-storage="key"` | the sessionStorage key to read |
| `local-storage="key"`   | the localStorage key to read. With both attributes, `session-storage` is looked up first and `local-storage` only when that key does not exist |
| `target-id="a,b"`           | write into the elements with those ids (one, or several separated by commas). An empty entry is the element itself: `target-id=",b"` writes into itself and into `#b` |
| `target-selector="css"`     | write into the **first** element matching the selector |
| `target-selector-all="css"` | write into **every** element matching the selector |
| `target-attribute="name"`   | write the value into this attribute of each target. Absent or empty: write the target's content |
| `watch-event="name"`        | bind again every time an event with this name reaches `document` |

The three `target-*` attributes resolve against the whole document and are
additive, concatenated in that order — as in a `<response-item>`, except
that `target-id` takes a list here. With none of them the element itself is
the target; it is visible whenever it is one of its own targets.

## Example

```html
<p>Welcome, <closure-bind session-storage="cook">guest</closure-bind>.</p>
```

With `sessionStorage.cook = "Basil"` the paragraph reads *Welcome, Basil.*;
without that key it stays *Welcome, guest.*

The same value into elements of the page:

```html
<closure-bind session-storage="cook" target-id="cook-name,cook-badge"></closure-bind>
<p>Welcome, <span id="cook-name">guest</span>.</p>
<footer>Signed in as <b id="cook-badge">nobody</b></footer>
```

Itself and another element — the empty entry before the comma is the
element itself:

```html
<p>Welcome, <closure-bind session-storage="cook" target-id=",cook-badge">guest</closure-bind>.</p>
<footer>Signed in as <b id="cook-badge">nobody</b></footer>
```

A stored id into the hidden field of every form of the page:

```html
<closure-bind session-storage="sid" target-selector-all="input[name=sid]"></closure-bind>
```

An attribute for the CSS to react to — the target has no `apron` attribute
until the key exists:

```html
<closure-bind local-storage="apron" target-selector="body" target-attribute="apron"></closure-bind>
```

```css
body[apron]       { border-top: 4px solid; }
body[apron="red"] { --primary: #dc2626; }
```

Following a value that changes — the page carries the binding, and whoever
changes the key raises the event. A `<signal-event>` does both in one tag
(its directive runs first, then its event):

```html
<closure-bind session-storage="cook" watch-event="cook-changed">guest</closure-bind>

<!-- later, in any response -->
<signal-event type="session-storage-set" data-cook="Basil" name="cook-changed"></signal-event>
```

See `examples/closure-bind.html`: every case above, checked by the page
itself. Its companion `examples/closure-bind-pieces.html`, which the demo
server sends in pieces, tells what each placement of the binding shows
while the page is still arriving.

## Behaviour

> **Note:** as its own target the element has no shadow root and no styles
> of its own: it flows inline like a `<span>` and takes whatever CSS the
> page gives it. Its value is written as **text** (`textContent`).

> **Note:** into other elements, content is written with the same rule as
> the bound fields of `<closure-row-viewer>`: controls (`<input>`,
> `<textarea>`, `<select>`) and components that expose `.value` receive it
> as their value; every other element receives it as text. The value is
> never parsed as HTML.

> **Note:** when the key does not exist the target is left as it is, so its
> own markup works as the default — for the element itself, whatever is
> written inside it. A browser that blocks storage (private window,
> disabled site data) counts as "no key".

> **Note — when it binds.** When it connects, and from then on only with
> `watch-event`. While the document is still being parsed it also binds
> again on every change of the document, so a target is written the moment
> the parser adds it — whether the binding sits before or after it — instead
> of showing its default until the end. Once the document is complete that
> stops: a target that arrives later (a fetched fragment) is reached by a
> binding that arrives with it, or through `watch-event`.

> **Note:** a write is skipped when the target already holds what the
> binding last wrote, so binding again costs nothing and leaves alone a
> control the user has edited since. Several bindings on the same target
> write in document order when they bind together — as the page loads, or
> on an event they all watch — so the last one wins. A control (`<input>`,
> `<textarea>`, `<select>`) is the exception after its first write: there a
> binding writes again only when its own value has changed, so the control
> shows the value that changed last, whichever binding it comes from.

> **Note — why an event.** Browser storage does not notify the window that
> changes it, so a binding cannot follow a key by itself: `watch-event` names
> the event that says "read again". The listener sits on `document` — the
> default target of `<signal-event>`, and where any bubbling event ends up —
> and is removed when the element leaves the document.

> **Note:** targets are resolved each time it binds. No match is a silent
> no-op; an invalid selector logs `console.warn` and is skipped.

---
%%>*/

class ClosureBind extends HTMLElement {
  connectedCallback() {
    // Writing only into other elements it never renders; as one of its own
    // targets it is a plain inline element.
    this.style.display = this._isOwn() ? '' : 'none';
    this._bind();
    ClosureBind._whileParsing(this);
    // watch-event: storage does not notify the window that changes it, so the
    // page says when to read again. One listener per connection.
    const watch = this.getAttribute('watch-event');
    if (watch && !this._watch) {
      this._watch = { name: watch, handler: () => this._bind() };
      document.addEventListener(watch, this._watch.handler);
    }
  }

  disconnectedCallback() {
    if (ClosureBind._parsing) ClosureBind._parsing.binds.delete(this);
    if (this._watch) {
      document.removeEventListener(this._watch.name, this._watch.handler);
      this._watch = null;
    }
  }

  // While the document is being parsed, one observer for every <closure-bind>:
  // each change of the document binds them all again, in document order. So a
  // target is written the moment the parser adds it — and again when its own
  // default content follows — instead of showing that default until the end;
  // and an element that is its own target, which connects before its content
  // exists, does not end up with its default after the value.
  // The records their own writes leave are dropped: bindings never set each
  // other off, whatever they write.
  static _whileParsing(el) {
    if (document.readyState !== 'loading') return;
    let w = ClosureBind._parsing;
    if (!w) {
      w = ClosureBind._parsing = { binds: new Set(), observer: null };
      const all = () => w.binds.forEach(b => { if (b.isConnected) b._bind(); });
      w.observer = new MutationObserver(() => {
        all();
        w.observer.takeRecords();
      });
      w.observer.observe(document, { childList: true, characterData: true, subtree: true });
      document.addEventListener('DOMContentLoaded', () => {
        w.observer.disconnect();
        ClosureBind._parsing = null;
        all();
      }, { once: true });
    }
    w.binds.add(el);
  }

  // Reads the value and writes it into every target — the element itself when
  // it names none. With no value the targets are left as they are: their own
  // markup is the default.
  _bind() {
    const value = this._value();
    if (value === null) return;
    const attr = this.getAttribute('target-attribute');
    this._targets().forEach(el => this._write(el, value, attr));
  }

  // Into `target-attribute` when there is one, as content otherwise — and only
  // what is not there already: while the document is parsed this runs on every
  // change of it.
  _write(el, value, attr) {
    if (attr) {
      if (el.getAttribute(attr) !== value) el.setAttribute(attr, value);
      return;
    }
    if (!this._written) this._written = new WeakMap();
    const last = this._written.get(el);
    if (last && last.value === value && last.html === el.innerHTML) return;
    closureBindWrite(el, value);   // shared writer (closure_helper_functions.js)
    this._written.set(el, { value: value, html: el.innerHTML });
  }

  // The first key that exists: sessionStorage (`session-storage`), then
  // localStorage (`local-storage`). Storage access can throw (private window,
  // blocked site data): that counts as "no key".
  _value() {
    const read = (attr, storage) => {
      const key = this.getAttribute(attr);
      if (!key) return null;
      try { return window[storage].getItem(key); } catch (err) { return null; }
    };
    const value = read('session-storage', 'sessionStorage');
    return value !== null ? value : read('local-storage', 'localStorage');
  }

  // The entries of `target-id`, trimmed. An empty entry (",other") stands for
  // the element itself; an empty or absent attribute has no entries.
  _ids() {
    const ids = this.getAttribute('target-id');
    return ids && ids.trim() ? ids.split(',').map(s => s.trim()) : [];
  }

  // Whether it names a target; without one it is its own.
  _hasTarget() {
    return this._ids().length > 0 || !!(this.getAttribute('target-selector') ||
      this.getAttribute('target-selector-all'));
  }

  // Whether the element is one of its own targets: it names none, or its
  // `target-id` list has an empty entry.
  _isOwn() {
    return !this._hasTarget() || this._ids().indexOf('') >= 0;
  }

  // The element itself when it names no target. Otherwise target-id (a list,
  // where an empty entry is the element itself), target-selector and
  // target-selector-all: additive, in that order, against the whole document —
  // as ClosureResponse resolves them. A malformed selector throws a
  // DOMException: warn and skip it.
  _targets() {
    if (!this._hasTarget()) return [this];
    const results = [];
    this._ids().forEach(id => {
      const el = id ? document.getElementById(id) : this;
      if (el) results.push(el);
    });
    const sel = this.getAttribute('target-selector');
    if (sel) {
      try {
        const el = document.querySelector(sel);
        if (el) results.push(el);
      } catch (e) {
        console.warn('closure-bind: invalid target-selector', sel, e);
      }
    }
    const selAll = this.getAttribute('target-selector-all');
    if (selAll) {
      try {
        document.querySelectorAll(selAll).forEach(el => results.push(el));
      } catch (e) {
        console.warn('closure-bind: invalid target-selector-all', selAll, e);
      }
    }
    return results;
  }
}

// The observer shared while the document is parsed, and the bindings it runs.
ClosureBind._parsing = null;

customElements.define('closure-bind', ClosureBind);
