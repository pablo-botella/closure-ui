/*<%% note:
# `<target-closure>`

Independent container for one logical workflow: a body of forms and
buttons, plus the `<closure-template>` declarations that describe how
each button posts and what to do with the response. Closures may be
nested — each is independent, and forms inside a child closure belong
to the child, not the parent.

A closure also tracks **dirty state** per template (so observed UI like
"unsaved changes" badges or beforeunload prompts can react), exposes a
**tag subscription** API for plugins like `<closure-lightbox>`, and can
optionally **capture** form submits / anchor clicks happening inside
its tree.

> **Optional by design — a feature, not a requirement.** The whole
> closure / template / form-grouping layer is opt-in. The custom inputs
> (`credential-pwd`, `closure-checkbox-tree`, `closure-checkbox-group`,
> `fingerprint-hands`) are form-associated and submit **natively** inside
> a plain `<form>`, and every display component (grids, tabs, status bars,
> lightbox, clock…) works with no closure at all. Reach for
> `<target-closure>` only when you want the server-driven workflow:
> posting without a full reload, response directives, dirty-state
> tracking, or combining several forms. Form grouping in particular is
> opt-in — the default is `group-behavior="none"`, and a plain `<form>`
> with no `closure` attribute always submits natively, untouched.

## Attributes

| Attribute | Description |
|---|---|
| `name="x"`                       | identity for `<form closure="name">` association from outside |
| `group-behavior="x"`             | how forms are gathered for submission — `none` (default), `combine-sections`, `combine-children` |
| `capture-inner-content="x"`      | which inner submits/clicks the closure intercepts — `none` (default), `targeted`, `forms`, `anchors`, `all` |

### `group-behavior` values

| Value | Effect |
|---|---|
| `none`              | each form is submitted on its own |
| `combine-sections`  | gather forms by section, **skip nested closures** |
| `combine-children`  | gather every form in the subtree, **including nested closures** |

### `capture-inner-content` values

| Value | Effect |
|---|---|
| `none`     | no capture (forms / anchors behave natively) |
| `targeted` | only forms/anchors with a `response-lightbox` attribute |
| `forms`    | every `<form>` submit inside |
| `anchors`  | every `<a>` click inside |
| `all`      | forms + anchors |

> **Note:** captured form submits are sent URL-encoded (not
> `multipart/form-data`), so **binary file uploads are not transported**.
> An `<input type="file">` is serialized like any other field, so the
> server receives the literal string `"[object File]"` as its value (a
> reliable "no real file" sentinel), never the contents. A `<form closure>`
> sent through a `<closure-template>` carries no file either: there it is
> `"[object File]"` too, or `{}` in a section packaged as JSON
> (`<template-section name>`). Use a plain
> native `<form enctype="multipart/form-data">` (no `closure` attribute,
> capture off) for file uploads.

### Form association

| Markup | Belongs to |
|---|---|
| `<form closure>`              | the nearest enclosing closure |
| `<form closure="name">`       | the closure with that `name` (anywhere in the doc) |
| `<form>` (no `closure` attr)  | nothing — submits natively |

A form that names another closure is that closure's also when it is
written inside this one: this closure does not gather it. The closure it
names gathers it wherever it is written: outside that closure, or inside a
closure within it.

The closure a form names takes its **submit** too — Enter in a field, a
submit button — wherever the form is written: outside every closure, or
inside another one. It runs its template with it, as it does for a form
written inside, and the closure the form is written in leaves it alone:
neither its template nor its `capture-inner-content` acts on it.

```html
<target-closure name="recipe" group-behavior="combine-sections">
  <closure-template send-behavior="fetch">
    <template-url url="/recipes/save"></template-url>
    <template-section standalone-inputs></template-section>
  </closure-template>
  <closure-btn>Save</closure-btn>
</target-closure>

<form closure="recipe">
  <input name="title" value="Tomato soup">
</form>
```

Enter in the field posts `title=Tomato soup` to `/recipes/save`, the
request *Save* sends: the browser does not send the form.

When the closure it names cannot take it — no closure of that name is in
the page, or it has no `<closure-template>` — no other closure runs a
template with it: the browser sends the form, unless the closure it is
written in captures it (`capture-inner-content`).

### Observable dirty-state attributes

Place on **any** descendant of a closure:

| Attribute | Effect |
|---|---|
| `dirty-show="show"` | visible when the closure is dirty, hidden when clean |
| `dirty-show="hide"` | hidden when dirty, visible when clean |
| `dirty-template="name"` | scope the watch to one template (default: any) |

## Public methods

| Method | Description |
|---|---|
| `subscribeTag(tagName, obj)` | route every `<tagName>` element in a server response to `obj.onClosureTag(tagName, el)` |
| `unsubscribeTag(tagName, obj)` | remove a tag subscriber (e.g. a `<closure-lightbox>` on disconnect) |
| `dispatchTags(tags)`         | invoked by `ClosureResponse` to deliver the elements its subscribers requested |
| `loadContent(html)`          | replace inner HTML, re-resolve templates and forms, re-arm dirty / submit hooks |
| `cleanDirty(templates)`      | clear dirty flag — `"*"` for all, or `"a,b"` |

## Events

| Event | Bubbles | Cancelable | Detail |
|---|---|---|---|
| `closure-response-notify` | no | no | `{ html, ok, status, role }` — fired on the closure by `<closure-template>` after **every** settled response (`ok` true/false), and after a request that got none (the network failed: `ok` false, `status` `0`, `html` the message of the error); the only exception is a closure detached mid-flight (see `closure-ghost-response`) |
| `closure-fetch-error` | yes | yes | `{ url, error, message }` — a **captured** submit / anchor fetch failed at the network level |
| `closure-ghost-response` (fired on `document`) | — | yes | `{ html, …, source }` — a response arrived for a closure/template **detached mid-flight**. Discarded by default; **`preventDefault()` to process it anyway**. Also fired by `<closure-template>` |

(Native `beforeunload` is hooked when at least one template inside
declares `<template-lock-dirty block-unload>` — see below.)

### The button that submits a captured form

A captured form is sent as the browser would send it: the button that
submitted it goes as one more field (its `name` and `value`), so a form with
*Save* and *Delete* tells the server which one was pressed, and the
`formaction` / `formmethod` of that button win over the `action` / `method`
of the form.

```html
<target-closure capture-inner-content="forms">
  <form method="post" action="/recipes/save">
    <input name="title" value="Tomato soup">
    <button name="op" value="save">Save</button>
    <button name="op" value="delete" formaction="/recipes/delete">Delete</button>
  </form>
</target-closure>
```

*Save* posts `title=Tomato soup&op=save` to `/recipes/save`; *Delete* posts
`title=Tomato soup&op=delete` to `/recipes/delete`.

A `formaction` or a `formmethod` that is present and empty counts, as in a
native submit: an empty `formaction` sends to the page itself, whatever the
`action` of the form, and an empty `formmethod` sends by GET.

A form whose method is `dialog` — its own `method`, or the `formmethod` of
the button — is not a request: it closes the `<dialog>` it is in. The
closure leaves it to the browser.

What a captured form does not look at: `target` / `formtarget` — the answer
always goes into the closure — and `enctype` / `formenctype` — the fields
always travel URL-encoded. The validation of the browser comes before the
`submit` event, so it is done as always, and a button with `formnovalidate`
skips it by itself.

### The button of a `<form closure>` sent through a template

That holds for a **captured** form. A `<form closure>` in a closure that has
a `<closure-template>` is another thing: the request is built by the
template, from the fields it gathers, so the `name` / `value` of the button
that submitted the form are **not sent**, and its `formaction` /
`formmethod` are not looked at.

There the server is told what was pressed by a `<closure-btn>`: its `data-*`
travel as fields, and its `ct-role` picks the `<template-url>` when each
action has its own url. *Save* and *Delete* done that way:

```html
<target-closure group-behavior="combine-sections">
  <closure-template name="recipe" send-behavior="fetch">
    <template-url ct-role="save"   url="/recipes/save"></template-url>
    <template-url ct-role="delete" url="/recipes/delete"></template-url>
    <template-section standalone-inputs></template-section>
  </closure-template>

  <form closure>
    <input name="title" value="Tomato soup">
  </form>

  <closure-btn ct-role="save"   data-op="save">Save</closure-btn>
  <closure-btn ct-role="delete" data-op="delete">Delete</closure-btn>
</target-closure>
```

*Save* posts `title=Tomato soup&op=save` to `/recipes/save`; *Delete* posts
`title=Tomato soup&op=delete` to `/recipes/delete`.

### Captured GET forms

A captured `method="GET"` form follows native HTML semantics: the form data
**replaces** any query string already on the `action` (it is not appended). So
`<form method="GET" action="/search?tipo=admin">` submitting `q=juan` requests
`/search?q=juan`, not `/search?tipo=admin&q=juan` — matching what the browser
would do natively. (Captured anchors keep their `href` query intact.)

Add **`preserve`** to the form to opt out and **keep** the action's existing
query, appending the form data instead (`/search?tipo=admin&q=juan`) — for the
cases where the `action` carries fixed params you want to retain.

### Network errors on captured fetches

When a captured form submit or anchor click (`capture-inner-content`) fails
at the **network** level, the closure does **not** replace its body — doing
so would destroy the user's half-filled form. Instead it dispatches a
cancelable `closure-fetch-error` event and leaves the DOM untouched, so the
action stays retryable.

**The error policy is yours to define.** Listen for the event and show a
toast, open a `<closure-lightbox>`, offer a retry, or ignore it — the
component imposes nothing. Call `preventDefault()` to signal you handled it;
otherwise the closure logs the error to the console as a fallback.

```js
myClosure.addEventListener('closure-fetch-error', (e) => {
  e.preventDefault();                  // take over — suppress the console fallback
  showToast('Network error — please retry', e.detail.message);
});
```

> **Note:** this covers only **network-level** failures (the `fetch`
> rejected). An HTTP error *response* (4xx/5xx) that carries a body — e.g.
> server-rendered validation HTML — is still rendered into the closure as
> before; that path is unchanged.

> **Note:** an `action`, a `formaction` or an `href` that cannot be parsed
> as a url is a request that fails: `closure-fetch-error` is dispatched, as
> for one the network refuses.

## Inner declarative elements

Most of the workflow is configured via children. The reference for
each lives next to its component:

| Tag | Where to read more |
|---|---|
| `<closure-template>` and its children | see [`<closure-template>`](#closure-template) |
| `<closure-btn>`, `<closure-btn-item>` | see those entries — buttons fire roles handled by templates |
| `<closure-lightbox>`                  | uses `subscribeTag` to claim `<lightbox-response-item>` |

For brevity, only the closure-specific bits are listed here.

### Buttons inside a closure

| Attribute | Effect |
|---|---|
| `ct-role="x"`           | match the `<template-url>` / `<template-section>` whose `ct-role` is `x` |
| `closure-template="x"`  | aim a specific `<closure-template name="x">` (default: the first template). A name that no template of the closure has runs the first template too, and says so in the console (`console.warn`) |
| `clean-dirty`           | clean the dirty state of the closure, every template of it, before the action runs |

Without `ct-role`, the default `<template-url>` (and ct-role-less items)
are used.

The closure routes a `btn-action` from **any** source that speaks the
`<closure-btn>` contract, i.e. exposes `getBtnData()`: `<closure-btn>`,
`<closure-btn-item>`, `<closure-select>`, `<dash-nav-item ct-role>`, or any
element dispatching `btn-action` with itself as `detail.source`. A `free`
source is left alone (it submits by itself).

### Dirty-state automation

| Element | Purpose |
|---|---|
| `<template-lock-dirty>` (inside a `<closure-template>`)   | ask before the page is left while the closure has unsaved changes |
| `<template-dirty-clean>` (inside a `<closure-template>`)  | declare when the dirty flag is cleared (on `result="ok"`, which is also what a missing `result` means, or `result="always"`) and which templates to clean (`"*"` or `"a,b"`; without `templates`, every template of the closure) |

`<template-lock-dirty>` accepts:

| Attribute | Description |
|---|---|
| `block-unload`     | the browser asks before the page is left (`beforeunload`) while the closure is dirty |
| `ignore`           | this lock does not count: a `block-unload` that carries it asks nothing |

The page asks when the closure is dirty — any of its templates — and one of
its templates holds a `<template-lock-dirty block-unload>` without `ignore`.
The text of the question is the browser's.

> **Note — what `<template-dirty-clean>` cleans.** It runs when the response
> of its template arrives. A request that got no response (the network
> failed) is a failure like any other: `result="always"` cleans, `result="ok"`
> does not. And it cleans what was dirty **when the request was sent**: if
> something of the closure is edited while the request is on its way, the
> clean of that response is not done — the closure stays dirty, and
> `block-unload` goes on asking. A `clean-dirty` directive in a response is
> another thing: it is the word of the server, and it always cleans.

## Example

```html
<target-closure name="user-edit" group-behavior="combine-sections">
  <closure-template name="save" send-behavior="fetch">
    <template-url url="/admin/users/save" method="POST"
                  response-lightbox-id="result"></template-url>
    <template-section section="profile" standalone-inputs></template-section>
    <template-section section="prefs"   name="prefs_json"></template-section>
    <template-field name="csrf" value="k9-basil"></template-field>
    <template-lock-dirty block-unload></template-lock-dirty>
    <template-dirty-clean result="ok" templates="save"></template-dirty-clean>
  </closure-template>

  <form closure section="profile"><input name="name" value="Ana"></form>
  <form closure section="prefs"><input name="lang" value="en"></form>

  <btn-grid>
    <closure-btn ct-role="save" class="primary">Save</closure-btn>
  </btn-grid>

  <span dirty-show="show">●</span>
</target-closure>

<closure-lightbox id="result" title="Saved"></closure-lightbox>
```

*Save* posts `profile_name=Ana`, `prefs_json={"prefs_lang":"en"}` and
`csrf=k9-basil` to `/admin/users/save`, and the answer is shown in the
lightbox. The fields of `profile` travel one by one
(`standalone-inputs`); those of `prefs`, as one JSON field (`name`).

## Behaviour

> **Note:** `subscribeTag` is the extension point for new
> response-driven elements. `<closure-lightbox>` uses it to receive
> `<lightbox-response-item>` from the server without
> `ClosureResponse` needing to know about lightboxes. Subscribers must
> implement `onClosureTag(tagName, element)`.

> **Note:** `_setReadonly` propagates the read-only state through all
> familiar field types — text inputs (`readOnly`), checkboxes / radios
> / selects (`disabled`), `credential-pwd`, `closure-checkbox-tree`,
> `closure-checkbox-group` and `fingerprint-hands`. Use
> `<template-edit-mode readonly section="…">` (or `section="*"`) inside
> a `<closure-template>` to declare this lock at markup time.

> **Note:** `loadContent(html)` rewires every template and form inside
> after replacing HTML, so server-pushed bodies (e.g. lightbox results)
> stay fully reactive.

> **Note:** captured submits / anchor clicks (`capture-inner-content`)
> are guarded against re-entry — while one fetch is open a second
> capture is ignored, so a fast double-click can't fire duplicate
> requests. (Template-routed posts have their own equivalent guard.)

> **Ghost responses.** A `fetch` resolves even if the closure (or template)
> was removed from the DOM while the request was in flight — a SPA navigating
> away, a container replaced by another response. Because `ClosureResponse`
> mutates the **live, global** DOM (`getElementById` / `querySelector`),
> processing a dead component's response could pop a lightbox or redirect out
> of nowhere. So the default is to **discard** it. To override, listen on
> `document` for `closure-ghost-response` and `preventDefault()` — the
> response is then processed as usual (use this if a late redirect / side
> effect must still apply). `detail` carries the `html` and the originating
> element as `source`.
>
> ```js
> document.addEventListener('closure-ghost-response', (e) => {
>   if (shouldStillApply(e.detail)) e.preventDefault(); // process it anyway
> });
> ```

---
%%>*/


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
      /*<%% if:mockup %%>*/
      console.log('DBG dispatchTags: tag=', tag, 'subs=', (self._tagSubscribers[tag] || []).length, 'allSubs=', Object.keys(self._tagSubscribers));
      /*<%% end %%>*/
      var subs = self._tagSubscribers[tag];
      if (subs) {
        // Iterate a COPY: a subscriber's onClosureTag may remove itself (a
        // lightbox closing → disconnectedCallback → unsubscribeTag → splice),
        // which would shift indices and silently skip the next subscriber.
        subs.slice().forEach(function(obj) {
          /*<%% if:mockup %%>*/
          console.log('DBG dispatchTags: calling onClosureTag on', obj.tagName || obj.constructor.name);
          /*<%% end %%>*/
          obj.onClosureTag(tag, el);
        });
      }
    });
  }

  loadContent(html) {
    /*<%% if:mockup %%>*/
    console.log('DBG loadContent: html has closure-response=', html.indexOf('closure-response') >= 0, 'subscribers=', Object.keys(this._tagSubscribers));
    /*<%% end %%>*/
    var result = ClosureResponse.process(html, this);
    /*<%% if:mockup %%>*/
    console.log('DBG loadContent: result=', result);
    /*<%% end %%>*/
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
