- [Helpers](#helpers)
  - [`applyWidthRange(el)`](#applywidthrangeel)
  - [Shared design tokens](#shared-design-tokens)
  - [`closureFreeSubmit(el, url, defaultMethod, opts?)`](#closurefreesubmitel-url-defaultmethod-opts)
  - [`field-names` — the exact spelling of `data-*` fields](#field-names-the-exact-spelling-of-data-fields)
  - [`closure-ui-flush="forced"` — do not wait for a frame](#closure-ui-flushforced-do-not-wait-for-a-frame)
  - [`closureBindRow(root, row, opts?)`](#closurebindrowroot-row-opts)
- [`<signal-event>`](#signal-event)
  - [Attributes](#attributes)
  - [Directives](#directives)
  - [Macros](#macros)
  - [Example](#example)
  - [Behaviour](#behaviour)
- [`<closure-bind>`](#closure-bind)
  - [Attributes](#attributes-1)
  - [Example](#example-1)
  - [Behaviour](#behaviour-1)
- [`<closure-history>`](#closure-history)
  - [The state of an entry](#the-state-of-an-entry)
  - [Attributes](#attributes-2)
  - [Events](#events)
  - [Example](#example-2)
  - [Behaviour](#behaviour-2)
- [`<btn-grid>`](#btn-grid)
  - [Attributes](#attributes-3)
  - [Children](#children)
  - [Example](#example-3)
  - [CSS Variables](#css-variables)
- [`<clock-display>`](#clock-display)
  - [Attributes](#attributes-4)
  - [Time endpoint](#time-endpoint)
  - [Format](#format)
  - [Example](#example-4)
  - [CSS Variables](#css-variables-1)
  - [Behaviour](#behaviour-3)
- [`<credential-pwd>`](#credential-pwd)
  - [Attributes](#attributes-5)
  - [Properties](#properties)
  - [Events](#events-1)
  - [Example](#example-5)
  - [CSS Variables](#css-variables-2)
  - [Behaviour](#behaviour-4)
- [`<data-map>`](#data-map)
  - [Children](#children-1)
  - [Methods](#methods)
  - [Example](#example-6)
  - [Behaviour](#behaviour-5)
- [`<map-item>`](#map-item)
  - [Attributes](#attributes-6)
  - [Example](#example-7)
  - [Behaviour](#behaviour-6)
- [`ClosureResponse` (global object)](#closureresponse-global-object)
  - [Public API](#public-api)
  - [Markup the processor recognises](#markup-the-processor-recognises)
  - [Where the response content lands](#where-the-response-content-lands)
  - [`<response-item>` types](#response-item-types)
  - [Behaviour](#behaviour-7)
- [`<target-closure>`](#target-closure)
  - [Attributes](#attributes-7)
  - [Public methods](#public-methods)
  - [Events](#events-2)
  - [Inner declarative elements](#inner-declarative-elements)
  - [Example](#example-8)
  - [Behaviour](#behaviour-8)
- [`<closure-template>`](#closure-template)
  - [Attributes (on `<closure-template>`)](#attributes-on-closure-template)
  - [Child elements](#child-elements)
  - [Public methods](#public-methods-1)
  - [Events (handled)](#events-handled)
  - [Behaviour](#behaviour-9)
- [`<closure-btn>`](#closure-btn)
  - [Attributes](#attributes-8)
  - [Events](#events-3)
  - [Methods](#methods-1)
  - [Example](#example-9)
  - [Local client actions](#local-client-actions)
  - [CSS Variables](#css-variables-3)
  - [Behaviour](#behaviour-10)
- [`<closure-btn-item>`](#closure-btn-item)
  - [Attributes](#attributes-9)
  - [Methods](#methods-2)
  - [Example](#example-10)
  - [Items that post to a URL](#items-that-post-to-a-url)
  - [CSS Variables](#css-variables-4)
  - [Behaviour](#behaviour-11)
- [`<closure-select>`](#closure-select)
  - [Attributes](#attributes-10)
  - [Children](#children-2)
  - [Properties / methods](#properties-methods)
  - [Events](#events-4)
  - [Example](#example-11)
  - [CSS Variables](#css-variables-5)
  - [Behaviour](#behaviour-12)
- [`<closure-lightbox>`](#closure-lightbox)
  - [Attributes](#attributes-11)
  - [Methods](#methods-3)
  - [Events](#events-5)
  - [Subscribed closure tags](#subscribed-closure-tags)
  - [Example](#example-12)
  - [CSS Variables](#css-variables-6)
  - [Behaviour](#behaviour-13)
- [`<closure-lazy-iframe>`](#closure-lazy-iframe)
  - [How to use it](#how-to-use-it)
  - [Attributes](#attributes-12)
  - [Methods / properties](#methods-properties)
  - [Events](#events-6)
  - [Example](#example-13)
  - [CSS Variables](#css-variables-7)
  - [Behaviour](#behaviour-14)
- [`<closure-dashboard>`](#closure-dashboard)
  - [Tags](#tags)
  - [`<closure-dashboard>` attributes](#closure-dashboard-attributes)
  - [`<dash-nav-item>` — navigation out and in](#dash-nav-item-navigation-out-and-in)
  - [Render targets and the opt-in ladder](#render-targets-and-the-opt-in-ladder)
  - [Methods / properties](#methods-properties-1)
  - [Events](#events-7)
  - [Signals (server → shell)](#signals-server-shell)
  - [`<dashboard-response-item>` (subscribed closure tag)](#dashboard-response-item-subscribed-closure-tag)
  - [Example](#example-14)
  - [CSS Variables](#css-variables-8)
  - [Behaviour](#behaviour-15)
- [`<closure-status-bar>`](#closure-status-bar)
  - [Attributes](#attributes-13)
  - [Children](#children-3)
  - [Example](#example-15)
  - [CSS Variables](#css-variables-9)
  - [Behaviour](#behaviour-16)
- [`<status-msg>`](#status-msg)
  - [Example](#example-16)
- [`<status-part>`](#status-part)
  - [Attributes](#attributes-14)
  - [Example](#example-17)
  - [Behaviour](#behaviour-17)
- [`<status-buttons>`](#status-buttons)
  - [Attributes](#attributes-15)
  - [Children](#children-4)
  - [Example](#example-18)
  - [CSS Variables](#css-variables-10)
  - [Behaviour](#behaviour-18)
- [`<status-kv>`](#status-kv)
  - [Attributes](#attributes-16)
  - [Properties](#properties-1)
  - [Example](#example-19)
  - [CSS Variables](#css-variables-11)
  - [Behaviour](#behaviour-19)
- [`<closure-filter-bar>`](#closure-filter-bar)
  - [Attributes](#attributes-17)
  - [Children](#children-5)
  - [Events](#events-8)
  - [Properties / Methods](#properties-methods-1)
  - [Example](#example-20)
  - [CSS Variables](#css-variables-12)
  - [Behaviour](#behaviour-20)
- [`<closure-data-grid>`](#closure-data-grid)
  - [Data sources](#data-sources)
  - [Children (configuration)](#children-configuration)
  - [Dynamic mode: the request and the answer](#dynamic-mode-the-request-and-the-answer)
  - [Static: all the rows in one request](#static-all-the-rows-in-one-request)
  - [Sizing attributes](#sizing-attributes)
  - [Keyboard attributes](#keyboard-attributes)
  - [Master/detail](#masterdetail)
  - [Selection vs focus](#selection-vs-focus)
  - [Keyboard shortcuts](#keyboard-shortcuts)
  - [Methods](#methods-4)
  - [Events](#events-9)
  - [Changing the definitions](#changing-the-definitions)
  - [Refreshing after an edit](#refreshing-after-an-edit)
  - [Refreshing one row from the server](#refreshing-one-row-from-the-server)
  - [Card rows](#card-rows)
  - [Cell buttons](#cell-buttons)
  - [Action menu columns](#action-menu-columns)
  - [Tag columns](#tag-columns)
  - [Footer buttons](#footer-buttons)
  - [Example](#example-21)
  - [Column sizing](#column-sizing)
  - [CSS Variables](#css-variables-13)
  - [Behaviour](#behaviour-21)
- [`<closure-data-grid>` children](#closure-data-grid-children)
  - [Tags](#tags-1)
  - [Example](#example-22)
  - [`<grid-col>` sizing attributes](#grid-col-sizing-attributes)
  - [Behaviour](#behaviour-22)
- [`<closure-row-viewer>`](#closure-row-viewer)
  - [Attributes](#attributes-18)
  - [Per-child binding attributes](#per-child-binding-attributes)
  - [Lists inside a row](#lists-inside-a-row)
  - [Buttons that send fields of the row](#buttons-that-send-fields-of-the-row)
  - [Texts made of several fields](#texts-made-of-several-fields)
  - [Actions that leave the window](#actions-that-leave-the-window)
  - [Properties](#properties-2)
  - [Example](#example-23)
  - [Behaviour](#behaviour-23)
- [`<closure-checkbox-tree>`](#closure-checkbox-tree)
  - [Attributes](#attributes-19)
  - [Children](#children-6)
  - [Form value](#form-value)
  - [Properties](#properties-3)
  - [Methods](#methods-5)
  - [Events](#events-10)
  - [Example](#example-24)
  - [Behaviour](#behaviour-24)
- [`<cbt-item>`](#cbt-item)
  - [Attributes](#attributes-20)
  - [Example](#example-25)
  - [Behaviour](#behaviour-25)
- [`<closure-checkbox-group>`](#closure-checkbox-group)
  - [Attributes](#attributes-21)
  - [Children](#children-7)
  - [Form value](#form-value-1)
  - [Properties](#properties-4)
  - [Methods](#methods-6)
  - [Events](#events-11)
  - [Example](#example-26)
  - [Behaviour](#behaviour-26)
- [`<closure-tab-bar>`](#closure-tab-bar)
  - [Attributes](#attributes-22)
  - [Children](#children-8)
  - [Methods](#methods-7)
  - [Events](#events-12)
  - [Example](#example-27)
  - [CSS Variables](#css-variables-14)
  - [Behaviour](#behaviour-27)
- [`<closure-tab>`](#closure-tab)
  - [Attributes](#attributes-23)
  - [Example](#example-28)
  - [Behaviour](#behaviour-28)
- [`<closure-summary>`](#closure-summary)
  - [Pairing](#pairing)
  - [Attributes](#attributes-24)
  - [Methods](#methods-8)
  - [CSS Variables](#css-variables-15)
  - [Behaviour](#behaviour-29)
- [`<closure-form-row>`](#closure-form-row)
  - [Attributes](#attributes-25)
  - [Children](#children-9)
  - [Density](#density)
  - [Example](#example-29)
  - [CSS Variables](#css-variables-16)
  - [Behaviour](#behaviour-30)
- [`<closure-form-field>`](#closure-form-field)
  - [Attributes](#attributes-26)
  - [Children](#children-10)
  - [Example](#example-30)
  - [Behaviour](#behaviour-31)
- [`<closure-data-source>`](#closure-data-source)
  - [Attributes](#attributes-27)
  - [Children](#children-11)
  - [Example](#example-31)
  - [Behaviour](#behaviour-32)
- [`<fingerprint-hands>`](#fingerprint-hands)
  - [Attributes](#attributes-28)
  - [Form value](#form-value-2)
  - [Properties](#properties-5)
  - [Events](#events-13)
  - [Example](#example-32)
  - [CSS Variables](#css-variables-17)
  - [Behaviour](#behaviour-33)
- [`<session-keep-alive>`](#session-keep-alive)
  - [Attributes](#attributes-29)
  - [Events](#events-14)
  - [Example](#example-33)
  - [CSS Variables](#css-variables-18)
  - [Behaviour](#behaviour-34)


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

# `<signal-event>`

Aseptic one-shot event dispatcher. Used to deliver named signals from a
streamed HTML response (or any other HTML payload) to JavaScript listeners
on the page. The element never renders (`display: none`); on connect it
reads its `name` and `data-*` attributes, dispatches a `CustomEvent` (on
`document` by default — or a named element via `target-id`), and removes
itself. With `delay` it acts as a declarative, DOM-bound **timer**: the
signal fires after the delay unless the node is removed first.

By default it is decoupled — no registry, dispatches on `document`, no
bubbling. Listeners subscribe with the standard DOM API:
`document.addEventListener(name, handler)`. `target-id` opts into a
specific element only when you need one.

With `type` it is also a one-shot **directive**: a small action the server
seeds in any HTML — the initial document included, where no
`<closure-response>` flow exists — that runs once and vanishes. The first
family is browser storage (see *Directives*).

## Attributes

| Attribute | Description |
|---|---|
| `name="x"`  | event name passed to `CustomEvent` (required unless `type` is set) |
| `type="x"`  | directive to run (see *Directives*); runs before the event, if `name` is also set |
| `bubbles`   | if present, the event bubbles (default: `false`) |
| `target-id="x"` | dispatch on the element with this id instead of `document` (resolved **when the event fires**; a missing id logs `console.warn` and skips dispatch). Pair with `bubbles` so it still reaches `document` |
| `delay="N"` | fire `N` ms after connect instead of immediately — a declarative timer. Removing the node (or replacing its container) before then cancels it |
| `no-cancel` | **special cases** — with `delay`, keep the timer running even if the node is removed (opts out of cancel-on-disconnect; the signal then fires from a detached node) |
| `data-*`    | every `data-*` becomes a key of `event.detail`, with the `data-` prefix stripped; the key keeps its original kebab-case. The storage `set` directives write the same pairs |
| `key="a,b"` | (`*-storage-clear`) the keys to remove, comma-separated; required |
| `pattern="a*,b?"` | (`*-storage-clear-wild`) wildcard patterns of the keys to remove, comma-separated: `*` is any run, `?` one character (one UTF-16 unit: an emoji takes two) and every other character itself; each must match the whole key. There is no `regex` here |
| `url="x"` | (`redirect`) where to navigate |
| `history="push\|replace"` | (`redirect`) `push` (default) adds a history entry (`location.assign`); `replace` substitutes the current one (`location.replace`), so the page that carried the signal is gone from the history |
| `if-ss="a,b"` / `if-ls="a,b"` | run only when every listed key exists in sessionStorage / localStorage; otherwise the element does nothing (no directive, no event) and removes itself silently |
| `if-not-ss="a,b"` / `if-not-ls="a,b"` | run only when none of the listed keys exists in that storage |
| `enable-macro="ss,ls"` | the macro sources allowed in this element's attributes: `ss` for `<ss:key>` (sessionStorage), `ls` for `<ls:key>` (localStorage). Without it, macros stay literal text (see *Macros*) |

## Directives

| `type` | Effect |
|---|---|
| `session-storage-set` / `local-storage-set` | every `data-*` pair is written to the storage: `data-sid="x"` → `storage.sid = "x"` (prefix stripped, kebab-case kept) |
| `session-storage-clear` / `local-storage-clear` | removes the keys listed in `key` (comma-separated); without `key` it removes **nothing** (`console.warn`) |
| `session-storage-clear-wild` / `local-storage-clear-wild` | removes every key matching one of the `pattern` wildcards (the same as `ClosureResponse`'s `remove-*-storage pattern`); `pattern="*"` empties the storage, the one deliberate way to do it |
| `redirect` | navigates to `url`; `history` picks `location.assign` (push, default) or `location.replace` |

## Macros

With `enable-macro`, the attributes a directive reads (`url`, `key`, `pattern`,
every `data-*`) and the `data-*` of the event detail may carry macros that
are expanded when the signal fires:

| Macro | Value |
|---|---|
| `<ss:key>` | `sessionStorage.getItem("key")` |
| `<ls:key>` | `localStorage.getItem("key")` |

Inside `url` the value is inserted with `encodeURIComponent` (it is a value
within a URL, as one would do by hand in an `href`); add `:raw`
(`<ss:next:raw>`) to insert it untouched, e.g. a whole URL kept in storage.
Everywhere else the value goes in as is. Each source must be enabled by its
own token (`enable-macro="ss"` leaves `<ls:…>` literal). A macro whose key
does not exist in the storage logs `console.warn` and **nothing runs**:
neither the directive nor the event; the element still removes itself. A
macro whose storage the browser blocks does the same, with an error in the
console (`console.error`) instead of a warning.

An unknown `type` logs `console.warn` and does nothing (the event, if any,
still fires).

A browser may block storage (private window, disabled site data). A signal
that does not use the storage is not touched by that: it fires as always.
One that does says so with an **error in the console** (`console.error`),
and still removes itself:

- a storage directive does nothing; its event, if any, still fires;
- in a condition the blocked storage counts as "no key": `if-ss` / `if-ls`
  fail, so nothing runs, and `if-not-ss` / `if-not-ls` hold, so the directive
  and the event run.

## Example

```html
<signal-event name="need-fingerprint"
              data-token="carrot"
              data-potato-count="3"></signal-event>
```

```js
document.addEventListener('need-fingerprint', (e) => {
  const token      = e.detail['token'];
  const employeeId = e.detail['employee-id'];
  // …
});
```

Delayed, targeted signal — a self-contained, non-blocking timer node:

```html
<!-- 5s after this lands, poke #live-grid; the rest of the payload runs now -->
<signal-event name="auto-refresh" target-id="live-grid" delay="5000"></signal-event>
```

Storage directives — the server seeds the session id in the initial page,
and later clears the application's keys:

```html
<signal-event type="session-storage-set" data-sid="tomato-soup-42"></signal-event>
<signal-event type="session-storage-clear" key="cart,step"></signal-event>
<signal-event type="session-storage-clear-wild" pattern="soup_*"></signal-event>
<signal-event type="local-storage-clear-wild" pattern="*"></signal-event>   <!-- everything -->
```

Conditions — a page that works only with a session id in sessionStorage sends
the browser away when there is none, and loads itself otherwise:

```html
<signal-event type="redirect" history="replace" if-not-ss="sid" url="/public/"></signal-event>
<signal-event name="dinner-ready" if-ss="sid"></signal-event>
```

The answer to an entry POST, leaving no trace of itself in the history: the
session id goes to `sessionStorage`, then the browser is sent to the first
screen with the id read back from there:

```html
<signal-event type="session-storage-set" data-sid="tomato-soup-42"></signal-event>
<signal-event type="redirect" history="replace" enable-macro="ss"
              url="/kitchen/?sid=<ss:sid>"></signal-event>
```

See `examples/signal-event.html`: every directive, macro and condition,
injected by buttons, with the live storage and event log.

## Behaviour

> **Note:** the element fires once and removes itself. For a script to
> receive the event the matching `addEventListener` must already be
> registered when the signal fires — in a streamed response, place the
> subscribing `<script>` earlier in the document than the `<signal-event>`.

> **Note — a signal that is in the page before the bundle.** With the
> bundle at the end of `<body>`, or loaded with `defer`, the signals the
> page was written with fire while the bundle is being loaded, when the
> components defined after `<signal-event>` — a `<closure-template>`, a
> grid — are not there yet. For those signals the directive (`type`) runs
> at once and the event is dispatched when the bundle has ended loading,
> so it reaches a component of the page (`target-id`): an
> `execute-template` at a template runs it. The node is removed after its
> event, and the events keep the order of the signals. So, while the
> bundle loads, the directive of a signal that comes later in the page runs
> **before** the event of an earlier one: every directive first, in order,
> and then the events, in order, when the load ends. Nothing is put off
> for a signal that arrives later, or with the bundle in `<head>`.
>
> Two signals written in the page, with a listener registered before them
> and `sessionStorage.basket = "3 tomatoes"`:
>
> ```html
> <script>
>   document.addEventListener('basket-ready', () => {
>     console.log(sessionStorage.getItem('basket'));
>   });
> </script>
>
> <signal-event name="basket-ready"></signal-event>
> <signal-event type="session-storage-clear" key="basket"></signal-event>
> ```
>
> - With the bundle in `<head>` the listener logs `3 tomatoes`: the event
>   of the first signal is dispatched before the browser reaches the
>   second.
> - With the bundle at the end of `<body>`, or with `defer`, it logs
>   `null`: the directive of the second signal ran while the bundle was
>   loading, and the event of the first was dispatched when the load ended.
>
> So as not to depend on where the bundle is loaded, a listener must not
> count on a directive written below its signal not having run yet. One
> written above it has run in both cases.

> **Note:** by default the event is dispatched on `document` — the emitter
> need not know who listens (the point of the pub/sub split), and a scoped
> listener filters inside its handler. For a **targeted** dispatch prefer
> the `ClosureResponse` directives `dispatch-event` / `trigger-click`;
> `target-id` here exists mainly for the `delay` case (a delayed, targeted
> signal those synchronous directives can't express) and for HTML inserted
> outside the `closure-response` flow.

> **Note — directives vs `<response-item>`.** The storage `type`s mirror
> `ClosureResponse`'s `set-*-storage` / `remove-*-storage` /
> `clear-*-storage`, but a `<response-item>` only runs inside a
> `<closure-response>` (a fetched body), while a `<signal-event type>` runs
> wherever it lands — the initial document, a fragment inserted by any
> means. Same one-shot, self-removing contract; `delay` applies to the
> directive too.

> **Note — timer bound to the node.** `delay="N"` fires the signal `N` ms
> after connect. Its lifetime is the node's: remove the `<signal-event>`
> (or replace its container with another response) and the pending dispatch
> is **cancelled** — declarative cancellation. A `target-id` is resolved
> **when it fires** (after the delay), so the DOM is settled by then; a
> missing id logs `console.warn` and skips.
>
> For special cases where the signal must outlive its node, add
> `no-cancel`: the timer keeps running after removal and fires from a
> detached node (held in memory until it does). Use sparingly — it gives
> up the "remove the node to cancel" guarantee.
>
> ⚠️ A delayed signal is **lost if the page navigates** (a `redirect` /
> full reload clears the timer). Use `delay` only for in-page signals; for
> something that must survive navigation, schedule it server-side.

---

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

# `<closure-history>`

Remembers, for each entry of the browser history, where every piece of the
page was — so coming back to the page (the back / forward buttons, a reload)
puts each piece where the user left it. Renders nothing (`display: none`).

It is **aseptic**: it knows nothing about grids, tabs or any other component,
and never interprets what it keeps. Each piece hands over a set of
attributes under its own name; when the page comes back, each piece gets its
own set and decides what to do with it. It keeps **state, never data**: the
rows, fields and content of a page are always fetched again.

Underneath it is `history.replaceState` (write) and `history.state` (read):
no entry is added to the history, the URL does not change and nothing
reaches the server.

## The state of an entry

One object per history entry, a member per piece, each with the attributes
that piece chose — the pieces need not resemble one another:

```
{
  users:  { page: 3, row: 7 },
  search: { q: "smith" },
  tabs:   { active: "settings" }
}
```

It lives under the single key `closureHistory` of `history.state`, so
whatever a page keeps there on its own is left alone.

## Attributes

None.

## Events

The whole conversation is events: a piece never calls `<closure-history>` and
need not know whether there is one. With no `<closure-history>` in the page
the events of the pieces reach nobody and nothing happens. And
`<closure-history>` never looks for the pieces: it knows only those that
introduced themselves, by the name they gave, and talks only to them.

| Event | From → to | `detail` | When |
|---|---|---|---|
| `history-register` | piece → history (must **bubble**) | `{ name }` | the piece introduces itself |
| `history-restore`  | history → piece (does not bubble) | `{ name, attributes }` | inside that same `history-register`, when the entry holds attributes of that piece — the piece has them before it paints. Also when the user moves to another entry of the same document |
| `history-save`     | piece → history (must **bubble**) | `{ name, attributes }` | something of the piece changed. The attributes **replace** the ones kept under that name; `attributes: null` forgets the piece |
| `history-resume`   | history → every registered piece (does not bubble, **cancelable**) | `{ name }` | the browser restored the page from memory instead of loading it again (see *Behaviour*) |
| `history-ready`    | history → `document` | none | `<closure-history>` is in charge: pieces that introduced themselves before it existed do it again |

The name of a piece always comes in the event, as `detail.name`; an event
without it is refused (`console.warn`). `<closure-history>` does not read the
tag, the `id` or any attribute of the element that dispatched it. Names are
unique within a page.

`attributes` is any value the browser can clone (plain objects, arrays,
strings, numbers, booleans…) — what goes in `history-save` is what comes back
in `history-restore`.

## Example

Any element can be a client, of this library or not; the page's own script
does by hand what a component would do by itself:

```html
<closure-history></closure-history>

<input id="volume" type="range" min="0" max="10" value="5">

<script>
  const volume = document.getElementById('volume');

  // 1. be ready to receive, then introduce yourself
  volume.addEventListener('history-restore', e => {
    volume.value = e.detail.attributes.level;
  });
  volume.dispatchEvent(new CustomEvent('history-register',
    { bubbles: true, detail: { name: 'volume' } }));

  // 2. hand over what is yours whenever it changes
  volume.addEventListener('change', () => {
    volume.dispatchEvent(new CustomEvent('history-save',
      { bubbles: true, detail: { name: 'volume', attributes: { level: volume.value } } }));
  });
</script>
```

Move the slider, go to another page and come back, or reload: the slider is
where it was.

## Behaviour

> **Note — who rules.** What is kept belongs to **one entry** of the
> history. Coming back to an entry that kept something, the entry rules.
> Any new request — a link, a form, a redirect — is a new entry that kept
> nothing: there the page rules, and no `history-restore` is dispatched.

> **Note — subscribing is the piece's decision.** Each element looks at its
> own attributes and decides whether to register, and under which name.
> `<closure-history>` inspects no tag and searches nothing in the page: an
> element that does not register does not exist for it. The only event not
> addressed to a registered piece is `history-ready`, the announcement that
> `<closure-history>` is there.

> **Note — one per page, placed first.** Put it at the top of `<body>`, before
> the pieces: a piece that registers then gets its `history-restore` inside
> its own `history-register`, before it paints. It also works when it arrives
> later (it announces itself with `history-ready`), but a piece that already
> painted has to move. A second `<closure-history>` in the page stays idle
> (`console.warn`).

> **Note — listen before you register.** `history-restore` is dispatched
> synchronously while `history-register` is still being dispatched, so the
> listener of the piece must already be there.

> **Note — writes are grouped.** Browsers limit how often the history can be
> written. A change is written at once when the last write was more than
> 400 ms ago; otherwise the changes of that interval go in one write at its
> end. Whatever is pending is written when the page is left or reloaded
> (`pagehide`, and `beforeunload` while a write is pending).

> **Note — restored from memory.** Going back, the browser may put the page
> back from memory exactly as it was, running no script: the pieces are
> where they were but show **old data**, and none registers again.
> `<closure-history>` then dispatches `history-resume` to every registered
> piece, so each one refreshes itself. A piece that cannot (its data came
> written in the page) calls `preventDefault()`, and `<closure-history>`
> reloads the page — the pieces then register and get their
> `history-restore` as on any load.

> **Note — entries of the same document.** Following a fragment link
> (`#section`) or a page's own `pushState` creates an entry without loading
> anything. A new entry that holds nothing gets what the pieces have now;
> going back to one that holds its own, that one rules and the registered
> pieces get `history-restore`.

> **Note:** attributes the browser cannot clone (a function, a DOM node) are
> refused with a `console.warn` and what was kept stays as it was.

---

# `<btn-grid>`

Shadow-DOM grid layout for action buttons.

Slots its children into a CSS grid with a configurable column count.
Provides default visual variables (`--form-btn-*`) consumed by `<closure-btn>`.

Use it to lay out a set of action buttons in an even, responsive grid with
consistent sizing and spacing — typically the button row of a form or dialog. It
is purely a **layout shell**: it slots whatever children you give it and supplies
the shared `--form-btn-*` tokens, but it does not create, enable/disable or
decide which buttons appear — that is the parent's job. (For a cluster *inside* a
`<closure-status-bar>`, use `<status-buttons>` instead.)

## Attributes

| Attribute | Description |
|---|---|
| `cols="N"` | number of grid columns (default `3`; non-integers fall back to `3`, values `< 1` clamp to `1`) |
| `no-icon`  | hide icons inside slotted buttons and switch to compact text-only sizing (sets `--form-btn-icon-display: none`, `--form-btn-min-height: 0`, `--form-btn-padding: 14px 16px`) |
| `align="left\|center\|right"` | horizontal alignment of the icon and label inside every slotted button (default: centred). Sets `--form-btn-align`; a button's own `align` wins |



## Children

Any block-level button-like elements. Typically `<closure-btn>` instances.

## Example

```html
<btn-grid cols="2">
  <closure-btn ct-role="save">Save</closure-btn>
  <closure-btn ct-role="cancel">Cancel</closure-btn>
</btn-grid>
```

## CSS Variables

`<btn-grid>` declares defaults for these variables that slotted
`<closure-btn>` children consume. Override on the host (or any
ancestor) to customise the appearance:

| Variable | Default | Description |
|---|---|---|
| `--form-btn-padding`      | `28px 16px`                    | button inner padding |
| `--form-btn-font-size`    | `15px`                         | button label size |
| `--form-btn-bg`           | `#ffffff`                      | background colour |
| `--form-btn-color`        | `#111827`                      | text colour |
| `--form-btn-radius`       | `10px`                         | border radius |
| `--form-btn-shadow`       | `0 2px 8px rgba(0,0,0,0.10)`   | resting shadow |
| `--form-btn-shadow-hover` | `0 4px 16px rgba(0,0,0,0.16)`  | hover shadow |
| `--form-btn-min-height`   | `110px`                        | minimum height |

Override example:

```css
btn-grid {
  --form-btn-bg: #4f46e5;
  --form-btn-color: #fff;
  --form-btn-radius: 4px;
}
```

> **Note:** the `--form-btn-*` variables are only consumed by slotted
> `<closure-btn>` children. Plain `<button>` or other block-level elements
> are laid out by the grid but won't pick up the visual defaults — style
> them yourself.

> **Note:** `<btn-grid>` sets no default for `--form-btn-align`, the
> horizontal alignment of the content of each button (`left`, `center`
> or `right`; unset means centred). Set it with the `align` attribute or
> in CSS:
> ```css
> btn-grid { --form-btn-align: left; }
> ```

> **Note:** `gap` (14px) and the top/bottom margins are not exposed as
> CSS variables. To change them, override directly on the host:
> ```css
> btn-grid { gap: 20px; margin-bottom: 24px; }
> ```

---

# `<clock-display>`

Live wall-clock element synced to the server's configured timezone.

On connect, issues `GET /api/time?ts=<unix>` — or the endpoint named by
the `url` attribute — and uses the response to compute a clock offset
(factoring in the round-trip latency). After that the time ticks every
second from the local clock plus that offset. Falls back to the local
clock if the sync request fails or the global
`window.closure_clock_skip_sync_time` is truthy.

The displayed time uses the **server's** timezone, not the browser's —
precisely, the UTC offset the endpoint answers with. An endpoint that
answers in another zone (a branch office, a remote site) makes the clock
show that zone's time.

## Attributes

| Attribute | Description |
|---|---|
| `url="x"` | time endpoint to sync with (default `/api/time`); `ts=<unix>` is appended to its query string. Read once, on connect |
| `small`  | compact layout (smaller font, no margin) |
| `nodate` | hide the date row |
| `notime` | hide the time row |
| `dot`    | replace the "Server Time" label with a tiny `●` indicator; combined with `small`, renders time + dot inline |
| `no-local` | don't show the local clock while syncing — hold the `--:-- --` placeholder (size preserved) until the server time arrives, then start ticking. Avoids the brief local-then-server "jump" |

## Time endpoint

The endpoint answers `GET <url>?ts=<unix>` with a plain-text timestamp
that `Date` can parse, ending in its UTC offset:

```
2026-01-02T15:04:05-05:00
```

The instant sets the clock and the trailing offset sets the timezone
shown; with no trailing offset the clock shows UTC.

## Format

- Time: 12-hour `HH:MM AM/PM`.
- Date: en-US long form, e.g. `Monday, January 02 2026`.

## Example

```html
<!-- Hero clock -->
<clock-display></clock-display>

<!-- Compact header indicator -->
<clock-display small dot notime></clock-display>

<!-- Another endpoint: the clock shows the zone that endpoint answers in -->
<clock-display small url="/branch/time?id=7"></clock-display>
```

## CSS Variables

Consumed (with fallbacks):

| Variable | Default |
|---|---|
| `--font-mono`  | `monospace` |
| `--text`       | `#111827`   |
| `--text-muted` | `#6b7280`   |
| `--green`      | `#16a34a`   |

## Behaviour

> **Note:** the clock-server sync runs once per element instance (on
> connect). To force a resync, remove and re-insert the element. There is
> no public re-sync method. `url` is read at that moment — changing it
> later does not resync.

> **Note:** set `window.closure_clock_skip_sync_time = 1` early (before the
> element connects) to disable the network call entirely — useful in
> mockups and in tests where no time endpoint is served.

> **Note:** with `no-local`, the first render is **deferred** until the
> sync resolves. If the sync **fails**, `_syncTime` still resolves (falling
> back to the local clock), so the clock starts then — `no-local` only
> suppresses the transient local-time flash on a successful sync, it does
> not leave a permanently dead clock. With `closure_clock_skip_sync_time` it
> starts immediately (there is no round-trip to wait for).

> **Note:** font sizes also break responsively at viewport widths of
> 768px (36px) and 500px (28px) via `@media` rules.

---

# `<credential-pwd>`

Masked password input with paste-friendly behaviour. Wraps a hidden
`<input type="password">` so the value participates in form submission,
while showing bullet glyphs (`●`) to the user. Designed to defeat
stored-credential autofill on shared admin screens.

It is meant to be a drop-in, **more secure `<input type="password">`**: it
works inside a plain native `<form>` — submission, validation and Enter all
behave as they would for a native password field, **with no dependency on
the closure system**. The closure-specific hooks (`enter-btn-id`) are
optional extras for dialogs, not requirements.

## Attributes

| Attribute | Description |
|---|---|
| `name="x"` | form-field name (mirrored on the inner `<input>`) |
| `required` | mirrors HTML `required` validation |
| `readonly` | disables interaction (`tabIndex=-1`, `pointer-events: none`) |
| `has-value` | preload bullet placeholder (an existing password is on file) |
| `clear-behavior="edit\|focus"` | when a `has-value` field wipes its placeholder — `edit` (soft, **default**) on the first keystroke / paste; `focus` (aggressive) the moment it gains focus |
| `enter-btn-id="x"` | element activated by Enter (e.g. a `<closure-btn>` outside the form, as in dialogs) |

## Properties

| Property | Description |
|---|---|
| `.value` (get/set) | plaintext value |
| `.pasted` (bool)   | `true` if the current value came from a paste |

## Events

| Event | Bubbles | Fired when |
|---|---|---|
| `input`  | yes | the user changed the value: a key, a paste, a deletion |
| `change` | yes | the focus leaves the field, or Enter is pressed, and the value is another one than at the last `change` |

They are the events of a native field, so a `<target-closure>` counts the
edit as unsaved changes. Neither is dispatched when the value is set by
program (`.value`) or by a reset of the form.

The native `invalid` event is intercepted: instead of letting the browser
show its tooltip, the host gets the `.field-invalid` class so callers
can style it.

## Example

```html
<form>
  <credential-pwd name="password" required></credential-pwd>
  <credential-pwd name="new_password" has-value></credential-pwd>
  <button type="submit">Save</button>
</form>
```

## CSS Variables

Consumed (with fallbacks):

| Variable | Default |
|---|---|
| `--border`        | `#e5e7eb` |
| `--font`          | `sans-serif` |
| `--text`          | `#111827` |
| `--primary`       | `#4f46e5` |
| `--primary-light` | `#e0e7ff` |
| `--red`           | `#dc2626` |

## Behaviour

> **Note:** a `has-value` instance shows a bullet placeholder for the
> existing (server-held) password; it never holds the plaintext, so the
> user always types the **whole** new password to change it. *When* the
> placeholder is wiped depends on `clear-behavior`:
> - **`edit` (default, soft):** the placeholder survives focus / tabbing and
>   is wiped on the **first keystroke or paste** — accidental focus never
>   blanks it.
> - **`focus` (aggressive):** the placeholder is wiped the moment the field
>   gains focus — for shared-screen admin panels where a stale value must
>   not linger.

> **Note:** on paste, the whole pasted string replaces the value and
> `pasted=true` is exposed. **Backspace then clears the entire pasted
> value** (no character-by-character editing). Type-after-paste also wipes
> the pasted content.

> **Note:** a reset of the form (`form.reset()`, a `<button type="reset">`,
> `<response-item type="reset-form">`) takes the field back to the state it
> was loaded with: no value, `pasted` false, and the bullet placeholder
> again when it carries `has-value`. A reset that a listener cancels
> (`preventDefault()`) leaves it as it is.

> **Note:** Enter mirrors a native `<input type="password">`. Priority:
> the `enter-btn-id` target if set (for dialogs / `<closure-btn>`s that sit
> outside the form — it clicks the element, routing a `<closure-btn>`
> through its `ct-role`); else the form's **implicit submission** — it
> clicks the default submit button (`[type="submit"]` or a typeless
> `<button>`) if present, else submits the form directly; else, with no
> enclosing form, it advances focus.
>
> A `<closure-btn>` action button (an `<a>`, not a `type=submit`) is **not**
> auto-discovered as the default — point `enter-btn-id` at it. Keeping the
> component free of closure-specific button discovery is intentional: it
> stays a drop-in native password field.

---

# `<data-map>`

Declarative value-to-attributes lookup table. Renders nothing
(`display: none`) — it's a markup-only store consumed by other
components (typically `<closure-row-viewer>` and `<closure-data-grid>`)
to translate raw row values into icon / label / colour or any other
attribute set.

## Children

A list of `<map-item>` elements. See `<map-item>` for the per-row
attributes.

## Methods

| Method | Description |
|---|---|
| `resolve(value)` | returns the attribute set of the first `<map-item value="…">` whose `value` equals the stringified argument; otherwise the row marked `default`; otherwise `null` |

The returned object excludes the `value` and `default` meta-attributes
— only domain attributes (`label`, `icon`, `color`, …) are present.

## Example

```html
<data-map id="status-styles">
  <map-item value="ok"   label="OK"     icon="✓" color="green"></map-item>
  <map-item value="warn" label="Warn"   icon="!" color="amber"></map-item>
  <map-item default      label="Other"  icon="?" color="gray"></map-item>
</data-map>

<script>
  const styles = document.getElementById('status-styles').resolve('warn');
  // → { label: 'Warn', icon: '!', color: 'amber' }
</script>
```

## Behaviour

> **Note:** comparisons are **string-based**. Numbers are coerced via
> `String(value)`, so `resolve(0)` matches `<map-item value="0">` but
> not `<map-item value="false">`.

> **Note:** consumers that pass values through `<data-map>` typically
> read both the result object and a `map-show="icon|label"` attribute
> on themselves to choose which fields to render — see
> `<closure-row-viewer>`.

---

# `<map-item>`

Single row of a `<data-map>` lookup. Renders nothing
(`display: none`); the element is a pure attribute carrier — every
attribute except the meta ones (`value`, `default`) is exposed as a
field of the resolved object.

## Attributes

| Attribute | Description |
|---|---|
| `value="x"`     | the lookup key (compared via `String(arg)`) |
| `default`       | catch-all row used when no `value` matches |
| any other       | becomes a field of the resolved object (e.g. `label`, `icon`, `color`) |

## Example

```html
<data-map>
  <map-item value="ok"   label="OK"   icon="✓" color="green"></map-item>
  <map-item value="ko"   label="KO"   icon="✗" color="red"></map-item>
  <map-item default       label="—"    icon="?" color="gray"></map-item>
</data-map>
```

## Behaviour

> **Note:** an item with `default` and no `value` acts as the
> fallback. If you also set a `value` on the default row, it can match
> by both — usually you don't want that, so leave `value` off.

---

# `ClosureResponse` (global object)

Processes server-response HTML for closure directives. Not a custom
element — it's a singleton object exposed on `window` and called by
`<closure-template>` when it says `parse="closure-response"`, on itself or on
a `<template-response>` child.

The processor parses the response HTML looking for a top-level
`<closure-response>`. If none is found it returns `null` and the caller
uses the HTML verbatim. Otherwise it executes each declarative directive
inside (`<response-item>`) in order, optionally distributing content to
named sections.

## Public API

| Method | Purpose |
|---|---|
| `process(html, closure)` | main entry — see `<closure-template>` |

Returns:
- `null` — no `<closure-response>` in `html`; caller renders `html` itself
- `{ handled: true }` — sections mode, response was fully placed
- `{ handled: false, html: "…" }` — non-sections, caller may insert `html`

## Markup the processor recognises

```html
<closure-response [sections] [raw]>
  <response-item type="…" target-id="…" key="…" value="…" …></response-item>
  …
  <closure-response-section target-id="…" [raw]>
    <!-- HTML to render into target; may contain nested closure-response -->
  </closure-response-section>
  …
  <!-- Tags whose name was registered with closure.subscribeTag(...)
       are forwarded to the corresponding subscriber instead of being
       interpreted as response-items. -->
</closure-response>
```

Attributes on `<closure-response>`:

| Attribute | Description |
|---|---|
| `sections` | enable `<closure-response-section>` placement mode |
| `raw`      | skip parsing entirely; emit inner HTML verbatim |

Attributes on `<closure-response-section>`:

| Attribute | Description |
|---|---|
| `target-id="x"`            | `getElementById` destination |
| `target-selector="css"`    | `querySelector` destination |
| `target-selector-all="css"`| `querySelectorAll` destinations |
| `raw`                      | write content verbatim, skip nested parsing |

## Where the response content lands

Directives run first, in the order they are written. *Content* placement then
depends on the `sections` attribute of `<closure-response>` (a `delay` among
the directives changes that order — see *The order of a response with a
`delay`* below):

| You want… | Markup |
|---|---|
| Replace the current `<target-closure>`'s content | `<closure-response>` **without** `sections` — the leftover HTML becomes its `innerHTML` |
| Run only directives / leave the container untouched | `<closure-response sections>` (even with zero sections) |
| Distribute content to specific elements | `<closure-response sections>` + one `<closure-response-section>` per destination, **each carrying its own** `target-id` / `target-selector` / `target-selector-all` |
| (button flow) land in a named element | `<template-response-ok target>` / `response-target-id` on the `<closure-template>` |

The `sections` attribute is the switch. **With it, the loose leftover content is
disconnected**: `process()` returns `{ handled: true }`, the caller leaves the
`<target-closure>` alone, and each `<closure-response-section>` places its body
at its own target(s). **Without it**, the leftover HTML is written into the
`<target-closure>`'s own `innerHTML`.

> ⚠️ A `<closure-response>` **without** `sections` that carries only directives
> (no leftover content) leaves an empty body — so the container's `innerHTML`
> becomes `""` and the current container is **wiped**. Add `sections` whenever a
> response should run directives without replacing anything.

### The order of a response with a `delay`

The directives run in order **up to the first `delay`**. There the queue
stops and, without waiting, the content is placed: the sections, or the
leftover HTML that goes into the `<target-closure>`. The directives written
after the `delay` run when it ends, if the closure is still in the page.

```html
<closure-response>
  <response-item type="add-class" target-id="order" key="saved"></response-item>
  <response-item type="delay" ms="2000"></response-item>
  <response-item type="redirect" url="/orders/"></response-item>
</closure-response>
<p>Order saved. Back to the list in a moment…</p>
```

The class is added and the message is written at once — the `delay` does not
hold the content back — and two seconds later the browser goes to
`/orders/`.

## `<response-item>` types

### Target resolution

Every `<response-item>` (and every `<closure-response-section>`) picks the
element(s) it acts on with up to three attributes. They are **additive, not
mutually exclusive** — when more than one is present the matches are
**concatenated in this fixed order**, with **no de-duplication** (an element
matched twice is acted on twice):

| Attribute | Resolver | Matches |
|---|---|---|
| `target-id="x"`             | `document.getElementById`   | the one element with that id |
| `target-selector="css"`     | `document.querySelector`    | the **first** element matching the selector |
| `target-selector-all="css"` | `document.querySelectorAll` | **every** element matching the selector |

Resolution always runs against the **whole document**, not scoped to the
response fragment. Edge behaviour:

- **No target, or no match** → the item resolves to an empty list and becomes a
  **silent no-op** (`add-class` on nothing does nothing). Items that don't use
  targets at all — navigation, storage, `delay` — still run regardless.
- **Invalid selector** (malformed CSS from the server) → caught, logged with
  `console.warn`, and skipped, so one bad selector can't abort the rest of the
  queue.
- `focus` acts on the **first** resolved target only; the DOM / class / style /
  content items act on **all** resolved targets.

### DOM
`hide`, `show` (`display="…"`), `clear-content`, `remove`,
`add-class`, `remove-class`, `toggle-class` (uses `key`),
`set-style` (uses `key` / `value`), `set-text`, `set-html`, `set-value`,
`set-attribute` (`key` / `value`), `remove-attribute` (`key`).

`set-value` sets `.checked` on checkbox / radio targets (truthy values are
`"1"`, `"true"` or `"on"`) and `.value` on every other element.

### Navigation
`redirect` (`url`), `refresh`, `push-state` / `replace-state`
(`url`, `state`), `go-back`, `open-url` (`url`, `target`).

`redirect`, `refresh` and `auto-redirect` accept an optional
`target="_parent|_top"` to navigate the parent or top frame instead of the
current one (escape an iframe); omit it to stay in this window.

**The recommended — and effectively the only reliable — cross-frame use is
`refresh target="_parent"` against a same-origin return page.** The canonical
case is a payment-gateway iframe: the gateway redirects to *your* (same-origin)
return page inside the iframe, which fires `refresh target="_parent"` so the
host reloads and the server re-evaluates the transaction. Let the server decide
what happens next.

> ⚠️ **Cross-frame `redirect` / `auto-redirect` (`target="_parent|_top"`) is a
> discouraged practice.** It is kept for the rare same-origin (or
> user-activated) case, but should be avoided in general. Although the
> cross-origin Location policy *does* permit writing `location.href`, navigating
> a cross-origin parent/top frame is **additionally** gated by the browser's
> frame-navigation rules — it generally requires a real **user activation** — so
> a server-driven cross-origin redirect is frequently blocked in practice
> (anti-tabnabbing) and **fails silently**. Prefer `refresh target="_parent"`.
>
> Related gotchas: `refresh` itself calls `reload()`, which is **same-origin
> only** and throws `SecurityError` on a cross-origin parent; and
> `document.domain` is **not** a workaround for the subdomain case — modern
> browsers have disabled it.

`open-url` opens with `noopener,noreferrer` so the new tab can't reach back via
`window.opener`.

### Lightbox
`close-lightbox` (closes the targeted lightbox — the target may be the
lightbox or anything inside it. With no target it closes the lightbox the
response is processed in, when that one is open — the answer of a form in a
dialog closes that dialog; otherwise, the first open one of the page. It
closes through the component, so `lb-close` fires with `action: "server"`),
`open-lightbox` (calls `.open()` on each target).

### Storage
`set-local-storage` / `set-session-storage` (`key`, `value`),
`remove-local-storage` / `remove-session-storage`
(by `key`, by one `pattern="ab*c"` wildcard, or by `regex`),
`clear-local-storage` / `clear-session-storage`,
`set-cookie` (`key`, `value`, `path`, `max-age`, `secure`, `same-site`),
`remove-cookie` (`key` or one `pattern` wildcard, optional `path`).

A `pattern` is a wildcard, kept simple on purpose: `*` is any run of
characters, `?` is exactly one, and every other character is itself — the
dot of `pattern="cart.*"` is a dot. It must match the whole name. "One
character" is one UTF-16 unit, so an emoji takes two `?`. A directive takes
**one** pattern: a comma is one more character of it, not a separator (the
lists are those of `<signal-event>`).

For anything a wildcard cannot say, `remove-*-storage` takes a `regex`, a
regular expression used as written (it matches anywhere in the name unless
it is anchored). `remove-cookie` has no `regex`. Of `key`, `pattern` and
`regex`, the first one present is the one used.

### Events
`dispatch-event` (`event="name"`, all `data-*` go to `detail`),
`trigger-click`.

### Forms
`reset-form`, `submit-form`, `focus` (focuses first target).

### Timing
`delay` (`ms="N"` — pauses the queue of directives for N milliseconds; the
content of the response does not wait for it),
`auto-redirect` (`url`, `ms`).

### Closure
`clean-dirty` (`templates="*"` or `"a,b"`),
`mark-dirty`,
`execute-template` (`closure-template`, `ct-role`; every `data-*` of the item is sent as a field of the
request, section-less, like a button's `data-*` — the directive twin of the `execute-template` event a
`<signal-event>` dispatches at a `<closure-template>`).

`clean-dirty` is the word of the server: it always cleans the closures it
targets, also when something was edited while the request was on its way.
The automatic clean of a `<template-dirty-clean>` does not — see
`<target-closure>`.

## Behaviour

> **Security — trusted HTML only.** `set-html`, `set-text`'s sibling
> content actions and `<closure-response-section>` render server-provided
> markup **as HTML via `innerHTML`** (this is the point of the engine, like
> `htmx`). Treat every response body as **trusted**: it is the server's job
> to escape any user-derived data before sending it. Never route
> third-party / user-controlled HTML through `ClosureResponse` unescaped —
> use `set-text` (which uses `textContent`) for untrusted strings.

> **Note:** an unknown `type`, or a `<response-item>` without one, logs
> `console.warn` and does nothing; the rest of the response still runs.

> **Note:** the queue executes synchronously **except** for `type="delay"`,
> which yields via `setTimeout` and resumes the rest of the queue in the
> callback. Subsequent items therefore run after the delay. The content of
> the response does not wait: the sections are placed, and the leftover HTML
> handed over, as soon as the queue stops at the first `delay` — see *The
> order of a response with a `delay`*. A `delay` with no `ms`, or with
> `ms="0"`, pauses nothing.
>
> When it resumes, the queue is **dropped if the owning closure was detached
> during the pause** (e.g. its container was replaced by a newer response), so a
> delayed item can't inject stale content into a torn-down context. Caveats: a
> dialog that is merely *hidden* (not removed from the DOM) stays connected, so
> its queue still resumes; and a full-page `redirect` clears the pending timer
> on unload regardless. Use `delay` for in-page sequencing, not as a guarantee
> that the tail runs.

> **Note — global navigation timers.** Unlike `type="delay"` (which aborts if
> its container was detached, to avoid injecting HTML into a dead node),
> `type="auto-redirect"` is an **absolute, unstoppable deadline** by design: it
> delegates to a `setTimeout` that is **not** bound to the closure's lifecycle.
> If the server schedules a redirect in 5 s (e.g. after showing a success
> modal), the browser **will** navigate when the timer expires, even if the user
> closes the modal first. This is intended, not an orphaned timer. The
> navigation acts on the resolved navigation window (`window` by default, or the
> `target="_parent|_top"` frame) — independent of local DOM state, so the
> server's directive to leave the current context is final. (A full-page reload
> still clears it on unload, as with any timer.)

> **Note:** elements whose tag is **not** `<response-item>` are forwarded
> to handlers registered with `closure.subscribeTag(tagName, obj)`. This
> is how `<closure-lightbox>` claims the `<lightbox-response-item>` tag
> without `ClosureResponse` knowing about it.

> **Note:** `<closure-response-section raw>` skips the recursive parse —
> useful when a section legitimately contains literal `<closure-response>`
> text (e.g. documentation pages).

> **Note — `raw` means content.** What a `raw` element holds is not
> interpreted: no directive in it runs and no section in it is placed. On
> the whole response, the content takes the place of the element and goes
> where the response would go; on a section, it is written into the
> target as it is, whatever the target.
>
> ```html
> <!-- the whole response: the page shows the sample, nothing runs -->
> <closure-response raw>
>   <p>A response that clears the basket:</p>
>   <closure-response sections>
>     <response-item type="clear-content" target-id="basket"></response-item>
>   </closure-response>
> </closure-response>
>
> <!-- one section: the directive outside runs, the sample is only written -->
> <closure-response sections>
>   <response-item type="add-class" target-id="help" key="open"></response-item>
>   <closure-response-section target-id="help" raw>
>     <closure-response><response-item type="refresh"></response-item></closure-response>
>   </closure-response-section>
> </closure-response>
> ```
>
> A `raw` on the response wins over `sections`: its sections come out as
> content, unplaced.
>
> ⚠️ One route processes a response twice: a `<closure-template>` whose
> response goes to a `<closure-lightbox>` (`response-lightbox-id`) parses
> it, and the lightbox parses what it receives again. A `<closure-response>`
> carried inside a `raw` response is content after the first pass and is
> executed by the second. Do not send `raw` samples through that route.

---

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

# `<closure-select>`

A `<select>` that acts when its value changes, exactly as a `<closure-btn>`
acts when clicked: the `change` is the trigger, the chosen value travels as
one more field. Same attributes, same `getBtnData()` contract, same two
paths — a routed `btn-action` handled by the enclosing `<target-closure>`,
or a `free` hidden-form submit to `url`. Renders a native `<select>` inside
a shadow DOM (the system's own list, keyboard and all); the `<option>`s are
declared in light DOM and mirrored inside.

Outside any closure it is a plain picker: with `name` it joins the
enclosing `<form>` as a field (form-associated) without acting on its own.

## Attributes

| Attribute | Description |
|---|---|
| `name="x"`              | the field name of the chosen value in the payload; with it the element is also a field of the enclosing native `<form>` |
| `ct-role="x"`           | role used to match a `<closure-template>` template URL / response |
| `closure-template="x"`  | name of a specific `<closure-template>` to invoke |
| `section="x"`           | section key when packaging the fields for the closure |
| `data-*`                | included in `getBtnData()`'s payload; the chosen `<option>`'s own `data-*` are merged on top (the option wins) |
| `target-id="x"`         | element to receive the dispatched event (default: self, bubbling up to the closure) |
| `event="x"`             | event name to dispatch (default `btn-action`) |
| `free`                  | bypass target-closure: the change POSTs to `url` (hidden form, full navigation) |
| `url="x"`               | (with `free`) destination URL of the auto-generated form; without it, like a `<form>` without `action`, the page's own URL |
| `get` / `post` / `method="get\|post"` | (with `free`) the submit method, as on `<closure-btn free>`; default **POST** |
| `preserve`              | (with `free` + GET) keep the url's existing query, appending the fields |
| `disabled`              | the select is disabled and never acts |
| `label="x"`             | tooltip (`title`) of the select |

## Children

`<option value="x" [selected] [disabled] [data-*]>Label</option>` elements, as in a
native `<select>`; `<optgroup>` is accepted too, with its `label` and its
`disabled`. Changing the light-DOM options after connect requires `refresh()`.

## Properties / methods

| Member | Description |
|---|---|
| `.value` (get/set) | the chosen value; setting it does **not** act (no event, no submit) |
| `getBtnData()`     | `{ ctRole, closureTemplate, sections: { [section]: { …data-*, …option data-*, [name or "value"]: value } } }` |
| `refresh()`        | rebuild the inner options from the light DOM |

## Events

| Event | Bubbles | Detail |
|---|---|---|
| `btn-action` (or custom `event`) | yes | none — the same event a `<closure-btn>` dispatches; `<target-closure>` reads `getBtnData()` from the source |
| `change` | yes | none — re-dispatched from the inner select so page scripts and dirty tracking see it |

## Example

```html
<!-- routed: the closure runs the template "action" with action=set-language, lang=<chosen> -->
<target-closure>
  <closure-template name="action" send-behavior="fetch" parse="closure-response">
    <template-url url="/action/" method="POST"></template-url>
  </closure-template>
  <closure-select name="lang" ct-role="action" closure-template="action" data-action="set-language">
    <option value="en" selected>English</option>
    <option value="fr">Français</option>
  </closure-select>
</target-closure>

<!-- free: GET ?lang=fr on the same page -->
<closure-select name="lang" free get url="">
  <option value="en">English</option>
  <option value="fr">Français</option>
</closure-select>
```

## CSS Variables

Consumed (with fallbacks):

| Variable | Default | Description |
|---|---|---|
| `--select-bg`        | `#fff`                | background of the select |
| `--select-color`     | `var(--text, #111827)` | text colour |
| `--select-border`    | `var(--border, #e5e7eb)` | border colour |
| `--select-radius`    | `4px`                 | border radius |
| `--select-padding`   | `4px 8px`             | inner padding |
| `--select-font-size` | `14px`                | font size |
| `--font`             | `sans-serif`          | font family |
| `--primary`          | `#4f46e5`             | focus ring |

## Behaviour

> **Note:** the trigger is the user's `change`. Setting `.value` from a
> script, or a `<response-item type="set-value">`, changes the selection
> silently; dispatch `change` on the element yourself if you want it to act.

> **Note:** as with `<closure-btn>`, a routed `<closure-select>` needs the
> `<target-closure>` to accept it as a source: the closure reads
> `getBtnData()` from the element that dispatched `btn-action` (or from
> `detail.source`), whatever its tag.

> **Note:** a reset of the form (`form.reset()`, a `<button type="reset">`,
> `<response-item type="reset-form">`) takes the field back to the state it
> was loaded with: the option the markup marks `selected`, or the first
> one. The options are read again from the markup, as `refresh()` does. No
> `change` is dispatched, so the select does not act. A reset that a
> listener cancels (`preventDefault()`) leaves it as it is.

> **Note:** the inner `<select>` lives in the shadow DOM, so page CSS cannot
> reach it: use the `--select-*` variables (or the shared tokens) to restyle
> it. The host is `display: inline-block`.

---

# `<closure-lightbox>`

Native `<dialog>`-based modal that hosts a `<target-closure>` body.
Uses `display: contents` so the host doesn't take layout space — the
inner `<dialog>` is what the user sees. After connect, any
`<target-closure>` child is moved into the dialog body and the lightbox
subscribes to its `<lightbox-response-item>` tag so the server can
control title and open/close declaratively.

## Attributes

| Attribute | Description |
|---|---|
| `title="x"` | initial dialog title |
| `closure-ui-flush="forced"` | added to a page already loaded, start as soon as the script that added it ends instead of in the next frame — needed in a view that may be hidden. Also read from any element that contains it; see *Helpers* |

## Methods

| Method | Description |
|---|---|
| `open({ title?, content?, buttons? })`        | open the dialog; every option can be left out — see *`open()` options* |
| `close(action?)`                              | close with the given `action` (default `"close"`) |
| `setTitle(html)`                              | replace the title (HTML allowed) |
| `setContent(html)`                            | replace the body (routes through the inner closure when present) |
| `showResponse(html)`                          | set body + open; fires cancelable `lb-response` first. **Returns `true` if the response was taken, `false` if a listener cancelled it** (so a caller that created the lightbox can remove it instead of leaking the node). A response that says to close the lightbox leaves it closed — see *Behaviour* |
| `showError(html)`                             | set body + open; fires cancelable `lb-error` first. Returns `true`/`false` like `showResponse` |
| **static** `MsgAlert(msg, title?)`            | spawn a one-OK alert lightbox; auto-removes on close |
| **static** `MsgConfirm(msg, title?)`          | spawn an OK/Cancel lightbox; resolves a Promise → `true` (OK) / `false` |

### `open()` options

| Option | Effect |
|---|---|
| `title`   | the title, written as **text** (`setTitle()` takes HTML). Without it the title stays as it was |
| `content` | the content, as HTML: it takes the place of what the lightbox showed. It is written as it is: a `<closure-response>` in it is not processed — no directive of it runs and no `<lightbox-response-item>` is attended. `setContent()` and `showResponse()` process it, in a lightbox that holds a `<target-closure>` |
| `buttons` | a list of `{ label, action, primary }`, one button each, in a footer. A click closes the lightbox with `action` — or, when the button has none, with its `label` in lower case — so `lb-close` tells which one was pressed. `primary` paints the button as the main one. Without `buttons` there is no footer |

```js
lightbox.addEventListener('lb-close', e => console.log(e.detail.action));
lightbox.open({
  title: 'Leave the kitchen?',
  content: '<p>The soup is still on the stove.</p>',
  buttons: [
    { label: 'Stay', action: 'stay', primary: true },
    { label: 'Leave' }                      // closes with "leave"
  ]
});
```

## Events

| Event | Bubbles | Cancelable | Detail |
|---|---|---|---|
| `lb-close`     | no | no  | `{ action }` |
| `lb-response`  | no | yes | `{ html }` |
| `lb-error`     | no | yes | `{ html }` |

`action` is one of `"close"` (X button), `"cancel"` (Esc), `"server"`
(closed by a `<lightbox-response-item type="close">`), `"timeout"` (auto
delay close), `"ok"` (alert/confirm OK), or any custom value passed to
`close()` / declared on a footer button.

`lb-close` is dispatched by the `close()` of the component, which is what
all of the above go through. A dialog that the browser closes by itself — a
`<form method="dialog">` in its content, a script that calls `close()` on
the inner `<dialog>` — dispatches no `lb-close`.

## Subscribed closure tags

`<lightbox-response-item>`:

| Attribute | Effect |
|---|---|
| `title="x"`     | replace title (text) |
| `title-html="x"`| replace title (HTML) |
| `type="open"`   | show the dialog |
| `type="close"`  | close, with `action` (default `"server"`) |
| `type="delay"`  | auto-close after `ms` (action `"timeout"`). Closing the lightbox before then cancels it, and so does new content — see *Behaviour* |

## Example

```html
<closure-lightbox title="Edit user">
  <target-closure name="edit">
    <closure-template>…</closure-template>
    <form closure>…</form>
  </target-closure>
</closure-lightbox>

<script>
  // Server-style usage
  document.querySelector('closure-lightbox').showResponse(html);

  // Programmatic confirm
  ClosureLightbox.MsgConfirm('Delete user 42?').then(ok => {
    if (ok) doDelete();
  });
</script>
```

## CSS Variables

Consumed (with fallbacks):

| Variable | Default |
|---|---|
| `--border`     | `#e5e7eb` |
| `--bg`         | `#f9fafb` |
| `--text`       | `#111827` |
| `--text-muted` | `#6b7280` |
| `--font`       | `sans-serif` |
| `--radius`     | `8px` |
| `--primary`    | `#4f46e5` |
| `--red`        | `#dc2626` |

## Behaviour

> **Note:** the dialog is built once on connect and the inner
> `<target-closure>` is *moved* into it. After that, calling
> `setContent()` / `showResponse()` writes through the closure's
> `loadContent()` so its template / form bindings stay intact.

> **Note:** `showResponse` / `showError` events are **cancelable** —
> a listener that calls `preventDefault()` blocks both the body update
> and the `showModal()` call. Useful for client-side validation gates.

> **Note:** Esc fires the dialog's `cancel` event which the lightbox
> intercepts and closes with `action: "cancel"`. The browser's default
> Esc-closes-dialog behaviour is suppressed so the close path is uniform.

> **Note — a response that says to close.** The content that
> `showResponse()` / `showError()` load may itself ask to close the
> lightbox: a `<lightbox-response-item type="close">`, or a
> `close-lightbox` directive that closes it. The dialog is then left
> closed: an open one is closed (`lb-close`), a closed one is not opened.
> A `close-lightbox` with no target closes this lightbox only when it is
> open: shown in a closed one, it closes the first open one of the page
> and this one is opened. The method returns
> `true` all the same — the response was taken. It is what happens when a
> form is saved inside the dialog, its answer goes to that same lightbox
> (`response-lightbox-id`) and says to close it.

> **Note — the automatic close belongs to the content that asked for it.**
> A `delay` closes the lightbox while it shows the content that carried
> it. New content written by the lightbox — `showResponse()`,
> `showError()`, `setContent()`, `open()` with `content` — cancels the
> `delay` that is pending before it is loaded; when the new content brings
> a `delay` of its own, that one is the one that counts. `open()` with no
> `content` leaves it. Closing the lightbox cancels it too, whoever closes
> it: `close()`, or the browser by itself.

> **Note — content shown as soon as the lightbox is made.** A lightbox
> added to the page can be given its content at once, in the same script
> that added it: `showResponse()`, `showError()` and `setContent()` start
> it first, so the `<lightbox-response-item>` of that content — its title,
> its `delay`, its `close` — are attended.

---

# `<closure-lazy-iframe>`

A frame that is loaded **sending fields to the server**, above all by POST.
If you are not going to post, you can use a plain `<iframe>`.

Collapsible iframe panel. Renders a header with a label and an
expand/collapse chevron button; the body hosts an `<iframe>` whose
`src` is **only assigned the first time the panel is expanded** — until
then no frame exists and the embedded page costs nothing. The panel
starts collapsed unless the `expanded` attribute is present.

The iframe stretches to the panel body: give the host (or its
container) a height and the frame fills it; with no explicit height the
body falls back to `--lazy-iframe-height` (320px). Collapsing only
hides the body — the loaded document stays alive, so re-expanding is
instant. Call `unload()` to actually drop the frame.

Light-DOM children are slotted into the body as a placeholder and stay
visible until the iframe fires its first `load` (default placeholder:
"Loading…").

## How to use it

The `data-*` of the element travel in a form submitted into the frame — in
the body of a POST when the parameters do not belong in a URL. A page that
sends nothing does not need the component: a plain `<iframe>` does that job.

**Everything is declared up front.** `src`, the `data-*`, `post` and `name` are
written in the markup, and the load happens once, the first time the panel
is expanded. Changing the way it loads once the frame exists — adding
`data-*` or `post` to a panel that was opened without them — is using it
outside its purpose.

The frame gets its name when it is created: the `name` of the component is
copied to it, and without a `name` an internal one is generated only if, at
that moment, the load goes through the form (fields present, or `post`). A
panel opened with a bare `src` and no `name` has a frame without a name.

> ⚠️ If fields or `post` are going to be added after the panel was opened
> without them, give the component a `name`. Without it the form has no
> frame to aim at, and the submit navigates **the page itself** instead of
> the frame.

A browser takes the name of a frame when the frame is created, and a change
made afterwards is not taken. Changing `name` on the component therefore
does nothing to a frame that exists: call `unload()` and expand the panel
again, and the new frame is created with the new name.

## Attributes

| Attribute | Description |
|---|---|
| `label="x"`   | header label |
| `src="url"`   | iframe URL — assigned on first expand |
| `expanded`    | boolean; present = open. Reflected: toggle it to open/close |
| `iframe-title="x"` | copied to the iframe's `title` (accessibility) |
| `data-*` / `section="x"` | form fields (`section_`-prefixed when `section` is set): when present, loading goes through a hidden form (shared `closureFreeSubmit()`) submitted **into** the named frame with the applicable method — GET (default): the fields become the frame url's query string; POST: they travel in the body. Without fields (and without `post`) the `src` is simply assigned |
| `post` / `method="post"` | use **POST** for the frame-targeted form. For heavy server-generated reports whose parameters don't belong in a URL |
| `name`, `allow`, `sandbox`, `referrerpolicy`, `allowfullscreen` | copied verbatim to the iframe when it is created, and only then. A load that goes through the form (fields present, or `post`) needs a named frame — an internal name is generated if `name` is absent at that moment. See *How to use it* |

## Methods / properties

| Member | Description |
|---|---|
| `expand()` / `collapse()` / `toggle()` | change panel state (sets/removes `expanded`) |
| `unload()`          | collapse and remove the iframe; the next expand re-creates it and reloads `src` |
| `expanded` (getter) | `true` while expanded |
| `loaded` (getter)   | `true` once the iframe exists (src assigned) |
| `iframe` (getter)   | the inner `<iframe>` element, or `null` before first expand / after `unload()` |

## Events

| Event | Bubbles | Cancelable | Detail |
|---|---|---|---|
| `lzi-toggle` | no | no  | `{ expanded }` |
| `lzi-load`   | no | yes | `{ src }` — fired before the iframe is created; `preventDefault()` expands the panel without loading (the next expand retries) |
| `lzi-loaded` | no | no  | `{ src }` — the iframe fired its `load` event |

## Example

```html
<!-- collapsed by default: the report only loads when the user expands -->
<closure-lazy-iframe label="Sales report" src="/reports/sales.html">
  <p>The report loads when you expand this panel.</p>  <!-- placeholder -->
</closure-lazy-iframe>

<!-- starts open, loads immediately -->
<closure-lazy-iframe label="Map" src="https://maps.example.com/embed" expanded></closure-lazy-iframe>

<!-- POST-loaded report: params travel as form fields, not in the URL -->
<closure-lazy-iframe label="Annual report" src="/reports/annual"
                     post data-year="2026" data-scope="all"></closure-lazy-iframe>

<script>
  var panel = document.querySelector('closure-lazy-iframe');
  panel.addEventListener('lzi-loaded', function(e) {
    console.log('frame ready:', e.detail.src);
  });
  panel.expand();   // same as panel.setAttribute('expanded', '')
</script>
```

## CSS Variables

Consumed (with fallbacks):

| Variable | Default |
|---|---|
| `--lazy-iframe-height` | `320px` (body height when the host has none) |
| `--lazy-iframe-bg` | `#fff` (body background) |
| `--border`     | `#e5e7eb` |
| `--bg`         | `#f9fafb` |
| `--text`       | `#111827` |
| `--text-muted` | `#6b7280` |
| `--font`       | `sans-serif` |
| `--radius`     | `8px` |

## Behaviour

> **Note:** the `expanded` attribute is the single source of truth:
> `expand()` / `collapse()` / the header click only set or remove it and
> the attribute callback does the work (show/hide via `:host([expanded])`
> CSS, lazy load, events). Server-rendered markup can therefore open the
> panel by simply including the attribute.

> **Note:** the host is a flex column: when the container gives it a
> height, the body (and iframe) stretch to fill it; otherwise the body
> takes `--lazy-iframe-height`. The frame always fills the body 100%.

> **Note:** changing `src` after the iframe exists writes through and
> navigates the frame; changing it before first expand just updates
> what will be loaded. When loading goes through the form (fields
> present, or `post`), the write-through **re-submits** with the
> current `data-*` values; on POST, `unload()` + expand re-POSTs —
> inherent to POST navigation, as is the browser's confirm on a manual
> frame reload. The write-through is for a panel that loads the way it
> was declared: one opened without fields and given them later needs a
> `name` — see *How to use it*.

> **Note:** an initial `expanded` set in markup fires its `lzi-*` events
> during upgrade, before page scripts can typically listen — read the
> `expanded` / `loaded` properties instead of relying on those events.

---

# `<closure-dashboard>`

Dashboard shell: a fixed header (hamburger + linked title + free tool
area), a collapsible side navigation panel, and a client area that is
the only scroll container. One global control, declarative child tags:

```html
<closure-dashboard label="My App" logo-href="/">
  <dash-header>
    <clock-display small dot></clock-display>
  </dash-header>
  <dash-nav>
    <dash-nav-group label="Tracking">
      <dash-nav-item name="home" panel="home" selected>Home</dash-nav-item>
      <dash-nav-item name="reports" url="/dash/reports" panel="reports" badge="3">Reports</dash-nav-item>
    </dash-nav-group>
    <dash-nav-item name="about" url="/dash/about" lightbox>About</dash-nav-item>
    <dash-nav-item href="/help">Help</dash-nav-item>
    <hr>
    <form action="/search"><input name="q" placeholder="Search…"></form>
  </dash-nav>
  <dash-client>
    <p>Default region — shown when no panel item is selected.</p>
    <dash-panel name="home">…</dash-panel>
  </dash-client>
</closure-dashboard>
```

The layout is self-contained: the host is a flex column
(`--dash-height`, default `100dvh`), the header row never scrolls, and
`<dash-client>` scrolls on its own. No page CSS is ever needed; CSS
variables are optional restyling hooks.

**The closure machinery is opt-in, never required** (see the ladder
below): a dashboard of plain links, or of local panels, works with zero
`<target-closure>` involvement.

## Tags

| Tag | Role |
|---|---|
| `<closure-dashboard>` | the shell: layout, selection, fetch pipeline |
| `<dash-header>`       | free content, right-aligned in the fixed header |
| `<dash-nav>`          | the side panel: items, groups and free content (buttons, mini forms, `<hr>`…) |
| `<dash-nav-group>`    | titled, collapsible section of items (`label`, `collapsed`) |
| `<dash-nav-item>`     | a navigation entry (see modes below) |
| `<dash-client>`       | the client area; non-panel children form the *default region* |
| `<dash-panel>`        | named, state-preserving region of the client area |
| `<on-fetch-error>`    | declarative markup rendered into a failed, empty target — same vocabulary as the grid. As a direct child of a `<dash-panel>`: per-section error UI; as a direct child of `<dash-client>`: shell-wide. The panel-level one wins. Extracted at init, so a panel holding only its error template still counts as empty and fetches |

`<dash-header>`, `<dash-nav>`, `<dash-client>` and `<dash-panel>` are
plain declarative tags — the shell wires them; only
`<closure-dashboard>` is a custom element.

## `<closure-dashboard>` attributes

| Attribute | Description |
|---|---|
| `label="x"`      | app title in the header |
| `logo-src="x"`   | logo image rendered before the label (or alone, with no `label`); height via `--dash-logo-height` |
| `logo-href="x"`  | make the title (logo + label) a link |
| `closure-ui-flush="forced"` | added to a page already loaded, start as soon as the script that added it ends instead of in the next frame — needed in a view that may be hidden. Also read from any element that contains it; see *Helpers* |
| `title-align="center"` | center the title/logo in the bar (absolute centering — unaffected by the hamburger or the `<dash-header>` tools). Default: left, after the hamburger |
| `collapsed`      | boolean, reflected — side nav hidden. Toggled by the hamburger; the single source of truth |
| `closure="name"` | optional: name of the `<target-closure>` that receives default-region loads (default: first one found in the region) |

## `<dash-nav-item>` — navigation out and in

| Attribute | Description |
|---|---|
| `name="x"`   | identity for selection, `select(name)` and server directives |
| `href="x"`   | **out**: plain full navigation (GET) |
| `free`       | **out, form submit**: with `url`, the `<closure-btn free>` mode via the shared `closureFreeSubmit()` helper — the click builds a hidden form from the item's `data-*` (names prefixed by `section` when present), submits it and navigates to the response. Default method: **GET** (a nav item is navigation; fields → query string); write `post` for POST — `<dash-nav-item free post url="/logout">Sign out</dash-nav-item>`. `get`/`post`/`method=` as on `<closure-btn>` |
| `panel="x"`  | **in, no fetch**: show `<dash-panel name="x">`, hide the others; DOM state is preserved across switches |
| `url="x"`    | **in, fetch**: GET the url and render it — into the default region, or into the item's `panel` (first activation only; created if absent), or into `target`/`lightbox` below |
| `refresh`    | with `url`+`panel`: re-fetch on every activation, not just the first |
| `lazy`       | with `url`+`selected`: don't fetch on page load even if the target is empty — wait for the first real activation |
| `preload`    | with `url`+`panel`: the opposite of `lazy` — fetch at page load, in the background, into the still-hidden panel, so entering the section is instant |
| `target="sel"` | with `url`: render into the container matched by the CSS selector (looked up inside `<dash-client>` first, then document-wide) |
| `lightbox` / `lightbox="id"` | with `url`: show the response in a `<closure-lightbox>` (referenced by id, or a spawned throw-away one). Does **not** change the selection — it is an action, not a place |
| `selected`   | boolean, reflected — the active item |
| `badge="x"`  | counter/pill at the item's right edge (CSS-rendered) |
| `activate-on="event"` | activate this item whenever that `<signal-event>` name fires on `document` |
| `ct-role="x"` / `closure-template="x"` | **routed action mode** — the item inherits the `<closure-btn>` contract by duck typing: it switches place normally, then dispatches `btn-action` (itself as `detail.source`, exposing the standard `getBtnData()`) at the place's closure, which routes the POST through its `<closure-template>` and processes the response. The closure-native alternative to `url` — don't combine both on one item |
| `target-id="x"` | with `ct-role`: dispatch the `btn-action` at that element instead of the place's closure |
| `section="x"` / `data-*` | with `ct-role`: payload fields packaged by `getBtnData()`, exactly as on `<closure-btn>` |

Item content is light-DOM markup (text, an emoji/svg icon, `<b>`…).
Everything else inside `<dash-nav>` (buttons, forms, separators) is
rendered as free content: nav behavior applies only to items, and the
existing button/form machinery composes untouched:

- `<closure-btn free url="/x">` — the encapsulated POST form: click
  posts its `data-*` to the url (full navigation, "out").
- `<closure-btn ct-role="x" target-id="main">` — routed action "in":
  the `btn-action` is dispatched at a `<target-closure>` living in a
  panel/region, which posts through its template and processes the
  response there (directives, `<dashboard-response-item>`, signals).
- `<form closure="name">` — a mini form associated by name to a closure
  anywhere in the document; a plain `<form>` submits natively.

## Render targets and the opt-in ladder

Every rung is first-class; the next adds only what it names:

1. **Links only** (`href` items): classic multi-page app, zero JS semantics.
2. **Local panels** (`panel` items): everything travels in the initial
   page; switching preserves DOM state. Fully offline-capable.
3. **Fetch without closures** (`url` items): responses land via
   `innerHTML` in the default region / panel / `target` container.
4. **Closure mode**: if the receiving region, panel or container holds a
   `<target-closure>`, the response goes through `loadContent()` —
   templates, form association, dirty tracking and response directives
   come alive. Actions inside a panel scope to that panel's closure by
   plain nearest-closure association.

`url` **without** `panel` always re-fetches into the shared default
region. With `panel`, the fetch is lazy (first activation) and the
panel keeps its state; `refresh` re-fetches every time.

**When urls load** — a three-step eagerness scale, per item:

- **`preload`** (eager): fetched at page load, in the background, into
  its hidden panel. Requires `url`+`panel`.
- **default** (lazy): fetched on first activation. Exception: the
  initially `selected` item fetches at load when its target is empty
  (an auto-created panel) — a selected-but-empty landing would be
  useless. A panel (or the region) that carries server-rendered markup
  content counts as **loaded** and is not refetched, neither at load
  nor on first activation.
- **`lazy`** (explicit): suppresses even the selected-item exception —
  nothing loads until a real activation.

A `free` item is never fetched, `selected` or with `preload`: its `url`
is where its form goes, not content to render.

`refresh` is orthogonal and governs the **second and later**
activations: the first render (markup or first fetch) is fresh by
definition — `refresh` never causes a load-time refetch; it re-fetches
on every activation after that.

**Dirty protection:** an automatic (re)fetch never clobbers unsaved
edits. If the target's closure reports dirty state, the fetch is
skipped, the panel shows as-is (the edit lives), and `dash-dirty-skip`
fires — the app decides (ignore, confirm via `MsgConfirm`, or
`closure.cleanDirty('*')` + `select(name)` to force). The next
activation with a clean closure fetches normally.

An edit begun while the answer is on its way is kept too: when the
answer arrives the closure is looked at again and, if it is dirty, the
answer is not rendered and `dash-dirty-skip` fires.

**The last navigation wins:** two items that load into the same
container — the default region — picked one after the other leave the
content of the second one, whatever the order their answers arrive in.
The answer to a request that is no longer the last one of its container
is dropped, and so is its failure: no render, no event.

**Closure responses:** rendering through a closure means
`loadContent()`, which runs `ClosureResponse.process()` — a fetched
`<closure-response>` document (directives, sections, subscribed tags)
is executed, not dumped as markup. In closure-less targets (ladder
rung 3) the response is plain HTML by design.

**Fetch failure handling** — the same ladder of options as the rest of
the library, most specific wins:

1. **Event** (programmatic): `dash-fetch-error` is cancelable —
   `preventDefault()` takes over completely (toast, `MsgAlert`, retry
   logic…) and suppresses everything below.
2. **Declarative markup**: an `<on-fetch-error>` direct child of the
   `<dash-panel>` (per-section), else of `<dash-client>` (shell-wide) —
   same vocabulary as `<closure-data-grid>` — supplies the HTML
   rendered into the failed target.
3. **Built-in notice**: with neither of the above, a never-**loaded**
   target (an auto-created panel, a bare region) shows a muted
   retryable notice. "Loaded" is the durable state set once — markup
   content counts at init; a successful fetch sets it — so the failure
   decision never has to sniff the DOM.
4. **Console**: the error is also logged (unless the event was
   prevented).

In every path the failed target is **not** marked loaded, so the next
activation retries; and a target holding real content is never touched
— an item with `refresh` whose re-fetches fail keeps showing the last
good content (the failure surfaces via the event / console, not by
destroying state).

## Methods / properties

| Member | Description |
|---|---|
| `select(name)` | activate the item programmatically (same pipeline as a click) |
| `collapse()` / `expand()` / `toggle()` | side nav visibility (sets/removes `collapsed`) |
| `selected` (getter) | `name` of the active item, or `''` |

## Events

| Event | Bubbles | Cancelable | Detail |
|---|---|---|---|
| `dash-nav`    | no | yes | `{ name, url }` — before activation; `preventDefault()` blocks it |
| `dash-loaded` | no | no  | `{ name, url }` — a fetch was rendered |
| `dash-toggle` | no | no  | `{ collapsed }` |
| `dash-fetch-error` | no | yes | `{ url, error, message }` — network-level fetch failure; `preventDefault()` takes over (suppresses the declarative/built-in error rendering and the console fallback). See "Fetch failure handling" below |
| `dash-dirty-skip` | no | no | `{ name, url }` — a (re)fetch was skipped, or its answer was not rendered, because the target's closure is dirty (unsaved edits). Confirm + `cleanDirty()` + `select(name)` to force |

**Panel events**, fired on the `<dash-panel>` element itself so inner
content subscribes to its own ancestor without knowing names:

| Event | Detail |
|---|---|
| `panel-show`   | `{ name }` — the panel just became visible |
| `panel-hide`   | `{ name }` — the panel was switched away from |
| `panel-loaded` | `{ name, url }` — a `url`+`panel` fetch rendered into it |

## Signals (server → shell)

The shell listens on `document` for the well-known
`<signal-event name="dash-select" data-item="reports">` and runs the
full activation pipeline for that item. Additionally any item may
subscribe to a domain event via `activate-on="entry-created"` — the
server emits its domain signal without knowing item names; combined
with `refresh`, "dialog saved → section selected and fresh" is pure
markup. Listeners are armed at the deferred init (after
`DOMContentLoaded`), so signals arriving in server responses always
find them; a `<signal-event>` in the *initial static markup* may fire
too early to be heard.

## `<dashboard-response-item>` (subscribed closure tag)

When regions/panels hold closures, the shell subscribes this tag on
every closure it renders into — so any response can steer the shell:

| Attribute | Effect |
|---|---|
| `select="name"` | activate that item |
| `badge="name:value"` | set an item's badge (`value` empty ⇒ remove it) |
| `label="x"` | replace the header title |
| `type="collapse"` / `type="expand"` | drive the side nav |

## Example

See `examples/dashboard.html`. `url` items need the page served over
HTTP (`fetch` is blocked on `file://`); everything else works offline.

## CSS Variables

Premise: **CSS can be used, never needed.** Consumed (with fallbacks):
shared tokens `--border`, `--bg`, `--text`, `--text-muted`,
`--primary`, `--font`, `--radius`, plus:

| Variable | Default |
|---|---|
| `--dash-height`         | `100dvh` |
| `--dash-header-height`  | `48px` |
| `--dash-logo-height`    | `24px` |
| `--dash-nav-width`      | `220px` |
| `--dash-client-padding` | `16px` |
| `--dash-header-bg` / `--dash-nav-bg` | `var(--bg)` |
| `--dash-bg`             | `#fff` (host & client area background) |
| `--dash-selected-bg`    | `var(--primary)` |
| `--dash-selected-text`  | `#fff` |

## Behaviour

> **Note:** `collapsed` is the single source of truth for the side nav
> (like `expanded` on `<closure-lazy-iframe>`): the hamburger, the
> scrim and `collapse()`/`expand()` only set or remove the attribute.

> **Note:** below 880px (fixed breakpoint — CSS variables cannot drive
> media queries) the nav starts collapsed; expanded, it overlays the
> client area with a scrim, and picking an item auto-collapses it.

> **Note:** the shell moves `<dash-header>` into the header bar and
> wraps the non-panel children of `<dash-client>` in an internal
> default-region container at init (the same move-on-connect approach
> as `<closure-lightbox>`). Panels stay where they are.

> **Note:** panels and tabs compose — putting a `<closure-tab-bar>`
> inside a `<dash-panel>` is the expected pattern. The two mechanisms
> cannot collide: different tags (`dash-panel[active]` vs
> `closure-tab[active]`), tag-scoped CSS and distinct events
> (`panel-*` vs `tab-change`). Tabs initialize normally inside a hidden
> panel and keep their active tab across panel switches. The shell only
> manages `<dash-panel>` elements that are **direct children** of
> `<dash-client>` — nested or fragment-delivered lookalikes are content.

> **Note:** an HTTP error response (4xx/5xx) with a body is rendered
> like any other (matching `<target-closure>`); only network-level
> failures leave the DOM untouched and fire `dash-fetch-error`.

---

# `<closure-status-bar>`

Horizontal status bar that slots its children into a flex layout. Acts
as a colour preset host: each `type` value paints both the background
and border, and re-themes inner button defaults via `--form-btn-bg`.
The slotted children are typically `<label>`, `<status-msg>`,
`<status-part>`, `<status-kv>` and `<status-buttons>`.

Use it as a single themed strip to surface the **state of a workflow** — a result
message, a few key/value facts, and the actions that follow — kept visually
together via a `type` colour preset. It is purely presentational: it lays out and
themes whatever you slot into it (`<status-msg>`, `<status-kv>`, `<status-part>`,
`<status-buttons>`) but holds no state of its own; the content is driven from
outside, usually a closure response.

## Attributes

| Attribute | Description |
|---|---|
| `type="primary"` | indigo |
| `type="info"`    | sky-blue |
| `type="success"` | green |
| `type="warning"` | amber |
| `type="danger"`  | red |
| `type="gray"`    | medium grey |
| `type="white"`   | white background |
| `type="default"` | (no attr) light grey |

## Children

Composable from these elements (each its own custom element):

| Tag | Role |
|---|---|
| `<label>`         | bold leading title cell (right-bordered) |
| `<status-msg>`    | flexible message slot with light styling |
| `<status-part>`   | flexible cell with `flex` / `padding` / `wr` / `layout` controls |
| `<status-kv>`     | uppercase-key + value pair |
| `<status-buttons>`| auto-laying button group |

## Example

```html
<closure-status-bar type="success">
  <label>Payroll</label>
  <status-msg>Posted 142 payslips</status-msg>
  <status-kv key="run">2026-05-02 17:21</status-kv>
  <status-buttons>
    <closure-btn ct-role="undo" class="small">Undo</closure-btn>
    <closure-btn ct-role="export" class="small">Export</closure-btn>
  </status-buttons>
</closure-status-bar>
```

## CSS Variables

Consumed (host-level):

| Variable | Default |
|---|---|
| `--text`   | `#111827` |
| `--border` | `#e5e7eb` |

Re-themed automatically by `type=...` attributes (background, border,
`--form-btn-bg`).

## Behaviour

> **Note:** the host uses `display: flex` with `align-items: stretch`,
> so each child fills the bar's full height. `<status-buttons>` and
> `<status-part>` propagate this height to their grandchildren via
> `--form-btn-height: 100%`.

> **Note:** styling for direct slotted `<label>` and `<status-msg>`
> children is injected once into the document head (id
> `closure-status-bar-label-style`) so it can target light-DOM elements
> outside the shadow root.

---

# `<status-msg>`

Message slot for `<closure-status-bar>`. Uses `display: contents` so it
contributes no box of its own — its children inherit the parent bar's
flex slot. Adds gentle shadow-DOM styling to slotted `<ul>`, `<ol>` and
`<p>` so multi-line messages stay readable inside the bar.

Use it to drop **prose or a list** — a sentence, a `<ul>` of validation errors —
into a status bar and keep it readable, without it grabbing its own flex cell. It
is a styling wrapper only — no controls, no state; for labelled facts use
`<status-kv>`, for buttons use `<status-buttons>`.

No attributes, no methods, no events.

## Example

```html
<closure-status-bar type="info">
  <label>Tip</label>
  <status-msg>
    <p>Press <kbd>Ctrl</kbd>+<kbd>S</kbd> to save.</p>
  </status-msg>
</closure-status-bar>
```

---

# `<status-part>`

Flexible cell inside `<closure-status-bar>`. Useful for arbitrary content
that doesn't fit `<status-msg>`, `<status-kv>` or `<status-buttons>`.
Inherits the bar's height and exposes layout presets.

Use it as the **catch-all cell** of a status bar for content that doesn't fit the
purpose-built `<status-msg>` / `<status-kv>` / `<status-buttons>` — a small custom
layout, stacked figures, an inline widget. It is a layout container only: it
sizes and arranges what you put in it but holds no state and adds no behaviour.

## Attributes

| Attribute | Description |
|---|---|
| `flex="N"`             | flex grow factor (inline style) |
| `padding="x"`          | inline padding override |
| `wr="min,max"`         | width range (see [Helpers / `applyWidthRange`](#helpers)) |
| `border`               | right-border separator |
| `center`               | center the contents horizontally |
| `right`                | right-align the contents |
| `layout="stack"`       | column flex (label above value, etc.) |
| `layout="grid"`        | 2-column grid (e.g. label / value pairs) |
| `layout="flow"`        | wrap children; orphan-stretch via `stretch-priority` |
| `layout="text"`        | block layout, scrollable, for free prose |

Inside `layout="flow"`, any child with `stretch-priority="N"` may grow
to fill the trailing gap on the last row (lower N = stretches first).

## Example

```html
<status-part layout="grid">
  <small>Started</small><strong>09:00</strong>
  <small>Ended</small><strong>17:00</strong>
</status-part>

<status-part layout="flow">
  <span>tag-1</span>
  <span>tag-2</span>
  <span stretch-priority="0">filler tag</span>
</status-part>
```

## Behaviour

> **Note:** `layout="flow"` installs a `ResizeObserver`. On every resize
> it measures the children, identifies orphans on the last row (rows with
> fewer items than the row above) and stretches the orphan with the
> lowest `stretch-priority` to consume the trailing space. Items without
> the attribute are never stretched.

> **Note:** `wr` resolves through the shared `applyWidthRange()` helper
> in `closure_helper_functions.js` — same semantics as in `<status-kv>`
> and `<status-buttons>`.

---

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

# `<status-kv>`

Key / value pair for `<closure-status-bar>`. The key is rendered as an
uppercase, muted, fixed-width label; the value as the bar's normal text.
The original inner HTML of the host becomes the value content on connect.

Use it for a **single labelled fact** in a status bar — a timestamp, a count, an
id — where the label/value pairing should be styled consistently. It is
display-only: no editing, no interactivity; for actions use `<status-buttons>`,
for free-form content use `<status-part>`.

## Attributes

| Attribute | Description |
|---|---|
| `key="x"`      | uppercase muted label on the left |
| `prefix="x"`  | fixed text before the value |
| `suffix="x"`  | fixed text after the value |
| `wr="min,max"` | width range (see [Helpers / `applyWidthRange`](#helpers)) |

## Properties

| Property | Description |
|---|---|
| `.value` (get/set) | text content of the value span |

## Example

```html
<status-kv key="user">jdoe</status-kv>
<status-kv key="run">2026-05-02 17:21</status-kv>
<status-kv key="D" prefix="range " suffix=" days">14</status-kv>

<script>
  document.querySelector('status-kv[key="user"]').value = 'admin';
</script>
```

## CSS Variables

| Variable | Default |
|---|---|
| `--text-muted` | `#6b7280` |
| `--text`       | `#111827` |
| `--border`     | `#e5e7eb` |

## Behaviour

> **Note:** on connect the content of the host is **moved** into a
> `.kv-value` span (inside `.kv-val`, between the prefix and the suffix).
> Its nodes are moved, not written again: a control keeps what was typed
> in it, and a listener or a component inside goes on being the same one.
> Subsequent writes to the host's `innerHTML` would overwrite both the key
> and value spans — use `.value` (or `querySelector('.kv-value').innerHTML`)
> to update.

---

# `<closure-filter-bar>`

Configurable filter UI: a chip strip showing the active values, a
"Filter" button that opens a `<closure-lightbox>` with the form, and an
optional list of one-click presets. Dispatches `filter-change` on the
configured target so a paired `<closure-data-grid>` (or any consumer)
can refetch.

Use it to give a grid or list a compact filter UI without scattering form
controls across the page: the form lives in a modal behind a single button, and
a chip strip keeps the active filters visible. It does not fetch or filter
anything itself — it only emits `filter-change` with the current values; you wire
that to a `<closure-data-grid>` (or your own fetch) to actually reload.

## Attributes

| Attribute | Description |
|---|---|
| `target="id"`     | element to receive `filter-change` (default: self) |
| `icon="x"`        | trigger button icon (default `🔍`) |
| `label="x"`       | trigger button label (default `Filter`) |
| `dialog-title="x"`| lightbox header text |
| `cancel-label="x"`| cancel button text (default `Cancel`) |
| `apply-label="x"` | apply button text (default `Apply`) |

## Children

### `<filter-field>`

| Attribute | Description |
|---|---|
| `name="x"`         | field key in the values object |
| `label="x"`        | display label |
| `type="select"`    | dropdown (default) |
| `type="checkbox"`  | checkbox |
| `type="text"`      | free text input |
| `options="a,b,c"`  | inline options for `select` |
| `map-data-id="id"` | populate options from a `<data-map>` (map-item: `value` / `label`) |
| `no-all`           | take the "All" option out of the list of a `select`, and nothing more: the field can still have nothing applied — see *Behaviour* |
| `placeholder="x"`  | placeholder for `type="text"` inputs (default `Search…`) |
| `default="x"`      | the value the field has applied from the start: its chip shows it, and the grid the bar points at starts with it — see *Behaviour*. A programmatic `setValues()` replaces it |

### `<filter-preset>`

| Attribute | Description |
|---|---|
| `label="x"`         | preset chip label |
| `data-<field>="v"`  | values to apply when the preset is selected |
| `clear`             | preset that empties every field: nothing is left applied, and a `default` is not put back |

### `<filter-set-value-btn>`

Small button rendered below the targeted filter field. It writes a value
into that input only; it does not apply the filter or close the
lightbox.

| Attribute | Description |
|---|---|
| `target="field"` | filter field name to update |
| `label="x"`      | button text |
| `value="v"`      | value written to the field |

## Events

| Event | Bubbles | Detail |
|---|---|---|
| `filter-change` | no | `{ field: value, … }` — a `type="checkbox"` (multi-select) field is an **array** of selected values, an empty one when none is selected; `select` / `text` fields are strings. (Arrays avoid the "comma = multi-select" ambiguity, so text values may contain commas.) |

Fired on the configured target after Apply or after the user removes a
chip.

## Properties / Methods

| Member | Description |
|---|---|
| `.values` (get) | current filter values, normalised the same way as the `filter-change` detail (a `type="checkbox"` field is always an **array**, others are strings) |
| `setValues(obj)`| programmatic update; refreshes chips and dispatches `filter-change` |

## Example

```html
<closure-filter-bar target="users-grid" dialog-title="Filter users">
  <filter-field name="status" label="Status"
                options="active,disabled,pending"></filter-field>
  <filter-field name="role"   label="Role"
                map-data-id="role-map"></filter-field>
  <filter-field name="search" label="Search"  type="text"></filter-field>
  <filter-set-value-btn target="search" label="Today" value="today"></filter-set-value-btn>

  <filter-preset label="Only active" data-status="active"></filter-preset>
  <filter-preset label="Reset" clear></filter-preset>
</closure-filter-bar>
```

## CSS Variables

| Variable | Default |
|---|---|
| `--border`        | `#e5e7eb` |
| `--primary`       | `#4f46e5` |
| `--primary-light` | `#e0e7ff` |
| `--red`           | `#dc2626` |
| `--text-muted`    | `#6b7280` |
| `--font`          | `sans-serif` |

## Behaviour

> **Note:** the bar is rendered with `display: contents` — it adds the
> chip strip + trigger button as siblings in the parent layout.
> Dropping it inside a `<status-msg>` slot uses a slightly different
> stylesheet (no padding / borders) so it integrates cleanly with a
> `<closure-status-bar>`.

> **Note:** the lightbox is appended to `<body>`, **not** kept as a
> child of the filter-bar. This avoids style leakage but means the
> filter-bar must remain in the document for the lightbox to reach it.

> **Note:** when both `options` and `map-data-id` are set, the data-map
> wins; the inline list is only used as fallback.

> **Note:** the dialog always opens with the filter that is applied — the
> one the chips show. What is written in it and then left with Cancel, Esc
> or the × is dropped.

> **Note:** Enter in a text field of the dialog applies the filter, as the
> Apply button does.

> **Note — `no-all`.** It takes the "All" option out of the list and
> nothing more: the field can still have nothing applied. The dialog then
> shows it with no option chosen, and Apply applies nothing to it. Once an
> option is applied, the way back to nothing is the × of its chip or a
> `clear` preset: the dialog offers no "All" to choose.

> **Note — the filter a grid starts with.** A grid starts with the filter
> that is applied in the bar that points at it (`target`): the `default` of
> its fields in a bar that is new, or what was applied in it last — what
> the chips show. So a `default` filters from the first load, and a new
> grid put in the place of another one starts with the filter the bar has.
> It holds however the page loads, and whichever of the two is written
> first.
>
> ```html
> <closure-filter-bar target="orders">
>   <filter-field name="status" label="Status" options="open,served,paid" default="open"></filter-field>
> </closure-filter-bar>
>
> <closure-data-grid id="orders" page-size="10">
>   <grid-col name="number" label="Order"></grid-col>
>   <query-definition url="/orders/page">
>     <query-param name="status" bind="filter.status"></query-param>
>   </query-definition>
> </closure-data-grid>
> ```
>
> The bar shows the chip *Status: open*, and the first request of the grid
> carries `status=open`.
>
> Who filters is said by the `filter` attribute of the grid. Where the
> server does — `fetch`, `navigate` — the first request of the grid
> carries the `filter.<field>` fields. Where the grid does — `local` — its
> first paint has only the rows the filter leaves. Nothing else happens at
> the start, in any of them: the bar dispatches no `filter-change` and the
> grid does not navigate.
>
> The grid looks at its bar when it starts, and only then. A bar that
> comes to the page after its grid has started shows its `default` in a
> chip, and the grid goes on with no filter until the bar dispatches a
> `filter-change`: Apply, the × of a chip, a preset, `setValues()`.

---

# `<closure-data-grid>`

Paginated data table that can take its rows from inline markup or from
a dynamic fetch. Renders a header, a scrollable body and pagination
controls. It has one current row and tells about it with two events,
`row-focus` and `row-select`, so consumers like `<closure-row-viewer>`
can follow either.

Use it whenever a server (or inline markup) owns a list and the page just needs
to **show, page and act on it**. The grid is display + interaction, not state:
it renders the rows it is given and emits `row-select` / `row-focus` for the
rest of the page to react to — the canonical pairing is a grid driving a
`<closure-row-viewer>` (master → detail), optionally fed by a `<filter-bar>`
through its `<query-param>`s. Inline mode suits data already on the page; dynamic
mode (`<query-definition>`) hands paging and filtering to the server.

It is **not** an editable spreadsheet: cells are not inputs and rows are not
mutated in place — row actions (`type="actions"`) fire closure directives or
templates, so every change round-trips through the server like the rest of the
library.

## Data sources

| Source | How |
|---|---|
| **Inline**  | `<g-row><g-col name="…">value</g-col></g-row>` children supply the rows |
| **Dynamic** | a `<query-definition url="…">` child (with optional `<query-param>` mappings) declares the request; refresh on demand |
| **Static**  | a `<query-definition>` and the `static` attribute: the grid asks for all its rows in one request, and then pages and filters them by itself — see *Static: all the rows in one request* |

Dynamic requests expect JSON by default. Set `response="g-row"` on
`<query-definition>` when the server returns `<g-row>` fragments. What
the grid sends and what it expects back is in *Dynamic mode: the request
and the answer*.

## Children (configuration)

| Tag | Purpose |
|---|---|
| `<grid-col>`        | column definition (`name`, `label`, `width`, `align`, `fill`, `type`, `map-data-id`) |
| `<grid-card>`       | the markup of one row: every row is painted as that card instead of as cells — see *Card rows* |
| `<grid-col-pk>`     | the definition of the key of a row: the name of the field, or of the fields separated by commas, that identify it (`<grid-col-pk>id</grid-col-pk>`). A field needs no column to be named. It is a declaration only: today the grid does nothing with it |
| `<grid-key>`        | a keyboard shortcut that acts on the selected row — see *Keyboard shortcuts*. It is not the key of a row: that is `<grid-col-pk>` |
| `<grid-footer-buttons>` | extra buttons in the pagination footer (`side="left|center|right"`) |
| `<grid-layout>`     | declarative container: hoists `page-size`, `min-rows`, `max-rows`, `scroll` onto the grid (child value wins over the host attribute) |
| `<query-definition>`| where the grid asks for its rows: page by page or, in a grid with `static`, all of them in one request |
| `<query-param>`     | maps an external value (filter, etc.) into a query parameter |
| `<on-no-results>`   | markup rendered when the result set is empty |
| `<on-fetch-error>`  | markup rendered when the rows cannot be had: the request fails, the server answers with an HTTP status of error, or the answer carries `error` — see *Behaviour* |

(See [child elements](#closure-data-grid-children) below for details.)

## Dynamic mode: the request and the answer

A grid with a `<query-definition>` asks a server for its rows, one page at
a time: when it starts, when the user goes to another page, when its filter
changes, at every `refresh()` and, with `page-size="auto"`, when a change of
the size of the window changes the number of rows that fit. With `static` it
asks for all of them in one request — see *Static: all the rows in one
request*.

### The request

| On `<query-definition>` | Description |
|---|---|
| `url="x"`      | where the request goes |
| `method="x"`   | `POST` (default) or `GET` |
| `response="x"` | the format of the answer: `json` (default) or `g-row` |
| `name="single-row"` | makes it the query that asks for one row — see *Refreshing one row from the server*. With any other name, or none, it is the query for pages |
| `target="x"`   | with `filter="navigate"`: the window the navigation opens in (default: this one) |

Each `<query-param>` inside it is one field of the request:

| On `<query-param>` | Description |
|---|---|
| `name="x"`  | the name of the field |
| `value="x"` | a fixed value |
| `bind="x"`  | a value the grid works out when it sends the request, from the list below. Looked at only when there is no `value` |

| `bind` | Value |
|---|---|
| `grid.offset`    | the absolute index of the first row of the page asked for: `0`, then the page size, twice the page size… |
| `grid.limit`     | the page size: how many rows to send |
| `grid.page`      | the number of the page asked for, from `1` |
| `grid.page_size` | the page size, the same as `grid.limit` |
| `grid.goto_id`   | the `goto` of `refresh({ goto })`. It goes with that request only |
| `filter.<field>` | the value of that field of the filter — the one a `<closure-filter-bar>` applies, or the `detail-key` of a detail grid. A list of several values goes separated by commas |
| `row.<field>`    | in the `single-row` query: that field of the row asked for |
| `master.row.<field>` | that field of the current row of the master grid (`detail-of`) |
| `<gridId>.row.<field>` | that field of the current row of the grid with that id |

A field with no value — a filter with nothing in it, a row that lacks the
field, no `goto` — is not sent. With `GET` the fields go in the query
string, added to the one the url already has; with no field to send, the
url goes as it is written. With any other method the fields go in the body,
as `application/x-www-form-urlencoded`.

### The answer, as JSON

```json
{
  "result": { "total": 57, "offset": 20, "select_index": 3 },
  "data": [
    { "id": 21, "username": "basil" },
    { "id": 22, "username": "sage" }
  ]
}
```

| Member | Description |
|---|---|
| `data` | the rows of the page: one object per row, a member per field. Missing: no rows |
| `result.total` | how many rows there are in all, with the filter applied: the grid counts its pages from it. Missing, or `0`: the number of rows of `data`, which makes a single page |
| `result.offset` | the absolute index of the first row of `data`. The grid takes its page from it, so the server can answer with another page than the one asked for — the one that holds the row of a `goto`. Missing: the page the grid asked for |
| `result.select_index` | the row of `data` to make the current one, from `0`. Missing, or negative: the one the grid takes by itself — the first one after `refresh()` or a filter |
| `result.eof` | read, and nothing is done with it today: the pages are counted from `total` |
| `result.remove` | in the answer of the `single-row` query: the row leaves the list — see *Refreshing one row from the server* |
| `error` | a text: the rows could not be had. It is shown in the place of the rows, unless there is an `<on-fetch-error>` |

An HTTP status of error is an error too, whatever the body: its text is the
`error` of a JSON body, or `HTTP 500`. See *when the rows cannot be had* in
*Behaviour*.

### The answer, as `<g-row>` markup

With `response="g-row"` the answer is the rows, written as in an inline
grid, and a `<query-result>` next to them carries what `result` carries in
JSON:

```html
<query-result total="57" offset="20" select-index="3"></query-result>
<g-row><g-col name="id">21</g-col><g-col name="username">basil</g-col></g-row>
<g-row><g-col name="id">22</g-col><g-col name="username">sage</g-col></g-row>
```

| On `<query-result>` | Is |
|---|---|
| `total`, `offset` | `result.total`, `result.offset` |
| `select-index`    | `result.select_index` |
| `eof`, `remove`   | `result.eof`, `result.remove`: true when the attribute is there, unless its value is `false` |

This format has no place for `error`: an error is told with the HTTP
status.

### The `filter` attribute

It says who filters, and so what the grid does when its filter changes —
the `filter-change` of a `<closure-filter-bar>`, or another row of its
master:

| `filter` | Effect |
|---|---|
| `fetch`    | the server filters: the grid asks again, from the first page, with the new values in the `filter.<field>` fields. A `static` grid asks for all its rows again. The default of a grid with a `<query-definition>` and no `static` |
| `local`    | the grid filters the rows it has; nothing is asked. It is for a grid that has all its rows: written in the page, or `static`. The default of a grid with no `<query-definition>`, and of a `static` one |
| `navigate` | the server filters: the grid sends the fields of the query to its `url` as a form, and the browser goes to the answer, in the window of `target` |

With `local` the grid compares each field of the filter with the field of
the same name of the row: the row stays when the two are equal or, for a
filter field with several values, when its field is one of them. So a field
of the filter that the rows do not have leaves no row. A filter field named
`q` is the exception: it is not compared with a field of the row. Its text
is looked for in every field of the row, with a column or without one, and
the row stays when one of them contains it, upper and lower case taken as
the same.

With `fetch` and `navigate` the query has to send the fields of the filter
(`filter.<field>`): the grid paints the rows the server answers with.

A grid **starts** with the filter that is applied in the bar that points at
it — the `default` of its fields, or what was applied in it last — if that
bar is in the page when the grid starts. Nothing changes then, so nothing
of the table above happens: no `filter-change` is dispatched and the grid
does not navigate. The filter is in the first load:

| `filter` | At the start |
|---|---|
| `fetch`, `navigate` | the server filters: the first request of the grid carries the `filter.<field>` fields |
| `local`    | the grid filters: its first paint has only the rows the filter leaves, and the first `row-select` and `row-focus` are for the first of them. A `static` grid asks for all its rows, with no `filter.<field>` field, and filters them when they come |

A grid with `filter="navigate"` asks for its first page as any grid with a
`<query-definition>` does: what navigates is a change of the filter. A bar
that comes to the page after the grid has started is not looked at — see
*the filter a grid starts with* in `<closure-filter-bar>`.

## Static: all the rows in one request

A grid with a `<query-definition>` and the `static` attribute asks for
**all its rows in one request**, and from there on it behaves as a grid
with its rows written in the page: it pages, filters and moves the current
row by itself.

```html
<closure-data-grid id="orders" page-size="10" static>
  <grid-col name="number" label="Order"></grid-col>
  <grid-col name="status" label="Status"></grid-col>
  <query-definition url="/orders/all"></query-definition>
</closure-data-grid>
```

The grid posts to `/orders/all` when it starts, and shows the first ten of
the orders that come. The page buttons, the keyboard and the mouse wheel
show the other pages with no request.

**When it asks.** When it starts, at every `refresh()`, and when the user
comes back to the window after an action marked `return-refresh="all"`.
Each time it asks for all its rows. `refresh()` goes back to the first
row; the way back stays on the page and the position the user was on. A
`static` detail asks when its master gives it a row — see *Master/detail*.

**What the request carries.** The fields of the `<query-definition>`, as
in *Dynamic mode*: the fixed `value`s, `master.row.<field>` in a detail,
and `grid.goto_id` in the request of a `refresh({ goto })`. `grid.offset`,
`grid.limit`, `grid.page` and `grid.page_size` are for a query that asks
for pages: a `static` grid has no use for them. The `filter.<field>`
fields go only where the server filters — see below.

**What counts of the answer.** Its rows — `data`, or the `<g-row>` of a
`response="g-row"` answer — and an `error`. The answer has to bring **all
the rows**: the grid counts its pages from them. `result` is not looked at
(`total`, `offset`, `select_index`), so the grid starts on its first row,
and `refresh({ goto })` sends the `goto` and does not move the row. An
`error`, or an HTTP status of error, is what it is in any grid — see *when
the rows cannot be had* in *Behaviour*.

**Who filters** is said by the `filter` attribute, as in any grid:

| `filter` | In a `static` grid |
|---|---|
| `local` (the default) | the grid filters. No request for the rows carries a `filter.<field>` field, also when the query names one, and the grid filters the rows that come. A change of the filter asks for nothing |
| `fetch`, `navigate` | the server filters. The requests carry the `filter.<field>` fields of the query, and the grid paints the rows that come without filtering them. With `fetch`, a change of the filter asks for all the rows again, from the first page |

The `single-row` query carries its `filter.<field>` fields in every case:
it is how the server is told what the grid shows — see *A row changed in
place stays in the list*.

`static` with no `<query-definition>` changes nothing: the rows are those
written in the page.

## Sizing attributes

| Attribute | Description |
|---|---|
| `page-size="auto"` | sizes the grid to the available viewport height and derives row count from that height |
| `scroll="window\|continuous"` | scroll disposition (see note below); inferred when omitted |
| `fill-reserve="N"` | with `page-size="auto"`, reserve `N` pixels below the grid |
| `fill-reserve="selector"` | reserve the live height of the matched element and relayout when it resizes |
| `fill-stop="selector"` | stop the grid at the matched element's top edge and relayout when it resizes |

When `fill-reserve="N"` is used and the next sibling is a
`<closure-row-viewer>`, `N` is treated as a minimum and the viewer's live
height is also measured.

## Keyboard attributes

| Attribute | Description |
|---|---|
| `select-on="keyup\|keydown"` | when the keyboard says `row-select`. `keyup` (default): once, when the key is released. `keydown`: at each row the key moves to, while it is down — see *Selection vs focus* |
| `key-hold="stop\|page"` | what a key kept down does when it reaches the edge of a page in a dynamic grid. `stop` (default): it stops there — while a key is kept down the grid asks the server for nothing. `page`: it goes on to the next page, one page at a time — see *A key kept down at the edge of a page* |

A value that is none of these counts as the default.

## Master/detail

| Attribute | Description |
|---|---|
| `detail-of="gridId"` | apply a filter from the selected row of another grid |
| `detail-event="row-select"` | master event that triggers refresh (`row-select` by default). With the keyboard `row-select` comes when the key is released, so a detail that asks a server asks once, for the row the key ends on. `row-focus` comes for every row the key goes through: for a detail that asks nobody — see *Selection vs focus* |
| `detail-rows="field.path"` | use an array already embedded in the selected master row instead of fetching |
| `detail-key="field"` | child filter field written from the selected master row |
| `detail-master-key="field"` | master row field to read; defaults to `detail-key` |

For separated requests, the master selection writes a filter in the
child. The child fetches exactly like any other `filter="fetch"` grid:

```html
<closure-data-grid id="lines"
                   detail-of="orders"
                   detail-key="order_id"
                   detail-master-key="id"
                   filter="fetch">
  <query-definition url="/orders/lines/page" method="POST">
    <query-param name="order_id" bind="filter.order_id"></query-param>
  </query-definition>
</closure-data-grid>
```

If the server returns row markup instead of JSON:

```html
<query-definition url="/orders/lines/page" method="POST" response="g-row">
```

For bundled data, omit the query and point `detail-rows` at the array in
the selected row:

```html
<closure-data-grid id="lines" detail-of="orders" detail-rows="lines">
</closure-data-grid>
```

With `response="g-row"`, bundled child rows are represented with
`<g-detail>` inside the master row:

```html
<g-row>
  <g-col name="id">7</g-col>
  <g-col name="number">1007</g-col>
  <g-detail name="lines">
    <g-row>
      <g-col name="id">71</g-col>
      <g-col name="product">Tomato soup</g-col>
    </g-row>
  </g-detail>
</g-row>
```

For rows written in the page, in one flat list, use the same relation key.
The child applies the filter locally:

```html
<closure-data-grid id="lines"
                   detail-of="orders"
                   detail-key="order_id"
                   detail-master-key="id">
  <g-row>
    <g-col name="order_id">7</g-col>
    <g-col name="product">Tomato soup</g-col>
  </g-row>
</closure-data-grid>
```

A detail can ask for that flat list instead of having it written: give it
`static` and a `<query-definition>`. It asks for **all its rows once** —
those of every row of the master — at the first row its master gives it,
and from then on it filters them by the key at each row of the master,
asking for nothing:

```html
<closure-data-grid id="lines" static
                   detail-of="orders"
                   detail-key="order_id"
                   detail-master-key="id">
  <grid-col name="product" label="Product"></grid-col>
  <query-definition url="/orders/lines"></query-definition>
</closure-data-grid>
```

The detail posts to `/orders/lines` once, and at each order shows the
lines whose `order_id` is the `id` of that order. `refresh()` asks for
them again. If they cannot be had, the next row of the master asks again.

Without `detail-key`, a `static` detail whose query reads the row of the
master (`master.row.<field>`) asks at each row of the master, for all the
rows of that one.

A detail shows nothing and asks for nothing while its master gives it
nothing: the master is not in the page, it has no current row or, with
`detail-key`, its row has no value in the master field (missing, `null` or
empty). It has then no rows and no current row, and says so once
(`row-select` and `row-focus` with `row: null`). A filter it is given
meanwhile is kept and applied when the master has a row again; `refresh()`
does nothing until then. A `static` detail with a `detail-key` keeps the
rows it asked for: when its master has a row again it filters them, and
asks for nothing.

When the row of the master is refreshed in place (`row-update`: its
`refreshRow()` or `updateRow()`, the `refresh-row` event,
`return-refresh="row"`, `mode="refresh-row"`) the detail reads it again and
stays on the page and the position it was on; a detail that asks a server
at each row of its master asks again: for that page or, when it is
`static`, for all its rows. A page that is no longer there is the last one
there is, and a position that is no longer there the last row of the page.
When the master goes to another row, the detail starts on its first page,
first row.

The master is named by its id, and the detail follows whatever grid has
that id: one that comes to the page after the detail, or a new one put in
the place of the first.

## Selection vs focus

A grid has **one current row**: the row painted as selected, the one
`.selectedRow` returns, and the one a shortcut or a footer button acts on.
A click and the keyboard both move it, at once. Two events tell the page
about it, both with `detail: { row, index }`:

| Event | Says |
|---|---|
| `row-focus`  | the current row is another one |
| `row-select` | the current row was chosen: the user stopped on it |

| Action | Events |
|---|---|
| Click / tap on a row | `row-select`, and `row-focus` when the row is another one |
| Arrow Up / Down, Page Up / Page Down, Ctrl+Home / Ctrl+End | while the key is down, `row-focus` for each row it moves to; when it is released, one `row-select` with the row it ended on |
| Enter | nothing by itself: it is free for a `<grid-key>` — see *Keyboard shortcuts* |

So a tap of an arrow says `row-focus` when the key goes down and
`row-select` when it comes up, and a key kept down goes through the rows
saying `row-focus` for each one and `row-select` once, at the end. A key
that moved nothing — Arrow Up on the first row — says nothing.

**Which one to follow.** Whoever asks a server for something follows
`row-select`: it comes once, for the row the user stops on. A detail grid
does so by default (`detail-event`). Whoever only paints what it already
has can follow `row-focus` and keep up with the key: a
`<closure-row-viewer>` follows both, so it shows each row the key goes
through.

The `row-select` the keyboard owes for a key that is still down is also
said, without waiting for the key, when the focus leaves the grid or the
window loses it, and before a shortcut or a footer button acts on the row:
whoever follows `row-select` knows the row before the action uses it. A
click says its own, and then nothing is owed.

Whatever puts a row there without the keyboard — the first paint,
`refresh()`, a filter, the page buttons of the footer, the mouse wheel —
says `row-select` at once and, when the row is another one, `row-focus`,
as a click does. The first row a grid paints is another one: there was
none before it.

Going to another page emits `row-focus` with the row that takes the focus
there, also when it sits in the same place of the page as the row before.
Other data in the same place is another row too: when a filter or
`refresh()` leaves another row where the current one was, `row-focus`
comes with it. A dynamic grid gets its rows anew with every answer, so
there every answer is other data, also when the record is the same one.
`updateRow()` and `refreshRow()` change a row in place: they say
`row-update`, not `row-focus`. Selecting again the row that has the focus
emits no `row-focus`.

What a grid says while it is out of the page, nobody in the page hears. So
a grid that comes back to the page with another current row than the one
it left with says `row-select` and `row-focus` for it — with `row: null`
when it comes back with none. One that comes back with the same row says
nothing, unless the data of that row changed in place meanwhile: then it
says `row-update`.

`select-on="keydown"` is the special case: the keyboard says `row-select`
at each row the key moves to, while it is down (and then `row-focus`), and
nothing when it is released. It is for a page that needs `row-select` for
every row the key goes through. The default, `select-on="keyup"`, is the
one to keep where `row-select` asks a server: with `keydown`, a key kept
down asks once per row.

> **Note — with the focus in a field, the keyboard is the field's.** A row
> can hold fields — a `<textarea>`, an `<input>`, a `<select>` in a
> `<grid-card>`. While the focus is in one of them the grid does not act on
> the keyboard: the arrows, Page Up / Page Down and Ctrl+Home / Ctrl+End
> serve the field, and the keys of a `<grid-key>` are not run, so they can be
> typed. Tab takes the focus out of the field, and the arrows move the row
> again. A field is an `<input>` of any type, a `<textarea>`, a `<select>`,
> an element with editable content, a `<closure-select>` and a
> `<credential-pwd>`. With the focus on a button, on a `<closure-btn>` or on
> the grid itself, the keyboard moves the rows as always.
>
> A key that an element of the row already took is not the grid's either:
> the grid does not act on a `keydown` whose default was prevented. That is
> how a `<fingerprint-hands>` keeps its arrows, a `<closure-btn>` its Enter
> and space, and an open `<closure-btn menu>` its arrows, Enter and Escape —
> and how any component of the page can keep a key: by calling
> `preventDefault()` on it. In a card, Enter on a `<button>`, a link or a
> `<summary>`, and space on a `<button>` or a `<summary>`, press that
> element instead of running a `<grid-key>`. A grid inside a row of another
> one has its own keyboard: with the focus in it, the outer grid does not
> act.

### A key kept down at the edge of a page

Where the grid has all its rows — written in the page, or asked for in one
request (`static`) — a key kept down goes on to the next page by itself. In
a dynamic grid the next page has to be asked for:

| On the last row of the page | Effect |
|---|---|
| a new press of the key | asks for the next page |
| the key kept down, `key-hold="stop"` (default) | stops there: **while a key is kept down the grid asks the server for nothing**. Release the key and press it again to go on |
| the key kept down, `key-hold="page"` | goes on, one page at a time: it asks for the next page, asks for no other one while that page is on its way, and goes on from it when it comes |

The same holds going up from the first row, and for Page Up / Page Down: a
new press asks for its page, and the key kept down follows `key-hold`.
Ctrl+Home and Ctrl+End act on a new press only: kept down they do nothing
more, in any grid and whatever `key-hold` says — the first press went
there, and there is nowhere left to go. `key-hold` is independent of
`select-on`.

The `row-select` of a page the keyboard asked for comes when the key is
released, if it is still down when the page is painted; otherwise, when
the page is painted.

With `page-size="auto"`, a change of the size of the window that comes with
a navigation key down asks for nothing either: the page it calls for is
asked for when the key is released, after the `row-select` the keyboard
owes.

A page with no rows — the server gave none, or they could not be had — has
no row for a key to move to. There the keys do what the page buttons of
the footer do: Arrow Up and Page Up ask for the previous page, Arrow Down
and Page Down for the next one, Ctrl+Home for the first and Ctrl+End for
the last, where there is such a page; kept down, they follow the rules
above. So the keyboard can leave a page that failed.

## Keyboard shortcuts

A `<grid-key>` is a **keyboard shortcut**: a key that, pressed while the
focus is in the grid, does something with the selected row. It is not the
key of a row — it names keys of the keyboard, not fields; the key of a row
is declared with `<grid-col-pk>`.

```html
<closure-data-grid id="users" page-size="10">
  <grid-col name="username" label="User"></grid-col>

  <grid-key key="Enter,dblclick" mode="dialog" url="/admin/users/view" bind="id"></grid-key>
  <grid-key key="ctrl+e" url="/admin/users/edit" bind="id" data-from="list"></grid-key>
  <grid-key key="Delete" mode="event" event="ask-delete" bind="id,username"></grid-key>
  <grid-key key="Escape" action="deselect"></grid-key>

  <query-definition url="/admin/users/page"></query-definition>
</closure-data-grid>
```

*Enter*, or a double click on a row, posts `id` to `/admin/users/view` and
shows the answer in a lightbox. *Ctrl+E* posts `from=list` and `id` to
`/admin/users/edit`, and the browser goes to the answer. *Delete* raises
`ask-delete` on the grid. *Escape* leaves no row selected.

| Attribute | Description |
|---|---|
| `key="a,b"` | the keys that run it, separated by commas — see *Writing a key* below |
| `mode="x"` | what it does: `navigate` (default), `dialog`, `refresh`, `refresh-row` or `event`. Any other value does nothing, and says so in the console (`console.warn`) |
| `url="x"` | where `navigate`, `dialog`, `refresh` and `refresh-row` post. Without it they post to the page itself |
| `bind="a,b"` | fields of the selected row to send, each under its own name. A field the row lacks is not sent |
| `data-*` | fixed fields to send, the `data-` prefix stripped. They go before the fields of `bind` |
| `event="x"` | with `mode="event"`: the name of the event (default `row-action`) |
| `target-id="x"` | with `mode="event"`: the element the event is dispatched at (default: the grid) |
| `action="deselect"` | instead of all the above: the key leaves no row selected (`row-select` and `row-focus` with `row: null`) |

| `mode` | Effect |
|---|---|
| `navigate` | posts the fields to `url` as a form: the browser goes to the answer |
| `dialog`   | posts the fields to `url` and shows the answer in a `<closure-lightbox>` made for it, removed when it closes |
| `refresh`  | posts the fields to `url` and then reloads the grid (`refresh()`) |
| `refresh-row` | posts the fields to `url` and then asks the server again for the row it acted on: that row changes in place and the grid stays where it is — see *Refreshing one row from the server* |
| `event`    | sends nothing: dispatches a bubbling event with `detail: { action, row, params }` — `row` is the selected row, `params` the fields (`data-*` and `bind`), `action` the value of `data-action` |

**Writing a key.** A key is written as the browser names it (`Enter`,
`Delete`, `Escape`, `F2`, `e`… — `KeyboardEvent.key`), in any case, and
`space` is the space bar. Modifiers go before it, joined with `+`: `ctrl+e`,
`ctrl+shift+d`, `alt+a`. They must match exactly: `e` does not run with Ctrl
held, and `ctrl+e` does not run with Ctrl+Shift. `dblclick` in the list
stands for a double click on a row, which selects that row first.

> **Note:** a `<grid-key>` is looked at before the keys the grid uses itself,
> so one on `PageDown` or on an arrow takes that key away from the
> navigation. With the focus in a field of a row no `<grid-key>` runs — see
> *Selection vs focus*.

> **Note — one press, one action.** A key kept down runs its `<grid-key>`
> once. Its repeats are still the shortcut's — they do not move the rows —
> and do nothing more: release the key and press it again to run it again.

> **Note:** with no row selected there are no fields for `bind` to read: only
> the `data-*` are sent, and `mode="event"` carries an empty `row`. In a grid
> with no rows no `<grid-key>` runs, by a key or by a double click: the row
> that shows `<on-no-results>` or an error is not a row.

## Methods

| Method | Description |
|---|---|
| `refresh(opts)`        | reload the **data** (`opts.goto = "<id>"` to scroll to a specific row after refresh). The definitions — columns, row key, keyboard shortcuts, layout, queries, card, footer buttons — are not read again: see *Changing the definitions* |
| `updateRow(data)`      | re-render the **selected** row in place from `data` (merged onto it) — no reload; no-op if nothing is selected. The row stays in the list — see *A row changed in place stays in the list* |
| `refreshRow(row)`      | ask the server for one row with the `single-row` query and put the answer in its place; with no argument, the selected row — see *Refreshing one row from the server* |
| `expectReturn(mode, row)` | an action that opens another window was launched for `row`: when this window gets the user back, `refreshRow(row)` (`mode` `"row"`) or the page asked for again in place (`"all"`). A `<closure-row-viewer>` calls it for its `return-refresh` children |
| `reset()`              | with `grow` in `auto-fit`: forget the widths the columns keep and fit them to the rows on screen — see *Column sizing*. It asks for no rows and moves no row |
| `.selectedRow` (getter)| the currently selected row object, or `null` |

## Events

| Event | Bubbles | Detail |
|---|---|---|
| `row-select` | yes | `{ row, index }` — the current row was chosen: a click, or the keyboard when the key is released — see *Selection vs focus* |
| `row-focus`  | yes | `{ row, index }` — the current row is another one |
| `row-update` | yes | `{ row, index }` — the data of a row changed in place (`updateRow`, `refreshRow`); `row` is the same object as before |
| `filter-change` (handled, not fired) | — | accepted from a paired `<closure-filter-bar>` |
| `refresh` (handled, not fired) | — | reloads the grid; `detail` is passed to `refresh()` (e.g. `goto`). Fired *at* the grid by id (`dispatch-event` / `signal-event`) |
| `refresh-row` (handled, not fired) | — | re-renders the **selected** row from `detail` (a `data-row` JSON string, or the `data-*` fields). Ignores events bubbling from children. The row stays in the list — see *A row changed in place stays in the list* |

## Changing the definitions

The children that configure a grid (`<grid-col>`, `<grid-col-pk>`,
`<grid-key>`, `<grid-layout>`, `<query-definition>`, `<grid-card>`,
`<grid-footer-buttons>`…) are read **once**, when the grid starts, and the
grid then replaces them by what it paints. After that:

- `refresh()` reloads the data and nothing else;
- a definition added to the grid is not read, with or without `refresh()`;
- taking the grid out of the page and putting the same element back does
  not start it again.

A grid with other columns is **another grid**: write a new
`<closure-data-grid>` with the new markup and put it in the place of the
old one.

```html
<div id="box">
  <closure-data-grid id="users" page-size="10">
    <grid-col name="username" label="User"></grid-col>
    <query-definition url="/admin/users/page"></query-definition>
  </closure-data-grid>
</div>

<script>
  // the same grid, now with a second column
  document.getElementById('users').outerHTML =
    '<closure-data-grid id="users" page-size="10">' +
    '  <grid-col name="username" label="User"></grid-col>' +
    '  <grid-col name="role" label="Role"></grid-col>' +
    '  <query-definition url="/admin/users/page"></query-definition>' +
    '</closure-data-grid>';
</script>
```

Whatever names the grid by its id goes on with the new one: a
`<closure-row-viewer>` (`target`), a detail grid (`detail-of`).

A server does the same by sending the new grid as the content of the
element that holds it (a `<closure-response-section>`, a `set-html`).

## Refreshing after an edit

A common flow: a row is edited in a `<closure-lightbox>`, and on success the
server response refreshes the grid declaratively — no full page reload. Drive
it from the closure response: `dispatch-event` fires a `refresh` (whole grid)
or `refresh-row` (just the edited row) **at the grid by id**, carrying data via
`data-*` (stripped of `data-`, kept kebab-case — the same convention as button
payloads; **not** the `dataset` camel-casing).

```html
<!-- close the dialog, then re-render only the edited row from the new data -->
<closure-response>
  <response-item type="close-lightbox" target-id="editBox"></response-item>
  <response-item type="dispatch-event" event="refresh-row" target-id="usersGrid"
                 data-row='{"id":42,"name":"Ana","status":"approved"}'></response-item>
</closure-response>
```

Use `refresh` (with optional `data-goto`) instead when several rows may have
changed; `refresh-row` only touches the selected row. The same events also pair
with a delayed `<signal-event name="refresh" target-id="usersGrid" delay="…">`
for polling.

## Refreshing one row from the server

A grid asks for pages with its `<query-definition>`. A second one, named
`single-row`, asks for **one row**: a form of its own, with its url, its method
and its fields. `bind="row.field"` takes the value of that field in the row
being asked for — any field of the row, with or without a column. The other
bindings (`filter.x`, a fixed `value`) work as in the query for pages, so the
server can be told the filter too.

```html
<closure-data-grid id="usersGrid">
  <grid-col name="username" label="User"></grid-col>
  <grid-col name="status"   label="Status"></grid-col>

  <!-- pages -->
  <query-definition url="/admin/users/page"> … </query-definition>

  <!-- one row -->
  <query-definition name="single-row" url="/admin/users/one">
    <query-param name="id"     bind="row.id"></query-param>
    <query-param name="status" bind="filter.status"></query-param>
  </query-definition>
</closure-data-grid>
```

`refreshRow(row)` sends it; with no argument, for the selected row. The answer
has the format of a page of the grid (JSON by default, `<g-row>` with
`response="g-row"` on that `<query-definition>`), and does one of three things:

| Answer | Effect |
|---|---|
| one row — `data: [row]`, or one `<g-row>` | replaces the data of that row, in place |
| `result.remove` true — `<query-result remove>` in a `<g-row>` answer | the row leaves the list: it is gone, or no longer belongs to what the grid shows. An inline or static grid drops it; a dynamic grid asks for its page again, staying where the user was — on the last page there is, when its page is gone |
| neither of them, an `error`, or a request that fails | the row stays as it is |

A replaced row fires `row-update`: a `<closure-row-viewer>` on that row, and a
detail grid fed by `detail-rows`, show the new data. An inline grid can have a
`single-row` query too, even though its pages come written in the page.

To do this when the user **comes back from another window** (an edit opened
with a `target`), mark the action `return-refresh` inside a
`<closure-row-viewer>` — see there — or inside the `<grid-card>` of the grid.

### An action that saves and stays in place

An action of the grid does it by itself with `mode="refresh-row"`, on a
`<grid-key>`, a cell button, an item of an action menu or a footer button.
The action posts its fields to `url`, as `mode="refresh"` does, and when
that request is answered the grid asks the server for the row again. It is
the way to mark rows one after another, with a button or with the space bar,
without the list moving:

```html
<closure-data-grid id="ordersGrid" page-size="10">
  <grid-col name="number" label="Order"></grid-col>
  <grid-col name="served" label="Served"></grid-col>
  <grid-col label="" type="btn">
    <closure-btn mode="refresh-row" url="/orders/serve" bind="id">Serve</closure-btn>
  </grid-col>
  <grid-key key="space" mode="refresh-row" url="/orders/serve" bind="id"></grid-key>

  <query-definition url="/orders/page"></query-definition>
  <query-definition name="single-row" url="/orders/one">
    <query-param name="id" bind="row.id"></query-param>
  </query-definition>
</closure-data-grid>
```

The button of a row, or the space bar on the current row, posts `id` to
`/orders/serve`. Then the grid posts `id` to `/orders/one` and paints what
comes back in that row.

- The row asked for is the one the action was launched on, also when
  another row is the current one by the time the request is answered. Two
  rows marked one after the other end each with its own answer, whatever
  the order the answers come in.
- The answer does not move the grid: its page and its current row stay, no
  `row-select` and no `row-focus` is said, and the list is not asked for
  again. The row changes in place (`row-update`), or leaves the list when
  the answer says `remove`, as in the table above.
- An HTTP status of error in the answer to the action does not stop it: the
  row is asked for all the same, and shows what the server has. An action
  that gets no answer (the network failed) asks for nothing, and says so in
  the console (`console.error`).
- A grid with no `single-row` query sends the action and cannot ask for the
  row: it says so in the console (`console.warn`).
- With no row selected only the `data-*` are sent, as in every mode, and
  no row is asked for.
- In a detail grid fed by `detail-rows` the row asked for is always the row
  of its master — the unit that comes from the server, as with
  `return-refresh` — also when the detail has no row selected, or no rows
  at all.

> **Note — the `refresh-row` event is another thing.** The grid also attends
> an event named `refresh-row` (see *Refreshing after an edit*): it paints
> the selected row with the data the event carries, and asks the server for
> nothing. `mode="refresh-row"` sends the action and then asks the server
> for the row.

### A row changed in place stays in the list

A row changed in place stays where it is, with its new data, and the grid
says `row-update`. That is what `updateRow()` and the `refresh-row` event
do, and what `refreshRow()` and an action with `mode="refresh-row"` do when
the answer brings the row. The row stays also when its new data no longer
pass the filter the grid applies by itself (`filter="local"`): the user sees
the result of what they have just done.

```html
<closure-filter-bar target="orders">
  <filter-field name="status" label="Status" options="open,served" default="open"></filter-field>
</closure-filter-bar>

<closure-data-grid id="orders" page-size="10">
  <grid-col name="number" label="Order"></grid-col>
  <grid-col name="status" label="Status"></grid-col>
  <grid-col label="" type="btn">
    <closure-btn mode="refresh-row" url="/orders/serve" bind="id">Serve</closure-btn>
  </grid-col>
  <query-definition name="single-row" url="/orders/one">
    <query-param name="id" bind="row.id"></query-param>
    <query-param name="status" bind="filter.status"></query-param>
  </query-definition>

  <g-row><g-col name="id">7</g-col><g-col name="number">1007</g-col><g-col name="status">open</g-col></g-row>
  <g-row><g-col name="id">8</g-col><g-col name="number">1008</g-col><g-col name="status">open</g-col></g-row>
  <g-row><g-col name="id">9</g-col><g-col name="number">1009</g-col><g-col name="status">served</g-col></g-row>
</closure-data-grid>
```

The grid shows the two open orders. *Serve* on order 1007 posts `id=7` to
`/orders/serve`, and then `id=7` and `status=open` to `/orders/one`. When
the answer is the row, now `served`, order 1007 stays in the list with its
new status.

The grid filters its rows again, and the row leaves if it does not pass the
filter then:

- at the next `filter-change` — Apply, the × of a chip, a preset,
  `setValues()` — also when the filter is the one it was;
- when another row leaves the list (`remove`);
- in a detail grid, when its master goes to another row or the row of its
  master is changed in place;
- in a `static` grid, when it asks for its rows again: `refresh()`, or the
  way back from an action marked `return-refresh="all"`.

It does not leave when the rows are only painted again: at the `refresh()`
of a grid whose rows are written in the page — it has nobody to ask —, when
the grid goes to another page and comes back, or when another row is
changed in place.

To take the row out at once, the answer of the `single-row` query says
`remove` instead of bringing the row. In the example that query tells the
server the filter (`status=open`), so the server knows that an order it
has just served no longer belongs to what the grid shows: when it answers
`{"result":{"remove":true}}`, order 1007 leaves the list at once.

Where the server filters (`filter="fetch"`) it is the server that says
whether the row goes. The row changed in place stays, with its new data,
until the grid asks for its rows again — another page in a grid that asks
by pages, `refresh()`, a `filter-change` — and then the grid shows what the
server answers.

> **Note — a detail fed by `detail-rows`.** There `mode="refresh-row"` asks
> for the row of the master, and the detail reads its rows again from the
> answer, with its filter: a row of the detail whose new data no longer pass
> the filter leaves at once. A `remove` in that answer is for the row of
> the master.

## Card rows

A grid paints a row as one line of cells, one per `<grid-col>`. When a row
does not fit in a line — it wants two or three lines, a big button, a part
that opens and closes — give the grid a `<grid-card>`: the markup of **one
row**. Every row is then painted as that card.

```html
<closure-data-grid id="usersGrid" page-size="10">
  <grid-card><template>
    <closure-status-bar>
      <status-part border>
        <form action="/admin/users/edit" method="post" target="user-edit" return-refresh="row">
          <input type="hidden" name="id" bind="id">
          <button type="submit" bind="username"></button>
        </form>
      </status-part>
      <status-kv key="Name" bind="fullname"></status-kv>
      <status-kv key="State" bind-show="locked">locked</status-kv>
    </closure-status-bar>
    <ul bind-rows="sessions">
      <li><span bind="device"></span> since <span bind="since"></span></li>
    </ul>
  </template></grid-card>

  <query-definition url="/admin/users/page"> … </query-definition>
  <query-definition name="single-row" url="/admin/users/one">
    <query-param name="id" bind="row.id"></query-param>
  </query-definition>
</closure-data-grid>
```

The fields of the row are written by the binding attributes of
`<closure-row-viewer>`, with the same meaning: `bind`, `bind-show`,
`bind-hide`, `bind-crlf`, `map-data-id`, `map-show`, and `bind-rows` for a
list that comes inside the row. The card is free markup: its look is the
page's, the grid only adds the mark of the selected one.

The attributes for buttons and composed texts work in a card too:
`bind-data-key` (a field sent under a name of its own), `abind-text` and
`abind-tooltip` with their `-format`, and `..field` to read, from a row of a
list, the row that holds it. A `<closure-btn>` — free, or a menu with its
`<closure-btn-item>` — placed in the card sends the fields of its row; see
*Buttons that send fields of the row* and *Texts made of several fields* in
`<closure-row-viewer>`.

The markup goes inside a `<template>`, so that nothing in it starts working
before it is copied: a card can then hold any component — a
`<closure-status-bar>` with its parts, as above — and each copy builds
itself in its card, with the values of its row. A component is bound before
it builds itself, so it receives the value where it will read it: a
`<closure-select>` gets the `<option>` of that value chosen, a
`<closure-checkbox-tree>`, a `<closure-checkbox-group>`, a
`<credential-pwd>` and a `<fingerprint-hands>` their value — kept until
they build themselves, never written as content — and any other
component the value as its content, which is what a display component
such as `<status-kv>` reads. A card of plain markup, with no components, can also
be written directly inside `<grid-card>`.

Everything else is the grid as always — rows written in the page or asked
for with a `<query-definition>`, pages, filters, selection, the keyboard,
`refreshRow`, a detail grid or a `<closure-row-viewer>` following the
selected row. What changes with a `<grid-card>`:

| | |
|---|---|
| `<grid-col>` | not painted: the card is the whole row |
| header | none — there are no columns to title |
| markup | a list of `.dg-card` blocks inside `.dg-cards` (the selected one is also `.focused`), not a table |
| `return-refresh` | works inside the card as inside a `<closure-row-viewer>`: the form or link takes the user to another window and, on the way back, the grid asks for the row of that card |
| `<details>` | a card painted again (`updateRow`, `refreshRow`) keeps open what the user had opened |

> **Note — components need the `<template>`.** Written directly inside
> `<grid-card>`, a component builds itself there, in the hidden original,
> before the grid reads it; every card would then be a copy of something
> already built (a `<status-kv>` with content shows its key twice).

To open a row the user need not select it first: each card carries its own
button. Selection is still there, for the keyboard and for whatever follows
the selected row.

> **Note:** `page-size="auto"` and `max-rows` size the grid by rows of one
> line (34px). With cards, give `page-size` a number.

## Cell buttons

Columns with `type="btn"` render one or more `<closure-btn>` definitions
inside each row. They are definitions: the grid reads the attributes below
from each one and paints a button of its own in every row. A click on it
selects its row and runs the action with that row.

| On the `<closure-btn>` | Description |
|---|---|
| its content | the visible text of the button |
| `icon="x"` | icon, before the text |
| `title="x"` | tooltip. Without it: the `label`, else `data-action` |
| `label="x"` | feeds the tooltip only; the visible text is the content |
| `mode`, `url`, `bind`, `event`, `target-id`, `data-*` | what the button does with its row, as on a `<grid-key>` — see *Keyboard shortcuts* |
| `show-bind="field"` | render the button only when `row[field]` is truthy and not `0` |
| `label-bind="field"` | the visible text from `row[field]`, instead of the content |
| `icon-bind="field"` | icon from `row[field]`, instead of `icon` |
| `title-bind="field"` | tooltip from `row[field]` |
| `width="x"` | fixed generated button width (`28` means `28px`; CSS lengths pass through) |
| `plain` | render without the compact button frame. `plain-buttons` on the `<grid-col>` does it for every button of the column |
| `disabled` | the button is painted disabled and does nothing. Read as on `<closure-btn>`: `disabled`, `disabled="disabled"` or `disabled="true"` |

When a `type="btn"` column has no explicit `grid-col width`, any
`width` declared on its child buttons contributes to the column's
auto-fit minimum width.

## Action menu columns

Columns with `type="actions"` render a compact menu button (`☰`) per row
that opens a dropdown of `<closure-btn-item>` actions:

```html
<grid-col label="" type="actions" width="44">
  <closure-btn-item icon="✎" data-action="edit"></closure-btn-item>
  <closure-btn-item icon="🗑" data-action="delete"></closure-btn-item>
</grid-col>
```

The dropdown uses the **HTML Popover API**, so it renders in the top
layer and is **not clipped** by the grid body's scroll container — the
menu on the last rows opens over the page instead of being cut off.
Outside-click / `Esc` dismissal and auto-closing any other open menu are
handled natively. Where the Popover API is unavailable it falls back to a
`position:fixed` panel positioned from the trigger's rect, so it **also
escapes the clipping** (only the native light-dismiss niceties differ).
Opening a row's menu selects that row, and choosing an item runs its action
against the selected row. An item whose definition says `disabled` is painted
disabled and cannot be chosen (`disabled`, `disabled="disabled"` or
`disabled="true"`, as on the buttons of a cell).

(For reference, `<grid-col type="…">` accepts `btn`, `tags` and `actions`;
omit `type` for a plain text cell.)

## Tag columns

Columns with `type="tags"` render each value as a tag span. The row
field can be a CSV string, a JSON string, or an array from a JSON data
source:

```html
<grid-col name="problems" label="Problems" type="tags"></grid-col>
```

Supported values:

```json
"late,missing break"
["late", "missing break"]
[{"label":"late","color":"red"},{"label":"ok","class":"green"}]
```

Every tag receives `dg-tag` plus a color class. Text values are split
with `separator`, which defaults to comma. Tag cells wrap automatically,
so the row grows vertically when there are more tags than horizontal
space. Tags use a neutral gray style by default. Set `tag-color` on the
column to color every tag, or provide `color`, `class`, `variant`, or
`type` in object tag data to override a specific tag.

## Footer buttons

Add `<grid-footer-buttons>` as a direct child of the grid to place
buttons in the pagination footer. `side="left"` renders before the
pagination controls, `side="center"` renders between pagination and the
right-hand record counter, and `side="right"` renders after the counter
and built-in refresh button. If `side` is omitted, `right` is used.

Footer buttons are declared with `<closure-btn>` and execute against the
currently selected row. As in a cell, they are definitions the grid reads:

| On the `<closure-btn>` | Description |
|---|---|
| `label="x"` | the visible text of the button. Without it: the content of the `<closure-btn>` |
| `icon="x"` | icon, before the text |
| `title="x"` | tooltip. Without it: the visible text, else `data-action` |
| `width="x"` | fixed button width (`28` means `28px`; CSS lengths pass through) |
| `mode`, `url`, `bind`, `event`, `target-id`, `data-*` | what the button does with the selected row, as on a `<grid-key>` — see *Keyboard shortcuts* |
| `disabled` | the button is painted disabled and does nothing (`disabled`, `disabled="disabled"` or `disabled="true"`) |

```html
<closure-data-grid id="orders" page-size="10">
  <grid-footer-buttons side="right">
    <closure-btn label="Issues"
                 icon="⚠"
                 mode="event"
                 event="open-issues"
                 bind="id"
                 data-action="open-issues"></closure-btn>
  </grid-footer-buttons>
</closure-data-grid>
```

## Example

```html
<closure-data-grid id="users">
  <grid-col name="username" label="User" width="20%"></grid-col>
  <grid-col name="role"     label="Role" width="15%" map-data-id="role-map"></grid-col>
  <grid-col name="active"   label="Status" width="10%"></grid-col>
  <grid-col-pk>username</grid-col-pk>

  <query-definition url="/admin/users.json"></query-definition>
  <on-no-results><p>No users.</p></on-no-results>
</closure-data-grid>

<closure-row-viewer target="users">…</closure-row-viewer>
```

## Column sizing

`<grid-col width="...">` accepts:

| Value | Meaning |
|---|---|
| `width="120"` | `120px` (backwards-compatible numeric shorthand) |
| `width="12ch"` | any CSS length is passed through |
| `width="20%"` | percentage width |

If `width` is set and `align` is omitted, the grid keeps the legacy
behaviour of centering that column. Use `align="left"`,
`align="center"`, or `align="right"` to opt into a specific alignment.

For content-sized columns, add `auto-fit` to the grid. In this mode,
columns without `fill` are measured from their header/body text and the
column marked with `fill` receives the remaining horizontal space. The text
of `<on-no-results>` is not measured: it is a notice, not a row of data.

```html
<closure-data-grid id="periods" page-size="all" auto-fit>
  <grid-col name="from" label="From"></grid-col>
  <grid-col name="to"   label="To"></grid-col>
  <grid-col name="wd"   label="WD" align="right"></grid-col>
  <grid-col name="note" label="" fill></grid-col>

  <g-row>
    <g-col name="from">May 11, 2026</g-col>
    <g-col name="to">May 24, 2026</g-col>
    <g-col name="wd">14</g-col>
    <g-col name="note">Ready</g-col>
  </g-row>
</closure-data-grid>
```

Only `<grid-col>` supports `fill`; putting `fill` on `<g-col>` has no
effect because sizing is calculated per column, not per cell.

`auto-fit` fits the columns to the rows on screen, so it fits them again at
every page: a page of short texts makes them narrow, the next one wide.
`auto-fit="grow"` keeps them from shrinking. Each measured column — one
with no `width` and no `fill` — keeps the widest width it has measured so
far: it grows when a row needs more room, and does not go back.

```html
<closure-data-grid id="orders" page-size="10" auto-fit="grow">
  <grid-col name="number"   label="Order"></grid-col>
  <grid-col name="customer" label="Customer"></grid-col>
  <grid-col name="note"     label="Note" fill></grid-col>
  <query-definition url="/orders/page"></query-definition>
</closure-data-grid>
```

Each grid keeps its own widths, column by column, through whatever changes
the rows on screen: another page, a filter (a `<closure-filter-bar>`, or
another row of the master in a detail grid), a row changed or removed in
place (`updateRow`, `refreshRow`), a reload (`refresh()`, `return-refresh`)
and the grid being resized. A page with no rows of data keeps them too, in
the header and in the body; a grid that has had no rows yet has nothing to
keep. The `fill` column takes what is left at every layout, and a column
with a `width` has that width, as with plain `auto-fit`.

Nothing makes a grid forget them by itself. `reset()` does: it forgets the
widths and fits the columns to the rows on screen, and from there they grow
as before. A `<response-item type="reset-form">` aimed at the grid calls it.

A row changed in place — `updateRow()`, `refreshRow()`, the `refresh-row`
event, an action with `mode="refresh-row"`, the way back from one marked
`return-refresh="row"` — makes an `auto-fit` grid measure every cell on
screen again, as any other change of its rows does. `auto-fit="lazy"` makes
it measure the cells of that row only. It is for a long page where rows are
marked one after another: each mark then costs the cells of one row,
whatever the number of rows on screen.

```html
<closure-data-grid id="orders" page-size="200" auto-fit="lazy">
  <grid-col name="number" label="Order"></grid-col>
  <grid-col name="status" label="Status"></grid-col>
  <grid-col name="note"   label="Note" fill></grid-col>
  <grid-key key="space" mode="refresh-row" url="/orders/serve" bind="id"></grid-key>
  <query-definition url="/orders/page"></query-definition>
  <query-definition name="single-row" url="/orders/one">
    <query-param name="id" bind="row.id"></query-param>
  </query-definition>
</closure-data-grid>
```

The space bar serves the current order. When its row comes back the grid
measures the three cells of that row, and not the six hundred of the page.

`lazy` acts on a row changed in place, and on nothing else. There a
measured column is left with the wider of the width it had and the width
the changed row asks for: it grows when the row needs more room and it does
not shrink, also when the row that made it that wide is short now. The
`fill` column takes what is left, as always. Every other fit is the one of
plain `auto-fit` — another page, a filter, a reload (`refresh()`,
`return-refresh="all"`), a row that leaves the list, the grid being resized:
it measures every cell on screen, and there the columns can shrink.

The two values go together, separated by a comma and in any order:
`auto-fit="grow,lazy"`. Such a grid has, in every case, the widths it would
have with `auto-fit="grow"` — a column that only grows does not shrink at a
changed row either — and measures only the changed row where `lazy` does.
`reset()` works in it as with `grow`.

`auto-fit` is read as a list of words separated by commas; the spaces
around a word and its case do not count. `grow` and `lazy` are the words
it knows, and any other word is ignored. So an `auto-fit` with neither of
them, or with no value, is plain `auto-fit`: the columns are measured at
every fit and nothing is kept.

## CSS Variables

| Variable | Default |
|---|---|
| `--dg-border` | `var(--border, #e5e7eb)` |
| `--dg-bg`     | `#fff` |
| `--radius`    | `8px` |
| `--primary`   | `#4f46e5` |

## Behaviour

> **Note — when the rows cannot be had.** A request for rows fails when
> the network does, when the server answers with an HTTP status of error,
> or when the answer carries `error`. The grid then paints
> `<on-fetch-error>` in the place of the rows — without it, the text of the
> error: the `error` of the answer, or `HTTP 500`. It is left with no rows
> and no current row, and says so (`row-select` and `row-focus` with
> `row: null`): the rows it had are not there for a shortcut or a footer
> button to act on. `refresh()` asks again.

> **Note — starting position of inline rows.** An inline grid starts on its
> first row. To start elsewhere, write next to the rows the same
> `<query-result>` a `response="g-row"` answer carries: `offset` is the
> absolute index of the first row of the page and `select-index` the row
> within it (their sum is the row; `offset` alone may carry it whole). It is
> applied once, when the grid first renders. The absolute index of a row is
> `detail.index` of `row-select`, so a page can keep it and write it back.
> A grid that starts with a filter — the one its bar has applied — counts
> the index over the rows the filter leaves: the list `detail.index` counts
> over.
>
> ```html
> <closure-data-grid id="users" page-size="20">
>   <grid-col name="username" label="User"></grid-col>
>   <query-result offset="40" select-index="7"></query-result>
>   <g-row>…</g-row>
> </closure-data-grid>
> ```

> **Note:** dynamic mode merges the live filter values from any paired
> `<closure-filter-bar>` into the request, the first one included: a grid
> starts with the filter its bar has applied — see *The `filter`
> attribute*. Filter changes auto-call `refresh()` (resetting to page 1).
>
> A filter with no value is no filter: an empty text, or an empty list (a
> checkbox field with nothing chosen), leaves out no row, and its
> `<query-param>` is not sent.

> **Note:** with `page-size="auto"`, the grid measures its body and
> picks a `pageSize` that fills the viewport without overflow on first
> render. Manual `<grid-layout page-size="N">` always wins.
>
> When the layout changes (the window is resized, or a `fill-reserve` /
> `fill-stop` element changes its height) the grid counts its rows again
> and keeps the selected row, on the page where it falls now.
>
> A grid that asks a server by pages cannot do that with the rows it has:
> they are the rows of one page, asked for with the number of rows that
> fitted then. What it does when another number fits depends on what
> changed:
>
> - **The size of the window.** The grid asks for the page that, with the
>   rows that fit now, holds the current row — the first row on screen when
>   there is none — and that row is the current one when the page is
>   painted. It says `row-select` and `row-focus` then, as the row of any
>   page that comes from the server. The first request goes at once; the
>   changes of size that follow it closely are put in one request, made
>   when the number of rows that fit has stopped changing. Nothing is asked
>   while a navigation key is down, nor while another request for rows is
>   on its way: the page is asked for when the key is released, or when
>   that answer is painted, if it is still called for. A grid that is not
>   painted — it is inside something hidden — asks for nothing.
> - **What is reserved below the grid** (`fill-reserve`, `fill-stop`). The
>   grid asks for nothing: its box takes the new height and it keeps the
>   rows it has. The footer and `detail.index` go on telling the rows that
>   are on screen, and the next request is counted from them: *next* brings
>   the page that holds the row after the last one on screen, *previous*
>   the page that holds the row before the first one — and that row is the
>   current one — and when the grid asks for its page again in place (the
>   way back from an action marked `return-refresh="all"`, a row that
>   leaves the list) it asks for the one that holds the current row. No row
>   is skipped, and the box is full again with the page that comes.
>
> So what is reserved below a grid that asks by pages should not change
> its height with the row: the box would not be full at every row. A
> `<closure-row-viewer>` whose parts are shown and hidden with the row
> (`bind-show`, `bind-hide`) keeps its height with `keep-space`.

> **Note:** scroll disposition (`scroll="window|continuous"`):
> - **`window`** — the grid is a height-bounded box with internal scroll;
>   the mouse wheel over the body is captured to flip pages. This is the
>   mode for `page-size="auto"` and for any grid with a `max-rows` cap.
> - **`continuous`** — the grid flows at its natural height; the wheel is
>   **not** captured, so the native document scroll slides past the grid to
>   reach whatever follows it (page/dialog footer). Move through data with
>   the keyboard or the pagination buttons.
>
> When `scroll` is omitted it is inferred: `window` if `page-size="auto"`
> or a `max-rows` cap is set, otherwise `continuous`. A `max-rows` cap
> always forces `window` (the box is physically bounded, so it owns the
> scroll). Set `scroll` explicitly — on the host or via `<grid-layout>` —
> to override the inference.

---

# `<closure-data-grid>` children

Markup-only elements consumed by `<closure-data-grid>`. Every one
renders `display: none` and exists purely to carry attributes the grid
reads on initialise. Defined together because they share the same
trivial implementation and are always loaded as a set.

## Tags

| Tag | Purpose |
|---|---|
| `<grid-col>`         | column descriptor: `name`, `label`, `width`, `align`, `fill`, `type`, `map-data-id` |
| `<grid-card>`        | the markup of one row (inside a `<template>`), filled from its fields with the binding attributes of `<closure-row-viewer>`: with it the grid paints every row as that card instead of as cells |
| `<grid-footer-buttons>` | extra pagination footer buttons; `side="left|center|right"` |
| `<grid-col-pk>`      | the definition of the key of a row: its text is the name of the field, or of the fields separated by commas, that identify a row (`<grid-col-pk>id</grid-col-pk>`). A field needs no column to be named. It is a declaration only: today the grid does nothing with it |
| `<grid-key>`         | a keyboard shortcut that acts on the selected row: `key`, `mode`, `url`, `bind`, `data-*`, `event`, `target-id`, `action` — see *Keyboard shortcuts* in `<closure-data-grid>`. It is not the key of a row: that is `<grid-col-pk>` |
| `<grid-layout>`      | layout container: hoists `page-size`, `min-rows`, `max-rows`, `scroll="window\|continuous"` onto the grid (child value wins) |
| `<g-row>`            | one row of inline data (contains `<g-col>` cells) |
| `<g-col>`            | one cell inside `<g-row>`; `name="…"` matches a `<grid-col>` |
| `<g-detail>`         | nested detail rows inside a `<g-row>`; `name="…"` becomes an array field |
| `<query-definition>` | where the grid asks for its rows: `url`, `method`, `response`, `target` and its `<query-param>` fields. It asks page by page or, in a grid with `static`, for all the rows in one request. With `name="single-row"`, the query that asks for one row |
| `<query-param>`      | maps an external value (filter, etc.) into a query parameter |
| `<on-no-results>`    | markup rendered when the grid has no rows |
| `<on-fetch-error>`   | markup rendered when the rows cannot be had: the request fails, the server answers with an HTTP status of error, or the answer carries `error` |
| `<filter-preset>`    | one-click filter set consumed by `<closure-filter-bar>` |
| `<filter-set-value-btn>` | quick value button consumed by `<closure-filter-bar>` |

## Example

```html
<closure-data-grid>
  <!-- columns -->
  <grid-col name="username" label="User"></grid-col>
  <grid-col name="role"     label="Role" map-data-id="role-map"></grid-col>

  <!-- inline rows -->
  <g-row><g-col name="username">jdoe</g-col><g-col name="role">admin</g-col></g-row>
  <g-row><g-col name="username">asmith</g-col><g-col name="role">viewer</g-col></g-row>

  <!-- empty / error states -->
  <on-no-results><p>No rows.</p></on-no-results>
  <on-fetch-error><p>Could not load.</p></on-fetch-error>
</closure-data-grid>
```

## `<grid-col>` sizing attributes

| Attribute | Purpose |
|---|---|
| `width="N"` | fixed width in pixels |
| `width="12ch"` / `width="20%"` | CSS length passed through |
| `align="left\|center\|right"` | explicit text alignment |
| `fill` | in an `auto-fit` grid, this column absorbs remaining width |

`fill` belongs on `<grid-col>`, not on `<g-col>`.

## Behaviour

> **Note:** the `customElements.define` calls are guarded — re-loading
> the bundle multiple times in the same document does not throw. Useful
> for hot-reloaded mockup pages.

> **Note:** none of these elements have any logic of their own. The
> grid reads them **once, when it starts**, and then removes them: the
> markup written inside a `<closure-data-grid>` is replaced by what the
> grid paints. From then on there is no definition to change — an
> element added to a grid that already started (a `<grid-col>`, a
> `<query-definition>`…) is not read, and `refresh()` reloads the data
> only, never the definitions. To change them, write a new grid — see
> *Changing the definitions* in `<closure-data-grid>`.

---

# `<closure-row-viewer>`

Projects the current row of a `<closure-data-grid>` onto its descendants
through `bind` attributes. Subscribes to the grid's `row-select` and
`row-focus` events — so it shows each row a key kept down goes through,
before the `row-select` that comes when the key is released — and to
`row-update` (the data of the row on show changed in place); while no
row is selected it hides every bound child.

The grid is named by its id, and the viewer follows whatever grid has that
id: one that comes to the page after the viewer, or a new one put in the
place of the first.

## Attributes

| Attribute | Description |
|---|---|
| `target="id"` | id of the `<closure-data-grid>` to bind to |
| `keep-space` | hide all descendant `bind-show` / `bind-hide` toggles with `visibility` instead of `display` |
| `closure-ui-flush="forced"` | write the row the moment the grid gives it, without waiting for a frame — needed in a view that may be hidden. Also read from any element that contains the viewer; see *Helpers* |

## Per-child binding attributes

| Attribute on a descendant | Effect |
|---|---|
| `bind="field"`        | write `row[field]` into the element (`textContent`, `.value` for value-bearing controls/components, `data-field` on `<closure-btn>` / `<closure-btn-item>`) |
| `bind="f1,f2"`        | on `<closure-btn>` only — set one `data-*` attribute per field |
| `bind-show="field"`   | show only when `row[field]` is truthy |
| `bind-show="field=v"` | show only when `row[field] === v` |
| `bind-hide="field"`   | hide when `row[field]` is truthy |
| `bind-hide="field=v"` | hide when `row[field] === v` |
| `bind-keep-space`     | on `bind-show` / `bind-hide`, hide with `visibility` instead of `display` |
| `bind-crlf="<br>"`    | when the bound text has line breaks, render via `innerHTML` with the given separator |
| `bind-rows="field"`   | `row[field]` is a **list of rows**: the content of the element is the markup of one of them, repeated for each — see *Lists inside a row* |
| `bind-data-key="field"` | set the attribute `data-key` to `row[field]` — on any element. The `data-*` of a button are the fields it sends, so this is how a field travels under a name of its own |
| `abind-text="field"`  | write `row[field]` as the content of the element, like `bind` — for the elements where `bind` means something else (`<closure-btn>`) |
| `abind-tooltip="field"` | set the tooltip of the element (its `title`) to `row[field]` |
| `abind-text-format="…"` / `abind-tooltip-format="…"` | with several fields (`abind-tooltip="a,b"`), the text to build from them: `%1`, `%2`… are the fields in the order listed — see *Texts made of several fields* |
| `..field` (in any of the above) | inside a `bind-rows` list, read the field from the row that **holds** the list — see *Lists inside a row* |
| `map-data-id="id"`    | resolve through a `<data-map>` for icon / label / color substitution |
| `map-show="icon"`     | with `map-data-id`, render only the icon part |
| `map-show="label"`    | with `map-data-id`, render only the label part |

These attributes are not the viewer's alone: the `<grid-card>` of a
`<closure-data-grid>` paints each of its rows with the very same ones.

## Lists inside a row

A row can carry a list of rows in one of its fields — an array in a JSON
answer, a `<g-detail>` in `<g-row>` markup. `bind-rows` writes it out: the
element keeps, as written in the page, the markup of **one** row of the
list, and gets one copy of it per row.

```html
<closure-row-viewer target="users-grid">
  <span bind="username"></span>
  <ul bind-rows="sessions" bind-show="sessions">
    <li><span bind="device"></span> since <span bind="since"></span></li>
  </ul>
</closure-row-viewer>
```

Inside the element, `bind` and the other attributes read the row **of the
list**, not the row that holds it. A list can hold lists. A field that is
missing or is an empty list leaves the element empty, and `bind-show` on
that same field hides it.

A row of the list reaches the row that holds it — its master — with two
dots before the name: `..field`. It works wherever a field is named
(`bind`, `bind-show`, `bind-hide`, `bind-data-*`, `abind-*`). Each pair of
dots climbs one level, so in a list inside a list `....field` reads two rows
up; a level that does not exist reads as empty.

```html
<ul bind-rows="sessions">
  <li><span bind="device"></span> of <span bind="..username"></span></li>
</ul>
```

When the row of the list holds components, write it inside a `<template>`,
the only child of the element — there none of them has built itself yet,
and every copy must start from that:

```html
<div bind-rows="sessions"><template>
  <closure-status-bar>
    <status-kv key="Device" bind="device"></status-kv>
    <status-kv key="Since" bind="since"></status-kv>
  </closure-status-bar>
</template></div>
```

## Buttons that send fields of the row

A `<closure-btn>` sends its `data-*` attributes. `bind="a,b"` fills one per
field, named as the field (`data-a`, `data-b`; `..a` also gives `data-a`).
When the name to send is not the name of the field — or two rows have a field
of the same name — `bind-data-key="field"` names it:

```html
<div bind-rows="lines">
  <closure-btn free url="/orders/line" target="line-edit" return-refresh="row"
               bind-data-order="..id" bind-data-line="id"
               abind-text="number"></closure-btn>
</div>
```

The button sends `order` (the `id` of the row that holds the list) and `line`
(the `id` of the row of the list), and shows the number of the line.
`bind-data-*` is not the button's alone: it sets the attribute on any element.

A menu works the same way. The fields bound on the `<closure-btn menu>` go
with every item, and an item adds its own:

```html
<div bind-rows="lines">
  <closure-btn menu="Line" target="line-edit"
               bind-data-order="..id" bind-data-line="id">
    <closure-btn-item url="/orders/line/edit" return-refresh="row">Edit</closure-btn-item>
    <closure-btn-item url="/orders/line/copy" target="_blank"
                      bind-data-product="code">Copy</closure-btn-item>
  </closure-btn>
</div>
```

Both items send `order` and `line`; *Copy* also sends `product`. *Edit* opens
in `line-edit`, the window of the menu, and *Copy* in a new one.

## Texts made of several fields

`abind-text` and `abind-tooltip` take one field or several, separated by
commas. Several fields are joined by a space, or laid out by the matching
`-format`, where `%1`, `%2`… stand for the fields in the order listed (`%%`
is a percent sign):

```html
<closure-btn abind-text="number"
             abind-tooltip="..order_number,number"
             abind-tooltip-format="View order %1, line %2"></closure-btn>
```

When none of the fields has a value nothing is written: the element is left
empty, or without tooltip, instead of showing the bare words of the format.

## Actions that leave the window

| Attribute on a descendant | Effect |
|---|---|
| `return-refresh="row"` | the element takes the user to **another window** with the row on show — a `<form>` or a link with a `target`. When the user comes back to this window, the grid asks the server for that row again (its `single-row` query) |
| `return-refresh="all"` | the same, but the grid asks for its whole page again — a `static` grid, for all its rows — staying where the user was: on the last page there is, when its page is gone |

```html
<closure-row-viewer target="users-grid">
  <form action="/admin/users/edit" method="post" target="user-edit" return-refresh="row">
    <input type="hidden" name="id" bind="id">
    <button type="submit">Edit</button>
  </form>
</closure-row-viewer>
```

## Properties

| Property | Description |
|---|---|
| `.row` (read-only) | the currently bound row object, or `null` |

## Example

```html
<closure-data-grid id="users-grid" …>…</closure-data-grid>

<closure-row-viewer target="users-grid">
  <span bind="username"></span>
  <span bind="role" map-data-id="role-map"></span>
  <span bind-show="active=1">✓ active</span>
  <span bind-show="active=0">✗ inactive</span>
  <span bind-hide="active">inactive only</span>
  <closure-btn ct-role="edit" bind="id">Edit</closure-btn>
</closure-row-viewer>
```

## Behaviour

> **Note:** elements with `[bind]` — and those with `bind-data-*` or
> `abind-*` — are hidden via `visibility: hidden`
> (so layout is preserved) when no row is selected. Elements with
> `[bind-show]` or `[bind-hide]` are hidden via `display: none`, unless
> the child has `bind-keep-space` or the viewer has `keep-space`.
> Nothing of the row that was on show is kept: every bound field is
> written empty, as for a row that lacks it — the `<input>` of a form in
> the viewer does not go on sending the value of that row.

> **Note:** `<input>`, `<textarea>`, `<select>` and custom components
> exposing a `.value` property receive the value via that property. This
> lets components such as `<status-kv>` update their value span without
> replacing their internal structure. Other elements get `textContent`
> (or `innerHTML` when `bind-crlf` is set).

> **Note:** a `<closure-checkbox-tree>`, a `<closure-checkbox-group>` and
> a `<credential-pwd>` are never written as content, built or not: they
> take the value as their `.value`. For a tree or a group the field holds
> what their `.value` gives — that JSON as text, or the list / object
> itself when the row came as JSON. A row that lacks the field, or no
> row, leaves a tree, a group and a `<fingerprint-hands>` as they were
> loaded.

> **Note:** when a `<data-map>` resolution returns a `color` field, that
> colour is applied to the bound element's `style.color`. Cleared on the
> next bind without a colour.

> **Note — `return-refresh`.** An edit opened in another window leaves this
> page untouched, so the grid would go on showing the row as it was. A form
> marked `return-refresh` tells the grid when it is **submitted**, any other
> element when it is **clicked**; nothing is asked then. The request goes
> when this window loses the user and gets them back (window `blur` then
> `focus`, or the tab hidden and shown again). Several rows sent out before
> coming back are all asked for; a user who never left asks for nothing. With
> `"row"` the grid needs a `single-row` query; the viewer of a detail grid fed
> by `detail-rows` refreshes the row of the master, which is where those rows
> come from. An inline grid has nobody to ask for a page: there `"all"` reloads
> the page.

---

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

# `<cbt-item>`

Structure-only element used inside `<closure-checkbox-tree>`. Carries
the metadata for one node of the tree (name, label, tip) and may
nest other `<cbt-item>` children to form sub-branches. The element
itself never renders — it's the parent tree that paints checkboxes
into its Shadow DOM based on this markup.

## Attributes

| Attribute | Description |
|---|---|
| `name="x"`  | node identifier; combined with parent names to build the path |
| `label="x"` | display text in the tree |
| `tip="x"`   | optional tooltip / description (shown via `title`) |

## Example

```html
<closure-checkbox-tree name="reports">
  <cbt-item name="weekly"  label="Weekly"  tip="Tuesday morning"></cbt-item>
  <cbt-item name="monthly" label="Monthly">
    <cbt-item name="payroll"   label="Payroll"></cbt-item>
    <cbt-item name="inventory" label="Inventory"></cbt-item>
  </cbt-item>
</closure-checkbox-tree>
```

## Behaviour

> **Note:** the path of a node is the leading-slash join of its
> ancestors' `name`s (including the tree's `name`). Two siblings can
> share a `name` value across different branches without colliding —
> the tree disambiguates by full path.

---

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

# `<closure-tab-bar>`

Tab control that manages a set of `<closure-tab>` panels. Renders a
button bar above the panels; the active tab's panel is shown, the rest
are hidden. No Shadow DOM — buttons are added in light DOM.

Use it to switch between sibling content panels **without navigation or
fetching** — the panels already exist on the page and the bar just toggles which
one is visible. It is not a router or a lazy-loader: every `<closure-tab>` and
its content are present up front; the bar manages selection, visibility and (per
tab) an optional enable/disable toggle, nothing more.

## Attributes

| Attribute | Description |
|---|---|
| `active="name"` | the tab the bar starts on. Without it, or when it names a tab that is `disabled`: the first tab that is neither `hidden` nor `disabled` — none, when there is no such tab |
| `closure-ui-flush="forced"` | added to a page already loaded, start as soon as the script that added it ends instead of in the next frame — needed in a view that may be hidden. Also read from any element that contains it; see *Helpers* |

## Children

`<closure-tab>` elements (see [`<closure-tab>`](#closure-tab) for
attributes).

## Methods

| Method | Description |
|---|---|
| `select(name)` | activate the tab with that `name`. It does nothing when no tab has that name, or when that tab is `disabled` |
| `getActive()`  | returns the `name` of the currently active tab (or `""`) |

## Events

| Event | Bubbles | Detail |
|---|---|---|
| `tab-change` | yes | `{ name, prev }` |

Fired when the active tab changes (programmatically or via click). Not
fired when the user re-clicks the already-active tab.

## Example

```html
<closure-tab-bar active="signin">
  <closure-tab name="contact" label="Contact" icon="✉">
    <p>Get in touch…</p>
  </closure-tab>
  <closure-tab name="signin" label="Sign in" toggle="enable" toggle-target="signin-on">
    <input type="hidden" id="signin-on" name="signin_enabled" value="1">
    <p>Sign-in form…</p>
  </closure-tab>
</closure-tab-bar>
```

## CSS Variables

| Variable | Default | Used for |
|---|---|---|
| `--border`         | `#e5e7eb`    | bar bottom + button border |
| `--font`           | `sans-serif` | button font |
| `--text`           | `#111827` | active button text |
| `--text-muted`     | `#6b7280` | inactive button text |
| `--tab-bg`         | `#f5f5f5` | inactive button background |
| `--tab-bg-hover`   | `#e8e8e8` | hover background |
| `--tab-bg-active`  | `#fff`    | active button background |

## Behaviour

> **Note:** the bar lazily initialises on `DOMContentLoaded` (or
> `requestAnimationFrame` if the document is already parsed). Adding
> `<closure-tab>` children **after** that runs requires calling
> `_syncButtons()` manually — there's no MutationObserver.

> **Note:** when a tab uses `toggle="enable\|disable"`, clicking the
> in-button checkbox also writes `0`/`1` into `toggle-target` (when set),
> so the dirty form value reflects the panel's enabled state.

> **Note:** when the active tab becomes `hidden` — through `show-source`,
> or the attribute set by the page or by a response — the bar advances the
> selection to the first tab that is visible and not `disabled`
> (`tab-change` fires); when there is none, no tab is left active. A
> hidden tab never shows its panel.

> **Note:** the active panel ships with a default frame — padding,
> a border matching the bar (`--border`) and a `--tab-bg-active`
> background — so the tabs look connected out of the box with no
> page CSS. Override `closure-tab[active]` to restyle it.

---

# `<closure-tab>`

A single tab panel inside `<closure-tab-bar>`. Holds the panel content
and the metadata (label, icon, disabled, hidden, toggle behaviour) the
parent bar uses to paint its trigger button.

## Attributes

| Attribute | Description |
|---|---|
| `name="x"`            | tab identifier (used by `select(name)`) |
| `label="x"`           | button text |
| `icon="x"`            | button icon (prepended to label) |
| `disabled`            | the tab is not activated, neither by a click nor by `select()` |
| `hidden`              | tab button hidden (panel hidden too) |
| `toggle="enable"`     | adds a checkbox to the button; panel starts disabled, check to enable |
| `toggle="disable"`    | adds a checkbox to the button; panel starts enabled, check to disable |
| `toggle-target="id"`  | hidden input to keep in sync with the toggle (writes `0`/`1`) |
| `show-source="id"`    | external checkbox whose state shows / hides this tab |

The parent bar listens to attribute changes (`hidden`, `disabled`,
`label`, `icon`) and re-renders its button row.

## Example

```html
<closure-tab-bar>
  <closure-tab name="overview" label="Overview" icon="🏠">…</closure-tab>
  <closure-tab name="advanced" label="Advanced"
               toggle="enable" toggle-target="advanced-on">
    <input type="hidden" id="advanced-on" name="advanced_enabled" value="0">
    …
  </closure-tab>
</closure-tab-bar>
```

## Behaviour

> **Note:** disabling a `closure-tab` does **not** dispatch
> `tab-change` if it was active — the bar will refuse to select the
> disabled tab from then on, by a click or by `select()`, but the panel
> stays in its current visibility state until the user picks another tab.

> **Note:** `toggled-off` (the attribute set when the toggle is off)
> hides every direct child except `<input type="hidden">` so the panel
> still submits its hidden value while showing nothing.

> **Note:** the checkbox of `show-source` is named by its id, and the tab
> follows whatever checkbox has that id: one that comes to the page after
> the bar, or a new one put in the place of the first. The tab takes the
> state of the checkbox when the bar starts, and then at every `change` of
> it: a checkbox that arrives later is followed from its first `change`.

---

# `<closure-summary>`

Read-only renderer fed by a "source" element through a tiny one-way
contract. The summary asks the source for its initial HTML at connect
time; the source pushes updates by calling `refresh(html)` on the
summary when its state changes.

## Pairing

The two elements reference each other by id:

```html
<!-- source must implement getSummaryHTML() -->
<closure-checkbox-group id="privs" summary="priv-summary">…</closure-checkbox-group>

<closure-summary id="priv-summary" source="privs"></closure-summary>
```

The source must:
- expose `getSummaryHTML()` returning an HTML string,
- on every internal change, look up the element pointed at by its
  `summary` attribute and call its `refresh(...)` with the new HTML.

## Attributes

| Attribute | Description |
|---|---|
| `source="id"` | id of the source element |
| `closure-ui-flush="forced"` | added to a page already loaded, start as soon as the script that added it ends instead of in the next frame — needed in a view that may be hidden. Also read from any element that contains it; see *Helpers* |

## Methods

| Method | Description |
|---|---|
| `refresh(html)` | replace the rendered summary |

## CSS Variables

Consumed (for the shadow-DOM list styling):

| Variable | Default |
|---|---|
| `--summary-font-size`     | `12px` |
| `--summary-color`         | `inherit` |
| `--summary-indent`        | `1.2em` |
| `--summary-list-style`    | `disc` |
| `--summary-li-margin`     | `2px 0` |
| `--summary-strong-weight` | `bold` |

## Behaviour

> **Note:** the summary uses Shadow DOM and re-applies its base style
> on every `refresh(...)` — keep `getSummaryHTML()` cheap; expensive
> work belongs upstream in the source.

> **Note:** if the source isn't yet in the DOM at connect time, the
> initial render is skipped silently. The next `refresh(...)` call
> from the source will catch up.

---

# `<closure-form-row>`

Responsive form row that lays out `<closure-form-field>` children in a
CSS grid (when `cols` is given) or flex (when not). Optionally
collapses to a single column when its width drops below `min`.
Light-DOM only — styles are injected once into `<head>`.

## Attributes

| Attribute | Description |
|---|---|
| `cols="*,4em,6em"` | grid template — `*` becomes `1fr`, integers become `Nfr`, anything else passes verbatim |
| `closure-ui-flush="forced"` | added to a page already loaded, start as soon as the script that added it ends instead of in the next frame — needed in a view that may be hidden. Also read from any element that contains it; see *Helpers* |
| `labels="top"`     | labels above fields (default) |
| `labels="side"` / `labels="left"` | labels to the left, inline with the field |
| `labels="right"`   | labels to the right |
| `labels="checkbox-left"` / `labels="checkbox-right"` | label-as-side variants for checkbox layouts |
| `gap="10px"`       | gap between fields (default `10px`) |
| `min="600px"`      | when narrower than this, collapse to one column (sets `cfr-collapsed`) |
| `wrap`             | flex layout: allow rows to wrap |

## Children

`<closure-form-field>` elements (see [`<closure-form-field>`](#closure-form-field)).

## Density

The row inherits `--cfr-*` variables from any ancestor with a
`density="sm\|lg\|xl"` attribute, so a single attribute on a wrapper
re-skins every form below. Available presets:

| Density | Effect |
|---|---|
| `sm` | smaller font / tighter padding / shorter rows |
| `lg` | larger font / roomier padding / taller rows |
| `xl` | extra large |

## Example

```html
<div density="lg">
  <closure-form-row cols="*,4em,6em" gap="14px" min="500px">
    <closure-form-field label="First name" required>
      <input type="text" name="fname">
    </closure-form-field>
    <closure-form-field label="MI">
      <input type="text" name="mi" maxlength="1">
    </closure-form-field>
    <closure-form-field label="DOB">
      <input type="date" name="dob">
    </closure-form-field>
  </closure-form-row>
</div>
```

## CSS Variables

The row both **declares defaults** for its density tokens and
**consumes** the same tokens when laying things out:

| Variable | Default (md) | sm | lg | xl |
|---|---|---|---|---|
| `--cfr-font`        | `13px`       | `11px` | `15px` | `18px` |
| `--cfr-label-font`  | `11px`       | `9px`  | `12px` | `14px` |
| `--cfr-padding`     | `4px 6px`    | `2px 4px` | `6px 10px` | `10px 14px` |
| `--cfr-gap`         | `6px`        | `6px`  | `14px` | `18px` |
| `--cfr-row-mb`      | `6px`        | `4px`  | `10px` | `14px` |
| `--cfr-msg-font`    | `10px`       | `8px`  | `12px` | `13px` |
| `--cfr-pwd-h`       | `23px`       | `18px` | `30px` | `40px` |
| `--cfr-pwd-lh`      | `15px`       | `12px` | `20px` | `24px` |
| `--cfr-label-width` | `80px`       |        |        |        |
| `--cfr-ro-bg`       | `#f8f8f8`    |        |        |        |
| `--cfr-ro-color`    | `#666`       |        |        |        |
| `--cfr-ro-border`   | `#e5e5e5`    |        |        |        |
| `--cfr-ro-label`    | `#999`       |        |        |        |
| `--text-muted`      | `#6b7280`       |        |        |        |
| `--red`             | `#dc2626`       |        |        |        |
| `--warning`         | `#d97706`    |        |        |        |

## Behaviour

> **Note:** when `cols` is set the row uses CSS Grid and ignores per-field
> `width`/`flex` (only `min` and `max` apply). Without `cols` the row
> uses flex and each field's `width`/`flex`/`min`/`max` decide its size.

> **Note:** `min` installs a `ResizeObserver` and toggles the
> `cfr-collapsed` attribute on the host. Children with
> `hide-on-collapse` disappear in that mode — useful for secondary
> fields on narrow screens.

> **Note:** field-level error / warning messages are written into a
> single `.cfr-msg` span the row creates lazily after build. Setting
> both `error` and `warning` on the same field shows the error message.

---

# `<closure-form-field>`

A single labelled field inside a `<closure-form-row>`. Wraps its
content in a `.cfr-body` so the row can stack a label above
(or beside) it. Surfaces validation hints (`error`, `warning`,
`required`) and a hidden inline message that the parent row updates.

Use it to wrap a single input (or `<credential-pwd>`, checkbox tree, etc.) that
needs a label and inline validation messaging inside a form. It does not lay
itself out — width, label position and responsive collapse are decided by the
parent `<closure-form-row>`; the field just owns its label, body wrapper and
error / warning hint.

## Attributes

| Attribute | Description |
|---|---|
| `label="x"`         | label text (rendered in a `.cfr-label` span) |
| `labels="top\|side\|left\|right\|checkbox-left\|checkbox-right"` | per-field override of the row's label position |
| `flex="N"`          | flex grow factor (only when the row is **not** using `cols`) |
| `width="Npx"`       | fixed width (only when the row is **not** using `cols`) |
| `min="Npx"`         | minimum width |
| `max="Npx"`         | maximum width |
| `required`          | adds the trailing `*` indicator on the label |
| `error="x"`         | red border + the message in `.cfr-msg`; takes priority over `warning` |
| `warning="x"`       | amber border + the message in `.cfr-msg` |
| `hide-on-collapse`  | hide this field when the parent row is in collapsed mode |

The label, body wrapper and message span are created by the parent
`<closure-form-row>` on first build — see that component for the full
structural contract.

## Children

Whatever input markup belongs in the body — typically `<input>`,
`<select>`, `<textarea>`, `<credential-pwd>`, `<closure-checkbox-tree>`,
`<closure-checkbox-group>`, `<fingerprint-hands>`. Every direct
descendant gets moved into the `.cfr-body` wrapper at build time.

## Example

```html
<closure-form-row cols="*,2*">
  <closure-form-field label="Email" required>
    <input type="email" name="email">
  </closure-form-field>
  <closure-form-field label="Password" labels="top" warning="Must be at least 12 characters">
    <credential-pwd name="password" required></credential-pwd>
  </closure-form-field>
</closure-form-row>
```

## Behaviour

> **Note:** changing `error` / `warning` after build re-renders the
> message span only; `required` flips the label suffix on the fly. The
> field's children are **not** rebuilt — once moved into `.cfr-body`,
> they stay there.

> **Note:** `error` always wins over `warning` when both are present.
> Clearing both hides the message span (`display: none`).

> **Note:** `flex`, `width`, `min`, `max` are interpreted by the parent
> `<closure-form-row>`. With `cols` set on the row, only `min` / `max`
> have any effect.

> **Note — the name of the control.** The label is drawn in a `<span>`.
> The row gives it an `id` and points the first control of the field at
> it with `aria-labelledby` — an `<input>` that is not hidden, a
> `<select>` or a `<textarea>` — so that whoever does not see the page
> hears the label as the name of the control. A control that already has
> a name (`aria-label`, `aria-labelledby`, a `<label>` of its own) is
> left alone, and so is a field with no `label`. A component in the field
> (`<credential-pwd>`, `<closure-select>`, a tree of checkboxes…) is not
> named this way.

---

# `<closure-data-source>`

Reactive data container that turns inline rows into a set of dependent
`<select>` populations. Renders nothing itself (`display: none`); the
real UI is the `<select>` elements it points at.

The data is declared inline using `<g-row><g-col name="…">value</g-col>`
children (same pattern as `<closure-data-grid>`). Each
`<observed-select>` child describes one population:
which select to fill, which row fields supply the option key and label,
and (optionally) which other select acts as a cascading filter.

Use it for **small, static cascading dropdowns** — country → state → city,
category → subcategory — where the options are known up front and a network
round-trip per change would be overkill. Because the rows are baked into the
HTML, it is not meant for large or live datasets: for those, fetch from the
server and populate the selects yourself.

## Attributes

None of its own: configuration lives in the children. `closure-ui-flush="forced"`, on it
or on an element that contains it, makes one added to a page already loaded
start as soon as the script that added it ends — see *Helpers*.

## Children

### `<g-row><g-col name="x">…</g-col></g-row>`

Each `<g-row>` is one row. Each `<g-col name="x">` cell becomes a
field; cell text is trimmed.

### `<observed-select>`

| Attribute | Description |
|---|---|
| `list-id="id"`           | id of the `<select>` to populate |
| `key-field="name"`       | row field used as option `value` |
| `label-field="name"`     | row field used as option text (defaults to key) |
| `filter-control="id"`    | id of another `<select>` whose value filters this one |
| `filter-field="name"`    | row field to compare with the filter control's value |
| `selected-value="x"`     | initial selection after the first population |
| `blank-value-key="x"`    | when present, prepend a blank option with this `value` |
| `blank-value-label="x"`  | label for the blank option (defaults to empty) |

## Example

```html
<closure-data-source>
  <g-row><g-col name="country">US</g-col><g-col name="country_name">United States</g-col><g-col name="state">NY</g-col><g-col name="state_name">New York</g-col></g-row>
  <g-row><g-col name="country">US</g-col><g-col name="country_name">United States</g-col><g-col name="state">CA</g-col><g-col name="state_name">California</g-col></g-row>
  <g-row><g-col name="country">CA</g-col><g-col name="country_name">Canada</g-col><g-col name="state">ON</g-col><g-col name="state_name">Ontario</g-col></g-row>

  <observed-select list-id="sel-country"
                   key-field="country" label-field="country_name"></observed-select>
  <observed-select list-id="sel-state"
                   key-field="state" label-field="state_name"
                   filter-control="sel-country" filter-field="country"></observed-select>
</closure-data-source>

<select id="sel-country"></select>
<select id="sel-state"></select>
```

## Behaviour

> **Note:** populated options are **deduplicated by key** — duplicate
> rows for the same country won't repeat the country option.

> **Note:** initial population uses `selected-value` if set; on every
> cascade after that, the dependent select resets to its blank entry
> (when one was declared) instead of preserving a now-illegal choice.

> **Note:** every population fires a non-bubbling `change` event on the
> populated select so further dependents update in turn.

---

# `<fingerprint-hands>`

Two-hand SVG diagram for capturing or displaying which fingerprints have
been recorded. Shadow DOM, `formAssociated`. Each finger is independently
selectable / toggleable.

Finger naming: `l1`–`l5` for the left hand (`l1`=thumb), `r1`–`r5` for
the right hand (`r1`=thumb).

Use it as a form-associated **state diagram** for a biometric-capture workflow:
it shows, per finger, whether a print has been recorded and — with `toggle` —
lets an operator mark fingers by hand, e.g. an enrolment screen that pairs it
with an external scanner driving the state. As a `formAssociated` control it
carries a `name` and posts its per-finger string with the form, like any input.

It does **not** read or capture actual fingerprints — there is no scanner
integration here; it only renders and edits the *recorded / not-recorded* state
you feed it (via attributes, `value`, or clicks).

## Attributes

| Attribute | Description |
|---|---|
| `size="sm\|md\|lg\|xl\|xxl"` | overall size (default `md`) — 80 / 120 / 160 / 220 / 300 px |
| `name="x"`                   | form field name (read by ElementInternals) |
| `toggle`                     | clicks / Space / Enter flip the finger between on/off |
| `readonly`                   | every finger renders but isn't interactive |
| `l1` … `l5`, `r1` … `r5`     | per-finger state — `1`/`on` = captured (green), `0`/`off` = empty (grey), `-1`/`disabled` = palm-coloured & ignored by the form |
| `value="l1:1,l2:0,…"`        | bulk-set state via the form value format |

When an attribute is absent, the finger defaults to `off`.

## Form value

```
l1:1,l2:0,l3:0,l4:0,l5:0,r1:1,r2:0,r3:0,r4:0,r5:0
```

Disabled fingers are encoded as `-1` so the server can distinguish
"not captured" from "not applicable".

## Properties

| Property | Description |
|---|---|
| `.value` (get) | the form-value string above |
| `.value` (set) | parses the form-value format and applies it as attributes. An empty value (`''`, `null`) takes it back to the fingers it was loaded with |

## Events

| Event | Bubbles | Detail |
|---|---|---|
| `finger-click` | yes | `{ finger, state }` (state after the click) |
| `change`       | yes | (none) |

`finger-click` is fired on click, on Space, and on Enter when the focus
indicator is on a non-disabled finger. `change` comes after it when that
click or key changed the finger (with `toggle`), so a `<target-closure>`
counts it as unsaved changes; it is not dispatched when `.value` or an
attribute is set by program, nor by a reset of the form.

## Example

```html
<fingerprint-hands size="lg" name="fingers"
                   l1="1" l3="on" l4="disabled"
                   toggle></fingerprint-hands>
```

## CSS Variables

| Variable | Default | Used for |
|---|---|---|
| `--fh-captured`        | `#4ade80` | captured fill |
| `--fh-captured-stroke` | `#22c55e` | captured stroke |
| `--fh-empty`           | `#e5e5e5` | empty fill |
| `--fh-empty-stroke`    | `#bbb`    | empty stroke |
| `--fh-palm`            | `#f5f5f5` | palm + disabled fill |
| `--fh-palm-stroke`     | `#ddd`    | palm + disabled stroke |
| `--fh-focus`           | `#3b82f6` | finger focus stroke |
| `--fh-focus-ring`      | `#3b82f6` | host focus ring |
| `--text-muted`         | `#6b7280`    | "Left" / "Right" labels |

## Behaviour

> **Note:** keyboard navigation walks the fingers in anatomical order
> (left pinky → left thumb → right thumb → right pinky), wrapping at
> both ends and skipping disabled fingers.

> **Note:** the host gets `tabindex="0"` automatically. The visual focus
> ring uses `:focus-visible` so it appears for keyboard users only.

> **Note:** without `toggle` the click still fires `finger-click` but
> doesn't change state — useful for read-only displays where the host
> wants to react to clicks externally.

> **Note:** a reset of the form (`form.reset()`, a `<button type="reset">`,
> `<response-item type="reset-form">`) takes the field back to the state it
> was loaded with: the fingers it had when it came to the page. Neither
> `finger-click` nor `change` is dispatched. A reset that a listener
> cancels (`preventDefault()`) leaves it as it is.

---

# `<session-keep-alive>`

Idle countdown for admin / bookkeeper portal sessions. Renders a small
`<closure-btn>` showing the remaining time before automatic logout.
Clicking the button extends the session (optionally consulting the
server). When the countdown reaches zero the page navigates to the
configured logoff URL.

## Attributes

| Attribute | Description |
|---|---|
| `timeout="seconds"`   | initial countdown in seconds (default `1800` — 30 min) |
| `warn-at="seconds"`   | switch the button to red warning when remaining ≤ this (default `60`) |
| `extend-url="path"`   | POST here on click to extend the **server** session; without it, the click only resets the client countdown |
| `expire-url="path"`   | POST here when the countdown reaches zero (browser navigates to whatever the server responds); without it, only the `session-expired` event fires |
| `activity-reset`      | also reset the countdown on any mouse / keyboard / touch activity |
| `resume-extend`       | when the browser puts the page back from its memory (going back or forward without loading it again), do what a click on the button does (see *Behaviour*) |
| `data-*`              | sent as form fields with both `extend-url` and `expire-url` POSTs (e.g. `data-sid="…"`) |

### `extend-url` JSON contract

| Response | Meaning |
|---|---|
| `{"ok":true,  "until":"<ISO>"}`                                              | granted, set countdown from now until `until` |
| `{"ok":true,  "remaining":<seconds>}`                                        | granted, set countdown to `remaining` seconds |
| `{"ok":true}` (no `until` / `remaining`)                                     | granted, reset to `timeout` |
| `{"ok":false, "redirect":"<url>", "method":"POST"\|"GET", "payload":{…}}`    | denied — client navigates as instructed |

Anything else → `session-extend-failed` event, **no** countdown reset.

> **Clock skew — prefer `remaining`.** `until` is resolved against the
> **browser clock** (`new Date(until) − Date.now()`), so a user whose
> system clock is off will see the session end early or late. Return
> **`remaining`** (exact seconds, computed server-side) when the client
> clock can't be trusted — it is immune to skew. `until` stays available
> for convenience when the client clock is reliable. (This element does
> **not** reuse `<clock-display>`'s server-time offset: that offset is
> private per `<clock-display>` instance and may not be present on the
> page, so `remaining` is the robust path.)

## Events

| Event | Bubbles | Detail | Fired when |
|---|---|---|---|
| `session-expired`       | yes | (none)                    | countdown reaches zero (right before the `expire-url` POST, if any) |
| `session-extended`      | yes | server response (or none) | extend was granted (server `ok` or `extend-url` unset) |
| `session-extend-failed` | yes | server response (or `{}`) | extend fetch failed (network or server `!ok` without redirect) |

## Example

```html
<session-keep-alive
  timeout="900"
  warn-at="120"
  extend-url="/admin/keep-alive"
  expire-url="/admin/logoff"
  data-sid="abc123"
  activity-reset
  resume-extend></session-keep-alive>
```

## CSS Variables

| Variable | Default | Used for |
|---|---|---|
| `--ska-warn-bg`     | `#fee2e2` | warn-state background |
| `--ska-warn-color`  | `var(--red, #dc2626)` | warn-state text colour |

## Behaviour

> **Note:** every `data-*` attribute on the host is mirrored as a form
> field on **both** the extend POST and the expire POST. Use it to
> propagate identifiers (session id, csrf token, etc.) without extra
> wiring.

> **Note:** the warning state toggles automatically via the `warn` host
> attribute when the countdown crosses `warn-at`. Style it (or override
> the CSS variables above) to integrate with your colour scheme.

> **Note:** with `activity-reset`, the listeners are attached to the
> document with `passive: true` and removed on disconnect. They reset
> the countdown but do **not** call the server — only the explicit
> button click hits `extend-url`.

> **Note — a page put back from memory.** Going back or forward, the browser
> may show the page from its memory exactly as it was, without loading it
> again. The countdown then still points at the deadline it had when the
> page was left: it shows what is left of that old deadline, and expires at
> once when the deadline has passed — even if the user kept working on other
> pages meanwhile. With `resume-extend` the element does then what a click on
> the button does: with `extend-url` it asks the server and takes the
> countdown it answers (or follows its redirect); without `extend-url` it
> restarts the client countdown. If the server cannot be asked
> (`session-extend-failed`) the countdown goes on towards the old deadline.
> Without the attribute nothing changes, and the element listens to nothing
> of the page.

> **Note — the last extension counts.** When an extension is asked for
> before the one before it was answered — two clicks, or a click while
> `resume-extend` is asking — the answer to the earlier one is dropped: no
> event, no redirect, no change of the countdown. Only the last one asked
> for says how the session goes on.

---
