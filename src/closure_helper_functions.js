/*<%% note:
# Helpers

Functions shared by closure-ui components. Loaded first in `_source.list`
so they are available before any component that calls them.

## `applyWidthRange(el)`

Reads the `wr="min,max"` attribute on `el` and applies it as inline
`min-width` / `max-width`. Used by `<status-part>`, `<status-buttons>` and
`<status-kv>` to expose a uniform width-range hint without each component
duplicating the parser.

| `wr` value | Effect |
|---|---|
| absent / empty                  | nothing |
| `*,*` / `-,-` (natural)         | `flex: 0 0 auto` (use intrinsic size) |
| `100px,300px`                   | both `min-width` and `max-width` |
| `100px,*` or `100px,-`          | only `min-width` |
| `*,300px` or `-,300px`          | only `max-width` |

`*` and `-` are interchangeable as "unset / unbounded" sentinels.

## Shared design tokens

The theming premise is **CSS can be used, never needed**: every component
ships complete defaults and consumes these shared tokens with the *same*
canonical fallback everywhere, so with zero page CSS the library looks
homogeneous — and declaring the tokens once (on `:root`, a wrapper, or an
element) re-themes everything in one stroke. See `examples/theming.html`.

| Token | Canonical default | Role |
|---|---|---|
| `--primary`       | `#4f46e5`    | accent: primary buttons, focus rings, selection |
| `--primary-light` | `#e0e7ff`    | soft accent: focus glow, hover washes |
| `--border`        | `#e5e7eb`    | every border and separator |
| `--bg`            | `#f9fafb`    | chrome surfaces: headers, footers, nav panels |
| `--text`          | `#111827`    | primary text |
| `--text-muted`    | `#6b7280`    | secondary text, labels, icons at rest |
| `--red`           | `#dc2626`    | errors, destructive actions, required marks |
| `--green`         | `#16a34a`    | success, active/live indicators |
| `--warning`       | `#d97706`    | warnings |
| `--font`          | `sans-serif` | UI text |
| `--font-mono`     | `monospace`  | tabular/timestamp text |
| `--radius`        | `8px`        | corner rounding of container components |

On top of the shared tokens, each component exposes its own prefixed hooks
(`--dash-*`, `--dg-*`, `--tab-*`, `--form-btn-*`, `--cfr-*`, `--summary-*`,
`--ska-*`, `--fh-*`, `--btn-item-*`, `--lazy-iframe-*`) — documented in its
own *CSS Variables* table. Component hooks with a semantic twin default
**through** the shared token (e.g. `--dg-border` → `var(--border)`,
`--ska-warn-color` → `var(--red)`), so the global palette wins unless the
component hook is set explicitly.

## `closureFreeSubmit(el, url, defaultMethod, opts?)`

The one encapsulated hidden-form submit of the library: builds a hidden
form targeting `url`, fills its fields, submits it — a full navigation to
the response — and removes the form node so it can't orphan in `<body>`
on a download / new-tab action.

Callers: `<closure-btn free url>` (default **POST** — an action button),
`<closure-btn-item url>` (POST, payload via its parent-merging
`getBtnData()`), `<dash-nav-item free url>` (default **GET** —
navigation), `<session-keep-alive>` (logoff POST and server-instructed
redirects), `<closure-data-grid>` (query-definition navigation and row
`navigate` actions) and `<closure-lazy-iframe post>` (form submitted
**into** the named frame via `opts.target`).

Method resolution, in precedence order (attribute steps need `el`):

1. boolean quick attributes on `el`: `post`, then `get`
2. `method="get|post"` on `el`
3. the caller's `defaultMethod`

Fields, first match wins:

1. `opts.fields` — caller-computed payload, names used as-is
2. `el.getBtnData()` when present — the closure-btn contract, keeping
   the source's own payload semantics (e.g. parent-menu merge),
   `section_`-prefixed
3. `el`'s `data-*` attributes, `section_`-prefixed when `el` has `section`

Extras: `el` may be `null` (pure caller-driven submit);
`opts.target` sets `form.target` (e.g. `_blank`); a GET submit is native
— the fields **replace** any query already on `url` — unless `preserve`
(the `opts.preserve` flag or a `preserve` attribute on `el`, mirroring
captured GET forms) folds the url's existing query params in as leading
fields so they survive. A GET with **no fields at all** (and no
`opts.target`) skips the form entirely and navigates plainly — no bare
`?` is appended to the url.

## `field-names` — the exact spelling of `data-*` fields

An HTML parser lower-cases attribute names: `data-KitchenId` reaches the DOM
as `data-kitchenid`, so the field a `<closure-btn>` builds from it is
`kitchenid`. When the server needs a name in a given case, list it in
`field-names` — on the button, or on any element that contains it (a
`<target-closure>`, a `<btn-grid>`, `<body>`). The nearest list wins:

```html
<target-closure field-names="KitchenId,TABLE">
  <closure-btn ct-role="serve" data-KitchenId="7" data-table="12" data-course="soup">Serve</closure-btn>
</target-closure>
```

The button sends `KitchenId=7`, `TABLE=12` and `course=soup`: a `data-*` name
that matches an entry of the list, case ignored, goes with the spelling of
the list; a name that is not listed goes as the DOM holds it.

`<closure-btn>` and `<closure-btn-item>` read it (`closureFieldNames(el)`)
whenever they build their fields, so it holds for both ways of sending:
through a `<closure-template>` and through `free` / `url`.

Nobody else reads it. The `data-*` of every other element that sends them go
as the DOM holds them, in lower case: `<closure-select>`, `<dash-nav-item>`,
`<grid-key>`, `<signal-event>`, `<closure-lazy-iframe>`,
`<session-keep-alive>` — and the buttons a `<closure-data-grid>` makes from
the `<closure-btn>` and `<closure-btn-item>` of its definition.

## `closure-ui-flush="forced"` — do not wait for a frame

Some components put part of their work off to the next frame of the
browser (`requestAnimationFrame`): `<closure-row-viewer>` writes the row it
shows, and several components start when they are added to a page that is
already loaded. A browser gives no frames to a view that is not seen — a
tab in the background, a web view of an application that is hidden — so
there that work waits until the view shows up again.

`closure-ui-flush="forced"` takes the wait away. Write it on the component, or on any
element that contains it (a `<target-closure>`, `<body>`): the nearest
`closure-ui-flush` attribute is the one that counts, so an element inside can carry
another value and go on waiting for its frame.

```html
<body closure-ui-flush="forced">
  <closure-data-grid id="orders"> … </closure-data-grid>
  <closure-row-viewer target="orders"> … </closure-row-viewer>
</body>
```

| Component | With `closure-ui-flush="forced"` |
|---|---|
| `<closure-row-viewer>` | writes the row the moment the grid gives it |
| `<closure-lightbox>`, `<closure-tab-bar>`, `<closure-summary>`, `<closure-dashboard>`, `<closure-form-row>`, `<closure-data-source>`, `<closure-checkbox-group>`, `<closure-checkbox-tree>` | added to a page already loaded, start as soon as the script that added them ends, instead of in the next frame |

Without the attribute nothing changes. What measures the page is not
touched by it, since a measure needs the page laid out: the layout of
`<closure-data-grid>`, `<status-buttons>` and `<status-part>` still go by
frames. A component written in a page that is still loading starts when
the page ends loading, with or without the attribute.

`closureFlushForced(el)` tells whether it holds for an element, and
`closureDefer(el, fn)` runs `fn` in the next frame, or right after the
running script when it does.

## `closureBindRow(root, row, opts?)`

Writes the fields of `row` onto the descendants of `root` that carry binding
attributes. It is the one implementation behind `<closure-row-viewer>` and
the `<grid-card>` of `<closure-data-grid>`, so both read the same attributes
the same way: `bind`, `bind-show`, `bind-hide`, `bind-keep-space`,
`bind-crlf`, `map-data-id`, `map-show`, `bind-rows`, `bind-data-*`,
`abind-text` and `abind-tooltip` — described under `<closure-row-viewer>`.

`root` is an element or a `DocumentFragment`; it need not be in the page.
`opts.keepSpace` hides every `bind-show` / `bind-hide` with `visibility`
instead of `display`. A field the row lacks, or `null`, is the empty text;
with `row` itself `null` — no row — every field is.
`opts.parents` lists the rows above `row`, nearest first: they are what a
field name written `..field` reads. The rows of a `bind-rows` list get
theirs without being asked — the row that holds the list.

---
%%>*/

