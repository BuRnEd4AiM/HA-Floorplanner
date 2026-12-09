"""Icons instead of emojis, phase 1 (5.42.0) and phase 2 (5.43.0, every other emoji; static/icons.js): ⚙ → Allgemein → „Symbole: Emojis | Icons“, next to „Design“. Emojis by default while
the phases come in: the buttons keep their emoji in index.html. „Icons“ swaps the symbols of the fixed controls (top bar, groups of ⚙,
tabs, page heads, room card) for Material Design Icons, „Emojis“ brings them back, both without a reload. The settings search finds the
row; the same in the new panel („✨ Neu“, ?ui=2).
"""
st_sym = api("api/settings")
set_setting("language", "de"); set_setting("symbols", "emoji")
own_sym = []
pgY = b.new_page(viewport={"width": 1440, "height": 1000}, extra_http_headers={"X-Remote-User-Name": "admin"})
pgY.on("console", lambda m: own_sym.append(m.text) if m.type == "error" and not m.text.startswith("Failed to load resource") else None)
pgY.on("pageerror", lambda e: own_sym.append("PAGEERROR " + str(e)))
svg_in = lambda sel: pgY.evaluate("(s) => !!document.querySelector(s)?.querySelector('svg.ico')", sel)
text_of = lambda sel: pgY.evaluate("(s) => document.querySelector(s)?.textContent.trim()", sel)
icons_shown = lambda: pgY.evaluate("[...document.querySelectorAll('svg.ico')].length")
icons_where = lambda: pgY.evaluate("[...document.querySelectorAll('svg.ico')].map((e) => { const p = e.parentElement; return `${p.tagName}#${p.id}.${p.className}<${p.parentElement?.id || p.parentElement?.className}`; })")

# the visible texts that still hold an emoji with an icon (what icons.js leaves alone: fields, drop-downs, SVG, canvas, .noIco)
LEFT_SYM = """async () => { const I = await import('./icons.js');
  const SKIP = 'script,style,textarea,input,select,option,svg,canvas,[data-ico],[data-ico-text],[contenteditable],.noIco';
  const w = document.createTreeWalker(document.body, 4), out = [];
  for (let n = w.nextNode(); n; n = w.nextNode()) { const p = n.parentElement;
    if (p && !p.closest(SKIP) && p.getClientRects().length && I.splitEmoji(n.data)) out.push(`${p.id || p.className}: ${n.data.trim().slice(0, 30)}`); }
  return out; }"""

def load_sym(ui2=False):
    pgY.goto(BASE + "?debug=1&mode=live" + ("&ui=2" if ui2 else "")); pgY.wait_for_function("window.__fp && window.__fp.ready()", timeout=60000)
    pgY.wait_for_timeout(1000)


def settings_sym():
    if not pgY.evaluate("!!document.querySelector('#settingsDialog[open]')"):
        pgY.click("#settingsBtn"); pgY.wait_for_timeout(600)
    pgY.click("#sgNav [data-group=general]"); pgY.wait_for_timeout(300)


def pick_sym(v):
    pgY.click(f".segBtns[data-for=setSymbols] button[data-value={v}]"); pgY.wait_for_timeout(1200)


def close_sym():
    pgY.evaluate("document.querySelector('#settingsDialog[open] .dlgClose')?.click()"); pgY.wait_for_timeout(500)


def search_sym(q):
    pgY.fill("#setSearch", q); pgY.wait_for_timeout(500)
    found = pgY.is_visible(".segBtns[data-for=setSymbols]")
    pgY.fill("#setSearch", ""); pgY.wait_for_timeout(300)
    return found


