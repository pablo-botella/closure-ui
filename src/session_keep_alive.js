/*<%% note:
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
%%>*/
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