// True while the bundle itself is being evaluated. An element that was in
// the page before the bundle (the bundle at the end of <body>, or with
// `defer`) is upgraded during that time, when the components defined after
// its own do not exist yet. The microtask runs as soon as the script of the
// bundle ends. This file is the first of the bundle.
var closureBundleLoading = true;
queueMicrotask(function() { closureBundleLoading = false; });

// A control of a form shadows the members of the form that carry its name:
// with <input name="getAttribute"> inside, form.getAttribute is that input,
// and so with closest, hasAttribute, appendChild… What is asked of a form —
// one of the page, or the hidden one a submit is built in, whose fields are
// named by the page — goes through the prototypes, which no control shadows.
var closureEl = {
  attr:    function(el, name) { return Element.prototype.getAttribute.call(el, name); },
  has:     function(el, name) { return Element.prototype.hasAttribute.call(el, name); },
  closest: function(el, sel)  { return Element.prototype.closest.call(el, sel); },
  all:     function(el, sel)  { return Element.prototype.querySelectorAll.call(el, sel); },
  append:  function(el, node) { return Node.prototype.appendChild.call(el, node); },
};

function closureFreeSubmit(el, url, defaultMethod, opts) {
  opts = opts || {};
  var method = defaultMethod || 'post';
  if (el) {
    method = el.hasAttribute('post') ? 'post'
      : el.hasAttribute('get') ? 'get'
      : (el.getAttribute('method') || method);
  }
  var isGet = String(method).toLowerCase() === 'get';
  var form = document.createElement('form');
  form.method = isGet ? 'GET' : 'POST';
  if (url) form.action = url;
  if (opts.target) form.target = opts.target;
  form.style.display = 'none';

  // Counted here, not read back from the form: a field called `children`
  // shadows form.children
  var fieldCount = 0;
  var addField = function(name, value) {
    fieldCount++;
    var hidden = document.createElement('input');
    hidden.type = 'hidden';
    hidden.name = name;
    hidden.value = value;
    closureEl.append(form, hidden); // a field may be called `appendChild`
  };

  // `preserve`: a native GET submit REPLACES the url's query string — fold
  // the existing query params in as leading fields so they survive (same
  // semantics as the `preserve` opt-in on captured GET forms)
  if (isGet && (opts.preserve || (el && el.hasAttribute('preserve')))) {
    // the fragment is set apart first: what follows a # is not query
    var noHash = (url || '').split('#')[0];
    var qi = noHash.indexOf('?');
    if (qi >= 0) {
      new URLSearchParams(noHash.slice(qi + 1)).forEach(function(v, k) { addField(k, v); });
    }
  }

  if (opts.fields) {
    // Caller-computed payload (grid query params, server-sent payloads…):
    // names are final, no section prefixing
    for (var k in opts.fields) addField(k, opts.fields[k]);
  } else if (el && typeof el.getBtnData === 'function') {
    // Sources with the closure-btn contract keep their own payload
    // semantics — e.g. <closure-btn-item> merges the parent menu's data-*
    var sections = el.getBtnData().sections;
    for (var section in sections) {
      var fields = sections[section];
      for (var name in fields) {
        addField(section ? section + '_' + name : name, fields[name]);
      }
    }
  } else if (el) {
    // Plain elements: one field per data-* attribute, `section`-prefixed
    var sec = el.getAttribute('section') || '';
    Array.prototype.forEach.call(el.attributes, function(attr) {
      if (attr.name.indexOf('data-') !== 0) return;
      addField(sec ? sec + '_' + attr.name.slice(5) : attr.name.slice(5), attr.value);
    });
  }

  // GET with no fields at all: don't build a form — a fieldless GET submit
  // would append a bare "?" to the url. Plain navigation instead.
  if (isGet && !fieldCount && !opts.target) {
    window.location.href = url;
    return;
  }

  closureSubmitHiddenForm(form);
}