for ui2 in (False, True):
    panel = "✨ Neu" if ui2 else "Klassisch"
    set_setting("symbols", "emoji")
    load_sym(ui2)
    check(f"{panel}: emojis by default, the buttons show the emoji of index.html and no icon is drawn",
          api("api/settings")["symbols"] == "emoji" and text_of("#undoBtn") == "↶" and text_of("#settingsBtn") == "⚙" and icons_shown() == 0
          and (not ui2 or pgY.evaluate("document.body.classList.contains('uiV2')")), [text_of("#undoBtn"), text_of("#settingsBtn"), icons_shown()])
    settings_sym()
    seg = pgY.evaluate("[...document.querySelectorAll('.segBtns[data-for=setSymbols] button')].map((b) => [b.dataset.value, b.classList.contains('on'), b.innerText.trim()])")
    check(f"{panel}: „Symbole“ stands in „Allgemein“ under „Design“ as two buttons, „Emojis“ chosen",
          seg == [["emoji", True, "Emojis"], ["icons", False, "Icons"]] and "Symbole" in pgY.inner_text("#settingsDialog details[data-group=general]"), seg)
    check(f"{panel}: the settings search finds „Symbole“, also as „icons“", search_sym("Symbole") and search_sym("Icons"))
    settings_sym()
    pick_sym("icons")
    check(f"{panel}: „Icons“ is saved and swaps the symbols at once (top bar, groups of ⚙, close button), without a reload",
          api("api/settings")["symbols"] == "icons" and svg_in("#undoBtn") and svg_in("#settingsBtn")
          and svg_in("#settingsDialog details[data-group=general] .sgIcon") and svg_in("#settingsDialog .dlgClose")
          and pgY.get_attribute("#undoBtn", "aria-label") == "Undo", api("api/settings")["symbols"])
    close_sym()
    # 5.43.0, phase 2: every other emoji of the page with an icon is swapped too (icons.js, swapAll and a MutationObserver)
    left = pgY.evaluate(LEFT_SYM)
    check(f"{panel}: with „Icons“ no emoji with an icon is left in the text of the page (status pills, weather, labels, tiles, scenes …)",
          left == [] and pgY.evaluate("document.querySelectorAll('svg.ico.auto').length") > 10
          and pgY.evaluate("document.documentElement.classList.contains('icons')"), left[:8])
    check(f"{panel}: with „Icons“ the grey hint of the settings search has no emoji, it comes back with „Emojis“",
          not pgY.get_attribute("#setSearch", "placeholder").startswith("🔍"), pgY.get_attribute("#setSearch", "placeholder"))
    if not ui2:
        pgY.click("#tabBar [data-tab=household]"); pgY.wait_for_timeout(1200)
        left = pgY.evaluate(LEFT_SYM)
        check("Klassisch: with „Icons“ a page drawn later (🧺 Haushalt) gets its icons at once", left == [], left[:8])
        pgY.click("#tabBar [data-tab=house]"); pgY.wait_for_timeout(800)
        pgY.evaluate("window.__fp.setStatus('💡 11 Lichter aus: Ganzes Haus')"); pgY.wait_for_timeout(300)
        shown = pgY.evaluate("!!document.querySelector('#status svg.ico.auto')")
        pgY.wait_for_timeout(6600)                                                      # statusline.js: STATUS_LIVE_MS
        check("Klassisch: with „Icons“ the status line shows its icon and still goes away by itself",
              shown and pgY.evaluate("document.querySelector('#status').textContent") == "", [shown, pgY.evaluate("document.querySelector('#status').textContent")])
    if not ui2:
        pgY.click("#tabBar [data-tab=climate]"); pgY.wait_for_timeout(1000)
        check("Klassisch: the tabs and the head of the page 🌡 Klima show icons, the names stay",
              svg_in("#tabBar [data-tab=climate] .ti") and "Klima" in text_of("#tabBar [data-tab=climate]")
              and pgY.evaluate("[...document.querySelectorAll('.tpHead h2')].some((h) => h.offsetParent && h.querySelector('svg.ico') && h.textContent.trim() === 'Klima')"))
        settings_sym(); pick_sym("emoji"); close_sym()
        check("Klassisch: back to „Emojis“ without a reload: the open page, the tabs and the buttons show their emoji again",
              api("api/settings")["symbols"] == "emoji" and text_of("#undoBtn") == "↶" and not svg_in("#tabBar [data-tab=climate] .ti")
              and pgY.evaluate("[...document.querySelectorAll('.tpHead h2')].some((h) => h.offsetParent && h.textContent.trim() === '🌡️ Klima')")
              and icons_shown() == 0, icons_where())
        # 5.42.0: the number on a tab (machines done on 🧺 Haushalt, #490) stayed only until any setting was saved: the symbol was
        # painted again with the whole element, the number inside it went with it (also with „Emojis“, so for everybody)
        theme0 = api("api/settings")["theme"]
        for mode in ("emoji", "icons"):
            if mode == "icons":
                settings_sym(); pick_sym("icons"); close_sym()
            pgY.evaluate("""() => { const i = document.querySelector('#tabBar [data-tab=climate] .ti');
              i.querySelector('.tbBadge')?.remove(); i.append(Object.assign(document.createElement('span'), { className: 'tbBadge', textContent: '2' })); }""")
            settings_sym()
            other = "light" if theme0 != "light" else "dark"
            pgY.click(f".segBtns[data-for=setTheme] button[data-value={other}]"); pgY.wait_for_timeout(1200)
            pgY.click(f".segBtns[data-for=setTheme] button[data-value={theme0}]"); pgY.wait_for_timeout(1200)
            close_sym()
            badge = pgY.evaluate("""() => { const i = document.querySelector('#tabBar [data-tab=climate] .ti');
              return [i.querySelector('.tbBadge')?.textContent || '', !!i.querySelector(':scope > svg.ico'), i.firstChild?.nodeType === 3 ? i.firstChild.data : ''] }""")
            check(f"Klassisch: with „{mode}“ the number on a tab stays when another setting is saved, the symbol stays as it was",
                  badge[0] == "2" and api("api/settings")["theme"] == theme0
                  and (badge[1] if mode == "icons" else badge[2].startswith("🌡")), badge)
        settings_sym(); pick_sym("emoji"); close_sym()
        pgY.click("#tabBar [data-tab=house]"); pgY.wait_for_timeout(600)
    else:
        load_sym(True)
        check("✨ Neu: stored „Icons“ shows the icons right after loading", svg_in("#undoBtn") and svg_in("#settingsBtn"))
        settings_sym(); pick_sym("emoji"); close_sym()
        check("✨ Neu: back to „Emojis“ without a reload", api("api/settings")["symbols"] == "emoji" and text_of("#undoBtn") == "↶" and icons_shown() == 0
              and pgY.get_attribute("#setSearch", "placeholder").startswith("🔍") and not pgY.evaluate("document.documentElement.classList.contains('icons')"),
              [icons_where(), pgY.get_attribute("#setSearch", "placeholder")])

pgY.evaluate("localStorage.removeItem('fp.ui'); localStorage.removeItem('fp.ui.open')")   # the next parts get the classic panel
check("symbols: no errors on the page", not own_sym, own_sym[:5])
pgY.close()
set_setting("symbols", st_sym.get("symbols", "emoji")); set_setting("language", st_sym.get("language", "de"))
