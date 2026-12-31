/*<%% note:
# `<closure-checkbox-group>`

Bundles several `<closure-checkbox-tree>` instances into one
form-associated field. Submits a single value containing every tree's
selections, either as a concatenated flat list or as an object keyed
by tree name.

Use it when a form needs **several related checkbox trees submitted together as
one field** — e.g. permissions split into sections by resource type — without
wiring each tree's value by hand. The trees stay independent: the group only
concatenates their values into one payload; it does not cascade or share
selection state between them.

## Attributes

| Attribute | Description |
|---|---|
| `name="x"`           | form field name |
| `closure-ui-flush="forced"` | added to a page already loaded, start as soon as the script that added it ends instead of in the next frame — needed in a view that may be hidden. Also read from any element that contains it; see *Helpers* |
| `output="flat"`      | flat array (default) — every tree's leaves concatenated |
| `output="sections"`  | object `{ treeName: [[path, v, vt], …] }` |
| `branch-name="omit"` | child trees leave their own name out of the paths (`/<item>/…`); default `include` (`/<treeName>/<item>/…`) |
| `readonly`           | propagates `readonly` to every child tree |
| `send-only-active`   | child trees emit only the nodes that are on (checked leaves, parents not fully off) instead of every node |
| `src="id"`           | id of an element whose `textContent` is parsed as JSON to seed initial values: a flat list or an object by sections, whatever `output` says |
| `summary="id"`       | id of a paired `<closure-summary>` to refresh on changes |

## Children

`<closure-checkbox-tree>` elements (see [`<closure-checkbox-tree>`](#closure-checkbox-tree)).

## Form value

Same JSON serialisation as `<closure-checkbox-tree>` but combined:

- **flat**: `[ [path, v, vt], … ]` from every tree, in DOM order
- **sections**: `{ "tree-1": [...], "tree-2": [...] }`

In `flat` mode each path begins with `/<treeName>/…` so the server
can still demultiplex. With `branch-name="omit"` that leading segment is
dropped and the paths start at the first `<cbt-item>`; `sections` output
stays keyed by tree name either way.

### Paths and `branch-name`

Every tree puts its own `name` in front of its paths. That keeps the trees
of a flat payload apart, but when a tree wraps a single root item of the
same name — the usual shape for one section of a permission set — the
segment shows up twice. `branch-name="omit"` on the group leaves it out:

```html
<closure-checkbox-group name="privileges" branch-name="omit">
  <closure-checkbox-tree name="contacts" label="Users and Roles">
    <cbt-item name="contacts" label="Users and Roles">
      <cbt-item name="employee" label="Employees"></cbt-item>
      <cbt-item name="admin"    label="Admins"></cbt-item>
    </cbt-item>
  </closure-checkbox-tree>
  <closure-checkbox-tree name="audit" label="Audit">
    <cbt-item name="audit" label="Audit"></cbt-item>
  </closure-checkbox-tree>
</closure-checkbox-group>
```

| Node | `branch-name="include"` (default) | `branch-name="omit"` |
|---|---|---|
| section `contacts` | `/contacts/contacts`          | `/contacts` |
| leaf `employee`    | `/contacts/contacts/employee` | `/contacts/employee` |
| leaf `admin`       | `/contacts/contacts/admin`    | `/contacts/admin` |
| section `audit`    | `/audit/audit`                | `/audit` |

Seed data (`src`, `setValues(...)`, `.value = …`) uses the same paths the
group emits, so with `omit` it carries no tree-name segment either.

## Properties

| Property | Description |
|---|---|
| `.value` (get) | the JSON string above |
| `.value` (set) | restore from that JSON string, or from the list / object itself, as `setValues` does. An empty value (`''`, `null`) takes the trees back to what they were loaded with |

## Methods

| Method | Description |
|---|---|
| `getValues()`        | structured data (array or object depending on `output`) |
| `setValues(data)`    | restore from a matching shape. Before the group has started the values are kept, and applied when it does |
| `checkAll()`         | check every leaf in every tree |
| `uncheckAll()`       | clear every leaf in every tree |
| `getSummaryHTML()`   | concatenated summary of every tree (consumed by `<closure-summary>`) |

## Events

| Event | Bubbles | Detail |
|---|---|---|
| `change` | yes (from the trees) | (none) |

## Example

```html
<closure-checkbox-group name="privileges" output="sections" summary="priv-summary">
  <closure-checkbox-tree name="users">
    <cbt-item name="view"   label="View users"></cbt-item>
    <cbt-item name="edit"   label="Edit users"></cbt-item>
  </closure-checkbox-tree>
  <closure-checkbox-tree name="reports">
    <cbt-item name="view"   label="View reports"></cbt-item>
    <cbt-item name="export" label="Export reports"></cbt-item>
  </closure-checkbox-tree>
</closure-checkbox-group>

<closure-summary id="priv-summary" source="privileges"></closure-summary>
```

## Behaviour

> **Note:** taking `readonly` away from the group takes it away from the
> trees the group put it on. A tree that has `readonly` by itself keeps it.

> **Note:** the group is `formAssociated` itself (via ElementInternals)
> — when the form serialises, the group submits one field; its child
> trees do not submit individually.

> **Note:** in `flat` mode, `setValues(data)` filters entries by their
> leading `/<treeName>/` so each tree gets only its own subset. Cross-tree
> noise is silently ignored. With `branch-name="omit"` there is no such
> prefix: every tree is handed the whole list and keeps the paths it has.

> **Note:** `branch-name` is read once, when each tree is built. A tree
> may also set it for itself, overriding the group.

> **Note:** `send-only-active` shrinks the payload to what is on, so an
> absent path means "off"; with nothing checked the group submits `[]`
> (`flat`) or an object of empty arrays (`sections`). It does not change
> what `src` / `setValues` accept. See
> [`<closure-checkbox-tree>`](#closure-checkbox-tree) for the exact rule.

> **Note:** `src` is read once on connect. To re-seed later, call
> `setValues(...)` with the new payload. It may hold either form of the
> data: from an object by sections each tree takes the part under its own
> name, also in a group with `output="flat"`.

> **Note — values given before the group starts.** The group and its trees
> start when the page ends loading, or right after they are added to a
> page already loaded. `setValues()` and `.value` used before that are
> kept and applied then, after the values of `src`: what was given last
> is what the trees show.

> **Note:** a reset of the form (`form.reset()`, a `<button type="reset">`,
> `<response-item type="reset-form">`) takes the field back to the state it
> was loaded with: the values of `src`, or nothing checked, in every
> tree. No `change` is dispatched, and the paired `<closure-summary>` is
> refreshed. A reset that a listener cancels (`preventDefault()`) leaves
> it as it is.

---
%%>*/