// Submits a hidden form built by the library and drops its node, so it
// can't orphan in <body> on a download / new-tab action (no navigation).
// A control of a form shadows the property of the form that has its name:
// with a field called `submit` (or `remove`), `form.submit` is that field,
// not the method. So both methods are taken from the prototypes, and the
// node is dropped even when the submit throws.
function closureSubmitHiddenForm(form) {
  document.body.appendChild(form);
  try {
    HTMLFormElement.prototype.submit.call(form);
  } finally {
    Element.prototype.remove.call(form);
  }
}

// ---- Row binding: shared by <closure-row-viewer> and the <grid-card> of
// <closure-data-grid>, so the same attributes mean the same in both ----

// Where a field name reads: each leading ".." climbs one level, from a row of
// a bind-rows list to the row that holds it (detail to master). `parents`
// lists the rows above, nearest first; a level that does not exist reads
// nothing. Returns the row to read and the name without its dots
function closureRowField(row, field, parents) {
  field = String(field === undefined || field === null ? '' : field);
  var up = 0;
  while (field.substring(0, 2) === '..') { up++; field = field.substring(2); }
  return { row: up === 0 ? row : ((parents && parents[up - 1]) || null), name: field };
}

// The value of a field of a row, as text. A field the row lacks, or null, is
// the empty text. Only the row's own fields count: a name every object
// inherits (`constructor`, `toString`) is a field the row lacks
function closureRowText(row, field, parents) {
  var at = closureRowField(row, field, parents);
  var v = at.row && Object.prototype.hasOwnProperty.call(at.row, at.name) ? at.row[at.name] : undefined;
  return v === undefined || v === null ? '' : String(v);
}

