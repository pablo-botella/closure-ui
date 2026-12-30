/*<%% note:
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
%%>*/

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
