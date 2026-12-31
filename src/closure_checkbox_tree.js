/*<%% note:
# `<closure-checkbox-tree>`

Cascading checkbox tree with Shadow DOM. The structure is declared in
light DOM via `<cbt-item>` children; the actual checkboxes are
rendered inside the shadow root. `formAssociated`, so the tree
participates in form submission as a single field.

Reach for it when a form needs a **hierarchical multi-select that posts as one
field** — permissions, category pickers, org units — where parent rows reflect
and drive their children (check a parent → all descendants; a partial set →
indeterminate parent). Being `formAssociated`, it behaves like a native control:
it has a `name`, a value, and submits with the form; the collapsed pill keeps a
large tree compact until the user opens it.

It is **not** a generic tree-view or file explorer: every node is a checkbox,
there is no drag-drop, lazy-loading or per-node action — the whole tree is
declared up front in light DOM via `<cbt-item>`, and its only output is the
aggregated selection.

Two visual modes:

| Mode | Trigger | Shows |
|---|---|---|
| **Collapsed** | default | root label + three buttons `All(1)` / `None(0)` / `Custom(2)`; `Custom` opens a `<closure-lightbox>` with the full tree |
| **Expanded**  | `expanded` attr | full checkbox tree inline |

## Attributes

| Attribute | Description |
|---|---|
| `name="x"`              | tree name (used in paths and as the form field name) |
| `label="x"`             | in the collapsed mode: the root label shown with the three buttons, and the title of the dialog that *Custom* opens. Without it: the `name` |
| `src="id"`              | id of an element whose `textContent` is parsed as JSON to seed the initial values: a list of `[path, v, vt]`, or an object by sections (`{ "name": [[path, v, vt], …] }`), of which the tree takes the part under its own `name`. Without it, the `src` of the enclosing `<closure-checkbox-group>` |
| `closure-ui-flush="forced"` | added to a page already loaded, start as soon as the script that added it ends instead of in the next frame — needed in a view that may be hidden. Also read from any element that contains it; see *Helpers* |
| `branch-name="omit"`    | leave the tree name out of the paths (`/<item>/…` instead of `/<name>/<item>/…`); default `include`. Also inherited from the enclosing `<closure-checkbox-group>` |
| `expanded`              | render the full tree inline instead of the collapsed pill |
| `readonly`              | disable every checkbox in shadow DOM |
| `send-only-active`      | emit only the nodes that are on: checked leaves and parents whose tree value is not `0`. Also inherited from the enclosing `<closure-checkbox-group>` |
| `label-all="All"`       | label for the All state |
| `label-none="None"`     | label for the None state |
| `label-custom="Custom"` | label for the Custom state |

## Children

`<cbt-item>` elements (see [`<cbt-item>`](#cbt-item)). May nest to any
depth; intermediate items become parent rows that aggregate the state
of their descendants.

## Form value

The form value is a minified JSON string with the shape:

```json
[ [path, v, vt], … ]
```

| Field | Meaning |
|---|---|
| `path` | leading-slash path through the tree, e.g. `/section/sub-1`; it starts with the tree `name` unless `branch-name="omit"` |
| `v`    | leaf value — `0` (off) or non-zero (on); `null` for parents |
| `vt`   | tree value — `0` (none), `1` (all), `2` (custom); `null` for leaves |

## Properties

| Property | Description |
|---|---|
| `.value` (get) | the JSON string above |
| `.value` (set) | restore from that JSON string, or from the list itself, as `setValues` does. An empty value (`''`, `null`) takes the tree back to what it was loaded with |

## Methods

| Method | Description |
|---|---|
| `getValues()`     | array of `[path, v, vt]` for all nodes (only the active ones with `send-only-active`) |
| `setValues(arr)`  | restore from `[[path, v, vt], …]`. Before the tree has built itself the values are kept, and applied when it does |
| `checkAll()`      | check every leaf |
| `uncheckAll()`    | uncheck every leaf |
| `getSummaryHTML()`| markdown-ish summary used by `<closure-summary>` |

## Events

| Event | Bubbles | Detail |
|---|---|---|
| `change` | yes | (none) |

Fired on any leaf or parent state change.

## Example

```html
<closure-checkbox-tree name="privileges">
  <cbt-item name="users" label="Users">
    <cbt-item name="view"   label="View"></cbt-item>
    <cbt-item name="edit"   label="Edit"></cbt-item>
    <cbt-item name="delete" label="Delete" tip="Permanent"></cbt-item>
  </cbt-item>
  <cbt-item name="reports" label="Reports">
    <cbt-item name="view"   label="View"></cbt-item>
    <cbt-item name="export" label="Export"></cbt-item>
  </cbt-item>
</closure-checkbox-tree>
```

## Behaviour

> **Note:** the **Custom** button opens a `<closure-lightbox>`
> containing the expanded tree. Picks made there commit on close.
> The collapsed/expanded distinction is purely visual — the form value
> format is identical in both modes.

> **Note:** parent rows have **tri-state** semantics: an indeterminate
> visual state when descendants are mixed, fully checked when every
> descendant is on, fully unchecked when every descendant is off.

> **Note:** `setValues` ignores entries whose `path` doesn't exist in
> the current tree. Useful when restoring data from a wider permission
> set than is currently displayed.

> **Note — values given before the tree is built.** A tree builds itself
> when the page ends loading, or right after it is added to a page already
> loaded. `setValues()` and `.value` used before that are kept and applied
> when it builds, after the values of `src`: what was given last is what
> the tree shows.

> **Note:** a tree with no `name` puts none in its paths (`/<item>/…`),
> as with `branch-name="omit"`.

> **Note:** a reset of the form (`form.reset()`, a `<button type="reset">`,
> `<response-item type="reset-form">`) takes the field back to the state it
> was loaded with: the values of `src`, or nothing checked. No `change` is
> dispatched. A reset that a listener cancels (`preventDefault()`) leaves
> it as it is.

> **Note:** with `send-only-active` the value lists only what is on: a
> leaf appears when it is checked (`[path, 1, null]`) and a parent when
> its tree value is `1` (all) or `2` (custom). Unchecked leaves and
> fully-off parents are left out, so an absent path means "off" and a
> tree with nothing checked submits `[]`. It only shapes the output:
> `src` and `setValues` take the same data either way. The attribute is
> looked up each time the value is computed; toggling it at runtime
> reaches the submitted form value on the next change.

> **Note:** with `branch-name="omit"` the paths carry only the
> `<cbt-item>` names: a tree whose single root item is `users` emits
> `/users`, `/users/view`, … whatever the tree itself is called. Use it
> when the server already owns a path scheme and the tree name is just
> a label for the widget. The attribute is read once, when the tree is
> built. See [`<closure-checkbox-group>`](#closure-checkbox-group) for a
> side-by-side table of both forms.

---
%%>*/