// Whether a row meets a bind-show / bind-hide condition: "field" (the field
// has a value — row values are text, so "0" and "false" count as none) or
// "field=value"
function closureRowMatches(row, cond, parents) {
  var eq = cond.indexOf('=');
  if (eq < 0) {
    var actual = closureRowText(row, cond, parents).trim().toLowerCase();
    return actual !== '' && actual !== '0' && actual !== 'false';
  }
  return closureRowText(row, cond.substring(0, eq), parents) === cond.substring(eq + 1);
}

// Shows or hides the element of a bind-show / bind-hide. keepSpace (or its
// own bind-keep-space): hidden with `visibility`, so it keeps its place
function closureBindVisible(el, isVisible, keepSpace) {
  if (isVisible) {
    // As visible as what holds it, and no more: `visible` would show it
    // inside a block that is hidden keeping its place
    el.style.display = '';
    el.style.visibility = '';
  } else if (keepSpace || el.hasAttribute('bind-keep-space')) {
    el.style.display = '';
    el.style.visibility = 'hidden';
  } else {
    el.style.display = 'none';
    el.style.visibility = '';
  }
}

// The descendants of root that match selector and belong to root's own row:
// what is inside a [bind-rows] block belongs to the rows of that list
function closureBindOwn(root, selector) {
  return Array.prototype.filter.call(root.querySelectorAll(selector), function(el) {
    var block = el.parentElement ? el.parentElement.closest('[bind-rows]') : null;
    return !block || block === root || !root.contains(block);
  });
}

// bind-rows="field": the content of the element is the markup of ONE row of
// that list; it is repeated for each of them, each copy bound to its row.
// The markup is kept the first time, so the element can be bound again
// (a viewer changes row). No list, or row null: the element is left empty.
// The markup may come inside a <template>, the only child: there no
// component has built itself yet, which a copy must start from.
function closureBindLists(root, row, opts) {
  closureBindOwn(root, '[bind-rows]').forEach(function(block) {
    if (block._closureRowsMarkup === undefined) {
      var only = block.children.length === 1 ? block.firstElementChild : null;
      block._closureRowsMarkup = only && only.tagName === 'TEMPLATE' ? only.innerHTML : block.innerHTML;
    }
    var list = row ? row[block.getAttribute('bind-rows')] : null;
    block.textContent = '';
    if (!Array.isArray(list)) return;
    // The rows of the list read the row that holds them as "..field"
    var inner = {};
    for (var k in (opts || {})) inner[k] = opts[k];
    inner.parents = [row].concat((opts && opts.parents) || []);
    list.forEach(function(item) {
      var tpl = document.createElement('template');
      tpl.innerHTML = block._closureRowsMarkup;
      closureBindRow(tpl.content, item && typeof item === 'object' ? item : {}, inner);
      block.appendChild(tpl.content);
    });
  });
}

