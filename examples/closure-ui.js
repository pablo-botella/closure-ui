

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

class ClosureHistory extends HTMLElement {
  static _active = null;            // the instance in charge of the page
  static _KEY = 'closureHistory';   // the member of history.state it owns
  static _WRITE_GAP = 400;          // ms between two writes of the history

  connectedCallback() {
    this.style.display = 'none';
    if (ClosureHistory._active && ClosureHistory._active !== this) {
      console.warn('closure-history: only one per page; this one stays idle');
      return;
    }
    ClosureHistory._active = this;
    if (!this._pieces) {
      this._pieces = new Map();     // name -> the element that registered it
      this._dirty = false;
      this._timer = 0;
      this._lastWrite = 0;
      this._onRegister = e => this._register(e);
      this._onSave = e => this._save(e);
      this._onPageShow = e => { if (e.persisted) this._resume(); };
      this._onPageHide = () => this._flush();
      this._onEntryChange = () => this._entryChanged();
    }
    this._state = this._readEntry() || {};
    document.addEventListener('history-register', this._onRegister);
    document.addEventListener('history-save', this._onSave);
    window.addEventListener('pageshow', this._onPageShow);
    window.addEventListener('pagehide', this._onPageHide);
    window.addEventListener('popstate', this._onEntryChange);
    window.addEventListener('hashchange', this._onEntryChange);
    // Pieces that introduced themselves before this element existed do it again
    document.dispatchEvent(new CustomEvent('history-ready'));
  }

  disconnectedCallback() {
    if (ClosureHistory._active !== this) return;
    this._flush();
    document.removeEventListener('history-register', this._onRegister);
    document.removeEventListener('history-save', this._onSave);
    window.removeEventListener('pageshow', this._onPageShow);
    window.removeEventListener('pagehide', this._onPageHide);
    window.removeEventListener('popstate', this._onEntryChange);
    window.removeEventListener('hashchange', this._onEntryChange);
    ClosureHistory._active = null;
  }

  // ---
  // The element an event was dispatched on, also across shadow boundaries
  _source(e) {
    const path = e.composedPath ? e.composedPath() : [];
    return path.length ? path[0] : e.target;
  }

  // ---
  // The name a piece gave itself. It always comes in the event: the element
  // is never looked at, whatever its tag, its id or its attributes
  _name(e) {
    const name = e.detail && e.detail.name;
    return name ? String(name) : '';
  }

  // ---
  _clone(value) {
    return typeof structuredClone === 'function' ? structuredClone(value) : JSON.parse(JSON.stringify(value));
  }

  // ---
  // Compared by value: plain objects, arrays, Map, Set and Date. Anything
  // else that is not the very same value counts as different, so it is
  // written again instead of being lost
  // Whether two kept values are the same state. When in doubt they are not:
  // a write too many does no harm, a write left out loses what a piece
  // handed over. So a comparison that throws says they are different.
  _same(a, b) {
    try { return this._sameIn(a, b, new Map()); } catch (err) { return false; }
  }

  // `seen`: the pairs of objects already met, each object with the ones it
  // was compared to
  _sameIn(a, b, seen) {
    if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) {
      return Object.is(a, b); // NaN is NaN, and +0 is not -0
    }
    if (a === b) return true;
    const proto = Object.getPrototypeOf(a);
    if (proto !== Object.getPrototypeOf(b)) return false;
    // A value that holds itself: a pair that is already being compared
    // counts as the same, so the comparison comes to an end. (One that was
    // compared before and found different ended the comparison there.)
    let withA = seen.get(a);
    if (withA && withA.has(b)) return true;
    if (!withA) { withA = new Set(); seen.set(a, withA); }
    withA.add(b);
    const self = this;
    if (a instanceof Date) return Object.is(a.getTime(), b.getTime());
    // The order of the entries of a Map and of a Set is state too
    if (a instanceof Map) {
      if (a.size !== b.size) return false;
      const eb = b.entries();
      for (const [k, v] of a) {
        const other = eb.next().value;
        if (!this._sameIn(k, other[0], seen) || !this._sameIn(v, other[1], seen)) return false;
      }
      return true;
    }
    if (a instanceof Set) {
      if (a.size !== b.size) return false;
      const vb = b.values();
      for (const v of a) { if (!this._sameIn(v, vb.next().value, seen)) return false; }
      return true;
    }
    // Arrays and plain objects: the same keys of their own, with the same
    // values. An array also the same length: a hole is not a value, and an
    // array may carry properties besides its items.
    const isArray = Array.isArray(a);
    if (isArray !== Array.isArray(b)) return false;
    if (isArray) { if (a.length !== b.length) return false; }
    else if (proto !== Object.prototype && proto !== null) return false;
    const keys = Object.keys(a);
    return keys.length === Object.keys(b).length && keys.every(function(k) {
      return Object.prototype.hasOwnProperty.call(b, k) && self._sameIn(a[k], b[k], seen);
    });
  }

  // ---
  // What the current entry of the history keeps for this component, or null
  _readEntry() {
    let st;
    try { st = history.state; } catch (err) { return null; }
    const own = st && typeof st === 'object' ? st[ClosureHistory._KEY] : null;
    return own && typeof own === 'object' && !Array.isArray(own) ? this._clone(own) : null;
  }

  // ---
  _register(e) {
    const piece = this._source(e);
    const name = this._name(e);
    if (!name) { console.warn('closure-history: history-register without detail.name'); return; }
    const prev = this._pieces.get(name);
    if (prev && prev !== piece && prev.isConnected) {
      console.warn('closure-history: "' + name + '" registered twice; the last one wins');
    }
    this._pieces.set(name, piece);
    this._restore(name, piece);
  }

  // ---
  _restore(name, piece) {
    if (!Object.prototype.hasOwnProperty.call(this._state, name)) return;
    piece.dispatchEvent(new CustomEvent('history-restore', {
      detail: { name, attributes: this._clone(this._state[name]) },
    }));
  }

  // ---
  _save(e) {
    const name = this._name(e);
    if (!name) { console.warn('closure-history: history-save without detail.name'); return; }
    const attrs = e.detail ? e.detail.attributes : undefined;
    const had = Object.prototype.hasOwnProperty.call(this._state, name);
    if (attrs === undefined || attrs === null) {
      if (!had) return;
      delete this._state[name];
    } else {
      let copy;
      try { copy = this._clone(attrs); } catch (err) {
        console.warn('closure-history: the attributes of "' + name + '" cannot be kept: ' + err);
        return;
      }
      if (had && this._same(this._state[name], copy)) return;
      this._state[name] = copy;
    }
    this._touch();
  }

  // ---
  // Something changed: write now when the last write is old enough, otherwise
  // once at the end of the gap (browsers limit how often history is written).
  _touch() {
    this._dirty = true;
    if (this._timer) return;
    const wait = this._lastWrite + ClosureHistory._WRITE_GAP - Date.now();
    if (wait <= 0) { this._flush(); return; }
    this._timer = setTimeout(() => { this._timer = 0; this._flush(); }, wait);
    // A reload takes the state of the entry before pagehide: while a write is
    // pending, beforeunload writes it in time. The listener lives only that
    // long (a permanent one can keep a page out of the browser's memory cache).
    window.addEventListener('beforeunload', this._onPageHide);
  }

  // ---
  // Writes what the pieces handed over into the current entry, next to
  // whatever else the page keeps in history.state.
  _flush() {
    if (this._timer) { clearTimeout(this._timer); this._timer = 0; }
    window.removeEventListener('beforeunload', this._onPageHide);
    if (!this._dirty) return;
    let st;
    try { st = history.state; } catch (err) { return; }
    if (st !== null && st !== undefined && (typeof st !== 'object' || Array.isArray(st))) {
      // The page keeps a value of its own that cannot take a member: leave it
      this._dirty = false;
      console.warn('closure-history: history.state is not an object; nothing is kept');
      return;
    }
    const next = Object.assign({}, st || {});
    if (Object.keys(this._state).length) next[ClosureHistory._KEY] = this._state;
    else delete next[ClosureHistory._KEY];
    this._lastWrite = Date.now();
    try {
      history.replaceState(next, '');
      this._dirty = false;
    } catch (err) {
      // Refused (written too often, a sandboxed frame): it stays pending for
      // the next change or for pagehide
      console.warn('closure-history: the history could not be written: ' + err);
    }
  }

  // ---
  // The page came back from the browser's memory: the pieces are where they
  // were, with old data, and none registers again. Each one is told; the
  // first that cannot refresh itself (preventDefault) has the page reloaded.
  _resume() {
    for (const [name, piece] of Array.from(this._pieces)) {
      if (!piece.isConnected) { this._pieces.delete(name); continue; }
      const ev = new CustomEvent('history-resume', { detail: { name }, cancelable: true });
      if (!piece.dispatchEvent(ev)) {
        this._flush(); // a reload keeps the state the entry has now, not what pagehide writes
        location.reload();
        return;
      }
    }
  }

  // ---
  // Another entry of the same document became the current one (popstate, a
  // fragment). An entry that keeps its own rules: the registered pieces are
  // restored from it. One that keeps nothing gets what the pieces have now.
  _entryChanged() {
    const own = this._readEntry();
    if (!own) {
      if (Object.keys(this._state).length) { this._dirty = true; this._flush(); }
      return;
    }
    if (this._same(own, this._state)) return;
    if (this._timer) { clearTimeout(this._timer); this._timer = 0; }
    window.removeEventListener('beforeunload', this._onPageHide);
    this._dirty = false; // what was pending belonged to the entry that was left
    this._state = own;
    for (const [name, piece] of Array.from(this._pieces)) {
      if (!piece.isConnected) { this._pieces.delete(name); continue; }
      this._restore(name, piece);
    }
  }
}

customElements.define('closure-history', ClosureHistory);


customElements.define('signal-event', class extends HTMLElement {
  connectedCallback() {
    this.style.display = 'none';
    // A bare node — neither an event to dispatch nor a directive to run — is noise
    // (a condition alone, with nothing to run, is noise too).
    if (!this.getAttribute('name') && !this.getAttribute('type')) { this.remove(); return; }
    // A `no-cancel` timer survives disconnect (see disconnectedCallback). If the
    // node is reconnected while that timer is still pending, don't arm a second
    // one — the original still fires (and self-removes); a duplicate would
    // dispatch the signal twice from a node that's about to vanish. The same
    // holds while its event is owed (see _fire): the directive already ran.
    if (this._timer || this._owed) return;
    // `delay="N"` (ms) turns this into a declarative timer bound to the node:
    // the event fires N ms after connect. Without it, fires immediately (in
    // document order, like any other directive — a same-response `redirect`
    // would lose a still-pending dispatch).
    const delay = parseInt(this.getAttribute('delay'), 10);
    if (delay > 0) this._timer = setTimeout(() => this._fire(), delay);
    else this._fire();
  }

  disconnectedCallback() {
    // By default the timer lives and dies with the node: removing a pending
    // <signal-event> (or replacing its container) cancels the dispatch.
    // `no-cancel` opts out — the delayed signal still fires after removal.
    if (this._timer && !this.hasAttribute('no-cancel')) {
      clearTimeout(this._timer);
      this._timer = null;
    }
  }

  _fire() {
    this._timer = null;
    // if-ss / if-not-ss / if-ls / if-not-ls: a condition that fails means a silent no-op
    if (!this._conditions()) { this.remove(); return; }
    let detail;
    try {
      detail = this._dataPairs();
    } catch (err) {
      // a macro pointed at a missing key, or at a blocked storage: nothing runs (see _macro)
      this._macroFailed(err);
      this.remove();
      return;
    }
    // The directive runs first, then the event (if any): a listener may rely on
    // what the directive just stored.
    const type = this.getAttribute('type');
    if (type) {
      try {
        this._runDirective(type, detail);
      } catch (err) {
        if (err instanceof ClosureMacroError) {
          this._macroFailed(err);
          this.remove();
          return;
        }
        throw err;
      }
    }
    const name = this.getAttribute('name');
    if (name && closureBundleLoading) {
      // The signal was in the page before the bundle: it fires while the
      // bundle is still being evaluated, and whoever it is for — a
      // <closure-template>, any component defined after this one — is not
      // there yet. Its directive ran at once (what follows may count on it);
      // the event goes when the bundle ends, and the node leaves after it.
      this._owed = true;
      queueMicrotask(() => {
        this._owed = false;
        this._dispatch(name, detail);
        this.remove();
      });
      return;
    }
    if (name) this._dispatch(name, detail);
    this.remove();
  }

  _dispatch(name, detail) {
    const target = this._resolveTarget();
    if (target) {
      target.dispatchEvent(new CustomEvent(name, {
        detail,
        bubbles: this.hasAttribute('bubbles')
      }));
    }
  }

  // A macro that could not be expanded: a warning for a key that is missing, an
  // error for a storage the browser blocks.
  _macroFailed(err) {
    if (err && err.blocked) console.error('signal-event: ' + err.message);
    else console.warn('signal-event: ' + err.message);
  }

  // Every data-* attribute, prefix stripped, kebab-case kept — the event detail
  // and the payload of the storage `set` directives.
  _dataPairs() {
    const pairs = {};
    for (const attr of this.attributes) {
      if (attr.name.startsWith('data-')) pairs[attr.name.slice(5)] = this._macro(attr.value, false);
    }
    return pairs;
  }

  // Every key of `if-ss` / `if-ls` must exist in its storage, none of `if-not-ss` /
  // `if-not-ls` may. Evaluated when the signal fires (after any delay). A blocked
  // storage counts as "no key", and says so once per element with console.error.
  // The storage is read only for a condition that names a key: a signal with no
  // condition never touches it.
  _conditions() {
    let reported = false;
    const check = (attr, which, want) => {
      for (const key of this._list(this.getAttribute(attr))) {
        let has = false;
        try {
          has = window[which].getItem(key) !== null;
        } catch (err) {
          has = false;
          if (!reported) {
            reported = true;
            console.error('signal-event: ' + which + ' is blocked, its keys count as missing: ' + err);
          }
        }
        if (has !== want) return false;
      }
      return true;
    };
    return check('if-ss', 'sessionStorage', true) && check('if-not-ss', 'sessionStorage', false) &&
      check('if-ls', 'localStorage', true) && check('if-not-ls', 'localStorage', false);
  }

  // The attribute, with its macros expanded when their source is enabled
  // (`enable-macro="ss,ls"`): <ss:key> reads sessionStorage, <ls:key>
  // localStorage. In a url the value is percent-encoded unless the macro says
  // `:raw`. A missing key throws ClosureMacroError: the caller logs and runs nothing.
  _attr(name, isUrl) {
    return this._macro(this.getAttribute(name), isUrl);
  }

  _macro(value, isUrl) {
    // the shared expansion (closure_helper_functions.js); ClosureMacroError on a missing key
    return closureExpandMacros(value, this.getAttribute('enable-macro'), isUrl);
  }

  // The directives: browser storage, mirroring ClosureResponse's storage items
  // but runnable anywhere (the initial document included). Storage access can
  // throw (private window, blocked site data): log and carry on, the node still
  // removes itself.
  _runDirective(type, pairs) {
    if (type === 'redirect') {
      const url = this._attr('url', true);
      if (!url) {
        console.warn('signal-event: type "redirect" needs a url');
        return;
      }
      if (this.getAttribute('history') === 'replace') window.location.replace(url);
      else window.location.assign(url);
      return;
    }
    const m = /^(session|local)-storage-(set|clear|clear-wild)$/.exec(type);
    if (!m) {
      console.warn('signal-event: unknown type "' + type + '"');
      return;
    }
    // The macros of key / pattern are expanded before the storage of the directive
    // is touched: a macro that fails stops the whole signal (ClosureMacroError).
    const listed = m[2] === 'clear' ? this._attr('key', false)
      : m[2] === 'clear-wild' ? this._attr('pattern', false) : null;
    try {
      const storage = m[1] === 'session' ? window.sessionStorage : window.localStorage;
      switch (m[2]) {
        case 'set':
          for (const k in pairs) storage.setItem(k, pairs[k]);
          break;
        case 'clear': {
          // no key, nothing removed: emptying a storage is clear-wild pattern="*", on purpose
          const keys = this._list(listed);
          if (keys.length === 0) {
            console.warn('signal-event: type "' + type + '" needs a key (to empty the storage use ' +
              m[1] + '-storage-clear-wild pattern="*")');
            break;
          }
          keys.forEach(k => storage.removeItem(k));
          break;
        }
        case 'clear-wild': {
          // wildcards, the same as ClosureResponse's: closureWildMatch
          const patterns = this._list(listed);
          if (patterns.length === 0) {
            console.warn('signal-event: type "' + type + '" needs a pattern');
            break;
          }
          const toRemove = [];
          for (let i = 0; i < storage.length; i++) {
            const k = storage.key(i);
            if (patterns.some(p => closureWildMatch(p, k))) toRemove.push(k);
          }
          toRemove.forEach(k => storage.removeItem(k));
          break;
        }
      }
    } catch (err) {
      console.error('signal-event: type "' + type + '" failed: ' + err);
    }
  }

  // A comma-separated attribute as a trimmed list, blanks dropped.
  _list(value) {
    return (value || '').split(',').map(s => s.trim()).filter(s => s !== '');
  }

  // target-id (resolved at fire time) dispatches on that element; a missing
  // id warns and skips. Otherwise the default broadcast target is document.
  _resolveTarget() {
    const id = this.getAttribute('target-id');
    if (id) {
      const el = document.getElementById(id);
      if (!el) {
        console.warn('signal-event: target-id "' + id + '" not found; event "' +
          this.getAttribute('name') + '" not dispatched');
      }
      return el;
    }
    return document;
  }
});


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


class ClockDisplay extends HTMLElement {
  static _styleId = 'clock-display-default-style';
  static _style = [
    'clock-display {',
    '  display: block;',
    '  text-align: center;',
    '  margin-bottom: 20px;',
    '}',
    'clock-display[small] {',
    '  margin-bottom: 0;',
    '}',
    'clock-display .clock-time {',
    '  font-family: var(--font-mono, monospace);',
    '  font-size: 48px;',
    '  font-weight: 700;',
    '  color: var(--text, #111827);',
    '  letter-spacing: -1px;',
    '}',
    'clock-display[small] .clock-time {',
    '  font-size: 18px;',
    '  letter-spacing: 0;',
    '}',
    'clock-display .clock-date {',
    '  font-size: 14px;',
    '  color: var(--text-muted, #6b7280);',
    '  margin-top: 4px;',
    '}',
    'clock-display[small] .clock-date {',
    '  font-size: 11px;',
    '  margin-top: 1px;',
    '}',
    'clock-display .clock-source {',
    '  font-size: 11px;',
    '  color: var(--green, #16a34a);',
    '  font-weight: 600;',
    '  margin-top: 4px;',
    '  letter-spacing: 0.5px;',
    '}',
    'clock-display[dot] .clock-source {',
    '  font-size: 8px;',
    '  letter-spacing: 0;',
    '}',
    'clock-display[small][dot] {',
    '  display: flex;',
    '  align-items: baseline;',
    '  gap: 4px;',
    '}',
    'clock-display[small][dot] .clock-date {',
    '  display: none;',
    '}',
    '@media (max-width: 768px) {',
    '  clock-display .clock-time { font-size: 36px; }',
    '}',
    '@media (max-width: 500px) {',
    '  clock-display .clock-time { font-size: 28px; }',
    '}',
  ].join('\n');
  connectedCallback() {
    if (!document.getElementById(ClockDisplay._styleId)) {
      var s = document.createElement('style');
      s.id = ClockDisplay._styleId;
      s.textContent = ClockDisplay._style;
      document.head.appendChild(s);
    }
    this._build();
    // Sync once per instance, here on connect — NOT from _build(). _build()
    // re-runs on every observed-attribute change (small/dot/…); firing a fresh
    // sync fetch from there raced overlapping requests whose out-of-order
    // completion could clobber _offset/_tzOffsetMin. The doc contract is
    // "sync runs once on connect" — this honours it.
    var self = this;
    if (this.hasAttribute('no-local')) {
      // Hold the --:-- placeholder (size preserved, no layout shift) until the
      // server time arrives, then start ticking — no flash of local time.
      // _syncTime resolves even on failure (falls back to local), so the clock
      // still starts; it just waits for the round-trip first.
      this._syncTime().then(function() {
        // Removed while the sync was in flight? Don't start a ghost interval.
        if (!self.isConnected) return;
        self._startTicking();
      });
    } else {
      this._syncTime();
      this._startTicking();
    }
  }

  static get observedAttributes() { return ['small', 'nodate', 'notime', 'dot', 'no-local']; }

  attributeChangedCallback() {
    // _elSource always exists after a build; _elTime is null with `notime`.
    // Re-lay-out only — never re-sync (see connectedCallback). Resume ticking
    // on the freshly built nodes if we were already ticking; if no-local is
    // still waiting for its first sync, leave the placeholder be.
    if (!this._elSource) return;
    this._build();
    // out of the page nothing ticks: connectedCallback starts it again
    if (this._started && this.isConnected) this._startTicking();
  }

  disconnectedCallback() {
    clearInterval(this._timer);
  }

  _build() {
    const nodate = this.hasAttribute('nodate');
    const notime = this.hasAttribute('notime');
    const dot    = this.hasAttribute('dot');

    this.innerHTML =
      (notime ? '' : '<div class="clock-time">--:-- --</div>') +
      (nodate ? '' : '<div class="clock-date"></div>') +
      '<div class="clock-source"></div>';

    this._elTime   = notime ? null : this.querySelector('.clock-time');
    this._elDate   = nodate ? null : this.querySelector('.clock-date');
    this._elSource = this.querySelector('.clock-source');
    this._dot      = dot;
    // Seed the clock offset only on the first build — a later layout rebuild
    // (attribute change) must preserve a completed sync, not reset it to 0.
    if (this._offset === undefined) {
      this._offset = 0;
      this._tzOffsetMin = -(new Date().getTimezoneOffset());
    }
    // innerHTML wiped the source label — restore it if the sync already landed.
    if (this._synced) this._elSource.textContent = this._dot ? '●' : 'Server Time';

    clearInterval(this._timer);
  }

  _startTicking() {
    this._started = true;
    clearInterval(this._timer);
    this._updateClock();
    this._timer = setInterval(() => this._updateClock(), 1000);
  }

  async _syncTime() {
    if (window.closure_clock_skip_sync_time || 0) { return; }

    try {
      const t0 = Date.now();
      // The endpoint is the page's to choose (`url`); /api/time is only the
      // default. It may already carry a query string.
      const url = this.getAttribute('url') || '/api/time';
      const res = await fetch(url + (url.indexOf('?') === -1 ? '?' : '&') + 'ts=' + Math.floor(t0 / 1000));
      if (!res.ok) throw new Error('HTTP ' + res.status); // error page is not a timestamp
      const t1 = Date.now();
      const txt = await res.text();
      // Parse timezone offset from server response (e.g. "-05:00" or "+01:00")
      const m = txt.match(/([+-]\d{2}):(\d{2})\s*$/);
      // Sign comes from the string — parseInt("-00") is 0, which would
      // drop the minutes term for ±00:mm offsets
      this._tzOffsetMin = m
        ? (m[1].charAt(0) === '-' ? -1 : 1) * (Math.abs(parseInt(m[1], 10)) * 60 + parseInt(m[2], 10))
        : 0;
      const serverMs = new Date(txt).getTime();
      // a 200 that is not a timestamp (a login page, an empty body)
      if (!Number.isFinite(serverMs)) throw new Error('not a timestamp');
      const roundtrip = (t1 - t0) / 2;
      this._offset = serverMs - t1 + roundtrip;
      this._synced = true;
      this._elSource.textContent = this._dot ? '●' : 'Server Time';
    } catch {
      // Sync failed: fall back to the local clock, not UTC — and it is no
      // longer the server's time, whatever an earlier sync said
      this._offset = 0;
      this._tzOffsetMin = -(new Date().getTimezoneOffset());
      this._synced = false;
      if (this._elSource) this._elSource.textContent = '';
    }
  }

  _serverNow() {
    // Return a Date adjusted to the server's configured timezone
    var utcMs = Date.now() + this._offset;
    return new Date(utcMs + (this._tzOffsetMin + new Date(utcMs).getTimezoneOffset()) * 60000);
  }

  _updateClock() {
    const now = this._serverNow();
    const h = now.getHours(), m = now.getMinutes();
    const ampm = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 || 12;
    if (this._elTime) {
      this._elTime.textContent =
        String(h12).padStart(2, '0') + ':' + String(m).padStart(2, '0') + ' ' + ampm;
    }
    if (this._elDate) {
      this._elDate.textContent =
        now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: '2-digit' });
    }
  }
}

customElements.define('clock-display', ClockDisplay);


class CredentialPwd extends HTMLElement {
  static _styleId = 'credential-pwd-default-style';
  static _style = [
    'credential-pwd {',
    '  display: block;',
    '  width: 100%;',
    '  padding: 10px 12px;',
    '  border: 1px solid var(--border, #e5e7eb);',
    '  border-radius: 6px;',
    '  font-family: var(--font, sans-serif);',
    '  font-size: 14px;',
    '  color: var(--text, #111827);',
    '  background: #fff;',
    '  transition: border-color 0.15s, box-shadow 0.15s;',
    '  margin-bottom: 12px;',
    '  cursor: text;',
    '  min-height: 38px;',
    '}',
    'credential-pwd:focus {',
    '  outline: none;',
    '  border-color: var(--primary, #4f46e5);',
    '  box-shadow: 0 0 0 3px var(--primary-light, #e0e7ff);',
    '}',
    'credential-pwd.field-invalid {',
    '  border-color: var(--red, #dc2626);',
    '  box-shadow: 0 0 0 3px rgba(220, 38, 38, 0.2);',
    '}',
  ].join('\n');

  connectedCallback() {
    // A reset of the form empties the inner <input> only: the dots and the
    // value kept here must follow it. Heard on document, where the event
    // ends up, so the form may change while the element lives and a reset
    // that a listener of the page cancelled is seen as cancelled.
    if (!this._onFormReset) {
      this._onFormReset = (e) => {
        if (e.defaultPrevented || !this._input || e.target !== this._input.form) return;
        this._reset();
      };
    }
    document.addEventListener('reset', this._onFormReset);
    if (this._initialized) return;
    this._initialized = true;
    if (!document.getElementById(CredentialPwd._styleId)) {
      const s = document.createElement('style');
      s.id = CredentialPwd._styleId;
      s.textContent = CredentialPwd._style;
      document.head.appendChild(s);
    }
    this._value = '';
    // the value the last `change` told of (or the one it was given by program)
    this._committed = '';
    this.pasted = false;
    this.tabIndex = 0;
    // attributeChangedCallback fires before init for parsed attributes —
    // apply an initial readonly here
    if (this.hasAttribute('readonly')) {
      this.tabIndex = -1;
      this.style.pointerEvents = 'none';
    }

    this._input = document.createElement('input');
    this._input.type = 'password';
    this._input.name = this.getAttribute('name') || '';
    this._input.tabIndex = -1;
    this._input.autocomplete = 'new-password';
    if (this.hasAttribute('required')) this._input.required = true;
    Object.assign(this._input.style, {
      position: 'absolute', opacity: '0', width: '0', height: '0', pointerEvents: 'none'
    });

    this._display = document.createElement('span');
    this._display.setAttribute('aria-hidden', 'true');

    this.appendChild(this._input);
    this.appendChild(this._display);

    // Show placeholder dots if has-value (existing password)
    this._hasValue = this.hasAttribute('has-value');
    if (this._hasValue) {
      this._display.textContent = '\u25CF\u25CF\u25CF\u25CF\u25CF\u25CF';
    }
    // clear-behavior controls WHEN a has-value placeholder is wiped:
    // 'edit' (default, soft) on the first keystroke / paste; 'focus'
    // (aggressive) the moment the field gains focus.
    this._clearOnFocus = this.getAttribute('clear-behavior') === 'focus';

    this._input.addEventListener('invalid', (e) => {
      e.preventDefault();
      this.classList.add('field-invalid');
    });

    this.addEventListener('focus', () => {
      // Aggressive mode (clear-behavior="focus") only: wipe the existing-
      // password placeholder on focus. Soft mode (default) defers the wipe
      // to the first keystroke / paste (see _onKeyDown / _onPaste), so
      // accidental focus or tabbing through never blanks it.
      if (this._hasValue && this._clearOnFocus) {
        this._hasValue = false;
        this._clear();
      }
    });
    this.addEventListener('keydown', (e) => this._onKeyDown(e));
    this.addEventListener('paste', (e) => this._onPaste(e));
    // `change` when the focus leaves, if the user changed the value
    this.addEventListener('blur', () => this._commit());

    // A value given before the element was built. In the copy of a card the
    // element is not upgraded yet and the value is an own property, which
    // hides the accessor; given by program before it is in the page, the
    // setter kept it. An empty one changes nothing: the element stays as
    // loaded, with the placeholder of `has-value`.
    let early = this._early;
    this._early = '';
    if (Object.prototype.hasOwnProperty.call(this, 'value')) {
      early = this.value;
      delete this.value;
    }
    if (early) this.value = early;
  }

  disconnectedCallback() {
    document.removeEventListener('reset', this._onFormReset);
  }

  // Back to the state the element is loaded with: no value, and the
  // placeholder of an existing password when it carries `has-value`.
  _reset() {
    this._value = '';
    this._committed = '';
    this._input.value = '';
    this.pasted = false;
    this.classList.remove('field-invalid');
    this._hasValue = this.hasAttribute('has-value');
    this._display.textContent = this._hasValue ? '\u25CF\u25CF\u25CF\u25CF\u25CF\u25CF' : '';
  }

  static get observedAttributes() { return ['name', 'required', 'readonly']; }

  attributeChangedCallback(attr, _, val) {
    if (!this._input) return;
    if (attr === 'name') this._input.name = val;
    if (attr === 'required') this._input.required = val !== null;
    if (attr === 'readonly') {
      if (val !== null) {
        this.tabIndex = -1;
        this.style.pointerEvents = 'none';
      } else {
        this.tabIndex = 0;
        this.style.pointerEvents = '';
      }
    }
  }

  _clear() {
    this._value = '';
    this._input.value = '';
    this._render();
  }

  _onPaste(e) {
    const text = e.clipboardData.getData('text');
    if (!text) return;
    const before = this._value;
    if (this._hasValue) this._hasValue = false; // first edit clears the placeholder state
    this._value = text;
    this._input.value = this._value;
    this.pasted = true;
    this.classList.remove('field-invalid');
    this._render();
    e.preventDefault();
    this._edited(before);
  }

  // The user changed the value (a key, a paste, a deletion): `input`, as a
  // native field says it. It is what marks a closure as dirty. A value set
  // by program, or a reset of the form, says nothing.
  _edited(before) {
    if (this._value !== before) this.dispatchEvent(new Event('input', { bubbles: true }));
  }

  // `change`, once, for what the user changed since the last one: when the
  // focus leaves, and before Enter acts.
  _commit() {
    if (this._value === this._committed) return;
    this._committed = this._value;
    this.dispatchEvent(new Event('change', { bubbles: true }));
  }

  _onKeyDown(e) {
    if (e.key === 'Tab') return;
    const before = this._value;
    if (e.key === 'Backspace') {
      // Soft mode: first edit clears the has-value placeholder (no-op in
      // aggressive mode, where focus already cleared it).
      if (this._hasValue) { this._hasValue = false; this._value = ''; }
      if (this.pasted) { this.pasted = false; this._value = ''; }
      this._value = this._value.slice(0, -1);
    } else if (e.key === 'Enter') {
      // as a native field: the change is told before Enter acts
      this._commit();
      // Priority: explicit enter-btn-id → the form's default action button
      // → plain form submit → advance focus. We CLICK the default button
      // rather than calling form.requestSubmit(): requestSubmit() carries no
      // submitter and is not equivalent to a real button click (and a
      // <closure-btn> is an <a>, not a type=submit) — that mismatch is why
      // Enter could "do nothing" on a form where clicking the button works.
      const btnId = this.getAttribute('enter-btn-id');
      if (btnId) {
        const btn = document.getElementById(btnId);
        if (btn) { e.preventDefault(); this._activate(btn); return; }
      }
      const form = this.closest('form');
      if (form) {
        e.preventDefault();
        // Behave like a native <input type=password>: Enter performs the
        // form's implicit submission — click the default submit button if
        // there is one, else submit the form directly. No closure coupling.
        // The methods of the prototypes: a control of the form called
        // `querySelector`, `requestSubmit` or `submit` shadows its own.
        const defBtn = Element.prototype.querySelector.call(form,
          'button[type="submit"], input[type="submit"], button:not([type])'
        );
        if (defBtn) { defBtn.click(); return; }
        if (HTMLFormElement.prototype.requestSubmit) HTMLFormElement.prototype.requestSubmit.call(form);
        else HTMLFormElement.prototype.submit.call(form);
      } else {
        this._focusNext();
      }
      return;
    } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      // Soft mode: first edit clears the has-value placeholder.
      if (this._hasValue) { this._hasValue = false; this._value = ''; }
      if (this.pasted) { this.pasted = false; this._value = ''; }
      this._value += e.key;
    } else {
      return;
    }
    this._input.value = this._value;
    this.classList.remove('field-invalid');
    this._render();
    e.preventDefault();
    this._edited(before);
  }

  _focusNext() {
    // Scope the walk to the nearest container (dialog / lightbox / form) so
    // Enter never jumps focus out of the current context (e.g. into another
    // open dialog). Falls back to the whole document when there is none.
    var scope = this.closest('dialog, [role="dialog"], closure-lightbox, form') || document;
    var focusables = Array.from(scope.querySelectorAll(
      'input, select, textarea, button, a[href], [tabindex]'
    )).filter(function(el) {
      return el.tabIndex >= 0 && !el.disabled && el.offsetParent !== null;
    });
    var idx = focusables.indexOf(this);
    if (idx >= 0 && idx + 1 < focusables.length) focusables[idx + 1].focus();
  }

  // Activate an `enter-btn-id` target: a <closure-btn> handles the click on
  // its inner shadow anchor (which enforces disabled/readonly); any plain
  // element takes a host-level click.
  _activate(btn) {
    const anchor = btn.shadowRoot && btn.shadowRoot.querySelector('a');
    if (anchor) anchor.click();
    else btn.click();
  }

  // ---
  get value() { return this._input ? this._value : (this._early || ''); }

  // ---
  set value(val) {
    // Not built yet (made by program, not in the page): kept for the build
    if (!this._input) { this._early = val || ''; return; }
    this._value = val || '';
    this._committed = this._value;
    this._input.value = this._value;
    this.pasted = false;
    this.classList.remove('field-invalid');
    this._render();
  }

  _render() {
    this._display.textContent = '\u25CF'.repeat(this._value.length);
  }
}

customElements.define('credential-pwd', CredentialPwd);


class BtnGrid extends HTMLElement {
  static _style = [
    ':host {',
    '  display: grid;',
    '  grid-template-columns: repeat(var(--btn-grid-cols, 3), 1fr);',
    '  gap: 14px;',
    '  margin-top: 0;',
    '  margin-bottom: 16px;',
    '  --form-btn-padding: 28px 16px;',
    '  --form-btn-font-size: 15px;',
    '  --form-btn-bg: #ffffff;',
    '  --form-btn-color: #111827;',
    '  --form-btn-radius: 10px;',
    '  --form-btn-shadow: 0 2px 8px rgba(0,0,0,0.10);',
    '  --form-btn-shadow-hover: 0 4px 16px rgba(0,0,0,0.16);',
    '  --form-btn-min-height: 110px;',
    '}',
    // align="…": the alignment of every slotted button, unless the button
    // carries its own. A presentational hint: page CSS on the host overrides it.
    ':host([align="left"])   { --form-btn-align: left; }',
    ':host([align="center"]) { --form-btn-align: center; }',
    ':host([align="right"])  { --form-btn-align: right; }',
  ].join('\n');
  connectedCallback() {
    // attachShadow throws on a second connect (DOM re-parenting)
    if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
    this._render();
  }

  static get observedAttributes() { return ['cols', 'no-icon']; }

  attributeChangedCallback() {
    if (this.shadowRoot) this._render();
  }

  _render() {
    // Sanitize to a positive integer: a junk value (e.g. cols="banana")
    // would otherwise emit `repeat(banana, 1fr)` and break the layout.
    // As documented: what is not an integer ("2.5", "2abc", nothing) is the
    // default 3, and an integer below 1 is 1. Read as a number, not with
    // parseInt, which would take the 2 of "2.5" and lose a 0 to `|| 3`.
    const raw = (this.getAttribute('cols') || '').trim();
    const n = raw === '' ? NaN : Number(raw);
    const cols = Number.isInteger(n) ? Math.max(1, n) : 3;
    // no-icon implies compact text-only buttons: the card sizing
    // (110px min-height, 28px padding) is designed around the icon
    const noIcon = this.hasAttribute('no-icon')
      ? '--form-btn-icon-display: none; --form-btn-min-height: 0; --form-btn-padding: 14px 16px;'
      : '';

    const style = document.createElement('style');
    style.textContent = BtnGrid._style +
      '\n:host { --btn-grid-cols: ' + cols + '; ' + noIcon + ' }';

    const slot = document.createElement('slot');

    this.shadowRoot.innerHTML = '';
    this.shadowRoot.appendChild(style);
    this.shadowRoot.appendChild(slot);
  }
}

customElements.define('btn-grid', BtnGrid);


class DataMap extends HTMLElement {
  connectedCallback() {
    this.style.display = 'none';
  }

  resolve(value) {
    const str = String(value);
    const items = this.querySelectorAll('map-item');
    for (const item of items) {
      if (item.getAttribute('value') === str) return this._read(item);
    }
    const def = this.querySelector('map-item[default]');
    return def ? this._read(def) : null;
  }

  _read(item) {
    const result = {};
    for (const attr of item.attributes) {
      if (attr.name !== 'value' && attr.name !== 'default') {
        result[attr.name] = attr.value;
      }
    }
    return result;
  }
}

customElements.define('data-map', DataMap);


customElements.define('map-item', class extends HTMLElement {
  connectedCallback() { this.style.display = 'none'; }
});


var ClosureResponse = {

  process: function(html, closure) {
    var tmp = document.createElement('div');
    tmp.innerHTML = html;
    var cr = tmp.querySelector('closure-response');
    if (!cr) return null;

    // Raw: what it holds is content, not a response — it takes the place
    // of the element, as written, and nothing in it is executed
    if (cr.hasAttribute('raw')) {
      cr.replaceWith.apply(cr, Array.from(cr.childNodes));
      return { handled: false, html: tmp.innerHTML };
    }

    // Process direct children in order — response-items execute, tags
    // dispatch. Deeper descendants belong to sections (placed later) or
    // to nested closure-responses (processed recursively), never here.
    var allChildren = Array.from(cr.children);
    
    var self = this;
    var i = 0;

    function processNext() {
      while (i < allChildren.length) {
        var child = allChildren[i++];
        var tagName = child.tagName.toLowerCase();
        
        if (tagName === 'closure-response-section') {
          // Sections carry content, not directives — placed below
          continue;
        }
        if (tagName === 'response-item') {
          var type = child.getAttribute('type') || '';
          if (type === 'delay') {
            var ms = parseInt(child.getAttribute('ms') || '0', 10);
            if (ms > 0) {
              // Resume the queue after the pause — but bail if the owning
              // closure was torn down meanwhile (its container got replaced by
              // a newer response), so we don't inject stale content. NOTE: only
              // catches a *detached* closure; a dialog merely hidden (not
              // removed) stays connected, and a full-page redirect clears this
              // timer on unload anyway.
              setTimeout(function() {
                if (closure && !closure.isConnected) return;
                processNext();
              }, ms);
              return;
            }
          } else {
            self._executeItem(child, type, closure);
          }
        } else if (closure && closure.dispatchTags) {
          
          closure.dispatchTags([child]);
        }
      }
    }
    processNext();

    // Check for sections (direct children only — nested ones belong to
    // their own closure-response and are placed by the recursive pass)
    if (cr.hasAttribute('sections')) {
      var sections = Array.from(cr.children).filter(function(el) {
        return el.tagName.toLowerCase() === 'closure-response-section';
      });
      for (var s = 0; s < sections.length; s++) {
        this._processSection(sections[s], closure);
      }
      return { handled: true };
    }

    // No sections: return remaining content (without the closure-response element)
    cr.remove();
    return { handled: false, html: tmp.innerHTML };
  },

  _processSection: function(section, closure) {
    var html = section.innerHTML;

    // Raw: pass content as-is, no processing — written straight into the
    // target, whatever it is: a <target-closure>'s loadContent would run
    // the response the section holds
    if (section.hasAttribute('raw')) {
      var targets = this._resolveTargets(section);
      for (var i = 0; i < targets.length; i++) {
        targets[i].innerHTML = html;
      }
      return;
    }

    // Recursively process nested closure-response (keep the closure so
    // subscribed tags inside nested responses still reach their handlers)
    var nested = this.process(html, closure);
    if (nested && nested.handled) return;
    var content = nested ? nested.html : html;

    // Distribute to targets
    var targets = this._resolveTargets(section);
    for (var i = 0; i < targets.length; i++) {
      targets[i].innerHTML = content;
    }
  },

  _executeItem: function(item, type, closure) {
    var targets = this._resolveTargets(item);
    var key = item.getAttribute('key') || '';
    var value = item.getAttribute('value') || '';
    // Navigation window: `target` lets a navigation command escape an iframe —
    // '_parent'/'_top' retarget the parent/top frame (e.g. break a payment
    // gateway widget out to the host page); anything else stays in this window.
    var win = window;
    var navTarget = item.getAttribute('target');
    if (navTarget === '_parent') win = window.parent;
    else if (navTarget === '_top') win = window.top;

    switch (type) {
    // --- DOM ---
    case 'hide':
      targets.forEach(function(el) { el.style.display = 'none'; });
      break;
    case 'show':
      var display = item.getAttribute('display') || '';
      targets.forEach(function(el) { el.style.display = display; });
      break;
    case 'clear-content':
      targets.forEach(function(el) { el.innerHTML = ''; });
      break;
    case 'remove':
      targets.forEach(function(el) { el.remove(); });
      break;
    case 'add-class':
      targets.forEach(function(el) { el.classList.add(key); });
      break;
    case 'remove-class':
      targets.forEach(function(el) { el.classList.remove(key); });
      break;
    case 'toggle-class':
      targets.forEach(function(el) { el.classList.toggle(key); });
      break;
    case 'set-style':
      targets.forEach(function(el) { el.style[key] = value; });
      break;
    case 'set-text':
      targets.forEach(function(el) { el.textContent = value; });
      break;
    case 'set-html':
      targets.forEach(function(el) { el.innerHTML = value; });
      break;
    case 'set-value':
      targets.forEach(function(el) {
        // Native checkbox/radio toggle via .checked; .value alone would
        // not change their checked state. Truthy = "1"/"true"/"on".
        if (el.type === 'checkbox' || el.type === 'radio') {
          el.checked = (value === '1' || value === 'true' || value === 'on');
        } else {
          el.value = value;
        }
      });
      break;
    case 'set-attribute':
      targets.forEach(function(el) { el.setAttribute(key, value); });
      break;
    case 'remove-attribute':
      targets.forEach(function(el) { el.removeAttribute(key); });
      break;

    // --- Navigation ---
    case 'redirect':
      win.location.href = item.getAttribute('url') || '';
      break;
    case 'refresh':
      win.location.reload();
      break;
    case 'push-state':
      history.pushState(
        { page: item.getAttribute('state') || '' },
        '',
        item.getAttribute('url') || ''
      );
      break;
    case 'replace-state':
      history.replaceState(
        { page: item.getAttribute('state') || '' },
        '',
        item.getAttribute('url') || ''
      );
      break;
    case 'go-back':
      history.back();
      break;
    case 'open-url':
      window.open(
        item.getAttribute('url') || '',
        item.getAttribute('target') || '_blank',
        'noopener,noreferrer'
      );
      break;

    // --- Lightbox ---
    case 'close-lightbox':
      // No target: the lightbox the closure that processes this response is
      // in, when that one is open — the answer of a form in a dialog closes
      // that dialog, also with another one open before it in the page.
      // Otherwise the first open one of the document: a response shown in a
      // lightbox that is closed (the answer of a form in another dialog,
      // sent there) closes the dialog the user is in.
      var lb = targets.length ? targets[0] : null;
      if (!lb) {
        var own = closure && closure.closest ? closure.closest('light-box, closure-lightbox') : null;
        var ownDlg = own ? (own._dlg || own.querySelector('dialog')) : null;
        lb = ownDlg && ownDlg.open ? own
          : document.querySelector('light-box dialog[open], closure-lightbox dialog[open]');
      }
      // Close through the lightbox element, not its inner <dialog>: only the
      // component fires lb-close, which is what removes a one-shot lightbox.
      var lbHost = lb && lb.closest ? lb.closest('light-box, closure-lightbox') : null;
      if (lbHost && lbHost.close) lbHost.close('server');
      else if (lb && lb.close) lb.close('server');
      break;
    case 'open-lightbox':
      targets.forEach(function(el) { if (el.open) el.open(); });
      break;

    // --- Storage ---
    case 'set-local-storage':
      localStorage.setItem(key, value);
      break;
    case 'remove-local-storage':
      this._removeStorage(localStorage, item);
      break;
    case 'clear-local-storage':
      localStorage.clear();
      break;
    case 'set-session-storage':
      sessionStorage.setItem(key, value);
      break;
    case 'remove-session-storage':
      this._removeStorage(sessionStorage, item);
      break;
    case 'clear-session-storage':
      sessionStorage.clear();
      break;
    case 'set-cookie':
      var cookie = key + '=' + encodeURIComponent(value);
      if (item.getAttribute('path')) cookie += '; path=' + item.getAttribute('path');
      if (item.getAttribute('max-age')) cookie += '; max-age=' + item.getAttribute('max-age');
      if (item.hasAttribute('secure')) cookie += '; secure';
      if (item.getAttribute('same-site')) cookie += '; samesite=' + item.getAttribute('same-site');
      document.cookie = cookie;
      break;
    case 'remove-cookie':
      this._removeCookies(item);
      break;

    // --- Events ---
    case 'dispatch-event':
      var eventName = item.getAttribute('event') || '';
      var detail = {};
      for (var a = 0; a < item.attributes.length; a++) {
        if (item.attributes[a].name.startsWith('data-')) {
          detail[item.attributes[a].name.slice(5)] = item.attributes[a].value;
        }
      }
      targets.forEach(function(el) {
        el.dispatchEvent(new CustomEvent(eventName, { detail: detail, bubbles: false }));
      });
      break;
    case 'trigger-click':
      targets.forEach(function(el) { el.click(); });
      break;

    // --- Forms ---
    case 'reset-form':
      // a form: the method of the prototype — a control of the form called
      // `reset` (or `submit`, below) shadows the one of the element
      targets.forEach(function(el) {
        if (el instanceof HTMLFormElement) HTMLFormElement.prototype.reset.call(el);
        else if (el.reset) el.reset();
      });
      break;
    case 'submit-form':
      targets.forEach(function(el) {
        if (el instanceof HTMLFormElement) HTMLFormElement.prototype.submit.call(el);
        else if (el.submit) el.submit();
      });
      break;
    case 'focus':
      if (targets.length) targets[0].focus();
      break;

    // --- Timing ---
    case 'auto-redirect':
      var ms = parseInt(item.getAttribute('ms') || '3000', 10);
      var url = item.getAttribute('url') || '';
      setTimeout(function() { win.location.href = url; }, ms);
      break;

    // --- Closure ---
    case 'clean-dirty':
      var templates = item.getAttribute('templates') || '*';
      targets.forEach(function(el) { if (el.cleanDirty) el.cleanDirty(templates); });
      break;
    case 'mark-dirty':
      targets.forEach(function(el) { if (el._markDirty) el._markDirty(); });
      break;
    case 'execute-template':
      var tmplName = item.getAttribute('closure-template') || '';
      var role = item.getAttribute('ct-role') || '';
      // data-* of the item travel as fields, like a button's (and like the
      // `execute-template` event a <signal-event> dispatches at a template)
      var xFields = {};
      Array.prototype.forEach.call(item.attributes, function(a) {
        if (a.name.indexOf('data-') === 0) xFields[a.name.slice(5)] = a.value;
      });
      var xData = { ctRole: role, closureTemplate: tmplName, sections: { '': xFields } };
      targets.forEach(function(el) {
        if (el._findTemplate) {
          var tmpl = el._findTemplate(tmplName);
          if (tmpl) tmpl.execute(role, el._collectForms(), null, xData);
        }
      });
      break;

    case 'delay':
      // the queue deals with it (processNext); one with no pause to make
      // ends up here and is nothing to do
      break;

    default:
      // a type nobody knows, or none: say so, and go on with the rest
      console.warn('closure-response: unknown type "' + type + '"');
    }
  },

  _resolveTargets: function(item) {
    var results = [];
    var id = item.getAttribute('target-id');
    if (id) {
      var el = document.getElementById(id);
      if (el) results.push(el);
    }
    var sel = item.getAttribute('target-selector');
    if (sel) {
      // Selectors arrive from the server — a malformed one (e.g. an unescaped
      // id like "#123-row") throws a DOMException. Swallow it so one bad
      // selector can't abort the whole response queue mid-render.
      try {
        var el = document.querySelector(sel);
        if (el) results.push(el);
      } catch (e) {
        console.warn('closure-response: invalid target-selector', sel, e);
      }
    }
    var selAll = item.getAttribute('target-selector-all');
    if (selAll) {
      try {
        document.querySelectorAll(selAll).forEach(function(el) { results.push(el); });
      } catch (e) {
        console.warn('closure-response: invalid target-selector-all', selAll, e);
      }
    }
    return results;
  },

  _removeStorage: function(storage, item) {
    var key = item.getAttribute('key');
    if (key) { storage.removeItem(key); return; }

    var pattern = item.getAttribute('pattern');
    var regex = item.getAttribute('regex');
    var matches = null;

    if (pattern) {
      // a wildcard, not a regular expression: closureWildMatch
      matches = function(k) { return closureWildMatch(pattern, k); };
    } else if (regex) {
      var re = new RegExp(regex);
      matches = function(k) { return re.test(k); };
    }

    if (matches) {
      var toRemove = [];
      for (var i = 0; i < storage.length; i++) {
        var k = storage.key(i);
        if (matches(k)) toRemove.push(k);
      }
      toRemove.forEach(function(k) { storage.removeItem(k); });
    }
  },

  _removeCookies: function(item) {
    var key = item.getAttribute('key');
    var pattern = item.getAttribute('pattern');
    var path = item.getAttribute('path') || '/';

    if (key) {
      document.cookie = key + '=; max-age=0; path=' + path;
      return;
    }

    if (pattern) {
      document.cookie.split(';').forEach(function(c) {
        var name = c.split('=')[0].trim();
        if (closureWildMatch(pattern, name)) {
          document.cookie = name + '=; max-age=0; path=' + path;
        }
      });
    }
  }
};



class TargetClosure extends HTMLElement {
  connectedCallback() {
    // Re-arm the window-level beforeunload guard on EVERY connect: a SPA that
    // detaches and re-attaches the closure would otherwise lose it (the heavy
    // init below is gated by _initialized, and element-level listeners survive
    // re-attachment — but a window listener does not). addEventListener dedupes
    // by (type, listener), so re-adding the same bound handler is a no-op.
    if (!this._boundBeforeUnload) this._boundBeforeUnload = this._onBeforeUnload.bind(this);
    window.addEventListener('beforeunload', this._boundBeforeUnload);

    if (this._initialized) return;
    this._initialized = true;
    this.style.display = 'contents';
    this._dirtyTemplates = this._dirtyTemplates || {};
    this._tagSubscribers = this._tagSubscribers || {};

    // Button actions (closure-btn with ct-role)
    this.addEventListener('btn-action', e => {
      if (e.target.closest('target-closure') !== this) return;
      // The source is whoever speaks the closure-btn contract (getBtnData):
      // detail.source first (btn-items dispatch on their parent menu, dash-nav
      // items and other emitters dispatch at the closure), then the event's
      // target itself, then the enclosing <closure-btn>. A `free` source
      // handles its own submit and is not routed.
      var btn = e.target.closest('closure-btn');
      var source = (e.detail && e.detail.source && e.detail.source.getBtnData) ? e.detail.source
        : (e.target.getBtnData ? e.target : btn);
      if (!source || !source.getBtnData) return;
      if (source.hasAttribute && source.hasAttribute('free')) return;
      var btnData = source.getBtnData();
      var role = btnData.ctRole;
      var templateName = btnData.closureTemplate;
      var template = this._findTemplate(templateName);
      if (template) {
        if (source.hasAttribute && source.hasAttribute('clean-dirty')) this.cleanDirty('*');
        template.execute(role, this._collectForms(), null, btnData);
      }
    });

    // Capture inner form submits
    this.addEventListener('submit', e => {
      // What is asked of the form goes through closureEl: a control of it
      // may be called `closest`, `getAttribute`… and shadow that member
      var form = e.target;
      if (closureEl.closest(form, 'target-closure') !== this) return;
      // A form that names another closure is that one's, also for its
      // submit: when that closure can take it, this one leaves it alone
      if (TargetClosure._namedBy(form)) return;

      // Only forms that opt in with the `closure` attribute are routed
      // to a template; `closure="name"` must match this closure's name
      var closureName = closureEl.attr(form, 'closure');
      var bound = closureEl.has(form, 'closure') &&
        (closureName === '' || closureName === (this.getAttribute('name') || ''));
      if (bound) {
        var template = this._findTemplate('');
        if (template) {
          e.preventDefault();
          template.execute('', this._collectForms(), form);
          return;
        }
      }

      // Not closure-bound (or no template): check capture-inner-content
      var mode = this.getAttribute('capture-inner-content') || 'none';
      if (mode === 'forms' || mode === 'all' ||
          (mode === 'targeted' && closureEl.has(form, 'response-lightbox'))) {
        // The attributes, not form.action / form.method: a control of the
        // form called `action` or `method` shadows the property. Resolved
        // as the properties are: the action against the base of the page
        // (none: the page itself), the method `get` unless it says `post`.
        // The button that sent the form comes first, as in a native submit:
        // its `formaction` / `formmethod` win, also present and empty — an
        // empty `formaction` is the page itself, an empty `formmethod` GET.
        var sub = e.submitter;
        var actionAttr = sub && sub.hasAttribute('formaction')
          ? sub.getAttribute('formaction') : closureEl.attr(form, 'action');
        var methodAttr = String((sub && sub.hasAttribute('formmethod')
          ? sub.getAttribute('formmethod') : closureEl.attr(form, 'method')) || '').toLowerCase();
        // method="dialog" is no request: it closes the <dialog> the form is
        // in. It is left to the browser.
        if (methodAttr === 'dialog') return;
        e.preventDefault();
        // The button that sent the form goes as a field, as in a native
        // submit (a form with Save and Delete says which). A listener may
        // have taken it out of the form since: the form goes without it.
        var sent;
        try { sent = new FormData(form, sub || undefined); }
        catch (err) { sent = new FormData(form); }
        // An action that cannot be parsed is left as written: the request
        // then fails, as one the network refuses (closure-fetch-error)
        var url = window.location.href;
        if (actionAttr) {
          try { url = new URL(actionAttr, document.baseURI).href; } catch (err) { url = actionAttr; }
        }
        this._fetchAndReplace(url, {
          method: methodAttr === 'post' ? 'post' : 'get',
          body: new URLSearchParams(sent),
          preserveQuery: closureEl.has(form, 'preserve')
        });
      }
    });

    // Capture inner anchor clicks
    this.addEventListener('click', e => {
      var a = e.target.closest('a[href]');
      if (!a) return;
      if (a.closest('target-closure') !== this) return;
      var mode = this.getAttribute('capture-inner-content') || 'none';
      if (mode === 'anchors' || mode === 'all' ||
          (mode === 'targeted' && a.hasAttribute('response-lightbox'))) {
        e.preventDefault();
        this._fetchAndReplace(a.href);
      }
    });

    // Dirty tracking
    this.addEventListener('input', e => {
      if (e.target.closest('target-closure') === this) this._markDirty();
    });
    this.addEventListener('change', e => {
      if (e.target.closest('target-closure') === this) this._markDirty();
    });

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => { this._updateDirtyVisibility(); this._applyEditMode(); }, { once: true });
    } else {
      this._updateDirtyVisibility();
      this._applyEditMode();
    }
  }

  // ---
  disconnectedCallback() {
    window.removeEventListener('beforeunload', this._boundBeforeUnload);
  }

  subscribeTag(tagName, obj) {
    var tag = tagName.toLowerCase();
    if (!this._tagSubscribers[tag]) this._tagSubscribers[tag] = [];
    this._tagSubscribers[tag].push(obj);
  }

  unsubscribeTag(tagName, obj) {
    var subs = this._tagSubscribers[tagName.toLowerCase()];
    if (!subs) return;
    var i = subs.indexOf(obj);
    if (i >= 0) subs.splice(i, 1);
  }

  dispatchTags(tags) {
    if (!tags) return;
    var self = this;
    tags.forEach(function(el) {
      var tag = el.tagName.toLowerCase();
      
      var subs = self._tagSubscribers[tag];
      if (subs) {
        // Iterate a COPY: a subscriber's onClosureTag may remove itself (a
        // lightbox closing → disconnectedCallback → unsubscribeTag → splice),
        // which would shift indices and silently skip the next subscriber.
        subs.slice().forEach(function(obj) {
          
          obj.onClosureTag(tag, el);
        });
      }
    });
  }

  loadContent(html) {
    
    var result = ClosureResponse.process(html, this);
    
    if (result) {
      // the dirty-show of what arrived takes the state of the closure
      // (a section may have written inside it)
      if (result.handled) { this._updateDirtyVisibility(); return; }
      html = result.html;
    }
    this.innerHTML = html;
    this._updateDirtyVisibility();
  }

  _findTemplate(name) {
    var self = this;
    var all = Array.from(this.querySelectorAll('closure-template')).filter(function(t) {
      return t.closest('target-closure') === self;
    });
    if (!all.length) return null;
    if (name) {
      for (var i = 0; i < all.length; i++) {
        if (all[i].getAttribute('name') === name) return all[i];
      }
      // Which template runs then is not decided here: the first one, as always
      console.warn('target-closure: no <closure-template name="' + name + '"> in this closure — the first template runs instead');
    }
    return all[0];
  }

  // ---
  // The closure that takes the submit of a form that names it —
  // <form closure="name"> — and is not written inside it: the first closure
  // of that name in the page that has a template to run it with. null when
  // there is none: the form stays with the closure it is written in, or
  // with the browser. A form written inside a closure of that name is that
  // one's, by its own submit handler: null too.
  static _namedBy(form) {
    // closureEl: a control of the form may shadow these members
    var name = closureEl.attr(form, 'closure');
    if (!name) return null;
    var inner = closureEl.closest(form, 'target-closure');
    if (inner && inner.getAttribute('name') === name) return null;
    var all = document.querySelectorAll('target-closure');
    for (var i = 0; i < all.length; i++) {
      if (all[i].getAttribute('name') === name && all[i]._findTemplate && all[i]._findTemplate('')) return all[i];
    }
    return null;
  }

  _collectForms() {
    var behavior = this.getAttribute('group-behavior') || 'none';
    if (behavior === 'none') return [];
    var self = this;
    var result = [];

    var name = this.getAttribute('name');
    // closureEl: a control of a form may be called `closest` or
    // `getAttribute`, and shadow that member of the form
    this.querySelectorAll('form[closure]').forEach(function(f) {
      var inner = closureEl.closest(f, 'target-closure');
      if (behavior === 'combine-sections' && inner !== self) return;
      // A form that names another closure is that closure's, not ours: the
      // submit handler says the same. combine-children takes the forms of
      // the closures inside too, so there the name of its own closure counts.
      var named = closureEl.attr(f, 'closure');
      if (named && named !== (name || '') && named !== (inner.getAttribute('name') || '')) return;
      result.push(f);
    });

    // Forms that name this closure, wherever they are written: outside it,
    // or inside a closure within it, which leaves them to this one
    if (name) {
      document.querySelectorAll('form[closure="' + name + '"]').forEach(function(f) {
        if (result.indexOf(f) < 0) result.push(f);
      });
    }

    return result;
  }

  _fetchAndReplace(url, opts) {
    var self = this;
    // In-flight guard: a captured submit / anchor click must not issue a
    // second request while the first is open (e.g. a fast double-click).
    // Mirrors the guard <closure-template> already has for its own posts.
    if (this._captureInFlight) return;
    opts = opts || {};
    opts.credentials = opts.credentials || 'same-origin';
    var method = (opts.method || 'GET').toUpperCase();
    if (method === 'GET' || method === 'HEAD') {
      if (opts.body) {
        if (opts.preserveQuery) {
          // Opt-out (`preserve` on the form): keep the action's existing query
          // string and append the form data to it, instead of the W3C replace.
          // The fragment is set apart first: what follows a # is not query.
          var hashAt = url.indexOf('#');
          var hash = hashAt >= 0 ? url.slice(hashAt) : '';
          var base = hashAt >= 0 ? url.slice(0, hashAt) : url;
          url = base + (base.includes('?') ? '&' : '?') + opts.body.toString() + hash;
        } else {
          // W3C: a native GET form submission DISCARDS any query string already
          // on the action and replaces it with the form data — match that.
          url = url.split('#')[0].split('?')[0] + '?' + opts.body.toString();
        }
        delete opts.body;
      }
    }
    this._captureInFlight = true;
    fetch(url, opts).then(function(r) {
      // Error bodies (e.g. validation HTML on 4xx) are still rendered
      return r.text();
    }).then(function(html) {
      self._captureInFlight = false;
      // Ghost-response: the closure was detached mid-flight (SPA tore it down).
      // loadContent runs ClosureResponse, which mutates the live global DOM, so
      // by default we DISCARD; the app can listen for `closure-ghost-response`
      // (on document) and preventDefault() to process it anyway.
      if (!self.isConnected) {
        var ghost = new CustomEvent('closure-ghost-response', {
          cancelable: true,
          detail: { url: url, html: html, source: self },
        });
        if (document.dispatchEvent(ghost)) return; // not prevented → discard
      }
      // loadContent re-wires templates/forms and runs closure-response
      // directives — a bare innerHTML would insert them inert
      self.loadContent(html);
    }).catch(function(err) {
      self._captureInFlight = false;
      if (!self.isConnected) return; // detached — nothing to surface to
      // Don't wipe the closure body on a transient network error — it holds
      // the user's half-filled form. Surface a cancelable event so the app
      // can show a toast / offer a retry; call preventDefault() to take over.
      // If nobody handles it, the form simply stays put (and is retryable).
      var ev = new CustomEvent('closure-fetch-error', {
        bubbles: true,
        cancelable: true,
        detail: { url: url, error: err, message: err.message },
      });
      var taken = !self.dispatchEvent(ev); // dispatchEvent → false when preventDefault was called
      if (!taken) console.error('target-closure fetch failed:', err);
    });
  }

  _markDirty() {
    // Counted, so that a template can tell whether something was edited
    // while its request was on its way (<template-dirty-clean>)
    this._dirtyMarks = (this._dirtyMarks || 0) + 1;
    // Mark every named template dirty so dirty-template="x" scoping and
    // <template-dirty-clean templates="x"> have keys to act on; fall
    // back to _default when the closure has no named templates
    var self = this;
    var named = false;
    this.querySelectorAll('closure-template').forEach(function(t) {
      if (t.closest('target-closure') !== self) return;
      var name = t.getAttribute('name');
      if (name) { self._dirtyTemplates[name] = true; named = true; }
    });
    if (!named) this._dirtyTemplates['_default'] = true;
    this._updateDirtyVisibility();
  }

  cleanDirty(templates) {
    if (templates === '*' || templates === '') {
      this._dirtyTemplates = {};
    } else {
      var names = templates.split(',');
      for (var i = 0; i < names.length; i++) {
        delete this._dirtyTemplates[names[i].trim()];
      }
    }
    this._updateDirtyVisibility();
  }

  _isDirty(templateName) {
    if (!templateName) return Object.keys(this._dirtyTemplates).length > 0;
    return !!this._dirtyTemplates[templateName];
  }

  _updateDirtyVisibility() {
    var self = this;
    this.querySelectorAll('[dirty-show]').forEach(function(el) {
      if (el.closest('target-closure') !== self) return;
      var templateName = el.getAttribute('dirty-template') || '';
      var dirty = self._isDirty(templateName);
      var show = el.getAttribute('dirty-show');
      if (show === 'show') {
        el.style.display = dirty ? '' : 'none';
      } else if (show === 'hide') {
        el.style.display = dirty ? 'none' : '';
      }
    });
  }

  _applyEditMode() {
    var self = this;
    this.querySelectorAll('closure-template').forEach(function(t) {
      if (t.closest('target-closure') !== self) return;
      t.querySelectorAll('template-edit-mode[readonly]').forEach(function(em) {
        var section = em.getAttribute('section') || '*';
        self._setReadonly(section);
      });
    });
  }

  _setReadonly(section) {
    var self = this;
    var forms = this.querySelectorAll('form[closure]');
    forms.forEach(function(form) {
      // closureEl: a control of the form may shadow these members
      if (closureEl.closest(form, 'target-closure') !== self) return;
      var formSection = closureEl.attr(form, 'section') || '';
      if (section !== '*' && formSection !== section) return;

      var fields = closureEl.all(form, 'closure-form-field');
      for (var i = 0; i < fields.length; i++) {
        fields[i].classList.add('cfr-ro');
        var inputs = fields[i].querySelectorAll('input, select, textarea');
        for (var j = 0; j < inputs.length; j++) {
          inputs[j].tabIndex = -1;
          if (inputs[j].type === 'checkbox' || inputs[j].type === 'radio') {
            inputs[j].disabled = true;
          } else if (inputs[j].tagName === 'SELECT') {
            inputs[j].disabled = true;
          } else {
            inputs[j].readOnly = true;
          }
        }
        var pwds = fields[i].querySelectorAll('credential-pwd');
        for (var k = 0; k < pwds.length; k++) {
          pwds[k].setAttribute('readonly', '');
          pwds[k].tabIndex = -1;
        }
        var trees = fields[i].querySelectorAll('closure-checkbox-tree');
        for (var t = 0; t < trees.length; t++) {
          trees[t].setAttribute('readonly', '');
        }
        var groups = fields[i].querySelectorAll('closure-checkbox-group');
        for (var g = 0; g < groups.length; g++) {
          groups[g].setAttribute('readonly', '');
        }
        var hands = fields[i].querySelectorAll('fingerprint-hands');
        for (var h = 0; h < hands.length; h++) {
          hands[h].setAttribute('readonly', '');
        }
      }
    });
  }

  _onBeforeUnload(e) {
    if (!this._isDirty()) return;
    // Check if any template has template-lock-dirty with block-unload
    var self = this;
    var shouldBlock = false;
    this.querySelectorAll('closure-template').forEach(function(t) {
      if (t.closest('target-closure') !== self) return;
      var locks = t.querySelectorAll('template-lock-dirty[block-unload]');
      for (var i = 0; i < locks.length; i++) {
        if (locks[i].hasAttribute('ignore')) continue;
        shouldBlock = true;
      }
    });
    if (shouldBlock) e.preventDefault();
  }
}

customElements.define('target-closure', TargetClosure);

// A form that names a closure is that closure's also for its own submit
// (Enter in a field, a submit button), wherever it is written: outside every
// closure, where no closure hears it, or inside another one, which leaves it
// alone. The closure it names runs its template with it, as it does for a
// form written inside. The closures are looked for when the form is sent: one
// that is not in the page takes nothing.
document.addEventListener('submit', function(e) {
  var form = e.target;
  if (!(form instanceof HTMLFormElement)) return;
  var closure = TargetClosure._namedBy(form);
  if (!closure) return;
  e.preventDefault();
  closure._findTemplate('').execute('', closure._collectForms(), form);
});


class ClosureTemplate extends HTMLElement {
  connectedCallback() {
    this.style.display = 'none';
    // `execute-template` dispatched at this element runs it like a button would
    // (the event twin of the ClosureResponse directive of the same name)
    if (!this._boundExecuteEvent) {
      this._boundExecuteEvent = this._onExecuteEvent.bind(this);
      this.addEventListener('execute-template', this._boundExecuteEvent);
    }
  }

  _onExecuteEvent(e) {
    // addressed to this template only: it never bubbles further, and one coming
    // up from a descendant is not ours
    if (e.target !== this) return;
    e.stopPropagation();
    var detail = (e && e.detail) || {};
    var role = '';
    var fields = {};
    for (var k in detail) {
      if (!Object.prototype.hasOwnProperty.call(detail, k)) continue;
      if (k === 'ct-role') role = String(detail[k] || '');
      else fields[k] = detail[k];
    }
    var closure = this.closest('target-closure');
    var forms = closure && closure._collectForms ? closure._collectForms() : [];
    var btnData = { ctRole: role, closureTemplate: this.getAttribute('name') || '', sections: { '': fields } };
    this.execute(role, forms, null, btnData);
  }

  execute(role, forms, submittedForm, btnData) {
    var sendBehavior = this._resolveSendBehavior(role);
    var url = this._resolveUrl(role);
    var method = this._resolveMethod(role);
    var sections = this._getSections(role);
    var fields = this._getFields(role);
    var responseAttrs = this._getResponseAttrs(role);

    // Collect data from forms
    var data = {};
    // The sections package the forms the closure gathered and the form that
    // was sent, when it is not one of them: with group-behavior="none"
    // nothing is gathered, and its fields would be lost
    var packed = Array.prototype.slice.call(forms);
    if (submittedForm && packed.indexOf(submittedForm) < 0) packed.push(submittedForm);
    if (sections.length > 0 && packed.length > 0) {
      data = this._collectData(packed);
    } else if (forms.length > 0 && !submittedForm) {
      // Footgun guard: forms were gathered (group-behavior="combine-*") but no
      // <template-section> declares how to package them, so their fields would
      // be silently dropped (only the button payload / data-* still goes). This
      // is by design — sections drive packaging — but warn so the missing
      // declaration is obvious instead of a silent data black hole.
      console.warn('closure-template: ' + forms.length + ' form(s) were gathered via ' +
        'group-behavior but no <template-section> is declared — their fields will ' +
        'NOT be sent. Declare a <template-section> to package them, or an empty ' +
        '<template-section> to acknowledge this on purpose and silence the warning.');
    }

    // Merge button sections into data (before the form is packaged,
    // otherwise the button payload never reaches the server)
    if (btnData && btnData.sections) {
      for (var sec in btnData.sections) {
        if (!data[sec]) data[sec] = {};
        var secFields = btnData.sections[sec];
        for (var key in secFields) {
          data[sec][key] = secFields[key];
        }
      }
    }

    // Build the submission form. Its fields are added with closureEl.append:
    // one of them may be called `appendChild`, and shadow that member
    var form = document.createElement('form');
    form.method = method;
    form.action = url;
    form.style.display = 'none';

    // If no sections, use the submitted form's data as-is
    if (sections.length === 0 && submittedForm) {
      new FormData(submittedForm).forEach(function(value, key) {
        var hidden = document.createElement('input');
        hidden.type = 'hidden';
        hidden.name = key;
        hidden.value = value;
        closureEl.append(form, hidden);
      });
    } else if (sections.length === 0) {
      // Button-triggered with no template-sections: emit the merged
      // button data flat (section-prefixed names, like btn-item URLs)
      for (var dsec in data) {
        for (var dkey in data[dsec]) {
          var dHidden = document.createElement('input');
          dHidden.type = 'hidden';
          dHidden.name = dsec ? dsec + '_' + dkey : dkey;
          dHidden.value = data[dsec][dkey];
          closureEl.append(form, dHidden);
        }
      }
    } else {
      // Package data per template-section
      this._packageSections(form, sections, data);
    }

    // Add template-fields
    fields.forEach(function(f) {
      var hidden = document.createElement('input');
      hidden.type = 'hidden';
      hidden.name = f.name;
      hidden.value = f.value;
      closureEl.append(form, hidden);
    });

    // Send
    var self = this;
    if (sendBehavior.startsWith('fetch')) {
      var fetchUrl = url || window.location.href;
      var fetchOpts = { method: method, credentials: 'same-origin' };
      var headers = this._getHeaders();

      if (/^(get|head)$/i.test(method)) {
        // GET / HEAD carry no body (fetch rejects one): the fields go in the
        // query string, whatever the send-behavior. As in a native GET form
        // they replace the query the url already has, unless the
        // <template-url> says `preserve`; repeated names and the fragment
        // are kept.
        // A url that cannot be parsed is left as written: the request then
        // fails, as one the network refuses (_handleNoResponse), instead of
        // an exception out of here.
        var getUrl = null;
        try { getUrl = new URL(fetchUrl, document.baseURI); } catch (err) { getUrl = null; }
        if (getUrl) {
          var getUrlEl = this._findUrlElement(role);
          if (!(getUrlEl && getUrlEl.hasAttribute('preserve'))) getUrl.search = '';
          new FormData(form).forEach(function(v, k) { getUrl.searchParams.append(k, v); });
          fetchUrl = getUrl.href;
        }
      } else if (sendBehavior === 'fetch-json') {
        var jsonData = {};
        new FormData(form).forEach(function(v, k) {
          // Preserve repeated names (checkbox groups, <select multiple>):
          // collapse to an array instead of keeping only the last value.
          // hasOwnProperty (not `k in`): `in` walks the prototype chain, so a
          // field named "toString"/"constructor"/… would falsely test true and
          // corrupt the value by concatenating with the inherited function.
          if (Object.prototype.hasOwnProperty.call(jsonData, k)) jsonData[k] = [].concat(jsonData[k], v);
          else jsonData[k] = v;
        });
        headers['Content-Type'] = 'application/json';
        fetchOpts.body = JSON.stringify(jsonData);
      } else {
        fetchOpts.body = new URLSearchParams(new FormData(form));
      }

      if (Object.keys(headers).length) fetchOpts.headers = headers;

      // In-flight guard: a double-click must not issue a second request.
      // The flag is set right before fetch so a throw in _showLoading
      // can't leave it stuck true.
      if (this._inFlight) return;
      self._showLoading(responseAttrs);
      this._inFlight = true;
      // What the closure had marked dirty when the request left: an edit
      // made while it is on its way is not what this request saved
      var sentClosure = this.closest('target-closure');
      var sentMarks = sentClosure ? (sentClosure._dirtyMarks || 0) : 0;
      var editedSince = function() {
        return !!sentClosure && (sentClosure._dirtyMarks || 0) !== sentMarks;
      };
      fetch(fetchUrl, fetchOpts).then(function(r) {
        // The request is open until its body has been read
        return r.text().then(function(html) { return { response: r, html: html }; });
      }).then(function(got) {
        // Released right before the response is processed, not after: it
        // may run this same template again (an execute-template directive)
        self._inFlight = false;
        self._handleResponse(got.response, got.html, responseAttrs, role, editedSince());
      }, function(err) {
        // No response: the network failed, the url is not one, or the body
        // could not be read
        self._inFlight = false;
        self._clearLoading(responseAttrs);
        self._handleNoResponse((err && err.message) || String(err), responseAttrs, role, editedSince());
      });
    } else {
      // shared with closureFreeSubmit: a field may be called `submit`, and
      // the node is dropped once the submit is initiated, so it can't
      // orphan in <body> when the action is a download or opens a new tab
      closureSubmitHiddenForm(form);
    }
  }

  // ---
  _resolveSendBehavior(role) {
    var urlEl = this._findUrlElement(role);
    if (urlEl && urlEl.hasAttribute('send-behavior')) {
      return urlEl.getAttribute('send-behavior');
    }
    return this.getAttribute('send-behavior') || 'submit';
  }

  // ---
  _resolveUrl(role) {
    var urlEl = this._findUrlElement(role);
    if (!urlEl) return '';
    var dynId = urlEl.getAttribute('dyn-url-id');
    if (dynId) {
      var el = document.getElementById(dynId);
      if (el) return el.value !== undefined ? el.value : el.textContent;
    }
    return urlEl.getAttribute('url') || '';
  }

  // ---
  _resolveMethod(role) {
    var urlEl = this._findUrlElement(role);
    if (urlEl && urlEl.hasAttribute('method')) {
      return urlEl.getAttribute('method');
    }
    return 'POST';
  }

  // ---
  _passesSwitch(el) {
    var switchId = el.getAttribute('ct-switch-id');
    if (!switchId) return true;
    var target = document.getElementById(switchId);
    if (!target) return false;
    return target.value === (el.getAttribute('ct-switch-value') || '');
  }

  // ---
  _findUrlElement(role) {
    var urls = this.querySelectorAll('template-url');
    var roleMatch = null;
    var defaultMatch = null;
    for (var i = 0; i < urls.length; i++) {
      if (!this._passesSwitch(urls[i])) continue;
      var r = urls[i].getAttribute('ct-role');
      if (r && r === role) { roleMatch = urls[i]; break; }
      if (!r && !defaultMatch) defaultMatch = urls[i];
    }
    return roleMatch || defaultMatch;
  }

  // ---
  _getSections(role) {
    var all = this.querySelectorAll('template-section');
    var roleItems = [];
    var defaultItems = [];
    var starItems = [];
    for (var i = 0; i < all.length; i++) {
      if (!this._passesSwitch(all[i])) continue;
      var r = all[i].getAttribute('ct-role');
      if (r === '*') { starItems.push(all[i]); }
      else if (r && r === role) { roleItems.push(all[i]); }
      else if (!r) { defaultItems.push(all[i]); }
    }
    // ct-role="*" always included. ct-role-specific overrides defaults.
    var result = starItems.concat(roleItems.length > 0 ? roleItems : defaultItems);
    return result;
  }

  // ---
  _getFields(role) {
    var all = this.querySelectorAll('template-field');
    var roleItems = [];
    var defaultItems = [];
    var starItems = [];
    for (var i = 0; i < all.length; i++) {
      if (!this._passesSwitch(all[i])) continue;
      var r = all[i].getAttribute('ct-role');
      var name = all[i].getAttribute('name') || '';
      var value = all[i].getAttribute('value') || '';
      if (all[i].hasAttribute('enable-macro')) {
        // <ss:key> / <ls:key> in value. A macro that cannot be expanded — its key is
        // missing, or the browser blocks the storage — leaves the whole value as it is
        // written: the field is sent, macro and all, so the server sees it was not resolved.
        try {
          value = closureExpandMacros(value, all[i].getAttribute('enable-macro'), false);
        } catch (err) {
          if (!(err instanceof ClosureMacroError)) throw err;
          var said = 'closure-template: template-field "' + name + '" sent as written: ' + err.message;
          if (err.blocked) console.error(said);
          else console.warn(said);
        }
      }
      var item = { name: name, value: value };
      if (r === '*') { starItems.push(item); }
      else if (r && r === role) { roleItems.push(item); }
      else if (!r) { defaultItems.push(item); }
    }
    return starItems.concat(roleItems.length > 0 ? roleItems : defaultItems);
  }

  // ---
  _getHeaders() {
    var headers = {};
    this.querySelectorAll('template-header').forEach(function(h) {
      var name = h.getAttribute('name') || '';
      var value = h.getAttribute('value') || '';
      if (name) headers[name] = value;
    });
    return headers;
  }

  // ---
  // parse / delegate-response: written on the template itself or on a
  // <template-response> child
  _shouldParseResponse() {
    if (this.getAttribute('parse') === 'closure-response') return true;
    var tr = this.querySelector('template-response');
    return !!tr && tr.getAttribute('parse') === 'closure-response';
  }

  // ---
  _shouldDelegateResponse() {
    if (this.hasAttribute('delegate-response')) return true;
    var tr = this.querySelector('template-response');
    return !!tr && tr.hasAttribute('delegate-response');
  }

  // ---
  _getResponseAttrs(role) {
    var urlEl = this._findUrlElement(role);
    if (!urlEl) return {};
    var attrs = {};
    for (var i = 0; i < urlEl.attributes.length; i++) {
      var a = urlEl.attributes[i];
      if (a.name.startsWith('response-')) {
        attrs[a.name] = a.value;
      }
    }
    return attrs;
  }

  // ---
  _collectData(forms) {
    var data = {};
    forms.forEach(function(form) {
      // closureEl: a control of the form may be called `getAttribute`
      var section = closureEl.attr(form, 'section') || '';
      if (!data[section]) data[section] = {};
      var target = data[section];
      new FormData(form).forEach(function(value, key) {
        // Preserve repeated names (checkbox groups, <select multiple>):
        // collapse to an array rather than overwriting with the last value.
        // hasOwnProperty (not `key in`): `in` walks the prototype chain, so a
        // field named "toString"/"constructor"/… would falsely test true and
        // corrupt the value by concatenating with the inherited function.
        if (Object.prototype.hasOwnProperty.call(target, key)) target[key] = [].concat(target[key], value);
        else target[key] = value;
      });
    });
    return data;
  }

  // ---
  _packageSections(form, sections, data) {
    // Track captured sections for "*" catch-all
    var capturedSections = {};
    sections.forEach(function(sec) {
      var s = sec.getAttribute('section') || '';
      if (s && s !== '*') capturedSections[s] = true;
    });

    var self = this;
    sections.forEach(function(sec) {
      var sectionName = sec.getAttribute('section') || '';
      var name = sec.getAttribute('name') || '';
      var noPrefix = sec.hasAttribute('no-prefix');
      var separator = sec.hasAttribute('prefix-separator') ? sec.getAttribute('prefix-separator') : '_';
      var standalone = sec.hasAttribute('standalone-inputs');

      // Determine which data sections to include
      var sectionData = {};
      if (sectionName === '*') {
        for (var key in data) {
          if (!capturedSections[key]) sectionData[key] = data[key];
        }
      } else if (sectionName === '') {
        sectionData = data;
      } else {
        if (data[sectionName]) sectionData[sectionName] = data[sectionName];
      }

      if (standalone) {
        for (var section in sectionData) {
          var fields = sectionData[section];
          var pfx = self._buildPrefix(section, noPrefix, separator);
          for (var field in fields) {
            // Array values (repeated names) emit one hidden input each, so
            // the native `name=a&name=b` semantics survive the repackaging.
            var fval = fields[field];
            var vals = Array.isArray(fval) ? fval : [fval];
            for (var vi = 0; vi < vals.length; vi++) {
              var hidden = document.createElement('input');
              hidden.type = 'hidden';
              hidden.name = pfx + field;
              hidden.value = vals[vi];
              closureEl.append(form, hidden);
            }
          }
        }
      } else {
        var result = {};
        for (var section in sectionData) {
          var fields = sectionData[section];
          var pfx = self._buildPrefix(section, noPrefix, separator);
          for (var field in fields) {
            result[pfx + field] = fields[field];
          }
        }
        var hidden = document.createElement('input');
        hidden.type = 'hidden';
        hidden.name = name;
        hidden.value = JSON.stringify(result);
        closureEl.append(form, hidden);
      }
    });
  }

  // ---
  _buildPrefix(section, noPrefix, separator) {
    if (noPrefix) return '';
    if (!section) return '';
    return section + separator;
  }

  // ---
  // `html` is the body of the response, already read. `edited`: something
  // of the closure was edited while the request was on its way.
  _handleResponse(response, html, responseAttrs, role, edited) {
    var self = this;
    // Ghost-response: the template (and its closure) was detached while the
    // request was in flight. ClosureResponse mutates the *live* global DOM
    // (getElementById/querySelector), so a dead component could pop
    // lightboxes / redirect out of nowhere. Default is to DISCARD; the app
    // can listen for `closure-ghost-response` (on document) and
    // preventDefault() to process it anyway.
    if (!self.isConnected) {
      var ghost = new CustomEvent('closure-ghost-response', {
        cancelable: true,
        detail: { html: html, status: response.status, ok: response.ok, role: role, source: self },
      });
      if (document.dispatchEvent(ghost)) return; // not prevented → discard
      // preventDefault() called → fall through and process it anyway
    }
    
    self._clearLoading(responseAttrs);

    if (!response.ok) {
      var handled = self._handleFail(String(response.status), response.status, html, responseAttrs);
      if (handled) {
        // Still notify: closure-response-notify is a reliable "a response
        // settled" channel, so it fires even when a <template-response-fail>
        // rendered the error itself.
        self._executeDirtyClean(false, role, edited);
        self._notifyClosure(html, response, role);
        return;
      }
    }

    // Delegate: skip parsing, let the target handle it
    if (response.ok && self._shouldDelegateResponse()) {
      
      // Fall through — HTML goes to lightbox/target as-is, they parse it
    }
    // Parse closure-response directives if enabled
    else if (response.ok && self._shouldParseResponse()) {
      var closure = self.closest('target-closure');
      var result = ClosureResponse.process(html, closure);
      if (result) {
        if (result.handled) {
          self._executeDirtyClean(true, role, edited);
          self._notifyClosure(html, response, role);
          return;
        }
        html = result.html;
      }
    }

    // Check template-response-ok
    if (response.ok) {
      var okEl = self._findResponseOk();
      if (okEl) {
        html = self._renderTemplate(okEl, response.status, html);
      }
    }

    var suffix = response.ok ? 'ok' : 'fail';

    // Lightbox
    var lbId = responseAttrs['response-lightbox-' + suffix + '-id']
            || responseAttrs['response-lightbox-id'];
    if (lbId) {
      var lb = document.getElementById(lbId);
      
      if (lb) {
        if (response.ok) lb.showResponse(html);
        else lb.showError(html);
      }
    }

    // Target — a `<template-response-ok target>` WINS; the response-target-*
    // attributes are the **fallback** (used only when the ok template has no
    // target of its own), so the body is injected exactly once instead of
    // landing in two places. Mirrors how _handleFail resolves
    // `<template-response-fail target>` vs response-target-fail-id.
    var okEl = response.ok ? self._findResponseOk() : null;
    var targetId = (okEl && okEl.hasAttribute('target') && okEl.getAttribute('target'))
                || responseAttrs['response-target-' + suffix + '-id']
                || responseAttrs['response-target-id'];
    if (targetId) {
      var target = document.getElementById(targetId);
      if (target) target.innerHTML = html;
    }

    // Dirty clean
    self._executeDirtyClean(response.ok, role, edited);
    self._notifyClosure(html, response, role);
  }

  // ---
  // No response at all: the network failed, or the body of the response
  // could not be read. A failure like any other: its template if there is
  // one, <template-dirty-clean> and closure-response-notify, with the
  // message of the error as the body. A template that left the page
  // meanwhile tells nobody, as with a response (closure-ghost-response).
  _handleNoResponse(message, responseAttrs, role, edited) {
    this._handleFail('no-response', 0, message, responseAttrs);
    if (!this.isConnected) return;
    this._executeDirtyClean(false, role, edited);
    this._notifyClosure(message, { ok: false, status: 0 }, role);
  }


  // ---
  _notifyClosure(html, response, role) {
    var closure = this.closest('target-closure');
    if (closure) {
      closure.dispatchEvent(new CustomEvent('closure-response-notify', {
        detail: { html: html, ok: response.ok, status: response.status, role: role },
        bubbles: false,
      }));
    }
  }

  // ---
  _showLoading(responseAttrs) {
    var loadingEl = this.querySelector('template-loading');
    if (!loadingEl) return;
    var html = loadingEl.innerHTML;
    var targetId = loadingEl.getAttribute('target');
    if (targetId) {
      var target = document.getElementById(targetId);
      if (target) target.innerHTML = html;
    } else {
      // Fallback to response targets
      var tId = responseAttrs['response-target-ok-id']
             || responseAttrs['response-target-id'];
      if (tId) {
        var t = document.getElementById(tId);
        if (t) t.innerHTML = html;
      }
      var lbId = responseAttrs['response-lightbox-ok-id']
              || responseAttrs['response-lightbox-id'];
      if (lbId) {
        var lb = document.getElementById(lbId);
        if (lb) lb.showResponse(html);
      }
    }
  }

  // ---
  _clearLoading(responseAttrs) {
    var loadingEl = this.querySelector('template-loading');
    if (!loadingEl) return;
    var targetId = loadingEl.getAttribute('target');
    if (targetId) {
      var target = document.getElementById(targetId);
      if (target) target.innerHTML = '';
    } else {
      var tId = responseAttrs['response-target-ok-id']
             || responseAttrs['response-target-id'];
      if (tId) {
        var t = document.getElementById(tId);
        if (t) t.innerHTML = '';
      }
    }
  }

  // ---
  _findResponseOk() {
    return this.querySelector('template-response-ok');
  }

  // ---
  _renderTemplate(el, code, text) {
    var content = el.cloneNode(true);
    content.querySelectorAll('[bind-response-code]').forEach(function(e) {
      e.textContent = String(code);
    });
    content.querySelectorAll('[bind-response-text]').forEach(function(e) {
      e.textContent = text;
    });
    return content.innerHTML;
  }

  // ---
  _handleFail(type, code, text, responseAttrs) {
    // Find matching template-response-fail
    var failEl = this._findFailTemplate(type, code);
    if (!failEl) return false;

    // Clone content and bind error data
    var content = failEl.cloneNode(true);
    content.querySelectorAll('[bind-error-code]').forEach(function(el) {
      el.textContent = String(code);
    });
    content.querySelectorAll('[bind-error-text]').forEach(function(el) {
      el.textContent = text;
    });

    var html = content.innerHTML;

    // Determine target
    var targetId = failEl.getAttribute('target');
    if (targetId) {
      var target = document.getElementById(targetId);
      if (target) target.innerHTML = html;
    } else {
      // Fallback: response-target-fail-id or response-lightbox-fail-id
      var lbId = responseAttrs['response-lightbox-fail-id']
              || responseAttrs['response-lightbox-id'];
      if (lbId) {
        var lb = document.getElementById(lbId);
        if (lb) lb.showError(html);
      }
      var tId = responseAttrs['response-target-fail-id']
             || responseAttrs['response-target-id'];
      if (tId) {
        var t = document.getElementById(tId);
        if (t) t.innerHTML = html;
      }
    }
    return true;
  }

  // ---
  _findFailTemplate(type, code) {
    var all = this.querySelectorAll('template-response-fail');
    var exactMatch = null;
    var rangeMatch = null;
    var noResponseMatch = null;

    for (var i = 0; i < all.length; i++) {
      var t = all[i].getAttribute('type') || '';
      if (t === type) { exactMatch = all[i]; break; }
      if (t === 'no-response' && type === 'no-response') { noResponseMatch = all[i]; }
      // Range match: 5xx, 4xx, etc.
      if (t.length === 3 && t.charAt(1) === 'x' && t.charAt(2) === 'x') {
        var rangeStart = parseInt(t.charAt(0)) * 100;
        if (code >= rangeStart && code < rangeStart + 100) {
          rangeMatch = all[i];
        }
      }
    }
    return exactMatch || rangeMatch || noResponseMatch;
  }

  // ---
  _executeDirtyClean(ok, role, edited) {
    // Something was edited while the request was on its way: what this
    // response would clean is not what was sent
    if (edited) return;
    var cleans = this.querySelectorAll('template-dirty-clean');
    var closure = this.closest('target-closure');
    if (!closure) return;

    for (var i = 0; i < cleans.length; i++) {
      var result = cleans[i].getAttribute('result') || 'ok';
      if (result === 'always' || (result === 'ok' && ok)) {
        var templates = cleans[i].getAttribute('templates') || '';
        closure.cleanDirty(templates);
      }
    }
  }
}

customElements.define('closure-template', ClosureTemplate);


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


class ClosureSelect extends HTMLElement {
  static formAssociated = true;

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._internals = this.attachInternals ? this.attachInternals() : null;
  }

  connectedCallback() {
    if (this._built) return;
    this._built = true;
    this.style.display = 'inline-block';
    const style = document.createElement('style');
    style.textContent = `
      :host { display: inline-block; }
      select {
        font: inherit;
        font-family: var(--font, sans-serif);
        font-size: var(--select-font-size, 14px);
        color: var(--select-color, var(--text, #111827));
        background: var(--select-bg, #fff);
        border: 1px solid var(--select-border, var(--border, #e5e7eb));
        border-radius: var(--select-radius, 4px);
        padding: var(--select-padding, 4px 8px);
        max-width: 100%;
        cursor: pointer;
      }
      select:focus { outline: 2px solid var(--primary, #4f46e5); outline-offset: 1px; }
      select:disabled { cursor: default; opacity: .6; }
    `;
    const select = document.createElement('select');
    this._select = select;
    this.shadowRoot.appendChild(style);
    this.shadowRoot.appendChild(select);
    this.refresh();
    // in a page still loading the <option>s arrive after this
    closureWhileParsing(this, () => this.refresh());
    select.addEventListener('change', () => this._onChange());
  }

  static get observedAttributes() { return ['disabled', 'label']; }

  attributeChangedCallback() {
    if (this._select) this._syncState();
  }

  // Mirror the light-DOM <option>s (and <optgroup>s) into the inner select.
  refresh() {
    const select = this._select;
    if (!select) return;
    select.innerHTML = '';
    const copy = (src, dst) => {
      for (const child of src.children) {
        const tag = child.tagName;
        if (tag === 'OPTION') {
          const o = document.createElement('option');
          o.value = child.getAttribute('value') != null ? child.getAttribute('value') : child.textContent;
          o.textContent = child.textContent;
          if (child.hasAttribute('selected')) o.selected = true;
          if (child.hasAttribute('disabled')) o.disabled = true;
          o._light = child; // the source option, for its data-*
          dst.appendChild(o);
        } else if (tag === 'OPTGROUP') {
          const g = document.createElement('optgroup');
          g.label = child.getAttribute('label') || '';
          if (child.hasAttribute('disabled')) g.disabled = true;
          copy(child, g);
          dst.appendChild(g);
        }
      }
    };
    copy(this, select);
    this._syncState();
    this._syncFormValue();
  }

  _syncState() {
    this._select.disabled = this.hasAttribute('disabled');
    const label = this.getAttribute('label');
    if (label) this._select.title = label; else this._select.removeAttribute('title');
  }

  // A reset of the form: back to the option the markup marks `selected`,
  // or to the first one. The options are read again from the markup, which
  // is where that is written.
  formResetCallback() {
    this.refresh();
  }

  // Form participation only with a name (a nameless select is not a field).
  _syncFormValue() {
    if (!this._internals) return;
    // Always handed over: the browser reads the `name` when the form is
    // sent, and sends nothing without one — as with a native control, a
    // name set, changed or removed later needs nothing from here.
    this._internals.setFormValue(this.value);
  }

  get value() { return this._select ? this._select.value : ''; }
  set value(v) {
    if (!this._select) return;
    this._select.value = v == null ? '' : String(v);
    this._syncFormValue();
  }

  // The chosen option's source element (for its data-*), or null.
  _chosenLightOption() {
    const o = this._select && this._select.selectedOptions[0];
    return o ? (o._light || null) : null;
  }

  // The closure-btn contract: data-* of the element, the chosen option's data-*
  // on top (the option wins), and the value under `name` (or "value").
  getBtnData() {
    const section = this.getAttribute('section') || '';
    const fields = {};
    for (const attr of this.attributes) {
      if (attr.name.startsWith('data-')) fields[attr.name.slice(5)] = attr.value;
    }
    const opt = this._chosenLightOption();
    if (opt) {
      for (const attr of opt.attributes) {
        if (attr.name.startsWith('data-')) fields[attr.name.slice(5)] = attr.value;
      }
    }
    fields[this.getAttribute('name') || 'value'] = this.value;
    const sections = {};
    sections[section] = fields;
    return {
      ctRole: this.getAttribute('ct-role') || '',
      closureTemplate: this.getAttribute('closure-template') || '',
      sections: sections
    };
  }

  // The change is the click: free url → hidden-form submit; otherwise the
  // routed event, as <closure-btn>._dispatch() does.
  _onChange() {
    this._syncFormValue();
    // let the page (and the closure's dirty tracking) see a plain change too
    this.dispatchEvent(new Event('change', { bubbles: true }));
    if (this.hasAttribute('disabled')) return;
    if (this.hasAttribute('free')) {
      const url = this.getAttribute('url') || '';
      closureFreeSubmit(this, url, 'post');
      return;
    }
    const eventName = this.getAttribute('event') || 'btn-action';
    const targetId = this.getAttribute('target-id') || '';
    const dest = targetId ? document.getElementById(targetId) : this;
    if (dest) {
      dest.dispatchEvent(new CustomEvent(eventName, { bubbles: true, detail: { source: this } }));
    }
  }
}

if (!customElements.get('closure-select')) customElements.define('closure-select', ClosureSelect);


class ClosureLightbox extends HTMLElement {
  static _styleId = 'closure-lightbox-default-style';
  static _style = [
    'closure-lightbox { display: contents; }',
    'closure-lightbox dialog:not([open]) { display: none; }',
    'closure-lightbox dialog[open] { border: 1px solid var(--border, #e5e7eb); border-radius: var(--radius, 8px); padding: 0; min-width: 320px; max-width: 90vw; max-height: 90vh; box-shadow: 0 8px 32px rgba(0,0,0,0.18); overflow: hidden; display: flex; flex-direction: column; }',
    'closure-lightbox dialog::backdrop { background: rgba(0,0,0,0.4); }',
    'closure-lightbox .lb-header { display: flex; align-items: center; padding: 12px 16px; border-bottom: 1px solid var(--border, #e5e7eb); background: var(--bg, #f9fafb); }',
    'closure-lightbox .lb-title { flex: 1; font-weight: 700; font-size: 15px; font-family: var(--font, sans-serif); color: var(--text, #111827); }',
    'closure-lightbox .lb-close { border: none; background: none; font-size: 20px; cursor: pointer; color: var(--text-muted, #6b7280); padding: 0 0 0 12px; line-height: 1; }',
    'closure-lightbox .lb-close:hover { color: var(--red, #dc2626); }',
    'closure-lightbox .lb-body { flex: 1; overflow: auto; padding: 16px; font-family: var(--font, sans-serif); font-size: 14px; color: var(--text, #111827); }',
    'closure-lightbox .lb-footer { display: flex; gap: 8px; justify-content: flex-end; padding: 10px 16px; border-top: 1px solid var(--border, #e5e7eb); background: var(--bg, #f9fafb); }',
  ].join('\n');

  static get observedAttributes() { return ['title']; }

  attributeChangedCallback(attr, _, val) {
    if (attr === 'title' && this._titleEl) {
      this._titleEl.textContent = val || '';
    }
  }

  connectedCallback() {
    if (this._initialized) {
      // Reconnect: disconnect dropped the tag subscription — take it again
      if (this._domReady) this._subscribeToClosure();
      return;
    }
    this._initialized = true;
    if (!document.getElementById(ClosureLightbox._styleId)) {
      var s = document.createElement('style');
      s.id = ClosureLightbox._styleId;
      s.textContent = ClosureLightbox._style;
      document.head.appendChild(s);
    }

    this._action = 'close';
    this._dlg = document.createElement('dialog');

    // Header
    var header = document.createElement('div');
    header.className = 'lb-header';
    this._titleEl = document.createElement('span');
    this._titleEl.className = 'lb-title';
    this._titleEl.textContent = this.getAttribute('title') || '';
    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'lb-close';
    closeBtn.textContent = '\u00d7';
    var self = this;
    closeBtn.addEventListener('click', function() { self.close('close'); });
    header.appendChild(this._titleEl);
    header.appendChild(closeBtn);

    // Body
    this._body = document.createElement('div');
    this._body.className = 'lb-body';

    // Footer
    this._footer = document.createElement('div');
    this._footer.className = 'lb-footer';
    this._footer.style.display = 'none';

    this._dlg.appendChild(header);
    this._dlg.appendChild(this._body);
    this._dlg.appendChild(this._footer);

    // Escape key
    this._dlg.addEventListener('cancel', function(e) {
      e.preventDefault();
      self.close('cancel');
    });
    // A close that did not come through close() — the browser's own: a
    // <form method="dialog"> in the content, close() called on the dialog —
    // ends the opening too: the automatic close that was pending is not for
    // the next one. The event may come late (a browser may hold it until
    // its next frame), so the same is looked at when the dialog is opened
    // (_showDialog).
    this._dlg.addEventListener('close', function() { self._dropStaleDelay(); });

    // Defer: move closure into body, build dialog, subscribe
    var init = function() { self._initDom(); };
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init, { once: true });
    } else {
      closureDefer(self, init);
    }
  }

  // Moves the closure into the body and attaches the dialog. Deferred on
  // connect, but open() and whatever loads content (_beforeContent) force
  // it synchronously, so showModal() never runs on a detached dialog and
  // the content goes through the closure.
  _initDom() {
    // _dlg only exists after connectedCallback built it; the flag is set
    // last so a premature call doesn't poison the later deferred init
    if (this._domReady || !this._dlg) return;
    var closure = this.querySelector('target-closure');
    if (closure) {
      this._body.appendChild(closure);
      this._closure = closure;
    }
    this.innerHTML = '';
    this.appendChild(this._dlg);
    this._domReady = true;
    // Subscribe after everything is in the DOM
    var self = this;
    closureDefer(self, function() { self._subscribeToClosure(); });
  }

  _subscribeToClosure() {
    if (!this._closure || !this._closure.subscribeTag) return;
    // once, and only in the page: out of it the reconnect subscribes
    if (this._closure.unsubscribeTag) this._closure.unsubscribeTag('lightbox-response-item', this);
    if (!this.isConnected) return;
    this._closure.subscribeTag('lightbox-response-item', this);
  }

  disconnectedCallback() {
    // Defensive lifecycle cleanup: drop our tag subscription on removal. Today
    // the closure is our own inner one and dies with us (no real leak), but
    // unsubscribing keeps subscribe/unsubscribe symmetric and is robust if the
    // lightbox is ever pointed at a longer-lived (e.g. page-level) closure.
    if (this._closure && this._closure.unsubscribeTag) {
      this._closure.unsubscribeTag('lightbox-response-item', this);
    }
    this._clearDelay();
  }

  onClosureTag(tag, el) {
    if (tag !== 'lightbox-response-item') return;
    var type = el.getAttribute('type') || '';
    
    var self = this;

    // Process attributes directly — no type needed for simple cases
    if (el.hasAttribute('title')) {
      this._titleEl.textContent = el.getAttribute('title');
    }
    if (el.hasAttribute('title-html')) {
      this._titleEl.innerHTML = el.getAttribute('title-html');
    }

    switch (type) {
    case 'open':
      this._initDom();
      this._showDialog();
      break;
    case 'close':
      this.close(el.getAttribute('action') || 'server');
      break;
    case 'delay':
      var ms = parseInt(el.getAttribute('ms') || '0', 10);
      // One pending auto-close at most: a new delay replaces the one
      // before, and close() / disconnect cancel it, so a timer left by an
      // opening that is over can't close the next one.
      this._clearDelay();
      if (ms > 0) {
        this._delayTimer = setTimeout(function() {
          self._delayTimer = null;
          self.close('timeout');
        }, ms);
        // armed for the opening that is on show, or for the next one
        this._delayOpening = !!this._dlg.open;
      }
      break;
    }
  }

  _clearDelay() {
    if (this._delayTimer) {
      clearTimeout(this._delayTimer);
      this._delayTimer = null;
    }
    this._delayOpening = false;
  }

  // An automatic close that is still pending with the dialog closed, after
  // an opening it belonged to (_delayOpening), is left over from that
  // opening: close() cancels it, so the dialog was closed by the browser
  // itself. It is not for the next opening.
  _dropStaleDelay() {
    if (this._delayTimer && this._delayOpening && !this._dlg.open) this._clearDelay();
  }

  // Opens the dialog, when it is not open. showModal() on an open dialog
  // throws InvalidStateError: a double click on a button that opens it
  // would crash the main thread.
  _showDialog() {
    if (this._dlg.open) return;
    this._dropStaleDelay();
    this._dlg.showModal();
    // the automatic close that is pending is of this opening
    if (this._delayTimer) this._delayOpening = true;
  }

  // Before the lightbox writes new content. It is started and listening to
  // the <lightbox-response-item> of its closure: that subscription is put
  // off when the lightbox starts, and content shown before it — in the
  // script that made the lightbox — would lose its title, its delay or its
  // close. And the automatic close that was pending belonged to the content
  // that is leaving: the new one arms its own, if it brings one.
  _beforeContent() {
    this._initDom();
    this._subscribeToClosure();
    this._clearDelay();
  }

  open(opts) {
    opts = opts || {};
    this._initDom();
    this._action = 'close';
    if (opts.title) this._titleEl.textContent = opts.title;
    if (opts.content) {
      // the automatic close that was pending belonged to the content that
      // is leaving, as in setContent()
      this._clearDelay();
      if (this._closure) this._closure.innerHTML = opts.content;
      else this._body.innerHTML = opts.content;
    }
    if (opts.buttons) this._buildButtons(opts.buttons);
    else this._footer.style.display = 'none';
    this._showDialog();
  }

  close(action) {
    // Asked for by the content that is being loaded (_present)
    if (this._presenting) this._closeAsked = true;
    this._clearDelay();
    this._action = action || 'close';
    // Native dialog.close() on an already-closed dialog is a spec no-op (not a
    // throw), but bail anyway so a double-click on Cancel doesn't fire a second
    // spurious lb-close. Symmetric with the guarded showModal() calls.
    if (!this._dlg || !this._dlg.open) return;
    this._dlg.close();
    this.dispatchEvent(new CustomEvent('lb-close', {
      detail: { action: this._action },
      bubbles: false,
    }));
  }

  showResponse(html) {
    
    var e = new CustomEvent('lb-response', {
      detail: { html: html },
      bubbles: false,
      cancelable: true,
    });
    if (this.dispatchEvent(e)) {
      this._present(html);
      return true;
    }
    return false; // a listener cancelled lb-response — modal not opened
  }

  // Loads the content and shows the dialog. The content may ask to close
  // the lightbox while it is loaded (a <lightbox-response-item type="close">,
  // a close-lightbox directive): then the dialog is not opened — it would
  // close and open again, or open for the first time, on a response that
  // said to close.
  _present(html) {
    this._beforeContent();
    var outer = this._closeAsked; // of a response this one is shown from
    this._closeAsked = false;
    this._presenting = (this._presenting || 0) + 1;
    var asked;
    try {
      if (this._closure) this._closure.loadContent(html);
      else this._body.innerHTML = html;
    } finally {
      this._presenting--;
      asked = this._closeAsked;
      this._closeAsked = outer;
    }
    if (!asked) this._showDialog();
  }

  showError(html) {
    var e = new CustomEvent('lb-error', {
      detail: { html: html },
      bubbles: false,
      cancelable: true,
    });
    if (this.dispatchEvent(e)) {
      this._present(html);
      return true;
    }
    return false; // a listener cancelled lb-error — modal not opened
  }

  setContent(html) {
    this._beforeContent();
    if (this._closure) this._closure.loadContent(html);
    else this._body.innerHTML = html;
  }

  setTitle(html) {
    this._titleEl.innerHTML = html;
  }

  _buildButtons(buttons) {
    this._footer.innerHTML = '';
    this._footer.style.display = 'flex';
    var self = this;
    buttons.forEach(function(b) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = b.label || '';
      btn.style.cssText = 'padding:6px 16px;border:1px solid var(--border,#e5e7eb);border-radius:4px;cursor:pointer;font-family:var(--font,sans-serif);font-size:13px;';
      if (b.primary) btn.style.cssText += 'background:var(--primary,#4f46e5);color:#fff;border-color:var(--primary,#4f46e5);';
      btn.addEventListener('click', function() { self.close(b.action || b.label.toLowerCase()); });
      self._footer.appendChild(btn);
    });
  }

  // msg is plain text — escape it so caller data can't inject markup
  static _escapeMsg(msg) {
    var d = document.createElement('div');
    d.textContent = String(msg);
    return d.innerHTML;
  }

  static MsgAlert(msg, title) {
    var lb = document.createElement('closure-lightbox');
    document.body.appendChild(lb);
    lb.open({
      title: title || 'Alert',
      content: '<p>' + ClosureLightbox._escapeMsg(msg) + '</p>',
      buttons: [{ label: 'OK', action: 'ok', primary: true }],
    });
    lb.addEventListener('lb-close', function() { lb.remove(); }, { once: true });
    return lb;
  }

  static MsgConfirm(msg, title) {
    return new Promise(function(resolve) {
      var lb = document.createElement('closure-lightbox');
      document.body.appendChild(lb);
      lb.open({
        title: title || 'Confirm',
        content: '<p>' + ClosureLightbox._escapeMsg(msg) + '</p>',
        buttons: [
          { label: 'Cancel', action: 'cancel' },
          { label: 'OK', action: 'ok', primary: true },
        ],
      });
      lb.addEventListener('lb-close', function(e) {
        resolve(e.detail.action === 'ok');
        lb.remove();
      }, { once: true });
    });
  }
}

customElements.define('closure-lightbox', ClosureLightbox);


class ClosureLazyIframe extends HTMLElement {
  static _style = [
    ':host { display: flex; flex-direction: column; border: 1px solid var(--border, #e5e7eb); border-radius: var(--radius, 8px); overflow: hidden; background: var(--bg, #f9fafb); font-family: var(--font, sans-serif); }',
    '.lzi-header { display: flex; align-items: center; padding: 8px 12px; cursor: pointer; user-select: none; }',
    '.lzi-label { flex: 1; font-weight: 600; font-size: 14px; color: var(--text, #111827); }',
    '.lzi-toggle { border: none; background: none; cursor: pointer; font-size: 14px; color: var(--text-muted, #6b7280); padding: 0 0 0 12px; line-height: 1; }',
    '.lzi-toggle:hover { color: var(--text, #111827); }',
    '.lzi-body { display: none; position: relative; flex: 1 1 auto; height: var(--lazy-iframe-height, 320px); border-top: 1px solid var(--border, #e5e7eb); background: var(--lazy-iframe-bg, #fff); }',
    ':host([expanded]) .lzi-body { display: block; }',
    'iframe { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; display: block; }',
    '.lzi-ph { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; overflow: auto; color: var(--text-muted, #6b7280); font-size: 13px; }',
  ].join('\n');

  // host attributes copied verbatim to the iframe at creation time
  static _passthrough = ['name', 'allow', 'sandbox', 'referrerpolicy', 'allowfullscreen'];

  static _seq = 0; // for generated frame names in post mode

  static get observedAttributes() { return ['label', 'src', 'expanded']; }

  // ---
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    var style = document.createElement('style');
    style.textContent = ClosureLazyIframe._style;

    var header = document.createElement('div');
    header.className = 'lzi-header';
    this._labelEl = document.createElement('span');
    this._labelEl.className = 'lzi-label';
    this._toggleBtn = document.createElement('button');
    this._toggleBtn.type = 'button';
    this._toggleBtn.className = 'lzi-toggle';
    header.appendChild(this._labelEl);
    header.appendChild(this._toggleBtn);

    this._body = document.createElement('div');
    this._body.className = 'lzi-body';
    this._ph = document.createElement('div');
    this._ph.className = 'lzi-ph';
    var slot = document.createElement('slot');
    slot.textContent = 'Loading…'; // fallback when there are no light children
    this._ph.appendChild(slot);
    this._body.appendChild(this._ph);

    this.shadowRoot.appendChild(style);
    this.shadowRoot.appendChild(header);
    this.shadowRoot.appendChild(this._body);

    this._iframe = null;
    var self = this;
    // the button click bubbles up to the header, one handler covers both
    header.addEventListener('click', function() { self.toggle(); });
    this._syncHeader();
  }

  attributeChangedCallback(attr, oldVal, val) {
    switch (attr) {
    case 'label':
      this._labelEl.textContent = val || '';
      break;
    case 'src':
      // write-through once the frame exists; before that the attribute
      // is simply what the first expand will load
      if (this._iframe && val) this._navigateFrame(val);
      break;
    case 'expanded':
      if (oldVal === val) return; // e.g. expand() while already expanded
      this._syncHeader();
      var expanded = val !== null;
      // state change first, lazy load second — a lzi-toggle listener can
      // still cancel the lzi-load that follows
      this.dispatchEvent(new CustomEvent('lzi-toggle', {
        detail: { expanded: expanded },
        bubbles: false,
      }));
      if (expanded && !this._iframe) this._load();
      break;
    }
  }

  _syncHeader() {
    var open = this.hasAttribute('expanded');
    this._toggleBtn.textContent = open ? '▾' : '▸';
    this._toggleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    this._toggleBtn.setAttribute('aria-label', open ? 'Collapse' : 'Expand');
  }

  _load() {
    var src = this.getAttribute('src');
    if (!src) return;
    var e = new CustomEvent('lzi-load', {
      detail: { src: src },
      bubbles: false,
      cancelable: true,
    });
    if (!this.dispatchEvent(e)) return; // cancelled — the next expand retries

    var f = document.createElement('iframe');
    if (this.hasAttribute('iframe-title')) {
      f.title = this.getAttribute('iframe-title');
    }
    var self = this;
    ClosureLazyIframe._passthrough.forEach(function(a) {
      if (self.hasAttribute(a)) f.setAttribute(a, self.getAttribute(a));
    });
    f.addEventListener('load', function() {
      // In post mode the frame is inserted src-less, so its initial
      // about:blank commit also fires `load` — ignore it (about:blank is
      // always same-origin readable; a real cross-origin response throws
      // on the access and is treated as loaded)
      try {
        if (f.contentWindow.location.href === 'about:blank') return;
      } catch (e) { /* cross-origin: a real document loaded */ }
      self._ph.style.display = 'none';
      self.dispatchEvent(new CustomEvent('lzi-loaded', {
        // f.src is empty in post mode — report the requested url instead
        detail: { src: f.src || self._loadedUrl || '' },
        bubbles: false,
      }));
    });
    this._iframe = f;
    if (this._viaForm()) {
      // Form loads submit INTO the frame: it must be named and connected
      // before the submit
      if (!f.name) f.name = 'lzi-frame-' + (++ClosureLazyIframe._seq);
      this._body.appendChild(f);
      this._navigateFrame(src);
    } else {
      // fieldless GET: assign src before insertion — no about:blank phase
      this._navigateFrame(src);
      this._body.appendChild(f);
    }
  }

  _isPost() {
    return this.hasAttribute('post') ||
      (this.getAttribute('method') || '').toLowerCase() === 'post';
  }

  _hasFields() {
    return Array.prototype.some.call(this.attributes, function(a) {
      return a.name.indexOf('data-') === 0;
    });
  }

  // With fields (data-*) — or with `post` — loading always goes through the
  // shared hidden form submitted INTO the named frame, with whichever
  // method applies (GET: fields → the frame url's query; POST: fields →
  // body). A fieldless GET is a plain src assignment.
  _viaForm() {
    return this._isPost() || this._hasFields();
  }

  _navigateFrame(url) {
    this._loadedUrl = url;
    if (this._viaForm()) {
      closureFreeSubmit(this, url, this._isPost() ? 'post' : 'get',
        { target: this._iframe.name });
    } else {
      this._iframe.src = url;
    }
  }

  get expanded() { return this.hasAttribute('expanded'); }
  get loaded() { return !!this._iframe; }
  get iframe() { return this._iframe; }

  expand() { this.setAttribute('expanded', ''); }
  collapse() { this.removeAttribute('expanded'); }
  toggle() {
    if (this.expanded) this.collapse();
    else this.expand();
  }

  unload() {
    this.collapse();
    if (!this._iframe) return;
    this._iframe.remove();
    this._iframe = null;
    this._ph.style.display = ''; // placeholder returns for the reload
  }
}

customElements.define('closure-lazy-iframe', ClosureLazyIframe);


class ClosureDashboard extends HTMLElement {
  static _styleId = 'closure-dashboard-default-style';
  static _style = [
    'closure-dashboard { display: flex; flex-direction: column; height: var(--dash-height, 100dvh); overflow: hidden; background: var(--dash-bg, #fff); font-family: var(--font, sans-serif); }',
    'closure-dashboard .dsh-bar { display: flex; align-items: center; gap: 10px; height: var(--dash-header-height, 48px); padding: 0 12px; flex: none; position: relative; background: var(--dash-header-bg, var(--bg, #f9fafb)); border-bottom: 1px solid var(--border, #e5e7eb); }',
    'closure-dashboard .dsh-burger { border: none; background: none; cursor: pointer; font-size: 18px; line-height: 1; padding: 4px 6px; color: var(--text-muted, #6b7280); border-radius: var(--radius, 8px); }',
    'closure-dashboard .dsh-burger:hover { color: var(--text, #111827); background: rgba(0,0,0,0.06); }',
    'closure-dashboard .dsh-title { display: flex; align-items: center; gap: 8px; font-weight: 700; font-size: 15px; color: var(--text, #111827); text-decoration: none; }',
    'closure-dashboard a.dsh-title:hover { color: var(--primary, #4f46e5); }',
    'closure-dashboard .dsh-logo { display: block; height: var(--dash-logo-height, 24px); }',
    'closure-dashboard[title-align="center"] .dsh-title { position: absolute; left: 50%; transform: translateX(-50%); }',
    'closure-dashboard dash-header { margin-left: auto; display: flex; align-items: center; gap: 10px; }',
    'closure-dashboard .dsh-row { flex: 1; display: flex; min-height: 0; position: relative; }',
    'closure-dashboard dash-nav { width: var(--dash-nav-width, 220px); flex: none; overflow: auto; padding: 8px; display: flex; flex-direction: column; gap: 2px; background: var(--dash-nav-bg, var(--bg, #f9fafb)); border-right: 1px solid var(--border, #e5e7eb); box-sizing: border-box; }',
    'closure-dashboard[collapsed] dash-nav { display: none; }',
    'closure-dashboard dash-client { flex: 1; min-width: 0; overflow: auto; display: block; padding: var(--dash-client-padding, 16px); font-size: 14px; color: var(--text, #111827); }',
    'closure-dashboard dash-nav-item { display: flex; align-items: center; gap: 8px; padding: 8px 10px; border-radius: var(--radius, 8px); cursor: pointer; user-select: none; font-size: 14px; color: var(--text, #111827); }',
    'closure-dashboard dash-nav-item:hover { background: rgba(0,0,0,0.06); }',
    'closure-dashboard dash-nav-item[selected] { background: var(--dash-selected-bg, var(--primary, #4f46e5)); color: var(--dash-selected-text, #fff); }',
    'closure-dashboard dash-nav-item[badge]::after { content: attr(badge); margin-left: auto; font-size: 11px; line-height: 1; padding: 3px 7px; border-radius: 999px; background: var(--primary, #4f46e5); color: #fff; }',
    'closure-dashboard dash-nav-item[selected][badge]::after { background: rgba(255,255,255,0.25); }',
    'closure-dashboard dash-nav-group { display: block; margin-top: 8px; }',
    'closure-dashboard dash-nav-group::before { content: attr(label); display: block; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-muted, #6b7280); padding: 6px 10px 4px; cursor: pointer; }',
    'closure-dashboard dash-nav-group[collapsed] > * { display: none; }',
    'closure-dashboard dash-nav hr { border: none; border-top: 1px solid var(--border, #e5e7eb); margin: 8px 4px; width: auto; }',
    'closure-dashboard dash-nav form { display: block; padding: 4px 2px; }',
    'closure-dashboard dash-nav input { width: 100%; box-sizing: border-box; padding: 6px 8px; border: 1px solid var(--border, #e5e7eb); border-radius: var(--radius, 8px); font-family: var(--font, sans-serif); font-size: 13px; }',
    'closure-dashboard dash-panel { display: none; }',
    'closure-dashboard dash-panel[active] { display: block; }',
    'closure-dashboard .dsh-fetch-notice { color: var(--text-muted, #6b7280); font-size: 13px; padding: 24px; text-align: center; }',
    'closure-dashboard .dsh-scrim { display: none; }',
    '@media (max-width: 880px) {',
    '  closure-dashboard dash-nav { position: absolute; top: 0; bottom: 0; left: 0; z-index: 20; box-shadow: 4px 0 16px rgba(0,0,0,0.15); }',
    '  closure-dashboard:not([collapsed]) .dsh-scrim { display: block; position: absolute; inset: 0; z-index: 10; background: rgba(0,0,0,0.3); }',
    '}',
  ].join('\n');

  static get observedAttributes() { return ['label', 'collapsed']; }

  attributeChangedCallback(attr, oldVal, val) {
    if (attr === 'label') {
      if (this._labelEl) this._labelEl.textContent = val || '';
    } else if (attr === 'collapsed') {
      if (oldVal === val) return;
      if (this._burger) {
        this._burger.setAttribute('aria-expanded', val === null ? 'true' : 'false');
      }
      if (this._domReady) {
        this.dispatchEvent(new CustomEvent('dash-toggle', {
          detail: { collapsed: val !== null },
          bubbles: false,
        }));
      }
    }
  }

  connectedCallback() {
    if (this._initialized) {
      // Back in the page without having started: it starts now
      if (this._startOwed) { this._startOwed = false; this._deferStart(); return; }
      // Reconnect: listen again to the signals dropped on disconnect
      (this._docListeners || []).forEach(function(l) { document.addEventListener(l.ev, l.fn); });
      return;
    }
    this._initialized = true;
    if (!document.getElementById(ClosureDashboard._styleId)) {
      var s = document.createElement('style');
      s.id = ClosureDashboard._styleId;
      s.textContent = ClosureDashboard._style;
      document.head.appendChild(s);
    }
    this._deferStart();
  }

  // The start is put off: to the end of the load of the page, or to the
  // next frame. A dashboard that is out of the page by then does not start
  // there — it would ask for its content with nowhere to show it — and
  // starts when it comes back (connectedCallback).
  _deferStart() {
    var self = this;
    var init = function() {
      if (!self.isConnected) { self._startOwed = true; return; }
      self._initDom();
    };
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init, { once: true });
    } else {
      closureDefer(self, init);
    }
  }

  disconnectedCallback() {
    // A dashboard out of the page obeys no signal (activate-on, dash-select)
    (this._docListeners || []).forEach(function(l) { document.removeEventListener(l.ev, l.fn); });
  }

  // A listener on document, kept so disconnect can drop it and a reconnect
  // put it back. A dashboard built while out of the page starts listening
  // when it comes back
  _listenDocument(ev, fn) {
    if (!this._docListeners) this._docListeners = [];
    this._docListeners.push({ ev: ev, fn: fn });
    if (this.isConnected) document.addEventListener(ev, fn);
  }

  _initDom() {
    if (this._domReady) return;
    var self = this;

    var navEl = this.querySelector('dash-nav');
    var clientEl = this.querySelector('dash-client');
    var headerEl = this.querySelector('dash-header');

    // Header bar: hamburger + title + free tools
    var bar = document.createElement('div');
    bar.className = 'dsh-bar';
    this._burger = document.createElement('button');
    this._burger.type = 'button';
    this._burger.className = 'dsh-burger';
    this._burger.textContent = '☰';
    this._burger.setAttribute('aria-label', 'Toggle navigation');
    this._burger.addEventListener('click', function() { self.toggle(); });
    bar.appendChild(this._burger);
    var logoHref = this.getAttribute('logo-href');
    this._titleEl = document.createElement(logoHref ? 'a' : 'span');
    this._titleEl.className = 'dsh-title';
    if (logoHref) this._titleEl.href = logoHref;
    var logoSrc = this.getAttribute('logo-src');
    if (logoSrc) {
      var logo = document.createElement('img');
      logo.className = 'dsh-logo';
      logo.src = logoSrc;
      logo.alt = this.getAttribute('label') || '';
      this._titleEl.appendChild(logo);
    }
    this._labelEl = document.createElement('span');
    this._labelEl.textContent = this.getAttribute('label') || '';
    this._titleEl.appendChild(this._labelEl);
    bar.appendChild(this._titleEl);
    if (headerEl) bar.appendChild(headerEl);

    // Content row: nav + scrim + client
    var row = document.createElement('div');
    row.className = 'dsh-row';
    this._nav = navEl;
    if (navEl) row.appendChild(navEl);
    var scrim = document.createElement('div');
    scrim.className = 'dsh-scrim';
    scrim.addEventListener('click', function() { self.collapse(); });
    row.appendChild(scrim);
    if (!clientEl) {
      clientEl = document.createElement('dash-client');
    }
    row.appendChild(clientEl);
    this._client = clientEl;

    // Declarative failure markup (grid vocabulary), most specific wins:
    // a direct <on-fetch-error> child of each <dash-panel> (per-section UI),
    // then one of <dash-client> (shell-wide). Captured and REMOVED at init —
    // so a panel holding only its error template still counts as empty
    // (and fetches), and later content replacements can't destroy them.
    var self0 = this;
    var extractOfe = function(parent) {
      var found = null;
      Array.prototype.forEach.call(parent.children, function(c) {
        if (!found && c.tagName === 'ON-FETCH-ERROR') found = c;
      });
      if (!found) return null;
      var html = found.innerHTML;
      found.remove();
      return html;
    };
    Array.prototype.forEach.call(clientEl.children, function(c) {
      if (c.tagName !== 'DASH-PANEL') return;
      c._dshOnFetchErrorHTML = extractOfe(c);
    });
    this._onFetchErrorHTML = extractOfe(clientEl);

    // Default region: gather the client's non-panel children
    this._region = document.createElement('div');
    this._region.className = 'dsh-region';
    var kids = Array.prototype.slice.call(clientEl.childNodes);
    clientEl.insertBefore(this._region, clientEl.firstChild);
    kids.forEach(function(n) {
      if (n.nodeType === 1 && n.tagName === 'DASH-PANEL') return;
      self._region.appendChild(n);
    });

    // Rebuild the host: bar + row (drop stray text nodes, keep panels via clientEl)
    this.innerHTML = '';
    this.appendChild(bar);
    this.appendChild(row);

    // Nav interaction: click + keyboard delegation
    if (navEl) {
      navEl.addEventListener('click', function(e) { self._onNavClick(e); });
      navEl.addEventListener('keydown', function(e) {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        var item = e.target.closest && e.target.closest('dash-nav-item');
        if (item) { e.preventDefault(); self._activate(item); }
      });
      this._items().forEach(function(item) {
        if (!item.hasAttribute('tabindex')) item.setAttribute('tabindex', '0');
        var ev = item.getAttribute('activate-on');
        if (ev) {
          self._listenDocument(ev, function() { self._activate(item); });
        }
        // closure-btn contract by duck typing: any btn-action source with a
        // getBtnData() is a valid closure button (see target-closure)
        item.getBtnData = function() {
          var section = item.getAttribute('section') || '';
          var fields = {};
          Array.prototype.forEach.call(item.attributes, function(a) {
            if (a.name.indexOf('data-') === 0) fields[a.name.slice(5)] = a.value;
          });
          var sections = {};
          sections[section] = fields;
          return {
            ctRole: item.getAttribute('ct-role') || '',
            closureTemplate: item.getAttribute('closure-template') || '',
            sections: sections,
          };
        };
      });
    }

    // Well-known signal: <signal-event name="dash-select" data-item="x">
    this._listenDocument('dash-select', function(e) {
      if (e.detail && e.detail.item) self.select(e.detail.item);
    });

    // Narrow screens start collapsed (set before _domReady: no event)
    this._mq = window.matchMedia('(max-width: 880px)');
    if (this._mq.matches) this.setAttribute('collapsed', '');
    this._burger.setAttribute('aria-expanded', this.hasAttribute('collapsed') ? 'false' : 'true');

    this._domReady = true;

    // Panels / region that carry server-rendered markup content start as
    // "loaded": they are neither refetched on load nor on first activation
    this._panels().forEach(function(p) {
      if (self._hasContent(p)) p._dshLoaded = true;
    });
    if (this._hasContent(this._region)) this._region._dshLoaded = true;

    // Apply the initial selection; its url is fetched only when the target
    // is empty (or the item asks for `refresh`)
    var initial = navEl && navEl.querySelector('dash-nav-item[selected]');
    if (initial) {
      var panel = this._applyPlace(initial);
      var url = initial.getAttribute('url');
      // not a `free` item either: its url is where a form goes, not
      // something to paint
      if (url && !initial.hasAttribute('lazy') && !initial.hasAttribute('free') &&
          !initial.hasAttribute('lightbox') && !initial.hasAttribute('target')) {
        var target = panel || this._region;
        // `refresh` governs the SECOND and later activations only: markup
        // content is fresh by definition at load, never refetched here
        if (!target._dshLoaded) {
          this._fetchInto(url, target, initial.getAttribute('name') || '', panel);
        }
      }
    } else {
      this._showPanel(null);
    }

    // Preload (the opposite of lazy): fetch url+panel items in the
    // background at load, into their still-hidden panels
    this._items().forEach(function(item) {
      if (item === initial || !item.hasAttribute('preload') || item.hasAttribute('free')) return;
      var u = item.getAttribute('url');
      var pn = item.getAttribute('panel');
      if (!u || !pn) return;
      var p = self._ensurePanel(pn);
      if (!p._dshLoaded) self._fetchInto(u, p, item.getAttribute('name') || '', p);
    });

    this._subscribeClosures();
  }

  _items() {
    return this._nav
      ? Array.prototype.slice.call(this._nav.querySelectorAll('dash-nav-item'))
      : [];
  }

  _onNavClick(e) {
    var item = e.target.closest && e.target.closest('dash-nav-item');
    if (item) { this._activate(item); return; }
    var group = e.target.closest && e.target.closest('dash-nav-group');
    // only the group's own box (its ::before label / padding) toggles it
    if (group && e.target === group) {
      if (group.hasAttribute('collapsed')) group.removeAttribute('collapsed');
      else group.setAttribute('collapsed', '');
    }
  }

  // Full activation pipeline (click, select(), signals share this path)
  _activate(item) {
    var name = item.getAttribute('name') || '';
    var url = item.getAttribute('url') || '';
    var href = item.getAttribute('href');
    var self = this;

    if (href) { window.location.href = href; return; }

    // Free mode: the same encapsulated form as <closure-btn free>, via the
    // shared closureFreeSubmit() helper — but nav items default to GET
    if (item.hasAttribute('free')) {
      if (url) closureFreeSubmit(item, url, 'get');
      return;
    }

    var e = new CustomEvent('dash-nav', {
      detail: { name: name, url: url },
      bubbles: false,
      cancelable: true,
    });
    if (!this.dispatchEvent(e)) return;

    // Dialog target: an action, not a place — selection untouched
    if (item.hasAttribute('lightbox')) {
      if (url) this._openLightbox(item, url);
      return;
    }

    var panel = this._applyPlace(item);

    // Routed closure action (inherited closure-btn behavior): fire
    // btn-action at the place's closure (or the explicit target-id) and let
    // the closure/template machinery do the POST + response processing
    if (item.hasAttribute('ct-role') || item.hasAttribute('closure-template')) {
      var destId = item.getAttribute('target-id');
      var dest = destId ? document.getElementById(destId)
        : this._resolveClosure(panel || this._region);
      if (dest) {
        dest.dispatchEvent(new CustomEvent('btn-action', {
          bubbles: true,
          detail: { source: item },
        }));
      }
      if (this._mq && this._mq.matches) this.collapse();
      return;
    }

    if (url) {
      var explicit = item.getAttribute('target');
      if (explicit) {
        var t = (this._client && this._client.querySelector(explicit)) || document.querySelector(explicit);
        if (t) {
          // arbitrary containers aren't seen by the init pass: mark their
          // markup content as "loaded" on first touch, so all later
          // decisions run on _dshLoaded alone
          if (t._dshLoaded === undefined) t._dshLoaded = this._hasContent(t);
          this._fetchInto(url, t, name, null);
        }
      } else if (panel) {
        if (!panel._dshLoaded || item.hasAttribute('refresh')) {
          this._fetchInto(url, panel, name, panel);
        }
      } else {
        this._fetchInto(url, this._region, name, null);
      }
    }

    // Overlay mode: picking an item puts the nav away
    if (this._mq && this._mq.matches) this.collapse();
  }

  // Selection + panel switching, no fetch. Returns the item's panel (or null).
  _applyPlace(item) {
    this._items().forEach(function(i) {
      if (i === item) i.setAttribute('selected', '');
      else i.removeAttribute('selected');
    });
    var panelName = item.getAttribute('panel');
    var panel = panelName ? this._ensurePanel(panelName) : null;
    this._showPanel(panel);
    return panel;
  }

  _hasContent(el) {
    return el.children.length > 0 || (el.textContent || '').trim() !== '';
  }

  // Only DIRECT children of <dash-client> are shell-managed panels, so
  // panel-like content deeper in the tree (or inside loaded fragments)
  // can never collide with the shell's switching.
  _panels() {
    if (!this._client) return [];
    return Array.prototype.filter.call(this._client.children, function(c) {
      return c.tagName === 'DASH-PANEL';
    });
  }

  _ensurePanel(name) {
    var panel = null;
    this._panels().forEach(function(p) {
      if (p.getAttribute('name') === name) panel = p;
    });
    if (!panel) {
      panel = document.createElement('dash-panel');
      panel.setAttribute('name', name);
      this._client.appendChild(panel);
    }
    return panel;
  }

  _showPanel(panel) {
    this._panels().forEach(function(p) {
      var on = (p === panel);
      if (on === p.hasAttribute('active')) return;
      if (on) {
        p.setAttribute('active', '');
        p.dispatchEvent(new CustomEvent('panel-show', { detail: { name: p.getAttribute('name') } }));
      } else {
        p.removeAttribute('active');
        p.dispatchEvent(new CustomEvent('panel-hide', { detail: { name: p.getAttribute('name') } }));
      }
    });
    if (this._region) this._region.style.display = panel ? 'none' : '';
  }

  // Two-arg then(): a throw inside cb (render errors) propagates normally
  // instead of being swallowed and misreported as a fetch failure — only
  // network-level rejections take the error path.
  // `superseded`: tells whether the answer is no longer wanted — then it is
  // dropped, and so is its failure, with no event.
  _fetch(url, cb, onUnhandledFail, superseded) {
    var self = this;
    fetch(url).then(function(r) { return r.text(); }).then(function(html) {
      if (superseded && superseded()) return;
      cb(html);
    }, function(err) {
      if (superseded && superseded()) return;
      var e = new CustomEvent('dash-fetch-error', {
        detail: { url: url, error: err, message: String(err && err.message || err) },
        bubbles: false,
        cancelable: true,
      });
      if (self.dispatchEvent(e)) {
        console.error('closure-dashboard: fetch failed', url, err);
        if (onUnhandledFail) onUnhandledFail(err);
      }
    });
  }

  _fetchInto(url, container, name, panel) {
    var self = this;
    // Never clobber unsaved edits: a dirty closure in the target blocks the
    // automatic (re)fetch. The app can listen, confirm, cleanDirty and
    // re-select if it wants to force it.
    if (this._dirtySkip(container, name, url)) return;
    // The last request for a container is the one that counts: two items
    // that load into the same one, picked one after the other, must leave
    // the content of the second whatever the order of the answers
    var seq = container._dshSeq = (container._dshSeq || 0) + 1;
    this._fetch(url, function(html) {
      // An edit begun while the answer was on its way is kept as well
      if (self._dirtySkip(container, name, url)) return;
      self._renderInto(container, html);
      container._dshLoaded = true;
      self._subscribeClosures();
      if (panel) {
        panel.dispatchEvent(new CustomEvent('panel-loaded', {
          detail: { name: panel.getAttribute('name'), url: url },
        }));
      }
      self.dispatchEvent(new CustomEvent('dash-loaded', {
        detail: { name: name, url: url },
        bubbles: false,
      }));
    }, function() {
      // Unhandled failure: a blank selected panel with console-only feedback
      // strands the user. The decision is purely `_dshLoaded` — markup
      // content was converted into that state at init (or on first touch for
      // `target=` containers), so a never-loaded target (auto-created panel,
      // bare region, a previous failure notice) gets the declarative
      // <on-fetch-error> markup or the built-in notice, while a loaded one
      // is left untouched (house policy: never destroy good state on
      // errors). Still not marked loaded: the next activation retries.
      if (!container._dshLoaded) {
        container.innerHTML = container._dshOnFetchErrorHTML ||
          self._onFetchErrorHTML ||
          '<p class="dsh-fetch-notice">⚠ This section could not be loaded. Select it again to retry.</p>';
      }
    }, function() { return seq !== container._dshSeq; });
  }

  // A dirty closure in the container: nothing is painted over it, and
  // dash-dirty-skip says so. True when that is the case.
  _dirtySkip(container, name, url) {
    var closure = this._resolveClosure(container);
    if (!closure || !closure._isDirty || !closure._isDirty()) return false;
    this.dispatchEvent(new CustomEvent('dash-dirty-skip', {
      detail: { name: name, url: url },
      bubbles: false,
    }));
    return true;
  }

  _resolveClosure(container) {
    var closure = null;
    var wanted = this.getAttribute('closure');
    if (wanted && container === this._region) {
      closure = container.querySelector('target-closure[name="' + wanted + '"]');
    }
    if (!closure) closure = container.querySelector('target-closure');
    return closure;
  }

  // Render through the container's closure when it has one (ladder rung 4).
  // loadContent() runs the response through ClosureResponse.process(), so a
  // <closure-response> document — directives, sections, subscribed tags —
  // is executed, not dumped as markup.
  _renderInto(container, html) {
    var closure = this._resolveClosure(container);
    if (closure && closure.loadContent) closure.loadContent(html);
    else container.innerHTML = html;
  }

  _openLightbox(item, url) {
    var self = this;
    var id = item.getAttribute('lightbox');
    this._fetch(url, function(html) {
      var lb = id ? document.getElementById(id) : null;
      var spawned = false;
      if (!lb) {
        lb = document.createElement('closure-lightbox');
        lb.setAttribute('title', (item.textContent || '').trim());
        document.body.appendChild(lb);
        spawned = true;
        lb.addEventListener('lb-close', function() { lb.remove(); }, { once: true });
      }
      if (!lb.showResponse(html) && spawned) lb.remove();
      else self._subscribeClosures();
    });
  }

  // Subscribe <dashboard-response-item> on every closure in the client area
  _subscribeClosures() {
    if (!this._client) return;
    var self = this;
    var closures = this._client.querySelectorAll('target-closure');
    Array.prototype.forEach.call(closures, function(c) {
      if (c._dshSubscribed || !c.subscribeTag) return;
      c.subscribeTag('dashboard-response-item', self);
      c._dshSubscribed = true;
    });
  }

  onClosureTag(tag, el) {
    if (tag !== 'dashboard-response-item') return;
    if (el.hasAttribute('select')) this.select(el.getAttribute('select'));
    if (el.hasAttribute('badge')) {
      var spec = el.getAttribute('badge');
      var i = spec.indexOf(':');
      if (i > 0) {
        var itemName = spec.slice(0, i);
        var value = spec.slice(i + 1);
        this._items().forEach(function(it) {
          if (it.getAttribute('name') !== itemName) return;
          if (value) it.setAttribute('badge', value);
          else it.removeAttribute('badge');
        });
      }
    }
    if (el.hasAttribute('label')) this.setAttribute('label', el.getAttribute('label'));
    switch (el.getAttribute('type') || '') {
    case 'collapse': this.collapse(); break;
    case 'expand': this.expand(); break;
    }
  }

  select(name) {
    var found = null;
    this._items().forEach(function(i) {
      if (i.getAttribute('name') === name) found = i;
    });
    if (found) this._activate(found);
  }

  get selected() {
    var sel = null;
    this._items().forEach(function(i) {
      if (i.hasAttribute('selected')) sel = i;
    });
    return sel ? (sel.getAttribute('name') || '') : '';
  }

  collapse() { this.setAttribute('collapsed', ''); }
  expand() { this.removeAttribute('collapsed'); }
  toggle() {
    if (this.hasAttribute('collapsed')) this.expand();
    else this.collapse();
  }
}

customElements.define('closure-dashboard', ClosureDashboard);


class ClosureStatusBar extends HTMLElement {
  static _styleId = 'closure-status-bar-label-style';
  static _labelStyle = [
    'closure-status-bar > label {',
    '  flex: 1;',
    '  font-weight: 600;',
    '  font-size: 15px;',
    '  letter-spacing: 0.01em;',
    '  color: var(--text, #111827);',
    '  overflow: hidden;',
    '  text-overflow: ellipsis;',
    '  white-space: nowrap;',
    '  padding: 0 16px;',
    '  border-right: 2px solid var(--border, #e5e7eb);',
    '  align-self: stretch;',
    '  display: flex;',
    '  align-items: center;',
    '}',
    'closure-status-bar > label[center] { justify-content: center; text-align: center; }',
    'closure-status-bar > label[right]  { justify-content: flex-end; text-align: right; }',
    'closure-status-bar > status-msg {',
    '  flex: 1;',
    '  font-size: 14px;',
    '  color: var(--text, #111827);',
    '  padding: 8px 16px;',
    '  border-right: 2px solid var(--border, #e5e7eb);',
    '  align-self: stretch;',
    '  display: flex;',
    '  align-items: center;',
    '}',
    'closure-status-bar > status-msg ul, closure-status-bar > status-msg ol { padding-left: 1.4em; margin: 2px 0; }',
    'closure-status-bar > status-msg li { margin: 2px 0; }',
    'closure-status-bar > status-msg p  { margin: 2px 0; }',
  ].join('\n');

  static _style = [
    ':host {',
    '  display: flex;',
    '  align-items: stretch;',
    '  margin-bottom: 12px;',
    '  background: #f3f4f6;',
    '  border: 1px solid var(--border, #e5e7eb);',
    '  border-radius: 6px;',
    '  overflow: hidden;',
    '  min-height: 40px;',
    '  --form-btn-bg: #e5e7eb;',
    '  --form-btn-color: var(--text, #111827);',
    '  --form-btn-radius: 0;',
    '  --form-btn-padding: 0 16px;',
    '  --form-btn-shadow: none;',
    '  --form-btn-shadow-hover: none;',
    '  --form-btn-min-height: 0;',
    '  --form-btn-font-size: 14px;',
    '  --form-btn-direction: row;',
    '  --form-btn-icon-size: 1.2em;',
    '  --form-btn-host-display: flex;',
    '  --form-btn-height: 100%;',
    '  --form-btn-width: auto;',
    '}',
    ':host([type="primary"]) { background: #e0e7ff; border-color: #4f46e5; --form-btn-bg: #c7d2fe; }',
    ':host([type="info"])    { background: #e0f2fe; border-color: #0284c7; --form-btn-bg: #bae6fd; }',
    ':host([type="success"]) { background: #dcfce7; border-color: #16a34a; --form-btn-bg: #bbf7d0; }',
    ':host([type="warning"]) { background: #fef9c3; border-color: #ca8a04; --form-btn-bg: #fde68a; }',
    ':host([type="danger"])  { background: #fee2e2; border-color: #dc2626; --form-btn-bg: #fecaca; }',
    ':host([type="gray"])    { background: #f3f4f6; border-color: #6b7280; --form-btn-bg: #e5e7eb; }',
    ':host([type="white"])   { background: #ffffff; border-color: #e5e7eb; --form-btn-bg: #f3f4f6; }',
    ':host([type="default"]) { background: #f3f4f6; border-color: #d1d5db; --form-btn-bg: #e5e7eb; }',
  ].join('\n');

  connectedCallback() {
    if (!document.getElementById(ClosureStatusBar._styleId)) {
      var s = document.createElement('style');
      s.id = ClosureStatusBar._styleId;
      s.textContent = ClosureStatusBar._labelStyle;
      document.head.appendChild(s);
    }
    // attachShadow throws on a second connect (DOM re-parenting)
    if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
    this._render();
  }

  static get observedAttributes() { return ['type']; }

  attributeChangedCallback() {
    if (this.shadowRoot) this._render();
  }

  // ---
  _render() {
    const style = document.createElement('style');
    style.textContent = ClosureStatusBar._style;
    const slot = document.createElement('slot');
    this.shadowRoot.innerHTML = '';
    this.shadowRoot.appendChild(style);
    this.shadowRoot.appendChild(slot);
  }
}

customElements.define('closure-status-bar', ClosureStatusBar);


class StatusMsg extends HTMLElement {
  connectedCallback() {
    // attachShadow throws on a second connect (DOM re-parenting)
    if (this.shadowRoot) return;
    this.attachShadow({ mode: 'open' });
    const style = document.createElement('style');
    style.textContent = [
      ':host {',
      '  display: contents;',
      '}',
      '::slotted(ul), ::slotted(ol) { padding-left: 1.2em; margin: 4px 0; }',
      '::slotted(p) { margin: 2px 0; }',
    ].join('\n');
    const slot = document.createElement('slot');
    this.shadowRoot.appendChild(style);
    this.shadowRoot.appendChild(slot);
  }
}

customElements.define('status-msg', StatusMsg);


class StatusPart extends HTMLElement {
  static _styleId = 'status-part-style';
  static _style = [
    'status-part {',
    '  flex: 1;',
    '  display: flex;',
    '  align-items: center;',
    '  padding: 0 12px;',
    '  overflow: hidden;',
    '  align-self: stretch;',
    '}',
    'status-part[border] { border-right: 2px solid var(--border, #e5e7eb); }',
    'status-part[center] { justify-content: center; }',
    'status-part[right] { justify-content: flex-end; }',
    // layout="stack"
    'status-part[layout="stack"] { flex-direction: column; justify-content: center; gap: 2px; }',
    // layout="grid"
    'status-part[layout="grid"] { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; align-content: center; }',
    // layout="flow"
    'status-part[layout="flow"] { flex-wrap: wrap; gap: 4px; align-content: center; }',
    'status-part[layout="flow"] > * { flex: 0 1 auto; }',
    // layout="text"
    'status-part[layout="text"] { display: block; padding: 6px 12px; align-self: stretch; overflow: auto; }',
  ].join('\n');

  connectedCallback() {
    if (this._initialized) {
      // Reconnect: resume observing instead of stacking a new observer
      if (this._flowObserver) this._flowObserver.observe(this);
      return;
    }
    this._initialized = true;
    if (!document.getElementById(StatusPart._styleId)) {
      var s = document.createElement('style');
      s.id = StatusPart._styleId;
      s.textContent = StatusPart._style;
      document.head.appendChild(s);
    }

    var flex = this.getAttribute('flex');
    if (flex) this.style.flex = flex;

    var padding = this.getAttribute('padding');
    if (padding) this.style.padding = padding;

    applyWidthRange(this);

    // Flow layout: handle orphan stretching
    if (this.getAttribute('layout') === 'flow') {
      this._setupFlowObserver();
    }
  }

  disconnectedCallback() {
    if (this._flowObserver) this._flowObserver.disconnect();
  }

  // ---
  _setupFlowObserver() {
    var self = this;
    // Debounce into the next frame: never write layout (style.flex) inside
    // the ResizeObserver callback. Doing so synchronously is what triggers
    // the "ResizeObserver loop completed with undelivered notifications"
    // warning and can feed the observer back on fractional-DPI / zoomed
    // displays. One reflow per frame, max.
    var schedule = function() {
      if (self._reflowScheduled) return;
      self._reflowScheduled = true;
      requestAnimationFrame(function() {
        self._reflowScheduled = false;
        if (self.isConnected) self._reflowOrphans();
      });
    };
    // Observe resize
    if (window.ResizeObserver) {
      this._flowObserver = new ResizeObserver(schedule);
      this._flowObserver.observe(this);
    }
    // Initial reflow after render
    schedule();
  }

  // ---
  _reflowOrphans() {
    var children = Array.from(this.children);
    if (!children.length) return;

    // Reset all widths
    children.forEach(function(c) { c.style.flex = ''; });

    // Find orphans (items on the last row that don't fill it)
    var containerWidth = this.clientWidth;
    if (containerWidth <= 0) return;

    var rows = [];
    var currentRow = [];
    var rowTop = null;

    children.forEach(function(c) {
      var rect = c.getBoundingClientRect();
      if (rowTop === null || Math.abs(rect.top - rowTop) > 2) {
        if (currentRow.length) rows.push(currentRow);
        currentRow = [c];
        rowTop = rect.top;
      } else {
        currentRow.push(c);
      }
    });
    if (currentRow.length) rows.push(currentRow);

    // If last row has fewer items than the row above, stretch those with stretch-priority
    if (rows.length < 2) return;
    var lastRow = rows[rows.length - 1];
    var prevRow = rows[rows.length - 2];
    if (lastRow.length >= prevRow.length) return;

    // Find stretchable orphans (those with stretch-priority)
    var stretchable = lastRow.filter(function(c) { return c.hasAttribute('stretch-priority'); });
    if (!stretchable.length) return;

    // Only one stretches: the one with the lowest priority, and of two with
    // the same, the first in the page. A 0 is a priority like any other;
    // only what is not a number goes last.
    var priority = function(c) {
      var n = parseInt(c.getAttribute('stretch-priority'), 10);
      return isNaN(n) ? 999 : n;
    };
    var chosen = stretchable[0];
    for (var i = 1; i < stretchable.length; i++) {
      if (priority(stretchable[i]) < priority(chosen)) chosen = stretchable[i];
    }
    chosen.style.flex = '1';
  }
}

customElements.define('status-part', StatusPart);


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


class StatusKv extends HTMLElement {
  static _styleId = 'status-kv-style';
  static _style = [
    'status-kv {',
    '  display: flex;',
    '  align-items: center;',
    '  gap: 6px;',
    '  padding: 0 12px;',
    '  flex: 1;',
    '  overflow: hidden;',
    '  border-right: 2px solid var(--border, #e5e7eb);',
    '  align-self: stretch;',
    '}',
    'status-kv .kv-key {',
    '  font-size: 11px;',
    '  font-weight: 700;',
    '  color: var(--text-muted, #6b7280);',
    '  text-transform: uppercase;',
    '  letter-spacing: 0.05em;',
    '  white-space: nowrap;',
    '  flex-shrink: 0;',
    '}',
    'status-kv .kv-val {',
    '  font-size: 14px;',
    '  color: var(--text, #111827);',
    '  overflow: hidden;',
    '  text-overflow: ellipsis;',
    '  white-space: nowrap;',
    '}',
  ].join('\n');

  connectedCallback() {
    // Already built — a second connect would re-wrap the generated
    // markup and duplicate the key
    if (this._valEl) return;
    if (!document.getElementById(StatusKv._styleId)) {
      var s = document.createElement('style');
      s.id = StatusKv._styleId;
      s.textContent = StatusKv._style;
      document.head.appendChild(s);
    }
    var key = this.getAttribute('key') || '';
    // The content is the value. Its nodes are moved, not written again: a
    // control keeps what was typed in it, a listener stays, and a component
    // inside is not built a second time
    var content = Array.from(this.childNodes);
    content.forEach(function(n) { n.remove(); });
    if (key) {
      var keyEl = document.createElement('span');
      keyEl.className = 'kv-key';
      keyEl.textContent = key;
      this.appendChild(keyEl);
    }
    var valEl = document.createElement('span');
    valEl.className = 'kv-val';
    this._prefix = this.getAttribute('prefix') || '';
    this._suffix = this.getAttribute('suffix') || '';
    if (this._prefix) {
      var prefixEl = document.createElement('span');
      prefixEl.className = 'kv-prefix';
      prefixEl.textContent = this._prefix;
      valEl.appendChild(prefixEl);
    }
    var valueEl = document.createElement('span');
    valueEl.className = 'kv-value';
    content.forEach(function(n) { valueEl.appendChild(n); });
    this._valueEl = valueEl;
    valEl.appendChild(valueEl);
    if (this._suffix) {
      var suffixEl = document.createElement('span');
      suffixEl.className = 'kv-suffix';
      suffixEl.textContent = this._suffix;
      valEl.appendChild(suffixEl);
    }
    this._valEl = valEl;
    this.appendChild(valEl);
    // in a page still loading the content arrives after this, added next
    // to the spans: it is the value, so it goes inside
    var self = this;
    closureWhileParsing(this, function() {
      Array.from(self.childNodes).forEach(function(n) {
        if (n !== keyEl && n !== valEl) valueEl.appendChild(n);
      });
    });

    applyWidthRange(this);
  }

  get value() { return this._valueEl ? this._valueEl.textContent : ''; }
  set value(v) { if (this._valueEl) this._valueEl.textContent = v; }
}

customElements.define('status-kv', StatusKv);


class ClosureFilterBar extends HTMLElement {
  static _styleId = 'closure-filter-bar-default-style';
  static _style = [
    'closure-filter-bar { display: contents; }',
    '.dg-closure-filter-bar { display: flex; align-items: center; gap: 6px; padding: 6px 12px; background: #fff; border-bottom: 1px solid var(--border, #e5e7eb); flex-wrap: wrap; font-size: 12px; }',
    'status-msg .dg-closure-filter-bar { padding: 0; background: none; border: none; margin: 0; }',
    '.dg-chip { display: inline-flex; align-items: center; gap: 4px; padding: 3px 8px; background: var(--primary-light, #e0e7ff); color: var(--primary, #4f46e5); border-radius: 99px; font-size: 12px; font-weight: 500; }',
    '.dg-chip button { background: none; border: none; cursor: pointer; color: var(--primary, #4f46e5); font-size: 13px; line-height: 1; padding: 0 0 0 2px; font-family: var(--font, sans-serif); }',
    '.dg-chip button:hover { color: var(--red, #dc2626); }',
  ].join('\n');

  connectedCallback() {
    if (this._initialized) {
      // Reconnect: restore the body-level lightbox removed on disconnect
      if (this._lb && !this._lb.isConnected) document.body.appendChild(this._lb);
      return;
    }
    this._initialized = true;
    if (!document.getElementById(ClosureFilterBar._styleId)) {
      const s = document.createElement('style');
      s.id = ClosureFilterBar._styleId;
      s.textContent = ClosureFilterBar._style;
      document.head.appendChild(s);
    }
    this._values = {};
    const init = () => {
      this._fields = Array.from(this.querySelectorAll('filter-field')).map(f => {
        const mapId = f.getAttribute('map-data-id') || '';
        let options;
        if (mapId) {
          const map = document.getElementById(mapId);
          if (map) {
            options = Array.from(map.querySelectorAll('map-item:not([default])')).map(mi => ({
              value: mi.getAttribute('value') || '',
              label: mi.getAttribute('label') || mi.getAttribute('value') || '',
            }));
          }
        }
        if (!options) {
          options = (f.getAttribute('options') || '').split(',').map(s => s.trim()).filter(Boolean).map(s => ({ value: s, label: s }));
        }
        return {
          name:        f.getAttribute('name'),
          label:       f.getAttribute('label'),
          type:        f.getAttribute('type') || 'select',
          options:     options,
          noAll:       f.hasAttribute('no-all'),
          placeholder: f.getAttribute('placeholder') || '',
          default:     f.getAttribute('default') || '',
        };
      });
      this._presets = Array.from(this.querySelectorAll('filter-preset')).map(p => {
        const preset = { label: p.getAttribute('label') || '', clear: p.hasAttribute('clear'), values: {} };
        for (const attr of p.attributes) {
          if (attr.name.startsWith('data-')) preset.values[attr.name.slice(5)] = attr.value;
        }
        return preset;
      });
      this._setValueBtns = Array.from(this.querySelectorAll('filter-set-value-btn')).map(b => ({
        target: b.getAttribute('target') || '',
        label:  b.getAttribute('label') || b.getAttribute('value') || '',
        value:  b.getAttribute('value') || '',
      }));
      this._build();
      // Values set programmatically before the deferred init ran
      if (this._pendingValues) {
        const pv = this._pendingValues;
        this._pendingValues = null;
        this.setValues(pv);
      }
    };
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init, { once: true });
    } else {
      init();
    }
  }

  _build() {
    const icon  = this.hasAttribute('icon') ? this.getAttribute('icon') : '🔍';
    const label = this.hasAttribute('label') ? this.getAttribute('label') : 'Filter';
    const title = (icon ? icon + ' ' : '') + label;

    // Bar
    this._bar = document.createElement('div');
    this._bar.className = 'dg-closure-filter-bar';
    this._btn = document.createElement('button');
    this._btn.type = 'button';
    this._btn.className = 'dg-btn';
    this._btn.style.cssText = 'font-size:12px;padding:3px 10px;flex-shrink:0;';
    this._btn.textContent = title;
    var self = this;
    this._btn.addEventListener('click', () => {
      if (self._lb._body) {
        self._lb._body.innerHTML = '';
        self._lb._body.appendChild(self._filterForm);
      }
      // What a Cancel left in the fields is a draft, not the filter
      self._showApplied();
      self._lb.open({
        title: self.getAttribute('dialog-title') || title,
        buttons: [
          { label: self.getAttribute('cancel-label') || 'Cancel', action: 'cancel' },
          { label: self.getAttribute('apply-label') || 'Apply', action: 'apply', primary: true }
        ]
      });
    });
    this._chips = document.createElement('div');
    this._chips.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;align-items:center;';
    this._bar.appendChild(this._btn);
    this._bar.appendChild(this._chips);
    this.replaceChildren(this._bar);

    // Lightbox
    this._lb = document.createElement('closure-lightbox');
    this._lb.setAttribute('title', this.getAttribute('dialog-title') || title);
    this._lb.addEventListener('lb-close', e => {
      if (e.detail.action === 'apply') self._apply();
    });
    const form = document.createElement('form');
    // The form is never sent: its submit applies the filter. A form with one
    // text field is submitted by Enter (the page would be loaded again); with
    // several the browser submits nothing, so Enter in a text field is taken
    // here and does the same in both.
    form.addEventListener('submit', e => {
      e.preventDefault();
      self._lb.close('apply');
    });
    form.addEventListener('keydown', e => {
      if (e.key !== 'Enter' || e.isComposing || e.defaultPrevented) return;
      const t = e.target;
      if (!t || t.tagName !== 'INPUT' || t.type !== 'text') return;
      e.preventDefault();
      self._lb.close('apply');
    });

    const body = document.createElement('div');
    body.style.cssText = 'padding:16px;display:flex;flex-direction:column;gap:12px;font-family:var(--font,sans-serif);font-size:13px;';
    this._inputs = {};
    this._fields.forEach(f => {
      const fieldWrap = document.createElement('div');
      const lbl = document.createElement('label');
      lbl.textContent = f.label;
      lbl.style.cssText = 'display:block;font-weight:600;color:var(--text,#111827);';
      let input;
      if (f.type === 'select') {
        input = document.createElement('select');
        input.style.cssText = 'width:100%;margin-top:4px;padding:6px 8px;border:1px solid var(--border,#e5e7eb);border-radius:4px;font-size:13px;font-family:var(--font,sans-serif);';
        if (!f.noAll) {
          const all = document.createElement('option');
          all.value = ''; all.textContent = 'All';
          input.appendChild(all);
        }
        f.options.forEach(o => {
          const opt = document.createElement('option');
          opt.value = o.value;
          opt.textContent = o.label;
          input.appendChild(opt);
        });
        // With no "All" the select would start on its first option. Nothing
        // is applied to the field yet: it starts with no option chosen
        if (f.noAll) this._clearInput(input);
        this._inputs[f.name] = input;
        lbl.appendChild(input);
      } else if (f.type === 'checkbox') {
        const wrap = document.createElement('div');
        wrap.style.cssText = 'margin-top:4px;display:flex;flex-direction:column;gap:4px;';
        const checkboxes = [];
        f.options.forEach(o => {
          const row = document.createElement('label');
          row.style.cssText = 'display:flex;align-items:center;gap:6px;font-weight:400;cursor:pointer;font-size:13px;';
          const cb = document.createElement('input');
          cb.type = 'checkbox';
          cb.value = o.value;
          row.appendChild(cb);
          row.appendChild(document.createTextNode(o.label));
          wrap.appendChild(row);
          checkboxes.push(cb);
        });
        // Virtual input: value getter/setter as comma-separated
        input = {
          _cbs: checkboxes,
          get value() { return this._cbs.filter(c => c.checked).map(c => c.value).join(','); },
          set value(v) {
            const vals = v ? v.split(',') : [];
            this._cbs.forEach(c => c.checked = vals.includes(c.value));
          },
        };
        this._inputs[f.name] = input;
        lbl.appendChild(wrap);
      } else {
        input = document.createElement('input');
        input.type = 'text';
        input.placeholder = f.placeholder || 'Search…';
        input.style.cssText = 'width:100%;margin-top:4px;padding:6px 8px;border:1px solid var(--border,#e5e7eb);border-radius:4px;font-size:13px;font-family:var(--font,sans-serif);';
        this._inputs[f.name] = input;
        lbl.appendChild(input);
      }
      // Seed the field's initial value from `default` (opt-in). Only when the
      // caller hasn't already set a value programmatically, so explicit
      // setValues() always wins. Works for text/select directly and for the
      // checkbox virtual input via its CSV setter.
      if (f.default !== '' && (this._values[f.name] === undefined || this._values[f.name] === '')) {
        this._inputs[f.name].value = f.default;
        this._values[f.name] = f.default;
      }
      const setValueBtns = this._setValueBtns.filter(b => b.target === f.name);
      if (setValueBtns.length > 0) {
        const quickRow = document.createElement('div');
        quickRow.style.cssText = 'margin-top:6px;display:flex;gap:6px;flex-wrap:wrap;';
        setValueBtns.forEach(spec => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'dg-btn';
          btn.style.cssText = 'font-size:11px;padding:3px 8px;';
          btn.textContent = spec.label;
          btn.addEventListener('click', () => {
            if (this._inputs[f.name]) this._inputs[f.name].value = spec.value;
          });
          quickRow.appendChild(btn);
        });
        fieldWrap.appendChild(quickRow);
      }
      fieldWrap.insertBefore(lbl, fieldWrap.firstChild);
      body.appendChild(fieldWrap);
    });
    form.appendChild(body);

    // Presets
    if (this._presets.length > 0) {
      const presetBar = document.createElement('div');
      presetBar.style.cssText = 'padding:8px 16px;border-top:1px solid var(--border,#e5e7eb);display:flex;gap:6px;flex-wrap:wrap;';
      this._presets.forEach(preset => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'dg-btn';
        btn.style.cssText = 'font-size:11px;padding:3px 8px;';
        btn.textContent = preset.label;
        btn.addEventListener('click', () => {
          if (preset.clear) {
            this._fields.forEach(f => { if (this._inputs[f.name]) this._clearInput(this._inputs[f.name]); });
          } else {
            this._fields.forEach(f => {
              if (this._inputs[f.name]) {
                this._inputs[f.name].value = preset.values[f.name] || '';
              }
            });
          }
          this._apply();
          self._lb.close('preset');
        });
        presetBar.appendChild(btn);
      });
      form.appendChild(presetBar);
    }


    this._filterForm = form;
    document.body.appendChild(this._lb);
    this._renderChips();
  }

  disconnectedCallback() {
    // The lightbox lives in <body>; drop it with the bar so it doesn't
    // accumulate across mount/unmount cycles
    if (this._lb) this._lb.remove();
  }

  _apply() {
    if (!this._fields) return; // deferred init hasn't run yet
    this._fields.forEach(f => {
      this._values[f.name] = this._inputs[f.name].value.trim();
    });
    this._renderChips();
    this._dispatch();
  }

  _renderChips() {
    this._chips.innerHTML = '';
    let count = 0;
    this._fields.forEach(f => {
      const v = this._values[f.name] || '';
      if (!v) return;
      count++;
      const chip = document.createElement('span');
      chip.className = 'dg-chip';
      const strong = document.createElement('strong');
      // Checkbox fields store CSV — map each part to its option label
      const labels = v.split(',').map(part => {
        const opt = f.options.find(o => o.value === part);
        return opt ? opt.label : part;
      });
      strong.textContent = labels.join(', ');
      const x = document.createElement('button');
      x.type = 'button'; x.title = 'Remove'; x.textContent = '×';
      x.addEventListener('click', () => {
        this._values[f.name] = '';
        if (this._inputs[f.name]) this._clearInput(this._inputs[f.name]);
        this._renderChips();
        this._dispatch();
      });
      chip.append(f.label + ': ', strong, x);
      this._chips.appendChild(chip);
    });
    if (count === 0) {
      const none = document.createElement('span');
      none.style.cssText = 'color:var(--text-muted,#6b7280);font-style:italic';
      none.textContent = 'no filter';
      this._chips.appendChild(none);
    }
  }

  // Normalised view of the filter values: multi-value (checkbox) fields become
  // arrays (not a CSV string) so consumers never guess "comma means multi-
  // select" — which would mangle text values that contain commas. Used by both
  // the `filter-change` event and the public `values` getter so they agree.
  _normalizedValues() {
    const out = { ...this._values };
    (this._fields || []).forEach(f => {
      if (f.type !== 'checkbox') return;
      // always a list: with nothing chosen, an empty one
      const v = out[f.name];
      out[f.name] = (typeof v === 'string' && v !== '') ? v.split(',') : [];
    });
    return out;
  }

  _dispatch() {
    const targetId = this.getAttribute('target');
    const dest = targetId ? document.getElementById(targetId) : this;
    if (!dest) return;
    dest.dispatchEvent(new CustomEvent('filter-change', { detail: this._normalizedValues(), bubbles: false }));
  }

  get values() { return this._normalizedValues(); }

  // The filter a bar has applied — what its chips show — as the detail of
  // `filter-change` carries it. It is for whoever starts while the bar is in
  // the page and has to start with that filter: a grid. A bar that has not
  // built itself yet gives what it will be built with: the `default` of its
  // fields, or what setValues() was given meanwhile. `el` need not be
  // upgraded: a grid that starts before its bar, in a fragment put into the
  // page, finds it so.
  static applied(el) {
    if (el._fields) return el.values;
    const given = el._pendingValues || null;
    const out = {};
    el.querySelectorAll('filter-field').forEach(f => {
      const name = f.getAttribute('name');
      // setValues() leaves with nothing the fields it does not name
      const v = given ? (given[name] !== undefined ? String(given[name]) : '') : (f.getAttribute('default') || '');
      if ((f.getAttribute('type') || 'select') === 'checkbox') out[name] = v !== '' ? v.split(',') : [];
      else if (v !== '' || given) out[name] = v;
    });
    return out;
  }

  // Leaves an input of the dialog with nothing in it. A select takes its
  // option of empty value, "All". One that has none (`no-all`) is left with
  // no option chosen: the dialog shows it blank, and its value is ''.
  _clearInput(input) {
    input.value = '';
  }

  // Puts in the fields of the dialog the values that are applied.
  _showApplied() {
    this._fields.forEach(f => {
      const input = this._inputs[f.name];
      if (!input) return;
      const v = this._values[f.name];
      if (v === undefined || v === '') this._clearInput(input);
      else input.value = v;
    });
  }

  setValues(obj) {
    if (!this._fields) { this._pendingValues = obj; return; } // applied after init
    this._fields.forEach(f => {
      var val = obj[f.name] !== undefined ? String(obj[f.name]) : '';
      this._values[f.name] = val;
      if (this._inputs[f.name]) this._inputs[f.name].value = val;
    });
    this._renderChips();
    this._dispatch();
  }
}

customElements.define('closure-filter-bar', ClosureFilterBar);


['grid-col', 'grid-col-pk', 'grid-card', 'grid-footer-buttons', 'g-row', 'g-col', 'g-detail', 'grid-key', 'query-definition', 'query-param',
 'on-no-results', 'on-fetch-error', 'grid-layout', 'filter-preset',
 'filter-set-value-btn'].forEach(tag => {
  if (!customElements.get(tag)) {
    customElements.define(tag, class extends HTMLElement {
      connectedCallback() { this.style.display = 'none'; }
    });
  }
});


class ClosureDataGrid extends HTMLElement {
  // The keys that move the row (Home and End, with Ctrl)
  static _navKeys = ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End'];
  // ms a request made for a change of size waits for the size to stop
  // changing, when it follows another one closely (see _askBySize)
  static _sizeWait = 150;
  static _styleId = 'closure-data-grid-default-style';
  static _style = [
    'closure-data-grid { display: block; outline: none; }',
    'closure-data-grid .dg-wrap { border: 1px solid var(--dg-border, var(--border, #e5e7eb)); border-radius: var(--radius, 8px); overflow: hidden; background: var(--dg-bg, #fff); display: flex; flex-direction: column; transition: border-color 0.15s; }',
    'closure-data-grid:focus .dg-wrap { border-color: var(--primary, #4f46e5); }',
    'closure-data-grid .dg-thead-wrap { overflow: hidden; flex-shrink: 0; border-bottom: 1px solid var(--dg-border, var(--border, #e5e7eb)); }',
    'closure-data-grid .dg-table-wrap { flex: 1; overflow-x: auto; overflow-y: auto; scrollbar-width: none; }',
    'closure-data-grid .dg-table-wrap::-webkit-scrollbar { display: none; }',
    'closure-data-grid .dg-table { width: 100%; border-collapse: collapse; font-size: var(--dg-font-size, 13px); font-family: var(--dg-font, var(--font, sans-serif)); table-layout: fixed; }',
    'closure-data-grid .dg-head-table { table-layout: auto; }',
    'closure-data-grid .dg-table th { text-align: left; padding: var(--dg-padding, 6px 12px); font-size: 12px; font-weight: 600; color: var(--dg-color-header, var(--text, #111827)); background: var(--dg-bg-header, #f0f0f0); white-space: nowrap; user-select: none; cursor: pointer; border-right: 1px solid var(--dg-border, var(--border, #e5e7eb)); }',
    'closure-data-grid .dg-table th:last-child { border-right: none; }',
    'closure-data-grid .dg-table th:hover { color: var(--primary, #4f46e5); }',
    'closure-data-grid .dg-table td { padding: var(--dg-padding, 6px 12px); border-bottom: 1px solid var(--dg-border, var(--border, #e5e7eb)); border-right: 1px solid var(--dg-border, var(--border, #e5e7eb)); color: var(--dg-color, var(--text, #111827)); vertical-align: middle; }',
    'closure-data-grid .dg-table td:last-child { border-right: none; }',
    'closure-data-grid .dg-table tr:last-child td { border-bottom: none; }',
    'closure-data-grid .dg-table tr { cursor: pointer; }',
    'closure-data-grid .dg-table tr:focus { outline: none; }',
    'closure-data-grid .dg-table tr.focused td { background: var(--dg-bg-selected, #dde4fb); }',
    'closure-data-grid .dg-table tr.focused td:first-child { border-left: var(--dg-bar-width, 3px) solid var(--dg-bar-color, var(--primary, #4f46e5)); padding-left: 9px; }',
    'closure-data-grid .dg-table tr:not(.focused) td:first-child { border-left: var(--dg-bar-width, 3px) solid transparent; padding-left: 9px; }',
    'closure-data-grid .dg-table thead th:first-child { padding-left: 9px; border-left: none; }',
    'closure-data-grid .dg-col-collapse { max-width: 80px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    'closure-data-grid .dg-pagination { display: flex; align-items: center; gap: 6px; padding: 8px 12px; border-top: 1px solid var(--dg-border, var(--border, #e5e7eb)); background: var(--dg-bg-header, #f0f0f0); font-size: 12px; font-family: var(--dg-font, var(--font, sans-serif)); color: var(--text-muted, #6b7280); }',
    'closure-data-grid .dg-pagination-group { display: inline-flex; align-items: center; gap: 6px; }',
    'closure-data-grid .dg-pagination-sep { flex: 1; }',
    'closure-data-grid .dg-page-btn { padding: 4px 10px; border: 1px solid var(--dg-border, var(--border, #e5e7eb)); border-radius: 4px; background: var(--dg-bg, #fff); cursor: pointer; font-size: 12px; font-family: var(--dg-font, var(--font, sans-serif)); color: var(--dg-color, var(--text, #111827)); }',
    'closure-data-grid .dg-page-btn:hover { background: var(--dg-bg-selected, #dde4fb); }',
    'closure-data-grid .dg-page-btn:disabled { opacity: 0.4; cursor: not-allowed; }',
    'closure-data-grid .dg-page-info { padding: 4px 10px; background: var(--primary, #4f46e5); color: #fff; border-radius: 4px; font-weight: 600; }',
    'closure-data-grid .dg-cell-btn { display: inline-flex; align-items: center; justify-content: center; box-sizing: border-box; min-width: 24px; min-height: 22px; padding: 2px 7px; border: 1px solid var(--dg-border, var(--border, #e5e7eb)); border-radius: 4px; background: var(--dg-bg, #fff); color: var(--dg-color, var(--text, #111827)); font: inherit; font-size: 12px; line-height: 1.2; cursor: pointer; }',
    'closure-data-grid .dg-cell-btn:hover { background: var(--dg-bg-selected, #dde4fb); border-color: var(--primary, #4f46e5); }',
    'closure-data-grid .dg-cell-btn:disabled { opacity: 0.4; cursor: not-allowed; }',
    'closure-data-grid .dg-cell-btn.plain { min-width: 0; min-height: 0; padding: 0; border: none; border-radius: 0; background: transparent; font-size: inherit; }',
    'closure-data-grid .dg-cell-btn.plain:hover { background: transparent; border-color: transparent; color: var(--primary, #4f46e5); }',
    'closure-data-grid .dg-tags-cell { white-space: normal; vertical-align: top; }',
    'closure-data-grid .dg-tags { display: flex; align-items: flex-start; flex-wrap: wrap; gap: 4px; width: 100%; min-width: 0; }',
    'closure-data-grid .dg-tag { display: inline-flex; align-items: center; max-width: 100%; padding: 1px 7px; border: 1px solid var(--dg-border, var(--border, #e5e7eb)); border-radius: 999px; font-size: 11px; line-height: 1.45; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; background: #f9fafb; color: #374151; }',
    'closure-data-grid .dg-tag-color-0, closure-data-grid .dg-tag-color-blue { background: #dbeafe; color: #1e3a8a; border-color: #bfdbfe; }',
    'closure-data-grid .dg-tag-color-1, closure-data-grid .dg-tag-color-green { background: #dcfce7; color: #166534; border-color: #bbf7d0; }',
    'closure-data-grid .dg-tag-color-2, closure-data-grid .dg-tag-color-yellow { background: #fef9c3; color: #854d0e; border-color: #fde68a; }',
    'closure-data-grid .dg-tag-color-3, closure-data-grid .dg-tag-color-red { background: #fee2e2; color: #991b1b; border-color: #fecaca; }',
    'closure-data-grid .dg-tag-color-4, closure-data-grid .dg-tag-color-purple { background: #f3e8ff; color: #6b21a8; border-color: #e9d5ff; }',
    'closure-data-grid .dg-tag-color-5, closure-data-grid .dg-tag-color-cyan { background: #cffafe; color: #155e75; border-color: #a5f3fc; }',
    'closure-data-grid .dg-tag-color-6, closure-data-grid .dg-tag-color-gray, closure-data-grid .dg-tag-color-grey { background: #f3f4f6; color: #374151; border-color: #e5e7eb; }',
    'closure-data-grid .dg-tag-color-7, closure-data-grid .dg-tag-color-pink { background: #fce7f3; color: #9d174d; border-color: #fbcfe8; }',
    'closure-data-grid .dg-no-results { padding: 20px; text-align: center; color: var(--text-muted, #6b7280); }',
    // Card rows (<grid-card>): a list of blocks instead of a table
    'closure-data-grid .dg-cards { position: relative; font-size: var(--dg-font-size, 13px); font-family: var(--dg-font, var(--font, sans-serif)); color: var(--dg-color, var(--text, #111827)); }',
    'closure-data-grid .dg-cards > .dg-card { padding: var(--dg-padding, 6px 12px); padding-left: 9px; border-left: var(--dg-bar-width, 3px) solid transparent; border-bottom: 1px solid var(--dg-border, var(--border, #e5e7eb)); cursor: pointer; }',
    'closure-data-grid .dg-cards > .dg-card:last-child { border-bottom: none; }',
    'closure-data-grid .dg-cards > .dg-card.focused { background: var(--dg-bg-selected, #dde4fb); border-left-color: var(--dg-bar-color, var(--primary, #4f46e5)); }',
  ].join('\n');

  connectedCallback() {
    if (this._initialized) {
      // Reconnect: restore the global listeners/observers dropped on disconnect
      if (this._onDocClick) document.addEventListener('click', this._onDocClick);
      if (this._onDocKeydown) document.addEventListener('keydown', this._onDocKeydown);
      if (this._onDocKeyup) document.addEventListener('keyup', this._onDocKeyup);
      if (this._onWinBlur) window.addEventListener('blur', this._onWinBlur);
      if (this._onWinResize) window.addEventListener('resize', this._onWinResize);
      if (this._onScrollClosePanels) window.addEventListener('scroll', this._onScrollClosePanels, { capture: true, passive: true });
      // Observers only once the grid is built — _wrap is set in _build
      if (this._wrap) {
        this._setupAutoFitResizeObserver();
        this._setupFillObserver();
        this._setupMasterDetail();
      }
      // An answer that came while the grid was out of the page was dropped
      if (this._fetchLost) {
        this._fetchLost = false;
        this._reloadPage();
      } else if (!this._detailOf) {
        // A detail has just read the row of its master again, and a page
        // that is asked for again says its row when it comes
        this._sayWhatChangedOut();
      }
      return;
    }
    this._initialized = true;
    if (!document.getElementById(ClosureDataGrid._styleId)) {
      const s = document.createElement('style');
      s.id = ClosureDataGrid._styleId;
      s.textContent = ClosureDataGrid._style;
      document.head.appendChild(s);
    }
    this.tabIndex = 0;
    this.style.outline = 'none';
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this._init(), { once: true });
    } else {
      this._init();
    }
  }

  // ---
  disconnectedCallback() {
    // What the grid says from here on, nobody in the page hears: the row it
    // leaves with is kept, to tell on the way back (_sayWhatChangedOut)
    this._rowWhenOut = this._curRow || null;
    this._updatedOut = false;
    this._readBy = null;
    if (this._onDocClick) document.removeEventListener('click', this._onDocClick);
    if (this._onDocKeydown) document.removeEventListener('keydown', this._onDocKeydown);
    if (this._onDocKeyup) document.removeEventListener('keyup', this._onDocKeyup);
    if (this._onWinBlur) window.removeEventListener('blur', this._onWinBlur);
    // Out of the page the release of a key is not heard: no key counts as down
    this._navKey = '';
    // Nor is a page asked for again for a change of size (see _askBySize)
    this._sizeForget();
    if (this._onWinResize) window.removeEventListener('resize', this._onWinResize);
    if (this._onScrollClosePanels) window.removeEventListener('scroll', this._onScrollClosePanels, { capture: true });
    if (this._masterDetailBound) {
      document.removeEventListener(this._detailEvent, this._onMasterEvent, true);
      document.removeEventListener('row-update', this._onMasterUpdate, true);
      this._masterDetailBound = false;
    }
    this._stopWatchingReturn();
    if (this._fillObserverRetry) { cancelAnimationFrame(this._fillObserverRetry); this._fillObserverRetry = 0; }
    if (this._autoFitResizeObserver) { this._autoFitResizeObserver.disconnect(); this._autoFitResizeObserver = null; }
    if (this._fillResizeObserver) { this._fillResizeObserver.disconnect(); this._fillResizeObserver = null; }
  }

  // ---
  _init() {
    this._readDefinitions();
    this._currentPage = 1;
    this._selectedIdx = 0;
    this._selectedAbs = 0;
    // The row that was told last as the current one (see _selectRow): null
    // while there is none
    this._curRow = null;
    this._kbNav = false;
    // The keyboard: the navigation key that is down ('' when none), and the
    // row it moved to without saying row-select yet (see _selectRow)
    this._navKey = '';
    this._owedSelect = null;
    // The page a grid that asks by pages with page-size="auto" has on
    // screen: the size it was asked with, and where its rows start in the
    // whole list (see _sizeMoved). Null while it has no rows of data
    this._shown = null;
    // The filter the grid starts with: the one its bar has applied. Where
    // the server filters (`fetch`, `navigate`) the first request carries it.
    // A grid that asks for all its rows and filters them by itself sends its
    // filter with no request (see _resolveParams), and applies it to what comes.
    this._filters = this._startFilter();
    this._ROW_H = 34;

    if (this._isDynamic) {
      this._allRows = [];
      this._rows = [];
      this._total = 0;
      this._build();
      if (!this._detailOf) this._fetchDynamic();
    } else if (this._isStaticByRequest) {
      this._allRows = [];
      this._rows = [];
      this._total = 0;
      // Whether the grid has the rows it asks for, and the request for them
      // that is on its way (see _fetchStatic)
      this._staticLoaded = false;
      this._staticAsk = 0;
      this._build();
      if (!this._detailOf) this._fetchStatic();
    } else {
      this._readInlineData();
      this._build();
    }
  }

  // ---
  _readDefinitions() {
    this._cols = Array.from(this.querySelectorAll('grid-col')).map(el => ({
      name:     el.getAttribute('name'),
      label:    el.getAttribute('label') || '',
      type:     el.getAttribute('type') || 'text',
      mapId:    el.getAttribute('map-data-id') || '',
      width:    el.getAttribute('width') || '',
      align:    this._normalizeAlign(el.getAttribute('align') || ''),
      tagColor: el.getAttribute('tag-color') || el.getAttribute('color') || '',
      fill:     el.hasAttribute('fill'),
      collapse: el.hasAttribute('collapse'),
      key:      el.hasAttribute('key'),
      el:       el,
    }));
    this._keys = Array.from(this.querySelectorAll('grid-key')).map(el => ({
      keys:     (el.getAttribute('key') || '').split(',').map(k => k.trim()),
      url:      el.getAttribute('url') || '',
      action:   el.getAttribute('action') || '',
      mode:     el.getAttribute('mode') || 'navigate',
      bind:     (el.getAttribute('bind') || '').split(',').map(s => s.trim()).filter(Boolean),
      targetId: el.getAttribute('target-id') || '',
      eventName: el.getAttribute('event') || 'row-action',
      dataAttrs: this._readDataAttrs(el),
    }));
    // <grid-card>: the markup of one row. With it every row is painted as
    // that card, filled from the fields of the row, instead of as cells
    const cardEl = Array.from(this.children).find(el => el.tagName === 'GRID-CARD');
    this._isCard = !!cardEl;
    // The markup may come inside a <template>, where nothing has started
    // working: what a card holding components needs. Written directly, they
    // build themselves inside the hidden <grid-card>, before it is read here,
    // and every card would be a copy of something already built
    const cardTpl = cardEl ? Array.from(cardEl.children).find(el => el.tagName === 'TEMPLATE') : null;
    this._cardMarkup = cardTpl ? cardTpl.innerHTML : (cardEl ? cardEl.innerHTML : '');
    this._noResults = this.querySelector('on-no-results');
    this._fetchError = this.querySelector('on-fetch-error');
    this._footerButtons = Array.from(this.children)
      .filter(el => el.tagName === 'GRID-FOOTER-BUTTONS')
      .map(el => ({
        side: this._normalizeFooterSide(el.getAttribute('side') || ''),
        el,
      }));

    // Query definitions: one form per thing the grid asks the server for.
    // `single-row` asks for one row; any other (unnamed: `data`) asks for pages.
    this._queryDef = null;
    this._singleRowDef = null;
    this.querySelectorAll('query-definition').forEach(qd => {
      const def = {
        name:   qd.getAttribute('name') || 'data',
        url:    qd.getAttribute('url') || '',
        method: (qd.getAttribute('method') || 'POST').toUpperCase(),
        target: qd.getAttribute('target') || '_self',
        response: qd.getAttribute('response') || 'json',
        params: Array.from(qd.querySelectorAll('query-param')).map(p => ({
          name:  p.getAttribute('name'),
          value: p.getAttribute('value') || null,
          bind:  p.getAttribute('bind') || null,
        })),
      };
      if (def.name === 'single-row') { if (!this._singleRowDef) this._singleRowDef = def; }
      else if (!this._queryDef) this._queryDef = def;
    });

    // Detect mode
    this._isStatic = this.hasAttribute('static');
    this._isDynamic = this._queryDef && !this._isStatic;
    this._isStaticByRequest = this._queryDef && this._isStatic;
    this._detailOf = this.getAttribute('detail-of') || '';
    this._detailEvent = this.getAttribute('detail-event') || 'row-select';
    this._detailRows = this.getAttribute('detail-rows') || '';
    this._detailKey = this.getAttribute('detail-key') || '';
    this._detailMasterKey = this.getAttribute('detail-master-key') || this._detailKey;
    this._detailFilters = {};
    this._masterRow = null;

    // Layout disposition. `<grid-layout>` is a declarative container: when
    // present, its layout attributes are hoisted onto the host so the rest of
    // the engine keeps reading them from one place (this.getAttribute(...)). A
    // manual <grid-layout> value always wins over the same host attribute.
    const layoutEl = this.querySelector('grid-layout');
    if (layoutEl) {
      ['page-size', 'min-rows', 'max-rows', 'scroll'].forEach(attr => {
        if (layoutEl.hasAttribute(attr)) this.setAttribute(attr, layoutEl.getAttribute(attr));
      });
    }
    // Resolve the scroll mode. An explicit scroll="window|continuous" (host or
    // hoisted) wins. Otherwise infer defensively for backward compatibility: a
    // physically bounded box (page-size="auto" or a max-rows cap) is a Window
    // with internal scroll; anything else flows continuously with the document.
    const scrollAttr = (this.getAttribute('scroll') || '').toLowerCase();
    if (scrollAttr === 'window' || scrollAttr === 'continuous') {
      this._scrollMode = scrollAttr;
    } else {
      const layoutMaxRows = parseInt(this.getAttribute('max-rows'), 10) || 0;
      this._scrollMode = (this.getAttribute('page-size') === 'auto' || layoutMaxRows > 0) ? 'window' : 'continuous';
    }
  }

  // ---
  _readInlineData() {
    // Skip rows nested inside <g-detail> — those belong to their master
    // row, not to the top-level row set
    this._allRows = Array.from(this.querySelectorAll('g-row'))
      .filter(row => !row.closest('g-detail'))
      .map(row => this._rowObjectFromElement(row));
    // Where to start: the same <query-result offset select-index> a g-row
    // response carries, written next to the inline rows. Applied once, by
    // the first render.
    this._startAt = null;
    const meta = Array.from(this.children).find(el => el.tagName === 'QUERY-RESULT');
    if (meta && (meta.hasAttribute('offset') || meta.hasAttribute('select-index'))) {
      const at = (parseInt(meta.getAttribute('offset'), 10) || 0) + (parseInt(meta.getAttribute('select-index'), 10) || 0);
      if (at > 0) this._startAt = at;
    }
    if (this._detailOf && this._detailKey) {
      this._rows = [];
      this._total = 0;
    } else {
      this._applyFilters();
    }
  }

  // ---
  // The filter a grid starts with: the one applied in the bar that points
  // at it (`target`), if that bar is in the page now — its `default` values,
  // or what was applied in it last. Nobody says `filter-change` for it: the
  // first load already has it. A bar that has not built itself yet tells it
  // all the same (ClosureFilterBar.applied). Of several bars for the grid,
  // the last one in the page: a `filter-change` of any of them replaces the
  // whole filter, so the grid never has the filter of two.
  _startFilter() {
    let filter = {};
    if (!this.id) return filter;
    document.querySelectorAll('closure-filter-bar').forEach(bar => {
      if (bar.getAttribute('target') === this.id) filter = ClosureFilterBar.applied(bar);
    });
    return filter;
  }

  // ---
  _rowObjectFromElement(row) {
    const obj = {};
    Array.from(row.children).filter(child => child.tagName === 'G-COL').forEach(col => {
      // textContent, not innerHTML: cells render via textContent, so the
      // serialized form would show entities literally (AT&amp;T)
      obj[col.getAttribute('name')] = col.textContent.trim();
    });
    Array.from(row.children).filter(child => child.tagName === 'G-DETAIL').forEach(detail => {
      const name = detail.getAttribute('name');
      if (!name) return;
      obj[name] = Array.from(detail.querySelectorAll('g-row'))
        .filter(childRow => childRow.closest('g-detail') === detail)
        .map(childRow => this._rowObjectFromElement(childRow));
    });
    return obj;
  }

  // ---
  _applyFilters() {
    // Who filters is said by the `filter` attribute. Where the server does
    // (a grid that asks for all its rows with filter="fetch" or "navigate")
    // the rows are painted as they come
    const f = this._isStaticByRequest && !this._filtersItself() ? {} : this._filters;
    this._rows = this._allRows.filter(row => {
      for (const key of Object.keys(f)) {
        const val = f[key];
        if (!val) continue;
        // A list with nothing in it is no filter: a checkbox field with
        // nothing chosen
        if (Array.isArray(val) && val.length === 0) continue;
        if (key === 'q') {
          const q = val.toLowerCase();
          const match = Object.values(row).some(v => String(v).toLowerCase().includes(q));
          if (!match) return false;
        } else if (Array.isArray(val)) {
          // Multi-select: match if any selected value equals the cell — or, when
          // the cell is itself an array (e.g. a tags column from a JSON source),
          // if the two intersect. (Was `val.includes(',')`, which also mis-split
          // text like "García, Juan".)
          const cell = row[key];
          const cellVals = Array.isArray(cell)
            ? cell.map(String)
            : [String(cell == null ? '' : cell)];
          if (!val.some(v => cellVals.includes(String(v)))) return false;
        } else {
          // 0 and false are values, not "no value"
          if (String(row[key] == null ? '' : row[key]) !== val) return false;
        }
      }
      return true;
    });
    this._total = this._rows.length;
  }

  // ---
  // The fields of a query: by default the one that asks for pages. `row` is
  // the row a `bind="row.field"` reads from (the `single-row` query).
  _resolveParams(def, row) {
    def = def || this._queryDef;
    if (!def) return {};
    const params = {};
    const ps = this.pageSize;
    def.params.forEach(p => {
      if (p.value !== null) {
        params[p.name] = p.value;
      } else if (p.bind) {
        const parts = p.bind.split('.');
        const ns = parts[0];
        const key = parts[1];
        if (ns === 'grid') {
          if (key === 'offset') params[p.name] = (this._currentPage - 1) * ps;
          else if (key === 'limit') params[p.name] = ps;
          else if (key === 'page') params[p.name] = this._currentPage;
          else if (key === 'page_size') params[p.name] = ps;
          else if (key === 'goto_id') { if (this._gotoId != null && this._gotoId !== '') params[p.name] = this._gotoId; }
        } else if (ns === 'filter') {
          // A grid that filters by itself asks for all its rows: its filter
          // is not for the server. The `single-row` query does carry it: it
          // is how the server knows what the grid shows
          if (def === this._queryDef && this._filtersItself()) return;
          const v = (this._filters || {})[key];
          
          // Multi-select arrays go to the server as CSV — wire format unchanged.
          // An empty one is no filter: the parameter is not sent.
          if (v && !(Array.isArray(v) && v.length === 0)) params[p.name] = Array.isArray(v) ? v.join(',') : v;
        } else if (ns === 'row') {
          // A field of the row the query is about; it need not have a column
          const v = row ? this._readPath(row, parts.slice(1).join('.')) : undefined;
          if (v !== undefined && v !== null && v !== '') params[p.name] = v;
        } else {
          const v = this._resolveExternalBind(parts);
          if (v !== undefined && v !== null && v !== '') params[p.name] = v;
        }
      }
    });
    return params;
  }

  // ---
  // A grid that asks for all its rows in one request (`static` with a
  // query) and filters them by itself: its filter is `local`, written or by
  // default
  _filtersItself() {
    if (!this._isStaticByRequest) return false;
    const mode = this.getAttribute('filter');
    return mode !== 'fetch' && mode !== 'navigate';
  }

  // ---
  // The request for all the rows is on its way, and its answer will be taken
  _staticAsking() {
    return !!this._staticAsk && this._staticAsk === this._fetchSeq;
  }

  // ---
  _resolveExternalBind(parts) {
    if (!parts || parts.length < 3) return undefined;
    const sourceId = parts[0] === 'master' ? this._detailOf : parts[0];
    if (!sourceId || parts[1] !== 'row') return undefined;
    const source = document.getElementById(sourceId);
    const row = source && source.selectedRow ? source.selectedRow : this._masterRow;
    if (!row) return undefined;
    return this._readPath(row, parts.slice(2).join('.'));
  }

  // ---
  _fetchStatic() {
    if (this._detailIdle) return; // a detail asks for nothing while its master gives it nothing
    const qd = this._queryDef;
    const params = this._resolveParams();
    const url = qd.url;
    const method = qd.method;

    const fetchOpts = { method, credentials: 'same-origin' };
    if (method === 'GET') {
      // With no field to send the url goes as it is written: no `?` or `&`
      // is left at its end
      const qs = new URLSearchParams(params).toString();
      var fetchUrl = qs ? url + (url.includes('?') ? '&' : '?') + qs : url;
    } else {
      fetchOpts.headers = { 'Content-Type': 'application/x-www-form-urlencoded' };
      fetchOpts.body = new URLSearchParams(params).toString();
      var fetchUrl = url;
    }

    // A reload in place (_reloadPage) keeps the page and the position. The
    // place goes with the request it was kept for: if that one fails, or
    // another one takes its turn, nothing of it is left for a later load
    const keep = this._keepPlace;
    this._keepPlace = null;
    const seq = this._fetchSeq = (this._fetchSeq || 0) + 1;
    this._staticAsk = seq;
    fetch(fetchUrl, fetchOpts)
      .then(r => this._readQueryResponse(r))
      .then(resp => {
        if (seq !== this._fetchSeq) return; // a newer request superseded this one
        this._staticAsk = 0;
        // removed from the page while the request was in flight: the answer is
        // not painted nor announced; the grid asks again if it comes back
        if (!this.isConnected) { this._fetchLost = true; this._staticLoaded = false; return; }
        if (resp.error) { this._showError(resp.error); return; }
        this._gotoId = null; // one-shot: don't resend on later requests
        this._allRows = resp.data || [];
        this._staticLoaded = true;
        this._applyFilters();
        this._currentPage = keep ? Math.min(keep.page, this.totalPages) : 1;
        this._selectedIdx = 0;
        this._selectedAbs = (this._currentPage - 1) * this.pageSize;
        if (keep) this._pendingFocusIdx = keep.idx;
        this._renderPage();
        this._syncColWidths();
      })
      .catch(err => {
        console.error('static fetch error:', err);
        if (seq !== this._fetchSeq) return;
        this._staticAsk = 0;
        if (!this.isConnected) { this._fetchLost = true; this._staticLoaded = false; return; }
        this._showError(err.message);
      });
  }

  // ---
  // `byKey`: the keyboard asked for the page (see _keyPage).
  // `stay`: the request is a reload in place, and `stay.idx` the position
  // to stay on (see _reloadPage). The place goes with the request it was
  // kept for: a request that takes its turn has nothing of it.
  _fetchDynamic(byKey, stay) {
    if (this._detailIdle) return; // a detail asks for nothing while its master gives it nothing
    // Any request for rows takes the place of the one a change of size left
    // scheduled or owed (see _askBySize)
    this._sizeForget();
    const qd = this._queryDef;
    const params = this._resolveParams();
    const url = qd.url;
    const method = qd.method;
    // With page-size="auto" another number of rows can fit when the answer
    // comes: the size the page is asked with, and where its rows start, go
    // with the request (see _sizeMoved)
    const size = this.getAttribute('page-size') === 'auto' ? this.pageSize : 0;
    const asked = size > 0 ? { size, offset: (this._currentPage - 1) * size } : null;

    const fetchOpts = { method, credentials: 'same-origin' };
    let fetchUrl = url;
    if (method === 'GET') {
      // With no field to send the url goes as it is written (see _fetchStatic)
      const qs = new URLSearchParams(params).toString();
      if (qs) fetchUrl = url + (url.includes('?') ? '&' : '?') + qs;
    } else {
      fetchOpts.headers = { 'Content-Type': 'application/x-www-form-urlencoded' };
      fetchOpts.body = new URLSearchParams(params).toString();
    }

    const seq = this._fetchSeq = (this._fetchSeq || 0) + 1;
    // A page is on its way: a key kept down asks for no other one meanwhile
    // (key-hold="page"). _keyFetch is the request a key made: the row its
    // page lands on is told as the keyboard tells rows (see _selectRow)
    this._fetching = true;
    this._keyFetch = byKey ? seq : 0;
    fetch(fetchUrl, fetchOpts)
      .then(r => this._readQueryResponse(r))
      .then(resp => {
        if (seq !== this._fetchSeq) return; // a newer request superseded this one
        this._fetching = false;
        // removed from the page while the request was in flight: the answer is
        // not painted nor announced; the grid asks again if it comes back
        if (!this.isConnected) { this._fetchLost = true; return; }
        if (resp.error) { this._showError(resp.error); return; }
        this._gotoId = null; // one-shot: don't resend on later requests
        const res = resp.result || {};
        const rows = resp.data || [];
        this._total = res.total || rows.length;
        this._eof = res.eof || false;
        // The page that comes is counted with the size it was asked with
        const ps = asked ? asked.size : this.pageSize;
        if (res.offset !== undefined) {
          // Guard div-by-zero: page-size="all" with an empty result makes
          // pageSize 0 → res.offset / 0 = NaN → page=NaN on every later fetch.
          this._currentPage = ps > 0 ? Math.floor(res.offset / ps) + 1 : 1;
        }
        // A reload in place whose page is no longer there — it comes with no
        // rows, and it is beyond the last page the total gives: the last one
        // there is, asked for once. Whatever that one brings is what stays.
        const pages = ps > 0 ? Math.max(1, Math.ceil(this._total / ps)) : 1;
        if (stay && !stay.again && !rows.length && this._currentPage > pages) {
          this._currentPage = this.totalPages;
          this._fetchDynamic(false, { idx: stay.idx, again: true });
          return;
        }
        this._rows = rows;
        // What is on screen from here on: a page of that size, from that row
        this._shown = asked && rows.length ? {
          size: asked.size,
          offset: res.offset !== undefined ? Math.max(0, Math.floor(Number(res.offset)) || 0) : asked.offset,
        } : null;
        if (res.select_index !== undefined && res.select_index >= 0) {
          this._pendingFocusIdx = res.select_index;
        } else if (stay) {
          this._pendingFocusIdx = stay.idx;
        }
        this._renderPage(false, true, this._keyFetch === seq ? 'page' : '');
        this._syncColWidths();
        // The window changed its size while this page was on its way: it is
        // asked for again, if it came with another size than the one that fits
        this._askOwedSize();
      })
      .catch(err => {
        console.error('dynamic fetch error:', err);
        if (seq === this._fetchSeq) {
          this._fetching = false;
          if (!this.isConnected) { this._fetchLost = true; return; }
          this._pendingFocusIdx = null; // don't let it leak into a later render
          this._showError(err.message);
        }
      });
  }

  // ---
  // The answer of a query, read. An HTTP status of error is an error whatever
  // the body is: its text is the `error` of a JSON body, or the status.
  _readQueryResponse(response, def) {
    if (!response.ok) {
      const status = 'HTTP ' + response.status;
      return Promise.resolve(response.text()).then(text => {
        let msg = '';
        try {
          const body = JSON.parse(text);
          if (body && typeof body.error === 'string') msg = body.error;
        } catch (e) { /* not JSON: the status says it */ }
        return { error: msg || status };
      }, () => ({ error: status }));
    }
    def = def || this._queryDef;
    if (!def || def.response !== 'g-row') return response.json();
    return response.text().then(html => this._parseGRowResponse(html));
  }

  // ---
  _parseGRowResponse(html) {
    const tmp = document.createElement('template');
    tmp.innerHTML = html || '';
    const meta = tmp.content.querySelector('query-result');
    const rows = Array.from(tmp.content.querySelectorAll('g-row'))
      .filter(row => !row.closest('g-detail'))
      .map(row => this._rowObjectFromElement(row));
    const result = {};
    if (meta) {
      ['total', 'offset'].forEach(name => {
        if (meta.hasAttribute(name)) result[name] = parseInt(meta.getAttribute(name), 10) || 0;
      });
      if (meta.hasAttribute('eof')) result.eof = meta.getAttribute('eof') !== 'false';
      if (meta.hasAttribute('select-index')) result.select_index = parseInt(meta.getAttribute('select-index'), 10) || 0;
      if (meta.hasAttribute('remove')) result.remove = meta.getAttribute('remove') !== 'false';
    }
    return { result, data: rows };
  }

  // ---
  _navigateWithParams() {
    const qd = this._queryDef;
    // Shared encapsulated form; qd.target may be "_blank" (never navigates
    // the current page)
    closureFreeSubmit(null, qd.url, qd.method, {
      fields: this._resolveParams(),
      target: qd.target || '_self',
    });
  }

  // ---
  // The rows could not be had. The ones the grid had are not on show any
  // more, so they are not its rows either: no row is the current one, and
  // nothing is left for a shortcut or a footer button to act on. A dynamic
  // grid keeps its page and its total, so the page buttons still ask.
  _showError(msg) {
    this._rows = [];
    this._shown = null;
    this._sizeForget();
    if (!this._isDynamic) {
      this._allRows = [];
      this._total = 0;
      this._currentPage = 1;
      // The rows it asked for could not be had: it has none (see _fetchStatic)
      this._staticLoaded = false;
    }
    this._selectedIdx = -1;
    this._selectedAbs = -1;
    this._curRow = null;
    this._pendingFocusIdx = null;
    this._keepFocus(this._tbody);
    this._tbody.innerHTML = '';
    const tr = document.createElement(this._isCard ? 'div' : 'tr');
    const td = document.createElement(this._isCard ? 'div' : 'td');
    if (!this._isCard) td.colSpan = this._cols.length;
    td.className = 'dg-no-results';
    if (this._fetchError) {
      td.innerHTML = this._fetchError.innerHTML;
    } else {
      td.textContent = msg || 'Error loading data';
    }
    tr.appendChild(td);
    this._tbody.appendChild(tr);
    this._updatePagination();
    this._dispatchEmptySelection();
  }

  // ---
  _readDataAttrs(el) {
    const d = {};
    for (const attr of el.attributes) {
      if (attr.name.startsWith('data-')) d[attr.name.slice(5)] = attr.value;
    }
    return d;
  }

  // ---
  _cssLength(value) {
    const v = String(value || '').trim();
    if (!v) return '';
    if (/^-?\d+(\.\d+)?$/.test(v)) return v + 'px';
    return v;
  }

  // ---
  _normalizeAlign(value) {
    const align = String(value || '').trim().toLowerCase();
    return /^(left|center|right)$/.test(align) ? align : '';
  }

  // ---
  _normalizeFooterSide(value) {
    const side = String(value || '').trim().toLowerCase();
    return /^(left|center|right)$/.test(side) ? side : 'right';
  }

  // ---
  _applyColumnPresentation(el, col, isBodyCell) {
    if (col.width) {
      el.style.width = this._cssLength(col.width);
      if (isBodyCell) el.style.padding = '6px 4px';
    }
    if (col.align) {
      el.style.textAlign = col.align;
    } else if (col.width) {
      el.style.textAlign = 'center';
    }
  }

  // ---
  _cellContentWidth(cell) {
    // Prefer the batched cache (populated by _syncColWidths) so the
    // per-column auto-fit loop doesn't force a layout flush per cell; fall
    // back to a one-off measurement when there's no cache.
    if (this._widthCache && this._widthCache.has(cell)) return this._widthCache.get(cell);
    const cs = getComputedStyle(cell);
    const probe = document.createElement('span');
    probe.style.cssText = [
      'position:fixed',
      'left:-10000px',
      'top:-10000px',
      'visibility:hidden',
      'white-space:nowrap',
      'font:' + cs.font,
      'letter-spacing:' + cs.letterSpacing,
    ].join(';');
    probe.textContent = cell.textContent || '';
    document.body.appendChild(probe);
    const pad = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
    const width = Math.ceil(probe.getBoundingClientRect().width + pad + 2);
    probe.remove();
    return width;
  }

  // ---
  // Measure the text width of many cells with a SINGLE layout flush. The
  // previous path (append → getBoundingClientRect → remove, per cell, inside
  // the per-column loop) interleaved DOM writes with reads and forced one
  // reflow per cell — O(columns × rows) layout thrashing. Here every probe
  // goes into one offscreen container inserted once; the first read flushes
  // layout once and the rest are free (no mutation between reads). Returns a
  // Map(cell -> width) consumed by _cellContentWidth.
  _measureCellWidths(cells) {
    const cache = new Map();
    if (!cells.length) return cache;
    const container = document.createElement('div');
    // nowrap container + inline-block probes: each probe shrinks to its own
    // content width (a display:block child would stretch to the container).
    container.style.cssText = 'position:fixed;left:-10000px;top:-10000px;visibility:hidden;white-space:nowrap;';
    const probes = [];
    const pads = [];
    for (const cell of cells) {
      const cs = getComputedStyle(cell);
      const probe = document.createElement('span');
      probe.style.cssText = 'display:inline-block;white-space:nowrap;font:' + cs.font + ';letter-spacing:' + cs.letterSpacing + ';';
      probe.textContent = cell.textContent || '';
      container.appendChild(probe);
      probes.push(probe);
      pads.push(parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight));
    }
    document.body.appendChild(container); // single insertion → single layout invalidation
    for (let i = 0; i < cells.length; i++) {
      cache.set(cells[i], Math.ceil(probes[i].getBoundingClientRect().width + pads[i] + 2));
    }
    container.remove();
    return cache;
  }

  // ---
  _horizontalPadding(el) {
    if (!el) return 0;
    const cs = getComputedStyle(el);
    return (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
  }

  // ---
  _cssLengthPx(value, contextEl) {
    const css = this._cssLength(value);
    if (!css) return 0;
    if (css.endsWith('px')) return parseFloat(css) || 0;
    const probe = document.createElement('div');
    const cs = contextEl ? getComputedStyle(contextEl) : null;
    probe.style.cssText = [
      'position:fixed',
      'left:-10000px',
      'top:-10000px',
      'visibility:hidden',
      'box-sizing:border-box',
      'width:' + css,
      cs ? ('font:' + cs.font) : '',
    ].filter(Boolean).join(';');
    document.body.appendChild(probe);
    const width = probe.getBoundingClientRect().width;
    probe.remove();
    return width || 0;
  }

  // ---
  _buttonColumnMinWidth(col, th, columnCells) {
    if (!col || col.type !== 'btn') return 0;
    const items = Array.from(col.el.querySelectorAll('closure-btn'));
    if (!items.length) return 0;
    const context = columnCells[0] || th;
    const declaredWidth = items.reduce((sum, item) => {
      const width = this._cssLengthPx(item.getAttribute('width') || '', context);
      return sum + width;
    }, 0);
    if (declaredWidth <= 0) return 0;
    return Math.ceil(declaredWidth + this._horizontalPadding(context || th) + 2);
  }

  // ---
  _tagColumnMinWidth(col, th, columnCells) {
    if (!col || col.type !== 'tags' || !columnCells.length) return 0;
    const tagWidths = columnCells.flatMap(cell => this._tagWidths(cell));
    return Math.max(this._cellContentWidth(th), ...tagWidths, 0);
  }

  // ---
  _tagWidths(cell) {
    return Array.from(cell.querySelectorAll('.dg-tag')).map(tag => {
      return Math.ceil(tag.getBoundingClientRect().width + this._horizontalPadding(cell) + 2);
    });
  }

  // ---
  // What one cell asks of its column: its widest tag in a column of tags,
  // its text in any other
  _cellFitWidth(gridCol, cell) {
    if (gridCol && gridCol.type === 'tags') return Math.max(0, ...this._tagWidths(cell));
    return this._cellContentWidth(cell);
  }

  // ---
  // auto-fit is a list of words separated by commas: tells whether `word`
  // (grow, lazy) is one of them. The attribute is read each time.
  _autoFitHas(word) {
    return (this.getAttribute('auto-fit') || '').toLowerCase().split(',').some(w => w.trim() === word);
  }

  // ---
  // `noRows`: there is no row of data on screen — the row of the notice, if
  // any, is not measured
  _autoFitColumnWidth(idx, ths, gridCol, noRows) {
    const columnCells = noRows ? [] : Array.from(this._tbody.querySelectorAll('tr td:nth-child(' + (idx + 1) + ')'));
    if (gridCol && gridCol.type === 'tags') {
      return this._tagColumnMinWidth(gridCol, ths[idx], columnCells);
    }
    return Math.max(
      this._cellContentWidth(ths[idx]),
      this._buttonColumnMinWidth(gridCol, ths[idx], columnCells),
      ...columnCells.map(cell => this._cellContentWidth(cell))
    );
  }

  // ---
  get pageSize() {
    const ps = this.getAttribute('page-size');
    if (!ps || ps === 'all') return this._total;
    if (ps === 'auto') return this._calcAutoPageSize();
    return parseInt(ps, 10) || this._total;
  }

  // With no rows and no explicit size the page size is 0: one empty page,
  // not 0 / 0
  get totalPages() {
    const ps = this.pageSize;
    return ps > 0 ? Math.max(1, Math.ceil(this._total / ps)) : 1;
  }

  // ---
  // No header row: asked for with `headless`, or the rows are cards — there
  // are no columns to title
  _headless() { return this.hasAttribute('headless') || this._isCard; }

  // ---
  // The rows on screen: one element per row of the page — a <tr>, or a card.
  // Always the children of the body: a card is free markup, and may hold a
  // table of its own
  _rowEls() { return Array.from(this._tbody.children); }

  // ---
  // The row that says there are no rows, or that they could not be had: it
  // is not a row of data
  _isPlaceholder(rowEl) {
    const cell = rowEl && rowEl.firstElementChild;
    return !!cell && cell.classList.contains('dg-no-results');
  }

  // ---
  // The row on screen that holds `target` (where an event came from)
  _rowElOf(target) {
    let el = target && target.nodeType === 1 ? target : (target ? target.parentElement : null);
    while (el && el.parentElement !== this._tbody) el = el.parentElement;
    return el || null;
  }

  // ---
  // The data of the row painted at position i of the page on screen
  _rowAt(i) {
    if (i < 0 || !this._rows) return null;
    return (this._isDynamic ? this._rows[i] : this._rows[(this._currentPage - 1) * this.pageSize + i]) || null;
  }

  // ---
  _calcAutoPageSize() {
    const wrap = this._wrap;
    if (!wrap) return 10;
    const theadH = this._headless() ? 0 : (this._headTable ? this._headTable.offsetHeight : 32);
    const paginH = this.hasAttribute('footerless') ? 0 : (this._pagination ? this._pagination.offsetHeight : 36);
    const ROW_H = 34;
    const minRows = parseInt(this.getAttribute('min-rows'), 10) || 1;
    const maxRows = parseInt(this.getAttribute('max-rows'), 10) || 999;
    const available = wrap.clientHeight - theadH - paginH - 4;
    const calc = Math.floor(available / ROW_H);
    return Math.max(minRows, Math.min(maxRows, calc));
  }

  // ---
  _build() {
    // Clear children
    const origHTML = this.innerHTML;
    this.innerHTML = '';

    // Wrap
    this._wrap = document.createElement('div');
    this._wrap.className = 'dg-wrap';

    // Head table (skipped when the grid has the `headless` attribute, and
    // when its rows are cards)
    if (!this._headless()) {
      const headWrap = document.createElement('div');
      headWrap.className = 'dg-thead-wrap';
      this._headTable = document.createElement('table');
      this._headTable.className = 'dg-table dg-head-table';
      const thead = document.createElement('thead');
      const headRow = document.createElement('tr');
      this._cols.forEach(col => {
        const th = document.createElement('th');
        this._applyColumnPresentation(th, col, false);
        if (col.collapse) th.className = 'dg-col-collapse';
        if (col.type === 'actions') {
          th.textContent = '⋮';
          th.title = col.label || 'Actions';
          th.style.textAlign = 'right';
        } else if (col.type === 'btn') {
          th.textContent = col.label || '';
          th.title = col.label || col.name;
        } else {
          th.textContent = col.label || '';
        }
        th.addEventListener('click', () => {
          this.dispatchEvent(new CustomEvent('header-click', { detail: { column: col.name }, bubbles: true }));
        });
        headRow.appendChild(th);
      });
      thead.appendChild(headRow);
      this._headTable.appendChild(thead);
      headWrap.appendChild(this._headTable);
      this._wrap.appendChild(headWrap);
    }

    // Body table
    this._bodyWrap = document.createElement('div');
    this._bodyWrap.className = 'dg-table-wrap';

    if (this._isCard) {
      // Cards: a plain list, one block per row. Not a table, so the markup
      // of a card keeps the look its page gives it — a table inside included
      this._bodyTable = document.createElement('div');
      this._bodyTable.className = 'dg-cards';
      this._tbody = this._bodyTable;
    } else {
      this._bodyTable = document.createElement('table');
      this._bodyTable.className = 'dg-table';
      this._tbody = document.createElement('tbody');
      this._bodyTable.appendChild(this._tbody);
    }
    this._bodyWrap.appendChild(this._bodyTable);
    this._wrap.appendChild(this._bodyWrap);

    // Pagination (skipped when the grid has the `footerless` attribute)
    const ps = this.getAttribute('page-size');
    if (ps && ps !== 'all' && !this.hasAttribute('footerless')) {
      this._pagination = document.createElement('div');
      this._pagination.className = 'dg-pagination';
      this._buildPagination();
      this._wrap.appendChild(this._pagination);
    }

    this.appendChild(this._wrap);

    // Auto page-size: set height BEFORE first render
    if (ps === 'auto') {
      this._setAutoHeight();
    }

    // Render first page
    this._renderPage();
    this._syncColWidths();
    // A detail that starts with no rows is waiting for a row of its master
    // (see _detailClear), and has just said that it has none
    this._detailIdle = !!this._detailOf && this._selectedIdx < 0;
    // max-rows cap: applies regardless of page-size mode (e.g. with
    // page-size="all" + static data, this limits visible rows and scrolls
    // the body for the rest).
    this._applyMaxHeight();

    // Events
    this._setupEvents();
    this._setupMasterDetail();
    this._setupAutoFitResizeObserver();
    this._setupFillObserver();

    // Auto-focus
    if (this.hasAttribute('autofocus')) this.focus();

    // Auto page-size: observe resize
    if (ps === 'auto' && !this._onWinResize) {
      this._onWinResize = () => this._refreshAutoLayout();
      window.addEventListener('resize', this._onWinResize);
    }
  }

  // ---
  _setupAutoFitResizeObserver() {
    if (!this.hasAttribute('auto-fit') || !window.ResizeObserver || this._autoFitResizeObserver) return;
    this._autoFitLastWidth = Math.floor(this._bodyWrap ? this._bodyWrap.clientWidth : this.clientWidth);
    this._autoFitResizeObserver = new ResizeObserver(() => {
      if (this._autoFitResizeRaf) cancelAnimationFrame(this._autoFitResizeRaf);
      this._autoFitResizeRaf = requestAnimationFrame(() => {
        const width = Math.floor(this._bodyWrap ? this._bodyWrap.clientWidth : this.clientWidth);
        if (!width || width === this._autoFitLastWidth) return;
        this._autoFitLastWidth = width;
        this._syncColWidths();
      });
    });
    this._autoFitResizeObserver.observe(this._bodyWrap || this);
  }

  // ---
  // A detail follows its master by the id, not by the element: the master
  // may come to the page after the detail, and be replaced by another grid
  // with the same id. So the detail listens on the document — in the capture
  // phase, where a listener of the page that stops the event on its way up
  // does not leave it blind — and attends the events of the element that has
  // that id. It listens while it is in the page.
  _setupMasterDetail() {
    if (!this._detailOf || this._masterDetailBound || !this.isConnected) return;
    this._masterDetailBound = true;
    if (!this._onMasterEvent) {
      // Not what a master tells again on its way back to the page to a
      // detail that has read it since it left (_sayWhatChangedOut)
      const fromMaster = e => !!e.target && e.target !== this && e.target.id === this._detailOf &&
        !(e.target._tellingBack && e.target._readBy && e.target._readBy.has(this));
      this._onMasterEvent = e => {
        if (fromMaster(e)) this._refreshFromMaster(e.detail ? e.detail.row : null);
      };
      // The row of the master was refreshed in place: read it again, staying
      // on the page and the position the user is on
      this._onMasterUpdate = e => {
        if (!fromMaster(e) || !e.detail || !this._masterRow || e.detail.row !== this._masterRow) return;
        this._refreshFromMaster(this._masterRow, true);
      };
    }
    document.addEventListener(this._detailEvent, this._onMasterEvent, true);
    document.addEventListener('row-update', this._onMasterUpdate, true);
    // The row the master has now. A master that is not in the page gives
    // none: when it comes, its first paint says its row.
    const master = this._masterGrid();
    this._refreshFromMaster((master && master.selectedRow) || null);
    // The master knows who has read it since it left the page, if it did
    if (master) (master._readBy || (master._readBy = new WeakSet())).add(this);
  }

  // ---
  // The grid named by `detail-of`, looked for each time it is needed
  _masterGrid() {
    const master = this._detailOf ? document.getElementById(this._detailOf) : null;
    return master !== this ? master : null;
  }

  // ---
  // The master has another current row, or none. A detail has nothing to
  // show while its master gives it nothing: no current row or, when the
  // detail is filtered by a key, a row with no value in that field.
  // `inPlace`: it is the row the detail was reading, refreshed in place. The
  // detail reads it again and stays where the user is: on its page and its
  // position. Any other row of the master starts on the first page, first row.
  _refreshFromMaster(row, inPlace) {
    this._masterRow = row || null;
    // What the master says now is what the detail shows: an answer that was
    // lost while the detail was out of the page is not asked for again
    this._fetchLost = false;
    const byKey = !!this._detailKey && !this._detailRows;
    let masterValue;
    if (this._masterRow && byKey) {
      masterValue = this._readPath(this._masterRow, this._detailMasterKey);
      if (masterValue === null || masterValue === '') masterValue = undefined;
    }
    if (!this._masterRow || (byKey && masterValue === undefined)) {
      this._detailClear();
      return;
    }
    // The place to stay on. A detail that had nothing to show has none
    const keep = inPlace && !this._detailIdle ? this._place() : null;
    this._detailIdle = false;
    if (!keep) {
      this._currentPage = 1;
      this._selectedIdx = 0;
      this._selectedAbs = 0;
    }

    if (this._detailRows) {
      const rows = this._readPath(this._masterRow, this._detailRows);
      this._setRows(Array.isArray(rows) ? rows : [], keep);
      return;
    }

    if (this._detailKey) {
      this._detailFilters = {};
      this._detailFilters[this._detailKey] = String(masterValue);
      this._filters = { ...(this._filters || {}), ...this._detailFilters };
      // A detail that asks for all its rows and filters them by itself asks
      // for them once, at the first row its master gives it: from then on the
      // key filters the rows it has. A request on its way is enough: its
      // answer is filtered by the key the detail has when it comes
      if (this._filtersItself() && !this._staticLoaded) {
        if (!this._staticAsking()) this._fetchStatic();
        return;
      }
      this._applyFilterMode(keep);
      return;
    }

    if (this._isDynamic) {
      this._fetchDynamic(false, keep);
    } else if (this._isStaticByRequest) {
      if (keep) this._keepPlace = keep;
      this._fetchStatic();
    } else {
      if (keep) this._stayOn(keep);
      this._renderPage();
    }
  }

  // ---
  // `keep`: the page and the position to stay on (see _stayOn)
  _setRows(rows, keep) {
    this._allRows = rows || [];
    this._applyFilters();
    if (keep) this._stayOn(keep);
    this._renderPage();
    this._syncColWidths();
  }

  // ---
  // With every row of the grid here, the place to stay on. A page that is no
  // longer there is the last one there is; a position that is no longer
  // there is the last row of the page (_renderPage sees to that).
  _stayOn(keep) {
    this._currentPage = Math.min(keep.page, this.totalPages);
    this._pendingFocusIdx = keep.idx;
  }

  // ---
  // The master gives nothing: the detail is left with no rows and no current
  // row, and says so once. An answer that is on its way is for a row the
  // master no longer gives: it is not painted when it comes. While this
  // lasts (_detailIdle) the detail asks for nothing and paints nothing: a
  // filter is kept for the next row of the master, refresh() does nothing.
  _detailClear() {
    if (this._detailKey) {
      delete this._detailFilters[this._detailKey];
      if (this._filters) delete this._filters[this._detailKey];
    }
    if (this._detailIdle) return;
    this._detailIdle = true;
    // A request for all the rows that is on its way is dropped with the
    // rest: the next row of the master asks for them again
    if (this._staticAsking()) this._staticLoaded = false;
    this._fetchSeq = (this._fetchSeq || 0) + 1;
    this._fetching = false;
    this._keyFetch = 0;
    this._fetchLost = false;
    this._pendingFocusIdx = null;
    this._currentPage = 1;
    this._rows = [];
    this._shown = null;
    this._sizeForget();
    this._total = 0;
    // Rows filtered by the key stay for the next row of the master: those
    // written in the page, and those a detail asked for once and filters by
    // itself. Any others came from the master or from a server
    if (!this._detailKey || this._detailRows || (this._queryDef && !this._filtersItself())) this._allRows = [];
    this._renderPage();
    this._syncColWidths();
  }

  // ---
  // `keep`: the filter is the one it was and the grid stays on that page and
  // that position (a detail whose row of the master was refreshed in place)
  _applyFilterMode(keep) {
    // Dynamic grids default to re-fetching with the live filter values —
    // their _allRows is empty, so local filtering would blank the grid
    const filterMode = this.getAttribute('filter') || (this._isDynamic ? 'fetch' : 'local');
    const asks = filterMode === 'fetch' && !!this._queryDef;
    if (!keep) {
      this._currentPage = 1;
      this._selectedIdx = 0;
      this._selectedAbs = 0;
    }
    if (asks) {
      // The place goes with the request. A grid that asks for all its rows
      // (static) asks for all of them again, with the filter
      if (this._isDynamic) {
        this._fetchDynamic(false, keep ? { idx: keep.idx } : null);
      } else {
        if (keep) this._keepPlace = keep;
        this._fetchStatic();
      }
    } else if (filterMode === 'navigate' && this._queryDef) {
      this._navigateWithParams();
    } else {
      this._applyFilters();
      if (keep) this._stayOn(keep);
      this._renderPage();
      this._syncColWidths();
    }
  }

  // ---
  _readPath(obj, path) {
    if (!obj || !path) return undefined;
    return path.split('.').reduce((cur, part) => {
      if (cur === undefined || cur === null) return undefined;
      return cur[part];
    }, obj);
  }

  // ---
  _setupFillObserver() {
    if (this.getAttribute('page-size') !== 'auto' || !window.ResizeObserver || this._fillResizeObserver) return;
    const fillSelector = this.getAttribute('fill-stop') || this.getAttribute('fill-reserve') || '';
    const target = this._fillTargetElement();
    if (!target && (!fillSelector || parseInt(fillSelector, 10) > 0)) return;
    if (!target) {
      // The target may simply be rendered later (deferred), so we retry — but
      // a typo'd selector (e.g. fill-stop="#nope") would never match and loop
      // at 60fps forever. Cap the retries (~1s) and warn instead of burning CPU.
      if ((this._fillObserverRetries = (this._fillObserverRetries || 0) + 1) > 60) {
        console.warn('closure-data-grid: fill target "' + fillSelector +
          '" not found after ~1s — giving up (check fill-stop / fill-reserve).');
        return;
      }
      if (!this._fillObserverRetry) {
        this._fillObserverRetry = requestAnimationFrame(() => {
          this._fillObserverRetry = 0;
          this._setupFillObserver();
        });
      }
      return;
    }
    this._fillObserverRetries = 0; // target found — reset for any future re-setup
    this._fillResizeObserver = new ResizeObserver(() => {
      if (this._fillResizeRaf) cancelAnimationFrame(this._fillResizeRaf);
      this._fillResizeRaf = requestAnimationFrame(() => this._refreshAutoLayout(true));
    });
    this._fillResizeObserver.observe(target);
    this._renderedChildren(target).forEach(child => this._fillResizeObserver.observe(child));
  }

  // ---
  // `reserve`: the pass comes from what is reserved below the grid, which
  // changed its height (see _setupFillObserver). Any other pass is the
  // window's: its `resize`, or a call made by program.
  _refreshAutoLayout(reserve) {
    if (this.getAttribute('page-size') !== 'auto') return;
    // A new layout changes how many rows fit, not the row the user is on:
    // keep it selected, on the page where it falls now. Without this the
    // render below went back to the first row of the page.
    const keep = this._selectedIdx;
    const abs = (keep >= 0 && !this._isDynamic) ? (this._currentPage - 1) * this.pageSize + keep : -1;
    this._setAutoHeight();
    // A grid that asks by pages has the rows of one page, and now another
    // number of rows fits (see _sizeMoved). The box has taken its height;
    // the rows and the footer stay as they are, counted from where they
    // are, and nothing is said: no row changed. A pass of the window asks
    // for the page again with the size that fits. What is reserved below
    // never asks: where its height goes with the row, each row would ask.
    if (this._sizeMoved()) {
      if (keep >= 0) this._selectedAbs = this._shown.offset + keep;
      this._syncColWidths();
      this._updatePagination();
      if (!reserve) this._askBySize();
      return;
    }
    if (!reserve) {
      // The size on screen is the one that fits: nothing is left to ask for.
      // But a page that is on its way was asked for with the size that
      // fitted then: if it comes with another one, it is asked for again
      this._sizeForget();
      if (this._fetching && this._wrap.clientHeight) this._sizeOwed = true;
    }
    const ps = this.pageSize;
    if (abs >= 0 && ps > 0) {
      this._currentPage = Math.floor(abs / ps) + 1;
      this._pendingFocusIdx = abs % ps;
    } else if (keep >= 0) {
      // A dynamic grid holds one page of the server: same place in it
      this._pendingFocusIdx = keep;
    }
    const newTp = this.totalPages;
    if (this._currentPage > newTp) this._currentPage = newTp;
    // A dynamic grid counts the place of a row from the page size. The row
    // it keeps is the same row: row-focus is not to announce it as another
    // one.
    if (this._isDynamic && keep >= 0) this._selectedAbs = (this._currentPage - 1) * ps + keep;
    this._renderPage();
    this._syncColWidths();
    this._updatePagination();
  }

  // ---
  // A grid that asks by pages with page-size="auto" asks for a page with the
  // number of rows that fit at that moment. _shown keeps, of the page on
  // screen, that size and where its rows start in the whole list. The size
  // has moved when it is not the one that fits now (`fits`, when the caller
  // has it): the box changed its height after the page was asked for. Until
  // a page is asked for again the rows on screen are not a page of the size
  // that fits, so the footer and the place of a row are counted from where
  // those rows are (_updatePagination, _pageStart), and so is whatever is
  // asked for next (_place, _goPage). Never true for a grid that has all
  // its rows, nor with any other page-size.
  _sizeMoved(fits) {
    const s = this._shown;
    return !!s && this._rows.length > 0 && this.getAttribute('page-size') === 'auto' &&
      s.size !== (fits === undefined ? this.pageSize : fits);
  }

  // ---
  // The place in the whole list of the first row of the page on screen
  _pageStart() {
    const ps = this.pageSize;
    return this._sizeMoved(ps) ? this._shown.offset : (this._currentPage - 1) * ps;
  }

  // ---
  // The place the grid is on, for a reload in place to stay on: its page,
  // and the position of the current row in it (the first one when there is
  // none). With the size moved (_sizeMoved) it is the page that holds that
  // row with the size that fits, and the grid is put on it: the request
  // that follows asks for that page.
  _place() {
    let idx = this._selectedIdx < 0 ? 0 : this._selectedIdx;
    const ps = this.pageSize;
    if (ps > 0 && this._sizeMoved(ps)) {
      const at = this._shown.offset + idx;
      this._currentPage = Math.floor(at / ps) + 1;
      idx = at % ps;
    }
    return { page: this._currentPage, idx };
  }

  // ---
  // The window changed its size and the page on screen has another size
  // than the one that fits (_sizeMoved): the grid asks for the page that
  // holds the current row with the size that fits, as a reload in place.
  // Only a pass of the window gets here (_refreshAutoLayout): what is
  // reserved below the grid never asks.
  // - Not with a request for rows on its way, nor with a navigation key down
  //   (while a key is kept down the grid asks for nothing): the request is
  //   owed, and made when that answer is painted or the key is released
  //   (_askOwedSize).
  // - Not for a grid that is not painted: it has no box to count rows in.
  //   Nothing is owed for it either.
  // - The first request goes at once. One that would follow it closely
  //   waits until the size that fits has stopped changing (`settled`: the
  //   wait is over), so a window that is being dragged asks at its first
  //   row and at its last one, not at each row in between. Only another
  //   size starts the wait again, not each pass.
  _askBySize(settled) {
    const fits = this.pageSize;
    if (!this._sizeMoved(fits) || !this.isConnected || !this._wrap.clientHeight) return;
    if (this._fetching || this._navKey) { this._sizeOwed = true; return; }
    const wait = ClosureDataGrid._sizeWait;
    if (!settled) {
      const waiting = !!this._sizeTimer;
      if (waiting && fits === this._sizeSeen) return;
      if (waiting || (this._sizeAskedAt != null && performance.now() - this._sizeAskedAt < wait)) {
        clearTimeout(this._sizeTimer);
        this._sizeSeen = fits;
        this._sizeTimer = setTimeout(() => { this._sizeTimer = 0; this._askBySize(true); }, wait);
        return;
      }
    }
    this._sizeAskedAt = performance.now();
    this._reloadPage();
  }

  // ---
  // Makes the request a change of the size of the window left owed, if it
  // left one and the size that fits is still another one
  _askOwedSize() {
    if (!this._sizeOwed) return;
    this._sizeOwed = false;
    this._askBySize();
  }

  // ---
  // Nothing is scheduled nor owed for a change of size: a request for rows
  // was made, the rows are gone, or the grid left the page
  _sizeForget() {
    this._sizeOwed = false;
    if (this._sizeTimer) { clearTimeout(this._sizeTimer); this._sizeTimer = 0; }
  }

  // ---
  _buildPagination() {
    const p = this._pagination;
    p.innerHTML = '';
    this._appendFooterButtons(p, 'left');

    const nav = document.createElement('div');
    nav.className = 'dg-pagination-group';
    const btns = ['⏮', '◀', '▶', '⏭'];
    const titles = ['First', 'Previous', 'Next', 'Last'];
    this._pageButtons = [];
    btns.forEach((icon, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dg-page-btn';
      btn.tabIndex = -1;
      btn.title = titles[i];
      btn.textContent = icon;
      this._pageButtons.push(btn);
      nav.appendChild(btn);
    });
    this._pageInfo = document.createElement('span');
    this._pageInfo.className = 'dg-page-info';
    nav.insertBefore(this._pageInfo, this._pageButtons[2]);
    p.appendChild(nav);

    this._appendFooterButtons(p, 'center');

    const sep = document.createElement('div');
    sep.className = 'dg-pagination-sep';
    p.appendChild(sep);

    this._recordsInfo = document.createElement('span');
    p.appendChild(this._recordsInfo);

    if (this.hasAttribute('show-page-size')) {
      this._pageSizeInfo = document.createElement('span');
      this._pageSizeInfo.style.color = 'var(--text-muted, #6b7280)';
      p.appendChild(this._pageSizeInfo);
    }

    // Refresh button
    if (this.hasAttribute('refresh-button')) {
      const refreshBtn = document.createElement('button');
      refreshBtn.type = 'button';
      refreshBtn.className = 'dg-page-btn';
      refreshBtn.tabIndex = -1;
      refreshBtn.title = 'Refresh';
      refreshBtn.textContent = '↻';
      refreshBtn.addEventListener('click', () => {
        const e = new CustomEvent('grid-refresh', { bubbles: true, cancelable: true });
        if (this.dispatchEvent(e)) this.refresh();
      });
      p.appendChild(refreshBtn);
    }

    this._appendFooterButtons(p, 'right');

    // Button events
    this._pageButtons[0].addEventListener('click', () => this._goPage('first'));
    this._pageButtons[1].addEventListener('click', () => this._goPage(-1));
    this._pageButtons[2].addEventListener('click', () => this._goPage(+1));
    this._pageButtons[3].addEventListener('click', () => this._goPage('last'));
  }

  // ---
  _appendFooterButtons(parent, side) {
    const groups = (this._footerButtons || []).filter(group => group.side === side);
    if (!groups.length) return;
    const wrap = document.createElement('div');
    wrap.className = 'dg-pagination-group dg-footer-buttons dg-footer-buttons-' + side;
    groups.forEach(group => {
      Array.from(group.el.querySelectorAll('closure-btn')).forEach(item => {
        wrap.appendChild(this._createFooterButton(item));
      });
    });
    if (wrap.childNodes.length) parent.appendChild(wrap);
  }

  // ---
  _createFooterButton(item) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'dg-page-btn dg-footer-btn';
    btn.tabIndex = -1;
    const icon = item.getAttribute('icon') || '';
    const label = item.getAttribute('label') || item.textContent.trim();
    btn.textContent = [icon, label].filter(Boolean).join(icon && label ? ' ' : '') || '•';
    btn.title = item.getAttribute('title') || label || item.getAttribute('data-action') || '';
    const width = this._cssLength(item.getAttribute('width') || '');
    if (width) {
      btn.style.width = width;
      btn.style.minWidth = width;
      btn.style.maxWidth = width;
    }
    if (this._defDisabled(item)) btn.disabled = true;
    btn.addEventListener('click', e => {
      e.stopPropagation();
      this._executeAction(this._actionDefFromElement(item));
    });
    return btn;
  }

  // ---
  // A button of the definition (<closure-btn>, <closure-btn-item>) that says
  // `disabled`: the button the grid makes from it is disabled too. Read as
  // <closure-btn> reads it.
  _defDisabled(el) {
    const v = el.getAttribute('disabled');
    return v === '' || v === 'disabled' || v === 'true';
  }

  // ---
  _updatePagination() {
    if (!this._pagination) return;
    // With the size moved (see _sizeMoved) the footer tells the page that is
    // on screen: counted from where its rows start, and with the size it
    // was asked with
    const fits = this.pageSize;
    const moved = this._sizeMoved(fits);
    const ps = moved ? this._shown.size : fits;
    const tp = moved ? Math.max(1, Math.ceil(this._total / ps)) : this.totalPages;
    const first = moved ? this._shown.offset : (this._currentPage - 1) * ps;
    const cp = moved ? Math.floor(first / ps) + 1 : this._currentPage;
    this._pageInfo.textContent = cp + ' / ' + tp;
    const start = first + 1;
    const end = Math.min(first + ps, this._total);
    this._recordsInfo.textContent = this._total > 0 ? 'Records ' + start + '–' + end + ' of ' + this._total : 'No records';
    if (this._pageSizeInfo) this._pageSizeInfo.textContent = ' · ' + ps + '/p';
    const atStart = moved ? first <= 0 : cp === 1;
    const atEnd = moved ? first + this._rows.length >= this._total : cp >= tp;
    this._pageButtons[0].disabled = atStart;
    this._pageButtons[1].disabled = atStart;
    this._pageButtons[2].disabled = atEnd;
    this._pageButtons[3].disabled = atEnd;

  }

  // ---
  // `byKey`: the keyboard asked for the page (see _keyPage)
  _goPage(dir, byKey) {
    // With the size moved (see _sizeMoved) the pages of the size that fits
    // do not start where the page on screen does. The next page is then the
    // one that holds the row after the last one on screen, and the previous
    // page the one that holds the row before the first: that row is the
    // current one, and no row is skipped
    const fits = this.pageSize;
    if ((dir === 1 || dir === -1) && fits > 0 && this._sizeMoved(fits)) {
      const at = dir === 1 ? this._shown.offset + this._rows.length : this._shown.offset - 1;
      if (at < 0 || at >= this._total) return;
      this._currentPage = Math.floor(at / fits) + 1;
      this._pendingFocusIdx = at % fits;
      this._fetchDynamic(byKey);
      return;
    }
    const tp = this.totalPages;
    const newPage = dir === 'first' ? 1 : dir === 'last' ? tp : this._currentPage + dir;
    if (newPage < 1 || newPage > tp) return;
    this._currentPage = newPage;
    const focusLast = (dir === -1 || dir === 'last');
    if (this._isDynamic) {
      // Applied after the fetch renders (server select-index wins if set)
      this._pendingFocusIdx = focusLast ? this.pageSize - 1 : 0;
      this._fetchDynamic(byKey);
    } else {
      this._renderPage(focusLast, false, byKey ? 'local' : '');
      this._syncColWidths();
    }
  }

  // ---
  // The keyboard asks for another page. A new press always gets it. A key
  // kept down (a repetition) goes on by itself where the rows are all here.
  // In a dynamic grid it asks the server for nothing (key-hold="stop", the
  // default) or for one page at a time (key-hold="page"): none while one is
  // on its way, and the key goes on from the page that comes. Ctrl+Home and
  // Ctrl+End kept down do nothing more, in any grid: the first press went
  // there, and there is nowhere left to go.
  _keyPage(dir, repeat) {
    if (repeat && (dir === 'first' || dir === 'last')) return;
    if (repeat && this._isDynamic &&
        ((this.getAttribute('key-hold') || '').toLowerCase() !== 'page' || this._fetching)) return;
    this._goPage(dir, true);
  }

  // ---
  // A key with no rows of data on screen: none at all, or the row that says
  // so, or that they could not be had. The keys that move through the rows
  // do there what the page buttons of the footer do — they ask for a page,
  // where there is one to go to — so the keyboard can leave a page that
  // failed. A key kept down follows the rules of always (_keyPage).
  _keyNoRows(e) {
    if (!this._pagination) return;
    const k = e.key;
    const dir = k === 'ArrowUp' || k === 'PageUp' ? -1
      : k === 'ArrowDown' || k === 'PageDown' ? +1
      : !e.ctrlKey ? 0 : k === 'Home' ? 'first' : k === 'End' ? 'last' : 0;
    if (!dir) return;
    const tp = this.totalPages;
    const page = dir === 'first' ? 1 : dir === 'last' ? tp : this._currentPage + dir;
    if (page < 1 || page > tp || page === this._currentPage) return;
    e.preventDefault();
    this._bodyTable.classList.add('kb-nav');
    this._navKey = k;
    this._keyPage(dir, e.repeat);
  }

  // ---
  // `el` is about to be taken away to be painted again: the body, or one
  // row. A focus that is on something of it — a button of a card — would go
  // with it and leave the keyboard with nobody, so the grid takes it. Not
  // from a field: the keyboard was the field's, and what is being typed
  // must not turn into shortcuts.
  _keepFocus(el) {
    const act = document.activeElement;
    if (!act || act === this || !el.contains(act)) return;
    let deep = act;
    while (deep.shadowRoot && deep.shadowRoot.activeElement) deep = deep.shadowRoot.activeElement;
    if (deep.isContentEditable ||
        deep.closest('input, textarea, select, closure-select, credential-pwd')) return;
    this.focus({ preventScroll: true });
  }

  // ---
  // `byKey`: the keyboard brought the page — 'local' with rows that were
  // here, 'page' with a page that came from the server (see _selectRow)
  _renderPage(focusLast, isDynamicData, byKey) {
    let pageRows;
    if (this._isDynamic) {
      // _rows always holds exactly the server's current page — slicing
      // by absolute offset would blank out pages > 1 (e.g. when the
      // auto-layout resize path re-renders)
      pageRows = this._rows;
    } else {
      const ps = this.pageSize;
      if (this._startAt != null) {
        // Inline rows with a <query-result>: land on that row (one-shot)
        const at = Math.min(this._startAt, this._rows.length - 1);
        this._startAt = null;
        if (at > 0 && ps > 0) {
          this._currentPage = Math.floor(at / ps) + 1;
          this._pendingFocusIdx = at % ps;
        }
      }
      const start = (this._currentPage - 1) * ps;
      pageRows = this._rows.slice(start, start + ps);
    }

    this._keepFocus(this._tbody);
    this._tbody.innerHTML = '';
    this._fitWhole = null; // other rows: the next fit measures them all

    if (pageRows.length === 0) {
      this._selectedIdx = -1;
      this._selectedAbs = -1;
      this._curRow = null;
      this._pendingFocusIdx = null;
      if (this._noResults) {
        const cell = document.createElement(this._isCard ? 'div' : 'td');
        if (!this._isCard) cell.colSpan = this._cols.length;
        cell.className = 'dg-no-results';
        cell.innerHTML = this._noResults.innerHTML;
        const tr = document.createElement(this._isCard ? 'div' : 'tr');
        tr.appendChild(cell);
        this._tbody.appendChild(tr);
      }
      this._updatePagination();
      this._dispatchEmptySelection();
      return;
    }

    // No click listener on the row: the body selects it (see _setupEvents)
    pageRows.forEach((row, i) => {
      this._tbody.appendChild(this._createRow(row, i));
    });

    // Focus row — a pending index (server select-index, or paging
    // backwards in dynamic mode) takes precedence
    let focusIdx = focusLast ? pageRows.length - 1 : 0;
    if (this._pendingFocusIdx != null) {
      focusIdx = Math.max(0, Math.min(this._pendingFocusIdx, pageRows.length - 1));
      this._pendingFocusIdx = null;
    }
    this._selectRow(focusIdx, byKey);

    this._updatePagination();
  }

  // ---
  // A row painted as a card: the markup of <grid-card>, with the fields of
  // the row written by the binding attributes (those of <closure-row-viewer>).
  // It is made and bound inside a <template>, where no component works yet:
  // each one gets its value as plain content and builds itself from it when
  // the card reaches the page — as it would with markup sent by a server
  _createCard(row) {
    const card = document.createElement('div');
    card.className = 'dg-card';
    const tpl = document.createElement('template');
    tpl.innerHTML = this._cardMarkup;
    closureBindRow(tpl.content, row);
    card.appendChild(tpl.content);
    return card;
  }

  // ---
  _createRow(row, i) {
    if (this._isCard) return this._createCard(row);
    const tr = document.createElement('tr');
    this._cols.forEach(col => {
      const td = document.createElement('td');
      const val = row[col.name] === undefined || row[col.name] === null ? '' : row[col.name];

      if (col.collapse) { td.className = 'dg-col-collapse'; td.title = String(val); }
      this._applyColumnPresentation(td, col, true);

      if (col.mapId) {
        const map = document.getElementById(col.mapId);
        const resolved = map ? map.resolve(val) : null;
        if (resolved) {
          const span = document.createElement('span');
          span.textContent = resolved.icon || val;
          span.title = resolved.label || val;
          if (resolved.color) span.style.color = resolved.color;
          if (resolved.size) span.style.fontSize = resolved.size;
          td.appendChild(span);
        } else {
          td.textContent = val;
        }
      } else if (col.type === 'actions') {
        td.style.textAlign = 'right'; // match the right-aligned header (the ⋮)
        const items = Array.from(col.el.querySelectorAll('closure-btn-item'));
        const wrap = document.createElement('div');
        wrap.style.cssText = 'position:relative;display:inline-block;';
        const btn = document.createElement('button');
        btn.type = 'button'; btn.textContent = '☰'; btn.tabIndex = -1;
        btn.style.cssText = 'border:1px solid var(--dg-border, var(--border, #e5e7eb));border-radius:4px;background:#fff;cursor:pointer;font-size:14px;padding:2px 6px;';
        const panel = document.createElement('div');
        // The Popover API renders the menu in the top layer, so it escapes
        // the grid body's overflow:auto clipping — the menu on the last
        // rows is no longer cut off. Where unsupported, the fallback uses
        // position:fixed (same trigger-rect positioning), which also escapes
        // the clipping — only the native light-dismiss niceties are lost.
        const usePopover = typeof panel.showPopover === 'function'
          && Object.prototype.hasOwnProperty.call(HTMLElement.prototype, 'popover');
        const panelLook = 'background:#fff;border:1px solid var(--dg-border, var(--border, #e5e7eb));border-radius:6px;box-shadow:0 4px 16px rgba(0,0,0,0.12);z-index:100;overflow:hidden;';
        if (usePopover) {
          panel.popover = 'auto';
          // No inline display: the UA keeps [popover] hidden until open.
          // Position is fixed and recomputed from the trigger on each open.
          panel.style.cssText = 'position:fixed;margin:0;inset:auto;min-width:max-content;' + panelLook;
        } else {
          // Fallback also uses position:fixed (coords set per-open from the
          // trigger rect) so it escapes the grid's overflow clipping just like
          // the popover — last-row menus are no longer cut off on browsers
          // without the Popover API.
          panel.style.cssText = 'display:none;position:fixed;margin:0;inset:auto;min-width:max-content;' + panelLook;
        }
        const closePanel = () => {
          if (usePopover) { if (panel.matches(':popover-open')) panel.hidePopover(); }
          else { panel.style.display = 'none'; panel.classList.remove('dg-action-panel-open'); }
        };
        // Shared positioning (fixed coords from the trigger's viewport rect);
        // used by both the popover (on beforetoggle) and the fallback (on open).
        const positionPanel = () => {
          const r = btn.getBoundingClientRect();
          panel.style.left = 'auto';
          panel.style.right = (window.innerWidth - r.right) + 'px';
          if (r.bottom > window.innerHeight * 0.6) {
            panel.style.top = 'auto';
            panel.style.bottom = (window.innerHeight - r.top + 2) + 'px';
          } else {
            panel.style.bottom = 'auto';
            panel.style.top = (r.bottom + 2) + 'px';
          }
        };
        items.forEach(item => {
          const mi = document.createElement('button');
          mi.type = 'button'; mi.tabIndex = -1;
          mi.textContent = item.getAttribute('icon') || '•';
          mi.title = item.getAttribute('data-action') || '';
          mi.style.cssText = 'display:flex;align-items:center;justify-content:center;padding:8px 12px;cursor:pointer;font-size:16px;border:none;border-bottom:1px solid var(--dg-border, var(--border, #e5e7eb));background:none;width:100%;';
          if (this._defDisabled(item)) {
            mi.disabled = true;
            mi.style.opacity = '0.4';
            mi.style.cursor = 'not-allowed';
          }
          mi.addEventListener('click', (e) => {
            e.stopPropagation(); closePanel();
            this._selectRow(i);
            this._executeAction(this._actionDefFromElement(item));
          });
          panel.appendChild(mi);
        });
        if (panel.lastChild) panel.lastChild.style.borderBottom = 'none';
        if (usePopover) {
          // The invoker drives the toggle natively; the browser also gives
          // us light-dismiss (outside click / Esc) and auto-closes any other
          // open action menu for free.
          btn.popoverTargetElement = panel;
          panel.addEventListener('beforetoggle', (e) => {
            if (e.newState === 'open') positionPanel();
          });
          // No listener of its own: the click goes on up to the body, which
          // selects the row (see _setupEvents) before the browser opens the menu
        } else {
          btn.addEventListener('click', (e) => {
            e.stopPropagation(); this._selectRow(i);
            const open = panel.style.display === 'block';
            document.querySelectorAll('.dg-action-panel-open').forEach(p => { p.style.display = 'none'; p.classList.remove('dg-action-panel-open'); });
            if (!open) { panel.style.display = 'block'; panel.classList.add('dg-action-panel-open'); positionPanel(); }
          });
        }
        wrap.appendChild(btn); wrap.appendChild(panel);
        td.appendChild(wrap);
      } else if (col.type === 'btn') {
        const items = Array.from(col.el.querySelectorAll('closure-btn'));
        items.forEach(item => {
          if (!this._buttonVisibleForRow(item, row)) return;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'dg-cell-btn';
          if (col.el.hasAttribute('plain-buttons') || item.hasAttribute('plain')) btn.classList.add('plain');
          const icon = this._buttonRowValue(item, row, 'icon-bind', item.getAttribute('icon') || '');
          const label = this._buttonRowValue(item, row, 'label-bind', item.textContent.trim());
          const title = this._buttonRowValue(item, row, 'title-bind', item.getAttribute('title') || item.getAttribute('label') || item.getAttribute('data-action') || '');
          btn.textContent = [icon, label].filter(Boolean).join(label && icon ? ' ' : '') || '•';
          btn.title = title;
          btn.tabIndex = -1;
          const width = this._cssLength(item.getAttribute('width') || '');
          if (width) {
            btn.style.width = width;
            btn.style.minWidth = width;
            btn.style.maxWidth = width;
          }
          if (this._defDisabled(item)) btn.disabled = true;
          btn.addEventListener('click', (e) => {
            e.stopPropagation(); this._selectRow(i);
            this._executeAction(this._actionDefFromElement(item));
          });
          td.appendChild(btn);
        });
      } else if (col.type === 'tags') {
        td.classList.add('dg-tags-cell');
        this._renderTagsCell(td, val, col);
      } else {
        td.textContent = val;
      }
      tr.appendChild(td);
    });
    return tr;
  }

  // ---
  _renderTagsCell(td, value, col) {
    const tags = this._parseTags(value, col);
    if (!tags.length) return;
    const wrap = document.createElement('span');
    wrap.className = 'dg-tags';
    tags.forEach((tag, idx) => {
      const span = document.createElement('span');
      span.className = 'dg-tag' + this._tagColorClass(tag, col);
      span.textContent = tag.label;
      if (tag.title) span.title = tag.title;
      wrap.appendChild(span);
    });
    td.appendChild(wrap);
  }

  // ---
  _parseTags(value, col) {
    if (value === undefined || value === null || value === '') return [];
    if (Array.isArray(value)) return value.map(item => this._normalizeTag(item)).filter(tag => tag.label);
    if (typeof value === 'object') return [this._normalizeTag(value)].filter(tag => tag.label);

    const text = String(value).trim();
    if (!text) return [];
    if ((text.startsWith('[') && text.endsWith(']')) || (text.startsWith('{') && text.endsWith('}'))) {
      try {
        const parsed = JSON.parse(text);
        return this._parseTags(parsed, col);
      } catch (_) {
        // Fall through to CSV parsing.
      }
    }

    const separator = this._tagSeparator(col);
    return text.split(separator)
      .map(part => part.trim())
      .filter(Boolean)
      .map(part => {
        const sep = part.includes('|') ? '|' : (part.includes(':') ? ':' : '');
        if (!sep) return this._normalizeTag(part);
        const pieces = part.split(sep);
        return this._normalizeTag({ label: pieces.shift().trim(), color: pieces.join(sep).trim() });
      })
      .filter(tag => tag.label);
  }

  // ---
  _tagSeparator(col) {
    const raw = col && col.el ? (col.el.getAttribute('separator') || ',') : ',';
    return raw === '' ? ',' : raw;
  }

  // ---
  _normalizeTag(item) {
    if (item === undefined || item === null) return { label: '' };
    if (typeof item !== 'object') return { label: String(item).trim() };
    const label = item.label !== undefined ? item.label
      : item.text !== undefined ? item.text
      : item.name !== undefined ? item.name
      : item.value !== undefined ? item.value
      : '';
    return {
      label: String(label).trim(),
      color: item.color || item.class || item.variant || item.type || '',
      title: item.title || '',
    };
  }

  // ---
  _tagColorClass(tag, col) {
    const raw = String(tag.color || (col ? col.tagColor : '') || '').trim();
    if (!raw) return '';
    return ' dg-tag-color-' + raw.toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '');
  }

  // ---
  _buttonVisibleForRow(item, row) {
    const field = item.getAttribute('show-bind') || '';
    if (!field) return true;
    const value = this._readPath(row, field);
    return this._isTruthyCellValue(value);
  }

  // ---
  _buttonRowValue(item, row, attr, fallback) {
    const field = item.getAttribute(attr) || '';
    if (!field) return fallback || '';
    const value = this._readPath(row, field);
    return value === undefined || value === null ? '' : String(value);
  }

  // ---
  _isTruthyCellValue(value) {
    if (value === undefined || value === null || value === false) return false;
    const str = String(value).trim();
    return !!str && str !== '0' && str.toLowerCase() !== 'false';
  }

  // ---
  // The row at `idx` of the page becomes the current one. `byKey` says the
  // keyboard put it there: 'local' with rows that were here, 'page' with a
  // page that came from the server for a key. Any other way — a click, a
  // first paint, a refresh — says row-select at once.
  _selectRow(idx, byKey) {
    const rows = this._rowEls();
    // The "no results" placeholder is a row too. Never select it: it has no
    // backing row, so row-select would fire with row: undefined and break
    // consumers (e.g. <closure-row-viewer> reading row.id). Guarding here (not
    // just the click handler) also covers the keyboard / programmatic paths.
    if (this._isPlaceholder(rows[idx])) return;
    rows.forEach(r => r.classList.remove('focused'));
    if (rows[idx]) {
      rows[idx].classList.add('focused');
      const absIdx = this._pageStart() + idx;
      // The current row is another one when its place in the whole list
      // changes, not its place in the page — the first row of the next page
      // is another row — or when that place holds another row: a filter or
      // a refresh() left other data there. row-focus says so. _selectedAbs
      // is the place in the whole list that goes with _selectedIdx, and is
      // set wherever _selectedIdx is; _curRow is the row told last, null
      // while there is none — so the first row a grid paints is another
      // one too.
      const rowData = this._isDynamic ? this._rows[idx] : this._rows[absIdx];
      const changed = this._selectedAbs !== absIdx || this._curRow !== rowData;
      this._selectedIdx = idx;
      this._selectedAbs = absIdx;
      this._curRow = rowData;
      if (byKey && this._selectWaits()) {
        // The keyboard, with the key still down: row-focus tells each row it
        // passes, and row-select is owed until the key is released
        // (_sayOwedSelect). Nothing is owed for a row that did not change —
        // unless its page came from the server, which brings other rows.
        if (changed || byKey === 'page') this._owedSelect = { row: rowData, index: absIdx };
        if (changed) {
          this.dispatchEvent(new CustomEvent('row-focus', {
            detail: { row: rowData, index: absIdx },
            bubbles: true,
          }));
        }
        return;
      }
      this._owedSelect = null;
      this.dispatchEvent(new CustomEvent('row-select', {
        detail: { row: rowData, index: absIdx },
        bubbles: true,
      }));
      if (changed) {
        this.dispatchEvent(new CustomEvent('row-focus', {
          detail: { row: rowData, index: absIdx },
          bubbles: true,
        }));
      }
    }
  }

  // ---
  // The keyboard says row-select when the key is released, so a key kept down
  // goes through the rows saying row-focus only. It waits while a navigation
  // key is down; with select-on="keydown" it never waits: row-select at
  // each row, as a click.
  _selectWaits() {
    return !!this._navKey && (this.getAttribute('select-on') || '').toLowerCase() !== 'keydown';
  }

  // ---
  // Says the row-select the keyboard owes, if it owes one: the key was
  // released, or the grid lost the focus with the key down. What is owed is
  // the row the keyboard moved to, kept as it was told in row-focus: the
  // focus can leave while a page is being painted, when the selected row
  // cannot be read.
  _sayOwedSelect() {
    const detail = this._owedSelect;
    if (!detail) return;
    this._owedSelect = null;
    this.dispatchEvent(new CustomEvent('row-select', { detail, bubbles: true }));
  }

  // ---
  // The focus left the grid, or the window lost it: the release of the key
  // may never be heard here, so no key counts as down and what is owed is said
  _keysLost() {
    this._navKey = '';
    this._sayOwedSelect();
    this._askOwedSize();
  }

  // ---
  _moveFocus(idx) {
    const rows = this._rowEls();
    if (idx < 0 || idx >= rows.length) return false;
    this._selectRow(idx, 'local');

    // Scroll into view within body wrap
    const rowTop = rows[idx].offsetTop;
    const rowBot = rowTop + rows[idx].offsetHeight;
    const w = this._bodyWrap;
    if (rowTop < w.scrollTop) w.scrollTop = rowTop;
    else if (rowBot > w.scrollTop + w.clientHeight) w.scrollTop = rowBot - w.clientHeight;
    // Cards flow with the page, and a page of them can be taller than the
    // window: bring into view the one the keyboard moved to
    if (this._isCard && this._scrollMode === 'continuous') rows[idx].scrollIntoView({ block: 'nearest' });
    return true;
  }

  // ---
  // `rowIdx`: the fit follows a change of that row of the page, in place
  // (_repaintRow); without it, anything else
  _syncColWidths(rowIdx) {
    if (!this._headTable) return; // headless mode
    // auto-fit="grow": a measured column keeps the widest width it has
    // measured so far (_fitMax, by column), so the columns do not shrink from
    // one page to the next. Without that word each layout measures anew
    // and nothing is kept. The attribute is read each time.
    const grow = this._autoFitHas('grow');
    if (!grow) this._fitMax = null;
    // auto-fit="lazy": after a change of one row in place only the cells of
    // that row are measured. The rest comes from the last whole fit
    // (_fitWhole): `cols`, the width each measured column was left with, and
    // `fill`, what the header and each row ask of each fill column. A
    // measured column is then the widest of what it had and what the row
    // asks now, so it does not shrink until the next whole fit; with grow,
    // what it had is what the grid keeps (_fitMax), and the result is the
    // one of a whole fit. With no whole fit to start from — the first paint,
    // another page, no lazy then — this fit is a whole one.
    const lazy = this._autoFitHas('lazy');
    const whole = this._fitWhole;
    this._fitWhole = null;
    if (this.hasAttribute('auto-fit')) {
      let bodyCg = this._bodyTable.querySelector('colgroup');
      if (!bodyCg) { bodyCg = document.createElement('colgroup'); this._bodyTable.prepend(bodyCg); }
      this._headTable.style.tableLayout = 'auto';
      this._bodyTable.style.tableLayout = 'auto';
      bodyCg.innerHTML = '';
      // The row of the notice (no rows, or they could not be had) is not a
      // row of data: it is not measured, or its text would widen the first
      // column. With no row of data there is nothing to fit the columns to.
      const cells = this._isPlaceholder(this._tbody.firstElementChild) ? []
        : Array.from(this._bodyTable.querySelectorAll('tbody tr:first-child td'));
      const ths = Array.from(this._headTable.querySelectorAll('th'));
      // A grid that grows keeps its columns where they were on a page with
      // no row of data: the widths it keeps go to both tables, instead of
      // leaving the body with none. It keeps nothing before its first page
      // with rows, nor after reset(): then it is as with any other value.
      const kept = grow && !cells.length && !!this._fitMax;
      if ((!cells.length && !kept) || !ths.length) return;
      const rowEl = lazy && whole && rowIdx != null && cells.length && (!grow || this._fitMax) ? this._tbody.children[rowIdx] : null;
      const rowCells = rowEl ? Array.from(rowEl.children) : null;
      const fit = rowEl ? whole : { cols: [], fill: {} };
      if (grow && !this._fitMax) this._fitMax = [];
      let headCg = this._headTable.querySelector('colgroup');
      if (!headCg) { headCg = document.createElement('colgroup'); this._headTable.prepend(headCg); }
      headCg.innerHTML = '';
      const fillIdxs = this._cols
        .map((gridCol, idx) => gridCol.fill ? idx : -1)
        .filter(idx => idx >= 0);
      // Batch-measure every header + body cell once (single reflow) so the
      // per-column _cellContentWidth calls below read from cache.
      this._widthCache = this._measureCellWidths(
        rowCells || (kept ? ths : ths.concat(Array.from(this._bodyTable.querySelectorAll('tbody td'))))
      );
      const widths = this._cols.map((gridCol, idx) => {
        const cssWidth = this._cssLength(gridCol.width);
        if (cssWidth) return cssWidth;
        if (fillIdxs.includes(idx)) return '';
        let width = rowCells
          ? Math.max((grow ? this._fitMax[idx] : fit.cols[idx]) || 0, this._cellFitWidth(gridCol, rowCells[idx]))
          : this._autoFitColumnWidth(idx, ths, gridCol, kept);
        // What is kept is what was measured, here, before the few pixels of
        // the borders are taken off below: they must not feed it. A measure
        // of nothing (a grid that is not shown) lowers nothing.
        if (grow) width = this._fitMax[idx] = Math.max(width, this._fitMax[idx] || 0);
        fit.cols[idx] = width;
        return width + 'px';
      });
      const fixedWidth = widths.reduce((sum, width, idx) => {
        if (!width || fillIdxs.includes(idx) || !width.endsWith('px')) return sum;
        return sum + parseFloat(width);
      }, 0);
      const fillContentWidth = fillIdxs.reduce((sum, idx) => {
        const gridCol = this._cols[idx];
        if (!lazy || kept) return sum + this._autoFitColumnWidth(idx, ths, gridCol, kept);
        // The text of a fill column counts whole, as in any fit: what the
        // header and each row ask of it is kept, and the row that changed
        // asks anew
        if (rowCells) {
          fit.fill[idx].rows[rowIdx] = this._cellFitWidth(gridCol, rowCells[idx]);
        } else {
          const columnCells = Array.from(this._tbody.querySelectorAll('tr td:nth-child(' + (idx + 1) + ')'));
          fit.fill[idx] = {
            head: Math.max(this._cellContentWidth(ths[idx]), this._buttonColumnMinWidth(gridCol, ths[idx], columnCells)),
            rows: columnCells.map(cell => this._cellFitWidth(gridCol, cell)),
          };
        }
        return sum + Math.max(fit.fill[idx].head, ...fit.fill[idx].rows);
      }, 0);
      if (lazy && !kept) this._fitWhole = fit;
      this._widthCache = null; // measurements consumed; don't hold stale cell refs
      const gridWidth = Math.floor(this._bodyWrap.clientWidth || this._wrap.clientWidth || this.clientWidth);
      const fillAvailable = Math.max(0, gridWidth - fixedWidth);
      if (fillIdxs.length) {
        // Distribute the exact total across fill columns (floor + spread the
        // leftover pixels) so the sum never exceeds the available width.
        // Math.ceil on every column could overshoot by up to (n-1)px and
        // trigger a spurious horizontal scrollbar in auto-fit mode.
        // (A separate ~2-3px overflow from cell/wrap borders is absorbed by
        // the chrome-compensation pass after the widths are applied, below.)
        const total = Math.max(fillContentWidth, fillAvailable);
        const base = Math.floor(total / fillIdxs.length);
        let extra = total - base * fillIdxs.length;
        fillIdxs.forEach(idx => { widths[idx] = (base + (extra-- > 0 ? 1 : 0)) + 'px'; });
      }
      const tableWidth = widths.reduce((sum, width) => {
        return width && width.endsWith('px') ? sum + parseFloat(width) : sum;
      }, 0);
      this._cols.forEach((gridCol, idx) => {
        const headCol = document.createElement('col');
        const bodyCol = document.createElement('col');
        if (widths[idx]) {
          headCol.style.width = widths[idx];
          bodyCol.style.width = widths[idx];
        }
        headCg.appendChild(headCol);
        bodyCg.appendChild(bodyCol);
      });
      if (tableWidth > 0) {
        this._headTable.style.width = tableWidth + 'px';
        this._bodyTable.style.width = tableWidth + 'px';
      }
      this._headTable.style.tableLayout = 'fixed';
      this._bodyTable.style.tableLayout = 'fixed';
      // Chrome compensation: cell/wrap borders add a couple of px the width
      // math above can't see, which used to leave a permanent 2-3px
      // horizontal scrollbar on every auto-fit grid. Measure the real
      // overflow once (one extra reflow) and absorb a SMALL one — border
      // chrome, never legitimate content scroll — by shrinking the fill
      // columns (or the widest column when there are none).
      if (tableWidth > 0) {
        const chrome = this._bodyWrap.scrollWidth - this._bodyWrap.clientWidth;
        if (chrome > 0 && chrome <= 4 && tableWidth > chrome) {
          let targetIdxs = fillIdxs;
          if (!targetIdxs.length) {
            let maxIdx = -1, maxW = -1;
            widths.forEach((w, idx) => {
              if (w && w.endsWith('px') && parseFloat(w) > maxW) { maxW = parseFloat(w); maxIdx = idx; }
            });
            targetIdxs = maxIdx >= 0 ? [maxIdx] : [];
          }
          if (targetIdxs.length) {
            let remaining = chrome;
            targetIdxs.forEach((idx, n) => {
              const cut = Math.ceil(remaining / (targetIdxs.length - n));
              remaining -= cut;
              widths[idx] = Math.max(10, parseFloat(widths[idx]) - cut) + 'px';
              headCg.children[idx].style.width = widths[idx];
              bodyCg.children[idx].style.width = widths[idx];
            });
            this._headTable.style.width = (tableWidth - chrome) + 'px';
            this._bodyTable.style.width = (tableWidth - chrome) + 'px';
          }
        }
      }
    } else {
      this._headTable.style.tableLayout = '';
      this._bodyTable.style.tableLayout = '';
      this._headTable.style.width = '';
      this._bodyTable.style.width = '';
      const headCg = this._headTable.querySelector('colgroup');
      if (headCg) headCg.remove();
      const ths = Array.from(this._headTable.querySelectorAll('th'));
      if (!ths.length) return;
      let bodyCg = this._bodyTable.querySelector('colgroup');
      if (!bodyCg) { bodyCg = document.createElement('colgroup'); this._bodyTable.prepend(bodyCg); }
      bodyCg.innerHTML = '';
      ths.forEach(th => {
        const col = document.createElement('col');
        col.style.width = th.offsetWidth + 'px';
        bodyCg.appendChild(col);
      });
      // Chrome compensation (same rationale as in auto-fit): th.offsetWidth
      // includes collapsed borders, so the copied sum leaves the fixed-layout
      // body table 2-3px wider than the wrap — a permanent spurious
      // horizontal scrollbar. Measure the real overflow once and shave 1px
      // off the widest columns (spread, so column lines stay visually
      // aligned with the header). Small overflows only: legitimate content
      // scroll is untouched.
      const chrome = this._bodyWrap.scrollWidth - this._bodyWrap.clientWidth;
      if (chrome > 0 && chrome <= 5) {
        const cols = Array.from(bodyCg.children);
        const byWidth = cols.map((c, idx) => idx).sort((a, b) =>
          parseFloat(cols[b].style.width) - parseFloat(cols[a].style.width));
        for (let n = 0; n < chrome && cols.length; n++) {
          const c = cols[byWidth[n % cols.length]];
          c.style.width = Math.max(10, parseFloat(c.style.width) - 1) + 'px';
        }
      }
    }
  }

  // ---
  // A grid that comes back to the page tells what changed while it was out
  // of it, where nobody of the page could hear it. With another current row
  // than the one it left with, it says it as any selection is said —
  // row-select and row-focus, with no row when it has none. With the same
  // row, whose data changed in place meanwhile (updateRow, refreshRow), a
  // row-update. A grid that comes back as it left says nothing.
  _sayWhatChangedOut() {
    const row = this._curRow || null;
    const updated = this._updatedOut;
    this._updatedOut = false;
    // _tellingBack: this is no news for a detail that came back to the page
    // in one go with this grid, before it, and has read it by itself
    // (_readBy, see _setupMasterDetail)
    this._tellingBack = true;
    if (row !== this._rowWhenOut) {
      if (!row) {
        this._dispatchEmptySelection();
      } else {
        // For the page it is another row: with none told, _selectRow says both
        this._curRow = null;
        this._selectRow(this._selectedIdx);
      }
    } else if (row && updated) {
      this._announceRowUpdate(row, this._selectedAbs);
    }
    this._tellingBack = false;
  }

  // ---
  _dispatchEmptySelection() {
    this._owedSelect = null;
    this.dispatchEvent(new CustomEvent('row-select', {
      detail: { row: null, index: -1 },
      bubbles: true,
    }));
    this.dispatchEvent(new CustomEvent('row-focus', {
      detail: { row: null, index: -1 },
      bubbles: true,
    }));
  }

  // ---
  _applyMaxHeight() {
    const maxRows = parseInt(this.getAttribute('max-rows'), 10) || 0;
    if (maxRows <= 0 || !this._wrap) return;
    // A max-rows cap physically bounds the container, so the box must own the
    // scroll. Force Window mode: the inner overflow handles any rows beyond the
    // cap and the wheel legitimately paginates rather than escaping to the page.
    // Warn once if this silently overrides an explicit scroll="continuous" —
    // that combination is contradictory and the author's intent loses here.
    if (!this._warnedScrollConflict &&
        (this.getAttribute('scroll') || '').toLowerCase() === 'continuous') {
      this._warnedScrollConflict = true;
      console.warn('<closure-data-grid>: scroll="continuous" is ignored because max-rows bounds the grid; using window mode.');
    }
    this._scrollMode = 'window';
    const theadH = this._headless() ? 0 : (this._headTable ? this._headTable.offsetHeight : 32);
    const paginH = this.hasAttribute('footerless') ? 0 : (this._pagination ? this._pagination.offsetHeight : 36);
    const ROW_H = 34;
    this._wrap.style.maxHeight = (theadH + (ROW_H * maxRows) + paginH) + 'px';
  }

  // ---
  _setAutoHeight() {
    const wrap = this._wrap;
    const top = wrap.getBoundingClientRect().top + window.scrollY;
    const theadH = this._headless() ? 0 : (this._headTable ? this._headTable.offsetHeight : 32);
    const paginH = this.hasAttribute('footerless') ? 0 : (this._pagination ? this._pagination.offsetHeight : 36);
    const ROW_H = 34;
    const minRows = parseInt(this.getAttribute('min-rows'), 10) || 1;
    const maxRows = parseInt(this.getAttribute('max-rows'), 10) || 0;
    const minH = theadH + (ROW_H * minRows) + paginH;

    const bottomH = this._fillBottomHeight();

    let available = window.innerHeight - top - bottomH;

    // Apply max-rows cap
    if (maxRows > 0) {
      const maxH = theadH + (ROW_H * maxRows) + paginH;
      available = Math.min(available, maxH);
    }

    wrap.style.height = Math.max(minH, available) + 'px';
  }

  // ---
  _fillBottomHeight() {
    const fillStop = this.getAttribute('fill-stop');
    if (fillStop) {
      let stopEl = null;
      try {
        stopEl = document.querySelector(fillStop);
      } catch (_) {
        stopEl = null;
      }
      if (!stopEl) return 0;
      const top = this._elementTop(stopEl);
      return top > 0 ? Math.max(0, window.innerHeight - top) : 0;
    }

    const reserve = this.getAttribute('fill-reserve') || '';
    const fillReserve = parseInt(reserve, 10);
    if (fillReserve > 0) {
      const target = this._implicitFillTargetElement();
      return target ? Math.max(fillReserve, this._elementHeight(target)) : fillReserve;
    }

    let reserveEl = null;
    try {
      reserveEl = reserve ? document.querySelector(reserve) : null;
    } catch (_) {
      reserveEl = null;
    }
    return reserveEl ? this._elementHeight(reserveEl) : 0;
  }

  // ---
  _fillTargetElement() {
    const selector = this.getAttribute('fill-stop') || this.getAttribute('fill-reserve') || '';
    if (!selector) return null;
    if (parseInt(selector, 10) > 0) return this._implicitFillTargetElement();
    try {
      return document.querySelector(selector);
    } catch (_) {
      return null;
    }
  }

  // ---
  _implicitFillTargetElement() {
    const next = this.nextElementSibling;
    return next && next.tagName === 'CLOSURE-ROW-VIEWER' ? next : null;
  }

  // ---
  _elementTop(el) {
    const rect = el.getBoundingClientRect();
    if (rect.width || rect.height) return rect.top;
    const first = this._firstRenderedChild(el);
    return first ? first.getBoundingClientRect().top : rect.top;
  }

  // ---
  _elementHeight(el) {
    const rect = el.getBoundingClientRect();
    if (rect.height) return Math.ceil(rect.height);
    const first = this._firstRenderedChild(el);
    const last = this._lastRenderedChild(el);
    if (!first || !last) return 0;
    return Math.ceil(last.getBoundingClientRect().bottom - first.getBoundingClientRect().top);
  }

  // ---
  _firstRenderedChild(el) {
    return this._renderedChildren(el)[0] || null;
  }

  // ---
  _lastRenderedChild(el) {
    const rendered = this._renderedChildren(el);
    return rendered[rendered.length - 1] || null;
  }

  // ---
  _renderedChildren(el) {
    return Array.from(el.children).filter(child => {
      const rect = child.getBoundingClientRect();
      return rect.width || rect.height;
    });
  }

  // ---
  _setupEvents() {
    // Click on body: the one place where a click selects a row, so that a
    // click says row-select once wherever it lands in the row — a cell, a
    // card, something inside them. It serves every row, also one painted
    // again. The buttons the grid makes itself (a cell button, an item of an
    // action menu) select their row on their own and stop the click, because
    // they act on the selected row at once and the click gets here later.
    this._tbody.addEventListener('click', e => {
      const row = this._rowElOf(e.target);
      if (!row) return;
      this._selectRow(this._rowEls().indexOf(row));
    });

    // A card can hold actions that take the user to another window — a form
    // or a link with a `target` — marked `return-refresh`, as inside a
    // <closure-row-viewer>: a form tells when it is submitted, anything else
    // when it is clicked, and the row asked for again is the one of its card
    if (this._isCard) {
      this._tbody.addEventListener('submit', e => {
        const form = e.target;
        if (form && form.hasAttribute && form.hasAttribute('return-refresh')) this._expectReturnOf(form);
      });
      this._tbody.addEventListener('click', e => {
        const el = e.target && e.target.closest ? e.target.closest('[return-refresh]') : null;
        if (el && el.tagName !== 'FORM' && this._tbody.contains(el)) this._expectReturnOf(el);
      });
    }

    // Close action menus on click outside (kept as a named handler so
    // disconnectedCallback can remove it)
    this._onDocClick = () => {
      document.querySelectorAll('.dg-action-panel-open').forEach(p => { p.style.display = 'none'; p.classList.remove('dg-action-panel-open'); });
    };
    document.addEventListener('click', this._onDocClick);

    // Anchored action menus are position:fixed (to escape the table's clip), so
    // they don't track their row. Close any open one on scroll — grid body or
    // page — so it never floats detached. capture:true catches the (non-
    // bubbling) scroll from the inner body wrap as well as window scroll.
    this._onScrollClosePanels = e => {
      document.querySelectorAll('.dg-action-panel-open').forEach(p => { p.style.display = 'none'; p.classList.remove('dg-action-panel-open'); });
      // The native menus of this grid too, when what scrolls moves its rows:
      // the body, something the grid is in, the page. A scroll inside the
      // menu, or of another part of the page, leaves it open.
      const t = e && e.target;
      if (t && t !== window && !(t.contains && t.contains(this._bodyWrap))) return;
      this._tbody.querySelectorAll('[popover]').forEach(p => {
        if (p.matches(':popover-open')) p.hidePopover();
      });
    };
    window.addEventListener('scroll', this._onScrollClosePanels, { capture: true, passive: true });

    // The header is a table of its own: when columns wider than the grid
    // make the body scroll sideways, it goes with it
    if (this._headTable) {
      const headWrap = this._headTable.parentElement;
      this._bodyWrap.addEventListener('scroll', () => {
        if (headWrap.scrollLeft !== this._bodyWrap.scrollLeft) headWrap.scrollLeft = this._bodyWrap.scrollLeft;
      }, { passive: true });
    }

    // Mouseover
    this._tbody.addEventListener('mouseover', () => {
      this._bodyTable.classList.remove('kb-nav');
    });

    // Wheel
    this._bodyWrap.addEventListener('wheel', e => {
      if (!this._pagination) return;
      // Continuous mode: never hijack the wheel. The grid flows at its natural
      // height, so the wheel must drive the native document scroll (so the user
      // can slide past the grid and reach the page/dialog footer) instead of
      // being trapped flipping pages. Bail out before preventDefault().
      if (this._scrollMode === 'continuous') return;
      // Horizontal scroll (deltaY 0) must keep scrolling, not paginate
      if (e.deltaY === 0) return;
      e.preventDefault();
      if (e.deltaY > 0) this._goPage(+1);
      else this._goPage(-1);
    }, { passive: false });

    // Keyboard
    this._onDocKeydown = e => {
      // A key that somebody already took is not the grid's: a component of
      // a row that uses the arrows, a <closure-btn> that Enter presses, a
      // menu that is open
      if (e.defaultPrevented) return;
      const act = document.activeElement;
      if (!act || (!this.contains(act) && act !== this)) return;
      // A grid inside a row of this one has the focus: the keys are its own
      if (act.closest('closure-data-grid') !== this) return;
      // With the focus in a field the keyboard belongs to the field: neither
      // the navigation nor the <grid-key> bindings act. The focused element of
      // a component is looked for inside its shadow root (the <select> of a
      // <closure-select>, a checkbox of a <closure-checkbox-tree>).
      let focused = document.activeElement;
      while (focused && focused.shadowRoot && focused.shadowRoot.activeElement) focused = focused.shadowRoot.activeElement;
      if (focused && focused.closest &&
          (focused.isContentEditable ||
           focused.closest('input, textarea, select, closure-select, credential-pwd'))) return;
      // Enter and space on something of a card that the browser activates
      // with that key press it: no <grid-key> runs, or its preventDefault()
      // would leave the element out of reach of the keyboard. The buttons
      // of the grid itself are not in a card: there the shortcut runs.
      if ((e.key === 'Enter' || e.key === ' ') && !e.ctrlKey && !e.altKey && !e.metaKey &&
          focused && focused.matches &&
          focused.matches(e.key === 'Enter' ? 'button, a[href], summary' : 'button, summary')) {
        const card = act.closest('.dg-card');
        if (card && this.contains(card)) return;
      }
      const rows = this._rowEls();
      // No rows of data: no shortcut has a row to act on, and no key a row
      // to move to
      if (!rows.length || this._isPlaceholder(rows[0])) { this._keyNoRows(e); return; }
      const lastIdx = rows.length - 1;

      // Check grid-key bindings first
      for (const gk of this._keys) {
        for (const keyDef of gk.keys) {
          if (this._matchKey(e, keyDef)) {
            e.preventDefault();
            // One press, one action. The repeats of a key kept down are
            // still the shortcut's — they do not fall through to the keys
            // that move the rows — and run nothing more.
            if (e.repeat) return;
            if (gk.action === 'deselect') {
              rows.forEach(r => r.classList.remove('focused'));
              this._selectedIdx = -1;
              this._selectedAbs = -1;
              this._curRow = null;
              this._owedSelect = null;
              this.dispatchEvent(new CustomEvent('row-select', { detail: { row: null, index: -1 }, bubbles: true }));
              this.dispatchEvent(new CustomEvent('row-focus', { detail: { row: null, index: -1 }, bubbles: true }));
              return;
            }
            this._executeAction(gk);
            return;
          }
        }
      }

      this._bodyTable.classList.add('kb-nav');
      // A navigation key is down from here until it is released: meanwhile
      // the row it moves says row-focus, and row-select waits (_selectRow).
      // `e.repeat` tells a key kept down from a new press (_keyPage).
      if (ClosureDataGrid._navKeys.indexOf(e.key) >= 0 &&
          (e.ctrlKey || (e.key !== 'Home' && e.key !== 'End'))) this._navKey = e.key;
      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          if (!this._moveFocus(this._selectedIdx + 1) && this._pagination) this._keyPage(+1, e.repeat);
          break;
        case 'ArrowUp':
          e.preventDefault();
          if (!this._moveFocus(this._selectedIdx - 1) && this._pagination) this._keyPage(-1, e.repeat);
          break;
        case 'PageDown':
          e.preventDefault();
          if (this._selectedIdx === lastIdx && this._pagination) this._keyPage(+1, e.repeat);
          else this._moveFocus(lastIdx);
          break;
        case 'PageUp':
          e.preventDefault();
          if (this._selectedIdx === 0 && this._pagination) this._keyPage(-1, e.repeat);
          else this._moveFocus(0);
          break;
        case 'Home':
          if (e.ctrlKey) { e.preventDefault(); this._keyPage('first', e.repeat); }
          break;
        case 'End':
          if (e.ctrlKey) { e.preventDefault(); this._keyPage('last', e.repeat); }
          break;
      }
    };
    document.addEventListener('keydown', this._onDocKeydown);

    // A navigation key is released: the keyboard says now the row-select it
    // owes for the rows it went through. Heard on the document, wherever the
    // focus is by then.
    this._onDocKeyup = e => {
      if (ClosureDataGrid._navKeys.indexOf(e.key) < 0) return;
      if (e.key === this._navKey) this._navKey = '';
      this._sayOwedSelect();
      // and then the grid asks for the page a change of the size of the
      // window called for while the key was down
      this._askOwedSize();
    };
    document.addEventListener('keyup', this._onDocKeyup);

    // The focus leaves the grid, or the window loses it, with the key down
    this.addEventListener('focusout', e => {
      if (!e.relatedTarget || !this.contains(e.relatedTarget)) this._keysLost();
    });
    this._onWinBlur = () => this._keysLost();
    window.addEventListener('blur', this._onWinBlur);

    // Filter change
    this.addEventListener('filter-change', e => {
      this._filters = { ...(e.detail || {}), ...(this._detailFilters || {}) };
      // A detail with no row of its master keeps the filter for when it has one
      if (this._detailIdle) return;
      this._applyFilterMode();
    });

    // Refresh whole grid — declarative trigger (e.g. a `dispatch-event` in a
    // response, or `<signal-event name="refresh" target-id="...">`). The
    // `e.target !== this` guard ignores same-name events bubbling from a child.
    this.addEventListener('refresh', e => {
      if (e.target !== this) return;
      this.refresh(e.detail || {}); // detail.goto scrolls back to a row
    });

    // Refresh just the selected row in place from server-provided data —
    // no full reload, keeps scroll/selection. Row comes as `data-row` JSON,
    // or as the remaining `data-*` fields merged onto the current row.
    this.addEventListener('refresh-row', e => {
      if (e.target !== this) return;
      const d = e.detail || {};
      let row = d;
      if (d.row) { try { row = JSON.parse(d.row); } catch (err) { return; } }
      this.updateRow(row);
    });

    // Header click
    if (this._headTable) {
      this._headTable.addEventListener('click', e => {
        // Already handled per-th in _build
      });
    }

    // Double click
    this._tbody.addEventListener('dblclick', e => {
      const row = this._rowElOf(e.target);
      if (!row || this._isPlaceholder(row)) return;
      // The two clicks of a double click already chose the row: it is not
      // chosen a third time. A dblclick alone on another row selects it.
      const idx = this._rowEls().indexOf(row);
      if (idx !== this._selectedIdx) this._selectRow(idx);
      for (const gk of this._keys) {
        if (gk.keys.some(k => k.includes('dblclick'))) {
          this._executeAction(gk);
          return;
        }
      }
    });
  }

  // ---
  _executeAction(actionDef) {
    // The key that moved to this row may still be down, its row-select owed:
    // it is said now, so whoever follows row-select knows the row before the
    // action uses it
    this._sayOwedSelect();
    const row = this.selectedRow;
    const mode = actionDef.mode || 'navigate';
    const url = actionDef.url || '';
    const dataAttrs = actionDef.dataAttrs || {};
    const bindFields = actionDef.bind || [];
    const targetId = actionDef.targetId || '';

    // Build params: static data-* + bound row fields
    const params = { ...dataAttrs };
    if (row) {
      bindFields.forEach(f => { if (row[f] !== undefined) params[f] = row[f]; });
    }

    switch (mode) {
      case 'navigate': {
        // Shared encapsulated form: POST the computed params (data-* + bound
        // row fields) and navigate to the response
        closureFreeSubmit(null, url, 'post', { fields: params });
        break;
      }
      case 'dialog': {
        fetch(url, {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams(params).toString(),
        })
        .then(r => r.text())
        .then(html => {
          var lb = document.createElement('closure-lightbox');
          document.body.appendChild(lb);
          if (lb.showResponse(html)) {
            lb.addEventListener('lb-close', () => lb.remove(), { once: true });
          } else {
            lb.remove(); // a listener cancelled lb-response → never opened; don't orphan the node
          }
        })
        .catch(err => console.error('dialog fetch error:', err));
        break;
      }
      case 'refresh': {
        fetch(url, {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams(params).toString(),
        })
        .then(() => this.refresh())
        .catch(err => console.error('refresh fetch error:', err));
        break;
      }
      case 'refresh-row': {
        // The action that saves and stays in place. The row asked for again
        // is the one the action was launched on, whatever row is the current
        // one when the request is answered
        const askAgain = this._rowAsker(row);
        fetch(url, {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams(params).toString(),
        })
        .then(askAgain)
        .catch(err => console.error('refresh-row fetch error:', err));
        break;
      }
      case 'event': {
        const dest = targetId ? document.getElementById(targetId) : this;
        const eventName = actionDef.eventName || 'row-action';
        if (dest) {
          dest.dispatchEvent(new CustomEvent(eventName, {
            detail: { action: dataAttrs.action || '', row: row || {}, params },
            bubbles: true,
          }));
        }
        break;
      }
      default:
        // a mode nobody knows: say so, instead of a key or a button that
        // does nothing without a word
        console.warn('closure-data-grid: unknown mode "' + mode + '"');
    }
  }

  // ---
  // For mode="refresh-row": gives the function that asks the server again
  // for the row an action was launched on. Rows bundled in the row of a
  // master cannot be asked for alone: there the row is the one the master
  // had when the action was launched, the rule of expectReturn() — whatever
  // the row of the detail, and also when the detail has none.
  _rowAsker(row) {
    const bundled = !!(this._detailRows && this._masterGrid());
    if (bundled) row = this._masterRow;
    return () => {
      if (!row) return; // launched with no row: there is none to ask for
      const grid = bundled ? this._masterGrid() : this;
      if (!grid || typeof grid.refreshRow !== 'function') return;
      if (!grid._singleRowDef || !grid._singleRowDef.url) {
        console.warn('closure-data-grid: mode="refresh-row" cannot ask for the row: ' +
          (grid.id ? '#' + grid.id : 'the grid') + ' has no <query-definition name="single-row"> to ask with');
        return;
      }
      grid.refreshRow(row);
    };
  }

  // ---
  _actionDefFromElement(el) {
    return {
      mode:      el.getAttribute('mode') || 'navigate',
      url:       el.getAttribute('url') || '',
      bind:      (el.getAttribute('bind') || '').split(',').map(s => s.trim()).filter(Boolean),
      targetId:  el.getAttribute('target-id') || '',
      eventName: el.getAttribute('event') || 'row-action',
      dataAttrs: this._readDataAttrs(el),
    };
  }

  // ---
  _matchKey(e, keyDef) {
    const parts = keyDef.split('+').map(p => p.trim().toLowerCase());
    let needCtrl = false, needShift = false, needAlt = false, mainKey = '';
    parts.forEach(p => {
      if (p === 'ctrl') needCtrl = true;
      else if (p === 'shift') needShift = true;
      else if (p === 'alt') needAlt = true;
      else mainKey = p;
    });
    if (needCtrl !== e.ctrlKey) return false;
    if (needShift !== e.shiftKey) return false;
    if (needAlt !== e.altKey) return false;
    const eKey = e.key === ' ' ? 'space' : e.key.toLowerCase();
    return eKey === mainKey;
  }

  // ---
  get selectedRow() {
    // Pre-init (e.g. probed by a row viewer before this grid's deferred
    // init ran): no rows yet, no selection
    if (!this._rows || this._selectedIdx < 0) return null;
    if (this._isDynamic) return this._rows[this._selectedIdx] || null;
    const ps = this.pageSize;
    const absIdx = (this._currentPage - 1) * ps + this._selectedIdx;
    return this._rows[absIdx] || null;
  }

  // ---
  // Re-render the currently selected row in place from new data (merged onto
  // the existing row) — for edit-in-dialog flows where the server returns the
  // updated row. Updates one <tr> without a full reload, preserving scroll and
  // selection. No-op when nothing is selected; for broader changes use
  // refresh(). Off-page / by-key updates are out of scope (use refresh()).
  updateRow(data) {
    if (this._selectedIdx < 0 || !data || typeof data !== 'object') return;
    const i = this._selectedIdx; // page-relative index of the visible row
    const absIdx = this._isDynamic ? i : (this._currentPage - 1) * this.pageSize + i;
    if (!this._rows || !this._rows[absIdx]) return;
    // Mutate the row object IN PLACE — in static mode this._rows shares object
    // references with this._allRows, so replacing it with a spread copy would
    // leave _allRows untouched and the edit would vanish on the next
    // _applyFilters() / _renderPage() (page change, search, etc.).
    const merged = Object.assign(this._rows[absIdx], data);
    this._repaintRow(i);
    this._announceRowUpdate(merged, this._pageStart() + i);
  }

  // ---
  // Paints again the <tr> of a row of the page on screen (i: its index in
  // the page), keeping its focus mark.
  _repaintRow(i) {
    const row = this._isDynamic ? this._rows[i] : this._rows[(this._currentPage - 1) * this.pageSize + i];
    const oldTr = this._rowEls()[i];
    if (!row || !oldTr || this._isPlaceholder(oldTr)) return;
    const tr = this._createRow(row, i);
    if (oldTr.classList.contains('focused')) tr.classList.add('focused');
    if (this._isCard) {
      // A card painted again keeps open (or closed) what the user left so
      const open = Array.from(oldTr.querySelectorAll('details')).map(d => d.open);
      tr.querySelectorAll('details').forEach((d, n) => { if (n < open.length) d.open = open[n]; });
    }
    this._keepFocus(oldTr);
    oldTr.replaceWith(tr);
    this._syncColWidths(i); // re-fit columns (auto-fit only; no-op otherwise)
  }

  // ---
  // Tells whoever shows a row (a <closure-row-viewer>, a detail grid) that its
  // data changed in place: the object is the same one, so they cannot notice
  // by themselves. index is absolute, as in row-select.
  _announceRowUpdate(row, index) {
    // Out of the page nobody hears it: the grid says it when it comes back
    if (!this.isConnected && row === this._curRow) this._updatedOut = true;
    this.dispatchEvent(new CustomEvent('row-update', { detail: { row, index }, bubbles: true }));
  }

  // ---
  // Asks the server for one row, with the `single-row` query, and puts the
  // answer in its place: the row that comes replaces it; `remove` takes it off
  // the list; an answer with neither, or a request that fails, leaves it as it
  // is. Without an argument it is the selected row. A grid with no
  // `single-row` query does nothing.
  refreshRow(row) {
    const def = this._singleRowDef;
    row = row || this.selectedRow;
    if (!def || !def.url || !row || !this._rows || this._rows.indexOf(row) < 0) return;
    // Only the last request made for a row counts: an older one that is
    // answered later brings older data
    if (!this._rowAsks) this._rowAsks = new WeakMap();
    const ask = (this._rowAsks.get(row) || 0) + 1;
    this._rowAsks.set(row, ask);
    const params = this._resolveParams(def, row);
    const fetchOpts = { method: def.method, credentials: 'same-origin' };
    let fetchUrl = def.url;
    if (def.method === 'GET') {
      const qs = new URLSearchParams(params).toString();
      if (qs) fetchUrl += (fetchUrl.includes('?') ? '&' : '?') + qs;
    } else {
      fetchOpts.headers = { 'Content-Type': 'application/x-www-form-urlencoded' };
      fetchOpts.body = new URLSearchParams(params).toString();
    }
    fetch(fetchUrl, fetchOpts)
      .then(r => {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return this._readQueryResponse(r, def);
      })
      .then(resp => {
        if (!resp || this._rowAsks.get(row) !== ask) return;
        if (resp.error) { console.warn('single-row: ' + resp.error); return; }
        const fresh = (resp.data || [])[0];
        if (fresh && typeof fresh === 'object') this._replaceRow(row, fresh);
        else if (resp.result && resp.result.remove) this._removeRow(row);
      })
      .catch(err => { if (this._rowAsks.get(row) === ask) console.error('single-row fetch error:', err); });
  }

  // ---
  // Puts new data in a row, in place: static rows are shared with _allRows,
  // and whoever shows the row holds this very object.
  _replaceRow(row, fresh) {
    const idx = this._rows.indexOf(row);
    if (idx < 0) return; // not among the rows any more (the user went to another page)
    Object.keys(row).forEach(k => { if (!(k in fresh)) delete row[k]; });
    Object.assign(row, fresh);
    const first = this._pageStart();
    const i = this._isDynamic ? idx : idx - first;
    if (i >= 0 && i < this._tbody.children.length) this._repaintRow(i);
    this._announceRowUpdate(row, this._isDynamic ? first + idx : idx);
  }

  // ---
  // Takes a row off the list. With every row here it is dropped and the page
  // painted again; a dynamic grid cannot (the page would be one row short), so
  // it asks for its page again. The user stays on the same page and position.
  _removeRow(row) {
    if (this._rows.indexOf(row) < 0) return;
    if (this._isDynamic) { this._reloadPage(); return; }
    const all = this._allRows.indexOf(row);
    if (all >= 0) this._allRows.splice(all, 1);
    const keep = this._selectedIdx;
    this._applyFilters();
    if (this._currentPage > this.totalPages) this._currentPage = this.totalPages;
    this._pendingFocusIdx = keep < 0 ? 0 : keep;
    this._renderPage();
    this._syncColWidths();
  }

  // ---
  // Asks again for what the grid shows, staying on the page and the position
  // the user is on (refresh() goes back to the first page). A page that is
  // no longer there is the last one there is, and a position that is no
  // longer there the last row of the page. An inline grid has nobody to ask:
  // its rows came written in the page. With the size moved, the page is the
  // one that holds the current row with the size that fits (see _place).
  _reloadPage() {
    if (this._detailIdle) return;
    const place = this._place();
    if (this._isDynamic) {
      this._fetchDynamic(false, { idx: place.idx });
    } else if (this._isStaticByRequest) {
      this._keepPlace = place;
      this._fetchStatic();
    }
  }

  // ---
  // An action that takes the user to another window was launched for a row
  // (a <closure-row-viewer> calls this for its `return-refresh` children).
  // When this window gets the user back, that row is asked for again (mode
  // "row") or the whole page is (mode "all").
  expectReturn(mode, row) {
    // Rows bundled in the row of a master cannot be asked for alone: the row
    // of the master is the unit that comes from the server
    const master = this._detailRows ? this._masterGrid() : null;
    if (master && typeof master.expectReturn === 'function') {
      master.expectReturn(mode, this._masterRow);
      return;
    }
    row = row || this.selectedRow;
    if (mode !== 'all' && !row) return;
    if (!this._return) this._return = { all: false, rows: [], away: false };
    if (mode === 'all') this._return.all = true;
    else if (this._return.rows.indexOf(row) < 0) this._return.rows.push(row);
    if (this._onAway) return; // already watching
    this._onAway = () => { if (this._return) this._return.away = true; };
    this._onBack = () => { if (this._return && this._return.away && !document.hidden) this._returned(); };
    this._onVisibility = () => { if (document.hidden) this._onAway(); else this._onBack(); };
    window.addEventListener('blur', this._onAway);
    window.addEventListener('focus', this._onBack);
    document.addEventListener('visibilitychange', this._onVisibility);
  }

  // ---
  // An element marked `return-refresh` inside a card was used: the row that
  // went out is the one of that card
  _expectReturnOf(el) {
    const row = this._rowAt(this._rowEls().indexOf(this._rowElOf(el)));
    if (row) this.expectReturn(el.getAttribute('return-refresh') === 'all' ? 'all' : 'row', row);
  }

  // ---
  _stopWatchingReturn() {
    if (!this._onAway) return;
    window.removeEventListener('blur', this._onAway);
    window.removeEventListener('focus', this._onBack);
    document.removeEventListener('visibilitychange', this._onVisibility);
    this._onAway = this._onBack = this._onVisibility = null;
  }

  // ---
  // The user is back in this window after an action launched from it
  _returned() {
    const pending = this._return;
    this._return = null;
    this._stopWatchingReturn();
    if (!pending) return;
    if (pending.all) {
      if (this._isDynamic || this._isStaticByRequest) this._reloadPage();
      else location.reload(); // the rows came written in the page
      return;
    }
    pending.rows.forEach(row => this.refreshRow(row));
  }

  // ---
  refresh(opts) {
    // A detail with no row of its master has nothing to ask for, nor to paint
    if (this._detailIdle) return;
    this._currentPage = 1;
    this._selectedIdx = 0;
    this._selectedAbs = 0;
    // an id of 0 is an id
    if (opts && opts.goto != null && opts.goto !== '') this._gotoId = opts.goto;
    if (this._isDynamic) {
      this._fetchDynamic();
    } else if (this._isStaticByRequest) {
      this._fetchStatic();
    } else {
      this._renderPage();
      this._syncColWidths();
    }
  }

  // ---
  // auto-fit="grow": forgets the widths the columns keep and fits them, now,
  // to the rows on screen; from there they grow as before. Nothing else
  // forgets them. With no row of data on screen nothing is kept, and the
  // page is left as plain auto-fit leaves it. It asks for no rows, moves no
  // row and says nothing. Without grow in auto-fit there is nothing to forget.
  reset() {
    this._fitMax = null;
    if (this._autoFitHas('grow')) this._syncColWidths();
  }
}

customElements.define('closure-data-grid', ClosureDataGrid);


class ClosureRowViewer extends HTMLElement {
  static _styleId = 'closure-row-viewer-default-style';
  // What the grid says, and the viewer listens to
  static _events = ['row-select', 'row-focus', 'row-update'];
  static _style = [
    'closure-row-viewer { display: contents; visibility: hidden; }',
    'closure-row-viewer .rv-content { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }',
    'closure-row-viewer .rv-hidden { display: none; }',
  ].join('\n');

  connectedCallback() {
    if (this._initialized) {
      // Back in the page: listen again, and take the row the grid has now
      if (this._onGridEvent) {
        this._listen();
        this._takeRow();
      }
      return;
    }
    this._initialized = true;
    if (!document.getElementById(ClosureRowViewer._styleId)) {
      const s = document.createElement('style');
      s.id = ClosureRowViewer._styleId;
      s.textContent = ClosureRowViewer._style;
      document.head.appendChild(s);
    }
    this._row = null;
    this._originalChildren = null;
    this._pendingUpdate = false;
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this._init(), { once: true });
    } else {
      this._init();
    }
  }

  disconnectedCallback() {
    if (!this._listening) return;
    this._listening = false;
    ClosureRowViewer._events.forEach(n => document.removeEventListener(n, this._onGridEvent, true));
  }

  // ---
  // The viewer follows its grid by the id, not by the element: the grid may
  // come to the page after the viewer, and be replaced by another one with
  // the same id. So it listens on the document — in the capture phase, where
  // a listener of the page that stops the event on its way up does not leave
  // it blind — and attends the events of the element that has that id.
  _listen() {
    if (this._listening) return;
    this._listening = true;
    ClosureRowViewer._events.forEach(n => document.addEventListener(n, this._onGridEvent, true));
  }

  // ---
  // The grid named by `target`, looked for each time it is needed
  _gridEl() {
    const id = this.getAttribute('target');
    return id ? document.getElementById(id) : null;
  }

  // ---
  // The row the grid has now. A grid that is not in the page has none: when
  // it comes, its first paint says its row.
  _takeRow() {
    const grid = this._gridEl();
    this._setRow((grid && grid.selectedRow) || null);
  }

  _init() {
    // Save original children as template
    this._template = this.innerHTML;
    this._onGridEvent = e => {
      const id = this.getAttribute('target');
      if (!id || !e.target || e.target.id !== id) return;
      const row = (e.detail && e.detail.row) || null;
      // row-update: the data of the row on show changed in place (same
      // object): paint it again
      if (e.type !== 'row-update') this._setRow(row);
      else if (row && row === this._row) this._scheduleUpdate();
    };
    if (this.isConnected) {
      this._listen();
      this._takeRow();
    }
    this._watchActions();
    this._scheduleUpdate();
  }

  // ---
  // Children marked `return-refresh` are actions that take the user to
  // another window: a form when it is submitted, anything else (a link with
  // a `target`) when it is clicked. The grid is told which row went out, and
  // asks for it again when the user comes back to this window.
  _watchActions() {
    this.addEventListener('submit', e => {
      const form = e.target;
      if (form && form.hasAttribute && form.hasAttribute('return-refresh')) this._expectReturn(form);
    });
    this.addEventListener('click', e => {
      const el = e.target && e.target.closest ? e.target.closest('[return-refresh]') : null;
      if (el && el.tagName !== 'FORM' && this.contains(el)) this._expectReturn(el);
    });
  }

  // ---
  _expectReturn(el) {
    const grid = this._gridEl();
    if (!this._row || !grid || typeof grid.expectReturn !== 'function') return;
    grid.expectReturn(el.getAttribute('return-refresh') === 'all' ? 'all' : 'row', this._row);
  }

  _update() {
    this.style.visibility = 'visible';
    const keepSpace = this.hasAttribute('keep-space');
    // Only the elements of the row on show: what a bind-rows list holds is
    // the markup of its own rows, and is written when the list is. With a
    // row they are as visible as what holds them, and no more: inside a
    // block that is hidden they stay hidden
    closureBindOwn(this, '[bind]').concat(closureBindNamed(this)).forEach(el => {
      el.style.visibility = this._row ? '' : 'hidden';
    });
    if (!this._row) {
      // Nothing of the row that was on show is left in the bound fields: a
      // field of a form would go on sending its value. A viewer that has
      // shown no row yet has nothing to take away: its markup stays as written
      if (this._shown) closureBindRow(this, null, { keepSpace });
      else closureBindLists(this, null); // no row: its lists have no rows
      closureBindOwn(this, '[bind-show], [bind-hide]').forEach(el => closureBindVisible(el, false, keepSpace));
      return;
    }
    // The fields of the row, written by the shared binding (the same one
    // paints the cards of a grid)
    this._shown = true;
    closureBindRow(this, this._row, { keepSpace });
  }

  // ---
  _setRow(row) {
    if (row === this._row) return;
    this._row = row;
    this._scheduleUpdate();
  }

  // ---
  _scheduleUpdate() {
    // closure-ui-flush="forced": written now. A view that is not seen gets no frame,
    // and the row would wait there until the view shows up again
    if (closureFlushForced(this)) { this._update(); return; }
    if (this._pendingUpdate) return;
    this._pendingUpdate = true;
    requestAnimationFrame(() => {
      this._pendingUpdate = false;
      this._update();
    });
  }

  // ---
  get row() { return this._row; }
}

customElements.define('closure-row-viewer', ClosureRowViewer);


class CbtItem extends HTMLElement {}
customElements.define('cbt-item', CbtItem);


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


class ClosureTab extends HTMLElement {
  static get observedAttributes() { return ['hidden', 'disabled', 'label', 'icon']; }

  attributeChangedCallback(attr) {
    var bar = this.closest('closure-tab-bar');
    if (!bar || !bar._built) return;
    if (attr === 'hidden') bar._hiddenChanged(this);
    bar._syncButtons();
  }
}

customElements.define('closure-tab', ClosureTab);


class ClosureTabBar extends HTMLElement {
  static _styleId = 'closure-tab-bar-default-style';
  static _style = [
    'closure-tab-bar { display: block; }',
    'closure-tab { display: none; }',
    'closure-tab[active] { display: block; padding: 14px 16px; border: 1px solid var(--border, #e5e7eb); border-top: none; background: var(--tab-bg-active, #fff); border-radius: 0 0 4px 4px; }',
    // after the rule of the active tab, to win over it: a hidden tab is never painted
    'closure-tab[hidden] { display: none; }',
    'closure-tab-bar .ctb-bar { display: flex; gap: 0; border-bottom: 1px solid var(--border, #e5e7eb); margin-bottom: 0; }',
    'closure-tab-bar .ctb-btn { padding: 6px 14px; border: 1px solid var(--border, #e5e7eb); border-bottom: none; background: var(--tab-bg, #f5f5f5); cursor: pointer; font-family: var(--font, sans-serif); font-size: 13px; font-weight: 500; color: var(--text-muted, #6b7280); border-radius: 4px 4px 0 0; margin-right: -1px; position: relative; }',
    'closure-tab-bar .ctb-btn:hover { background: var(--tab-bg-hover, #e8e8e8); }',
    'closure-tab-bar .ctb-btn.active { background: var(--tab-bg-active, #fff); color: var(--text, #111827); border-bottom: 1px solid var(--tab-bg-active, #fff); margin-bottom: -1px; z-index: 1; }',
    'closure-tab-bar .ctb-btn[disabled] { opacity: 0.4; cursor: default; }',
    'closure-tab-bar .ctb-btn .ctb-chk { margin-right: 4px; vertical-align: middle; }',
    'closure-tab[toggled-off] > *:not(input[type="hidden"]) { visibility: hidden; }',
  ].join('\n');

  connectedCallback() {
    if (this._initialized) {
      // Reconnect: listen again to the show-source checkboxes, dropped on
      // disconnect, and take the state they have now
      if (this._onSourceChange) {
        document.addEventListener('change', this._onSourceChange, true);
        this._takeShowSources();
      }
      return;
    }
    this._initialized = true;
    if (!document.getElementById(ClosureTabBar._styleId)) {
      var s = document.createElement('style');
      s.id = ClosureTabBar._styleId;
      s.textContent = ClosureTabBar._style;
      document.head.appendChild(s);
    }
    var self = this;
    var init = function() { self._build(); };
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init, { once: true });
    } else {
      closureDefer(self, init);
    }
  }

  disconnectedCallback() {
    // the checkboxes live outside the bar: stop listening to them
    if (this._onSourceChange) document.removeEventListener('change', this._onSourceChange, true);
  }

  _build() {
    this._built = true;

    // Create button bar
    this._bar = document.createElement('div');
    this._bar.className = 'ctb-bar';
    this.insertBefore(this._bar, this.firstChild);

    this._syncButtons();

    // Activate the initial tab: the one `active` names. Without it, or when
    // it names a disabled one, the bar chooses by itself (_firstFree)
    var active = this.getAttribute('active');
    var named = active ? this._getTabByName(active) : null;
    if (!active || (named && named.hasAttribute('disabled'))) {
      var first = this._firstFree();
      active = first ? first.getAttribute('name') : '';
    }
    if (active) this.select(active);

    // Delegate clicks
    var self = this;
    this._bar.addEventListener('click', function(e) {
      var btn = e.target.closest('.ctb-btn');
      if (!btn || btn.disabled) return;
      self.select(btn.dataset.name);
    });

    // Bind show-source checkboxes
    this._bindShowSources();
  }

  _getTabs() {
    var result = [];
    var children = this.children;
    for (var i = 0; i < children.length; i++) {
      if (children[i].tagName === 'CLOSURE-TAB') result.push(children[i]);
    }
    return result;
  }

  // A tab follows its show-source checkbox by the id, not by the element:
  // the checkbox may come to the page after the bar, and be replaced by
  // another one with the same id. So the bar listens on the document — in
  // the capture phase, where a listener of the page that stops the event on
  // its way up does not leave it blind — and attends the `change` of the
  // element that has that id.
  _bindShowSources() {
    var self = this;
    this._onSourceChange = function(e) {
      var src = e.target;
      var id = src && src.id;
      if (!id || document.getElementById(id) !== src) return;
      self._getTabs().forEach(function(tab) {
        if (tab.getAttribute('show-source') === id) self._applyShowSource(tab, src.checked);
      });
    };
    // Apply initial state
    this._takeShowSources();
    // Kept, so disconnect can stop listening and a reconnect listen again.
    // A bar built while out of the page starts listening when it comes back
    if (this.isConnected) document.addEventListener('change', this._onSourceChange, true);
  }

  // The state the show-source checkboxes that are in the page have now
  _takeShowSources() {
    var self = this;
    this._getTabs().forEach(function(tab) {
      var srcId = tab.getAttribute('show-source');
      var src = srcId ? document.getElementById(srcId) : null;
      if (src) self._applyShowSource(tab, src.checked);
    });
  }

  _applyShowSource(tab, visible) {
    if (visible) tab.removeAttribute('hidden');
    else tab.setAttribute('hidden', '');
    this._hiddenChanged(tab);
    this._syncButtons();
  }

  // The `hidden` of a tab changed — through show-source, or set by the page
  // or by a response: keep the selection on a tab that is seen.
  _hiddenChanged(tab) {
    if (!tab.hasAttribute('hidden')) {
      // If nothing is active (e.g. every tab had been hidden), adopt the
      // reappearing one so it actually selects + fires tab-change. A
      // disabled one is not adopted: select() does not activate it.
      var any = this._getTabs().some(function(t) { return t.hasAttribute('active'); });
      if (!any) this.select(tab.getAttribute('name'));
    } else {
      // If this tab was active, hand off to the tab the bar chooses by
      // itself (_firstFree).
      if (tab.hasAttribute('active')) {
        var next = this._firstFree();
        if (next) this.select(next.getAttribute('name'));
        // No tab to hand off to — drop the active flag so it isn't stuck on
        // a hidden tab (which would zombie the bar once tabs reappear).
        if (tab.hasAttribute('active')) tab.removeAttribute('active');
      }
    }
  }

  // The tab the bar chooses by itself — at the start, and when the active
  // one is hidden: the first that is neither hidden nor disabled
  _firstFree() {
    var tabs = this._getTabs();
    for (var i = 0; i < tabs.length; i++) {
      if (!tabs[i].hasAttribute('hidden') && !tabs[i].hasAttribute('disabled')) return tabs[i];
    }
    return null;
  }

  _getTabByName(name) {
    var tabs = this._getTabs();
    for (var i = 0; i < tabs.length; i++) {
      if (tabs[i].getAttribute('name') === name) return tabs[i];
    }
    return null;
  }

  _syncButtons() {
    if (!this._bar) return;
    var tabs = this._getTabs();
    var activeName = this.getActive();

    this._bar.innerHTML = '';
    var self = this;
    tabs.forEach(function(tab) {
      var name = tab.getAttribute('name') || '';
      var label = tab.getAttribute('label') || name;
      var icon = tab.getAttribute('icon') || '';
      var isHidden = tab.hasAttribute('hidden');
      var isDisabled = tab.hasAttribute('disabled');
      var toggle = tab.getAttribute('toggle');

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ctb-btn';
      btn.dataset.name = name;

      if (toggle) {
        var chk = document.createElement('input');
        chk.type = 'checkbox';
        chk.className = 'ctb-chk';
        chk.dataset.tab = name;
        // Preserve the tab's current state across rebuilds — only apply
        // the default ('disable' starts on, 'enable' starts off) once
        var isOn;
        if (tab._toggleInit) {
          isOn = !tab.hasAttribute('toggled-off');
        } else {
          isOn = (toggle === 'disable');
          tab._toggleInit = true;
        }
        // Checkbox semantics: enable → check to enable; disable → check
        // to disable (so it starts unchecked while the panel is on)
        chk.checked = (toggle === 'enable') ? isOn : !isOn;
        self._applyToggle(tab, isOn);
        chk.addEventListener('click', function(e) { e.stopPropagation(); });
        chk.addEventListener('change', function() {
          var on = (toggle === 'enable') ? chk.checked : !chk.checked;
          self._applyToggle(tab, on);
        });
        btn.appendChild(chk);
      }

      if (icon) btn.appendChild(document.createTextNode(icon + ' ' + label));
      else btn.appendChild(document.createTextNode(label));
      if (isDisabled) btn.disabled = true;
      if (isHidden) btn.style.display = 'none';
      if (name === activeName) btn.classList.add('active');
      self._bar.appendChild(btn);
    });
  }

  select(name) {
    var tabs = this._getTabs();
    var prev = this.getActive();

    // No-op when nothing matches — don't deactivate the current tab. Nor is
    // a disabled tab activated, whoever asks for it: the page, the start of
    // the bar, or the bar itself when a tab is hidden or comes back
    var target = this._getTabByName(name);
    if (!target || target.hasAttribute('disabled')) return;

    tabs.forEach(function(tab) {
      if (tab.getAttribute('name') === name) {
        tab.setAttribute('active', '');
      } else {
        tab.removeAttribute('active');
      }
    });

    // Update buttons
    if (this._bar) {
      var btns = this._bar.querySelectorAll('.ctb-btn');
      for (var i = 0; i < btns.length; i++) {
        btns[i].classList.toggle('active', btns[i].dataset.name === name);
      }
    }

    if (prev !== name) {
      this.dispatchEvent(new CustomEvent('tab-change', {
        bubbles: true,
        detail: { name: name, prev: prev },
      }));
    }
  }

  _applyToggle(tab, on) {
    if (on) {
      tab.removeAttribute('toggled-off');
    } else {
      tab.setAttribute('toggled-off', '');
    }
    var targetId = tab.getAttribute('toggle-target');
    if (targetId) {
      var hidden = document.getElementById(targetId);
      if (hidden) hidden.value = on ? '1' : '0';
    }
  }

  getActive() {
    var tabs = this._getTabs();
    for (var i = 0; i < tabs.length; i++) {
      if (tabs[i].hasAttribute('active')) return tabs[i].getAttribute('name');
    }
    return '';
  }
}

customElements.define('closure-tab-bar', ClosureTabBar);


class ClosureSummary extends HTMLElement {
  static _style = [
    ':host { display: block; font-size: var(--summary-font-size, 12px); color: var(--summary-color, inherit); }',
    'ul { padding-left: var(--summary-indent, 1.2em); list-style: var(--summary-list-style, disc); margin: 0; }',
    'li { margin: var(--summary-li-margin, 2px 0); }',
    'strong { font-weight: var(--summary-strong-weight, bold); }',
  ].join('\n');

  // ---
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  // ---
  connectedCallback() {
    var self = this;
    var init = function() { self._pair(); };
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init, { once: true });
    } else {
      closureDefer(self, init);
    }
  }

  _pair() {
    var srcId = this.getAttribute('source');
    if (!srcId) return;
    var src = document.getElementById(srcId);
    if (src && typeof src.getSummaryHTML === 'function') {
      this.refresh(src.getSummaryHTML());
    }
  }

  refresh(html) {
    this.shadowRoot.innerHTML = '<style>' + ClosureSummary._style + '</style>' + (html || '');
  }
}

customElements.define('closure-summary', ClosureSummary);


class ClosureFormField extends HTMLElement {
  static get observedAttributes() { return ['label', 'required', 'warning', 'error']; }

  attributeChangedCallback() {
    if (this._labelEl) {
      this._labelEl.textContent = this.getAttribute('label') || '';
      if (this.hasAttribute('required')) {
        this._labelEl.classList.add('cfr-required');
      } else {
        this._labelEl.classList.remove('cfr-required');
      }
    }
    this._updateState();
  }

  _updateState() {
    var hasError = this.hasAttribute('error');
    var hasWarning = this.hasAttribute('warning');
    var errorMsg = this.getAttribute('error') || '';
    var warningMsg = this.getAttribute('warning') || '';

    // Update message element
    if (!this._msgEl && this._built) {
      this._msgEl = document.createElement('span');
      this._msgEl.className = 'cfr-msg';
      this.appendChild(this._msgEl);
    }
    if (this._msgEl) {
      if (hasError) {
        this._msgEl.textContent = errorMsg;
        this._msgEl.className = 'cfr-msg cfr-error-msg';
        this._msgEl.style.display = errorMsg ? 'block' : 'none';
      } else if (hasWarning) {
        this._msgEl.textContent = warningMsg;
        this._msgEl.className = 'cfr-msg cfr-warning-msg';
        this._msgEl.style.display = warningMsg ? 'block' : 'none';
      } else {
        this._msgEl.textContent = '';
        this._msgEl.style.display = 'none';
      }
    }
  }
}

customElements.define('closure-form-field', ClosureFormField);


class ClosureFormRow extends HTMLElement {
  static _styleId = 'closure-form-row-default-style';
  static _labelCount = 0; // for the ids of the labels that name a control
  static _style = [
    // Size presets via [density] on any ancestor
    '[density="sm"] { --cfr-font: 11px; --cfr-label-font: 9px; --cfr-padding: 2px 4px; --cfr-gap: 6px; --cfr-row-mb: 4px; --cfr-msg-font: 8px; --cfr-pwd-h: 18px; --cfr-pwd-lh: 12px; }',
    '[density="lg"] { --cfr-font: 15px; --cfr-label-font: 12px; --cfr-padding: 6px 10px; --cfr-gap: 14px; --cfr-row-mb: 10px; --cfr-msg-font: 12px; --cfr-pwd-h: 30px; --cfr-pwd-lh: 20px; }',
    '[density="xl"] { --cfr-font: 18px; --cfr-label-font: 14px; --cfr-padding: 10px 14px; --cfr-gap: 18px; --cfr-row-mb: 14px; --cfr-msg-font: 13px; --cfr-pwd-h: 40px; --cfr-pwd-lh: 24px; }',
    // Layout
    'closure-form-row { display: block; margin-bottom: var(--cfr-row-mb, 6px); }',
    // the row itself is the flex / grid container (_applyFlex, _applyGrid)
    'closure-form-row[wrap] { flex-wrap: wrap; }',
    'closure-form-row[cfr-collapsed] { grid-template-columns: 1fr !important; flex-wrap: wrap; }',
    // !important: _applyFlex writes the flex of each field inline
    'closure-form-row[cfr-collapsed] closure-form-field { flex: 1 0 100% !important; }',
    'closure-form-row[cfr-collapsed] closure-form-field[hide-on-collapse] { display: none; }',
    'closure-form-field { display: flex; flex-direction: column; min-width: 0; }',
    'closure-form-field[labels-side] { flex-direction: row; align-items: center; gap: var(--cfr-gap, 6px); }',
    'closure-form-field .cfr-label { font-size: var(--cfr-label-font, 11px); font-weight: bold; margin-bottom: 2px; color: var(--text-muted, #6b7280); }',
    'closure-form-field[labels-side] .cfr-label { margin-bottom: 0; min-width: var(--cfr-label-width, 80px); }',
    'closure-form-field[labels-right] { flex-direction: row-reverse; align-items: center; gap: var(--cfr-gap, 6px); }',
    'closure-form-field[labels-right] .cfr-label { margin-bottom: 0; }',
    'closure-form-field .cfr-required::after { content: " *"; color: var(--red, #dc2626); }',
    'closure-form-field .cfr-body { flex: 1; min-width: 0; }',
    'closure-form-field[labels-chk] { justify-content: flex-end; }',
    'closure-form-field[labels-chk] .cfr-body { flex: none; }',
    'closure-form-field[labels-chk] .cfr-body input { width: auto; }',
    'closure-form-field .cfr-body input, closure-form-field .cfr-body select, closure-form-field .cfr-body textarea { font-size: var(--cfr-font, 13px); padding: var(--cfr-padding, 4px 6px); width: 100%; box-sizing: border-box; }',
    'closure-form-field .cfr-body textarea { resize: vertical; }',
    'closure-form-field .cfr-body credential-pwd { margin-bottom: 0; padding: var(--cfr-padding, 4px 6px); min-height: 0; height: var(--cfr-pwd-h, 23px); box-sizing: border-box; border-radius: 3px; font-size: var(--cfr-font, 13px); overflow: hidden; white-space: nowrap; line-height: var(--cfr-pwd-lh, 15px); }',
    // States
    'closure-form-field[warning] .cfr-body input, closure-form-field[warning] .cfr-body select, closure-form-field[warning] .cfr-body textarea, closure-form-field[warning] .cfr-body credential-pwd { border-color: var(--warning, #d97706); }',
    'closure-form-field[error] .cfr-body input, closure-form-field[error] .cfr-body select, closure-form-field[error] .cfr-body textarea, closure-form-field[error] .cfr-body credential-pwd { border-color: var(--red, #dc2626); }',
    'closure-form-field .cfr-msg { font-size: var(--cfr-msg-font, 10px); margin-top: 2px; display: none; }',
    'closure-form-field .cfr-warning-msg { color: var(--warning, #d97706); }',
    'closure-form-field .cfr-error-msg { color: var(--red, #dc2626); }',
    // Readonly mode
    'closure-form-field.cfr-ro .cfr-body input, closure-form-field.cfr-ro .cfr-body select, closure-form-field.cfr-ro .cfr-body textarea { background: var(--cfr-ro-bg, #f8f8f8); color: var(--cfr-ro-color, #666); border-color: var(--cfr-ro-border, #e5e5e5); cursor: default; }',
    'closure-form-field.cfr-ro .cfr-body credential-pwd { background: var(--cfr-ro-bg, #f8f8f8); color: var(--cfr-ro-color, #666); border-color: var(--cfr-ro-border, #e5e5e5); cursor: default; }',
    'closure-form-field.cfr-ro .cfr-label { color: var(--cfr-ro-label, #999); }',
  ].join('\n');

  connectedCallback() {
    if (this._initialized) {
      // Reconnect: resume observing instead of rebuilding and stacking
      // another observer
      if (this._minObserver) this._minObserver.observe(this);
      return;
    }
    this._initialized = true;
    if (!document.getElementById(ClosureFormRow._styleId)) {
      var s = document.createElement('style');
      s.id = ClosureFormRow._styleId;
      s.textContent = ClosureFormRow._style;
      document.head.appendChild(s);
    }
    var self = this;
    var init = function() { self._build(); };
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init, { once: true });
    } else {
      closureDefer(self, init);
    }
  }

  disconnectedCallback() {
    if (this._minObserver) this._minObserver.disconnect();
  }

  _build() {
    var cols = this.getAttribute('cols');
    var labels = this.getAttribute('labels') || 'top';
    var gap = this.getAttribute('gap') || '10px';
    var fields = this._getFields();

    // Wrap fields in label + body structure
    var self = this;
    fields.forEach(function(field) {
      if (field._built) return;
      field._built = true;

      var labelText = field.getAttribute('label') || '';
      var labelEl = document.createElement('span');
      labelEl.className = 'cfr-label';
      labelEl.textContent = labelText;
      if (field.hasAttribute('required')) labelEl.classList.add('cfr-required');
      field._labelEl = labelEl;

      // Wrap existing content in body div
      var body = document.createElement('div');
      body.className = 'cfr-body';
      while (field.firstChild) body.appendChild(field.firstChild);

      field.appendChild(labelEl);
      field.appendChild(body);
      self._nameControl(labelEl, body);

      var fieldLabels = field.getAttribute('labels') || labels;
      if (fieldLabels === 'side' || fieldLabels === 'left') field.setAttribute('labels-side', '');
      if (fieldLabels === 'right') field.setAttribute('labels-right', '');
      if (fieldLabels === 'checkbox-right') { field.setAttribute('labels-right', ''); field.setAttribute('labels-chk', ''); }
      if (fieldLabels === 'checkbox-left') { field.setAttribute('labels-side', ''); field.setAttribute('labels-chk', ''); }

      field._updateState();
    });

    // Apply layout
    if (cols) {
      this._applyGrid(cols, gap);
    } else {
      this._applyFlex(gap, fields);
    }

    // Responsive collapse
    var minWidth = this.getAttribute('min');
    if (minWidth && !this._minObserver) {
      var self = this;
      var minPx = parseFloat(minWidth);
      this._minObserver = new ResizeObserver(function(entries) {
        var w = entries[0].contentRect.width;
        if (w < minPx) {
          self.setAttribute('cfr-collapsed', '');
        } else {
          self.removeAttribute('cfr-collapsed');
        }
      });
      this._minObserver.observe(this);
    }
  }

  // The label is drawn in a <span>, which names nothing by itself: whoever
  // does not see the page would hear the control with no name. The first
  // control of the field — an <input> that is not hidden, a <select>, a
  // <textarea> — is told that the label names it, unless it already has a
  // name of its own (aria-label, aria-labelledby, a <label>).
  _nameControl(labelEl, body) {
    if (!labelEl.textContent) return;
    var ctl = body.querySelector('input:not([type="hidden"]), select, textarea');
    // the <input> inside a <credential-pwd> is not what the user reaches
    if (!ctl || ctl.closest('credential-pwd')) return;
    if (ctl.hasAttribute('aria-label') || ctl.hasAttribute('aria-labelledby')) return;
    if (ctl.labels && ctl.labels.length) return;
    if (!labelEl.id) labelEl.id = 'cfr-label-' + (++ClosureFormRow._labelCount);
    ctl.setAttribute('aria-labelledby', labelEl.id);
  }

  _getFields() {
    var result = [];
    var children = this.children;
    for (var i = 0; i < children.length; i++) {
      if (children[i].tagName === 'CLOSURE-FORM-FIELD') result.push(children[i]);
    }
    return result;
  }

  _parseCols(cols) {
    return cols.split(',').map(function(c) {
      c = c.trim();
      if (c === '*') return '1fr';
      if (/^\d+$/.test(c)) return c + 'fr';
      return c;
    }).join(' ');
  }

  _applyGrid(cols, gap) {
    this.style.display = 'grid';
    this.style.gridTemplateColumns = this._parseCols(cols);
    this.style.gap = gap;
    this._getFields().forEach(function(field) {
      var min = field.getAttribute('min');
      var max = field.getAttribute('max');
      if (min) field.style.minWidth = min;
      if (max) field.style.maxWidth = max;
    });
  }

  _applyFlex(gap, fields) {
    this.style.display = 'flex';
    this.style.gap = gap;

    fields.forEach(function(field) {
      var flex = field.getAttribute('flex');
      var width = field.getAttribute('width');
      var min = field.getAttribute('min');
      var max = field.getAttribute('max');
      if (width) {
        field.style.flex = '0 0 ' + width;
        field.style.width = width;
      } else if (flex) {
        field.style.flex = flex;
      } else {
        field.style.flex = '1';
      }
      if (min) field.style.minWidth = min;
      if (max) field.style.maxWidth = max;
    });
  }
}

customElements.define('closure-form-row', ClosureFormRow);


class ClosureDataSource extends HTMLElement {

  // ---
  connectedCallback() {
    if (this._built) {
      // Reconnect: re-attach the control listeners removed on disconnect
      (this._controlBindings || []).forEach(function(cb) {
        cb.control.addEventListener('change', cb.fn);
      });
      return;
    }
    if (this._initPending) return;
    this._initialized = true;
    this._initPending = true;
    this.style.display = 'none';
    var self = this;
    // Removed before its start came: it builds nothing, and touches no
    // <select>. Put back in the page, it starts then
    var init = function() {
      self._initPending = false;
      if (!self.isConnected) return;
      self._build();
    };
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init, { once: true });
    } else {
      closureDefer(self, init);
    }
  }

  disconnectedCallback() {
    (this._controlBindings || []).forEach(function(cb) {
      cb.control.removeEventListener('change', cb.fn);
    });
  }

  _build() {
    this._built = true;
    this._data = this._parseRows();
    this._bindings = this._parseBindings();
    this._bindAll();
  }

  _parseRows() {
    var rows = [];
    var gRows = this.querySelectorAll('g-row');
    for (var i = 0; i < gRows.length; i++) {
      var row = {};
      var cols = gRows[i].querySelectorAll('g-col');
      for (var j = 0; j < cols.length; j++) {
        var name = cols[j].getAttribute('name');
        if (name) row[name] = cols[j].textContent.trim();
      }
      rows.push(row);
    }
    return rows;
  }

  _parseBindings() {
    var bindings = [];
    var obs = this.querySelectorAll('observed-select');
    for (var i = 0; i < obs.length; i++) {
      bindings.push({
        listId: obs[i].getAttribute('list-id') || '',
        keyField: obs[i].getAttribute('key-field') || '',
        labelField: obs[i].getAttribute('label-field') || '',
        filterControl: obs[i].getAttribute('filter-control') || '',
        filterField: obs[i].getAttribute('filter-field') || '',
        selectedValue: obs[i].getAttribute('selected-value') || '',
        blankKey: obs[i].hasAttribute('blank-value-key') ? (obs[i].getAttribute('blank-value-key') || '') : null,
        blankLabel: obs[i].getAttribute('blank-value-label') || '',
      });
    }
    return bindings;
  }

  _bindAll() {
    var self = this;
    this._controlBindings = [];
    // While the initial pass runs, cascaded repopulations (fired by the
    // synchronous change dispatch below) must still honor selected-value
    // — otherwise the outcome depends on declaration order
    this._initialBind = true;
    this._bindings.forEach(function(b) {
      var select = document.getElementById(b.listId);
      if (!select) return;

      if (b.filterControl) {
        var control = document.getElementById(b.filterControl);
        if (control) {
          var fn = function() {
            self._populateSelect(b, select, self._initialBind);
          };
          control.addEventListener('change', fn);
          self._controlBindings.push({ control: control, fn: fn });
        }
      }

      self._populateSelect(b, select, true);
    });
    this._initialBind = false;
  }

  _populateSelect(binding, select, initial) {
    var filterValue = '';
    if (binding.filterControl && binding.filterField) {
      var control = document.getElementById(binding.filterControl);
      if (control) filterValue = control.value;
    }

    var seen = Object.create(null); // plain {} has inherited keys ("constructor", …)
    var options = [];
    for (var i = 0; i < this._data.length; i++) {
      var row = this._data[i];

      if (binding.filterField && filterValue) {
        if (row[binding.filterField] !== filterValue) continue;
      }

      var key = row[binding.keyField] || '';
      var label = row[binding.labelField] || key;

      if (seen[key]) continue;
      seen[key] = true;
      options.push({ key: key, label: label });
    }

    select.innerHTML = '';

    if (binding.blankKey !== null) {
      var blank = document.createElement('option');
      blank.value = binding.blankKey;
      blank.textContent = binding.blankLabel;
      select.appendChild(blank);
    }

    for (var i = 0; i < options.length; i++) {
      var opt = document.createElement('option');
      opt.value = options[i].key;
      opt.textContent = options[i].label;
      select.appendChild(opt);
    }

    // On initial load: use selected-value. On cascade: reset to blank.
    if (initial && binding.selectedValue) {
      for (var i = 0; i < select.options.length; i++) {
        if (select.options[i].value === binding.selectedValue) {
          select.value = binding.selectedValue;
          break;
        }
      }
    } else if (binding.blankKey !== null) {
      select.value = binding.blankKey;
    }

    // Trigger change on dependents
    select.dispatchEvent(new Event('change', { bubbles: false }));
  }
}

customElements.define('closure-data-source', ClosureDataSource);


class FingerprintHands extends HTMLElement {
  static _sizes = { sm: 80, md: 120, lg: 160, xl: 220, xxl: 300 };
  static _fingers = ['l1','l2','l3','l4','l5','r1','r2','r3','r4','r5'];
  static _navOrder = ['l5','l4','l3','l2','l1','r1','r2','r3','r4','r5'];
  static _style = [
    ':host { display: inline-flex; gap: 8px; outline: none; }',
    ':host(:focus-visible) { outline: 2px solid var(--fh-focus-ring, #3b82f6); outline-offset: 4px; border-radius: 4px; }',
    '.fh-label { text-align: center; font-weight: bold; font-size: 10px; color: var(--text-muted, #6b7280); }',
    '[data-finger].fh-focus { stroke: var(--fh-focus, #3b82f6); stroke-width: 3; }',
  ].join('\n');

  static formAssociated = true;

  static get observedAttributes() { return ['l1','l2','l3','l4','l5','r1','r2','r3','r4','r5','size','toggle','readonly']; }

  // ---
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    if (typeof ElementInternals !== 'undefined' && this.attachInternals) {
      this._internals = this.attachInternals();
    }
    this._focusIdx = -1;
  }

  // ---
  connectedCallback() {
    if (this._initialized) {
      // Reconnect: re-attach the listeners removed on disconnect
      if (this._onKey) this.addEventListener('keydown', this._onKey);
      if (this._onFocus) this.addEventListener('focus', this._onFocus);
      if (this._onBlur) this.addEventListener('blur', this._onBlur);
      // fingers changed while it was out of the page were neither drawn
      // nor handed to the form
      this._render();
      this._updateFormValue();
      return;
    }
    this._initialized = true;
    if (!this.hasAttribute('tabindex')) this.setAttribute('tabindex', '0');
    // A value given before the element was upgraded (a row bound in the
    // copy of a card, a value set by program) is an own property that hides
    // the accessor: it is taken out here, and applied below
    var early = null;
    if (Object.prototype.hasOwnProperty.call(this, 'value')) {
      early = this.value;
      delete this.value;
    }
    if (this.hasAttribute('value')) this.value = this.getAttribute('value');
    // The fingers it is loaded with: what a reset of the form, or an empty
    // value, takes it back to
    var self = this;
    this._loaded = {};
    FingerprintHands._fingers.forEach(function(f) { self._loaded[f] = self.getAttribute(f); });
    // The early value comes after: it is not what the hands were loaded
    // with. An empty one changes nothing.
    if (early !== null && early !== undefined && early !== '') this.value = String(early);
    this._render();
    this._updateFormValue();
    this._bindKeyboard();
  }

  // ---
  // Back to the fingers it was loaded with. Nothing is said: neither
  // finger-click nor change.
  _restoreLoaded() {
    if (!this._loaded) return; // not in the page yet: nothing was loaded
    var self = this;
    FingerprintHands._fingers.forEach(function(f) {
      var v = self._loaded[f];
      if (self.getAttribute(f) === v) return;
      if (v === null) self.removeAttribute(f);
      else self.setAttribute(f, v);
    });
  }

  formResetCallback() {
    this._restoreLoaded();
  }

  // ---
  disconnectedCallback() {
    if (this._onKey) this.removeEventListener('keydown', this._onKey);
    if (this._onFocus) this.removeEventListener('focus', this._onFocus);
    if (this._onBlur) this.removeEventListener('blur', this._onBlur);
  }

  // ---
  attributeChangedCallback() {
    if (this.isConnected) {
      this._render();
      this._updateFormValue();
    }
  }

  _getState(finger) {
    if (!this.hasAttribute(finger)) return 'off';
    var v = (this.getAttribute(finger) || '').toLowerCase();
    if (v === '1' || v === 'on' || v === '') return 'on';
    if (v === 'disabled' || v === '-1') return 'disabled';
    return 'off'; // "0", "off", or anything else
  }

  _updateFormValue() {
    if (!this._internals) return;
    var parts = [];
    var fingers = FingerprintHands._fingers;
    for (var i = 0; i < fingers.length; i++) {
      var state = this._getState(fingers[i]);
      parts.push(fingers[i] + ':' + (state === 'on' ? '1' : state === 'disabled' ? '-1' : '0'));
    }
    this._internals.setFormValue(parts.join(','));
  }

  // ---
  get value() {
    var parts = [];
    var fingers = FingerprintHands._fingers;
    for (var i = 0; i < fingers.length; i++) {
      var state = this._getState(fingers[i]);
      parts.push(fingers[i] + ':' + (state === 'on' ? '1' : state === 'disabled' ? '-1' : '0'));
    }
    return parts.join(',');
  }

  // ---
  set value(str) {
    // No value — a bind with no row, or with a row that lacks the field:
    // the fingers of the row before must not stay
    if (!str) { this._restoreLoaded(); return; }
    var pairs = str.split(',');
    for (var i = 0; i < pairs.length; i++) {
      var kv = pairs[i].split(':');
      if (kv.length !== 2) continue;
      var key = kv[0].trim();
      // Only accept known finger names — anything else would let a
      // value string set arbitrary attributes (e.g. onclick handlers)
      if (FingerprintHands._fingers.indexOf(key) === -1) continue;
      this.setAttribute(key, kv[1].trim());
    }
  }

  _bindKeyboard() {
    if (this._onKey) return; // already bound
    var self = this;
    var nav = FingerprintHands._navOrder;

    this._onFocus = function() {
      if (self._focusIdx < 0) self._focusIdx = self._nextNav(-1, 1);
      self._updateFocusVisual();
    };
    this._onBlur = function() {
      self._focusIdx = -1;
      self._updateFocusVisual();
    };
    this._onKey = function(e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        self._focusIdx = self._nextNav(self._focusIdx, 1);
        self._updateFocusVisual();
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        self._focusIdx = self._nextNav(self._focusIdx, -1);
        self._updateFocusVisual();
      } else if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        if (self._focusIdx < 0 || self.hasAttribute('readonly')) return;
        var finger = nav[self._focusIdx];
        var state = self._getState(finger);
        var toggled = self.hasAttribute('toggle') && state !== 'disabled';
        if (toggled) self.setAttribute(finger, state === 'on' ? '0' : '1');
        self.dispatchEvent(new CustomEvent('finger-click', {
          detail: { finger: finger, state: self._getState(finger) },
          bubbles: true
        }));
        // the user changed a finger: `change`, which marks a closure as dirty
        if (toggled) self.dispatchEvent(new Event('change', { bubbles: true }));
      }
    };
    this.addEventListener('focus', this._onFocus);
    this.addEventListener('blur', this._onBlur);
    this.addEventListener('keydown', this._onKey);
  }

  _nextNav(from, dir) {
    var nav = FingerprintHands._navOrder;
    var i = from;
    for (var n = 0; n < nav.length; n++) {
      i = i + dir;
      if (i >= nav.length) i = 0;
      if (i < 0) i = nav.length - 1;
      if (this._getState(nav[i]) !== 'disabled') return i;
    }
    return -1; // all disabled
  }

  _updateFocusVisual() {
    this.shadowRoot.querySelectorAll('[data-finger].fh-focus').forEach(function(el) {
      el.classList.remove('fh-focus');
    });
    if (this._focusIdx < 0) return;
    var finger = FingerprintHands._navOrder[this._focusIdx];
    var el = this.shadowRoot.querySelector('[data-finger="' + finger + '"]');
    if (el) el.classList.add('fh-focus');
  }

  _render() {
    var sz = FingerprintHands._sizes[this.getAttribute('size') || 'md'] || 120;
    var h = Math.round(sz * 1.33);
    var self = this;

    var isReadonly = self.hasAttribute('readonly');
    var fillOn = 'var(--fh-captured, #4ade80)';
    var strokeOn = 'var(--fh-captured-stroke, #22c55e)';
    var fillOff = 'var(--fh-empty, #e5e5e5)';
    var strokeOff = 'var(--fh-empty-stroke, #bbb)';
    var palmFill = 'var(--fh-palm, #f5f5f5)';
    var palmStroke = 'var(--fh-palm-stroke, #ddd)';

    function f(id) {
      var state = self._getState(id);
      var cursor = (isReadonly || state === 'disabled') ? 'default' : 'pointer';
      var attrs = 'data-finger="' + id + '" style="cursor:' + cursor + '" ';
      if (state === 'disabled') return attrs + 'fill="' + palmFill + '" stroke="' + palmStroke + '"';
      if (state === 'on') return attrs + 'fill="' + fillOn + '" stroke="' + strokeOn + '"';
      return attrs + 'fill="' + fillOff + '" stroke="' + strokeOff + '"';
    }

    var palm = '<path fill="' + palmFill + '" stroke="' + palmStroke + '" stroke-width="1" d="M30,130 Q20,130 20,140 L20,200 Q20,230 50,230 L130,230 Q160,230 160,200 L160,140 Q160,130 150,130 Z"/>';

    var leftSvg = '<svg width="' + sz + '" height="' + h + '" viewBox="0 0 180 240">' + palm +
      '<rect ' + f('l5') + ' stroke-width="1.5" x="22" y="70" width="24" height="65" rx="12"/>' +
      '<rect ' + f('l4') + ' stroke-width="1.5" x="50" y="40" width="24" height="95" rx="12"/>' +
      '<rect ' + f('l3') + ' stroke-width="1.5" x="78" y="25" width="24" height="110" rx="12"/>' +
      '<rect ' + f('l2') + ' stroke-width="1.5" x="106" y="45" width="24" height="90" rx="12"/>' +
      '<ellipse ' + f('l1') + ' stroke-width="1.5" cx="148" cy="155" rx="18" ry="35" transform="rotate(25,148,155)"/>' +
      '</svg>';

    var rightSvg = '<svg width="' + sz + '" height="' + h + '" viewBox="0 0 180 240">' + palm +
      '<rect ' + f('r2') + ' stroke-width="1.5" x="22" y="45" width="24" height="90" rx="12"/>' +
      '<rect ' + f('r3') + ' stroke-width="1.5" x="50" y="25" width="24" height="110" rx="12"/>' +
      '<rect ' + f('r4') + ' stroke-width="1.5" x="78" y="40" width="24" height="95" rx="12"/>' +
      '<rect ' + f('r5') + ' stroke-width="1.5" x="106" y="70" width="24" height="65" rx="12"/>' +
      '<ellipse ' + f('r1') + ' stroke-width="1.5" cx="32" cy="155" rx="18" ry="35" transform="rotate(-25,32,155)"/>' +
      '</svg>';

    var labelSize = Math.max(9, Math.round(sz * 0.08));
    this.shadowRoot.innerHTML =
      '<style>' + FingerprintHands._style + '</style>' +
      '<div><div class="fh-label" style="font-size:' + labelSize + 'px">Left</div>' + leftSvg + '</div>' +
      '<div><div class="fh-label" style="font-size:' + labelSize + 'px">Right</div>' + rightSvg + '</div>';

    // Click handler: toggle + dispatch finger-click event (skip if readonly)
    if (!isReadonly) {
      this.shadowRoot.querySelectorAll('[data-finger]').forEach(function(el) {
        el.addEventListener('click', function() {
          var finger = el.getAttribute('data-finger');
          var state = self._getState(finger);
          if (state === 'disabled') return;
          var toggled = self.hasAttribute('toggle');
          if (toggled) self.setAttribute(finger, state === 'on' ? '0' : '1');
          self.dispatchEvent(new CustomEvent('finger-click', {
            detail: { finger: finger, state: self._getState(finger) },
            bubbles: true
          }));
          // the user changed a finger: `change`, which marks a closure as dirty
          if (toggled) self.dispatchEvent(new Event('change', { bubbles: true }));
        });
      });
    }

    // Re-apply focus visual after render
    this._updateFocusVisual();
  }
}

customElements.define('fingerprint-hands', FingerprintHands);

class SessionKeepAlive extends HTMLElement {
  static _styleId = 'session-keep-alive-default-style';
  static _style = [
    'session-keep-alive { display: inline-flex; align-self: stretch; }',
    'session-keep-alive closure-btn { display: inline-flex; align-self: stretch; }',
    'session-keep-alive .ska-stack { display: flex; flex-direction: column; align-items: center; line-height: 1.1; }',
    'session-keep-alive .ska-label { font-size: 11px; font-weight: 400; }',
    'session-keep-alive .ska-time { font-size: 14px; font-variant-numeric: tabular-nums; font-weight: 700; }',
    'session-keep-alive[warn] closure-btn {',
    '  --form-btn-bg: var(--ska-warn-bg, #fee2e2);',
    '  --form-btn-color: var(--ska-warn-color, var(--red, #dc2626));',
    '}',
  ].join('\n');

  connectedCallback() {
    if (this._initialized) {
      // Reconnect: restart what disconnectedCallback tore down
      this._startTimer();
      if (this._onActivity) {
        ['mousemove', 'keydown', 'touchstart'].forEach((ev) => {
          document.addEventListener(ev, this._onActivity, { passive: true });
        });
      }
      if (this._onPageShow) {
        window.addEventListener('pagehide', this._onPageHide);
        window.addEventListener('pageshow', this._onPageShow);
      }
      return;
    }
    this._initialized = true;
    if (!document.getElementById(SessionKeepAlive._styleId)) {
      const s = document.createElement('style');
      s.id = SessionKeepAlive._styleId;
      s.textContent = SessionKeepAlive._style;
      document.head.appendChild(s);
    }

    this._timeout   = parseInt(this.getAttribute('timeout') || '1800', 10);
    this._warnAt    = parseInt(this.getAttribute('warn-at') || '60', 10);
    this._extendUrl = this.getAttribute('extend-url') || '';
    this._expireUrl = this.getAttribute('expire-url') || '';
    this._remaining = this._timeout;

    this._btn = document.createElement('closure-btn');
    this._btn.setAttribute('free', '');
    this._btn.className = 'small';
    this._btn.addEventListener('btn-action', () => this._extend());
    this.appendChild(this._btn);
    this._render();

    this._tick = this._tick.bind(this);
    this._timerActive = false;
    this._startTimer();

    if (this.hasAttribute('activity-reset')) {
      this._onActivity = () => this._reset();
      ['mousemove', 'keydown', 'touchstart'].forEach((ev) => {
        document.addEventListener(ev, this._onActivity, { passive: true });
      });
    }

    if (this.hasAttribute('resume-extend')) {
      // Only when asked for: without the attribute nothing listens to the page.
      // Going into the browser's memory the interval stops, so no tick with the
      // old deadline can come before the answer on the way back.
      this._onPageHide = (e) => { if (e.persisted) this._stopTimer(); };
      this._onPageShow = (e) => { if (e.persisted) this._resumed(); };
      window.addEventListener('pagehide', this._onPageHide);
      window.addEventListener('pageshow', this._onPageShow);
    }
  }

  disconnectedCallback() {
    this._stopTimer();
    if (this._onActivity) {
      ['mousemove', 'keydown', 'touchstart'].forEach((ev) => {
        document.removeEventListener(ev, this._onActivity);
      });
    }
    if (this._onPageShow) {
      window.removeEventListener('pagehide', this._onPageHide);
      window.removeEventListener('pageshow', this._onPageShow);
    }
  }

  _render() {
    const m = Math.floor(this._remaining / 60);
    const s = this._remaining % 60;
    const time = String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
    // Built once; from then on only what changes is written. With
    // activity-reset this runs at every move of the mouse.
    if (!this._timeEl || !this._btn.contains(this._timeEl)) {
      this._btn.innerHTML =
        '<div class="ska-stack">' +
          '<div class="ska-label">Stay logged in</div>' +
          '<div class="ska-time"></div>' +
        '</div>';
      this._timeEl = this._btn.querySelector('.ska-time');
    }
    if (this._timeEl.textContent !== time) this._timeEl.textContent = time;
    const warn = this._remaining <= this._warnAt;
    if (warn !== this.hasAttribute('warn')) this.toggleAttribute('warn', warn);
  }

  _startTimer() {
    // Absolute deadline, recomputed on every (re)start — including extends.
    // _tick derives _remaining from the wall clock instead of decrementing, so
    // a backgrounded tab (where setInterval is throttled to ~1/min) can't drift
    // the countdown out of sync with the server and surprise the user with a
    // 401 instead of the graceful expiry screen.
    this._targetTime = Date.now() + this._remaining * 1000;
    // Out of the page nothing counts down (an extension answered after the
    // element was removed): connectedCallback starts it again
    if (!this.isConnected) return;
    if (this._timerActive || this._remaining <= 0) return;
    this._timer = setInterval(this._tick, 1000);
    this._timerActive = true;
  }

  _stopTimer() {
    clearInterval(this._timer);
    this._timerActive = false;
  }

  // Runs the interval again towards the deadline it already had (_startTimer
  // would set a new one), and looks at the clock at once.
  _resumeTimer() {
    if (this._timerActive) return;
    this._timer = setInterval(this._tick, 1000);
    this._timerActive = true;
    this._tick();
  }

  // `resume-extend`: the browser put the page back from its memory. The same
  // as a click on the button; when that could not settle the countdown, it
  // goes on towards the deadline it had.
  async _resumed() {
    let asked = this._extend();
    let outcome = await asked;
    // A click meanwhile took its place: how that one ends is what counts
    while (outcome === 'superseded' && this._lastExtend !== asked) {
      asked = this._lastExtend;
      outcome = await asked;
    }
    if (outcome === 'failed' && this.isConnected) this._resumeTimer();
  }

  _tick() {
    this._remaining = Math.round((this._targetTime - Date.now()) / 1000);
    if (this._remaining <= 0) {
      this._remaining = 0;
      this._stopTimer();
      this._render();
      this.dispatchEvent(new CustomEvent('session-expired', { bubbles: true }));
      this._logoff();
      return;
    }
    this._render();
  }

  _logoff() {
    if (!this._expireUrl) return;
    // Shared encapsulated form: POST this element's data-* to expire-url
    closureFreeSubmit(this, this._expireUrl, 'post');
  }

  _reset() {
    this._remaining = this._timeout;
    this._render();
    this._startTimer();
  }

  // What a click on the button does. Resolves to how it ended: 'extended',
  // 'expired' (a grant that was already exhausted), 'redirect' (denied: the
  // browser is leaving), 'failed' (the server could not be asked, or gave
  // nothing to act on) or 'superseded' (another extension was asked for
  // before this one was answered: its answer was dropped).
  _extend() {
    const asked = this._askExtend();
    this._lastExtend = asked;
    return asked;
  }

  async _askExtend() {
    if (this._extendUrl) {
      // The last extension asked for is the one that counts. An answer to
      // an earlier one that comes after it would put the countdown back —
      // or end the session, if it brought little time left.
      const seq = this._extendSeq = (this._extendSeq || 0) + 1;
      let data;
      try {
        const fd = new FormData();
        for (const attr of this.attributes) {
          if (attr.name.startsWith('data-')) {
            fd.append(attr.name.slice(5), attr.value);
          }
        }
        const res = await fetch(this._extendUrl, { method: 'POST', body: fd });
        data = await res.json();
      } catch (e) {
        if (seq !== this._extendSeq) return 'superseded';
        this.dispatchEvent(new CustomEvent('session-extend-failed', { bubbles: true }));
        return 'failed';
      }
      if (seq !== this._extendSeq) return 'superseded';

      if (data && data.ok) {
        // Server granted: update countdown from until / remaining if provided.
        if (data.until) {
          const remainingMs = new Date(data.until).getTime() - Date.now();
          this._remaining = Math.max(0, Math.floor(remainingMs / 1000));
        } else if (data.remaining != null) {
          this._remaining = parseInt(data.remaining, 10);
        } else {
          this._remaining = this._timeout;
        }
        // Malformed grant — a bad `until` date or a non-numeric `remaining`
        // both yield NaN (Math.max(0, NaN) is NaN, not 0), and NaN <= 0 is
        // false, so the countdown would tick NaN forever and never expire (an
        // immortal "zombie" session). Treat it as exhausted — the secure
        // default for a session-timeout component.
        if (!Number.isFinite(this._remaining)) this._remaining = 0;
        // A grant that is already exhausted (remaining 0 / until in the
        // past) is an expiry, not an extension
        if (this._remaining <= 0) {
          this._remaining = 0;
          this._stopTimer();
          this._render();
          this.dispatchEvent(new CustomEvent('session-expired', { bubbles: true }));
          this._logoff();
          return 'expired';
        }
        this._render();
        this._startTimer(); // the interval is stopped after expiry
        this.dispatchEvent(new CustomEvent('session-extended', { bubbles: true, detail: data }));
        return 'extended';
      }

      // ok=false: server may instruct the client to navigate elsewhere.
      if (data && data.redirect) {
        this._navigate(data.redirect, data.method || 'POST', data.payload || {});
        return 'redirect';
      }
      this.dispatchEvent(new CustomEvent('session-extend-failed', { bubbles: true, detail: data || {} }));
      return 'failed';
    }

    // No extend-url: simply reset locally.
    this._reset();
    this.dispatchEvent(new CustomEvent('session-extended', { bubbles: true }));
    return 'extended';
  }

  _navigate(url, method, payload) {
    // Shared encapsulated form. `preserve` keeps a query string the server
    // already put on the URL (e.g. "/login?reason=timeout") on GET submits.
    closureFreeSubmit(null, url, method, { fields: payload || {}, preserve: true });
  }
}

customElements.define('session-keep-alive', SessionKeepAlive);
