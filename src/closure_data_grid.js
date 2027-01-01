/*<%% note:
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
%%>*/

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
          /*<%% if:mockup %%>*/ console.log('[resolveParams] filter.' + key + ' =', JSON.stringify(v), 'filters=', JSON.stringify(this._filters)); /*<%% end %%>*/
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