class CheckboxTree extends HTMLElement {
  static formAssociated = true;

  static _styleId = 'closure-checkbox-tree-default-style';
  static _style = [
    'closure-checkbox-tree { display: block; }',
    'cbt-item { display: none; }',
  ].join('\n');

  static get observedAttributes() { return ['readonly']; }

  constructor() {
    super();
    this._internals = this.attachInternals();
    this.attachShadow({ mode: 'open' });
  }

  // ---
  attributeChangedCallback(name) {
    if (name === 'readonly' && this.isConnected) {
      this._applyReadonly();
    }
  }

  // ---
  _applyReadonly() {
    var ro = this.hasAttribute('readonly');
    this.shadowRoot.querySelectorAll('input[type="checkbox"]').forEach(function(cb) {
      cb.disabled = ro;
    });
    this.shadowRoot.querySelectorAll('closure-btn-item').forEach(function(btn) {
      if (ro) btn.setAttribute('disabled', '');
      else btn.removeAttribute('disabled');
    });
  }

  // ---
  connectedCallback() {
    if (this._initialized) return;
    this._initialized = true;
    if (!document.getElementById(CheckboxTree._styleId)) {
      var s = document.createElement('style');
      s.id = CheckboxTree._styleId;
      s.textContent = CheckboxTree._style;
      document.head.appendChild(s);
    }
    // A value given before the element was upgraded (a bind in the copy of a
    // card) is an own property that hides the accessor: it is taken out and
    // given to the setter, which keeps it for the build
    if (Object.prototype.hasOwnProperty.call(this, 'value')) {
      var own = this.value;
      delete this.value;
      this.value = own;
    }

    var self = this;
    var init = function() { self._build(); };
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init, { once: true });
    } else {
      closureDefer(self, init);
    }
  }

  // ---
  _build() {
    this._buildTreeData();
    if (this.hasAttribute('expanded')) {
      this._renderExpanded();
    } else {
      this._renderCollapsed();
    }

    // Load from data island
    this._loadFromSrc();
    // Values given before the build (setValues, .value, a bind): they came
    // after the markup was written, so they count over those of src
    if (this._pendingValues) {
      var pending = this._pendingValues;
      this._pendingValues = null;
      this.setValues(pending);
    }
    this._updateFormValue();

    // A readonly attribute parsed before the build ran on an empty
    // shadow root — re-apply it now that the checkboxes exist
    if (this.hasAttribute('readonly')) this._applyReadonly();
  }

  // ---
  _buildTreeData() {
    this._treeRoot = document.createElement('ul');
    this._treeRoot.className = 'cbt-root';
    var items = this.querySelectorAll(':scope > cbt-item');
    var self = this;
    // Paths include the tree's name (`/<treeName>/<item>/…`) — that's
    // the prefix _loadFromSrc and the group's flat setValues filter by —
    // unless branch-name="omit" leaves it out (`/<item>/…`)
    var treeName = this.getAttribute('name') || '';
    var base = (treeName && !this._isBranchNameOmitted()) ? '/' + treeName : '';
    items.forEach(function(item) {
      self._treeRoot.appendChild(self._buildNode(item, base));
    });

    // Listen for checkbox changes on the tree
    this._treeRoot.addEventListener('change', function(e) {
      if (e.target.type !== 'checkbox') return;
      self._cascadeDown(e.target);
      self._cascadeUp(e.target);
      self._updateFormValue();
      if (!self.hasAttribute('expanded')) self._updateCollapsedState();
      self._sayChange();
    });
  }

  // ---
  _renderExpanded() {
    var shadow = this.shadowRoot;
    shadow.innerHTML = '';

    var style = document.createElement('style');
    style.textContent = [
      ':host { display: block; }',
      'ul { list-style: none; padding-left: 20px; margin: 0; }',
      '.cbt-root { padding-left: 0; }',
      'li { margin: 4px 0; }',
      'label { cursor: pointer; user-select: none; }',
    ].join('\n');
    shadow.appendChild(style);
    shadow.appendChild(this._treeRoot);
  }

  // ---
  _renderCollapsed() {
    var shadow = this.shadowRoot;
    shadow.innerHTML = '';
    var self = this;

    var lblAll = this.getAttribute('label-all') || 'All';
    var lblNone = this.getAttribute('label-none') || 'None';
    var lblCustom = this.getAttribute('label-custom') || 'Custom';
    var rootLabel = this.getAttribute('label') || this.getAttribute('name') || '';

    var style = document.createElement('style');
    style.textContent = [
      ':host { display: block; }',
      '.cbt-collapsed { display: inline-flex; align-items: center; gap: 0; padding: 2px 0; }',
      '.cbt-label { font-weight: 600; padding-right: 6px; font-size: 13px; }',
      '.cbt-bar { display: inline-flex; border: 1px solid var(--border, #e5e7eb); border-radius: 3px; overflow: hidden; gap: 0; }',
      '.cbt-bar closure-btn-item { display: block; border-right: 1px solid var(--border, #e5e7eb); --btn-item-padding: 2px 8px; --btn-item-font-size: 11px; --btn-item-gap: 4px; --primary-light: #d0d0d0; margin: 0; }',
      '.cbt-bar closure-btn-item:last-child { border-right: none; }',
      'closure-btn-item[active] { background: #4a90d9; --text: #fff; --primary-light: #3a7bc8; }',
      'closure-btn-item:not([active]) { background: #f5f5f5; }',
      // Hidden tree for data
      'ul { list-style: none; padding-left: 20px; margin: 0; display: none; }',
      '.cbt-root { padding-left: 0; }',
      'li { margin: 4px 0; }',
      'label { cursor: pointer; user-select: none; }',
    ].join('\n');
    shadow.appendChild(style);

    // Collapsed bar
    var bar = document.createElement('div');
    bar.className = 'cbt-collapsed';

    var labelSpan = document.createElement('span');
    labelSpan.className = 'cbt-label';
    labelSpan.textContent = rootLabel;
    bar.appendChild(labelSpan);

    this._btnAll = document.createElement('closure-btn-item');
    this._btnAll.setAttribute('data-action', 'all');
    this._btnAll.textContent = lblAll;

    this._btnNone = document.createElement('closure-btn-item');
    this._btnNone.setAttribute('data-action', 'none');
    this._btnNone.textContent = lblNone;

    this._btnCustom = document.createElement('closure-btn-item');
    this._btnCustom.setAttribute('data-action', 'custom');
    this._btnCustom.textContent = lblCustom;

    var btnBar = document.createElement('div');
    btnBar.className = 'cbt-bar';
    btnBar.appendChild(this._btnAll);
    btnBar.appendChild(this._btnNone);
    btnBar.appendChild(this._btnCustom);
    bar.appendChild(btnBar);

    btnBar.addEventListener('btn-action', function(e) {
      var action = e.target.getAttribute('data-action');
      if (action === 'all') {
        self.checkAll();
        self._updateCollapsedState();
        self._sayChange();
      } else if (action === 'none') {
        self.uncheckAll();
        self._updateCollapsedState();
        self._sayChange();
      } else if (action === 'custom') {
        self._openCustomDialog();
      }
    });

    shadow.appendChild(bar);

    // Hidden tree (keeps checkbox state)
    shadow.appendChild(this._treeRoot);

    this._updateCollapsedState();
  }

  // ---
  _updateCollapsedState() {
    if (this.hasAttribute('expanded')) return;
    var vt = this._computeRootVt();
    if (this._btnAll) { vt === 1 ? this._btnAll.setAttribute('active', '') : this._btnAll.removeAttribute('active'); }
    if (this._btnNone) { vt === 0 ? this._btnNone.setAttribute('active', '') : this._btnNone.removeAttribute('active'); }
    if (this._btnCustom) { vt === 2 ? this._btnCustom.setAttribute('active', '') : this._btnCustom.removeAttribute('active'); }
  }

  // ---
  _openCustomDialog() {
    var self = this;

    // Create lightbox with tree clone
    var lb = document.createElement('closure-lightbox');
    var title = this.getAttribute('label') || this.getAttribute('name') || 'Custom';
    lb.setAttribute('title', title);
    document.body.appendChild(lb);

    // Clone tree for editing
    var treeClone = this._treeRoot.cloneNode(true);
    treeClone.className = 'cbt-dlg-tree';
    // Sync checked state to clone
    var origCbs = this._treeRoot.querySelectorAll('input[type="checkbox"]');
    var cloneCbs = treeClone.querySelectorAll('input[type="checkbox"]');
    for (var i = 0; i < origCbs.length; i++) {
      cloneCbs[i].checked = origCbs[i].checked;
      cloneCbs[i].indeterminate = origCbs[i].indeterminate;
    }

    // Cascade in clone
    treeClone.addEventListener('change', function(e) {
      if (e.target.type !== 'checkbox') return;
      var cb = e.target;
      // cascade down
      var li = cb.closest('li');
      if (li) {
        var nested = li.querySelector('ul');
        if (nested) {
          nested.querySelectorAll('input[type="checkbox"]').forEach(function(c) {
            c.checked = cb.checked;
            c.indeterminate = false;
          });
        }
      }
      // cascade up
      self._cascadeUpIn(cb, treeClone);
    });

    // Wrap in div for styling. The <style> goes to the page with the
    // dialog, so every rule is limited to the wrapper: a bare `ul`, `li`
    // or `label` would restyle the lists and labels of the whole page
    // while the dialog is open.
    var wrapper = document.createElement('div');
    wrapper.className = 'cbt-dlg';
    var wrapStyle = document.createElement('style');
    wrapStyle.textContent = [
      '.cbt-dlg ul { list-style: none; padding-left: 20px; margin: 0; }',
      '.cbt-dlg .cbt-dlg-tree { padding-left: 0; }',
      '.cbt-dlg li { margin: 4px 0; }',
      '.cbt-dlg label { cursor: pointer; user-select: none; }',
    ].join('\n');
    wrapper.appendChild(wrapStyle);
    wrapper.appendChild(treeClone);

    lb.addEventListener('lb-close', function(e) {
      if (e.detail.action === 'ok') {
        var cloneCbs = treeClone.querySelectorAll('input[type="checkbox"]');
        var origCbs = self._treeRoot.querySelectorAll('input[type="checkbox"]');
        for (var i = 0; i < origCbs.length; i++) {
          origCbs[i].checked = cloneCbs[i].checked;
          origCbs[i].indeterminate = cloneCbs[i].indeterminate;
        }
        self._updateFormValue();
        self._updateCollapsedState();
        self._sayChange();
      }
      lb.remove();
    }, { once: true });

    // Defer open — lightbox needs a frame to initialize its dialog
    requestAnimationFrame(function() {
      requestAnimationFrame(function() {
        // Taken out of the page meanwhile: a dialog out of it cannot open
        if (!lb.isConnected) return;
        lb.open({
          title: title,
          content: '',
          buttons: [
            { label: 'Cancel', action: 'cancel' },
            { label: 'OK', action: 'ok', primary: true },
          ],
        });
        lb._body.innerHTML = '';
        lb._body.appendChild(wrapper);
      });
    });
  }

  // ---
  _cascadeUpIn(cb, container) {
    var li = cb.closest('li');
    if (!li) return;
    var parentUl = li.parentElement;
    if (!parentUl || parentUl.tagName !== 'UL') return;
    var parentLi = parentUl.parentElement;
    if (!parentLi || parentLi.tagName !== 'LI') return;
    if (!container.contains(parentLi)) return;
    var parentCb = parentLi.querySelector(':scope > label input[type="checkbox"]');
    if (!parentCb) return;

    var siblings = parentUl.querySelectorAll(':scope > li > label input[type="checkbox"]');
    var checked = 0;
    var hasIndeterminate = false;
    for (var i = 0; i < siblings.length; i++) {
      if (siblings[i].checked) checked++;
      if (siblings[i].indeterminate) hasIndeterminate = true;
    }

    if (hasIndeterminate || (checked > 0 && checked < siblings.length)) {
      parentCb.checked = false;
      parentCb.indeterminate = true;
    } else if (checked === siblings.length) {
      parentCb.checked = true;
      parentCb.indeterminate = false;
    } else {
      parentCb.checked = false;
      parentCb.indeterminate = false;
    }

    this._cascadeUpIn(parentCb, container);
  }

  // ---
  _buildNode(cbtItem, parentPath) {
    var name = cbtItem.getAttribute('name') || '';
    var label = cbtItem.getAttribute('label') || name;
    var tip = cbtItem.getAttribute('tip') || '';
    var path = parentPath + '/' + name;
    var children = cbtItem.querySelectorAll(':scope > cbt-item');
    var hasChildren = children.length > 0;

    var li = document.createElement('li');
    var lbl = document.createElement('label');
    if (tip) lbl.title = tip;

    var cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.dataset.name = name;
    cb.dataset.path = path;
    cb.dataset.leaf = hasChildren ? '0' : '1';

    lbl.appendChild(cb);
    lbl.appendChild(document.createTextNode(' ' + label));
    li.appendChild(lbl);

    if (hasChildren) {
      var ul = document.createElement('ul');
      var self = this;
      children.forEach(function(child) {
        ul.appendChild(self._buildNode(child, path));
      });
      li.appendChild(ul);
    }

    return li;
  }

  // ---
  _cascadeDown(cb) {
    var li = cb.closest('li');
    if (!li) return;
    var nested = li.querySelector('ul');
    if (!nested) return;
    nested.querySelectorAll('input[type="checkbox"]').forEach(function(child) {
      child.checked = cb.checked;
      child.indeterminate = false;
    });
  }

  // ---
  _cascadeUp(cb) {
    var li = cb.closest('li');
    if (!li) return;
    var parentUl = li.parentElement;
    if (!parentUl || parentUl.tagName !== 'UL') return;
    var parentLi = parentUl.parentElement;
    if (!parentLi || parentLi.tagName !== 'LI') return;
    var parentCb = parentLi.querySelector(':scope > label input[type="checkbox"]');
    if (!parentCb) return;

    var siblings = parentUl.querySelectorAll(':scope > li > label input[type="checkbox"]');
    var checked = 0;
    var hasIndeterminate = false;
    for (var i = 0; i < siblings.length; i++) {
      if (siblings[i].checked) checked++;
      if (siblings[i].indeterminate) hasIndeterminate = true;
    }

    if (hasIndeterminate || (checked > 0 && checked < siblings.length)) {
      parentCb.checked = false;
      parentCb.indeterminate = true;
    } else if (checked === siblings.length) {
      parentCb.checked = true;
      parentCb.indeterminate = false;
    } else {
      parentCb.checked = false;
      parentCb.indeterminate = false;
    }

    this._cascadeUp(parentCb);
  }

  // ---
  _updateIndeterminate() {
    var lists = this._treeRoot.querySelectorAll('ul');
    for (var i = lists.length - 1; i >= 0; i--) {
      var parentLi = lists[i].parentElement;
      if (!parentLi || parentLi.tagName !== 'LI') continue;
      var parentCb = parentLi.querySelector(':scope > label input[type="checkbox"]');
      if (!parentCb) continue;
      var children = lists[i].querySelectorAll(':scope > li > label input[type="checkbox"]');
      var checked = 0;
      var hasIndeterminate = false;
      for (var j = 0; j < children.length; j++) {
        if (children[j].checked) checked++;
        if (children[j].indeterminate) hasIndeterminate = true;
      }
      if (hasIndeterminate || (checked > 0 && checked < children.length)) {
        parentCb.checked = false;
        parentCb.indeterminate = true;
      } else if (checked === children.length) {
        parentCb.checked = true;
        parentCb.indeterminate = false;
      } else {
        parentCb.checked = false;
        parentCb.indeterminate = false;
      }
    }
  }

  // ---
  _computeVt(cb) {
    var li = cb.closest('li');
    var nested = li ? li.querySelector('ul') : null;
    if (!nested) return null;
    var children = nested.querySelectorAll(':scope > li > label input[type="checkbox"]');
    var checked = 0;
    var hasIndeterminate = false;
    for (var i = 0; i < children.length; i++) {
      if (children[i].checked) checked++;
      if (children[i].indeterminate) hasIndeterminate = true;
    }
    if (checked === 0 && !hasIndeterminate) return 0;
    if (checked === children.length && !hasIndeterminate) return 1;
    return 2;
  }

  // ---
  _computeRootVt() {
    var rootCbs = this._treeRoot.querySelectorAll('.cbt-root > li > label input[type="checkbox"]');
    var checked = 0;
    var hasIndeterminate = false;
    for (var i = 0; i < rootCbs.length; i++) {
      if (rootCbs[i].checked) checked++;
      if (rootCbs[i].indeterminate) hasIndeterminate = true;
    }
    if (rootCbs.length === 0) return 0;
    if (checked === 0 && !hasIndeterminate) return 0;
    if (checked === rootCbs.length && !hasIndeterminate) return 1;
    return 2;
  }

  // ---
  // send-only-active trims the emitted value to the nodes that are on. The
  // tree's own attribute or its group's — either one turns it on.
  _isSendOnlyActive() {
    if (this.hasAttribute('send-only-active')) return true;
    var group = this.closest('closure-checkbox-group');
    return group && group.hasAttribute('send-only-active');
  }

  // ---
  // branch-name="omit" keeps the tree's name out of its paths. The tree's
  // own attribute wins; otherwise it is inherited from the group.
  _isBranchNameOmitted() {
    var v = this.getAttribute('branch-name');
    if (v === null) {
      var group = this.closest('closure-checkbox-group');
      if (group) v = group.getAttribute('branch-name');
    }
    return v === 'omit';
  }

  // ---
  // Prefix shared by every path of this tree, used to pick its entries out
  // of a flat list. With the branch name omitted there is nothing to tell
  // the trees apart, so the prefix matches everything and setValues keeps
  // only the paths this tree actually has. A tree with no name puts none
  // in its paths either.
  _pathPrefix() {
    var name = this.getAttribute('name') || '';
    if (!name || this._isBranchNameOmitted()) return '/';
    return '/' + name + '/';
  }

  // ---
  getValues() {
    var result = [];
    if (!this._treeRoot) return result;
    var self = this;
    var onlyActive = this._isSendOnlyActive();

    this._treeRoot.querySelectorAll('input[type="checkbox"]').forEach(function(cb) {
      var path = cb.dataset.path;
      var isLeaf = cb.dataset.leaf === '1';
      if (isLeaf) {
        var v = cb.checked ? 1 : 0;
        if (!onlyActive || v) result.push([path, v, null]);
      } else {
        var vt = self._computeVt(cb);
        if (!onlyActive || vt) result.push([path, null, vt]);
      }
    });

    return result;
  }

  // ---
  setValues(arr) {
    if (!arr) return;
    // Not built yet: there are no checkboxes to write. Kept, and applied
    // when the tree builds itself
    if (!this._treeRoot) { this._pendingValues = arr; return; }

    // Build lookup by path
    var lookup = {};
    for (var i = 0; i < arr.length; i++) {
      lookup[arr[i][0]] = arr[i];
    }

    // Reset all
    this._treeRoot.querySelectorAll('input[type="checkbox"]').forEach(function(cb) {
      cb.checked = false;
      cb.indeterminate = false;
    });

    // Parents with vt=1: check all descendants
    this._treeRoot.querySelectorAll('input[type="checkbox"]').forEach(function(cb) {
      var entry = lookup[cb.dataset.path];
      if (!entry) return;
      if (cb.dataset.leaf === '0' && entry[2] === 1) {
        cb.checked = true;
        cb.indeterminate = false;
        var li = cb.closest('li');
        if (li) {
          li.querySelectorAll('input[type="checkbox"]').forEach(function(c) {
            c.checked = true;
            c.indeterminate = false;
          });
        }
      }
    });

    // Leaf values
    this._treeRoot.querySelectorAll('input[type="checkbox"]').forEach(function(cb) {
      if (cb.dataset.leaf !== '1') return;
      var entry = lookup[cb.dataset.path];
      if (entry) {
        cb.checked = !!entry[1];
        cb.indeterminate = false;
      }
    });

    // Fix indeterminate states bottom-up
    this._updateIndeterminate();
    if (!this.hasAttribute('expanded')) this._updateCollapsedState();
    this._updateFormValue();
  }

  // ---
  _loadFromSrc() {
    var srcId = this.getAttribute('src');
    if (!srcId) {
      var group = this.closest('closure-checkbox-group');
      if (group) srcId = group.getAttribute('src');
    }
    if (!srcId) return;
    var el = document.getElementById(srcId);
    if (!el) return;
    try {
      var data = JSON.parse(el.textContent);
      // By sections ({ treeName: [...] }, what a group with
      // output="sections" gives): the part under the name of this tree
      if (data && typeof data === 'object' && !Array.isArray(data)) {
        var part = data[this.getAttribute('name') || ''];
        if (Array.isArray(part) && part.length > 0) this.setValues(part);
        return;
      }
      if (!Array.isArray(data)) return;
      var prefix = this._pathPrefix();
      var subset = data.filter(function(entry) {
        return entry[0].indexOf(prefix) === 0;
      });
      if (subset.length > 0) this.setValues(subset);
    } catch (e) {}
  }

  // ---
  _buildSummaryUL(parentUl) {
    var html = '';
    var children = parentUl.querySelectorAll(':scope > li');
    for (var i = 0; i < children.length; i++) {
      var li = children[i];
      var cb = li.querySelector(':scope > label input[type="checkbox"]');
      if (!cb) continue;
      var label = cb.dataset.name;
      // Use the label text from the <label> element
      var lblEl = cb.parentElement;
      if (lblEl) label = lblEl.textContent.trim();
      // label is data-derived text and ends up in innerHTML — escape it
      label = String(label || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      var nested = li.querySelector(':scope > ul');
      if (nested) {
        var sub = this._buildSummaryUL(nested);
        if (cb.checked || cb.indeterminate) {
          html += '<li><strong>' + label + '</strong>' + sub + '</li>';
        }
      } else {
        if (cb.checked) {
          html += '<li>' + label + '</li>';
        }
      }
    }
    return html ? '<ul>' + html + '</ul>' : '';
  }

  // ---
  getSummaryHTML() {
    if (!this._treeRoot) return '';
    return this._buildSummaryUL(this._treeRoot);
  }

  // ---
  _notifySummary() {
    var source = this.closest('closure-checkbox-group') || this;
    var sid = source.getAttribute('summary');
    if (sid) {
      var t = document.getElementById(sid);
      if (t && typeof t.refresh === 'function') t.refresh(source.getSummaryHTML());
    }
  }

  // ---
  _updateFormValue() {
    var group = this.closest('closure-checkbox-group');
    if (group) { group._updateFormValue(); return; }
    this._internals.setFormValue(JSON.stringify(this.getValues()));
    this._notifySummary();
  }

  // ---
  // Says `change` for a change the user made in the tree: a click on a
  // checkbox, the All and None buttons, the OK of the dialog. The value was
  // computed just before (_updateFormValue), so whoever hears the event
  // finds it in the form. A group computes at every `change` that reaches
  // it. For this one it has just computed, and the event tells that group
  // so, while it is being dispatched: it is the one `change` the group
  // does not compute for.
  _sayChange() {
    var ev = new Event('change', { bubbles: true });
    ev._computedGroup = this.closest('closure-checkbox-group');
    this.dispatchEvent(ev);
    ev._computedGroup = null;
  }

  // ---
  get value() {
    return JSON.stringify(this.getValues());
  }

  // Setter so a server `set-value` (el.value = "[[path,v,vt],…]") actually
  // restores the tree instead of silently no-opping on a getter-only property.
  // It takes the JSON text the getter gives, or the list itself. No value —
  // a bind with no row, or with a row that lacks the field — leaves the tree
  // as it was loaded.
  set value(v) {
    if (v === null || v === undefined || v === '') { this._resetLoaded(); return; }
    try { this.setValues(typeof v === 'string' ? JSON.parse(v) : v); } catch (e) {}
  }

  // ---
  // Back to what the tree was loaded with: the values of `src`, or nothing
  // checked. It is what a reset of the form does.
  _resetLoaded() {
    this._pendingValues = null;
    if (!this._treeRoot) return; // not built yet: the build loads src
    this._treeRoot.querySelectorAll('input[type="checkbox"]').forEach(function(cb) {
      cb.checked = false;
      cb.indeterminate = false;
    });
    this._loadFromSrc();
    if (!this.hasAttribute('expanded')) this._updateCollapsedState();
    this._updateFormValue();
  }

  // A form that is reset tells every field of it: the group, and each of
  // its trees. The group resets its trees and computes once (_resetLoaded
  // of the group): a tree of a group that is reset with it leaves it to it.
  formResetCallback() {
    var group = this.closest('closure-checkbox-group');
    if (group && typeof group._resetsWith === 'function' && group._resetsWith(this._internals.form)) return;
    this._resetLoaded();
  }

  // ---
  checkAll() {
    this._treeRoot.querySelectorAll('input[type="checkbox"]').forEach(function(cb) {
      cb.checked = true;
      cb.indeterminate = false;
    });
    if (!this.hasAttribute('expanded')) this._updateCollapsedState();
    this._updateFormValue();
  }

  // ---
  uncheckAll() {
    this._treeRoot.querySelectorAll('input[type="checkbox"]').forEach(function(cb) {
      cb.checked = false;
      cb.indeterminate = false;
    });
    if (!this.hasAttribute('expanded')) this._updateCollapsedState();
    this._updateFormValue();
  }
}

customElements.define('closure-checkbox-tree', CheckboxTree);