class CheckboxGroup extends HTMLElement {
  static formAssociated = true;

  static _styleId = 'closure-checkbox-group-default-style';
  static _style = [
    'closure-checkbox-group { display: block; }',
  ].join('\n');

  static get observedAttributes() { return ['readonly']; }

  constructor() {
    super();
    this._internals = this.attachInternals();
  }

  // ---
  attributeChangedCallback(name) {
    if (name === 'readonly' && this.isConnected) {
      this._applyReadonly();
    }
  }

  // The group puts `readonly` on its trees, and takes away only the one it
  // put: a tree that had it by itself keeps it.
  _applyReadonly() {
    var ro = this.hasAttribute('readonly');
    this._getTrees().forEach(function(tree) {
      if (ro) {
        if (!tree.hasAttribute('readonly')) {
          tree.setAttribute('readonly', '');
          tree._readonlyByGroup = true;
        }
      } else if (tree._readonlyByGroup) {
        tree._readonlyByGroup = false;
        tree.removeAttribute('readonly');
      }
    });
  }

  // ---
  connectedCallback() {
    if (this._initialized) return;
    this._initialized = true;
    if (!document.getElementById(CheckboxGroup._styleId)) {
      var s = document.createElement('style');
      s.id = CheckboxGroup._styleId;
      s.textContent = CheckboxGroup._style;
      document.head.appendChild(s);
    }
    var self = this;
    // A `change` that reaches the group makes it compute: one the page
    // dispatches in a tree, or in anything written inside the group. The one
    // a tree says for a change of its own comes right after that tree made
    // the group compute, and tells the group so (see _sayChange in the
    // tree): there is nothing new to compute for it.
    this.addEventListener('change', function(e) {
      if (e._computedGroup === self) return;
      self._updateFormValue();
    });

    // A value given before the element was upgraded (a bind in the copy of a
    // card) is an own property that hides the accessor: it is taken out and
    // given to the setter, which keeps it until the group starts
    if (Object.prototype.hasOwnProperty.call(this, 'value')) {
      var own = this.value;
      delete this.value;
      this.value = own;
    }

    var init = function() {
      self._ready = true;
      self._loadFromSrc();
      // Values given before the group started: they came after the markup
      // was written, so they count over those of src
      if (self._pendingValues !== undefined) {
        var pending = self._pendingValues;
        self._pendingValues = undefined;
        self.setValues(pending);
      }
      self._updateFormValue();
      // A readonly attribute parsed before the children existed had
      // nothing to propagate to — re-apply it now
      if (self.hasAttribute('readonly')) self._applyReadonly();
    };
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init, { once: true });
    } else {
      closureDefer(self, init);
    }
  }

  _loadFromSrc() {
    var srcId = this.getAttribute('src');
    if (!srcId) return;
    var el = document.getElementById(srcId);
    if (!el) return;
    try {
      var data = JSON.parse(el.textContent);
      if (data && (Array.isArray(data) ? data.length > 0 : Object.keys(data).length > 0)) {
        this.setValues(data);
      }
    } catch (e) { }
  }

  _getTrees() {
    return this.querySelectorAll('closure-checkbox-tree');
  }

  _getData() {
    var trees = this._getTrees();
    var output = this.getAttribute('output') || 'flat';

    if (output === 'sections') {
      var obj = {};
      trees.forEach(function(tree) {
        obj[tree.getAttribute('name') || ''] = tree.getValues();
      });
      return obj;
    }

    // flat
    var arr = [];
    trees.forEach(function(tree) {
      var vals = tree.getValues();
      for (var i = 0; i < vals.length; i++) arr.push(vals[i]);
    });
    return arr;
  }

  _updateFormValue() {
    // In the middle of an operation on all the trees (see _asOne): at its end
    if (this._holding) { this._owed = true; return; }
    this._owed = false;
    this._internals.setFormValue(JSON.stringify(this._getData()));
    var sid = this.getAttribute('summary');
    if (sid) {
      var t = document.getElementById(sid);
      if (t && typeof t.refresh === 'function') t.refresh(this.getSummaryHTML());
    }
  }

  // ---
  // Runs `fn`, which writes the trees of the group one after another, as one
  // operation. A tree makes its group compute each time it is written; here
  // that waits, and the group computes once when `fn` is done: each tree is
  // read once, whatever their number. If `fn` throws the operation stops
  // there, as it did, and what the trees took until then is computed.
  _asOne(fn) {
    this._holding = (this._holding || 0) + 1;
    var done = false;
    try {
      fn();
      done = true;
    } finally {
      this._holding--;
      if (done || this._owed) this._updateFormValue();
    }
  }

  getSummaryHTML() {
    var html = '';
    this._getTrees().forEach(function(tree) {
      html += tree.getSummaryHTML();
    });
    return html;
  }

  // ---
  get value() {
    return JSON.stringify(this._getData());
  }

  // Setter so a server `set-value` (el.value = JSON) restores the group instead
  // of silently no-opping on a getter-only property. It takes the JSON text
  // the getter gives, or the list / object itself. No value — a bind with no
  // row, or with a row that lacks the field — leaves the trees as they were
  // loaded.
  set value(v) {
    if (v === null || v === undefined || v === '') { this._resetLoaded(); return; }
    try { this.setValues(typeof v === 'string' ? JSON.parse(v) : v); } catch (e) {}
  }

  // Back to what the trees were loaded with: the values of `src`, or nothing
  // checked. It is what a reset of the form does.
  _resetLoaded() {
    this._pendingValues = undefined;
    if (!this._ready) return; // not started yet: the start loads src
    var trees = this._getTrees();
    this._asOne(function() {
      trees.forEach(function(tree) {
        if (typeof tree._resetLoaded === 'function') tree._resetLoaded();
      });
    });
  }

  formResetCallback() {
    this._resetLoaded();
  }

  // Whether the reset of `form` is done by the group for its trees: the
  // group is a field of that form, so it is told of the reset too, and it is
  // started, so it resets them (_resetLoaded)
  _resetsWith(form) {
    return !!this._ready && !!form && this._internals.form === form;
  }

  getValues() {
    return this._getData();
  }

  setValues(data) {
    // Before the group starts its trees may not be there to take them:
    // kept, and applied when it starts
    if (!this._ready) { this._pendingValues = data; return; }
    var trees = this._getTrees();
    var output = this.getAttribute('output') || 'flat';

    this._asOne(function() {
      if (output === 'sections' && data && !Array.isArray(data)) {
        trees.forEach(function(tree) {
          var name = tree.getAttribute('name') || '';
          if (data[name]) tree.setValues(data[name]);
        });
      } else if (Array.isArray(data)) {
        trees.forEach(function(tree) {
          var prefix = tree._pathPrefix();
          var subset = data.filter(function(entry) {
            return entry[0].indexOf(prefix) === 0;
          });
          // an empty part too: a tree the list does not name is all off, as
          // setValues of the tree itself leaves it
          tree.setValues(subset);
        });
      }
    });
  }

  checkAll() {
    var trees = this._getTrees();
    this._asOne(function() {
      trees.forEach(function(tree) { tree.checkAll(); });
    });
  }

  uncheckAll() {
    var trees = this._getTrees();
    this._asOne(function() {
      trees.forEach(function(tree) { tree.uncheckAll(); });
    });
  }
}

customElements.define('closure-checkbox-group', CheckboxGroup);
