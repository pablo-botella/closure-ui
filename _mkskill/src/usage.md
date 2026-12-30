---
mkskill:
  pos: 30
  in: "*"
---

## Install

Two ways to get the bundle:

- **GitHub release** — download `closure-ui.min.js` (or the readable
  `closure-ui.js`) from the
  [latest release](https://github.com/pablo-botella/closure-ui/releases/latest);
  every release also carries version-stamped twins and `checksums.txt`.
- **npm** — `npm i closure-ui` (also pnpm/yarn/bun).

## Usage

Include the bundled script in the `<head>` of your page:

```html
<script src="release/closure-ui.min.js"></script>
```

Or straight from a CDN — pin the exact version you tested:

```html
<script src="https://cdn.jsdelivr.net/npm/closure-ui@0/closure-ui.min.js"></script>
```

Then use any of the elements:

```html
<btn-grid cols="2">
  <closure-btn ct-role="save">Save</closure-btn>
  <closure-btn ct-role="cancel">Cancel</closure-btn>
</btn-grid>

<clock-display small dot></clock-display>
```

Full per-component documentation (attributes, events, CSS variables,
examples) is generated into [`release/closure-ui.md`](release/closure-ui.md).

### Where the script tag goes

The place for it is `<head>`, as a plain `<script src>`: the components
are defined before the browser reads the page, so each element is a
component from the moment the browser reaches it, in document order.

The bundle also works at the end of `<body>`, or with `defer`. What
changes there is that the elements written in the page become components
when the bundle is loaded, instead of as the page is read:

- Until then the browser does not know them, and lays out what is written
  inside them as plain content: the default text of a `<closure-bind>`,
  the rows and the `<on-no-results>` message written in a
  `<closure-data-grid>`.
- They become components one component at a time, in the order the bundle
  defines them — every `<signal-event>` of the page, then every
  `<closure-bind>`, and so on — not in document order.
- A `<signal-event>` written in the page runs its directive at once and
  dispatches its event when the bundle has ended loading, so the directive
  of a signal written further down the page runs before the event of an
  earlier one. See the note *a signal that is in the page before the
  bundle*, under `<signal-event>` in the component documentation.

