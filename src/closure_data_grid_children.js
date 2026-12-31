/*<%% note:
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
%%>*/

['grid-col', 'grid-col-pk', 'grid-card', 'grid-footer-buttons', 'g-row', 'g-col', 'g-detail', 'grid-key', 'query-definition', 'query-param',
 'on-no-results', 'on-fetch-error', 'grid-layout', 'filter-preset',
 'filter-set-value-btn'].forEach(tag => {
  if (!customElements.get(tag)) {
    customElements.define(tag, class extends HTMLElement {
      connectedCallback() { this.style.display = 'none'; }
    });
  }
});