// The own descendants of root (see closureBindOwn) that carry an attribute
// with its target in the name: bind-data-<key> or abind-<what>
function closureBindNamed(root) {
  var found = Array.prototype.filter.call(root.querySelectorAll('*'), function(el) {
    var attrs = el.attributes;
    for (var i = 0; i < attrs.length; i++) {
      var n = attrs[i].name;
      if (n.indexOf('bind-data-') === 0 || n.indexOf('abind-') === 0) return true;
    }
    return false;
  });
  return found.filter(function(el) {
    var block = el.parentElement ? el.parentElement.closest('[bind-rows]') : null;
    return !block || block === root || !root.contains(block);
  });
}

// The text of an abind-<what>-format: %1, %2… are the values, in the order
// the fields were listed; %% is a percent sign
function closureBindFormat(format, values) {
  return format.replace(/%(%|\d+)/g, function(whole, n) {
    if (n === '%') return '%';
    var v = values[parseInt(n, 10) - 1];
    return v === undefined ? '' : v;
  });
}

// Writes a text as the content of an element: the `value` of a control or
// of a component that exposes one, the text of anything else (bind-crlf: its
// line breaks as the given separator)
function closureBindWrite(el, val) {
  var tag = el.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || ('value' in el && tag.indexOf('-') >= 0)) {
    // Controls, and components that expose `.value`, take it there
    el.value = val;
    return;
  }
  // A component that has not built itself yet — in the copy of a card, in a
  // viewer written before its children start — has no `.value` to take: it
  // is given the value where it will read it when it builds itself
  if (tag === 'CLOSURE-SELECT') {
    // Its <option>s are its content: the one with that value is chosen
    Array.prototype.forEach.call(el.querySelectorAll('option'), function(o) {
      if (o.value === val) o.setAttribute('selected', '');
      else o.removeAttribute('selected');
    });
    return;
  }
  if (tag === 'CLOSURE-CHECKBOX-TREE' || tag === 'CLOSURE-CHECKBOX-GROUP' || tag === 'CREDENTIAL-PWD' ||
      tag === 'FINGERPRINT-HANDS') {
    // Never as text: the tree would lose its items, the group its trees,
    // and the password would be there to read. The value is left as a
    // property of the element, which takes it when it builds itself — and
    // not as its `value` attribute: for the hands that is what they are
    // loaded with, which a row is not
    el.value = val;
    return;
  }
  var crlf = el.getAttribute('bind-crlf');
  if (crlf && val.indexOf('\n') >= 0) {
    // val is row data — escape it so only the author-provided
    // crlf separator is interpreted as HTML
    var esc = val.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    el.innerHTML = esc.replace(/\r?\n/g, crlf);
  } else {
    el.textContent = val;
  }
}

// bind-data-<key>="field": the attribute data-<key> — the payload a button
// sends. abind-text / abind-tooltip="field[,field…]": the content of the
// element / its tooltip, the fields joined by a space or laid out by the
// matching -format; with no value in any of its fields, nothing is shown
function closureBindNamedAttrs(el, row, parents) {
  Array.prototype.slice.call(el.attributes).forEach(function(attr) {
    var name = attr.name;
    if (name.indexOf('bind-data-') === 0) {
      var key = name.substring(10);
      if (key) el.setAttribute('data-' + key, closureRowText(row, attr.value.trim(), parents));
      return;
    }
    if (name !== 'abind-text' && name !== 'abind-tooltip') return;
    var values = attr.value.split(',').map(function(s) { return s.trim(); }).filter(Boolean)
      .map(function(f) { return closureRowText(row, f, parents); });
    var text = '';
    if (values.some(function(v) { return v !== ''; })) {
      var format = el.getAttribute(name + '-format');
      text = format === null ? values.join(' ') : closureBindFormat(format, values);
    }
    if (name === 'abind-text') closureBindWrite(el, text);
    else if (text) el.setAttribute('title', text);
    else el.removeAttribute('title');
  });
}

