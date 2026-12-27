/*<%% note:
# `<closure-template>`

Declarative submission spec for a `<target-closure>`. Holds the URL,
HTTP method, send behaviour, sections to package, hidden fields and
response handling for one or more button roles. Lives inside the
closure as a markup-only element (`display: none`) and is invoked by
the closure when a `<closure-btn>` fires.

Multiple templates may live inside one closure. The button's
`closure-template="…"` and `ct-role="…"` attributes pick which one
runs and which `<template-url>` / `<template-section>` set applies.

Think of it as the **recipe a `<closure-btn>` follows when it fires**: where to
POST, how to package the closure's forms, and what to do with the response — all
declared in markup instead of JavaScript, so a `<target-closure>` can run a
server workflow without a full page reload. It does not send binary uploads:
every field is repackaged into hidden inputs / JSON, so a file input needs a
native `<form enctype="multipart/form-data">` outside the closure flow.

## Attributes (on `<closure-template>`)

| Attribute | Description |
|---|---|
| `name="x"`                | template identity (matched by `closure-btn`'s `closure-template` attr) |
| `send-behavior="x"`       | `submit` (default) \| `fetch` \| `fetch-json`. `submit-xform` and `fetch-xform` are other names of `submit` and `fetch`: both send the fields form-encoded |
| `parse="closure-response"`| pipe a successful response through `ClosureResponse`: the directives and sections of its `<closure-response>` are run |
| `delegate-response`       | the template does not interpret the response: it goes as it came to the lightbox or target of `response-*`, which interpret it themselves |

`parse` and `delegate-response` can also be written on a `<template-response>`
child (`<template-response parse="closure-response">`): either place counts.
With both, `delegate-response` wins.

`submit-json` is intentionally **not** supported — there is no browser
enctype that produces a JSON body via form submit.

> **Note:** binary file uploads are **not** transported. The template
> repackages every field into a hidden-input form (and, in `fetch*` modes,
> URL-encodes or JSON-stringifies it), so an `<input type="file">` is
> serialized like any other field: the server receives the literal string
> `"[object File]"` as its value — never the file contents. That value is
> a reliable sentinel for "no real file was sent". In a section packaged as
> JSON (`<template-section name>`) the file is `{}` instead
> (`{"photo":{}}`). Use a native
> `<form enctype="multipart/form-data">` outside the closure flow for
> actual uploads.

## Child elements

### `<template-url>` — destination

| Attribute | Description |
|---|---|
| `url="…"`                  | static URL |
| `dyn-url-id="id"`          | element whose value is read at submit time as the URL |
| `method="POST"`            | HTTP method (default `POST`). With `GET` (or `HEAD`) in a `fetch*` mode the fields travel in the query string and the request has no body, `fetch-json` included |
| `preserve`                 | with `GET` in a `fetch*` mode: keep the query the url already has and add the fields to it. Without it the fields replace that query, as in a native GET form |
| `ct-role="x"`              | only applies when the firing button has this `ct-role` |
| `ct-switch-id="id"` `ct-switch-value="v"` | guard: only applies while the control with that id has the value `v` — see *Guards* |
| `response-target-id="id"`  | element to receive the response body |
| `response-target-ok-id`    | overrides `response-target-id` on success |
| `response-target-fail-id`  | overrides `response-target-id` on failure |
| `response-lightbox-id`     | lightbox to receive `showResponse` / `showError` |
| `response-lightbox-ok-id`  | overrides on success |
| `response-lightbox-fail-id`| overrides on failure |
| `send-behavior="x"`        | per-role override of the template-level send-behavior |

The `<template-url>` used is the one with the `ct-role` of the button;
when there is none, the one with no `ct-role`. In the one chosen
`dyn-url-id` comes first, then `url`; with neither, the current page URL.

### `<template-section>` — data packaging

A `<template-section>` says which forms are packaged, and how. A form says
its section with `<form closure section="x">`; one without `section` is in
the section with no name.

| Attribute | Description |
|---|---|
| `section="x"`          | the section it packages. `section="*"`: every section that no other `<template-section>` names. Without the attribute: all of them |
| `standalone-inputs`    | every field travels as a field of its own, named `section_field` (the bare name of the field, in the section with no name) |
| `name="x"`             | without `standalone-inputs`: the whole section travels in **one** field of this name, as a JSON object (`{"section_field":"value"}`) |
| `no-prefix`            | the names (or the keys of the JSON) go without the `section_` in front |
| `prefix-separator="x"` | what goes between the section and the field (default `_`) |
| `ct-role="x"`          | only for the button with this `ct-role`; `ct-role="*"`, for every button — see *Roles in sections and fields* |
| `ct-switch-id="id"` `ct-switch-value="v"` | guard — see *Guards* |

```html
<target-closure group-behavior="combine-sections">
  <closure-template name="save" send-behavior="fetch">
    <template-url url="/recipes/save"></template-url>
    <template-section section="recipe" standalone-inputs></template-section>
    <template-section section="notes" name="notes_json"></template-section>
  </closure-template>

  <form closure section="recipe"><input name="title" value="Tomato soup"></form>
  <form closure section="notes"><input name="salt" value="low"></form>

  <closure-btn>Save</closure-btn>
</target-closure>
```

The request carries `recipe_title=Tomato soup` and
`notes_json={"notes_salt":"low"}`.

The `data-*` of the button are packaged with the forms: they are fields of
the section its `section` attribute names, or of the section with no name.
So a `data-op` of a button with no `section` is sent by a
`<template-section>` with no `section`, or with `section="*"`, and is
**not** sent when every `<template-section>` names a section. A template
with no `<template-section>` at all sends them as they are.

### `<template-field>` — extra hidden fields

| Attribute | Description |
|---|---|
| `name="x"`           | hidden input name |
| `value="x"`          | its value |
| `enable-macro="ss,ls"` | expand the storage macros of `value` when the field is packaged: `<ss:key>` (sessionStorage), `<ls:key>` (localStorage); each source enabled by its token (shared `closureExpandMacros`, the same as `<signal-event>`). A macro that cannot be expanded does not stop the request and does not drop the field: the field **is sent with its `value` as written**, whole, the macros not replaced (`sid=<ss:sid>`), so the server receives the text of the macro and sees that it was not resolved. A key missing from the storage says so with a `console.warn`; a storage the browser blocks, with a `console.error` |
| `ct-role="x"`        | only for the button with this `ct-role`; `ct-role="*"`, for every button — see *Roles in sections and fields* |
| `ct-switch-id="id"` `ct-switch-value="v"` | guard — see *Guards* |

### Roles in sections and fields

`<template-section>` and `<template-field>` follow one rule, each kind on
its own: when one of them carries the `ct-role` of the button, those with
**no** `ct-role` are not used. `ct-role="*"` is used always.

```html
<template-field name="origin" value="kitchen"></template-field>
<template-field name="mode"   value="draft" ct-role="save"></template-field>
<template-field name="sid"    value="soup-42" ct-role="*"></template-field>
```

A button with `ct-role="save"` sends `sid` and `mode`, and **not**
`origin`: there is a field with its role, so the fields with no role are
left out. Any other button sends `sid` and `origin`. A field that every
button must send takes `ct-role="*"`.

### Guards

`<template-url>`, `<template-section>` and `<template-field>` take a
guard: `ct-switch-id="id"` names a control of the page and
`ct-switch-value="v"` the value it must have. While the control has another
value — or there is no element with that id — the element is skipped, as if
it were not written.

```html
<select id="course"><option value="soup">Soup</option><option value="salad">Salad</option></select>

<template-url url="/kitchen/soup"  ct-switch-id="course" ct-switch-value="soup"></template-url>
<template-url url="/kitchen/salad" ct-switch-id="course" ct-switch-value="salad"></template-url>
```

### `<template-header>` — request headers

| Attribute | Description |
|---|---|
| `name="x"`  | name of the header |
| `value="x"` | its value |

Every `<template-header>` of the template goes with the request in the
`fetch*` modes, whatever the role. A `submit` mode is a form submit and
carries none.

### `<template-loading>` — placeholder while in-flight

Inner HTML shown while a request of a `fetch*` mode is open, and cleared
when its response arrives.

| Attribute | Description |
|---|---|
| `target="id"` | the element it is written into. Without it: the response target (`response-target-ok-id`, else `response-target-id`) and, when there is one, the lightbox (`response-lightbox-ok-id`, else `response-lightbox-id`) |

### `<template-response-ok>` — success template

Inner HTML rendered into the response target on success. Elements inside
it are filled from the response:

| Attribute on an element inside | Receives |
|---|---|
| `bind-response-code` | the HTTP status (`200`) |
| `bind-response-text` | the body of the response, written as text — never parsed as HTML |

```html
<template-response-ok>
  <p>Saved: <span bind-response-code></span> <span bind-response-text></span></p>
</template-response-ok>
```

Add `target="id"` to render into a specific element. That target **wins**
over `response-target-id` / `response-target-ok-id`, which act only as the
**fallback** — the body is never injected into two places at once.

### `<template-response-fail>` — failure template

Inner HTML rendered on failure. The one to render is chosen by its `type`:

| `type` | Chosen for |
|---|---|
| `type="404"` | that HTTP status, exactly |
| `type="4xx"`, `type="5xx"` | any status from 400 to 499, or from 500 to 599, when no `type` names it exactly |
| `type="no-response"` | a request with no response: the network failed, the url cannot be parsed, or the body could not be read |

One with no `type` is never chosen. When none is chosen for an HTTP error,
the body of the response goes as it came to the destination of the failure
(`response-target-fail-id` / `response-lightbox-fail-id`, else the general
ones).

| Attribute | Description |
|---|---|
| `target="id"` | the element it is rendered into. Without it: the destination of the failure of the `<template-url>` |

Elements inside it are filled from the failure:

| Attribute on an element inside | Receives |
|---|---|
| `bind-error-code` | the HTTP status; `0` when there was no response |
| `bind-error-text` | the body of the response — the error message when there was none — written as text |

### `<template-lock-dirty>` / `<template-dirty-clean>`

Declarative dirty-state automation, each at its own moment.
`<template-lock-dirty>` does nothing when a request is sent or answered: it
is looked at when the page is about to be left, and makes the browser ask
while the closure has unsaved changes. `<template-dirty-clean>` acts when a
request of its template ends in a `fetch*` mode, with a response or without
one: it cleans the dirty state of the closure when its `result` says so.
Their attributes are in *Dirty-state automation* in `<target-closure>`.

## Public methods

| Method | Description |
|---|---|
| `execute(role, forms, submittedForm, btnData)` | invoked by `<target-closure>` for the firing button |

## Events (handled)

| Event | Detail | Effect |
|---|---|---|
| `execute-template` | `{ "ct-role"?: "x", …fields }` | runs the template as a button would: `ct-role` (default `""`) picks the role, every other key of `detail` is a field of the request (section-less, like a button's `data-*`); the forms come from the enclosing `<target-closure>` (`_collectForms`). Dispatched **at the template** (it needs an `id`) by any `CustomEvent` source. It does not bubble: the template stops it, and ignores one that reaches it from a descendant |

The event twin of the `execute-template` response directive: that one runs a template from a server
response (by closure and name, no fields); this one runs it from the page, with fields. The natural
emitter is `<signal-event>`:

```html
<target-closure>
  <closure-template id="screen" name="screen" send-behavior="fetch">
    <template-url url="/screen/" method="POST" response-target-id="body"></template-url>
    <template-field name="sid" value="<ss:sid>" enable-macro="ss"></template-field>
  </closure-template>
  <div id="body"></div>
</target-closure>

<!-- written by the server after the closure: runs the template on load, with screen=home as a field -->
<signal-event name="execute-template" target-id="screen" data-screen="home"></signal-event>
```

## Behaviour

> **Note:** repeated field names (a checkbox group, `<select multiple>`)
> are **preserved**, not collapsed to the last value. In `fetch-json` they
> become a JSON **array** (`"roles":["admin","editor"]`), as in the JSON
> of a `<template-section name>`; with `standalone-inputs` in the `submit` /
> `fetch` modes they stay as multiple `name=…` pairs, matching native form
> encoding.

> **Note:** after a request the template dispatches a `closure-response-notify`
> event on the enclosing `<target-closure>` (via `_notifyClosure`), with detail
> `{ html, ok, status, role }` — `bubbles: false`. (Named to avoid clashing with
> the `<closure-response>` **element** the server sends, which is the opposite
> direction.) It comes after every response, and also after a request that got
> none — the network failed, the url cannot be parsed, or the body could
> not be read: then `ok` is
> `false`, `status` is `0` and `html` is the message of the error.

> **Note — `delegate-response`.** The template does not interpret the
> response: a `<closure-response>` in it is not processed by the template.
> The body goes as it came to the destination of `response-*`: a
> `<closure-lightbox>` (`response-lightbox-id`), which processes it itself,
> or a target element, where it is written as markup.
> `closure-response-notify` is dispatched as always.

> **Note — one request at a time.** While a request of the template is open —
> from the moment it is sent until the body of its response has been read —
> another run of that template is ignored: a double click sends once. A
> response can run the template again (an `execute-template` directive): by
> then its request is closed.

> **Note:** having **no** destination (no `response-target*`, no
> `<template-response-ok/fail target>`, no `response-lightbox*`) is legitimate —
> e.g. a fire-and-forget save, server-driven `<closure-response>` directives that
> place content themselves, `delegate-response`, or handling everything from the
> `closure-response-notify` event. Nothing is lost: that event always carries the
> body (`detail.html`) and outcome (`detail.ok`) for both success and failure.

> **Note:** the button that submits a `<form closure>` is not part of the
> request a template builds: neither its `name` / `value` nor its
> `formaction` / `formmethod`. Say what was pressed with a `<closure-btn>`
> and its `data-*` — see *The button of a `<form closure>` sent through a
> template* in `<target-closure>`.

> **Note:** when no `<template-section>` is declared and a
> `submittedForm` is passed in (e.g. a native form submit captured by
> `<target-closure>`), `execute` packages **its** fields verbatim
> instead of inventing sections. With a `<template-section>` the form is
> packaged by the sections, together with the forms the closure gathered —
> by itself when the closure gathers none (`group-behavior="none"`).

> **Note:** `<template-section>` is what declares **how gathered forms are
> packaged** — `group-behavior` only decides *which* forms are collected.
> So a button-triggered submit that gathers forms (`combine-sections` /
> `combine-children`) but declares **no** `<template-section>` sends only the
> button payload (`data-*`); the gathered forms' fields are **not** packaged.
> This is by design, but `execute` emits a `console.warn` in that case so the
> missing declaration doesn't read as silent data loss. To **silence it on
> purpose without changing behaviour**, declare an **empty** `<template-section>`:
> it packages into a name-less hidden input (which is never serialized), so
> nothing extra is sent — it just acknowledges the intent. Give the section a
> `name="x"` or `standalone-inputs` when you actually want the gathered fields
> sent.

> **Note:** the `ct-role` resolution always prefers a role-specific
> child (`<template-url ct-role="approve">`) over the catch-all
> (`<template-url>`). A role-specific child whose guard (`ct-switch-id`)
> fails is skipped as if it were not there, so the catch-all is the one used
> then.

---
%%>*/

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
    /*<%% if:mockup %%>*/
    console.log('DBG _handleResponse: delegate=', self._shouldDelegateResponse(), 'parse=', self._shouldParseResponse());
    console.log('DBG _handleResponse: responseAttrs=', responseAttrs);
    /*<%% end %%>*/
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
      /*<%% if:mockup %%>*/
      console.log('DBG: delegating response');
      /*<%% end %%>*/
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
      /*<%% if:mockup %%>*/
      console.log('DBG: lightbox id=', lbId, 'found=', !!lb, 'showResponse=', !!(lb && lb.showResponse));
      /*<%% end %%>*/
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