function closureBindRow(root, row, opts) {
  opts = opts || {};

  // Conditional visibility
  var parents = opts.parents || [];
  closureBindOwn(root, '[bind-show]').forEach(function(el) {
    closureBindVisible(el, closureRowMatches(row, el.getAttribute('bind-show') || '', parents), opts.keepSpace);
  });
  closureBindOwn(root, '[bind-hide]').forEach(function(el) {
    closureBindVisible(el, !closureRowMatches(row, el.getAttribute('bind-hide') || '', parents), opts.keepSpace);
  });

  closureBindOwn(root, '[bind]').forEach(function(el) {
    var bind = el.getAttribute('bind');
    if (!bind) return;
    var tag = el.tagName;

    // <closure-btn> / <closure-btn-item> take the fields as data-*: their
    // payload, one attribute per field, named as the field without its ".."
    if (tag === 'CLOSURE-BTN' || tag === 'CLOSURE-BTN-ITEM') {
      bind.split(',').map(function(s) { return s.trim(); }).filter(Boolean).forEach(function(f) {
        el.setAttribute('data-' + closureRowField(row, f, parents).name, closureRowText(row, f, parents));
      });
      return;
    }
    if (bind.indexOf(',') >= 0) return; // several fields: only those buttons take them

    // A tree of checkboxes, or a group of them, takes its value as the row
    // holds it when that is a list or an object (a row that came as JSON):
    // its text would not be the JSON they read
    if (tag === 'CLOSURE-CHECKBOX-TREE' || tag === 'CLOSURE-CHECKBOX-GROUP') {
      var at = closureRowField(row, bind, parents);
      var held = at.row && Object.prototype.hasOwnProperty.call(at.row, at.name) ? at.row[at.name] : null;
      if (held && typeof held === 'object') { el.value = held; return; }
    }

    var val = closureRowText(row, bind, parents);
    var mapId = el.getAttribute('map-data-id');
    if (mapId) {
      // What the map gives for the value — with no row there is no value
      // to look up — written as any other: the element may be a component
      var map = document.getElementById(mapId);
      var resolved = map && row ? map.resolve(val) : null;
      var display = '';
      if (resolved) {
        var show = el.getAttribute('map-show') || '';
        if (show === 'icon') display = resolved.icon || '';
        else if (show === 'label') display = resolved.label || '';
        else {
          if (resolved.icon) display += resolved.icon;
          if (resolved.label) display += (display ? ' ' : '') + resolved.label;
        }
      }
      closureBindWrite(el, display || val);
      el.style.color = (resolved && resolved.color) || '';
    } else {
      closureBindWrite(el, val);
    }
  });

  closureBindNamed(root).forEach(function(el) { closureBindNamedAttrs(el, row, parents); });

  closureBindLists(root, row, opts);
}

// ClosureMacroError: a <ss:key> / <ls:key> macro could not be expanded. Either
// it named a key that is not in the storage, or the browser blocks that
// storage — then `blocked` is true. Callers decide what each case means for
// them (skip the field, send it as written, skip the whole signal...) and log it.
class ClosureMacroError extends Error {
  constructor(message, blocked) {
    super(message);
    this.blocked = !!blocked;
  }
}

// closureExpandMacros(value, enabled, isUrl): expands the storage macros of an
// attribute value — <ss:key> reads sessionStorage, <ls:key> localStorage — for
// the sources listed in `enabled` (the element's enable-macro="ss,ls", a
// comma-separated string or an array); a source not enabled leaves its macro
// as literal text. In a url the value is percent-encoded unless the macro
// says `:raw` (<ss:next:raw>). A missing key throws ClosureMacroError, and so
// does a storage the browser blocks (with `blocked` set). Shared
// by <signal-event> and <template-field enable-macro>.
function closureExpandMacros(value, enabled, isUrl) {
  if (value == null) return value;
  var list = Array.isArray(enabled) ? enabled
    : String(enabled || '').split(',').map(function(s) { return s.trim(); }).filter(Boolean);
  if (list.length === 0) return value;
  return value.replace(/<(ss|ls):([^<>:]+)(:raw)?>/g, function(whole, src, key, raw) {
    if (list.indexOf(src) < 0) return whole;
    var which = src === 'ss' ? 'sessionStorage' : 'localStorage';
    var v;
    try {
      v = window[which].getItem(key);
    } catch (err) {
      throw new ClosureMacroError('macro ' + whole + ': ' + which + ' is blocked (' + err + ')', true);
    }
    if (v === null) throw new ClosureMacroError('macro ' + whole + ': no such key in ' + src);
    return (isUrl && !raw) ? encodeURIComponent(v) : v;
  });
}

// closureFieldNames(el): the list of `field-names="A,b"` that applies to `el` —
// its own, or that of the nearest element that contains it — as a map from
// each name in lower case to the name as listed. An HTML parser lower-cases
// attribute names, so the case of a field written `data-KitchenId` is lost
// before any component reads it; the list gives it back. Empty with no list.
function closureFieldNames(el) {
  var names = Object.create(null); // no inherited keys: a field may be called "constructor"
  var holder = (el && el.closest) ? el.closest('[field-names]') : null;
  if (!holder) return names;
  (holder.getAttribute('field-names') || '').split(',').forEach(function(listed) {
    listed = listed.trim();
    var key = listed.toLowerCase();
    if (listed && !(key in names)) names[key] = listed;
  });
  return names;
}

// closureFieldName(names, name): `name` as it must be sent — its spelling in
// `names` (from closureFieldNames) when listed, case ignored; itself otherwise.
function closureFieldName(names, name) {
  var listed = names[String(name).toLowerCase()];
  return listed === undefined ? name : listed;
}

// ---- closure-ui-flush="forced": work that does not wait for a frame. A view that is
// not seen gets no frames, so what waits for one stays undone there.
// The nearest `closure-ui-flush` attribute, on the element or above it, is the one read.
function closureFlushForced(el) {
  var holder = el && el.closest ? el.closest('[closure-ui-flush]') : null;
  return !!holder && holder.getAttribute('closure-ui-flush') === 'forced';
}

// Whether a text matches a wildcard pattern, whole: `*` is any run of
// characters (none too), `?` is exactly one, and every other character is
// itself — a dot is a dot. It is the `pattern` of the storage and cookie
// directives of ClosureResponse and of <signal-event>. Compared character by
// character, never through a regular expression: a pattern has nothing to
// escape and cannot be invalid. A character is one UTF-16 unit. (For anything
// else only the remove-*-storage directives of ClosureResponse take a
// `regex`: the cookie directive and <signal-event> have none.)
function closureWildMatch(pattern, text) {
  pattern = String(pattern);
  text = String(text);
  var p = 0, t = 0, star = -1, mark = 0;
  while (t < text.length) {
    if (p < pattern.length && pattern.charAt(p) === '*') {
      star = p++;        // try it as an empty run first…
      mark = t;
    } else if (p < pattern.length && (pattern.charAt(p) === '?' || pattern.charAt(p) === text.charAt(t))) {
      p++; t++;
    } else if (star >= 0) {
      p = star + 1;      // …and on a mismatch let the last * take one more
      t = ++mark;
    } else {
      return false;
    }
  }
  while (p < pattern.length && pattern.charAt(p) === '*') p++;
  return p === pattern.length;
}

// A component that reads its own content when it connects finds none while
// the document is still being parsed with the bundle already loaded (a
// <script> in <head>): the parser connects the element first and adds its
// content after. This calls fn each time the parser adds something inside
// el, until the document is complete; on a document already complete it
// does nothing. fn must be safe to call again.
function closureWhileParsing(el, fn) {
  if (document.readyState !== 'loading') return;
  var mo = new MutationObserver(function() { fn(); });
  mo.observe(el, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', function() {
    var pending = mo.takeRecords();
    mo.disconnect();
    if (pending.length) fn();
  }, { once: true });
}

// Runs fn in the next frame; with closure-ui-flush="forced", right after the running
// script — by then whatever was added with the element is in the page.
function closureDefer(el, fn) {
  if (closureFlushForced(el)) queueMicrotask(fn);
  else requestAnimationFrame(fn);
}

function applyWidthRange(el) {
  var wr = el.getAttribute('wr');
  if (!wr) return;
  var parts = wr.split(',');
  var min = (parts[0] || '').trim();
  var max = (parts[1] || '').trim();
  var isNatural = (min === '-' || min === '*' || min === '') && (max === '-' || max === '*' || max === '');
  if (isNatural) {
    el.style.flex = '0 0 auto';
  } else {
    if (min && min !== '-' && min !== '*') el.style.minWidth = min;
    if (max && max !== '-' && max !== '*') el.style.maxWidth = max;
  }
}
