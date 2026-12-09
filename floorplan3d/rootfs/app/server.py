"""3D Floorplan – backend for the Home Assistant add-on.

- serves the frontend (static/)
- stores the floor plan layout, user settings and custom GLB models under DATA_DIR
- reads entities and calls services through the Supervisor proxy (or, without the Supervisor, Home Assistant itself: #489)
"""
import asyncio
import base64
import datetime
import hashlib
import hmac
import html
import json
import math
import logging
import os
import re
import secrets
import shutil
import time
import types
from pathlib import Path
from urllib.parse import unquote

import aiohttp
from aiohttp import web

import alarmnotify as an
import assetver
import boards
import channel as chn
import flows as fl
import garden as gn
import guard as gd
import guide as vg
import hadevices
import haflows as hf
import hanames
import devlog as dl
import heatlog as hlog
import heatrules as hr
import specialdays as sdays
import tablets as tb
import roomsensors as rsens
import household as hh
import controls
import counters
import halogin as hl
import importer
import manifest as mf
import pages
import renames as rn
import matterlinks  # 📡 Matter in the Funk-Karte (5.28.3)
import roommap as rm
import sunshade
import vacation
import guest as gs
import maintenance as mt
import alarmpic as apic
import monthreport as mr
import tgbot
import piccard as pc  # 🖼 Bildkarten fürs Handy (5.33.0)
import hamedia  # 🖼 a picture in a notification of the Home Assistant app (5.35.0)
import scenes as sc
import trains as tr
import rulesrun as rr
import timeline as tl
import usedby as ub
import voice as vc

STATIC_DIR = Path(__file__).parent / "static"
ASSETS = assetver.Versions(STATIC_DIR)              # the fingerprint in the address of every interface file (assetver.py)
# the token for Home Assistant: the Supervisor's in the add-on; without the Supervisor (Home Assistant as a Docker container, #489) a
# long-lived access token (HA_TOKEN) and Home Assistant's address (HA_URL, e.g. http://192.168.1.10:8123)
SUPERVISOR_TOKEN = os.environ.get("SUPERVISOR_TOKEN") or os.environ.get("HA_TOKEN")
HA_URL = "" if os.environ.get("SUPERVISOR_TOKEN") else os.environ.get("HA_URL", "")
HA_API = os.environ.get("HA_API") or (hl.ha_base(HA_URL) + "/api" if HA_URL else "http://supervisor/core/api")
HA_LOGIN = bool(os.environ.get("HA_TOKEN")) and not os.environ.get("SUPERVISOR_TOKEN")   # no Ingress: who opens the page logs in with Home Assistant
HA_PUBLIC_URL = os.environ.get("HA_PUBLIC_URL", "")   # Home Assistant's address for the browser, when it is another than HA_URL
APP_URL = os.environ.get("APP_URL", "")               # the page's own address, when it is behind a proxy or in a folder
PORT = int(os.environ.get("PORT", "8099"))
OPTIONS_FILE = Path(os.environ.get("OPTIONS_FILE", "/data/options.json"))

MAX_MODEL_BYTES = 20 * 1024 * 1024
MAX_LAYOUT_BYTES = 10 * 1024 * 1024
MAX_BG_BYTES = 8 * 1024 * 1024

LANGUAGES = ("auto", "de", "en", "fr", "es", "it", "nl", "pl", "zh")
DEFAULT_SETTINGS = {
    "language": "auto",        # auto (language of the browser) | de | en | fr | es | it | nl | pl | zh
    "langChosen": False,       # true once somebody picked a language; until then every start follows the browser (older installs had "de" stored by default)
    "theme": "dark",           # holo | dark | light | glass | glasslight (🍏 5.37.0, only a choice)
    "symbols": "emoji",        # emoji | icons: the symbols of the controls (static/icons.js); emoji until every part has its icon
    "units": "metric",         # metric | imperial
    "grid": 0.25,              # meters
    "wallHeight": 2.6,
    "wallThickness": 0.2,
    "shadows": True,
    "autosaveSeconds": 1.5,
    "lowWalls": False,
    "cameraImages": True,       # still images of cameras in the room panel and the camera popup (a camera shows people: can be switched off)
    "labelMode": "important",   # value labels on devices: none | important (sensors, climate, covers) | all
    "cutaway": True,           # walls facing the camera sink down
    "earth": "solid",          # ground around the house: off | glass | solid (cut open on the camera's side)
    "earthMargin": 5.0,        # metres of lawn around the house when no plot (Grundstück) is drawn
    "wallStop": True,          # devices cannot be dragged through walls (doors let them pass)
    "seeThrough": False,       # walls between the camera and the room turn see-through instead of sinking down
    "placeSelect": True,       # a device that was just placed stays selected (movable at once); the next click on empty space deselects it
    "updateCheck": True,       # edit mode asks GitHub every few minutes whether a newer version exists (only the public manifest is fetched)
    "autoBackup": False,       # automatic backups into the backups folder of the add-on configuration (addon_configs/<...>_floorplan3d/backups)
    "backupEveryHours": 24.0,  # ... one backup this many hours after the last one (24 = daily)
    "backupKeepDays": 14.0,    # automatic backups older than this many days are deleted (the newest one always stays)
    "backupKeepCount": 30.0,   # ... and never more than this many automatic backups are kept
    "backupRecording": True,   # a backup (also the automatic one) holds the recordings too: security / 📜 Protokoll days and the 🩺 heating journal
    "backupSecrets": False,    # ... and the CallMeBot keys (readable in the file); the codes are always in it, only as their fingerprint
    "timelineOn": True,        # security view: record what switched in the house (timeline.py), one file per day in addon_configs/<...>/timeline
    "timelineKeepDays": 7.0,   # ... days kept before today (older ones are deleted)
    "alerts": True,            # smoke, gas, CO, water, alarm and windows open in the rain: banner + red room
    "alertJump": False,        # jump to the room of a new warning by itself (wall tablets)
    "weatherEntity": "",       # weather.* for "window open in the rain" and the weather in the sky (#419); empty = the first one
    "sky": "time",             # time: the sky behind the 3D view follows the sun and the weather (#418) | off: one colour
    "energyCard": True,        # live mode on wide screens: the energy flow as a picture instead of the line of numbers (#420)
    "roomTiles": True,         # live mode: a card per room at the bottom (#421)
    "roomLabels": True,        # live mode, wide screens: a label over every room in the 3D view (name, temperature, lights, somebody there, #430)
    "windowFrames": "white",   # white | anthracite | wood: the colour of the window frames; anthracite with lighter walls (#428), wood (#754)
    "doorLeaf": "",            # the doors of the house (#754, static/doorlook.js): the leaf of the inner doors, '' = wood as always, else '#rrggbb'
    "doorFrame": "",           # ... their frame, '' = white
    "outerDoorLeaf": "",       # ... the leaf of the doors to the outside (front door, terrace door), '' = as the inner doors
    "outerDoorFrame": "",      # ... their frame, '' = as the inner doors
    "facade": "",              # the finish of the outside of the walls (#448): '' (their colour, as always) or a facade pattern (importer.FACADE_FINISHES)
    "facadeColor": "",         # ... its colour, '' for the pattern's own
    "idleReturn": 0.0,         # wall tablets: minutes without a touch until the start view returns (0 = off)
    "saver": "off",            # wall tablets, screen saver (static/kiosk.js): off | orbit (the house turns) | clock | black
    "saverAfter": 5.0,         # ... after these minutes without a touch
    "saverSpeed": "normal",    # ... how fast the house turns: slow | normal | fast
    "saverClock": False,       # ... a clock over the turning house
    "nightDim": "off",         # off | sun | time | always: dim the live view at night (always: whenever nobody touches it)
    "nightFrom": "22:00",
    "nightTo": "06:00",
    "dimAfter": 1.0,           # ... after these minutes without a touch
    "dimLevel": 0.7,           # ... how dark: the opacity of the black layer (0.2..0.95)
    "dimClock": False,         # ... with a clock on the dimmed screen
    "wakeEntity": "",          # a motion sensor that wakes the screen ('' = none)
    "keepAwake": False,        # keep the screen on (the browser's wake lock)
    "reloadAt": "",            # 'HH:MM': load the page again once a day ('' = never)
    "cleanBtn": True,          # the 🧽 button on tablets: the screen ignores every touch for a while, to wipe it (5.13.0, static/tabletextras.js)
    "cleanSecs": 30.0,         # ... for so many seconds
    "belowMode": "dim",        # floors below the open one: dim (see-through, belowVisibility) | stacked (clearly visible) | hidden
    "belowLabels": True,       # room names and value labels of the floors below the open one (#249)
    "houseFloors": "normal",   # floors of the whole-house view: normal (as built) | apart (pulled apart) | stacked (like a real house)
    "belowVisibility": 0.5,    # how clearly floors below the current one shine through (0.05..1)
    "wallOpacity": 0.72,       # hologram walls: 0.2 (glass) .. 1 (solid)
    "glowRadius": 3.5,         # metres a lamp lights up
    "glowStrength": 1.0,
    "glowHeight": 1.6,         # metres the coloured glow climbs the walls
    "defaultLightColor": "#ffc861",
    "userRooms": {},           # Home Assistant user name -> room name (one tablet per room)
    "effectColors": {},        # light effect / scene name -> display colour (HA does not report what an effect looks like)
    "userViews": {},           # Home Assistant user name -> 3d | 2d | split | all (what that user sees in live mode)
    "userPresets": {},         # Home Assistant user name -> its own start values for the look (PRESET_FIELDS, #250)
    "userLocks": {},           # Home Assistant user name -> what that user may not use (LOCKS, static/userlocks.js)
    "userRights": {},          # Home Assistant user name -> {kind: view | onoff}: what that user may switch per kind of device (tablets.py, 5.13.0)
    "guest": {"on": False, "user": "gast", "room": "", "until": ""},   # 👥 Gäste-Zugang (guest.py, 5.21.0)
    "maintenance": [],         # 🔧 Wartung of the 🩺 Haus-Check (maintenance.py, 5.24.0)
    "monthReport": {"on": False, "day": 1, "hour": 8},   # 📊 Monatsbericht (monthreport.py, 5.26.0)
    "userKiosk": {},           # Home Assistant user name -> more own wall tablet values and its Fully Kiosk entities (tablets.KIOSK_FIELDS, 5.13.0)
    "startViews": {},          # Home Assistant user name or "*" (everybody) -> saved start view (static/startview.js, #315)
    "userBuildings": {},       # Home Assistant user name -> the building of a plan that user sees (several buildings in one plan, #409)
    "userTabs": {},            # Home Assistant user name -> {"hide": [tab], "start": tab, "variants": {page: version}}: the tab bar of that user
                               # (TABS, static/tabs.js, #479) and the own version of a page he sees (#507)
    "tabBar": True,            # the tab bar at the bottom of the live view (#479): the house and pages beside it
    "agendaCalendars": [],     # the calendars of the page ☀ Heute (#481); empty = all calendars of Home Assistant
    "wasteCalendar": "",       # the calendar of the waste collection (#481): its next dates stand apart on the page ☀ Heute
    "presence": {"rule": "ha", "ssids": []},   # who is really at home (#495, pages.clean_presence): {rule: ha | any | two, ssids: [the home Wi-Fi]}
    "routines": [],            # the buttons of the page ▶ Abläufe (#483): scenes, scripts, buttons; empty = every scene and script
    "routineLeave": "",        # the routine "Ich gehe" starts after its check (a scene, script or button, #483); "" = only the check
    "routineNight": "",        # the same for "Gute Nacht"
    "pageLayouts": {},         # the pages arranged by an admin (#484): {page: {"order", "hidden", "cards"}} (boards.py, static/pagelayout.js)
    "pageVariants": {},        # own versions of a page for some users (#507): {page: [{"id": "v_…", "name", "icon", "layout"}]} (static/pagevariants.js)
    "sceneBar": {"on": True, "items": [], "pages": {}},   # the scene bar over the tab bar (#597): one list for every page, a page or a version
                               # of it with its own list or none: {"pages": {page or page@version: {"mode": own | off, "items"}}} (boards.clean_scene_bar)
    "customTabs": [],          # own pages of the tab bar (#484): [{"id": "p_…", "name", "icon"}]
    "tabOrder": [],            # the order of the tab bar (#484): tab keys, the house always first
    "radioStations": [],       # the radio stations of the page 🎵 Musik & TV (#490): [{"name", "url"}] (pages.clean_stations)
    "shoppingList": "",        # the to-do list of the page 🧺 Haushalt (#490): a todo.*; "" = a shopping list of Home Assistant
    "appliances": {},          # the machines of 🧺 Haushalt an admin chose (#490): {washer|dryer|dishwasher: {"power", "status"}}; the rest by name
    "householdTell": False,    # 🔔 a message whenever a machine is done, not only when somebody tapped "Sag mir Bescheid" (#531)
    "car": {},                 # 🚗 the car's entities an admin chose (#533, garden.clean_car): battery, range, charging, power, ends, mode, name
    "cars": [],                # 🚗 more cars (#631, garden.clean_cars): each like "car", only the entities chosen (nothing found by name)
    "garden": {"zones": [], "minutes": 10},   # 🌱 the watering zones an admin chose and how long "💧 gießen" waters (#533, garden.clean_garden)
    "favorites": [],           # entity ids of the favourites in front of the room tiles (#471, static/favorites.js)
    "roofTemplates": [],       # own ready-made roofs („⭐ Mein Dach merken“, 5.1.0, static/rooftemplates.js): [{"name", "roof"}], at most 12
    "lightGroups": [],         # groups of rooms for "lights off" (#471): [{"id", "name", "rooms": [room id]}] (static/lightgroups.js)
    "voice": {"engine": "auto", "aliases": []},   # the voice search (#509, voice.clean_voice): which recognition, the code words
    "doorbell": {"on": True, "sound": True, "bells": []},   # 🔔 the camera on every screen when somebody rings (pages.clean_doorbell, static/doorbell.js)
    "bgTop": "#0a3ba8",
    "bgBottom": "#031547",
    "bgGlow": "#28ebd2",
    "bgGlowStrength": 0.0,      # corner glow of the hologram backdrop, 0 = off (default), 1 = full
    "tempStops": [{"v": 16, "c": "#2a6bff"}, {"v": 20, "c": "#2ad0a0"}, {"v": 23, "c": "#ffd84a"},
                  {"v": 26, "c": "#ff8a2a"}, {"v": 30, "c": "#ff3a3a"}],
    "humidStops": [{"v": 30, "c": "#e8d9a0"}, {"v": 50, "c": "#4fd0c8"}, {"v": 65, "c": "#2a7bff"},
                   {"v": 80, "c": "#5a3aff"}],
    "co2Stops": [{"v": 400, "c": "#2ad0a0"}, {"v": 800, "c": "#ffd84a"}, {"v": 1200, "c": "#ff8a2a"},
                 {"v": 2000, "c": "#ff3a3a"}],
}
RANGES = {"idleReturn": (0.0, 240.0), "cleanSecs": (10.0, 300.0), "saverAfter": (1.0, 240.0), "dimAfter": (1.0, 240.0), "dimLevel": (0.2, 0.95), "belowVisibility": (0.05, 1.0), "wallOpacity": (0.2, 1.0), "glowRadius": (0.5, 12.0), "glowStrength": (0.2, 3.0), "glowHeight": (0.2, 4.0), "bgGlowStrength": (0.0, 1.0), "earthMargin": (0.5, 100.0), "backupEveryHours": (1.0, 720.0), "backupKeepDays": (1.0, 3650.0), "backupKeepCount": (1.0, 500.0), "timelineKeepDays": (1.0, 31.0)}
VIEWS = ("3d", "2d", "split", "all")
SAVERS = ("off", "orbit", "floors", "clock", "black")   # the screen savers of a wall tablet (static/kiosk.js; floors: 5.13.0)
DIM_MODES = ("off", "sun", "time", "always")        # when it dims
# what a user preset may set and the values allowed (the same list as PRESET_FIELDS in static/viewprefs.js, #250)
PRESET_FIELDS = {"seeThrough": (True, False), "cutaway": (True, False), "lowWalls": (True, False),
                 "labelMode": ("important", "all", "none"), "belowMode": ("dim", "stacked", "hidden"), "belowLabels": (True, False),
                 "houseFloors": ("normal", "apart", "stacked"), "roomTiles": (True, False), "roomLabels": (True, False),
                 "saver": SAVERS, "nightDim": DIM_MODES, "keepAwake": (True, False)}

# the tabs of the tab bar (the same keys as TABS in static/tabs.js, #479); the house is always there, the others can be hidden per user
TABS = boards.TABS            # own pages of an admin (#484) are "p_…" (boards.CUSTOM_ID)

# what can be locked for a user (the same list as LOCKS in static/userlocks.js); "control", "alarm" and "cameras" are refused here too;
# "fullscreen" keeps the screen in full screen, only the code ends it (#487, api/fullscreen)
LOCKS = ("control", "heatPause", "alarm", "guard", "details", "cameras", "energy", "colorModes", "viewMenu", "floorGap", "views", "houses", "building", "search",
         "voice", "settings", "timeline", "fullscreen", "doorbell")


def clean_locks(val) -> dict:
    """{user: [lock]}: at most 50 users, only known locks (each once, in the order of LOCKS), users without a lock dropped."""
    if not isinstance(val, dict):
        return {}
    out = {}
    for user, locks in list(val.items())[:50]:
        if not str(user) or not isinstance(locks, list):
            continue
        clean = [k for k in LOCKS if k in locks]
        if clean:
            out[str(user)[:80]] = clean
    return out


def clean_user_tabs(val) -> dict:
    """{user: {"hide": [tab], "start": tab, "variants": {page: id}}} like cleanUserTabs in static/tabs.js: at most 50 users, only known
    tabs, the house never hidden, a hidden or the house as start tab dropped, the versions of the pages (#507), users with nothing left out."""
    if not isinstance(val, dict):
        return {}
    out = {}
    for user, v in list(val.items())[:50]:
        u = str(user).strip()[:80]
        if not u or not isinstance(v, dict):
            continue
        hide = [k for k in TABS if k != "house" and isinstance(v.get("hide"), list) and k in v["hide"]]
        for k in v.get("hide") if isinstance(v.get("hide"), list) else []:          # own pages (#484)
            if isinstance(k, str) and boards.CUSTOM_ID.match(k) and k not in hide:
                hide.append(k)
        start = v.get("start") if boards.is_tab_key(v.get("start")) and v.get("start") != "house" and v.get("start") not in hide else ""
        picks = boards.clean_picks(v.get("variants"))
        if hide or start or picks:
            out[u] = {"hide": hide, **({"start": start} if start else {}), **({"variants": picks} if picks else {})}
    return out


def drop_gone_picks(user_tabs: dict, variants: dict) -> dict:
    """userTabs without the versions of pages that do not exist (any more, #507); users with nothing left out"""
    out = {}
    for user, e in user_tabs.items():
        picks = {k: v for k, v in (e.get("variants") or {}).items() if any(x["id"] == v for x in variants.get(k, []))}
        e = {k: v for k, v in e.items() if k != "variants"} | ({"variants": picks} if picks else {})
        if e["hide"] or e.get("start") or picks:
            out[user] = e
    return out


def guest_cfg(request) -> dict:
    """👥 the guest access (guest.py) when the user looking is its guest user, else {}"""
    cfg = gs.clean_guest(read_settings(request).get("guest"))
    return cfg if gs.is_guest(cfg, current_user(request)["ids"]) else {}


def user_locks(request) -> set:
    """The locks of the user looking (by Home Assistant user name or id); none in standalone mode. 👥 The guest user has every lock but
    "control" while the guest access runs (they switch their room only, call_service), every lock when it is over."""
    ids = current_user(request)["ids"]
    if not ids:
        return set()
    g = guest_cfg(request)
    if g:
        return set(LOCKS) - {"fullscreen"} - ({"control"} if gs.active(g, time.time()) else set())   # "fullscreen" keeps a screen in full screen: not for a guest's phone
    locks = clean_locks(read_settings(request).get("userLocks", {}))
    return set(next((v for k, v in locks.items() if k.strip().lower() in ids), []))


def own_entry(request, key: str, clean) -> dict:
    """the entry of the user looking in a {user: ...} setting (userRights, userKiosk), cleaned; {} for nobody / standalone"""
    ids = current_user(request)["ids"]
    if not ids:
        return {}
    return next((v for k, v in clean(read_settings(request).get(key, {})).items() if k.strip().lower() in ids), {})


def user_rights(request) -> dict:
    """what the user looking may switch per kind of device (tablets.py, 5.13.0); {} = everything"""
    return own_entry(request, "userRights", tb.clean_user_rights)


def only_look(request, kind: str) -> bool:
    """True when the user looking may only look at this kind of device (✋, 5.13.0): the garden, the heating buttons, the routines"""
    return tb.level_of(user_rights(request), kind) == "view"


async def rights_refuse(request, domain: str, service: str, payload: dict):
    """the answer when the user's rights per kind of device do not allow this call (5.13.0), None when they do. A cover's device class
    (gate or blind) is only asked when the two kinds have different levels"""
    rights = user_rights(request)
    if not rights:
        return None
    dc = None
    if tb.needs_class(rights, domain):
        try:
            dc = ((await ha_states_cached(request.app)).get(payload.get("entity_id")) or {}).get("attributes", {}).get("device_class")
        except HA_DOWN:
            dc = None
    if tb.allows(rights, domain, service, payload, dc):
        return None
    return web.json_response({"error": "not allowed for this user (rights per kind of device)"}, status=403)


def clean_start_view(v):
    """One saved start view (the same rules as cleanStartView in static/startview.js); None for junk."""
    def vec(x):
        ok = isinstance(x, list) and len(x) == 3 and all(isinstance(n, (int, float)) and not isinstance(n, bool) and math.isfinite(n) and abs(n) < 1e5 for n in x)
        return [round(float(n), 3) for n in x] if ok else None
    if not isinstance(v, dict):
        return None
    cam, target = vec(v.get("cam")), vec(v.get("target"))
    if not cam or not target:
        return None
    s = lambda k, n: v[k] if isinstance(v.get(k), str) and len(v[k]) <= n else ""
    idx = v.get("idx")
    return {"house": s("house", 32), "floor": s("floor", 40),
            "idx": idx if isinstance(idx, int) and not isinstance(idx, bool) and 0 <= idx < 100 else -1,
            "whole": v.get("whole") is True, "room": s("room", 40) or None, "cam": cam, "target": target}


def clean_start_views(val) -> dict:
    """{user or "*": start view}: at most 50, junk dropped."""
    if not isinstance(val, dict):
        return {}
    out = {}
    for user, v in list(val.items())[:50]:
        c = clean_start_view(v)
        if str(user) and c:
            out[str(user)[:80]] = c
    return out


def clean_presets(val) -> dict:
    """{user: {field: value}}: at most 50 users, only known fields with allowed values, users without any field dropped."""
    if not isinstance(val, dict):
        return {}
    out = {}
    for user, preset in list(val.items())[:50]:
        if not str(user) or not isinstance(preset, dict):
            continue
        clean = {k: v for k, v in preset.items() if k in PRESET_FIELDS and any(type(v) is type(a) and v == a for a in PRESET_FIELDS[k])}   # 1 never counts as True
        if clean:
            out[str(user)[:80]] = clean
    return out


HEX = re.compile(r"^#[0-9a-fA-F]{6}$")
EMPTY_LAYOUT = {
    "version": 1,
    "floors": [{"id": "f1", "name": "Erdgeschoss", "walls": [], "rooms": [], "devices": []}],
}

log = logging.getLogger("floorplan3d")
KEY_DATA = web.AppKey("data_dir", Path)
KEY_CONFIG = web.AppKey("config_dir", Path)
KEY_SESSION = "fp3d.session"                    # on a request: who logged in with Home Assistant (login_gate, #489)
USERS_FILE = "users.json"       # in the add-on config folder of Home Assistant (addon_configs): survives updates and reinstalls


def data_dir(request) -> Path:
    return request.app[KEY_DATA]


def ha_headers():
    return {"Authorization": f"Bearer {SUPERVISOR_TOKEN}", "Content-Type": "application/json"}


def ha_ws_url() -> str:
    """Home Assistant's websocket: through the Supervisor at /core/websocket, Home Assistant itself (HA_URL, #489) at /api/websocket"""
    if HA_URL:
        return hl.ha_base(HA_URL) + "/api/websocket"
    return (HA_API[:-4] if HA_API.endswith("/api") else HA_API).rstrip("/") + "/websocket"


def write_json_atomic(path: Path, data) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(".tmp")
    tmp.write_text(json.dumps(data, ensure_ascii=False, indent=1), "utf-8")
    tmp.replace(path)


def read_json(path: Path, default):
    if path.exists():
        try:
            return json.loads(path.read_text("utf-8"))
        except (OSError, ValueError):
            log.exception("%s unreadable, using default", path.name)
    return default


# ---------- who is allowed to edit ----------
def current_user(request) -> dict:
    """Home Assistant Ingress tells us who is looking through X-Remote-User-* headers; without the Supervisor (#489) the login cookie
    does (login_gate), and such headers count for nothing: anybody could send them."""
    if HA_LOGIN:
        return hl.who(request.get(KEY_SESSION))
    h = request.headers
    names = {v.strip().lower() for v in (h.get("X-Remote-User-Name"), h.get("X-Remote-User-Display-Name"),
                                         h.get("X-Remote-User-Id")) if v and v.strip()}
    return {"name": (h.get("X-Remote-User-Name") or h.get("X-Remote-User-Display-Name") or "").strip(),
            "display": (h.get("X-Remote-User-Display-Name") or h.get("X-Remote-User-Name") or "").strip(), "ids": names}


def editors() -> set:
    """Add-on option `editors`: extra user names (or ids) that may edit besides the Home Assistant administrators; in a Docker
    container (#489) also the variable EDITORS ("anna,ben")."""
    data = read_json(OPTIONS_FILE, {})
    raw = data.get("editors") if isinstance(data, dict) else None
    out = {str(x).strip().lower() for x in raw if str(x).strip()} if isinstance(raw, list) else set()
    return out | {x.strip().lower() for x in os.environ.get("EDITORS", "").split(",") if x.strip()}


_admin_cache = {"at": float("-inf"), "ids": None, "users": [], "active": None, "byid": {}}


async def load_admin_ids():
    """Ids and login names of all Home Assistant administrators (owner or group system-admin), or None if they cannot be read.
    Asks Home Assistant's websocket API (config/auth/list) with the Supervisor token; cached for a minute."""
    now = time.monotonic()
    if now - _admin_cache["at"] < 60:
        return _admin_cache["ids"]
    ids = None
    try:
        async with aiohttp.ClientSession() as sess:
            async with sess.ws_connect(ha_ws_url(), timeout=aiohttp.ClientWSTimeout(ws_close=5) if hasattr(aiohttp, "ClientWSTimeout") else 5) as ws:
                await asyncio.wait_for(ws.receive_json(), 5)                                   # auth_required
                await ws.send_json({"type": "auth", "access_token": SUPERVISOR_TOKEN})
                if (await asyncio.wait_for(ws.receive_json(), 5)).get("type") == "auth_ok":
                    await ws.send_json({"id": 1, "type": "config/auth/list"})
                    res = await asyncio.wait_for(ws.receive_json(), 5)
                    if res.get("success") and isinstance(res.get("result"), list):
                        ids, users, active, byid = set(), [], set(), {}
                        for u in res["result"]:
                            admin = bool(u.get("is_owner") or "system-admin" in (u.get("group_ids") or []))
                            if admin:
                                ids |= {str(v).strip().lower() for v in (u.get("id"), u.get("username")) if v}
                            if u.get("is_active", True) and not u.get("system_generated") and u.get("username"):
                                users.append({"username": u["username"], "name": u.get("name") or u["username"], "admin": admin})
                            if u.get("is_active", True) and isinstance(u.get("id"), str):
                                active.add(u["id"])
                                byid[u["id"]] = u.get("username") or ""
                        _admin_cache.update(users=users, active=active, byid=byid)
    except Exception as err:  # noqa: BLE001 - any failure means "unknown"
        log.warning("Could not read the Home Assistant administrators (%s); only users listed in `editors` may edit", err)
    _admin_cache.update(at=now, ids=ids)
    return ids


async def can_edit(request) -> bool:
    """Administrators and users named in `editors` may edit; everybody else gets the read-only live view."""
    if not SUPERVISOR_TOKEN:          # standalone/dev mode: no Home Assistant, no users
        return True
    if guest_cfg(request):            # 👥 the guest user never edits, even when made an administrator by mistake
        return False
    ids = current_user(request)["ids"]
    if editors() & ids:
        return True
    admins = await load_admin_ids()
    if admins is None and HA_LOGIN:     # the token is not an administrator's: what Home Assistant said at the login
        return bool((request.get(KEY_SESSION) or {}).get("admin"))
    return bool(admins and admins & ids)


async def is_admin(request) -> bool:
    """An administrator of Home Assistant (5.1.0: only they may switch „Grundriss fertig“ off when it says so). Standalone, or when the
    administrators cannot be found out, everybody counts as one: the lock is there against mistakes, nobody is shut out by it."""
    if not SUPERVISOR_TOKEN:
        return True
    admins = await load_admin_ids()
    if admins is None:
        return bool((request.get(KEY_SESSION) or {}).get("admin")) if HA_LOGIN else True
    return bool(admins & current_user(request)["ids"])


def forbidden():
    return web.json_response({"error": "editing is not allowed for this user"}, status=403)


async def get_me(request):
    user = current_user(request)
    rooms = read_settings(request).get("userRooms", {})
    room = None
    if isinstance(rooms, dict):
        room = next((v for k, v in rooms.items() if str(k).strip().lower() in user["ids"]), None)
    edit = await can_edit(request)
    views = read_settings(request).get("userViews", {})
    view = next((v for k, v in views.items() if str(k).strip().lower() in user["ids"] and v in VIEWS), "3d") if isinstance(views, dict) else "3d"
    presets = clean_presets(read_settings(request).get("userPresets", {}))
    preset = next((v for k, v in presets.items() if k.strip().lower() in user["ids"]), {})
    starts = clean_start_views(read_settings(request).get("startViews", {}))
    start = next((v for k, v in starts.items() if k != "*" and k.strip().lower() in user["ids"]), starts.get("*"))   # own start view, else everybody's
    buildings = read_settings(request).get("userBuildings", {})
    building = next((v for k, v in buildings.items() if str(k).strip().lower() in user["ids"]), None) if isinstance(buildings, dict) else None
    tabs = next((v for k, v in clean_user_tabs(read_settings(request).get("userTabs", {})).items() if k.strip().lower() in user["ids"]), {})
    guest = None
    g = guest_cfg(request)
    if g:                                                   # 👥 the guest sees only the card of their room
        hit = next((r for r in rm.rooms_of([(h["id"], read_json(house_file(request, h["id"]), {})) for h in houses_index(request)])
                    if r["key"] == g["room"]), None)
        room = hit["name"] if hit else None
        guest = {"room": room, "house": hit["house"] if hit else None, "until": g["until"], "active": gs.active(g, time.time()) and hit is not None}
    return web.json_response({"user": user["name"], "canEdit": edit, "guest": guest, "admin": await is_admin(request), "room": room, "view": view, "preset": preset, "start": start, "building": building, "tabs": tabs,
                              "locks": [k for k in LOCKS if k in user_locks(request)],
                              "rights": user_rights(request), "kiosk": own_entry(request, "userKiosk", tb.clean_user_kiosk),   # 5.13.0
                              "adminCheck": (not SUPERVISOR_TOKEN) or HA_LOGIN or _admin_cache["ids"] is not None, "login": HA_LOGIN})


async def get_users(request):
    """Home Assistant users for the user pickers in the settings (editors only)."""
    if not await can_edit(request):
        return forbidden()
    if SUPERVISOR_TOKEN:
        await load_admin_ids()
    return web.json_response(_admin_cache["users"] if SUPERVISOR_TOKEN else [])


# ---------- without the Supervisor (Home Assistant as a Docker container, #489): log in with Home Assistant ----------
_login_keys: dict = {}


def login_key(request) -> bytes:
    """the add-on's own key for its login cookies: made once, kept in the data folder (not in a backup)"""
    path = data_dir(request) / ".login_key"
    if path not in _login_keys:
        try:
            key = bytes.fromhex(path.read_text("utf-8").strip())
        except (OSError, ValueError):
            key = b""
        if len(key) < 32:
            key = secrets.token_bytes(32)
            path.parent.mkdir(parents=True, exist_ok=True)
            with os.fdopen(os.open(path, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600), "w", encoding="utf-8") as f:
                f.write(key.hex())
        _login_keys[path] = key
    return _login_keys[path]


def is_https(request) -> bool:
    return APP_URL.startswith("https:") or request.scheme == "https" or \
        request.headers.get("X-Forwarded-Proto", "").split(",")[0].strip().lower() == "https"


def set_session(request, resp, sess: dict) -> None:
    resp.set_cookie(hl.SESSION_COOKIE, hl.sign(sess, login_key(request)), max_age=hl.SESSION_DAYS * 86400, path="/",
                    httponly=True, samesite="Lax", secure=is_https(request))


@web.middleware
async def login_gate(request, handler):
    """Without Ingress only who logged in with Home Assistant gets the page and its data: the page itself is sent to the login, a
    request of its data gets 401 (login.js then goes to the login). A user removed or switched off in Home Assistant is out at once.
    A change (or the live channel) only from the page itself: another page in the same browser gets 403."""
    if not HA_LOGIN or request.path.startswith("/auth/"):
        return await handler(request)
    if (request.method not in ("GET", "HEAD", "OPTIONS") or request.headers.get("Upgrade", "").lower() == "websocket") and \
            not hl.same_origin(request.headers.get("Origin"), request.host, APP_URL):
        return web.json_response({"error": "not from this page"}, status=403)
    now = time.time()
    sess = hl.unsign(request.cookies.get(hl.SESSION_COOKIE), login_key(request), now)
    if sess:
        await load_admin_ids()
        if _admin_cache["active"] is not None and sess.get("id") not in _admin_cache["active"]:
            sess = None
    if not sess:
        if hl.is_page(request.method, request.path):
            query = f"?{request.rel_url.raw_query_string}" if request.rel_url.raw_query_string else ""
            return web.Response(status=302, headers={"Location": "auth/login" + query, "Cache-Control": "no-store"})
        return web.json_response({"error": "login required"}, status=401, headers={"X-Login": "1"})
    request[KEY_SESSION] = sess
    resp = await handler(request)
    fresh = hl.renewed(sess, now)
    if fresh and not resp.prepared:
        set_session(request, resp, fresh)
    return resp


def auth_page(status: int, de: str, en: str, link: str, link_de: str, link_en: str):
    """a small page of the login (in German and English: the language setting is only known after it)"""
    body = (f"<p>{html.escape(de)}</p><p lang=en>{html.escape(en)}</p>"
            f"<p><a href=\"{html.escape(link)}\">{html.escape(link_de)} / {html.escape(link_en)}</a></p>")
    return web.Response(status=status, content_type="text/html", headers={"Cache-Control": "no-store"},
                        text="<!doctype html><html lang=de><meta charset=utf-8><meta name=viewport content=\"width=device-width\">"
                             "<title>3D Floorplan</title><body style=\"font-family:system-ui,sans-serif;margin:2em;line-height:1.5\">"
                             f"<h2>3D Floorplan</h2>{body}</body></html>")


async def auth_login(request):
    """to Home Assistant's login page; it comes back to auth/callback (the page's address is the client id)"""
    if not HA_LOGIN:
        raise web.HTTPNotFound()
    state = secrets.token_urlsafe(24)
    cid = hl.app_base(APP_URL, "https" if is_https(request) else "http", request.host)
    resp = web.Response(status=302, headers={"Cache-Control": "no-store",
                                             "Location": hl.authorize_url(hl.browser_ha(HA_URL or HA_API, HA_PUBLIC_URL, request.host), cid, state)})
    login = {"state": state, "cid": cid, "q": request.rel_url.raw_query_string[:1000], "exp": int(time.time()) + hl.LOGIN_SECONDS}
    resp.set_cookie(hl.LOGIN_COOKIE, hl.sign(login, login_key(request)),
                    max_age=hl.LOGIN_SECONDS, path="/", httponly=True, samesite="Lax", secure=is_https(request))
    return resp


async def ha_login_user(code: str, client_id: str):
    """who logged in: Home Assistant's code for an access token, with it auth/current_user ({"id", "name", "is_admin", …}); the
    token is given back at once (the add-on works with its own), None when it did not work"""
    base = hl.ha_base(HA_URL or HA_API)
    try:
        async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=15)) as s:
            async with s.post(f"{base}/auth/token", data={"grant_type": "authorization_code", "code": code, "client_id": client_id}) as r:
                tok = await r.json(content_type=None) if r.status == 200 else None
            if not isinstance(tok, dict) or not isinstance(tok.get("access_token"), str):
                log.warning("Login: Home Assistant did not take the code")
                return None
            user = None
            async with s.ws_connect(ha_ws_url()) as ws:
                await asyncio.wait_for(ws.receive_json(), 5)                                   # auth_required
                await ws.send_json({"type": "auth", "access_token": tok["access_token"]})
                if (await asyncio.wait_for(ws.receive_json(), 5)).get("type") == "auth_ok":
                    await ws.send_json({"id": 1, "type": "auth/current_user"})
                    res = await asyncio.wait_for(ws.receive_json(), 5)
                    user = res.get("result") if res.get("success") else None
            if isinstance(tok.get("refresh_token"), str):
                try:
                    async with s.post(f"{base}/auth/revoke", data={"token": tok["refresh_token"]}):
                        pass
                except (aiohttp.ClientError, asyncio.TimeoutError):
                    pass
            return user
    except Exception as err:  # noqa: BLE001 - not reachable, an odd answer: no login
        log.warning("Login with Home Assistant failed (%s)", err)
        return None


async def auth_callback(request):
    """back from Home Assistant's login page: only with the state of this browser's own login (auth/login), then the cookie"""
    if not HA_LOGIN:
        raise web.HTTPNotFound()
    login = hl.unsign(request.cookies.get(hl.LOGIN_COOKIE), login_key(request))
    code, state = request.query.get("code", ""), request.query.get("state", "")
    again = ("login", "Erneut anmelden", "Log in again")
    if not login or not hl.STATE.match(state) or not hmac.compare_digest(str(login.get("state")), state) or not 0 < len(code) <= 512:
        return auth_page(400, "Die Anmeldung ist abgelaufen oder kam nicht von hier.", "The login ran out or did not start here.", *again)
    user = await ha_login_user(code, str(login.get("cid")))
    await load_admin_ids()
    sess = hl.new_session(user, _admin_cache["byid"].get((user or {}).get("id")), time.time())
    if not sess:
        return auth_page(502, "Home Assistant hat die Anmeldung nicht bestätigt.", "Home Assistant did not confirm the login.", *again)
    resp = web.Response(status=302, headers={"Location": hl.back_to(login.get("q")), "Cache-Control": "no-store"})
    set_session(request, resp, sess)
    resp.del_cookie(hl.LOGIN_COOKIE, path="/")
    log.info("%s logged in", sess["user"] or sess["name"] or sess["id"])
    return resp


async def auth_logout(request):
    if not HA_LOGIN:
        raise web.HTTPNotFound()
    resp = auth_page(200, "Abgemeldet.", "Logged out.", "login", "Wieder anmelden", "Log in")
    resp.del_cookie(hl.SESSION_COOKIE, path="/")
    return resp


# ---------- houses (several floor plans) ----------
HOUSE_ID = re.compile(r"^[a-z0-9][a-z0-9_-]{0,31}$")
DEFAULT_HOUSE = "main"          # the original single layout.json, so existing installs keep their plan


def houses_index(request) -> list:
    data = read_json(data_dir(request) / "houses.json", None)
    houses = [h for h in (data or {}).get("houses", []) if isinstance(h, dict) and HOUSE_ID.match(str(h.get("id", ""))) and str(h.get("name", "")).strip()]
    if not houses:
        houses = [{"id": DEFAULT_HOUSE, "name": "Haus"}]
    return houses


def save_houses(request, houses: list) -> None:
    write_json_atomic(data_dir(request) / "houses.json", {"houses": houses})


def house_file(request, hid: str) -> Path:
    return data_dir(request) / ("layout.json" if hid == DEFAULT_HOUSE else f"layouts/{hid}.json")


def pick_house(request):
    """The house named by ?house= (id), else the first one; None if it does not exist."""
    houses = houses_index(request)
    wanted = request.query.get("house")
    if not wanted:
        return houses[0]["id"]
    return wanted if any(h["id"] == wanted for h in houses) else None


async def get_houses(request):
    return web.json_response(houses_index(request))


async def post_house(request):
    """Create a house (empty, or a copy of another one with {"copyFrom": id})."""
    if not await can_edit(request):
        return forbidden()
    try:
        body = await request.json()
    except ValueError:
        return web.json_response({"error": "invalid JSON"}, status=400)
    name = str((body or {}).get("name", "")).strip()[:60]
    if not name:
        return web.json_response({"error": "name missing"}, status=400)
    houses = houses_index(request)
    if len(houses) >= 20:
        return web.json_response({"error": "too many houses"}, status=400)
    hid = secrets.token_hex(4)
    src = (body or {}).get("copyFrom")
    if src and any(h["id"] == src for h in houses):
        layout = read_json(house_file(request, src), EMPTY_LAYOUT)
    else:
        layout = EMPTY_LAYOUT
    write_json_atomic(house_file(request, hid), layout)
    houses.append({"id": hid, "name": name})
    save_houses(request, houses)
    return web.json_response({"id": hid, "name": name})


async def patch_house(request):
    if not await can_edit(request):
        return forbidden()
    hid = request.match_info["id"]
    try:
        body = await request.json()
    except ValueError:
        return web.json_response({"error": "invalid JSON"}, status=400)
    name = str((body or {}).get("name", "")).strip()[:60]
    houses = houses_index(request)
    h = next((x for x in houses if x["id"] == hid), None)
    if not h or not name:
        return web.json_response({"error": "unknown house or name missing"}, status=404 if not h else 400)
    h["name"] = name
    save_houses(request, houses)
    return web.json_response({"ok": True})


async def delete_house(request):
    if not await can_edit(request):
        return forbidden()
    hid = request.match_info["id"]
    houses = houses_index(request)
    if len(houses) < 2 or not any(h["id"] == hid for h in houses):
        return web.json_response({"error": "cannot delete"}, status=400)
    src = house_file(request, hid)
    try:                                         # a copy stays (5.14.0, the owner: „das sollte niemals aus Versehen passieren“): the last 10
        if src.is_file():
            keep = data_dir(request) / "deleted-houses"
            keep.mkdir(parents=True, exist_ok=True)
            name = next((h.get("name", "") for h in houses if h["id"] == hid), "")
            write_json_atomic(keep / f"{time.strftime('%Y%m%d-%H%M%S')}-{hid}.json", {"id": hid, "name": name, "layout": json.loads(src.read_text(encoding="utf-8"))})
            for old in sorted(keep.glob("*.json"))[:-10]:
                old.unlink(missing_ok=True)
    except (OSError, ValueError):
        pass
    save_houses(request, [h for h in houses if h["id"] != hid])
    try:
        src.unlink()
    except OSError:
        pass
    return web.json_response({"ok": True})


# ---------- layout ----------
def layout_rev(path: Path) -> str:
    """A version tag of a stored plan (#403): a browser that loaded an older state must not overwrite a plan saved meanwhile on another
    screen. Taken from the content (not the file time, which some file systems keep in whole seconds only)."""
    try:
        return f'"{hashlib.sha1(path.read_bytes()).hexdigest()[:16]}"'
    except OSError:
        return '"0"'


async def get_layout(request):
    hid = pick_house(request)
    if hid is None:
        return web.json_response({"error": "unknown house"}, status=404)
    p = house_file(request, hid)
    return web.json_response(read_json(p, EMPTY_LAYOUT), headers={"ETag": layout_rev(p)})


async def put_layout(request):
    if not await can_edit(request):
        return forbidden()
    hid = pick_house(request)
    if hid is None:
        return web.json_response({"error": "unknown house"}, status=404)
    try:
        data = await request.json()
    except ValueError:
        return web.json_response({"error": "invalid JSON"}, status=400)
    if not isinstance(data, dict) or not isinstance(data.get("floors"), list):
        return web.json_response({"error": "floors missing"}, status=400)
    p = house_file(request, hid)
    have = request.headers.get("If-Match")                 # no tag (an older browser, a script): saved as before
    if have and have.removeprefix("W/") != layout_rev(p):
        return web.json_response({"error": "the plan was changed on another screen meanwhile", "conflict": True}, status=409)
    watch = request.app[KEY_RENAMES]
    if watch.get("history") and rn.fix_stale(data, watch["history"], watch["current"], time.time()):
        log.info("A browser saved the plan with entity ids renamed in Home Assistant meanwhile: the new ids were put in")
    write_json_atomic(p, data)
    if hid == DEFAULT_HOUSE and not (data_dir(request) / "houses.json").exists():
        save_houses(request, houses_index(request))
    rules = app_state(request).get(KEY_RULES, {}).get("rules")
    if rules is not None and rules.connected:
        rules.ask("plan")                                # the heating rules read the rooms again at once (a door's "Zählt für die Heizung")
    return web.json_response({"ok": True}, headers={"ETag": layout_rev(p)})


# ---------- settings ----------
def clean_stops(val, default):
    """Colour stops: [{"v": number, "c": "#rrggbb"}], 2..10 entries, sorted by value."""
    if not isinstance(val, list):
        return default
    stops = []
    for item in val[:10]:
        if isinstance(item, dict) and isinstance(item.get("c"), str) and HEX.match(item["c"]) \
                and isinstance(item.get("v"), (int, float)) and not isinstance(item["v"], bool):
            stops.append({"v": float(item["v"]), "c": item["c"].lower()})
    return sorted(stops, key=lambda x: x["v"]) if len(stops) >= 2 else default


FAV_DOMAINS = ("light", "switch", "input_boolean", "fan", "cover", "media_player", "scene", "script", "button", "input_button")
ENTITY_ID = re.compile(r"^[a-z_]+\.[a-z0-9_]+$")


def clean_favorites(val) -> list:
    """The favourites (#471): entity ids of a domain that one tap switches or starts (static/favorites.js FAV_SERVICE), each once, at most 16."""
    out = []
    for e in val if isinstance(val, list) else []:
        if isinstance(e, str) and len(e) <= 255 and ENTITY_ID.match(e) and e.split(".")[0] in FAV_DOMAINS and e not in out:
            out.append(e)
    return out[:16]


ROUTINE_DOMAINS = ("scene", "script", "button", "input_button")


def clean_routines(val) -> list:
    """The buttons of the page ▶ Abläufe (#483, cleanRoutines in static/routines.js): scenes, scripts and buttons, each once, at most 24."""
    out = []
    for e in val if isinstance(val, list) else []:
        if isinstance(e, str) and len(e) <= 255 and ENTITY_ID.match(e) and e.split(".")[0] in ROUTINE_DOMAINS and e not in out:
            out.append(e)
    return out[:24]


def clean_light_groups(val) -> list:
    """The light groups (#471): [{"id", "name", "rooms": [room id]}], at most 12, like cleanGroups in static/lightgroups.js."""
    out, ids = [], set()
    for i, g in enumerate([g for g in val if isinstance(g, dict)][:12] if isinstance(val, list) else []):
        gid = g.get("id") if isinstance(g.get("id"), str) and g.get("id") else f"g{i + 1}"
        gid = gid[:40]
        while gid in ids:
            gid += "_"
        ids.add(gid)
        name = g.get("name").strip()[:40] if isinstance(g.get("name"), str) else ""
        rooms = []
        for r in g.get("rooms") if isinstance(g.get("rooms"), list) else []:
            if isinstance(r, str) and r and len(r) <= 80 and r not in rooms:
                rooms.append(r)
        out.append({"id": gid, "name": name or f"#{i + 1}", "rooms": rooms[:200]})
    return out


def clean_roof_templates(val) -> list:
    """Own ready-made roofs (5.1.0, static/rooftemplates.js ownRoof / cleanOwn): a name and the shape of a roof with its dormers, at most 12."""
    def num(v, lo, hi):
        return max(lo, min(hi, float(v))) if isinstance(v, (int, float)) and not isinstance(v, bool) and v == v else None
    out = []
    for x in val if isinstance(val, list) else []:
        if not isinstance(x, dict) or not isinstance(x.get("name"), str) or not x["name"].strip() or not isinstance(x.get("roof"), dict):
            continue
        r = x["roof"]
        roof = {"type": r.get("type") if r.get("type") in ("gable", "hip", "flat", "shed") else "gable", "pitch": num(r.get("pitch", 35), 5, 70) or 35}
        for k, lo, hi in (("overhang", 0, 3), ("gableOver", 0, 3), ("knee", 0, 3)):
            v = num(r.get(k), lo, hi)
            if v is not None:
                roof[k] = v
        if r.get("gableWall") is False:
            roof["gableWall"] = False
        if r.get("ridge") in ("x", "z"):
            roof["ridge"] = r["ridge"]
        if r.get("high") in ("z0", "z1", "x0", "x1"):
            roof["high"] = r["high"]
        ds = []
        for d in (r.get("dormers") if isinstance(r.get("dormers"), list) else [])[:20]:
            if not isinstance(d, dict):
                continue
            nd = {"side": 1 if d.get("side") == 1 else 0, "type": d.get("type") if d.get("type") in ("gable", "flat", "shed") else "gable"}
            for k, lo, hi in (("pos", 0, 1), ("w", 0.6, 30), ("hw", 0.4, 3), ("eave", 0.2, 20), ("gp", 5, 60), ("sp", 2, 60)):
                v = num(d.get(k), lo, hi)
                if v is not None:
                    nd[k] = v
            if d.get("win") is False:
                nd["win"] = False
            ds.append(nd)
        if ds:
            roof["dormers"] = ds
        out.append({"name": x["name"].strip()[:40], "roof": roof})
        if len(out) >= 12:
            break
    return out


def validate_settings(data: dict) -> dict:
    """Keep only known keys with the right type; unknown keys are dropped."""
    out = dict(DEFAULT_SETTINGS)
    if "labelMode" not in data and data.get("showLabels") is False:     # settings saved before the three label modes existed
        data = {**data, "labelMode": "none"}
    if "saver" not in data and data.get("idleOrbit") is True:          # settings saved before 5.12.0: the turning house was a tick
        idle = data.get("idleReturn")
        data = {**data, "saver": "orbit", **({} if "saverAfter" in data or not isinstance(idle, (int, float)) or idle <= 0 else {"saverAfter": idle})}
    for key, default in DEFAULT_SETTINGS.items():
        if key not in data:
            continue
        val = data[key]
        if key == "userPresets":
            out[key] = clean_presets(val)
        elif key == "userLocks":
            out[key] = clean_locks(val)
        elif key == "userRights":
            out[key] = tb.clean_user_rights(val)
        elif key == "userKiosk":
            out[key] = tb.clean_user_kiosk(val)
        elif key == "guest":
            out[key] = gs.clean_guest(val)
        elif key == "maintenance":
            out[key] = mt.clean_reminders(val)
        elif key == "monthReport":
            out[key] = mr.clean_cfg(val)
        elif key == "startViews":
            out[key] = clean_start_views(val)
        elif key == "favorites":
            out[key] = clean_favorites(val)
        elif key == "roofTemplates":
            out[key] = clean_roof_templates(val)
        elif key == "lightGroups":
            out[key] = clean_light_groups(val)
        elif key == "userTabs":
            out[key] = clean_user_tabs(val)
        elif key == "agendaCalendars":
            out[key] = pages.clean_calendars(val)
        elif key == "routines":
            out[key] = clean_routines(val)
        elif key == "customTabs":
            out[key] = boards.clean_custom_tabs(val)
        elif key == "tabOrder":
            out[key] = boards.clean_tab_order(val)
        elif key in ("pageLayouts", "pageVariants", "sceneBar"):
            pass                                                      # after the loop: they need the own pages
        elif key == "radioStations":
            out[key] = pages.clean_stations(val)
        elif key == "appliances":
            out[key] = hh.clean_chosen(val)
        elif key == "presence":
            out[key] = pages.clean_presence(val)
        elif key == "voice":
            out[key] = vc.clean_voice(val)
        elif key == "doorbell":
            out[key] = pages.clean_doorbell(val)
        elif key == "car":
            out[key] = gn.clean_car(val)
        elif key == "cars":
            out[key] = gn.clean_cars(val)
        elif key == "garden":
            out[key] = gn.clean_garden(val)
        elif isinstance(default, dict):
            out[key] = ({str(k)[:80]: v[:80] for k, v in list(val.items())[:50] if isinstance(v, str) and v and str(k)}
                        if isinstance(val, dict) else {})
        elif isinstance(default, list):
            out[key] = clean_stops(val, default)
        elif isinstance(default, str) and HEX.match(default):
            if isinstance(val, str) and HEX.match(val):
                out[key] = val.lower()
        elif isinstance(default, bool):
            if isinstance(val, bool):
                out[key] = val
        elif isinstance(default, (int, float)):
            if isinstance(val, (int, float)) and not isinstance(val, bool) and val > 0:
                out[key] = float(val)
        elif isinstance(val, str):
            out[key] = val
    out["userViews"] = {k: v for k, v in out["userViews"].items() if v in VIEWS}
    for key, (lo, hi) in RANGES.items():
        out[key] = min(hi, max(lo, out[key]))
    if out["language"] not in LANGUAGES:
        out["language"] = DEFAULT_SETTINGS["language"]
    if out["theme"] not in ("holo", "dark", "light", "glass", "glasslight"):
        out["theme"] = DEFAULT_SETTINGS["theme"]
    if out["symbols"] not in ("emoji", "icons"):
        out["symbols"] = DEFAULT_SETTINGS["symbols"]
    if out["units"] not in ("metric", "imperial"):
        out["units"] = DEFAULT_SETTINGS["units"]
    if out["labelMode"] not in ("none", "important", "all"):
        out["labelMode"] = DEFAULT_SETTINGS["labelMode"]
    if out["belowMode"] not in ("dim", "stacked", "hidden"):
        out["belowMode"] = DEFAULT_SETTINGS["belowMode"]
    if out["houseFloors"] not in PRESET_FIELDS["houseFloors"]:
        out["houseFloors"] = DEFAULT_SETTINGS["houseFloors"]
    if out["earth"] not in ("off", "glass", "solid"):
        out["earth"] = DEFAULT_SETTINGS["earth"]
    if out["sky"] not in ("time", "off"):
        out["sky"] = DEFAULT_SETTINGS["sky"]
    for key in ("doorLeaf", "doorFrame", "outerDoorLeaf", "outerDoorFrame"):      # '' or a colour (#754)
        out[key] = out[key].lower() if re.fullmatch(r"#[0-9a-fA-F]{6}", out[key] or "") else ""
    if out["windowFrames"] not in ("white", "anthracite", "wood"):
        out["windowFrames"] = DEFAULT_SETTINGS["windowFrames"]
    if out["facade"] not in importer.FACADE_FINISHES:
        out["facade"] = ""
    if not (out["facade"] and re.fullmatch(r"#[0-9a-fA-F]{6}", out["facadeColor"] or "")):
        out["facadeColor"] = ""
    out["facadeColor"] = out["facadeColor"].lower()
    if out["nightDim"] not in DIM_MODES:
        out["nightDim"] = DEFAULT_SETTINGS["nightDim"]
    if out["saver"] not in SAVERS:
        out["saver"] = DEFAULT_SETTINGS["saver"]
    if out["saverSpeed"] not in ("slow", "normal", "fast"):
        out["saverSpeed"] = DEFAULT_SETTINGS["saverSpeed"]
    for key in ("nightFrom", "nightTo"):
        if not re.match(r"^([01]\d|2[0-3]):[0-5]\d$", out[key]):
            out[key] = DEFAULT_SETTINGS[key]
    if out["reloadAt"] and not re.match(r"^([01]\d|2[0-3]):[0-5]\d$", out["reloadAt"]):
        out["reloadAt"] = ""
    if out["wakeEntity"] and not re.match(r"^(binary_sensor|input_boolean|switch|person|device_tracker|media_player)\.[a-z0-9_]+$", out["wakeEntity"]):
        out["wakeEntity"] = ""
    if out["weatherEntity"] and not re.match(r"^weather\.[a-z0-9_]+$", out["weatherEntity"]):
        out["weatherEntity"] = ""
    if out["wasteCalendar"] and not pages.CALENDAR_ID.match(out["wasteCalendar"]):
        out["wasteCalendar"] = ""
    if out["shoppingList"] and not hh.TODO_ID.match(out["shoppingList"]):
        out["shoppingList"] = ""
    out["pageLayouts"] = boards.clean_page_layouts(data.get("pageLayouts"), out["customTabs"])
    out["pageVariants"] = boards.clean_page_variants(data.get("pageVariants"), out["customTabs"])
    out["userTabs"] = drop_gone_picks(out["userTabs"], out["pageVariants"])
    out["sceneBar"] = boards.clean_scene_bar(data.get("sceneBar"), out["customTabs"], out["pageVariants"])
    for key in ("routineLeave", "routineNight"):
        if out[key] and not clean_routines([out[key]]):
            out[key] = ""
    return out


def settings_path(request) -> Path:
    return data_dir(request) / "settings.json"


def settings_rev(request) -> str:
    """A version tag of the stored settings: a browser that loaded an older state must not overwrite newer settings."""
    p = settings_path(request)
    return f'"{p.stat().st_mtime_ns:x}"' if p.is_file() else '"0"'


def read_settings(request) -> dict:
    """Stored settings; if the file is damaged, the newest safety copy is used instead of silently falling back to defaults."""
    p = settings_path(request)
    stored = read_json(p, None)
    if not isinstance(stored, dict):
        copies = sorted((data_dir(request) / "backups").glob("settings-*.json")) if (data_dir(request) / "backups").is_dir() else []
        for c in reversed(copies):
            stored = read_json(c, None)
            if isinstance(stored, dict):
                break
        else:
            stored = {}
    if not p.is_file() and not stored:                 # fresh install: the users and tablets come back from the config folder
        stored = {**(read_users_file(request) or {})}
    return stored


def backup_settings(request) -> None:
    """Keep the last 10 distinct versions of the settings (tablet assignments included) in /data/backups."""
    p = settings_path(request)
    if not p.is_file():
        return
    d = data_dir(request) / "backups"
    d.mkdir(parents=True, exist_ok=True)
    cur = p.read_bytes()
    copies = sorted(d.glob("settings-*.json"))
    if copies and copies[-1].read_bytes() == cur:
        return
    (d / f"settings-{time.strftime('%Y%m%d-%H%M%S')}-{secrets.token_hex(2)}.json").write_bytes(cur)
    for old in copies[:-9]:
        old.unlink(missing_ok=True)


# ---------- users and tablets in a file of the add-on config folder ----------
USER_KEYS = ("userRooms", "userViews", "userPresets", "userLocks", "startViews", "userBuildings", "userTabs", "userRights", "userKiosk")   # what users.json in the config folder holds
NEWER_USER_KEYS = ("startViews", "userBuildings", "userTabs", "userRights", "userKiosk")   # a file written before these existed keeps the stored ones


def users_file(request) -> Path:
    return request.app[KEY_CONFIG] / USERS_FILE


def read_users_file(request) -> dict | None:
    """{"userRooms": ..., "userViews": ...} from the config folder, cleaned like the settings; None if there is no usable file."""
    data = read_json(users_file(request), None)
    if not isinstance(data, dict):
        return None
    clean = validate_settings({k: data.get(k) for k in USER_KEYS})
    return {k: clean[k] for k in USER_KEYS if k in data or k not in NEWER_USER_KEYS}   # a file from before the start views (#315) keeps them


def write_users_file(request, settings: dict) -> bool:
    """Mirror the users and tablets into the config folder (a readable file); never lets a settings save fail."""
    payload = {"version": 1, **{k: settings.get(k, {}) for k in USER_KEYS}}
    try:
        write_json_atomic(users_file(request), payload)
        return True
    except OSError:
        log.warning("could not write %s", users_file(request))
        return False


async def seed_users_file(app: web.Application) -> None:
    """After an update from a version without the file: create users.json from the stored settings (never overwrites)."""
    shim = types.SimpleNamespace(app=app)
    if users_file(shim).exists():
        return
    stored = read_json(app[KEY_DATA] / "settings.json", None)
    if isinstance(stored, dict):
        clean = validate_settings(stored)
        if any(clean[k] for k in USER_KEYS):
            write_users_file(shim, clean)


async def get_users_file(request):
    if not await can_edit(request):
        return forbidden()
    file = read_users_file(request)
    cur = validate_settings(read_settings(request))
    mine = {k: cur[k] for k in USER_KEYS}
    names = lambda d: set().union(*(d.get(k, {}) for k in USER_KEYS)) - {"*"}   # "*": the start view of everybody, not a user
    return web.json_response({"file": USERS_FILE, "exists": file is not None, "fileUsers": len(names(file)) if file else 0,
                              "users": len(names(mine)), "inSync": file is not None and {k: file.get(k, {}) for k in USER_KEYS} == mine})


async def sync_users_file(request):
    """Home Assistant folder -> add-on ("load", default) or add-on -> folder ("save")."""
    if not await can_edit(request):
        return forbidden()
    try:
        body = await request.json() if request.can_read_body else {}
    except ValueError:
        body = {}
    direction = body.get("direction", "load") if isinstance(body, dict) else "load"
    cur = validate_settings(read_settings(request))
    if direction == "save":
        if not write_users_file(request, cur):
            return web.json_response({"error": "config folder is not writable"}, status=500)
        return web.json_response(cur, headers={"ETag": settings_rev(request)})
    file = read_users_file(request)
    if file is None:
        return web.json_response({"error": f"{USERS_FILE} not found in the add-on config folder"}, status=404)
    backup_settings(request)
    clean = validate_settings({**cur, **file})
    write_json_atomic(settings_path(request), clean)
    backup_settings(request)
    return web.json_response(clean, headers={"ETag": settings_rev(request)})


async def get_settings(request):
    s = validate_settings(read_settings(request))
    if not s["langChosen"]:
        s["language"] = "auto"                         # nobody picked a language: follow the browser (also for settings stored before "auto" was the default)
    return web.json_response(s, headers={"ETag": settings_rev(request)})


async def put_settings(request):
    if not await can_edit(request):
        return forbidden()
    have = request.headers.get("If-Match")
    if have and have != settings_rev(request):
        return web.json_response({"error": "settings were changed elsewhere, reload the page"}, status=409)
    try:
        data = await request.json()
    except ValueError:
        return web.json_response({"error": "invalid JSON"}, status=400)
    if not isinstance(data, dict):
        return web.json_response({"error": "object expected"}, status=400)
    clean = validate_settings(data)
    clean["langChosen"] = bool(data.get("langChosen")) or "language" in data and data["language"] != "auto" or bool(read_settings(request).get("langChosen"))
    if not clean["langChosen"]:
        clean["language"] = "auto"
    backup_settings(request)                       # the previous state stays recoverable
    write_json_atomic(settings_path(request), clean)
    backup_settings(request)
    write_users_file(request, clean)                # users and tablets also live in a file of the add-on config folder
    return web.json_response(clean, headers={"ETag": settings_rev(request)})


# ---------- custom GLB models ----------
MODEL_NAME = re.compile(r"^[a-z0-9][a-z0-9_-]{0,47}$")


def models_dir(request) -> Path:
    return data_dir(request) / "models"


LIBRARY_DIR = Path(__file__).parent / "library"      # models shipped with the add-on (CC0, see CREDITS.md), read-only


def find_model(request, name: str):
    """The user's own upload wins over a shipped model of the same name."""
    if not MODEL_NAME.match(name):
        return None
    for d in (models_dir(request), LIBRARY_DIR):
        p = d / f"{name}.glb"
        if p.is_file():
            return p
    return None


async def list_models(request):
    d = models_dir(request)
    items = []
    if d.exists():
        for p in sorted(d.glob("*.glb")):
            items.append({"name": p.stem, "size": p.stat().st_size, "url": f"api/models/{p.stem}"})
    own = {i["name"] for i in items}
    if LIBRARY_DIR.is_dir():
        for p in sorted(LIBRARY_DIR.glob("*.glb")):
            if p.stem not in own:
                items.append({"name": p.stem, "size": p.stat().st_size, "url": f"api/models/{p.stem}", "builtin": True})
    return web.json_response(items)


async def upload_model(request):
    if not await can_edit(request):
        return forbidden()
    reader = await request.multipart()
    field = await reader.next()
    if field is None or field.name != "file":
        return web.json_response({"error": "file field missing"}, status=400)
    filename = unquote(field.filename or "model.glb")
    if not filename.lower().endswith(".glb"):
        return web.json_response({"error": "only .glb files are supported"}, status=400)
    data = bytearray()
    while True:
        chunk = await field.read_chunk(64 * 1024)
        if not chunk:
            break
        data.extend(chunk)
        if len(data) > MAX_MODEL_BYTES:
            return web.json_response({"error": "file too large (max 20 MB)"}, status=413)
    if bytes(data[:4]) != b"glTF":
        return web.json_response({"error": "not a valid GLB file"}, status=400)
    stem = re.sub(r"[^a-z0-9_-]+", "-", Path(filename).stem.lower()).strip("-")[:40] or "model"
    d = models_dir(request)
    d.mkdir(parents=True, exist_ok=True)
    name, n = stem, 2
    while (d / f"{name}.glb").exists():
        name, n = f"{stem}-{n}", n + 1
    (d / f"{name}.glb").write_bytes(bytes(data))
    return web.json_response({"name": name, "size": len(data), "url": f"api/models/{name}"}, status=201)


async def get_model(request):
    p = find_model(request, request.match_info["name"])
    if p is None:
        raise web.HTTPNotFound()
    return web.FileResponse(p, headers={"Content-Type": "model/gltf-binary", "Cache-Control": "max-age=3600"})


async def delete_model(request):
    if not await can_edit(request):
        return forbidden()
    name = request.match_info["name"]
    p = models_dir(request) / f"{name}.glb"
    if not MODEL_NAME.match(name) or not p.is_file():
        raise web.HTTPNotFound()
    p.unlink()
    return web.json_response({"ok": True})


# ---------- background images (floor plan templates for tracing) ----------
BG_NAME = re.compile(r"^[a-f0-9]{12}\.(png|jpg|webp)$")
BG_TYPES = {"png": "image/png", "jpg": "image/jpeg", "webp": "image/webp"}


def bg_dir(request) -> Path:
    return data_dir(request) / "backgrounds"


def sniff_image(data: bytes):
    """Return 'png' | 'jpg' | 'webp' from the magic bytes, else None (SVG etc. are refused on purpose)."""
    if data[:8] == b"\x89PNG\r\n\x1a\n":
        return "png"
    if data[:3] == b"\xff\xd8\xff":
        return "jpg"
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return "webp"
    return None


async def upload_background(request):
    if not await can_edit(request):
        return forbidden()
    reader = await request.multipart()
    field = await reader.next()
    if field is None or field.name != "file":
        return web.json_response({"error": "file field missing"}, status=400)
    data = bytearray()
    while True:
        chunk = await field.read_chunk(64 * 1024)
        if not chunk:
            break
        data.extend(chunk)
        if len(data) > MAX_BG_BYTES:
            return web.json_response({"error": "file too large (max 8 MB)"}, status=413)
    ext = sniff_image(bytes(data))
    if not ext:
        return web.json_response({"error": "only PNG, JPG or WebP images are supported"}, status=400)
    d = bg_dir(request)
    d.mkdir(parents=True, exist_ok=True)
    name = f"{secrets.token_hex(6)}.{ext}"
    (d / name).write_bytes(bytes(data))
    return web.json_response({"name": name, "size": len(data), "url": f"api/backgrounds/{name}"}, status=201)


async def get_background(request):
    name = request.match_info["name"]
    p = bg_dir(request) / name
    if not BG_NAME.match(name) or not p.is_file():
        raise web.HTTPNotFound()
    return web.FileResponse(p, headers={"Content-Type": BG_TYPES[name.rsplit(".", 1)[1]], "Cache-Control": "max-age=3600",
                                        "X-Content-Type-Options": "nosniff"})


async def delete_background(request):
    if not await can_edit(request):
        return forbidden()
    name = request.match_info["name"]
    p = bg_dir(request) / name
    if not BG_NAME.match(name) or not p.is_file():
        raise web.HTTPNotFound()
    p.unlink()
    return web.json_response({"ok": True})


# ---------- Home Assistant ----------
def _pct(v, scale):
    return round(v * 100 / scale) if isinstance(v, (int, float)) else None


def _effects(attrs):
    """Effect / scene names of a light (Nanoleaf, WLED, Hue ...), capped."""
    lst = attrs.get("effect_list")
    return [str(x)[:64] for x in lst[:60]] if isinstance(lst, list) else None


def _members(st):
    """Entities a scene sets (its `entity_id` attribute), so the UI can offer the scenes a light belongs to; the lamps of a light group of
    Home Assistant (the same attribute), opened below the group on a light card (#597)."""
    if not st["entity_id"].startswith(("scene.", "light.")):
        return None
    ids = st.get("attributes", {}).get("entity_id")
    return [str(x) for x in ids[:200]] if isinstance(ids, list) else None


async def get_entities(request):
    """Slim list of all entities (id, name, domain, state)."""
    if not SUPERVISOR_TOKEN:
        return web.json_response([])
    async with aiohttp.ClientSession() as s:
        async with s.get(f"{HA_API}/states", headers=ha_headers()) as r:
            if r.status != 200:
                return web.json_response({"error": f"HA answered {r.status}"}, status=502)
            states = await r.json()
    return web.json_response([slim_state(st) for st in states])


def _climate(st, a):
    """What the heating panel needs of a thermostat: what it is doing now, the target temperature and what it may be set to."""
    if st["entity_id"].startswith("water_heater."):           # a heat pump's hot water (the page 🌡 Klima, #483): only its target
        return {"tt": a.get("temperature"), "tmin": a.get("min_temp"), "tmax": a.get("max_temp")}
    if not st["entity_id"].startswith("climate."):
        return {}
    modes = a.get("hvac_modes")
    return {
        "hvac": a.get("hvac_action"),                         # heating | cooling | idle | off ...
        "tt": a.get("temperature"),                           # target temperature
        "tmin": a.get("min_temp"), "tmax": a.get("max_temp"), "tstep": a.get("target_temp_step"),
        "modes": [m for m in modes if isinstance(m, str)][:12] if isinstance(modes, list) else None,
    }


def _num(v):
    return v if isinstance(v, (int, float)) and not isinstance(v, bool) and math.isfinite(v) else None


def _light(st, a):
    """a light's white tone in Kelvin (#564): the one now (only in its white mode; in a colour mode Home Assistant works one out) and the
    ones it can do (only a light that can do white tones has them); whether it can dim at all (#597: False for one that only switches)"""
    if not st["entity_id"].startswith("light."):
        return {}
    modes = a.get("supported_color_modes")
    dim = any(m != "onoff" for m in modes) if isinstance(modes, list) and modes else None   # a lamp that only switches: no slider (#597)
    k = _num(a.get("color_temp_kelvin"))
    lo, hi = _num(a.get("min_color_temp_kelvin")), _num(a.get("max_color_temp_kelvin"))
    return {"kel": round(k) if k and a.get("color_mode") == "color_temp" else None,
            "kmin": round(lo) if lo and hi and hi > lo else None, "kmax": round(hi) if lo and hi and hi > lo else None, "dim": dim}


def _sky(st, a):
    """What the sky needs (#418, #419): of sun.sun its elevation and the next sunrise / sunset, of a weather entity temperature and wind;
    of zone.home where home is, rounded to a tenth of a degree (about 10 km: where the moon stands in the sky, moon.js)."""
    eid = st["entity_id"]
    if eid == "zone.home":
        lat, lon = _num(a.get("latitude")), _num(a.get("longitude"))
        return {"geo": {"lat": round(lat, 1), "lon": round(lon, 1)}} if lat is not None and lon is not None else {}
    if eid == "sun.sun":
        return {"sun": {"elev": _num(a.get("elevation")), "rising": a.get("rising") if isinstance(a.get("rising"), bool) else None,
                        "rise": a.get("next_rising") if isinstance(a.get("next_rising"), str) else None,
                        "set": a.get("next_setting") if isinstance(a.get("next_setting"), str) else None}}
    if eid.startswith("weather."):
        def unit(k):
            return a.get(k)[:12] if isinstance(a.get(k), str) else None
        return {"wx": {"t": _num(a.get("temperature")), "tu": unit("temperature_unit"), "w": _num(a.get("wind_speed")), "wu": unit("wind_speed_unit")}}
    return {}


def _runs(st, a):
    """an automation's or script's last run (seconds) and how many runs go on now (▶ Abläufe, "Wird benutzt", #546); the id of an
    automation or scene made in Home Assistant's editor ("cid": fp3d_… are the add-on's own, #548)"""
    e = st["entity_id"]
    cid = {"cid": a["id"]} if e.startswith(("automation.", "scene.")) and isinstance(a.get("id"), str) else {}
    if not e.startswith(("automation.", "script.")):
        return cid
    cur = a.get("current")
    return {"at": _epoch(a.get("last_triggered")), "run": cur if isinstance(cur, int) and not isinstance(cur, bool) else 0, **cid}


def slim_state(st):
    """The few fields of a Home Assistant state the floor plan uses (same shape for /api/entities and the live channel)."""
    a = st.get("attributes") or {}
    return {
        "entity_id": st["entity_id"],
        "name": hanames.name(st, st["entity_id"]),        # friendly_name, or built from the registries (#675)
        "domain": st["entity_id"].split(".")[0],
        "state": st["state"],
        "unit": a.get("unit_of_measurement"),
        "brightness": _pct(a.get("brightness"), 255),
        "position": a.get("current_position"),
        "rgb": a.get("rgb_color"),
        "dc": a.get("device_class"),
        "ct": a.get("current_temperature"),
        "bat": a.get("battery_level") if isinstance(a.get("battery_level"), (int, float)) and not isinstance(a.get("battery_level"), bool) else None,   # a vacuum ... reports its battery itself (#376)
        **_climate(st, a),
        **_light(st, a),                                     # the white tone in Kelvin (#564)
        "ch": a.get("current_humidity"),
        "app": a.get("app_name") if st["entity_id"].startswith("media_player.") else None,
        "fx": _effects(a),
        "fxc": a.get("effect"),
        "members": _members(st),
        "ctl": controls.extras(st),                          # what the live card needs to control it (#406): volume, fan speed, presets ...
        **_sky(st, a),                                       # sun.sun and weather.* for the sky (#418, #419)
        **_runs(st, a),                                      # automations and scripts: when they last ran, running now (#546)
        "since": st.get("last_changed") if st["state"] in ("unavailable", "unknown") else None,   # for the offline list
        "lc": _epoch(st.get("last_changed")),                # when the state last changed, in seconds: "seit wann" of a button (#495)
    }


def _epoch(v):
    """an ISO time of Home Assistant -> whole seconds since 1970, None when it is none"""
    try:
        return int(datetime.datetime.fromisoformat(v.replace("Z", "+00:00")).timestamp()) if isinstance(v, str) else None
    except ValueError:
        return None


class LiveHub:
    """One websocket to Home Assistant for every open view: each state change is pushed to all browsers the moment it
    happens, instead of every browser asking for all states every few seconds. Runs only while a browser is connected;
    when Home Assistant cannot be reached the browsers are told so and fall back to polling."""

    BATCH = 0.05                          # a scene switches many lights at once: they go out as one message
    GRACE = 60                            # keep Home Assistant's websocket a minute after the last view closed (page reloads)
    SEND_TIMEOUT = 5                      # a browser that takes longer to take a message is stuck (tablet asleep, network gone)
    BACKLOG = 20                          # messages waiting for one browser before it counts as stuck

    def __init__(self):
        self.clients: dict = {}           # browser websocket -> (its queue, the task that sends it)
        self.ok = False
        self.task = None
        self.flush_task = None
        self.pending: dict = {}
        self.empty_since = 0.0

    async def add(self, ws):
        q = asyncio.Queue(self.BACKLOG)
        q.put_nowait({"type": "upstream", "ok": self.ok})
        self.clients[ws] = (q, asyncio.create_task(self.send_loop(ws, q)))
        if SUPERVISOR_TOKEN and (self.task is None or self.task.done()):
            self.task = asyncio.create_task(self.run())

    def remove(self, ws):
        entry = self.clients.pop(ws, None)
        if entry and entry[1] is not asyncio.current_task():
            entry[1].cancel()
        if not self.clients:
            self.empty_since = time.monotonic()

    def idle(self):
        return not self.clients and time.monotonic() - self.empty_since > self.GRACE

    async def send_loop(self, ws, q):
        """Every browser gets its messages from its own task: one that does not take them (a tablet asleep, a phone that lost the network)
        used to hold up all the others until the heartbeat noticed it, up to half a minute (#323). A stuck one is dropped; it reconnects
        and fetches the full list again."""
        try:
            while True:
                msg = await q.get()
                await asyncio.wait_for(ws.send_json(msg), self.SEND_TIMEOUT)
        except asyncio.CancelledError:
            raise
        except Exception:  # noqa: BLE001 - a browser that went away or got stuck
            self.drop(ws)

    def drop(self, ws):
        self.remove(ws)
        asyncio.create_task(self.close_quietly(ws))

    @staticmethod
    async def close_quietly(ws):
        try:
            await asyncio.wait_for(ws.close(), 2)
        except Exception:  # noqa: BLE001 - it is gone anyway
            pass

    async def broadcast(self, msg):
        for ws, (q, _) in list(self.clients.items()):
            try:
                q.put_nowait(msg)
            except asyncio.QueueFull:
                self.drop(ws)

    def queue(self, entity_id, st):
        self.pending[entity_id] = st
        if self.flush_task is None or self.flush_task.done():
            self.flush_task = asyncio.create_task(self.flush())

    async def flush(self):
        await asyncio.sleep(self.BATCH)
        batch, self.pending = self.pending, {}
        await self.broadcast({"type": "states", "list": [v for v in batch.values() if v],
                              "removed": [k for k, v in batch.items() if v is None]})

    async def set_ok(self, ok):
        if ok != self.ok:
            self.ok = ok
            await self.broadcast({"type": "upstream", "ok": ok})

    async def run(self):
        delay = 1
        while not self.idle():
            try:
                async with aiohttp.ClientSession() as sess:
                    async with sess.ws_connect(ha_ws_url(), heartbeat=30) as ws:
                        await asyncio.wait_for(ws.receive_json(), 10)                       # auth_required
                        await ws.send_json({"type": "auth", "access_token": SUPERVISOR_TOKEN})
                        if (await asyncio.wait_for(ws.receive_json(), 10)).get("type") != "auth_ok":
                            raise RuntimeError("authentication failed")
                        await ws.send_json({"id": 1, "type": "subscribe_events", "event_type": "state_changed"})
                        if not (await asyncio.wait_for(ws.receive_json(), 10)).get("success"):
                            raise RuntimeError("subscription refused")
                        await self.set_ok(True)
                        delay = 1
                        async for msg in ws:
                            if self.idle():
                                break
                            if msg.type != aiohttp.WSMsgType.TEXT:
                                continue
                            data = json.loads(msg.data)
                            ev = data.get("event") if data.get("type") == "event" else None
                            d = (ev or {}).get("data") or {}
                            if d.get("entity_id"):
                                self.queue(d["entity_id"], slim_state(d["new_state"]) if d.get("new_state") else None)
            except asyncio.CancelledError:
                raise
            except Exception as err:  # noqa: BLE001 - try again later, the browsers poll meanwhile
                log.info("Live updates from Home Assistant interrupted (%s), retrying in %ss", err, delay)
            await self.set_ok(False)
            if self.idle():
                break
            await asyncio.sleep(delay)
            delay = min(30, delay * 2)


KEY_LIVE = web.AppKey("live", LiveHub)


async def live_ws(request):
    """Websocket for the browser: pushes {type: states, list, removed} and {type: upstream, ok}. It only listens."""
    ws = web.WebSocketResponse(heartbeat=30)
    await ws.prepare(request)
    hub = request.app[KEY_LIVE]
    await hub.add(ws)
    try:
        async for _ in ws:
            pass
    finally:
        hub.remove(ws)
    return ws


async def stop_live(app):
    hub = app[KEY_LIVE]
    for t in (hub.task, hub.flush_task, *(task for _, task in hub.clients.values())):
        if t and not t.done():
            t.cancel()


AREA_TEMPLATE = (
    "{% set ns = namespace(o=[]) %}"
    "{% for a in areas() %}"
    "{% set ns.o = ns.o + [{'id': a, 'name': area_name(a), 'entities': area_entities(a)}] %}"
    "{% endfor %}{{ ns.o | tojson }}"
)


def area_list(data, side=(), parts=None) -> list:
    """The areas as the template gives them, cleaned and sorted by name. The entities Home Assistant keeps off its dashboards (side:
    diagnostic, config and hidden ones, from the registry, #368) are not among an area's "entities" (the room panel, the room's entity
    list and placing a whole area use those, so a relay's signal or IP is not listed in its room) but under "side" (the entity picker
    still sorts them into their area). "parts": {entity: its thermostat} for the entities of a thermostat's device (parts: from the
    registry, #370): the room panel shows them with the heating."""
    side, parts = set(side), parts or {}

    def one(a):
        ids = [e for e in a.get("entities", []) if isinstance(e, str)]
        return {"id": str(a["id"]), "name": str(a.get("name") or a["id"]),
                "entities": [e for e in ids if e not in side], "side": [e for e in ids if e in side],
                "parts": {e: parts[e] for e in ids if e in parts}}
    out = [one(a) for a in data if isinstance(a, dict) and "id" in a] if isinstance(data, list) else []
    return sorted(out, key=lambda a: a["name"].lower())


async def get_areas(request):
    """Home Assistant areas with their entity ids (via the template API), without the side entities; empty list if unavailable."""
    if not SUPERVISOR_TOKEN:
        return web.json_response([])
    try:
        async with aiohttp.ClientSession() as s:
            async with s.post(f"{HA_API}/template", headers=ha_headers(), json={"template": AREA_TEMPLATE}) as r:
                if r.status != 200:
                    return web.json_response([])
                data = json.loads(await r.text())
    except (aiohttp.ClientError, ValueError):
        return web.json_response([])
    watch = request.app[KEY_RENAMES]
    return web.json_response(area_list(data, watch.get("side") or (), watch.get("parts") or {}))


async def get_batteries(request):
    """{entity id: the battery entity of its device} from Home Assistant's registries (#376): the device overview shows the battery level
    next to each device. Empty without Home Assistant or before the registry was read."""
    return web.json_response(request.app[KEY_RENAMES].get("battery") or {})


MATTER_EVERY = 300          # 📡 the Matter map is asked at most every 5 minutes


async def matter_links(app) -> dict:
    """📡 Matter in the Funk-Karte (5.28.3, matterlinks.py): {"state": "ok" | "old" | "none" | "", "links": {entity: its device's link}},
    asked from Home Assistant at most every MATTER_EVERY s; a page asking waits up to 4 s for a new answer, else it gets the last one"""
    m = app[KEY_RENAMES].setdefault("matter", {"at": float("-inf"), "state": "", "links": {}, "task": None})
    if not SUPERVISOR_TOKEN:
        return m
    if time.monotonic() - m["at"] >= MATTER_EVERY and not (m["task"] and not m["task"].done()):
        m["task"] = asyncio.create_task(matter_fetch(m))
    if m["task"] and not m["task"].done():
        try:
            await asyncio.wait_for(asyncio.shield(m["task"]), 4)
        except asyncio.TimeoutError:
            pass
    return m


async def matter_fetch(m: dict) -> None:
    """ask Home Assistant for the Matter map (matter/network_topology) and the devices of its entities; on a failure the last answer stays"""
    state, links = m["state"], m["links"]
    try:
        async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=60)) as sess:
            async with sess.ws_connect(ha_ws_url()) as ws:
                await asyncio.wait_for(ws.receive_json(), 10)                                  # auth_required
                await ws.send_json({"type": "auth", "access_token": SUPERVISOR_TOKEN})
                if (await asyncio.wait_for(ws.receive_json(), 10)).get("type") == "auth_ok":
                    state, links = await matterlinks.fetch(ws, 1)
    except (aiohttp.ClientError, asyncio.TimeoutError, ConnectionError, OSError, LookupError) as err:
        log.warning("📡 Could not read the Matter map of Home Assistant (%s)", err)
    m.update(at=time.monotonic(), state=state, links=links)


async def get_signals(request):
    """📡 Funk-Karte (5.17.0): {"of": {entity: the radio signal entity of its device}, "off": [signal entities switched off in Home Assistant],
    "offOf": {entity: the switched-off signal entity of its device}, "links": {entity: the Matter link of its device}, "matter": "ok" | "old"
    | "none" | ""} from Home Assistant's registries (renames.signal_of) and its Matter map (5.28.3). Empty without Home Assistant or before
    the registry was read."""
    w = request.app[KEY_RENAMES]
    m = await matter_links(request.app)
    return web.json_response({"of": w.get("signal") or {}, "off": w.get("signalOff") or [], "offOf": w.get("signalOffOf") or {},
                              "links": m["links"], "matter": m["state"]})


async def post_signals_on(request):
    """📡 "Alle einschalten" (5.28.2): switch on in Home Assistant the signal entities it switched off ({"entities": [...]}: those of the
    devices of the plan; only ones the add-on knows as switched-off signal entities, at most 300). Who may edit only. Home Assistant
    reloads their integration and sends the values about a minute later; the registry watch (renames.py) then knows them."""
    if not await can_edit(request):
        return forbidden()
    if not SUPERVISOR_TOKEN:
        return web.json_response({"error": "no Home Assistant"}, status=503)
    try:
        body = await request.json()
    except ValueError:
        body = {}
    w = request.app[KEY_RENAMES]
    known = set(w.get("signalOff") or ()) | set((w.get("signalOffOf") or {}).values())
    want = body.get("entities") if isinstance(body, dict) else None
    ids = sorted({e for e in want if isinstance(e, str)} & known if isinstance(want, list) else known)[:300]
    if not ids:
        return web.json_response({"on": [], "failed": []})
    try:
        async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=180)) as sess:
            async with sess.ws_connect(ha_ws_url()) as ws:
                await asyncio.wait_for(ws.receive_json(), 10)                                  # auth_required
                await ws.send_json({"type": "auth", "access_token": SUPERVISOR_TOKEN})
                if (await asyncio.wait_for(ws.receive_json(), 10)).get("type") != "auth_ok":
                    return web.json_response({"error": "Home Assistant refused the add-on"}, status=502)
                on, failed = await rn.switch_on(ws, ids, 1)
    except (aiohttp.ClientError, asyncio.TimeoutError, ConnectionError, OSError) as err:
        log.warning("📡 Could not switch the signal entities on in Home Assistant (%s)", err)
        return web.json_response({"error": "Home Assistant cannot be reached"}, status=502)
    log.info("📡 Switched on in Home Assistant: %s%s", ", ".join(on) or "-", f"; refused: {', '.join(failed)}" if failed else "")
    return web.json_response({"on": on, "failed": failed})


async def call_service(request):
    if not SUPERVISOR_TOKEN:
        return web.json_response({"error": "no supervisor token"}, status=503)
    if "control" in user_locks(request):
        return web.json_response({"error": "switching is locked for this user"}, status=403)
    try:
        body = await request.json()
    except ValueError:
        return web.json_response({"error": "invalid JSON"}, status=400)
    domain, service, payload, err = controls.check(body)          # the domain, its service and every value it carries (#406)
    if err:
        return web.json_response({"error": err}, status=400)
    if domain == "alarm_control_panel" and "alarm" in user_locks(request):
        return web.json_response({"error": "the alarm panel is locked for this user"}, status=403)
    refused = await rights_refuse(request, domain, service, payload)   # only on / off or only look for this kind of device (5.13.0)
    if refused:
        return refused
    g = guest_cfg(request)
    if g:                                                  # 👥 the guest: only the devices of their room, only while it runs
        room = next((r for r in await rules_rooms(request.app) if r["key"] == g["room"]), None)
        if not gs.active(g, time.time()) or not room or not gs.allowed(payload.get("entity_id"), gs.room_entities(room)):
            return web.json_response({"error": "guests may switch only the devices of their room"}, status=403)
    if domain == "automation" and not await can_edit(request):      # an automation on / off (▶ Abläufe, #483): only who may edit
        return forbidden()
    user = current_user(request)["name"]
    if moved_target(request, domain, service, payload):            # 🌡 Raumfühler (#573): the add-on moves this thermostat's target itself
        cmd_log(request, "page", "wish", domain, service, payload, True, user=user)
        return web.json_response({"ok": True})
    cmd_before(request, "page", None, service, payload, user)
    async with aiohttp.ClientSession() as s:
        async with s.post(f"{HA_API}/services/{domain}/{service}", headers=ha_headers(),
                          json=payload) as r:
            ok = r.status == 200
            err = None if ok else f"{r.status} {(await r.text())[:120]}".strip()
    cmd_log(request, "page", None, domain, service, payload, ok, err, user)     # 📜 Protokoll
    if ok and domain == "calendar":                                 # a new event (#495): the calendar pages ask Home Assistant again
        cache = request.app[KEY_PAGES]
        for k in [k for k in cache if isinstance(k, tuple) and k and k[0] in ("calendar", "agenda")]:
            cache.pop(k, None)
    return web.json_response({"ok": ok}, status=200 if ok else 502)


async def post_tablet_screen(request):
    """{"mode": "day" | "night" | "off"}: the wall tablet's page asks its Fully Kiosk app to be bright, dim or dark (5.13.0, tabletextras.js).
    Only the entities set for this user's tablet (⚙ → 👥 Benutzer & Tablets → 📱 Wandtablet); allowed also when switching is locked (it is
    the tablet's own screen). The beta does nothing while the normal add-on runs: the page asks by itself, nobody tapped."""
    if not SUPERVISOR_TOKEN:
        return web.json_response({"error": "no supervisor token"}, status=503)
    try:
        body = await request.json()
    except ValueError:
        body = None
    mode = body.get("mode") if isinstance(body, dict) else None
    if mode not in tb.SCREEN_MODES:
        return web.json_response({"error": "mode: day, night or off"}, status=400)
    entry = own_entry(request, "userKiosk", tb.clean_user_kiosk)
    if not (entry.get("fullyBright") or entry.get("fullyScreen")):
        return web.json_response({"error": "no Fully Kiosk entities for this tablet"}, status=404)
    if beta_paused(request):
        return web.json_response({"ok": False, "paused": True})
    top = 255
    if entry.get("fullyBright"):
        try:
            top = ((await ha_states_cached(request.app)).get(entry["fullyBright"]) or {}).get("attributes", {}).get("max", 255)
        except HA_DOWN:
            top = 255
    ok = True
    for domain, service, data in tb.fully_calls(entry, mode, top):
        ok = await ha_call(domain, service, data) and ok
    return web.json_response({"ok": ok}, status=200 if ok else 502)


def moved_target(request, domain, service, payload) -> bool:
    """A page sets the temperature of a thermostat whose target the add-on moves by a sensor in the room (🌡 Raumfühler, #573): that is
    the temperature wanted in the room, the add-on's heating rules take it as the wish and set the thermostat themselves. True when so."""
    e, temp = payload.get("entity_id"), payload.get("temperature")
    if domain != "climate" or service != "set_temperature" or not isinstance(e, str) or set(payload) != {"entity_id", "temperature"}:
        return False
    store = app_state(request).get(KEY_RULES, {}).get("rules")
    if store is None or not store.connected or (store.mem["sensors"]["t"].get(e) or {}).get("way") != "shift":
        return False
    store.ask("wish", e, temp)
    return True


CAMERA_ID = re.compile(r"^camera\.[a-z0-9_]{1,64}$")
CAMERA_TYPES = ("image/jpeg", "image/png", "image/gif", "image/webp")
MAX_CAMERA_BYTES = 8 * 1024 * 1024


async def read_all(resp, limit: int):
    """The whole body of an answer from Home Assistant, or None when it is bigger than limit. (content.read(n) is not that: it gives
    what has arrived so far, and through the Supervisor a picture or a video piece arrives in several pieces, #385.)"""
    body = bytearray()
    async for piece in resp.content.iter_chunked(64 * 1024):
        body += piece
        if len(body) > limit:
            return None
    return bytes(body)


def camera_refused(request, entity: str):
    """why a camera picture may not be fetched (the answer to send), None when it may"""
    if not CAMERA_ID.match(entity):
        return web.json_response({"error": "not a camera"}, status=400)
    if not validate_settings(read_settings(request))["cameraImages"]:
        return web.json_response({"error": "camera images are switched off"}, status=403)
    if "cameras" in user_locks(request):
        return web.json_response({"error": "cameras are locked for this user"}, status=403)
    if not SUPERVISOR_TOKEN:
        return web.json_response({"error": "no supervisor token"}, status=503)
    return None


async def get_camera(request):
    """Still image of one camera (Home Assistant's camera proxy). Only jpeg / png / gif / webp, never cached."""
    entity = request.match_info["entity"]
    if (refused := camera_refused(request, entity)) is not None:
        return refused
    try:
        async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=10)) as s:
            async with s.get(f"{HA_API}/camera_proxy/{entity}", headers=ha_headers()) as r:
                if r.status != 200:
                    return web.json_response({"error": f"HA answered {r.status}"}, status=502)
                ctype = (r.headers.get("Content-Type") or "").split(";")[0].strip().lower()
                body = await read_all(r, MAX_CAMERA_BYTES)
    except (aiohttp.ClientError, asyncio.TimeoutError):
        return web.json_response({"error": "camera not reachable"}, status=502)
    if ctype not in CAMERA_TYPES or body is None:
        return web.json_response({"error": "unexpected answer from the camera"}, status=502)
    return web.Response(body=body, content_type=ctype, headers={"Cache-Control": "no-store", "X-Content-Type-Options": "nosniff"})


HLS_TOKEN = re.compile(r"^[a-f0-9]{16,128}$")
HLS_FILE = re.compile(r"^(?:master_playlist\.m3u8|playlist\.m3u8|init\.mp4|segment/\d{1,12}(?:\.\d{1,6})?\.m4s)$")
HLS_QUERY = ("_HLS_msn", "_HLS_part")              # the blocking playlist reload of low latency HLS
HLS_TYPES = ("application/vnd.apple.mpegurl", "video/mp4", "video/iso.segment")
MAX_HLS_BYTES = 32 * 1024 * 1024


async def get_camera_hls(request):
    """Live picture of one camera (#381, #383): asks Home Assistant for its own HLS stream of the camera (websocket camera/stream, the
    stream its live view plays) and answers the address of the playlist under this add-on (api/hls/...). Home Assistant runs one such
    stream per camera for every viewer. An MJPEG stream (camera_proxy_stream) cannot be used: the Supervisor passes an answer from
    Home Assistant on only when it is complete, and that stream never ends. 404: the camera has no stream (the page shows still images)."""
    entity = request.match_info["entity"]
    if (refused := camera_refused(request, entity)) is not None:
        return refused
    try:
        async with _HaSocket() as ws:
            await ws.send_json({"id": 1, "type": "camera/stream", "entity_id": entity, "format": "hls"})
            while True:
                res = await asyncio.wait_for(ws.receive_json(), 30)       # Home Assistant may need a while to open the camera's stream
                if res.get("id") == 1:
                    break
    except Exception as err:  # noqa: BLE001 - no websocket, no answer: no live picture
        log.warning("Camera %s: no HLS stream from Home Assistant (%s)", entity, err)
        return web.json_response({"error": "Home Assistant not reachable"}, status=502)
    m = re.match(r"^/api/hls/([a-f0-9]+)/master_playlist\.m3u8$", str((res.get("result") or {}).get("url") or "")) if res.get("success") else None
    if not m or not HLS_TOKEN.match(m.group(1)):
        log.info("Camera %s has no HLS stream: %s", entity, (res.get("error") or {}).get("message") or res.get("result"))
        return web.json_response({"error": "the camera has no stream"}, status=404)
    return web.json_response({"url": f"api/hls/{m.group(1)}/master_playlist.m3u8"}, headers={"Cache-Control": "no-store"})


async def get_hls(request):
    """One file of a camera's HLS stream (playlist, init, segment), passed through from Home Assistant. Each one is a complete answer,
    so it also comes through the Supervisor. Only Home Assistant's own HLS file names; the token comes from get_camera_hls."""
    token, name = request.match_info["token"], request.match_info["name"]
    if not HLS_TOKEN.match(token) or not HLS_FILE.match(name):
        return web.json_response({"error": "not an HLS file"}, status=400)
    if not validate_settings(read_settings(request))["cameraImages"] or "cameras" in user_locks(request):
        return web.json_response({"error": "camera images are switched off or locked"}, status=403)
    if not SUPERVISOR_TOKEN:
        return web.json_response({"error": "no supervisor token"}, status=503)
    query = {k: v for k, v in request.query.items() if k in HLS_QUERY and v.isdigit()}
    try:
        async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=60)) as s:
            async with s.get(f"{HA_API}/hls/{token}/{name}", headers=ha_headers(), params=query) as r:
                ctype = (r.headers.get("Content-Type") or "").split(";")[0].strip().lower()
                body = await read_all(r, MAX_HLS_BYTES)
                status = r.status
    except (aiohttp.ClientError, asyncio.TimeoutError):
        return web.json_response({"error": "camera not reachable"}, status=502)
    if status != 200:
        return web.Response(status=status if status in (404, 416) else 502)       # 404 / 416: a part that is not there yet
    if ctype not in HLS_TYPES or body is None:
        return web.json_response({"error": "unexpected answer"}, status=502)
    return web.Response(body=body, content_type=ctype, headers={"Cache-Control": "no-store", "X-Content-Type-Options": "nosniff"})


_INDEX = {"key": None, "text": "", "etag": ""}


def _index_page() -> tuple:
    """the page and its ETag, made again only when index.html or a fingerprint changed (the table is looked at once in 10 s)"""
    src = (STATIC_DIR / "index.html").read_text(encoding="utf-8")
    table = ASSETS.table(max_age=10)
    key = (src, tuple(sorted(table.items())))
    if _INDEX["key"] != key:
        text = assetver.page(src, table)
        _INDEX.update(key=key, text=text, etag='"' + hashlib.sha256(text.encode("utf-8")).hexdigest()[:20] + '"')
    return _INDEX["text"], _INDEX["etag"]


async def index(request):
    """index.html, naming every interface file with its fingerprint (assetver.py): the browser keeps those files and checks only this
    page at a start (a cheap 304 while nothing changed)"""
    text, etag = await asyncio.to_thread(_index_page)
    if etag in request.headers.get("If-None-Match", ""):
        return web.Response(status=304, headers={"ETag": etag})
    return web.Response(text=text, content_type="text/html", headers={"ETag": etag})


async def no_stale_files(request, response):
    """The interface files (index.html, *.js, style.css) are always checked with the server before use (a cheap 304 when nothing
    changed). Without this header the browser may keep some old files after an update and load them together with new ones: app.js
    then fails as a whole and the page stays empty (#328). A file asked for with its own fingerprint (`app.js?v=…`, see assetver.py) may be
    kept for good: a new version of it has another address."""
    if not request.path.startswith("/api/") and "Cache-Control" not in response.headers:
        v = request.query.get("v")
        keep = v and response.status == 200 and ASSETS.fits(request.path.lstrip("/"), v)
        response.headers["Cache-Control"] = assetver.KEEP if keep else "no-cache"


# ---------- backup: export / import everything (houses, settings, models, pictures, the add-on's other settings with their codes, the recordings) ----------
BACKUP_FORMAT = "floorplan3d-backup"
MAX_HOUSES = 20


def build_backup(request, with_files: bool = True, secrets: bool | None = None, recording: bool | None = None) -> dict:
    """Everything the add-on keeps (the owner, 2026-11-02: "ein Backup sollte ja immer alles sein"). with_files: the pictures, the 3D
    models and the recordings too; secrets / recording: the CallMeBot keys, the recordings (None: as ⚙ backupSecrets / backupRecording
    say). Left out: only what lasts a moment (whether the alarm is armed now, a running garden timer, what the rules remember right now)
    and the add-on's own login key."""
    houses = []
    for h in houses_index(request):
        houses.append({"id": h["id"], "name": h["name"], "layout": read_json(house_file(request, h["id"]), EMPTY_LAYOUT)})
    stored = read_settings(request)
    s = validate_settings(stored if isinstance(stored, dict) else {})
    secrets = s["backupSecrets"] if secrets is None else secrets
    recording = s["backupRecording"] if recording is None else recording
    out = {"format": BACKUP_FORMAT, "version": 1, "exported": datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds"),
           "houses": houses, "settings": stored, "backgrounds": {}, "models": {}, "extras": backup_extras(request, bool(secrets))}
    if with_files and recording:
        out["recording"] = backup_recording(request)
    if with_files:
        for d, key, pat in ((bg_dir(request), "backgrounds", "*.*"), (models_dir(request), "models", "*.glb")):
            if d.is_dir():
                for f in sorted(d.glob(pat)):
                    if f.is_file() and (BG_NAME.match(f.name) if key == "backgrounds" else MODEL_NAME.match(f.stem)):
                        out[key][f.name] = base64.b64encode(f.read_bytes()).decode("ascii")
    return out


def backup_extras(request, secrets: bool = False) -> dict:
    """What else the add-on keeps (#500): the notes of the pinboard, the settings of the holiday alarm and of the alarm messages, the
    heating rules and routines (#546), read from their files (the automatic backup runs in a thread). The alarm's code and the code of
    a kept full screen go in as they are stored (salt and hash: nobody can read the code from it); the CallMeBot keys only with
    secrets (they are readable in the file)."""
    g = read_json(guard_path(request), {})
    g = g if isinstance(g, dict) else {}
    guard = gd.clean_cfg(g.get("cfg"), g.get("cfg"))
    n = read_json(notify_path(request), {})
    rules = read_json(rules_path(request), {})
    rules = rules if isinstance(rules, dict) else {}
    full = read_json(full_path(request), {})
    out = {"pinboard": read_notes(request),
            "guard": {**{k: v for k, v in guard.items() if k != "code"}, "code": gd.stored_code(guard.get("code"))},
            "fullscreen": {"code": gd.stored_code(full.get("code") if isinstance(full, dict) else None)},
            "notify": {k: v for k, v in an.clean(n, n).items() if secrets or k not in an.BACKUP_SECRETS},   # the bot's key too (5.33.0)
            "rules": {"heat": hr.clean_rules(rules.get("heat")), "flows": fl.clean_flows(rules.get("flows")),   # heating rules, routines (#546)
                      "days": sdays.clean_days(rules.get("days")), "sun": sunshade.clean_sun(rules.get("sun")),   # 📅 Besondere Tage, ☀ Sonnenschutz
                      "vac": vacation.clean_vac(rules.get("vac"))}}                                            # 🏠 Urlaubs-Licht
    cards = read_json(piccards_path(request), None)                  # 🖼 Bildkarten (5.33.0): the saved ones (none saved: the three a house starts with)
    if isinstance(cards, dict) and isinstance(cards.get("cards"), list):
        out["piccards"] = pc.clean_cards(cards["cards"])
    return out


def apply_extras(request, extras) -> list:
    """Put the extras of a backup back (#500). A code or key the backup has comes back; one it has not (an older backup, or one without
    the keys) stays as it is now: a restore never takes a code or a key away. -> the parts put back"""
    done = []
    if not isinstance(extras, dict):
        return done
    if isinstance(extras.get("pinboard"), list):
        write_json_atomic(pinboard_path(request), {"notes": pages.clean_notes(extras["pinboard"])})
        done.append("pinboard")
    if isinstance(extras.get("guard"), dict):
        store = guard_store(request)
        store["cfg"] = gd.clean_cfg({k: v for k, v in extras["guard"].items() if k not in ("code", "removeCode")}, store["cfg"])
        code = gd.stored_code(extras["guard"].get("code"))
        if code:
            store["cfg"] = {**store["cfg"], "code": code}
        guard_save(request)
        done.append("guard")
    code = gd.stored_code(extras["fullscreen"].get("code")) if isinstance(extras.get("fullscreen"), dict) else None
    if code:
        full_store(request)["code"] = code
        write_json_atomic(full_path(request), {"code": code})
        done.append("fullscreen")
    if isinstance(extras.get("notify"), dict):
        keys = {k: extras["notify"][k] for k in an.BACKUP_SECRETS if isinstance(extras["notify"].get(k), str) and extras["notify"][k].strip()}
        cfg = an.clean({**{k: v for k, v in extras["notify"].items() if k not in an.BACKUP_SECRETS}, **keys}, notify_cfg(request))
        write_json_atomic(notify_path(request), cfg)
        app_state(request)[KEY_NOTIFY]["cfg"] = cfg
        done.append("notify")
    if isinstance(extras.get("piccards"), list):                                    # 🖼 Bildkarten (5.33.0)
        write_json_atomic(piccards_path(request), {"cards": pc.clean_cards(extras["piccards"])})
        done.append("piccards")
    if isinstance(extras.get("rules"), dict):
        cfg = {"heat": hr.clean_rules(extras["rules"].get("heat")), "flows": fl.clean_flows(extras["rules"].get("flows")),
               "days": sdays.clean_days(extras["rules"].get("days")), "sun": sunshade.clean_sun(extras["rules"].get("sun")),   # ☀ Sonnenschutz
               "vac": vacation.clean_vac(extras["rules"].get("vac"))}                                                        # 🏠 Urlaubs-Licht
        write_json_atomic(rules_path(request), cfg)
        store = app_state(request).get(KEY_RULES)
        if store is not None and "rules" in store:
            store["rules"].cfg = cfg
            store["rules"].ask("cfg")
        done.append("rules")
    return done


def backup_recording(request) -> dict:
    """the recordings for a backup: the days of the security recording (with 📜 Protokoll, timeline.py) and the 🩺 heating journal"""
    rec = app_state(request).get(KEY_TIMELINE, {}).get("rec")
    if rec:
        rec.flush()                                    # what happened in the last seconds is in the file too
    trace = read_json(rules_trace_path(request), [])
    return {"days": tl.backup_days(timeline_dir(request)), "heat": trace if isinstance(trace, list) else []}


def restore_recording(request, rec) -> dict:
    """the recordings of a backup put back: days not recorded here yet are added (none is overwritten), the heating journal gets the
    entries it has not got -> {"days": [the days added], "heat": entries added}"""
    if not isinstance(rec, dict):
        return {"days": [], "heat": 0}
    days = tl.restore_days(timeline_dir(request), rec.get("days"))
    heat = 0
    if isinstance(rec.get("heat"), list) and rec["heat"]:
        store = app_state(request).get(KEY_RULES)
        rules = store.get("rules") if store is not None else None
        now = rules.trace if rules is not None else read_json(rules_trace_path(request), [])
        now = now if isinstance(now, list) else []
        merged = hlog.merge(now, rec["heat"])
        heat = max(0, len(merged) - len(now))
        if rules is not None:
            rules.trace = merged
        write_json_atomic(rules_trace_path(request), merged)
    return {"days": days, "heat": heat}


def query_flag(request, name: str):
    """?name=1 / ?name=0 of a download; None when not given (then the setting decides)"""
    v = request.query.get(name)
    return None if v is None else v not in ("0", "false", "")


async def get_backup(request):
    if not await can_edit(request):
        return forbidden()
    recording = query_flag(request, "recording")
    if not await timeline_allowed(request):
        recording = False                              # the recordings say who was at home: not for somebody without 🛡 Sicherheit
    data = await asyncio.to_thread(build_backup, request, request.query.get("files", "1") != "0", query_flag(request, "secrets"), recording)
    stamp = datetime.datetime.now().strftime("%Y%m%d-%H%M")
    return web.Response(text=json.dumps(data), content_type="application/json",
                        headers={"Content-Disposition": f'attachment; filename="floorplan3d-backup-{stamp}.json"'})


def validate_backup(data):
    """Return (houses, settings, backgrounds, models) as clean python values, or raise ValueError."""
    if not isinstance(data, dict) or data.get("format") != BACKUP_FORMAT:
        raise ValueError("not a 3D Floorplan backup file")
    raw = data.get("houses")
    if not isinstance(raw, list) or not 1 <= len(raw) <= MAX_HOUSES:
        raise ValueError("no houses in backup")
    houses, seen = [], set()
    for h in raw:
        if not isinstance(h, dict) or not HOUSE_ID.match(str(h.get("id", ""))) or h["id"] in seen:
            raise ValueError("invalid house id")
        lay = h.get("layout")
        if not isinstance(lay, dict) or not isinstance(lay.get("floors"), list):
            raise ValueError("invalid layout")
        name = str(h.get("name", "")).strip()[:60] or "Haus"
        seen.add(h["id"])
        houses.append({"id": h["id"], "name": name, "layout": lay})
    settings = data.get("settings")
    settings = validate_settings(settings) if isinstance(settings, dict) and settings else {}
    files = {}
    for key, kind in (("backgrounds", "bg"), ("models", "model")):
        items = {}
        src = data.get(key) or {}
        if not isinstance(src, dict):
            raise ValueError(f"invalid {key}")
        for name, b64 in src.items():
            try:
                raw_bytes = base64.b64decode(b64, validate=True)
            except (ValueError, TypeError):
                raise ValueError(f"invalid file {name}")
            if kind == "bg":
                ext = sniff_image(raw_bytes)
                if not BG_NAME.match(name) or ext is None or not name.endswith("." + ext) or len(raw_bytes) > MAX_BG_BYTES:
                    raise ValueError(f"invalid picture {name}")
            else:
                if not name.endswith(".glb") or not MODEL_NAME.match(name[:-4]) or raw_bytes[:4] != b"glTF" or len(raw_bytes) > MAX_MODEL_BYTES:
                    raise ValueError(f"invalid model {name}")
            items[name] = raw_bytes
        files[key] = items
    return houses, settings, files["backgrounds"], files["models"]


async def post_backup(request):
    if not await can_edit(request):
        return forbidden()
    try:
        # a backup with pictures and models is far larger than the app's limit for other requests (10 MB): the restore has no limit
        # (0 = none, the owner's wish; only editors get here). Not a sub-app with its own client_max_size: aiohttp makes every
        # request with the main app's limit (#693)
        data = await request.clone(client_max_size=0).json()
        result = apply_backup(request, data)
    except ValueError as err:
        return web.json_response({"error": str(err)}, status=400)
    return web.json_response(result)


def apply_backup(request, data) -> dict:
    """Replace the current data with a backup (after a safety copy). Raises ValueError for an invalid backup."""
    houses, settings, bgs, models = validate_backup(data)
    root = data_dir(request)
    # safety copy of the current state (layouts and settings only), the last 5 are kept
    bdir = root / "backups"
    bdir.mkdir(parents=True, exist_ok=True)
    write_json_atomic(bdir / f"before-restore-{datetime.datetime.now().strftime('%Y%m%d-%H%M%S')}.json", build_backup(request, False))
    for old in sorted(bdir.glob("before-restore-*.json"))[:-5]:
        old.unlink()
    old_ids = {h["id"] for h in houses_index(request)}
    for h in houses:
        write_json_atomic(house_file(request, h["id"]), h["layout"])
    for gone in old_ids - {h["id"] for h in houses}:
        house_file(request, gone).unlink(missing_ok=True)
    save_houses(request, [{"id": h["id"], "name": h["name"]} for h in houses])
    if settings:
        write_json_atomic(root / "settings.json", settings)
    for d, items in ((bg_dir(request), bgs), (models_dir(request), models)):
        if items:
            d.mkdir(parents=True, exist_ok=True)
            for name, b in items.items():
                (d / name).write_bytes(b)
    extras = apply_extras(request, data.get("extras"))         # pinboard, holiday alarm, alarm messages (#500); an older backup has none
    rec = restore_recording(request, data.get("recording"))     # days and the heating journal, only added to
    return {"ok": True, "houses": len(houses), "pictures": len(bgs), "models": len(models), "extras": extras, "days": len(rec["days"])}


# ---------- automatic backups: a folder in the add-on configuration, daily (or every n hours), cleaned up by age and number ----------
BACKUP_NAME = re.compile(r"^floorplan3d-backup-\d{8}-\d{6}(-auto|-manual)?\.json$")
BACKUP_CHECK_SECONDS = float(os.environ.get("BACKUP_CHECK_SECONDS", "300"))


class _AppCtx:
    """The backup helpers take a request; the background task has none, only the app."""
    def __init__(self, app):
        self.app = app


def backups_dir(request) -> Path:
    return request.app[KEY_CONFIG] / "backups"


def backup_items(request) -> list:
    """The backup files of the backups folder, newest first."""
    d = backups_dir(request)
    items = []
    if d.is_dir():
        for f in d.iterdir():
            if f.is_file() and BACKUP_NAME.match(f.name):
                st = f.stat()
                kind = "auto" if f.name.endswith("-auto.json") else "manual" if f.name.endswith("-manual.json") else "other"
                items.append({"name": f.name, "size": st.st_size, "mtime": st.st_mtime, "kind": kind,
                              "created": datetime.datetime.fromtimestamp(st.st_mtime).isoformat(timespec="seconds")})
    return sorted(items, key=lambda i: (i["mtime"], i["name"]), reverse=True)


def create_backup(request, kind: str = "manual", recording: bool | None = None) -> str:
    """Write a full backup (everything build_backup holds) into the backups folder and return its file name."""
    d = backups_dir(request)
    d.mkdir(parents=True, exist_ok=True)
    name = f"floorplan3d-backup-{datetime.datetime.now().strftime('%Y%m%d-%H%M%S')}-{'auto' if kind == 'auto' else 'manual'}.json"
    tmp = d / (name + ".tmp")
    tmp.write_text(json.dumps(build_backup(request, True, recording=recording)), "utf-8")
    tmp.replace(d / name)
    return name


def prune_backups(request, keep_days: float, keep_count: float) -> list:
    """Delete automatic backups older than keep_days and beyond the newest keep_count. The newest one always stays; manual ones are never touched."""
    autos = [i for i in backup_items(request) if i["kind"] == "auto"]
    cutoff = time.time() - keep_days * 86400
    removed = []
    for n, item in enumerate(autos):
        if n == 0:
            continue
        if n >= int(keep_count) or item["mtime"] < cutoff:
            (backups_dir(request) / item["name"]).unlink(missing_ok=True)
            removed.append(item["name"])
    return removed


def backup_due(request, settings: dict, now: float | None = None) -> bool:
    """An automatic backup is due when switched on and the newest backup (of any kind) is older than the interval."""
    if not settings.get("autoBackup"):
        return False
    items = backup_items(request)
    if not items:
        return True
    return (now or time.time()) - items[0]["mtime"] >= settings["backupEveryHours"] * 3600


def run_backup_cycle(request, now: float | None = None):
    """One look of the scheduler: back up when due, then clean up. Returns the new file name or None."""
    settings = validate_settings(read_settings(request))
    name = None
    if backup_due(request, settings, now):
        name = create_backup(request, "auto")
        log.info("automatic backup written: %s", name)
    if settings["autoBackup"]:
        for gone in prune_backups(request, settings["backupKeepDays"], settings["backupKeepCount"]):
            log.info("old backup deleted: %s", gone)
    return name


async def backup_scheduler(app):
    ctx = _AppCtx(app)

    async def loop():
        await asyncio.sleep(min(60.0, BACKUP_CHECK_SECONDS))
        while True:
            try:
                await asyncio.to_thread(run_backup_cycle, ctx)
            except Exception:                      # a failing backup must never stop the add-on
                log.exception("automatic backup failed")
            await asyncio.sleep(BACKUP_CHECK_SECONDS)

    task = asyncio.create_task(loop())
    yield
    task.cancel()


def check_backup_file(request, name: str | None = None) -> dict:
    """Check a backup like a restore would, without changing anything: readable, valid, what it contains."""
    items = backup_items(request)
    if name is None:
        if not items:
            raise ValueError("no backup yet")
        name = items[0]["name"]
    if not BACKUP_NAME.match(name):
        raise ValueError("invalid backup name")
    f = backups_dir(request) / name
    if not f.is_file():
        raise ValueError("backup not found")
    try:
        data = json.loads(f.read_text("utf-8"))
    except (ValueError, OSError):
        raise ValueError("the file is not readable or not valid JSON")
    houses, settings, bgs, models = validate_backup(data)
    ex = data.get("extras") if isinstance(data.get("extras"), dict) else {}
    rec = data.get("recording") if isinstance(data.get("recording"), dict) else {}
    notify = ex.get("notify") if isinstance(ex.get("notify"), dict) else {}
    return {"ok": True, "name": name, "size": f.stat().st_size, "exported": data.get("exported", ""),
            "houses": [h["name"] for h in houses], "pictures": len(bgs), "models": len(models), "hasSettings": bool(settings),
            "days": len(tl.clean_backup_days(rec.get("days"))), "heat": len(rec["heat"]) if isinstance(rec.get("heat"), list) else 0,
            "keys": any(isinstance(notify.get(k), str) and notify[k].strip() for k in an.SECRETS)}


async def get_backups(request):
    if not await can_edit(request):
        return forbidden()
    s = validate_settings(read_settings(request))
    return web.json_response({"items": backup_items(request), "folder": "addon_configs/…_floorplan3d/backups",
                              "autoBackup": s["autoBackup"], "everyHours": s["backupEveryHours"]})


async def post_backups(request):
    if not await can_edit(request):
        return forbidden()
    try:
        name = await asyncio.to_thread(create_backup, request, "manual", None if await timeline_allowed(request) else False)
    except OSError as err:
        return web.json_response({"error": f"could not write the backup: {err}"}, status=500)
    return web.json_response({"ok": True, "name": name})


async def post_backups_test(request):
    if not await can_edit(request):
        return forbidden()
    try:
        body = await request.json() if request.can_read_body else {}
        result = await asyncio.to_thread(check_backup_file, request, (body or {}).get("name"))
    except ValueError as err:
        return web.json_response({"ok": False, "error": str(err)}, status=400)
    return web.json_response(result)


async def post_backups_restore(request):
    if not await can_edit(request):
        return forbidden()
    try:
        body = await request.json()
        name = str((body or {}).get("name", ""))
        check_backup_file(request, name)                      # only restore what passes the check
        data = json.loads((backups_dir(request) / name).read_text("utf-8"))
        result = apply_backup(request, data)
    except ValueError as err:
        return web.json_response({"ok": False, "error": str(err)}, status=400)
    return web.json_response(result)


async def get_backup_file(request):
    if not await can_edit(request):
        return forbidden()
    name = request.match_info["name"]
    f = backups_dir(request) / name
    if not BACKUP_NAME.match(name) or not f.is_file():
        return web.json_response({"error": "not found"}, status=404)
    return web.FileResponse(f, headers={"Content-Disposition": f'attachment; filename="{name}"'})


async def delete_backup_file(request):
    if not await can_edit(request):
        return forbidden()
    name = request.match_info["name"]
    f = backups_dir(request) / name
    if not BACKUP_NAME.match(name) or not f.is_file():
        return web.json_response({"error": "not found"}, status=404)
    f.unlink()
    return web.json_response({"ok": True})


# ---------- security view (timeline.py): a recorder of every switch, one file per day ----------
def timeline_dir(request) -> Path:
    return request.app[KEY_CONFIG] / "timeline"


async def ha_time_zone():
    """The time zone of Home Assistant (its days are the days of the files); the add-on's own when it cannot be asked."""
    try:
        from zoneinfo import ZoneInfo
        async with aiohttp.ClientSession() as s:
            async with s.get(f"{HA_API}/config", headers=ha_headers(), timeout=aiohttp.ClientTimeout(total=10)) as r:
                name = (await r.json()).get("time_zone") if r.status == 200 else None
        return ZoneInfo(name) if name else None
    except Exception:  # noqa: BLE001 - no tzdata, no answer: local time of the add-on
        return None


class _HaSocket:
    """async with: an authenticated websocket to Home Assistant (for the recorder)."""
    async def __aenter__(self):
        self.sess = aiohttp.ClientSession()
        try:
            self.ws = await self.sess.ws_connect(ha_ws_url(), heartbeat=30, max_msg_size=64 * 1024 * 1024)
            await asyncio.wait_for(self.ws.receive_json(), 10)                       # auth_required
            await self.ws.send_json({"type": "auth", "access_token": SUPERVISOR_TOKEN})
            if (await asyncio.wait_for(self.ws.receive_json(), 10)).get("type") != "auth_ok":
                raise RuntimeError("authentication failed")
        except BaseException:
            await self.sess.close()
            raise
        return self.ws

    async def __aexit__(self, *exc):
        await self.ws.close()
        await self.sess.close()


def timeline_tracked(request, cache: dict) -> set:
    """Entity ids of every house; a layout file is only read again when it changed."""
    ids = set()
    for h in houses_index(request):
        p = house_file(request, h["id"])
        try:
            key = p.stat().st_mtime_ns
        except OSError:
            continue
        if cache.get(p, (None,))[0] != key:
            cache[p] = (key, tl.layout_entities(read_json(p, {})))
        ids |= cache[p][1]
    return ids


async def timeline_recorder(app):
    """Background task: records while the add-on runs (also with no browser open). Only with Home Assistant (a token)."""
    task = None
    if SUPERVISOR_TOKEN:
        ctx, cache = _AppCtx(app), {}

        def settings():
            s = validate_settings(read_settings(ctx))
            return s["timelineOn"], s["timelineKeepDays"]

        async def start():
            await asyncio.sleep(5)
            rec = tl.Recorder(timeline_dir(ctx), await ha_time_zone())
            app[KEY_TIMELINE]["rec"] = rec
            await tl.run_recorder(rec, connect=_HaSocket, slim_state=slim_state, tracked=lambda: timeline_tracked(ctx, cache), settings=settings)

        task = asyncio.create_task(start())
    yield
    if task:
        task.cancel()


KEY_TIMELINE = web.AppKey("timeline", dict)     # {"rec": the running Recorder}


def _recording(request):
    rec = (app_state(request).get(KEY_TIMELINE) or {}).get("rec")
    return rec if rec is not None and rec.day else None


def cmd_before(request, src, name, service, data, user=None) -> None:
    """📜 Protokoll: the recorder hears of a command of the add-on before it goes out (src: page, heat, sensor, flow, scene, garden, guard;
    name: the rule, routine or scene; user: who tapped), so a device that changes before Home Assistant answers is the add-on's"""
    rec = _recording(request)
    if rec is not None and isinstance(data, dict):
        rec.who.own(data.get("entity_id"), service, data, src, name or user, time.time())


def cmd_log(request, src, name, domain, service, data, ok, err=None, user=None) -> None:
    """📜 Protokoll: the command, with Home Assistant's answer, goes into the day file of the recording (devlog.command). Nothing while
    the recording is off (🛡 Sicherheit)."""
    rec = _recording(request)
    if rec is not None:
        rec.command(time.time(), dl.command(src, name, domain, service, data, ok, err, user))


# ---------- entities renamed in Home Assistant: the plans follow (renames.py) ----------
KEY_RENAMES = web.AppKey("renames", dict)       # {"history": {old: [new, when]}, "current": set of entity ids} for put_layout, "side": set of ids get_areas leaves out, "parts": {id: its thermostat}, "battery": {id: the battery entity of its device}, "plat": {thermostat: its integration}


def apply_renames(app, ids: dict, names: dict) -> dict:
    """New entity ids (and Home Assistant's new names of devices not named by hand) into every house, the settings and users.json."""
    ctx = _AppCtx(app)
    houses, revs = [], {}
    for h in houses_index(ctx):
        p = house_file(ctx, h["id"])
        data = read_json(p, None)
        if isinstance(data, dict) and rn.rewrite(data, ids, names):
            before = layout_rev(p)
            write_json_atomic(p, data)
            houses.append(h["id"])
            revs[h["id"]] = [before, layout_rev(p)]     # an open view does the same rewrite and takes the new tag (#403)
    stored = read_json(settings_path(ctx), None)
    settings = isinstance(stored, dict) and bool(ids) and rn.rewrite(stored, ids) > 0
    if settings:
        backup_settings(ctx)                       # the previous state stays recoverable
        write_json_atomic(settings_path(ctx), stored)
    users = read_json(users_file(ctx), None)
    if isinstance(users, dict) and ids and rn.rewrite(users, ids):
        try:
            write_json_atomic(users_file(ctx), users)
        except OSError:
            log.warning("could not write %s", users_file(ctx))
    return {"houses": houses, "revs": revs, "settings": bool(settings)}


async def rename_watcher(app):
    """Background task: follows entities renamed in Home Assistant (also with no browser open). Only with Home Assistant (a token)."""
    app[KEY_RENAMES] = {}
    task = None
    if SUPERVISOR_TOKEN:
        path = app[KEY_DATA] / "renames.json"

        def keep(state):
            app[KEY_RENAMES].update(history=state.get("history") or {}, current=set(state.get("current") or ()),
                                    side=set(state.get("side") or ()),      # kept off the area lists (#368)
                                    parts=dict(state.get("parts") or {}),   # the entities of a thermostat's device (#370)
                                    battery=dict(state.get("battery") or {}),   # the battery entity of each entity's device (#376)
                                    signal=dict(state.get("signal") or {}),     # 📡 the radio signal entity of each entity's device (5.17.0)
                                    signalOff=list(state.get("signalOff") or []),   # 📡 signal entities switched off in Home Assistant
                                    signalOffOf=dict(state.get("signalOffOf") or {}),   # 📡 the switched-off signal of each entity's device (5.28.2)
                                    plat=dict(state.get("plat") or {}))         # the integration of each thermostat (🌡 Raumfühler, #573)
            if "matter" in app[KEY_RENAMES]:                 # 📡 the registry changed (a new device): ask the Matter map again (5.28.3)
                app[KEY_RENAMES]["matter"]["at"] = float("-inf")

        def load():
            state = read_json(path, {})
            state = state if isinstance(state, dict) else {}
            keep(state)
            return state

        def save(state):
            keep(state)
            write_json_atomic(path, state)

        async def apply(ids, names):
            done = apply_renames(app, ids, names)      # in the loop like put_layout, so a save of a browser cannot slip in between
            log.info("Renamed in Home Assistant: %s; new names: %s; houses updated: %s%s",
                     ", ".join(f"{a} -> {b}" for a, b in ids.items()) or "-", ", ".join(f"{e}: {n[1]}" for e, n in names.items()) or "-",
                     ", ".join(done["houses"]) or "-", " (and the settings)" if done["settings"] else "")
            await app[KEY_LIVE].broadcast({"type": "renamed", "ids": ids, "names": names, "settings": done["settings"], "revs": done["revs"]})

        async def start():
            await asyncio.sleep(5)
            await rn.run_watch(connect=_HaSocket, load=load, save=save, apply=apply)

        task = asyncio.create_task(start())
    yield
    if task:
        task.cancel()


# ---------- the energy dashboard of Home Assistant (#407): what it knows, to take over in the power editor ----------
def energy_stat_ids(prefs) -> set:
    """Every entity the energy preferences name (stat_energy_from, stat_rate, stat_soc ... in every source, also in the older nested
    form flow_from / flow_to / power / power_config); statistics of other kinds ("domain:name") are left out."""
    out = set()

    def walk(v):
        if isinstance(v, dict):
            for k, x in v.items():
                if k.startswith("stat_") and isinstance(x, str) and re.match(r"^[a-z_]+\.[^\s:]+$", x):
                    out.add(x)
                else:
                    walk(x)
        elif isinstance(v, list):
            for x in v:
                walk(x)
    walk(prefs)
    return out


def energy_siblings(prefs, registry: list, devices=None) -> dict:
    """{entity of the preferences: the other sensors of the same device}: an energy meter (kWh) usually has its power sensor (W) next
    to it, which the power editor needs. A device split into parts (Home Assistant 2026.11, devices: the device registry list, #675):
    those of the meter's own part first, then the rest of the whole device."""
    d = hadevices.Devices(registry, devices)

    def sensors(ids, e):
        return sorted(x for x in ids if x != e and x.startswith("sensor."))
    return {e: [*sensors(d.own(e), e), *sensors(set(d.whole(e)) - set(d.own(e)), e)] for e in sorted(energy_stat_ids(prefs)) if e in d.device_of}


def energy_plugs(devices, registry: list, device_list=None) -> dict:
    """🔌 Stromfresser: {statistic of a device of the energy dashboard: the switch on the same device} (a smart plug counts its energy and
    switches); a device without a switch is left out"""
    d = hadevices.Devices(registry, device_list)
    out = {}
    for x in devices or []:
        sid = x.get("id") if isinstance(x, dict) else None
        hits = d.near(sid, lambda e: e.startswith("switch.")) if isinstance(sid, str) else []
        if hits:
            out[sid] = hits[0]
    return out


async def get_energy_prefs(request):
    """The energy dashboard's settings and, for every sensor in them, the other sensors of its device (editors only). prefs is null
    while the energy dashboard is not set up."""
    if not await can_edit(request):
        return forbidden()
    if not SUPERVISOR_TOKEN:
        return web.json_response({"error": "no Home Assistant (standalone mode)"}, status=503)
    try:
        async with _HaSocket() as ws:
            more = []
            try:
                prefs = await rn.ask(ws, 1, {"type": "energy/get_prefs"}, more)
            except LookupError:
                prefs = None                                     # "not_found": the energy dashboard is not set up yet
            registry = await rn.ask(ws, 2, {"type": "config/entity_registry/list"}, more) if prefs else []
            devices = await rn.device_list(ws, 3, more) if prefs else []
    except (OSError, RuntimeError, ConnectionError, asyncio.TimeoutError, aiohttp.ClientError, LookupError) as err:
        return web.json_response({"error": f"Home Assistant not reachable: {err}"}, status=502)
    return web.json_response({"prefs": prefs, "siblings": energy_siblings(prefs, registry, devices) if prefs else {}})


# ---------- the pages of the tab bar (#481, pages.py): ⚡ Energie (meters and statistics) and ☀ Heute (forecast, calendars) ----------
KEY_PAGES = web.AppKey("pages", dict)          # short-lived answers of Home Assistant (forecasts, calendar days): key -> (time, answer)
HA_DOWN = (OSError, RuntimeError, ConnectionError, asyncio.TimeoutError, aiohttp.ClientError, LookupError, ValueError)


def pages_cached(request, key, ttl):
    hit = request.app[KEY_PAGES].get(key)
    return hit[1] if hit and time.time() - hit[0] < ttl else None


def pages_keep(request, key, answer):
    cache = request.app[KEY_PAGES]
    if len(cache) > 200:                        # a long-running add-on: forget the old ones
        cache.clear()
    cache[key] = (time.time(), answer)
    return answer


async def get_energy_counters(request):
    """The kWh counters of the power editor's sensors (?from=&to=&solar=&batIn=&batOut=, counters.py): "⤵ Von oben übernehmen" of the
    meters of the page ⚡ Energie (#501). Editors only."""
    if not await can_edit(request):
        return forbidden()
    sources = counters.clean_sources(request.query)
    if not sources:
        return web.json_response({"error": "no power sensors"}, status=400)
    if not SUPERVISOR_TOKEN:
        return web.json_response({"found": {}})
    try:
        states = {x["entity_id"]: x for x in await ha_states() if isinstance(x, dict) and isinstance(x.get("entity_id"), str)}
        async with _HaSocket() as ws:
            registry = await rn.ask(ws, 1, {"type": "config/entity_registry/list"}, [])
            devices = await rn.device_list(ws, 2, [])                 # the parts of a device (Home Assistant 2026.11, #675)
    except HA_DOWN as err:
        return web.json_response({"error": f"Home Assistant not reachable: {err}"}, status=502)
    return web.json_response({"found": counters.find_counters(sources, states, registry if isinstance(registry, list) else [], devices)})


async def make_energy_counter(request):
    """"＋ Zähler anlegen": Home Assistant's "Integral" helper made from a power sensor ({"source": "sensor.…"}), W -> kWh, through its
    config flow; -> {"entity_id", "name"}. Editors only."""
    if not await can_edit(request):
        return forbidden()
    try:
        body = await request.json()
    except ValueError:
        return web.json_response({"error": "invalid JSON"}, status=400)
    source = body.get("source") if isinstance(body, dict) else None
    if not isinstance(source, str) or not counters.SENSOR.match(source):
        return web.json_response({"error": "source: a sensor"}, status=400)
    if not SUPERVISOR_TOKEN:
        return web.json_response({"error": "no Home Assistant (standalone mode)"}, status=503)
    try:
        st = next((x for x in await ha_states() if isinstance(x, dict) and x.get("entity_id") == source), None)
        if not st or (st.get("attributes") or {}).get("unit_of_measurement") not in counters.POWER_UNITS:
            return web.json_response({"error": "not a power sensor (W, kW)"}, status=400)
        name = counters.helper_name(hanames.name(st, source))
        async with aiohttp.ClientSession() as s:
            async with s.post(f"{HA_API}/config/config_entries/flow", headers=ha_headers(), json={"handler": "integration", "show_advanced_options": False}) as r:
                flow = await r.json() if r.status == 200 else {}
            if flow.get("type") != "form" or not isinstance(flow.get("flow_id"), str):
                return web.json_response({"error": "Home Assistant did not start the helper"}, status=502)
            async with s.post(f"{HA_API}/config/config_entries/flow/{flow['flow_id']}", headers=ha_headers(), json=counters.helper_input(source, name)) as r:
                done = await r.json() if r.status == 200 else {}
        if done.get("type") != "create_entry":
            return web.json_response({"error": "Home Assistant did not make the helper", "errors": done.get("errors")}, status=502)
        entry = (done.get("result") or {}).get("entry_id")
        for _ in range(10):                                  # the sensor of the new helper: in the entity registry by its config entry
            async with _HaSocket() as ws:
                registry = await rn.ask(ws, 1, {"type": "config/entity_registry/list"}, [])
            eid = next((x.get("entity_id") for x in registry if isinstance(x, dict) and entry and x.get("config_entry_id") == entry), None)
            if eid:
                return web.json_response({"entity_id": eid, "name": name})
            await asyncio.sleep(0.5)
    except HA_DOWN as err:
        return web.json_response({"error": f"Home Assistant not reachable: {err}"}, status=502)
    return web.json_response({"error": "the new helper has no sensor yet"}, status=502)


async def get_energy_meters(request):
    """The meters of Home Assistant's energy dashboard by kind, its devices and fixed prices (the page ⚡ Energie; anybody who may
    see the energy)."""
    if "energy" in user_locks(request):
        return web.json_response({"error": "the energy is locked for this user"}, status=403)
    if not SUPERVISOR_TOKEN:
        return web.json_response({"error": "no Home Assistant (standalone mode)"}, status=503)
    try:
        async with _HaSocket() as ws:
            more = []
            try:
                prefs = await rn.ask(ws, 1, {"type": "energy/get_prefs"}, more)
            except LookupError:
                prefs = None                                     # the energy dashboard is not set up
            out = pages.energy_meters(prefs)
            if out["devices"]:                                   # 🔌 Stromfresser: the switch of each device (its plug)
                try:
                    registry = await rn.ask(ws, 2, {"type": "config/entity_registry/list"}, more)
                    devices = await rn.device_list(ws, 3, more)
                except LookupError:
                    registry, devices = [], []
                out["plugs"] = energy_plugs(out["devices"], registry, devices)
    except HA_DOWN as err:
        return web.json_response({"error": f"Home Assistant not reachable: {err}"}, status=502)
    return web.json_response(out)


async def post_energy_stats(request):
    """How much each meter counted per hour / day / week / month of a span (Home Assistant's long-term statistics, kWh and m³; a power
    sensor's mean as kWh, #503)."""
    if "energy" in user_locks(request):
        return web.json_response({"error": "the energy is locked for this user"}, status=403)
    if not SUPERVISOR_TOKEN:
        return web.json_response({"error": "no Home Assistant (standalone mode)"}, status=503)
    try:
        body = await request.json()
    except ValueError:
        return web.json_response({"error": "invalid JSON"}, status=400)
    q, err = pages.clean_stats_request(body)
    if err:
        return web.json_response({"error": err}, status=400)
    try:
        async with _HaSocket() as ws:
            res = await rn.ask(ws, 1, {"type": "recorder/statistics_during_period", "start_time": q["start"], "end_time": q["end"],
                                       "statistic_ids": q["ids"], "period": q["period"], "types": ["change", "mean"],
                                       "units": {"energy": "kWh", "volume": "m³", "power": "kW"}}, [])   # a power sensor as a meter: its mean (#503)
            try:
                meta = await rn.ask(ws, 2, {"type": "recorder/get_statistics_metadata", "statistic_ids": q["ids"]}, [])
            except LookupError:
                meta = []
    except HA_DOWN as err:
        return web.json_response({"error": f"Home Assistant not reachable: {err}"}, status=502)
    return web.json_response(pages.slim_stats(res, meta, q["period"]))


async def post_energy_levels(request):
    """The charge of batteries (%) through a span (#515, the card "🔋 Ladestand" of ⚡ Energie): Home Assistant's statistics (mean, min,
    max per 5 minutes, hour or day); a sensor without statistics (no state_class) from its history, when the span is a week or less.
    Kept 2 minutes."""
    if "energy" in user_locks(request):
        return web.json_response({"error": "the energy is locked for this user"}, status=403)
    if not SUPERVISOR_TOKEN:
        return web.json_response({"error": "no Home Assistant (standalone mode)"}, status=503)
    try:
        body = await request.json()
    except ValueError:
        return web.json_response({"error": "invalid JSON"}, status=400)
    q, err = pages.clean_levels_request(body)
    if err:
        return web.json_response({"error": err}, status=400)
    key = ("levels", tuple(q["ids"]), q["start"], q["end"], q["period"])
    hit = pages_cached(request, key, 120)
    if hit is not None:
        return web.json_response(hit)
    try:
        async with _HaSocket() as ws:
            res = await rn.ask(ws, 1, {"type": "recorder/statistics_during_period", "start_time": q["start"], "end_time": q["end"],
                                       "statistic_ids": q["ids"], "period": q["period"], "types": ["mean", "min", "max"]}, [])
        stats, hist = pages.slim_levels(res), {}
        missing = [i for i in q["ids"] if i not in stats]
        if missing and q["history"]:
            async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=20)) as s:
                async with s.get(f"{HA_API}/history/period/{q['start']}", headers=ha_headers(),
                                 params={"filter_entity_id": ",".join(missing), "end_time": q["end"], "minimal_response": "", "no_attributes": ""}) as r:
                    hist = pages.slim_level_history(await r.json(), missing) if r.status == 200 else {}
    except HA_DOWN as err:
        return web.json_response({"error": f"Home Assistant not reachable: {err}"}, status=502)
    return web.json_response(pages_keep(request, key, {"stats": stats, "hist": hist}))


async def get_forecast(request):
    """The forecast of a weather entity (daily or hourly), kept for 15 minutes."""
    entity, kind = request.query.get("entity", ""), request.query.get("type", "daily")
    if not pages.WEATHER_ID.match(entity) or kind not in ("daily", "hourly"):
        return web.json_response({"error": "a weather entity and daily or hourly"}, status=400)
    if not SUPERVISOR_TOKEN:
        return web.json_response({"forecast": []})
    key = ("wx", entity, kind)
    hit = pages_cached(request, key, 900)
    if hit is not None:
        return web.json_response(hit)
    try:
        async with aiohttp.ClientSession() as s:
            async with s.post(f"{HA_API}/services/weather/get_forecasts?return_response", headers=ha_headers(),
                              json={"entity_id": entity, "type": kind}) as r:
                if r.status != 200:
                    return web.json_response({"error": f"HA answered {r.status}", "forecast": []}, status=502)
                data = await r.json()
    except HA_DOWN as err:
        return web.json_response({"error": f"Home Assistant not reachable: {err}", "forecast": []}, status=502)
    return web.json_response(pages_keep(request, key, {"forecast": pages.slim_forecast(data, entity)}))


async def ha_calendars() -> list:
    """[{"entity_id", "name"}] of Home Assistant's calendars"""
    async with aiohttp.ClientSession() as s:
        async with s.get(f"{HA_API}/calendars", headers=ha_headers()) as r:
            data = await r.json() if r.status == 200 else []
    return [{"entity_id": c["entity_id"], "name": (c.get("name") or c["entity_id"])[:80]} for c in data if isinstance(c, dict)
            and isinstance(c.get("entity_id"), str) and pages.CALENDAR_ID.match(c["entity_id"])][:50]


async def get_calendars(request):
    """Home Assistant's calendars, for choosing those of the page ☀ Heute."""
    if not SUPERVISOR_TOKEN:
        return web.json_response([])
    try:
        return web.json_response(await ha_calendars())
    except HA_DOWN as err:
        return web.json_response({"error": f"Home Assistant not reachable: {err}"}, status=502)


async def get_agenda(request):
    """The events of the chosen calendars (all when none is chosen) and of the waste calendar between start and end (?start=&end=,
    at most 14 days), kept for 5 minutes."""
    win = pages.agenda_window(request.query.get("start"), request.query.get("end"))
    if not win:
        return web.json_response({"error": "start and end: dates with a time zone, at most 14 days apart"}, status=400)
    st = validate_settings(read_settings(request))
    if not SUPERVISOR_TOKEN:
        return web.json_response({"events": [], "waste": st["wasteCalendar"]})
    try:
        ids = st["agendaCalendars"] or [c["entity_id"] for c in await ha_calendars()]
        if st["wasteCalendar"] and st["wasteCalendar"] not in ids:
            ids = ids + [st["wasteCalendar"]]
        key = ("agenda", win, tuple(ids))
        hit = pages_cached(request, key, 300)
        if hit is None:
            events = []
            async with aiohttp.ClientSession() as s:
                for cal in ids[:21]:
                    async with s.get(f"{HA_API}/calendars/{cal}", headers=ha_headers(), params={"start": win[0], "end": win[1]}) as r:
                        if r.status == 200:
                            events += pages.slim_events(await r.json(), cal)
            hit = pages_keep(request, key, events)
    except HA_DOWN as err:
        return web.json_response({"error": f"Home Assistant not reachable: {err}", "events": []}, status=502)
    return web.json_response({"events": hit, "waste": st["wasteCalendar"]})


MAX_CARD_CALENDARS = 10


async def get_calendar_events(request):
    """The events of the calendars of a calendar card (#495, ?ids=calendar.a,calendar.b&start=&end=, at most 10 calendars and 42 days: a
    month), kept for 5 minutes (a new event made through the card forgets them, call_service)."""
    win = pages.agenda_window(request.query.get("start"), request.query.get("end"), 42)
    ids = pages.clean_calendars(request.query.get("ids", "").split(","))[:MAX_CARD_CALENDARS]
    if not win or not ids:
        return web.json_response({"error": "ids: calendars; start and end: dates with a time zone, at most 42 days apart"}, status=400)
    if not SUPERVISOR_TOKEN:
        return web.json_response({"events": []})
    key = ("calendar", win, tuple(ids))
    hit = pages_cached(request, key, 300)
    if hit is None:
        events, failed = [], []
        try:
            async with aiohttp.ClientSession() as s:
                for cal in ids:
                    async with s.get(f"{HA_API}/calendars/{cal}", headers=ha_headers(), params={"start": win[0], "end": win[1]}) as r:
                        if r.status == 200:
                            events += pages.slim_events(await r.json(), cal, 150)
                        else:
                            failed.append(cal)
        except HA_DOWN as err:
            return web.json_response({"error": f"Home Assistant not reachable: {err}", "events": []}, status=502)
        hit = pages_keep(request, key, {"events": events, "failed": failed})
    return web.json_response(hit)


# ---------- the card "Verlauf" of a page (#484, boards.py): the history of one entity ----------
HISTORY_HOURS = (6, 24, 168, 720)


async def get_history(request):
    """The numbers of one entity over the last hours (?entity=&hours=6|24|168|720) for a card "Verlauf", kept 2 minutes."""
    entity, hours = request.query.get("entity", ""), request.query.get("hours", "24")
    if not boards.ENTITY.match(entity) or not hours.isdigit() or int(hours) not in HISTORY_HOURS:
        return web.json_response({"error": "an entity and hours 6, 24, 168 or 720"}, status=400)
    if not SUPERVISOR_TOKEN:
        return web.json_response({"points": []})
    key = ("history", entity, int(hours))
    hit = pages_cached(request, key, 120)
    if hit is not None:
        return web.json_response(hit)
    start = (datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(hours=int(hours))).isoformat()
    try:
        async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=20)) as s:
            async with s.get(f"{HA_API}/history/period/{start}", headers=ha_headers(),
                             params={"filter_entity_id": entity, "minimal_response": "", "no_attributes": "", "significant_changes_only": ""}) as r:
                if r.status != 200:
                    return web.json_response({"error": f"HA answered {r.status}", "points": []}, status=502)
                data = await r.json()
    except HA_DOWN as err:
        return web.json_response({"error": f"Home Assistant not reachable: {err}", "points": []}, status=502)
    return web.json_response(pages_keep(request, key, {"points": boards.slim_history(data, entity)}))


# ---------- 👨‍👩‍👧 Familie (#483, pages.py): the people with their phone's battery, their pictures, the pinboard ----------
MAX_PICTURE_BYTES = 2 * 1024 * 1024


async def ha_states() -> list:
    async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=10)) as s:
        async with s.get(f"{HA_API}/states", headers=ha_headers()) as r:
            data = await r.json() if r.status == 200 else []
    return data if isinstance(data, list) else []


async def get_family(request):
    """Home Assistant's people: where, since when, a picture or not, the battery of the phone (kept for a minute)."""
    if not SUPERVISOR_TOKEN:
        return web.json_response({"people": []})
    hit = pages_cached(request, ("family",), 60)
    if hit is not None:
        return web.json_response(hit)
    try:
        states = await ha_states()
        registry = []
        if any(isinstance(x, dict) and str(x.get("entity_id", "")).startswith("person.") for x in states):
            async with _HaSocket() as ws:                     # the phone's battery: a sensor of the device of the person's tracker
                registry = await rn.ask(ws, 1, {"type": "config/entity_registry/list"}, [])
    except HA_DOWN as err:
        return web.json_response({"error": f"Home Assistant not reachable: {err}", "people": []}, status=502)
    return web.json_response(pages_keep(request, ("family",), {"people": pages.family(states, registry)}))


async def get_family_picture(request):
    """The picture of a person (its entity_picture in Home Assistant: an uploaded one or one of its www folder), never from elsewhere."""
    entity = request.match_info["entity"]
    if not pages.PERSON_ID.match(entity):
        return web.json_response({"error": "not a person"}, status=400)
    if not SUPERVISOR_TOKEN:
        return web.json_response({"error": "no supervisor token"}, status=503)
    base = HA_API[:-4] if HA_API.endswith("/api") else HA_API
    try:
        async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=10)) as s:
            async with s.get(f"{HA_API}/states/{entity}", headers=ha_headers()) as r:
                path = pages.person_picture(await r.json()) if r.status == 200 else None
            if not path:
                return web.json_response({"error": "no picture"}, status=404)
            async with s.get(base.rstrip("/") + path, headers=ha_headers()) as r:
                ctype = (r.headers.get("Content-Type") or "").split(";")[0].strip().lower()
                body = await read_all(r, MAX_PICTURE_BYTES) if r.status == 200 else None
    except (aiohttp.ClientError, asyncio.TimeoutError, ValueError):
        return web.json_response({"error": "Home Assistant not reachable"}, status=502)
    if ctype not in CAMERA_TYPES or body is None:
        return web.json_response({"error": "unexpected answer"}, status=502)
    return web.Response(body=body, content_type=ctype, headers={"Cache-Control": "private, max-age=3600", "X-Content-Type-Options": "nosniff"})


def pinboard_path(request) -> Path:
    return data_dir(request) / "pinboard.json"


def read_notes(request) -> list:
    stored = read_json(pinboard_path(request), {})
    return pages.clean_notes(stored.get("notes") if isinstance(stored, dict) else [])


def pinboard_answer(request, notes, **more):
    """the notes and whether a note can also go to the phones (the channel of "Benachrichtigung bei Alarm" is set up)"""
    return web.json_response({"notes": notes, "canSend": an.ready(notify_cfg(request)) is None, **more})


async def get_pinboard(request):
    """The notes of the pinboard, the same for everybody (newest first)."""
    return pinboard_answer(request, read_notes(request))


async def post_pinboard(request):
    """A new note ({"text", "color", "send"}): with the name of who wrote it; "send": also as a message to the phones."""
    try:
        body = await request.json()
    except ValueError:
        return web.json_response({"error": "invalid JSON"}, status=400)
    by = current_user(request)["display"]
    note, err = pages.new_note(body, by, datetime.datetime.now(datetime.timezone.utc), secrets.token_hex(8))
    if err:
        return web.json_response({"error": err}, status=400)
    notes = pages.add_note(read_notes(request), note)
    write_json_atomic(pinboard_path(request), {"notes": notes})
    sent, why = None, None
    if body.get("send") is True:
        cfg = notify_cfg(request)
        sent, why = await send_notify(cfg, f"📌 {note['by'] or '3D Floorplan'}: {note['text']}") if an.ready(cfg) is None else (False, "not set up")
    return pinboard_answer(request, notes, sent=sent, **({"error": why} if why else {}))


async def delete_pinboard(request):
    """A note taken off (anybody may, like on a real pinboard at home)."""
    nid = request.match_info["id"]
    notes = read_notes(request)
    left = [n for n in notes if n["id"] != nid]
    if len(left) != len(notes):
        write_json_atomic(pinboard_path(request), {"notes": left})
    return pinboard_answer(request, left)


# ---------- 🎵 Musik & TV (#490): the picture of a player ----------
async def get_media_picture(request):
    """The picture of what a player plays (Home Assistant's media proxy of that player), never anything else."""
    entity = request.match_info["entity"]
    if not controls.PLAYER.match(entity):
        return web.json_response({"error": "not a media player"}, status=400)
    if not SUPERVISOR_TOKEN:
        return web.json_response({"error": "no supervisor token"}, status=503)
    base = HA_API[:-4] if HA_API.endswith("/api") else HA_API
    try:
        async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=10)) as s:
            async with s.get(f"{HA_API}/states/{entity}", headers=ha_headers()) as r:
                path = pages.media_picture(await r.json()) if r.status == 200 else None
            if not path:
                return web.json_response({"error": "no picture"}, status=404)
            async with s.get(base.rstrip("/") + path, headers=ha_headers()) as r:
                ctype = (r.headers.get("Content-Type") or "").split(";")[0].strip().lower()
                body = await read_all(r, MAX_PICTURE_BYTES) if r.status == 200 else None
    except (aiohttp.ClientError, asyncio.TimeoutError, ValueError):
        return web.json_response({"error": "Home Assistant not reachable"}, status=502)
    if ctype not in CAMERA_TYPES or body is None:
        return web.json_response({"error": "unexpected answer"}, status=502)
    return web.Response(body=body, content_type=ctype, headers={"Cache-Control": "private, max-age=86400", "X-Content-Type-Options": "nosniff"})


# ---------- 🧺 Haushalt (#490, household.py): the machines, "✓ Ausgeräumt" for everybody, the shopping list ----------
def household_path(request) -> Path:
    return data_dir(request) / "household.json"


async def household_answer(request) -> dict:
    """the machines found and what each does now (kept half a minute; the power sensors' last 24 hours from Home Assistant's history)"""
    hit = pages_cached(request, ("household",), 30)
    if hit is not None:
        return hit
    states = await ha_states()
    found = hh.find_appliances(states, read_settings(request).get("appliances"))
    power = sorted({r["power"] for r in found.values() if r.get("power")})
    history = {}
    if power:
        start = (datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(hours=24)).isoformat()
        async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=20)) as s:
            async with s.get(f"{HA_API}/history/period/{start}", headers=ha_headers(),
                             params={"filter_entity_id": ",".join(power), "minimal_response": "", "no_attributes": ""}) as r:
                history = hh.history_points(await r.json()) if r.status == 200 else {}
    stored = read_json(household_path(request), {})
    acks = hh.clean_acks(stored.get("acks") if isinstance(stored, dict) else None)
    by_id = {st["entity_id"]: st for st in states if isinstance(st, dict) and isinstance(st.get("entity_id"), str)}
    now = time.time()
    return pages_keep(request, ("household",), {"appliances": [hh.appliance(k, found[k], by_id, history, acks.get(k), now) for k in hh.KINDS if k in found]})


def tell_ready(cfg) -> bool:
    """a message can go out: the way of ⚙ → Warnungen & Alarm is set up (also while "Nachricht bei Alarm senden" is off)"""
    return an.ready({**cfg, "on": True}) is None


def household_store(request) -> dict:
    """household.json: {"acks" (✓ Ausgeräumt), "tell" (🔔 who wants to be told, #531), "told" (the run told about last)}"""
    stored = read_json(household_path(request), {})
    stored = stored if isinstance(stored, dict) else {}
    return {"acks": hh.clean_acks(stored.get("acks")), "tell": hh.clean_tell(stored.get("tell"), time.time()), "told": hh.clean_told(stored.get("told"))}


async def household_tell(request, answer=None) -> None:
    """🔔 "Sag mir Bescheid" (#531): a message for every machine that is done and was asked for (or with "always" on). Runs every minute
    (household_teller) and after each look at the page; nothing without a set-up message channel."""
    if beta_paused(request):                              # the beta while the normal add-on runs: that one tells
        return
    store = household_store(request)
    always = validate_settings(read_settings(request)).get("householdTell")
    cfg = notify_cfg(request)
    if not (store["tell"] or always) or not tell_ready(cfg):
        return
    apps = (answer or await household_answer(request)).get("appliances")
    kinds, tell, told = hh.due_tells(apps, store["tell"], store["told"], bool(always), time.time())
    if tell == store["tell"] and told == store["told"]:
        return
    write_json_atomic(household_path(request), {**store, "tell": tell, "told": told})
    for kind in kinds:
        await send_notify(cfg, hh.tell_text(kind, notify_lang(request)))


async def get_household(request):
    if not SUPERVISOR_TOKEN:
        return web.json_response({"appliances": [], "tell": {}, "canTell": False})
    try:
        answer = await household_answer(request)
    except HA_DOWN as err:
        return web.json_response({"error": f"Home Assistant not reachable: {err}", "appliances": []}, status=502)
    try:
        await household_tell(request, answer)
    except Exception:  # noqa: BLE001 - the page shows the machines anyway; the minute's check tries again
        log.exception("household: telling failed")
    return web.json_response({**answer, "tell": {k: True for k in household_store(request)["tell"]}, "canTell": tell_ready(notify_cfg(request))})


async def post_household_tell(request):
    """🔔 "Sag mir Bescheid" for one machine, or not any more ({"kind", "on"}); anybody may, like "✓ Ausgeräumt" (#531)"""
    try:
        body = await request.json()
    except ValueError:
        body = {}
    kind = body.get("kind") if isinstance(body, dict) else None
    if kind not in hh.KINDS:
        return web.json_response({"error": "washer, dryer or dishwasher"}, status=400)
    store = household_store(request)
    tell = {k: v for k, v in store["tell"].items() if k != kind}
    if body.get("on") is not False:
        tell[kind] = {"at": time.time(), "by": current_user(request)["name"][:80]}
    write_json_atomic(household_path(request), {**store, "tell": tell})
    return await get_household(request)


# ---------- 🌱 the garden (#533, garden.py): "💧 10 min gießen" opens a zone, the add-on closes it again when the time is up ----------
def garden_path(request) -> Path:
    return data_dir(request) / "garden.json"


async def ha_service(domain: str, service: str, entity: str, request=None) -> bool:
    """one service of Home Assistant for one entity (the add-on itself: the garden's timers; request: kept in 📜 Protokoll)"""
    if request is not None:
        cmd_before(request, "garden", None, service, {"entity_id": entity})
    async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=15)) as s:
        async with s.post(f"{HA_API}/services/{domain}/{service}", headers=ha_headers(), json={"entity_id": entity}) as r:
            ok = r.status == 200
    if request is not None:
        cmd_log(request, "garden", None, domain, service, {"entity_id": entity}, ok, None if ok else str(r.status))
    return ok


async def garden_close_due(request) -> None:
    """close every zone whose time is up and forget its timer (a zone that does not answer is tried again next time)"""
    stored = read_json(garden_path(request), {})
    timers = gn.clean_timers(stored.get("timers") if isinstance(stored, dict) else None, time.time())
    left = dict(timers)
    for e in gn.due(timers, time.time()):
        try:
            if await ha_service(*gn.service(e, False), e, request):
                left.pop(e, None)
        except HA_DOWN:
            pass
    if left != timers:
        write_json_atomic(garden_path(request), {"timers": left})


def garden_timers(request) -> dict:
    """{zone: until in ms} for the page"""
    stored = read_json(garden_path(request), {})
    return {k: v * 1000 for k, v in gn.clean_timers(stored.get("timers") if isinstance(stored, dict) else None, time.time()).items()}


async def get_garden(request):
    return web.json_response({"timers": garden_timers(request)})


async def post_garden_water(request):
    """{"entity", "minutes"}: open a watering zone for that long; {"entity", "stop": true}: close it now. Only zones of the garden; not for
    a user locked out of switching."""
    if not SUPERVISOR_TOKEN:
        return web.json_response({"error": "no supervisor token"}, status=503)
    if "control" in user_locks(request) or only_look(request, "switch"):
        return web.json_response({"error": "switching is locked for this user"}, status=403)
    try:
        body = await request.json()
    except ValueError:
        body = None
    try:
        zones = gn.find_zones(await ha_states(), validate_settings(read_settings(request))["garden"]["zones"])
    except HA_DOWN as err:
        return web.json_response({"error": f"Home Assistant not reachable: {err}"}, status=502)
    entity, minutes, err = gn.water_request(body, zones)
    if err:
        return web.json_response({"error": err}, status=400)
    try:
        ok = await ha_service(*gn.service(entity, minutes > 0), entity, request)
    except HA_DOWN as err:
        return web.json_response({"error": f"Home Assistant not reachable: {err}"}, status=502)
    stored = read_json(garden_path(request), {})
    timers = gn.clean_timers(stored.get("timers") if isinstance(stored, dict) else None, time.time())
    if ok:
        if minutes:
            timers[entity] = time.time() + minutes * 60
        else:
            timers.pop(entity, None)
        write_json_atomic(garden_path(request), {"timers": timers})
    return web.json_response({"ok": ok, "timers": garden_timers(request)}, status=200 if ok else 502)


async def garden_timer(app):
    """Background task: closes the zones whose time is up (#533), also those left open by a restart (only with Home Assistant)."""
    task = None
    if SUPERVISOR_TOKEN:
        ctx = _AppCtx(app)

        async def loop():
            while True:
                try:
                    await garden_close_due(ctx)
                except Exception:  # noqa: BLE001 - Home Assistant away: next time again
                    pass
                await asyncio.sleep(20)

        task = asyncio.create_task(loop())
    yield
    if task:
        task.cancel()


# ---------- 📊 Monatsbericht (5.26.0, monthreport.py): heating and power of the month before, per room, as a message ----------
def month_report_path(request) -> Path:
    return data_dir(request) / "monthreport.json"            # {last: 'YYYY-MM'}: the month already sent


async def month_report_make(request, back: int = 1):
    """(report, houses) of the month `back` months ago from Home Assistant's statistics and history (monthreport.py says how)"""
    tz = await ha_time_zone()
    now = datetime.datetime.now(tz) if tz else datetime.datetime.now().astimezone()
    key, start, end = mr.month_span(now, back)
    ly0, ly1 = start.replace(year=start.year - 1), end.replace(year=end.year - 1)
    houses = [(h["id"], read_json(house_file(request, h["id"]), {})) for h in houses_index(request)]
    rooms = rm.rooms_of(houses, await rules_areas(request.app))
    climates = sorted({c for r in rooms for c in r["climates"]})
    async with _HaSocket() as ws:
        more = []

        async def ask(i, cmd, empty):
            try:
                return await rn.ask(ws, i, cmd, more)
            except LookupError:                                  # not set up, an older Home Assistant: that part stays empty
                return empty
        em = pages.energy_meters(await ask(1, {"type": "energy/get_prefs"}, None))
        grid, gas, devs = em["meters"]["from"], em["meters"]["gas"], [x["id"] for x in em["devices"]]

        async def stats(i, a, b, ids):
            if not ids:
                return {}
            return await ask(i, {"type": "recorder/statistics_during_period", "start_time": a.isoformat(), "end_time": b.isoformat(),
                                 "statistic_ids": ids, "period": "month", "types": ["change"], "units": {"energy": "kWh"}}, {})
        now_s = await stats(2, start, end, list(dict.fromkeys(grid + gas + devs)))
        ly_s = await stats(3, ly0, ly1, list(dict.fromkeys(grid + gas)))
        meta = await ask(4, {"type": "recorder/get_statistics_metadata", "statistic_ids": gas}, []) if gas else []
        registry = await ask(5, {"type": "config/entity_registry/list"}, []) if devs else []
        devices = await rn.device_list(ws, 6, more) if devs else []
        hist = await ask(7, {"type": "history/history_during_period", "start_time": start.isoformat(), "end_time": end.isoformat(),
                             "entity_ids": climates, "minimal_response": False, "no_attributes": False,
                             "significant_changes_only": False}, {}) if climates and gas else {}
    end_ts = min(end.timestamp(), time.time())
    use = {c: mr.climate_use((hist or {}).get(c), end_ts) for c in climates}
    idx, d, room_kwh = rm.room_index(rooms), hadevices.Devices(registry, devices), {}
    for sid in devs:
        v = mr.stat_sum(now_s, [sid])
        room = idx.get(sid) or next((idx[e] for e in d.whole(sid) if e in idx), None)
        if v is not None and room:
            room_kwh[room] = room_kwh.get(room, 0.0) + v
    unit = next((m.get("statistics_unit_of_measurement") for m in meta or [] if isinstance(m, dict)), None)
    totals = {"power": mr.stat_sum(now_s, grid), "gas": mr.stat_sum(now_s, gas), "power_ly": mr.stat_sum(ly_s, grid),
              "gas_ly": mr.stat_sum(ly_s, gas), "gasUnit": unit if unit in ("m³", "kWh") else "m³"}
    return mr.build(rooms, use, room_kwh, totals, em["price"], key), houses


async def get_month_report(request):
    """📊 the report of last month (?back=1 … 12), for the preview in the settings; kept 10 minutes"""
    if "energy" in user_locks(request):
        return web.json_response({"error": "the energy is locked for this user"}, status=403)
    if not SUPERVISOR_TOKEN:
        return web.json_response({"error": "no Home Assistant (standalone mode)"}, status=503)
    back = request.query.get("back", "1")
    back = int(back) if back.isdigit() and 1 <= int(back) <= 12 else 1
    hit = pages_cached(request, ("monthreport", back), 600)
    if hit is not None:
        return web.json_response(hit)
    try:
        rep, _houses = await month_report_make(request, back)
    except HA_DOWN as err:
        return web.json_response({"error": f"Home Assistant not reachable: {err}"}, status=502)
    lang = notify_lang(request)
    return web.json_response(pages_keep(request, ("monthreport", back), {**rep, "text": mr.text(rep, lang)}))


async def month_report_send(request, preview=False):
    """make last month's report and send it the way the messages are set up (📲 Benachrichtigung): (ok, error)"""
    rep, houses = await month_report_make(request)
    lang = notify_lang(request)
    pics = []
    try:
        pics = [mr.picture(rep, houses, lang)] if rep.get("rooms") else []
    except Exception:  # noqa: BLE001 - no Pillow, a broken plan: the text alone
        pics = []
    return await send_notify(notify_cfg(request), mr.text(rep, lang, preview), pics)


async def post_month_report_send(request):
    """📊 "Jetzt senden": last month's report at once (for who may edit), marked as a preview"""
    if not can_edit(request):
        return web.json_response({"error": "read-only"}, status=403)
    if not SUPERVISOR_TOKEN:
        return web.json_response({"error": "no Home Assistant (standalone mode)"}, status=503)
    try:
        ok, err = await month_report_send(request, preview=True)
    except HA_DOWN as e:
        ok, err = False, f"Home Assistant not reachable: {e}"
    return web.json_response({"ok": ok, "error": err}, status=200 if ok else 502)


async def month_reporter(app):
    """Background task: on the day and hour of the settings the report of the month before, once (only with Home Assistant; nothing while
    the beta pauses)."""
    task = None
    if SUPERVISOR_TOKEN:
        ctx = _AppCtx(app)

        async def loop():
            while True:
                await asyncio.sleep(300)
                try:
                    cfg = mr.clean_cfg(validate_settings(read_settings(ctx)).get("monthReport"))
                    if not cfg["on"] or beta_paused(ctx):
                        continue
                    tz = await ha_time_zone()
                    now = datetime.datetime.now(tz) if tz else datetime.datetime.now().astimezone()
                    key = mr.due(cfg, now, read_json(month_report_path(ctx), {}).get("last", ""))
                    if key:
                        ok, _err = await month_report_send(ctx)
                        if ok:
                            write_json_atomic(month_report_path(ctx), {"last": key})
                except Exception:  # noqa: BLE001 - Home Assistant away or a message that did not go: in five minutes again
                    pass

        task = asyncio.create_task(loop())
    yield
    if task:
        task.cancel()


async def household_teller(app):
    """Background task: 🔔 "Sag mir Bescheid" also while no screen is open (#531), every minute (only with Home Assistant)."""
    task = None
    if SUPERVISOR_TOKEN:
        ctx = _AppCtx(app)

        async def loop():
            while True:
                await asyncio.sleep(60)
                try:
                    await household_tell(ctx)
                except Exception:  # noqa: BLE001 - Home Assistant away or a message that did not go: next minute again
                    pass

        task = asyncio.create_task(loop())
    yield
    if task:
        task.cancel()


async def post_household_ack(request):
    """"✓ Ausgeräumt": the machine was emptied (anybody may, it is kept for every screen)."""
    try:
        body = await request.json()
    except ValueError:
        body = {}
    kind = body.get("kind") if isinstance(body, dict) else None
    if kind not in hh.KINDS:
        return web.json_response({"error": "washer, dryer or dishwasher"}, status=400)
    store = household_store(request)
    write_json_atomic(household_path(request), {**store, "acks": {**store["acks"], kind: time.time()}})
    request.app[KEY_PAGES].pop(("household",), None)
    return await get_household(request)


# ---------- the voice search (#509, voice.py): Home Assistant's Assist turns what was said into text ----------
async def voice_info(request) -> dict:
    """{"assist", "pipeline", "name", "language"}: an Assist pipeline with speech-to-text, asked at most once a minute"""
    hit = pages_cached(request, ("voice",), 60)
    if hit is not None:
        return hit
    async with _HaSocket() as ws:
        res = await rn.ask(ws, 1, {"type": "assist_pipeline/pipeline/list"}, [])
    return pages_keep(request, ("voice",), vc.pipeline_info(res))


async def get_voice(request):
    """Can Home Assistant turn speech into text (for the 🎤 of a browser without its own recognition)? And may this user use the voice
    search at all (the lock "voice")?"""
    locked = "voice" in user_locks(request)
    if not SUPERVISOR_TOKEN or locked:
        return web.json_response({"assist": False, "locked": locked})
    try:
        return web.json_response({**await voice_info(request), "locked": False})
    except HA_DOWN as err:
        return web.json_response({"assist": False, "locked": False, "error": f"Home Assistant not reachable: {err}"})


async def post_voice_stt(request):
    """What was said, as text: the body is 16-bit mono audio at 16 kHz (at most 15 s) -> {"text"}; Home Assistant's Assist does the work."""
    if "voice" in user_locks(request):
        return web.json_response({"error": "locked"}, status=403)
    audio = await request.read()
    if not vc.audio_ok(audio):
        return web.json_response({"error": "16-bit mono audio at 16 kHz, 0.25 to 15 seconds"}, status=400)
    if not SUPERVISOR_TOKEN:
        return web.json_response({"error": "no_assist"}, status=409)
    try:
        info = await voice_info(request)
        if not info["assist"]:
            return web.json_response({"error": "no_assist"}, status=409)
        async with _HaSocket() as ws:
            text = await vc.transcribe(ws, audio, info["pipeline"])
        return web.json_response({"text": text})
    except LookupError as err:
        request.app[KEY_PAGES].pop(("voice",), None)          # the pipeline may have changed: ask again next time
        return web.json_response({"error": str(err)}, status=502)
    except HA_DOWN as err:
        return web.json_response({"error": f"Home Assistant not reachable: {err}"}, status=502)


async def todo_answer(request, wanted=None) -> dict:
    """the to-do lists of Home Assistant and the items of the one shown"""
    lists = hh.todo_lists(await ha_states())
    entity = hh.pick_list(lists, wanted, read_settings(request).get("shoppingList"))
    items = []
    if entity:
        async with _HaSocket() as ws:
            items = hh.slim_items(await rn.ask(ws, 1, {"type": "todo/item/list", "entity_id": entity}, []))
    return {"lists": lists, "entity": entity, "items": items}


async def get_todo(request):
    """The shopping list (or another to-do list of Home Assistant, ?entity=)."""
    if not SUPERVISOR_TOKEN:
        return web.json_response({"lists": [], "entity": "", "items": []})
    try:
        return web.json_response(await todo_answer(request, request.query.get("entity")))
    except HA_DOWN as err:
        return web.json_response({"error": f"Home Assistant not reachable: {err}", "lists": [], "entity": "", "items": []}, status=502)


async def post_todo(request):
    """A change of the list: add an item, tick one off or back, clear the ticked ones (anybody may, like the pinboard)."""
    if not SUPERVISOR_TOKEN:
        return web.json_response({"error": "no supervisor token"}, status=503)
    try:
        body = await request.json()
    except ValueError:
        body = None
    call = hh.todo_call(body)
    if not call:
        return web.json_response({"error": "an entity todo.* and add (item), done / undo (uid) or clear"}, status=400)
    entity, service, data = call
    try:
        async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=10)) as s:
            async with s.post(f"{HA_API}/services/todo/{service}", headers=ha_headers(), json={"entity_id": entity, **data}) as r:
                ok = r.status == 200
        answer = await todo_answer(request, entity)
    except HA_DOWN as err:
        return web.json_response({"error": f"Home Assistant not reachable: {err}"}, status=502)
    return web.json_response({**answer, "ok": ok}, status=200 if ok else 502)


# ---------- a message when something goes off: alarm panel, smoke, gas, CO, water (#414, alarmnotify.py) ----------
CALLMEBOT_URL = os.environ.get("CALLMEBOT_URL", "https://api.callmebot.com/whatsapp.php")
DBF_URL = os.environ.get("DBF_URL", tr.DBF)          # 🚆 the departures of Deutsche Bahn for the card "Zug" (#550; the browser test's stand-in)
CALLMEBOT_TG = os.environ.get("CALLMEBOT_TG", "https://api.callmebot.com")   # Telegram: text.php (users), telegram/group.php (a group, #456)
TELEGRAM_API = os.environ.get("TELEGRAM_API", "https://api.telegram.org")   # 📸 the add-on's own Telegram bot (tgbot.py; the browser test's stand-in)
KEY_NOTIFY = web.AppKey("notify", dict)         # {"cfg": the settings of the messages, "lang": Home Assistant's language}


def notify_path(request) -> Path:
    return data_dir(request) / "notify.json"      # not in the settings: every tablet reads those; the phone number and the key stay here


def app_state(request):
    """the add-on's state for a request: also from the backup's own small app (its upload may be larger, make_app), whose parent has it"""
    return getattr(request, "config_dict", None) or request.app


def notify_cfg(request) -> dict:
    store = app_state(request)[KEY_NOTIFY]
    if "cfg" not in store:
        stored = read_json(notify_path(request), {})
        store["cfg"] = an.clean(stored, stored)
    return store["cfg"]


def notify_lang(request) -> str:
    """the language of the messages: the one picked in the settings, else Home Assistant's, else English"""
    s = validate_settings(read_settings(request))
    if s["langChosen"] and s["language"] in an.TEXTS:
        return s["language"]
    ha = (request.app[KEY_NOTIFY].get("lang") or "")[:2]
    return ha if ha in an.TEXTS else "en"


async def send_notify(cfg: dict, message: str, pics=()):
    """one message the way the settings say (WhatsApp or Telegram through CallMeBot, notify services of Home Assistant, or the add-on's own
    Telegram bot with pictures, 5.16.0): (ok, error text); with several services it is sent to each, an error names the ones that failed"""
    why = an.ready({**cfg, "on": True})
    if why:
        return False, f"not set up: {why}"
    if cfg["via"] == "tgbot":
        try:
            return await tgbot.send(TELEGRAM_API, cfg["bottoken"], cfg["botChats"], message, list(pics))
        except Exception as err:  # noqa: BLE001 - no network, a timeout ...: said, never raised
            return False, str(err) or type(err).__name__
    try:
        async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=20)) as s:
            if cfg["via"] == "ha":
                if not SUPERVISOR_TOKEN:
                    return False, "no Home Assistant (standalone mode)"
                bad = []
                img = await ha_media_put(s, pics[0]) if pics and any(hamedia.app_service(x) for x in cfg["services"]) else None
                for svc in cfg["services"]:
                    body = {"title": "3D Floorplan", "message": message}
                    if img and hamedia.app_service(svc):           # 🖼 the picture in the Home Assistant app (5.35.0)
                        body["data"] = {"image": img}
                    async with s.post(f"{HA_API}/services/notify/{svc}", headers=ha_headers(), json=body) as r:
                        if r.status != 200:
                            bad.append(f"notify.{svc}: Home Assistant answered {r.status}")
                if cfg.get("entities"):                           # notify entities (#460): all in one notify.send_message
                    async with s.post(f"{HA_API}/services/notify/send_message", headers=ha_headers(),
                                      json={"entity_id": cfg["entities"], "title": "3D Floorplan", "message": message}) as r:
                        if r.status != 200:
                            bad.append(f"{', '.join(cfg['entities'])}: Home Assistant answered {r.status}")
                return (False, "; ".join(bad)) if bad else (True, None)
            if cfg["via"] == "telegram":
                group = cfg.get("tgMode") == "group"
                url = f"{CALLMEBOT_TG}/telegram/group.php" if group else f"{CALLMEBOT_TG}/text.php"
                params = {"apikey": cfg["tgkey"], "text": message, "html": "no"} if group else {"user": "|".join(cfg["tgUsers"]), "text": message}
            else:
                url, params = CALLMEBOT_URL, {"phone": cfg["phone"], "text": message, "apikey": cfg["apikey"]}
            async with s.get(url, params=params) as r:
                err = an.callmebot_failed(r.status, await r.text(), message)
                return (False, err) if err else (True, None)
    except Exception as err:  # noqa: BLE001 - no network, a timeout ...: said, never raised
        return False, str(err) or type(err).__name__


async def ha_media_put(s, png: bytes):
    """🖼 a picture for a notification of the Home Assistant app (5.35.0, hamedia.py): uploaded into Home Assistant's media folder, its
    address for the app (/media/local/3d-floorplan/…); None when it cannot be (no media folder, no rights): the message then goes without it"""
    jpg = png[:2] == b"\xff\xd8"
    name = hamedia.file_name(time.time(), jpg)
    form = aiohttp.FormData()
    form.add_field("media_content_id", hamedia.FOLDER_ID)
    form.add_field("file", png, filename=name, content_type="image/jpeg" if jpg else "image/png")
    try:
        async with s.post(f"{HA_API}/media_source/local_source/upload", headers={"Authorization": ha_headers()["Authorization"]}, data=form) as r:
            if r.status != 200:
                log.info("picture for the app not uploaded: Home Assistant answered %s", r.status)
                return None
    except (aiohttp.ClientError, asyncio.TimeoutError) as err:
        log.info("picture for the app not uploaded: %s", err)
        return None
    try:
        await asyncio.wait_for(ha_media_tidy(), 10)
    except Exception as err:  # noqa: BLE001 - an old picture more in the folder
        log.info("old pictures for the app not removed: %s", err)
    return hamedia.url(name)


async def ha_media_tidy():
    """🖼 the add-on's older pictures in Home Assistant's media folder removed (the last hamedia.KEEP stay)"""
    async with aiohttp.ClientSession() as sess:
        async with sess.ws_connect(ha_ws_url()) as ws:
            await ws.receive_json()                                              # auth_required
            await ws.send_json({"type": "auth", "access_token": SUPERVISOR_TOKEN})
            if (await ws.receive_json()).get("type") != "auth_ok":
                return
            await ws.send_json({"id": 1, "type": "media_source/browse_media", "media_content_id": hamedia.FOLDER_ID})
            res = await ws.receive_json()
            for n, cid in enumerate(hamedia.old((res.get("result") or {}).get("children") if res.get("success") else []), 2):
                await ws.send_json({"id": n, "type": "media_source/local_source/remove", "media_content_id": cid})
                await ws.receive_json()


async def get_notify(request):
    """the settings of the messages (without the CallMeBot keys; "services" and "entities" are the ticked ones) and what Home Assistant can
    send through ("available": its notify services and notify entities, each with where it comes from, #460) (editors)"""
    if not await can_edit(request):
        return forbidden()
    available = []
    if SUPERVISOR_TOKEN:
        services, states, registry = [], [], []
        try:
            async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=10)) as s:
                async with s.get(f"{HA_API}/services", headers=ha_headers()) as r:
                    services = await r.json() if r.status == 200 else []
                async with s.get(f"{HA_API}/states", headers=ha_headers()) as r:
                    states = await r.json() if r.status == 200 else []
            if any(isinstance(x, dict) and str(x.get("entity_id", "")).startswith("notify.") for x in states):
                async with _HaSocket() as ws:                     # which integration a notify entity belongs to (e.g. the Telegram bot)
                    registry = await rn.ask(ws, 1, {"type": "config/entity_registry/list"}, [])
        except Exception:  # noqa: BLE001 - the list is only a help, a name can be typed
            pass
        available = an.notify_targets(services, states, registry)
    cfg = notify_cfg(request)
    return web.json_response({**an.public(cfg), "ready": an.ready(cfg), "available": available})


async def put_notify(request):
    if not await can_edit(request):
        return forbidden()
    try:
        body = await request.json()
    except ValueError:
        return web.json_response({"error": "invalid JSON"}, status=400)
    if not isinstance(body, dict):
        return web.json_response({"error": "object expected"}, status=400)
    cfg = an.clean(body, notify_cfg(request))
    write_json_atomic(notify_path(request), cfg)
    request.app[KEY_NOTIFY]["cfg"] = cfg
    return web.json_response({**an.public(cfg), "ready": an.ready(cfg)})


async def alarm_pics(request, cfg: dict, places: list, alarm: dict | None, lang: str, text: str = "") -> list:
    """📸 the pictures of an alarm for the bot (5.16.0): the floor from above with the room in red (alarmpic.plan_png) and the picture of a
    camera in the room (Home Assistant's camera_proxy); none for "back to normal", nothing that fails stops the message. 🖼 With a picture
    card chosen for its kind (5.33.0, notify settings "cards"): that card as the one picture; text: the alarm's message, the card's {text}
    (5.34.1: it was empty)"""
    if not an.pictures(cfg) or not alarm or alarm.get("ev") == "clear":
        return []
    card = card_by_id(request, (cfg.get("cards") or {}).get(alarm.get("kind")))
    if card:
        try:
            ctx = await card_ctx(request, card, alarm.get("kind", "alarm"), alarm.get("eid"), name=alarm.get("name") or "", text=text, places=places)
            return [await asyncio.to_thread(pc.render, card, ctx)]
        except Exception as err:  # noqa: BLE001 - the plain pictures then
            log.info("alarm card: %s", err)
    if cfg.get("via") != "tgbot":                             # the plan and the camera (their ticks) only through the bot
        return []
    out = []
    place = apic.place_of(places, alarm.get("eid"))
    if cfg.get("plan") and place:
        try:
            title = " · ".join(x for x in (place["house"] if len(places) > 1 else "", place["floor"].get("name"),
                                            (place["room"] or {}).get("name"), alarm.get("name")) if x)
            out.append(await asyncio.to_thread(apic.plan_png, place, alarm.get("kind", "alarm"), lang, title))
        except Exception as err:  # noqa: BLE001 - no picture then, the text still goes
            log.info("alarm picture: %s", err)
    if cfg.get("camera") and place and SUPERVISOR_TOKEN:
        for cam in apic.cameras_near(place)[:1]:
            try:
                async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=10)) as s:
                    async with s.get(f"{HA_API}/camera_proxy/{cam}", headers=ha_headers()) as r:
                        body = await r.read()
                        if r.status == 200 and body[:2] in (b"\xff\xd8", b"\x89P") and len(body) < 9_000_000:
                            out.append(body)
            except Exception as err:  # noqa: BLE001 - the plan and the text still go
                log.info("alarm camera %s: %s", cam, err)
    return out


async def test_notify(request):
    """send a test message the way it is set up now (the bot: with a picture of the first room of the house shown, as an alarm would)"""
    if not await can_edit(request):
        return forbidden()
    cfg, lang = notify_cfg(request), notify_lang(request)
    pics = []
    if cfg.get("via") == "tgbot" and cfg.get("plan"):
        places = notify_places(request, {})
        sample = next(((h, f, r) for h, lay in places for f in (lay or {}).get("floors") or [] for r in f.get("rooms") or []
                       if isinstance(r, dict) and len(r.get("points") or []) >= 3), None)
        if sample:
            h, f, r = sample
            pts = r["points"]
            place = {"house": h, "floor": f, "room": r, "x": sum(float(p[0]) for p in pts) / len(pts), "z": sum(float(p[1]) for p in pts) / len(pts)}
            try:
                pics.append(await asyncio.to_thread(apic.plan_png, place, "test", lang, " · ".join(x for x in (f.get("name"), r.get("name")) if x)))
            except Exception as err:  # noqa: BLE001 - the text still goes
                log.info("test picture: %s", err)
    ok, err = await send_notify(cfg, an.test_text(lang), pics)
    return web.json_response({"ok": ok, "error": err, "pics": len(pics)}, status=200 if ok else 502)


async def find_tg_chats(request):
    """📸 the chats that wrote to the bot (editors): the key given in the body ("bottoken", not saved here) or the saved one"""
    if not await can_edit(request):
        return forbidden()
    try:
        body = await request.json()
    except ValueError:
        body = {}
    token = tgbot.check_token((body or {}).get("bottoken")) or notify_cfg(request).get("bottoken", "")
    if not token:
        return web.json_response({"error": "bottoken"}, status=400)
    try:
        found, err = await tgbot.find_chats(TELEGRAM_API, token)
    except Exception as e:  # noqa: BLE001 - no network: said
        found, err = None, str(e) or type(e).__name__
    return web.json_response(found if found else {"error": err}, status=200 if found else 502)


# ---------- 🖼 Bildkarten fürs Handy (5.33.0, piccard.py): a picture of one's own design for an alarm or a routine, through the own bot ----------
def piccards_path(request) -> Path:
    return data_dir(request) / "piccards.json"


def piccards_of(request) -> list:
    """the cards: as saved, else the three a house starts with (in the language of the messages)"""
    stored = read_json(piccards_path(request), None)
    if isinstance(stored, dict) and isinstance(stored.get("cards"), list):
        return pc.clean_cards(stored["cards"])
    return pc.defaults(notify_lang(request))


def card_by_id(request, cid):
    return next((c for c in piccards_of(request) if c["id"] == cid), None) if isinstance(cid, str) and cid else None


async def camera_bytes(entity: str):
    """the picture of a camera of Home Assistant (camera_proxy), None when there is none"""
    if not (SUPERVISOR_TOKEN and isinstance(entity, str) and entity.startswith("camera.")):
        return None
    try:
        async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=10)) as s:
            async with s.get(f"{HA_API}/camera_proxy/{entity}", headers=ha_headers()) as r:
                body = await r.read()
                if r.status == 200 and body[:2] in (b"\xff\xd8", b"\x89P") and len(body) < 9_000_000:
                    return body
    except Exception as err:  # noqa: BLE001 - the card goes without it
        log.info("card camera %s: %s", entity, err)
    return None


async def card_ctx(request, card: dict, kind: str, eid=None, *, name: str = "", text: str = "", title: str = "", preview: bool = False,
                   places=None) -> dict:
    """what a card shows (piccard.render): where eid is in the plans, the states of Home Assistant, the time, the camera of the card or of
    the room; preview: a sample when eid is in no plan (a sensor of that kind in the plan, else a room with a camera, else the first room)"""
    places = places if places is not None else await asyncio.to_thread(notify_places, request, {})
    app = app_state(request)
    place = apic.place_of(places, eid) if eid else None
    house = place["house"] if place else (places[0][0] if places else "")
    floors = next(((lay or {}).get("floors") or [] for h, lay in places if h == house), [])
    lang = notify_lang(request)
    states = {}
    if SUPERVISOR_TOKEN:
        try:
            states = await ha_states_cached(app)
        except Exception as err:  # noqa: BLE001 - a card without values
            log.info("card states: %s", err)
    if preview and not place and kind != "flow":                 # the sample: a sensor of that kind in the plan, else a room with a camera
        cls = {v: k for k, v in an.CLASSES.items()}.get(kind)
        for e in sorted(states):
            st = states[e]
            if (cls and e.startswith("binary_sensor.") and (st.get("attributes") or {}).get("device_class") == cls) or (kind == "alarm" and e.startswith("alarm_control_panel.")):
                place = apic.place_of(places, e)
                if place:
                    eid, name = e, name or hanames.name(st, e) or ""
                    house = place["house"]
                    floors = next(((lay or {}).get("floors") or [] for h, lay in places if h == house), floors)
                    break
    if preview and not place:
        rooms = [(h, f, r) for h, lay in places for f in (lay or {}).get("floors") or [] for r in f.get("rooms") or []
                 if isinstance(r, dict) and len(r.get("points") or []) >= 3 and f.get("kind") != "roof"]
        with_cam = [x for x in rooms if apic.cameras_near({"floor": x[1], "room": x[2], "x": 0, "z": 0})]
        sample = (with_cam or rooms or [None])[0]
        if sample:                                                # also for a routine (5.34.1, the owner: the preview showed no {floor})
            h, f, r = sample
            pts = r["points"]
            place = {"house": h, "floor": f, "room": r, "x": sum(float(p[0]) for p in pts) / len(pts), "z": sum(float(p[1]) for p in pts) / len(pts)}
            house = h
            name = name or pc.words(lang)["sample"]
            floors = next(((lay or {}).get("floors") or [] for hh, lay in places if hh == h), floors)
    if eid and not name:
        name = hanames.name(states.get(eid), eid) or ""
    tz = (app.get(KEY_RULES) or {}).get("tz")
    now = datetime.datetime.now(tz)
    cams = [b.get("ent") for b in card.get("blocks") or [] if b.get("k") == "camera"]
    cam = next((c for c in cams if c), "") or (apic.cameras_near(place)[:1] or [""])[0] if cams else ""
    if not cam and cams and preview:
        cam = next((e for e in sorted(states) if e.startswith("camera.")), "")
    return {"kind": kind, "title": title, "name": name, "text": text, "place": place, "floors": floors, "house": house, "states": states,
            "lang": lang, "now": now, "since": now, "camera": await camera_bytes(cam) if cam else None,
            "camera_name": hanames.name(states.get(cam), "") or (cam.split(".", 1)[1].replace("_", " ").title() if cam else ""), "preview": preview}


async def get_piccards(request):
    """the cards (everyone who sees the page: they hold no keys)"""
    return web.json_response({"cards": piccards_of(request), "edit": await can_edit(request)})


async def put_piccards(request):
    if not await can_edit(request):
        return forbidden()
    try:
        body = await request.json()
    except ValueError:
        return web.json_response({"error": "invalid JSON"}, status=400)
    cards = pc.clean_cards((body or {}).get("cards") if isinstance(body, dict) else None)
    write_json_atomic(piccards_path(request), {"cards": cards})
    return web.json_response({"cards": cards, "edit": True})


async def _card_from(request):
    try:
        body = await request.json()
    except ValueError:
        body = {}
    body = body if isinstance(body, dict) else {}
    card = pc.clean_card(body.get("card")) if isinstance(body.get("card"), dict) else card_by_id(request, body.get("id"))
    kind = body.get("kind") if body.get("kind") in (*an.KINDS, "flow", "test") else "water"
    return card, kind, body


async def preview_piccard(request):
    """🖼 the card drawn with what the house shows now (a room of the plan as the sample), as a PNG (editors)"""
    if not await can_edit(request):
        return forbidden()
    card, kind, body = await _card_from(request)
    if not card:
        return web.json_response({"error": "card"}, status=400)
    ctx = await card_ctx(request, card, kind, body.get("ent") if isinstance(body.get("ent"), str) else None,
                         text=str(body.get("text") or "")[:200], title=str(body.get("title") or card["name"])[:60], preview=True)
    png = await asyncio.to_thread(pc.render, card, ctx)
    return web.Response(body=png, content_type="image/png", headers={"Cache-Control": "no-store"})


async def test_piccard(request):
    """🖼 „Test an mich“: the card through the own Telegram bot to its chats (editors)"""
    if not await can_edit(request):
        return forbidden()
    cfg = notify_cfg(request)
    if not an.pictures(cfg) or an.ready({**cfg, "on": True}):        # the own bot or the Home Assistant app (5.35.0)
        return web.json_response({"ok": False, "error": "notbot"}, status=400)
    card, kind, body = await _card_from(request)
    if not card:
        return web.json_response({"error": "card"}, status=400)
    ctx = await card_ctx(request, card, kind, None, text=str(body.get("text") or "")[:200], title=card["name"], preview=True)
    png = await asyncio.to_thread(pc.render, card, ctx)
    ok, err = await send_notify(cfg, f"🖼 {card['name']}", [png])
    return web.json_response({"ok": ok, "error": err}, status=200 if ok else 502)


def notify_places(request, cache: dict) -> list:
    """[(house name, layout)] of every house, for where a sensor is; a file is only read again when it changed"""
    out = []
    for h in houses_index(request):
        p = house_file(request, h["id"])
        try:
            key = p.stat().st_mtime_ns
        except OSError:
            continue
        if cache.get(p, (None,))[0] != key:
            cache[p] = (key, read_json(p, {}))
        out.append((h.get("name") or "", cache[p][1]))
    return out


async def send_alarm(ctx, cache: dict, message: str, alarm: dict | None = None):
    """an alarm message: the text, with the bot also the pictures (📸 5.16.0)"""
    cfg = notify_cfg(ctx)
    pics = await alarm_pics(ctx, cfg, await asyncio.to_thread(notify_places, ctx, cache), alarm, notify_lang(ctx), message) if an.pictures(cfg) else []
    return await send_notify(cfg, message, pics)


async def alarm_notifier(app):
    """Background task: a message when something goes off (also with no browser open). Only with Home Assistant (a token)."""
    app[KEY_NOTIFY] = {}
    task = None
    if SUPERVISOR_TOKEN:
        ctx, cache = _AppCtx(app), {}

        async def start():
            await asyncio.sleep(5)
            tz = await ha_time_zone()
            try:
                async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=10)) as s:
                    async with s.get(f"{HA_API}/config", headers=ha_headers()) as r:
                        app[KEY_NOTIFY]["lang"] = str((await r.json()).get("language") or "") if r.status == 200 else ""
            except Exception:  # noqa: BLE001 - English then
                pass
            # the beta while the normal add-on runs: as if the messages were off (the normal one sends them, channel.py)
            await an.run_watch(connect=_HaSocket, config=lambda: {**notify_cfg(ctx), "on": False} if beta_paused(ctx) else notify_cfg(ctx),
                               send=lambda msg, alarm=None: send_alarm(ctx, cache, msg, alarm),
                               places=lambda: notify_places(ctx, cache), lang=lambda: notify_lang(ctx),
                               clock=lambda: datetime.datetime.now(tz).strftime("%d.%m. %H:%M"))

        task = asyncio.create_task(start())
    yield
    if task:
        task.cancel()


# ---------- the add-on's own holiday alarm: chosen sensors, a code, sirens and a message when it goes off (#456, guard.py) ----------
KEY_GUARD = web.AppKey("guard", dict)           # {"cfg", "state", "tries", "places", "tz"}


def guard_path(request) -> Path:
    return data_dir(request) / "guard.json"       # with the hashed code: not in the settings every tablet reads


def guard_store(request) -> dict:
    store = app_state(request)[KEY_GUARD]
    if "cfg" not in store:
        stored = read_json(guard_path(request), {})
        stored = stored if isinstance(stored, dict) else {}
        store["cfg"], store["state"] = gd.clean_cfg(stored.get("cfg"), stored.get("cfg")), gd.clean_state(stored.get("state"))
    return store


def guard_save(request, state=None) -> None:
    store = guard_store(request)
    if state is not None:
        store["state"] = state
    write_json_atomic(guard_path(request), {"cfg": store["cfg"], "state": store["state"]})


async def guard_act(request, events) -> None:
    """what the events say: the message (through the settings of alarmnotify), sirens and lights on at an alarm, off again after it"""
    store = guard_store(request)
    cfg = store["cfg"]
    when = datetime.datetime.now(store.get("tz")).strftime("%d.%m. %H:%M")
    for ev, data in events:
        if ev == "alarm" and cfg["actions"] and SUPERVISOR_TOKEN:
            await guard_switch(cfg["actions"], "turn_on", request)
        if ev == "disarmed" and data.get("alarm") and SUPERVISOR_TOKEN:
            off = [e for e in cfg["actions"] if e.split(".")[0] in gd.OFF_DOMAINS]
            if off:
                await guard_switch(off, "turn_off", request)
        where = an.where_of(await asyncio.to_thread(notify_places, request, store.setdefault("places", {})), data["entity"]) if ev == "alarm" else ""
        msg = gd.message(ev, data, cfg, notify_lang(request), where, when)
        if msg and cfg["notify"]:
            ok, err = await send_notify(notify_cfg(request), msg)
            log.info("holiday alarm message (%s): %s", ev, "sent" if ok else f"not sent: {err}")


async def guard_switch(entities, service, request=None) -> None:
    ok, why = False, None
    if request is not None:
        cmd_before(request, "guard", None, service, {"entity_id": list(entities)})
    try:
        async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=15)) as s:
            async with s.post(f"{HA_API}/services/homeassistant/{service}", headers=ha_headers(), json={"entity_id": entities}) as r:
                log.info("holiday alarm: %s %s -> %s", service, ", ".join(entities), r.status)
                ok, why = r.status < 400, str(r.status)
    except Exception as err:  # noqa: BLE001 - said in the log, the message still goes out
        log.warning("holiday alarm: %s failed (%s)", service, err)
        why = f"{type(err).__name__}: {err}"
    if request is not None:
        cmd_log(request, "guard", None, "homeassistant", service, {"entity_id": list(entities)}, ok, why)


def guard_tick(request):
    """the time goes on also without the watcher (standalone, or between its looks): leaving time over -> armed, entry time over -> alarm"""
    store = guard_store(request)
    st, events = gd.tick(store["state"], store["cfg"], time.time())
    if events:
        guard_save(request, st)
        asyncio.create_task(guard_act(_AppCtx(request.app), events))


async def get_guard(request):
    """the state for every screen (the lock screen); for editors also the settings (without the code)"""
    store = guard_store(request)
    guard_tick(request)
    cfg, edit = store["cfg"], await can_edit(request)
    out = {"view": gd.view(store["state"], time.time()), "ready": gd.ready(cfg), "sensors": cfg["sensors"], "delay": cfg["delay"],
           "locked": "guard" in user_locks(request), "canEdit": edit}
    if edit:
        out["cfg"] = gd.public(cfg)
    return web.json_response(out)


async def put_guard(request):
    if not await can_edit(request):
        return forbidden()
    try:
        body = await request.json()
    except ValueError:
        return web.json_response({"error": "invalid JSON"}, status=400)
    if not isinstance(body, dict):
        return web.json_response({"error": "object expected"}, status=400)
    store = guard_store(request)
    old, new = store["cfg"], gd.clean_cfg(body, store["cfg"])
    if store["state"]["phase"] != "off":
        new = {**new, "code": new["code"] or old["code"], "sensors": new["sensors"] or old["sensors"]}   # armed: it must stay possible to switch it off
    store["cfg"] = new
    guard_save(request)
    return web.json_response({"cfg": gd.public(store["cfg"]), "ready": gd.ready(store["cfg"])})


async def guard_with_code(request, arm: bool):
    """arm or disarm with the code; locked users are refused, after a few wrong codes everybody waits (and a message goes out when armed)"""
    if "guard" in user_locks(request):
        return web.json_response({"error": "locked"}, status=403)
    store = guard_store(request)
    store.setdefault("tries", gd.Tries())
    try:
        body = await request.json()
    except ValueError:
        body = {}
    now = time.time()
    if arm and gd.ready(store["cfg"]):
        return web.json_response({"error": "not set up", "ready": gd.ready(store["cfg"])}, status=409)
    wait = store["tries"].wait(now)
    if wait:
        return web.json_response({"error": "wait", "wait": wait}, status=429)
    if not gd.check_code(store["cfg"], (body or {}).get("code") if isinstance(body, dict) else None):
        n = store["tries"].wrong(now)
        if n == gd.TRIES and store["state"]["phase"] != "off" and store["cfg"]["notify"]:
            asyncio.create_task(send_notify(notify_cfg(request), gd.text("tries", notify_lang(request), n=n)))
        return web.json_response({"error": "code", "left": max(0, gd.TRIES - n)}, status=403)
    store["tries"].right()
    who = current_user(request)["name"] or "?"
    st, events = (gd.arm if arm else lambda s, c, t, b: gd.disarm(s, t, b))(store["state"], store["cfg"], now, who)
    guard_save(request, st)
    if events:
        asyncio.create_task(guard_act(_AppCtx(request.app), events))
    return web.json_response({"view": gd.view(st, now)})


async def arm_guard(request):
    return await guard_with_code(request, True)


async def disarm_guard(request):
    return await guard_with_code(request, False)


# ---------- a full screen kept on for a user (lock "fullscreen", #487): only the code ends it; one code for every screen, set by an
# editor, stored salted and hashed like the holiday alarm's (never in the settings every tablet reads) ----------
KEY_FULL = web.AppKey("fullscreen", dict)       # {"code": {"salt", "hash"} | None, "tries": gd.Tries}


def full_path(request) -> Path:
    return data_dir(request) / "fullscreen.json"


def full_store(request) -> dict:
    store = app_state(request)[KEY_FULL]                # also from a restore (the backup's own small app)
    if "code" not in store:
        stored = read_json(full_path(request), {})
        c = stored.get("code") if isinstance(stored, dict) else None
        store["code"] = c if isinstance(c, dict) and isinstance(c.get("salt"), str) and isinstance(c.get("hash"), str) else None
        store["tries"] = gd.Tries()
    return store


async def get_fullscreen(request):
    """whether the code is set (never the code itself)"""
    return web.json_response({"hasCode": full_store(request)["code"] is not None})


async def put_fullscreen(request):
    """editors set the code (4 to 8 digits) or take it away ("")"""
    if not await can_edit(request):
        return forbidden()
    try:
        body = await request.json()
    except ValueError:
        return web.json_response({"error": "invalid JSON"}, status=400)
    code = body.get("code") if isinstance(body, dict) else None
    new = gd.make_code(code)
    if not new and code != "":
        return web.json_response({"error": "the code needs 4 to 8 digits"}, status=400)
    store = full_store(request)
    store["code"] = new
    write_json_atomic(full_path(request), {"code": new})
    return web.json_response({"hasCode": new is not None})


async def unlock_fullscreen(request):
    """the code typed on a kept full screen: right, the screen may leave it; no code set: nobody can; after a few wrong codes everybody
    waits (like the holiday alarm)"""
    store = full_store(request)
    try:
        body = await request.json()
    except ValueError:
        body = {}
    if store["code"] is None:
        return web.json_response({"error": "no code"}, status=409)
    now = time.time()
    wait = store["tries"].wait(now)
    if wait:
        return web.json_response({"error": "wait", "wait": wait}, status=429)
    if not gd.check_code(store, body.get("code") if isinstance(body, dict) else None):
        n = store["tries"].wrong(now)
        return web.json_response({"error": "code", "left": max(0, gd.TRIES - n)}, status=403)
    store["tries"].right()
    return web.json_response({"ok": True})


async def guard_watcher(app):
    """Background task: while the holiday alarm is armed, watch its sensors (also with no browser open). Only with Home Assistant."""
    app[KEY_GUARD] = {}
    task = None
    if SUPERVISOR_TOKEN:
        ctx = _AppCtx(app)

        async def start():
            await asyncio.sleep(3)
            guard_store(ctx)["tz"] = await ha_time_zone()

            def put(st):
                guard_save(ctx, st)

            async def act(events):
                if beta_paused(ctx):                         # the beta while the normal add-on runs: that one sounds the alarm
                    log.info("holiday alarm: %d events not acted on, the normal add-on runs", len(events))
                    return
                await guard_act(ctx, events)

            await gd.run_guard(connect=_HaSocket, get=lambda: (guard_store(ctx)["cfg"], guard_store(ctx)["state"]), put=put, act=act)

        task = asyncio.create_task(start())
    yield
    if task:
        task.cancel()


# ---------- the add-on's own heating rules and routines (#546): heatrules.py, flows.py, run by rulesrun.py; who uses a device (usedby.py) ----------
KEY_RULES = web.AppKey("rules", dict)           # {"rules": rulesrun.Rules, "areas": (time, {area: [entities]}), "states": (time, states), "autos": (time, rows)}
RULE_DOMAINS = ("climate", "light", "switch", "fan", "input_boolean", "media_player", "cover", "scene", "script",   # what a rule may switch
                "number", "select")             # 🌡 Raumfühler: the offset or external input of a thermostat's device (#573)
RULE_ACTS = ("boost", "skip", "pause", "more", "resume")   # pause / more / resume: ⏸️ Heizplan aussetzen (lock "heatPause" too)


def rules_path(request) -> Path:
    return data_dir(request) / "rules.json"            # the rules as an admin set them


def rules_state_path(request) -> Path:
    return data_dir(request) / "rules-state.json"      # what the engines remember (thermostats as they were, running lanes) and the log


def rules_trace_path(request) -> Path:
    return data_dir(request) / "rules-trace.json"      # 🩺 the journal of the heating (heatlog.py, #579)


def rules_store(request) -> rr.Rules:
    store = app_state(request)[KEY_RULES]
    if "rules" not in store:
        store["rules"] = rr.Rules(read_json(rules_path(request), {}), read_json(rules_state_path(request), {}), read_json(rules_trace_path(request), []))
    return store["rules"]


async def sensor_caps(app) -> dict:
    """what the card 🌡 Raumfühler shows of every thermostat while the rules sleep (nothing on, #573): its integration and the offset of its
    device (the running rules say it themselves)"""
    ren = app[KEY_RENAMES] if KEY_RENAMES in app else {}
    try:
        states = await asyncio.wait_for(ha_states_cached(app), 5)
    except Exception:  # noqa: BLE001 - Home Assistant not reachable (or slow): the page shows the rest
        states = {}
    return {"plat": {e: p for e, p in (ren.get("plat") or {}).items() if e in states},
            "cal": rsens.caps(states, rsens.parts_of(ren.get("parts")))}


def sun_windows(request, r: rr.Rules) -> list:
    """☀ the windows with a roller shutter and the way each looks (sunshade.py), for the card on the page"""
    rooms = r.rooms if r.connected and r.rooms is not None else rm.rooms_of([(h["id"], read_json(house_file(request, h["id"]), {})) for h in houses_index(request)])
    return [{"cover": sh["cover"], "room": x["key"], "house": x["house"], "name": x["name"], "bearing": sh["bearing"], "plan": sh["plan"],
             "dir": sunshade.compass(sh["bearing"]) if sh["bearing"] is not None else None} for x in rooms for sh in x.get("shutters") or []]


async def sun_now(request, r: rr.Rules) -> dict | None:
    """☀ where the sun is now ({az, elev} of sun.sun), for the card: the page's states keep only its elevation (the sky)"""
    if r.connected:
        return sunshade.sun_of(r.states)
    if not SUPERVISOR_TOKEN:
        return None
    try:
        return sunshade.sun_of(await asyncio.wait_for(ha_states_cached(app_state(request)), 5))
    except Exception:  # noqa: BLE001 - Home Assistant not reachable: the card says it does not know
        return None


async def rules_answer(request, r: rr.Rules) -> dict:
    status = r.status if r.connected or not SUPERVISOR_TOKEN else {**r.status, **await sensor_caps(app_state(request))}
    return {"heat": r.cfg["heat"], "flows": r.cfg["flows"], "days": r.cfg.get("days", []), "sun": r.cfg["sun"], "vac": r.cfg["vac"], "sunWindows": sun_windows(request, r), "sunPos": await sun_now(request, r), "status": status, "log": r.mem["log"][-100:], "running": r.connected,
            "active": r.active(), "ha": bool(SUPERVISOR_TOKEN), "canEdit": await can_edit(request), "now": round(time.time()),
            "haLink": hl.browser_ha(HA_URL, HA_PUBLIC_URL, request.host) if HA_URL else ""}   # where the browser opens Home Assistant (#548)


async def get_rules(request):
    """the heating rules, the routines, what they do now (every room, every lane) and the log; every screen may look"""
    return web.json_response(await rules_answer(request, rules_store(request)))


async def get_rules_trace(request):
    """🩺 Wer steuert was (#579): every room as the add-on sees it (its thermostats, windows, doors to the outside and between rooms), the
    states of those entities and the journal of the heating; every screen may look"""
    r = rules_store(request)
    if r.connected and r.rooms is not None:
        rooms, states = r.rooms, r.states
    elif SUPERVISOR_TOKEN:
        rooms = await rules_rooms(request.app)
        try:
            states = await asyncio.wait_for(ha_states_cached(request.app), 5)
        except Exception:  # noqa: BLE001 - Home Assistant not reachable: the rooms and the journal still
            states = {}
    else:
        rooms, states = rm.rooms_of([(h["id"], read_json(house_file(request, h["id"]), {})) for h in houses_index(request)]), {}
    out = hlog.view(rooms, states, r.trace, r.cfg["heat"]["sensors"]["map"])
    return web.json_response({**out, "houses": {h["id"]: h["name"] for h in houses_index(request)}, "running": r.connected, "since": round(r.since) if r.since else None,
                              "ha": bool(SUPERVISOR_TOKEN), "now": round(time.time()), "version": (mf.load_manifest(Path(__file__).parent) or {}).get("version")})


async def put_rules(request):
    """editors change the heating rules or the routines (each given part replaces the old one)"""
    if not await can_edit(request):
        return forbidden()
    try:
        body = await request.json()
    except ValueError:
        return web.json_response({"error": "invalid JSON"}, status=400)
    if not isinstance(body, dict):
        return web.json_response({"error": "object expected"}, status=400)
    r = rules_store(request)
    if "heat" in body:
        r.cfg["heat"] = hr.clean_rules(body["heat"])
    if "flows" in body:
        if not isinstance(body["flows"], list):
            return web.json_response({"error": "flows: a list expected"}, status=400)
        r.cfg["flows"] = fl.clean_flows(body["flows"])
    if "vac" in body:                                    # 🏠 Urlaubs-Licht (vacation.py)
        r.cfg["vac"] = vacation.clean_vac(body["vac"])
    if "sun" in body:                                    # ☀ Sonnenschutz (sunshade.py)
        r.cfg["sun"] = sunshade.clean_sun(body["sun"])
    if "days" in body:                                   # 📅 Besondere Tage (specialdays.py) for "Nur wenn: besonderer Tag"
        if not isinstance(body["days"], list):
            return web.json_response({"error": "days: a list expected"}, status=400)
        r.cfg["days"] = sdays.clean_days(body["days"])
    write_json_atomic(rules_path(request), r.cfg)
    r.ask("cfg")
    out = await rules_answer(request, r)
    if "flows" in body or "days" in body:                # the routines with ha: true become automations of Home Assistant (#548)
        force = [x for x in body.get("force") or [] if isinstance(x, str)] if isinstance(body.get("force"), list) else []
        out["haSync"] = await ha_sync_flows(request, r.cfg["flows"], force, r.cfg.get("days", []))   # the dates of the days are in them
    return web.json_response(out)


async def post_rules_room(request):
    """🚀 boost a room, "Trotzdem heizen" while its window is open, or ⏸️ pause its heating rules for a while (act pause with "for": a
    choice of heatrules.PAUSE_OPTS an admin offers, more: 15 minutes longer, resume: ends it); not for a user who may not switch (lock
    "control"), the pause not for one with the lock "heatPause" either"""
    locks = user_locks(request)
    try:
        body = await request.json()
    except ValueError:
        body = None
    key, act = (body.get("room"), body.get("act")) if isinstance(body, dict) else (None, None)
    if not isinstance(key, str) or not hr.ROOM_KEY.match(key) or act not in RULE_ACTS:
        return web.json_response({"error": "room and act (boost | skip | pause | more | resume) expected"}, status=400)
    if "control" in locks or (act in ("pause", "more", "resume") and "heatPause" in locks) or only_look(request, "climate"):
        return web.json_response({"error": "locked"}, status=403)
    r = rules_store(request)
    if act == "pause":
        choice = body.get("for")
        if not r.cfg["heat"]["pause"]["on"] or choice not in r.cfg["heat"]["pause"]["opts"]:
            return web.json_response({"error": "pause: off, or not offered"}, status=400)
        r.ask("room", key, act, choice)
    else:
        r.ask("room", key, act)
    return web.json_response({"ok": True})


async def post_rules_run(request):
    """a routine's lane started from the page: its button (everybody who may switch), or "Jetzt ausprobieren" (test, only editors)"""
    try:
        body = await request.json()
    except ValueError:
        body = None
    body = body if isinstance(body, dict) else {}
    test, r = body.get("test") is True, rules_store(request)
    flow = next((f for f in r.cfg["flows"] if f["id"] == body.get("flow")), None)
    lane = next((x for x in (flow or {}).get("lanes", []) if x["id"] == body.get("lane")), None)
    if not lane:
        return web.json_response({"error": "no such routine"}, status=404)
    if test or lane["blocks"][0]["k"] != "button" or not flow["on"]:
        if not await can_edit(request):
            return forbidden()
    elif "control" in user_locks(request) or only_look(request, "scene"):
        return web.json_response({"error": "locked"}, status=403)
    if flow["ha"] and not test:                         # an automation of Home Assistant (#548): Home Assistant runs it
        e = await ha_auto_entity(request.app, hf.auto_id(flow["id"], lane["id"]))
        if not e:
            return web.json_response({"error": "not in Home Assistant"}, status=404)
        return web.json_response({"ok": await ha_call("automation", "trigger", {"entity_id": e}, request, "flow", flow["name"])})
    r.ask("run", flow["id"], lane["id"], test)
    return web.json_response({"ok": True})


async def rules_areas(app) -> dict:
    """{area: [entities]} of Home Assistant, asked again every 10 minutes (the rooms linked to an area)"""
    store = app[KEY_RULES]
    at, areas = store.get("areas", (0, {}))
    if time.time() - at < 600:
        return areas
    try:
        async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=15)) as s:
            async with s.post(f"{HA_API}/template", headers=ha_headers(), json={"template": AREA_TEMPLATE}) as resp:
                data = json.loads(await resp.text()) if resp.status == 200 else None
        if isinstance(data, list):
            areas = {a["id"]: a["entities"] for a in area_list(data)}
    except (aiohttp.ClientError, ValueError, asyncio.TimeoutError):
        pass
    store["areas"] = (time.time(), areas)
    return areas


async def rules_rooms(app) -> list:
    """the rooms of every house with their thermostats, windows and devices (roommap.py)"""
    ctx = _AppCtx(app)
    houses = [(h["id"], read_json(house_file(ctx, h["id"]), {})) for h in houses_index(ctx)]
    return rm.rooms_of(houses, await rules_areas(app))


def rules_weather(app, states) -> str | None:
    """the weather entity of the settings, else the first one"""
    chosen = validate_settings(read_settings(_AppCtx(app))).get("weatherEntity")
    if chosen and chosen in states:
        return chosen
    return next((e for e in sorted(states) if e.startswith("weather.")), None)


async def rules_call(domain: str, service: str, data: dict) -> tuple:
    """one call of a rule to Home Assistant (only the domains rules may switch): (taken, why not)"""
    if domain not in RULE_DOMAINS:
        return False, "domain"
    try:
        async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=15)) as s:
            async with s.post(f"{HA_API}/services/{domain}/{service}", headers=ha_headers(), json=data) as r:
                if r.status >= 400:
                    log.info("rule: %s.%s %s -> %s", domain, service, data.get("entity_id"), r.status)
                    return False, f"{r.status} {(await r.text())[:120]}".strip()
                return True, None
    except (aiohttp.ClientError, asyncio.TimeoutError) as err:
        log.info("rule: %s.%s failed (%s)", domain, service, err)
        return False, f"{type(err).__name__}: {err}"[:160]


async def rules_runner(app):
    """Background task: the heating rules and routines (also with no browser open). Only with Home Assistant."""
    app[KEY_RULES] = {}
    task = None
    if SUPERVISOR_TOKEN:
        ctx = _AppCtx(app)

        class Env:
            async def rooms(self):
                return await rules_rooms(app)

            def local(self):
                return datetime.datetime.now(app[KEY_RULES].get("tz")).replace(tzinfo=None)

            async def history(self, entities, days):
                """🏠 Urlaubs-Licht: when each lamp was on in the evenings of the last days (vacation.on_spans); None when not answered"""
                tz = app[KEY_RULES].get("tz") or datetime.datetime.now().astimezone().tzinfo
                now = datetime.datetime.now(datetime.timezone.utc)
                try:
                    async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=60)) as s:
                        async with s.get(f"{HA_API}/history/period/{(now - datetime.timedelta(days=days)).isoformat()}", headers=ha_headers(),
                                         params={"filter_entity_id": ",".join(entities), "minimal_response": "", "no_attributes": ""}) as r:
                            if r.status != 200:
                                return None
                            return vacation.on_spans(await r.json(), tz, now)
                except Exception as err:  # noqa: BLE001 - no history: the plain evening, asked again tomorrow
                    log.info("vacation history: %s", err)
                    return None

            err = None

            async def call(self, domain, service, data):
                ok, self.err = await rules_call(domain, service, data)
                return ok

            def before(self, src, name, domain, service, data):
                cmd_before(ctx, src, name, service, data)                         # 📜 Protokoll

            def command(self, src, name, domain, service, data, ok):
                cmd_log(ctx, src, name, domain, service, data, ok, self.err)

            async def notify(self, text, card=None, ent=None, title=""):
                """a routine's message; 🖼 with a picture card (5.33.0) through the own bot: the card drawn for the device that set it off"""
                cfg, pics = notify_cfg(ctx), []
                c = card_by_id(ctx, card) if an.pictures(cfg) else None   # the own bot or the Home Assistant app (5.35.0)
                if c:
                    try:
                        cc = await card_ctx(ctx, c, "flow", ent, text=text, title=title or c["name"])
                        pics = [await asyncio.to_thread(pc.render, c, cc)]
                    except Exception as err:  # noqa: BLE001 - the text goes alone
                        log.info("routine card: %s", err)
                if not (text or "").strip():                  # a card without a text (5.34.1): "🖼 <the routine>" under the picture (or alone)
                    named = c or (card_by_id(ctx, card) if card else None) or {}
                    text = f"🖼 {title or named.get('name') or '3D Floorplan'}"
                ok, err = await send_notify(cfg, text, pics)
                log.info("routine message %s", "sent" if ok else f"not sent: {err}")

            version = (mf.load_manifest(Path(__file__).parent) or {}).get("version")

            def save(self, mem):
                write_json_atomic(rules_state_path(ctx), mem)

            def save_trace(self, trace):
                write_json_atomic(rules_trace_path(ctx), trace)

            async def publish(self, st):
                await app[KEY_LIVE].broadcast({"type": "rules", **st})

            def guard_armed(self):
                return guard_store(ctx)["state"]["phase"] != "off"

            def weather(self, states):
                return rules_weather(app, states)

            def parts(self):
                return app[KEY_RENAMES].get("parts") or {}     # {entity: the thermostat of its device} (🌡 Raumfühler, #573)

            def platforms(self):
                return app[KEY_RENAMES].get("plat") or {}

            def paused(self):
                return beta_paused(ctx)                  # the beta while the normal add-on runs (channel.py)

        async def start():
            await asyncio.sleep(4)
            app[KEY_RULES]["tz"] = await ha_time_zone()
            await rr.run_rules(rules_store(ctx), connect=_HaSocket, env=Env())

        task = asyncio.create_task(start())
    yield
    if task:
        task.cancel()


async def ha_ask(msgs: list) -> list:
    """a few commands over one websocket to Home Assistant: their results in order (None for one that failed)"""
    out = []
    async with _HaSocket() as ws:
        for i, m in enumerate(msgs, start=1):
            await ws.send_json({"id": i, **m})
            while True:
                r = await asyncio.wait_for(ws.receive_json(), 20)
                if r.get("id") == i and r.get("type") == "result":
                    out.append(r.get("result") if r.get("success") else None)
                    break
    return out


async def ha_states_cached(app) -> dict:
    """every state of Home Assistant, kept 20 seconds (who uses a device asks for names and on / off)"""
    store = app[KEY_RULES]
    at, states = store.get("states", (0, {}))
    if time.time() - at > 20:
        res = await ha_ask([{"type": "get_states"}])
        states = {s["entity_id"]: s for s in res[0] or [] if isinstance(s, dict) and s.get("entity_id")}
        store["states"] = (time.time(), states)
    return states


def _config_cmd(e: str) -> dict:
    return {"type": "automation/config" if e.startswith("automation.") else "script/config", "entity_id": e}


def _cfg_of(res):
    return res.get("config") if isinstance(res, dict) else None


async def get_related(request):
    """who uses a device: the automations, scripts and scenes of Home Assistant (each on / running / last / what it does), the add-on's
    own rules, and whether its thermostat sees an open window itself"""
    e = request.query.get("entity", "")
    if not ub.ENTITY.match(e):
        return web.json_response({"error": "entity expected"}, status=400)
    r = rules_store(request)
    rooms = await rules_rooms(request.app) if SUPERVISOR_TOKEN else rm.rooms_of([(h["id"], read_json(house_file(request, h["id"]), {})) for h in houses_index(request)])
    out = {"entity": e, "rows": [], "own": ub.own_uses(e, r.cfg["heat"], r.cfg["flows"], rooms), "parts": [], "ha": bool(SUPERVISOR_TOKEN)}
    if not SUPERVISOR_TOKEN:
        return web.json_response(out)
    try:
        ids = ub.related_ids((await ha_ask([{"type": "search/related", "item_type": "entity", "item_id": e}]))[0])
        configs = await ha_ask([_config_cmd(x) for x in ids if not x.startswith("scene.")]) if any(not x.startswith("scene.") for x in ids) else []
        states = await ha_states_cached(request.app)
    except (aiohttp.ClientError, asyncio.TimeoutError, RuntimeError, OSError) as err:
        out["error"] = str(err)[:120]
        return web.json_response(out)
    cfgs = iter(configs)
    rows = [ub.row(x, states.get(x), None if x.startswith("scene.") else _cfg_of(next(cfgs, None))) for x in ids]
    mine = {x for x in ids if hf.ours(((states.get(x) or {}).get("attributes") or {}).get("id"))}
    out["rows"] = [x for x in rows if x["entity"] not in mine]        # the add-on's own automations are its routines (#548): once
    parts = request.app[KEY_RENAMES].get("parts") or {}
    out["parts"] = [{"entity": p, "name": hanames.name(states.get(p), p), "state": (states.get(p) or {}).get("state")}
                    for p, head in parts.items() if head == e and re.search(r"window|fenster", p)]
    return web.json_response(out)


async def get_automations(request):
    """every automation of Home Assistant with on / running / last, what it does and the devices it uses (page ▶ Abläufe, editors);
    kept a minute"""
    if not await can_edit(request):
        return forbidden()
    if not SUPERVISOR_TOKEN:
        return web.json_response({"rows": []})
    store = request.app[KEY_RULES]
    at, rows = store.get("autos", (0, None))
    if rows is None or time.time() - at > 60 or request.query.get("fresh"):
        try:
            states = await ha_states_cached(request.app)
            ids = sorted(e for e in states if e.startswith("automation."))[:150]
            configs = await ha_ask([_config_cmd(x) for x in ids]) if ids else []
        except (aiohttp.ClientError, asyncio.TimeoutError, RuntimeError, OSError) as err:
            return web.json_response({"rows": [], "error": str(err)[:120]})
        rows = []
        for x, res in zip(ids, configs):
            cfg = _cfg_of(res)
            if hf.ours((cfg or {}).get("id")):            # the add-on's own (#548) show as its routines
                continue
            rows.append({**ub.row(x, states.get(x), cfg), "uses": [u for u in ub.entities_in(cfg) if u != x][:12] if cfg else []})
        store["autos"] = (time.time(), rows)
    return web.json_response({"rows": rows})


USES_KEEP = 300      # seconds the answer of api/uses is kept
USES_MAX = 400       # automations and scripts asked at most


async def get_uses(request):
    """what every automation and script of Home Assistant uses: {"uses": {entity: [entity | "area:<id>"]}} (usedby.uses_of). For every
    user: with a building chosen at the top a page shows an automation only with the building of the devices it uses (#677,
    static/buildingents.js). Kept five minutes (an editor's ?fresh=1 asks again: the panel "🏘 Gebäude in diesem Plan"); empty without Home
    Assistant or while it does not answer."""
    if not SUPERVISOR_TOKEN:
        return web.json_response({"uses": {}})
    store = request.app[KEY_RULES]
    at, uses = store.get("uses", (0, None))
    if uses is None or time.time() - at > USES_KEEP or (request.query.get("fresh") and await can_edit(request)):
        try:
            states = await ha_states_cached(request.app)
            ids = sorted(e for e in states if e.startswith(("automation.", "script.")))[:USES_MAX]
            res = await ha_ask([{"type": "config/entity_registry/list"}, *(_config_cmd(x) for x in ids)]) if ids else [None]
        except (aiohttp.ClientError, asyncio.TimeoutError, RuntimeError, OSError) as err:
            return web.json_response({"uses": uses or {}, "error": str(err)[:120]})
        by_device, by_regid = ub.registry_maps(res[0])
        uses = {}
        for x, r in zip(ids, res[1:]):
            found = [u for u in ub.uses_of(_cfg_of(r), by_device, by_regid) if u != x]
            if found:
                uses[x] = found
        store["uses"] = (time.time(), uses)
    return web.json_response({"uses": uses})


# ---------- own routines as real automations of Home Assistant (#548): haflows.py; the add-on only ever touches ids fp3d_… ----------
KEEP_BACKUPS = 20


def ha_sync_path(request) -> Path:
    return data_dir(request) / "ha-sync.json"          # what the add-on wrote last: {id: {flow, sent, seen}}


def ha_backup(request, kind: str, cid: str, cfg) -> None:
    """the old version of an automation or scene before it is overwritten or deleted (the last few kept)"""
    folder = data_dir(request) / "ha-backup"
    folder.mkdir(parents=True, exist_ok=True)
    write_json_atomic(folder / f"{time.strftime('%Y%m%d-%H%M%S')}-{kind}-{cid}.json", cfg)
    for old in sorted(folder.glob("*.json"))[:-KEEP_BACKUPS]:
        old.unlink(missing_ok=True)


async def ha_config(method: str, kind: str, cid: str, body=None, theirs=False):
    """Home Assistant's editor of automations or scenes (REST, as its own pages use it): (status, answer); 0 when there was no answer.
    theirs: one made in Home Assistant may be written or deleted too; only when an editor asked for exactly that one (#564), the old
    version kept first (ha_backup)"""
    if not hf.ours(cid) and method != "GET" and not theirs:
        return 403, {"message": "not ours"}           # never write or delete what somebody else made, unless asked for
    try:
        async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=20)) as s:
            async with s.request(method, f"{HA_API}/config/{kind}/config/{cid}", headers=ha_headers(), json=body) as r:
                text = await r.text()
                try:
                    data = json.loads(text) if text else None
                except ValueError:
                    data = {"message": text[:200]}
                return r.status, data
    except (aiohttp.ClientError, asyncio.TimeoutError) as err:
        return 0, {"message": str(err)[:200] or type(err).__name__}


async def ha_call(domain: str, service: str, data: dict, request=None, src=None, name=None, ents=None) -> bool:
    """one call of a service with its data (an automation triggered, switched on or off, a scene applied); ha_service above is the
    garden's (#533), with an entity only. request and src: kept in 📜 Protokoll (name: the routine or scene; ents: the devices it is
    about when the data does not name them, a scene tried)"""
    ok, why = False, None
    if request is not None and src:
        cmd_before(request, src, name, service, {**data, "entity_id": ents} if ents else data, current_user(request)["name"])
    try:
        async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=15)) as s:
            async with s.post(f"{HA_API}/services/{domain}/{service}", headers=ha_headers(), json=data) as r:
                ok, why = r.status < 400, str(r.status)
    except (aiohttp.ClientError, asyncio.TimeoutError) as err:
        why = f"{type(err).__name__}: {err}"
    if request is not None and src:
        cmd_log(request, src, name, domain, service, {**data, "entity_id": ents} if ents else data, ok, why, current_user(request)["name"])
    return ok


def _fresh_states(app):
    app[KEY_RULES].pop("states", None)


async def ha_auto_entity(app, cid: str, fresh: bool = False) -> str | None:
    """the entity of the automation (or scene) with this id in Home Assistant's editor"""
    if fresh:
        _fresh_states(app)
    states = await ha_states_cached(app)
    return next((e for e, s in states.items() if (s.get("attributes") or {}).get("id") == cid and e.startswith(("automation.", "scene."))), None)


def ha_notify_targets(request):
    """where an automation's message goes: Home Assistant's notify services and entities the settings tick, or None: the add-on sends it
    itself (WhatsApp, Telegram; the automation fires the event fp3d_notify)"""
    cfg = notify_cfg(request)
    if cfg.get("via") != "ha" or an.ready({**cfg, "on": True}):
        return None
    return {"services": list(cfg.get("services") or []), "entities": list(cfg.get("entities") or [])}


async def ha_sync_flows(request, flows: list, force=(), days=()) -> dict:
    """the routines with ha: true written as automations of Home Assistant, the ones no longer wanted deleted, each set on or off:
    {routine id: {ok, ids, problems, missing} | {problems} (cannot be done there) | {conflict: [ids]} (changed in Home Assistant since the
    add-on wrote it: written only when the page says so, force) | {error}}"""
    mine = [f for f in flows if f["ha"]]
    path = ha_sync_path(request)
    record = read_json(path, {})
    record = record if isinstance(record, dict) else {}
    if not SUPERVISOR_TOKEN:
        return {f["id"]: {"error": "nohass"} for f in mine}
    try:
        ctx = hf.context(await rules_rooms(request.app), await ha_states_cached(request.app),
                         weather=rules_weather(request.app, await ha_states_cached(request.app)), notify=ha_notify_targets(request),
                         lang=notify_lang(request), days=list(days))
    except (aiohttp.ClientError, asyncio.TimeoutError, RuntimeError, OSError) as err:
        return {f["id"]: {"error": str(err)[:120] or "nohass"} for f in mine}
    out, desired, owner, keep = {}, {}, {}, set()
    for f in mine:
        c = hf.compile_flow(f, ctx)
        if not c["ok"]:                                  # nothing of it written; what it had in Home Assistant stays as it was
            out[f["id"]] = {"problems": c["problems"]}
            keep |= {cid for cid, v in record.items() if isinstance(v, dict) and v.get("flow") == f["id"]}
            continue
        out[f["id"]] = {"ok": True, "ids": [a["id"] for a in c["autos"]], "problems": c["problems"]}
        for a in c["autos"]:
            desired[a["id"]], owner[a["id"]] = a, f["id"]
    plan = hf.sync_plan(desired, {k: v for k, v in record.items() if k not in keep and isinstance(v, dict)})
    written = []
    for cid in plan["write"]:
        fid = owner[cid]
        if not out[fid].get("ok"):
            continue
        status, cur = await ha_config("GET", "automation", cid)
        if status == 200 and isinstance(cur, dict):
            seen = (record.get(cid) or {}).get("seen")
            if seen and hf.sig(cur) != seen and fid not in force:
                out[fid] = {"conflict": [*out[fid].get("conflict", []), cid]}
                continue
            ha_backup(request, "automation", cid, cur)
        status, res = await ha_config("POST", "automation", cid, desired[cid])
        if status != 200:
            out[fid] = {"error": ((res or {}).get("message") if isinstance(res, dict) else None) or f"Home Assistant: {status or 'no answer'}"}
            continue
        status, cur = await ha_config("GET", "automation", cid)
        record[cid] = {"flow": fid, "sent": hf.sig(desired[cid]), "seen": hf.sig(cur if status == 200 and isinstance(cur, dict) else desired[cid])}
        written.append(cid)
    for cid in plan["delete"]:
        status, cur = await ha_config("GET", "automation", cid)
        if status == 200 and isinstance(cur, dict):
            ha_backup(request, "automation", cid, cur)
            status, _ = await ha_config("DELETE", "automation", cid)
        if status in (200, 404):
            record.pop(cid, None)
    write_json_atomic(path, record)
    if desired:                                        # Home Assistant loads them a moment after: then on or off as the routine says
        for _ in range(12):
            _fresh_states(request.app)
            states = await ha_states_cached(request.app)
            ents = {(s.get("attributes") or {}).get("id"): e for e, s in states.items() if e.startswith("automation.")}
            if all(cid in ents for cid in written):
                break
            await asyncio.sleep(0.5)
        for f in mine:
            res = out[f["id"]]
            for cid in res.get("ids") or []:
                e = ents.get(cid)
                if not e:
                    res["missing"] = True               # Home Assistant does not load automations.yaml (configuration.yaml)
                elif (states[e].get("state") == "on") != f["on"]:
                    await ha_call("automation", "turn_on" if f["on"] else "turn_off", {"entity_id": e})
        _fresh_states(request.app)
    return out


# ---------- scenes made in the dashboard as real scenes of Home Assistant (#549): scenes.py; since #564 an editor may also change or delete
# one made in Home Assistant (asked for that one, the old version kept first, "↶ Wiederherstellen": api/ha-restore) ----------
SCENE_ID = re.compile(r"^[A-Za-z0-9_]{1,80}$")


async def get_scene(request):
    """one scene of Home Assistant's editor as the scene editor shows it (editors); kept: how many of its devices the editor cannot show"""
    if not await can_edit(request):
        return forbidden()
    cid = request.match_info["id"]
    if not SCENE_ID.match(cid):
        return web.json_response({"error": "bad id"}, status=400)
    if not SUPERVISOR_TOKEN:
        return web.json_response({"error": "nohass"}, status=503)
    status, cfg = await ha_config("GET", "scene", cid)
    model = sc.from_ha(cfg) if status == 200 else None
    if not model:
        return web.json_response({"error": "not found"}, status=404)
    return web.json_response({"id": cid, "ours": hf.ours(cid), "scene": model, "kept": sc.hidden(cfg)})


async def put_scene(request):
    """a scene saved in Home Assistant (editors): a new one (id "new"), one of the add-on's own, or one made in Home Assistant (#564: in
    place, what the editor cannot show stays, scenes.merge_ha); the old version kept first"""
    if not await can_edit(request):
        return forbidden()
    cid = request.match_info["id"]
    if cid == "new":
        cid = sc.new_id()
    elif not SCENE_ID.match(cid):
        return web.json_response({"error": "bad id"}, status=400)
    theirs = not hf.ours(cid)
    try:
        model = sc.clean_model(await request.json())
    except ValueError:
        model = None
    if not model:
        return web.json_response({"error": "a name and at least one device expected"}, status=400)
    if not SUPERVISOR_TOKEN:
        return web.json_response({"error": "nohass"}, status=503)
    status, cur = await ha_config("GET", "scene", cid)
    if status == 200 and isinstance(cur, dict):
        ha_backup(request, "scene", cid, cur)
    elif theirs:
        return web.json_response({"error": "yaml"}, status=404)          # not in Home Assistant's editor (scenes.yaml): never made anew
    body = sc.merge_ha(cid, model, cur) if theirs else sc.to_ha(cid, model)
    status, res = await ha_config("POST", "scene", cid, body, theirs=theirs)
    if status != 200:
        return web.json_response({"error": ((res or {}).get("message") if isinstance(res, dict) else None) or f"Home Assistant: {status or 'no answer'}"}, status=502)
    e = None
    for _ in range(10):                                  # Home Assistant loads it a moment after
        e = await ha_auto_entity(request.app, cid, fresh=True)
        if e:
            break
        await asyncio.sleep(0.5)
    return web.json_response({"ok": True, "id": cid, "entity": e, "missing": e is None})


async def delete_scene(request):
    """a scene deleted in Home Assistant (editors; the old version kept for "↶ Wiederherstellen"): the add-on's own, or since #564 one made
    in Home Assistant's editor"""
    return await _ha_delete(request, "scene")


async def delete_automation(request):
    """an automation made in Home Assistant's editor deleted there (editors, #564; the old version kept for "↶ Wiederherstellen"); the
    add-on's own (fp3d_…) belong to its routines and are deleted with them"""
    if hf.ours(request.match_info["id"]):
        return web.json_response({"error": "routine"}, status=403)
    return await _ha_delete(request, "automation")


async def _ha_delete(request, kind: str):
    if not await can_edit(request):
        return forbidden()
    cid = request.match_info["id"]
    if not SCENE_ID.match(cid):
        return web.json_response({"error": "bad id"}, status=400)
    if not SUPERVISOR_TOKEN:
        return web.json_response({"error": "nohass"}, status=503)
    status, cur = await ha_config("GET", kind, cid)
    if status == 404 and not hf.ours(cid):
        return web.json_response({"error": "yaml"}, status=404)          # in a file of its own: only Home Assistant's YAML can change it
    if status == 200 and isinstance(cur, dict):
        ha_backup(request, kind, cid, cur)
        status, _ = await ha_config("DELETE", kind, cid, theirs=True)
    if kind == "automation":
        request.app[KEY_RULES].pop("autos", None)                       # the list of automations asks Home Assistant again
        request.app[KEY_RULES].pop("uses", None)
    _fresh_states(request.app)
    return web.json_response({"ok": status in (200, 404)}, status=200 if status in (200, 404) else 502)


def ha_backup_latest(request, kind: str, cid: str):
    """the newest kept old version of an automation or scene (ha_backup), or None"""
    files = sorted((data_dir(request) / "ha-backup").glob(f"*-{kind}-{cid}.json"))
    return read_json(files[-1], None) if files else None


async def post_ha_restore(request):
    """"↶ Wiederherstellen" (#564): a scene or an automation deleted from the dashboard written back to Home Assistant from the add-on's
    newest backup of it (editors)"""
    if not await can_edit(request):
        return forbidden()
    try:
        body = await request.json()
    except ValueError:
        body = None
    kind, cid = (body or {}).get("kind"), (body or {}).get("id")
    if kind not in ("scene", "automation") or not isinstance(cid, str) or not SCENE_ID.match(cid) or (kind == "automation" and hf.ours(cid)):
        return web.json_response({"error": "bad request"}, status=400)
    if not SUPERVISOR_TOKEN:
        return web.json_response({"error": "nohass"}, status=503)
    cfg = ha_backup_latest(request, kind, cid)
    if not isinstance(cfg, dict):
        return web.json_response({"error": "no backup"}, status=404)
    status, res = await ha_config("POST", kind, cid, cfg, theirs=True)
    if status != 200:
        return web.json_response({"error": ((res or {}).get("message") if isinstance(res, dict) else None) or f"Home Assistant: {status or 'no answer'}"}, status=502)
    if kind == "automation":
        request.app[KEY_RULES].pop("autos", None)
        request.app[KEY_RULES].pop("uses", None)
    _fresh_states(request.app)
    return web.json_response({"ok": True})


async def post_scene_try(request):
    """▶ Ausprobieren: the scene shown at once without saving it (scene.apply); not for a user who may not switch"""
    if "control" in user_locks(request) or only_look(request, "scene"):
        return web.json_response({"error": "locked"}, status=403)
    try:
        model = sc.clean_model(await request.json())
    except ValueError:
        model = None
    if not model:
        return web.json_response({"error": "a name and at least one device expected"}, status=400)
    if not SUPERVISOR_TOKEN:
        return web.json_response({"error": "nohass"}, status=503)
    data = sc.apply_data(model)
    return web.json_response({"ok": await ha_call("scene", "apply", data, request, "scene", model.get("name"), list(data["entities"]))})


# ---------- 🚆 the card "Zug" (#550): the departures of a station (trains.py), or of a sensor of "DB Infoscreen" ----------
_TRAINS: dict = {}       # (station, via) -> (time, answer): asked at most once a minute, for every screen together
TRAIN_KEEP = 60


def train_reply(request, answer: dict, key: str):
    """the answer, with ?mine=07:12 also what the railway said of "mein Zug" when it was last listed (seen: {at, train, dest, platform}):
    the card shows it while it is still hours away (tomorrow morning). Kept in trains-seen.json."""
    mine = request.query.get("mine", "")
    if not tr.HHMM.match(mine):
        return web.json_response(answer)
    path, k = data_dir(request) / "trains-seen.json", f"{key}|{mine}"
    seen = read_json(path, {})
    seen = seen if isinstance(seen, dict) else {}
    if tr.remember(seen, k, tr.mine_of(answer.get("rows"), mine), time.time()):
        write_json_atomic(path, seen)
    return web.json_response({**answer, "seen": seen.get(k)})


async def get_train(request):
    """the next departures of a station towards via (asked from the add-on, not the browser), or of a sensor of DB Infoscreen:
    {rows: [...], at (seconds), source: "dbf" | "sensor", error, seen (with ?mine, train_reply)}"""
    sensor = request.query.get("sensor", "")
    if sensor:
        if not ub.ENTITY.match(sensor) or not sensor.startswith("sensor."):
            return web.json_response({"error": "sensor expected"}, status=400)
        if not SUPERVISOR_TOKEN:
            return web.json_response({"rows": [], "source": "sensor", "error": "nohass", "at": round(time.time())})
        try:
            async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=15)) as s:
                async with s.get(f"{HA_API}/states/{sensor}", headers=ha_headers()) as r:
                    st = await r.json() if r.status == 200 else None
        except (aiohttp.ClientError, asyncio.TimeoutError, ValueError):
            st = None
        rows = tr.from_sensor((st or {}).get("attributes"))
        return train_reply(request, {"rows": rows, "source": "sensor", "error": "" if st else "sensor", "at": round(time.time())}, f"s|{sensor}")
    station, via = tr.clean_text(request.query.get("station")), tr.clean_text(request.query.get("via"))
    if not station:
        return web.json_response({"error": "station expected"}, status=400)
    key = (station.lower(), via.lower())
    at, answer = _TRAINS.get(key, (0, None))
    if answer is None or time.time() - at > TRAIN_KEEP:
        try:
            async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=15)) as s:
                async with s.get(tr.url(DBF_URL, station, via), headers={"Accept": "application/json", "User-Agent": "3D-Floorplan Home Assistant add-on"}) as r:
                    text = await r.text()
            try:
                data = json.loads(text)
            except ValueError:
                data = None
            err = tr.error_of(data) or ("" if r.status == 200 and isinstance(data, dict) else f"{r.status}")
            answer = {"rows": tr.rows(data), "source": "dbf", "error": err, "at": round(time.time())}
        except (aiohttp.ClientError, asyncio.TimeoutError) as e:
            answer = {"rows": (answer or {}).get("rows", []), "source": "dbf", "error": str(e)[:120] or "offline", "at": round(time.time())}
        _TRAINS[key] = (time.time(), answer)
        for old in sorted(_TRAINS, key=lambda k: _TRAINS[k][0])[:-30]:      # a few stations kept, not every one ever typed
            _TRAINS.pop(old, None)
    return train_reply(request, answer, "|".join(key))


async def timeline_allowed(request) -> bool:
    return "timeline" not in user_locks(request)


async def get_timeline(request):
    """The recorded days (newest first), whether recording is on and where the files are."""
    if not await timeline_allowed(request):
        return forbidden()
    s = validate_settings(read_settings(request))
    rec = request.app[KEY_TIMELINE].get("rec")
    return web.json_response({"days": await asyncio.to_thread(tl.list_days, timeline_dir(request)), "on": s["timelineOn"],
                              "keepDays": s["timelineKeepDays"], "recording": bool(rec and rec.day), "ha": bool(SUPERVISOR_TOKEN),
                              "folder": "addon_configs/…_floorplan3d/timeline"})


async def get_log(request):
    """📜 Protokoll (devlog.py): the events of a day (?day=YYYY-MM-DD, today when none), or of the last recorded days up to it (?days=2…31),
    from the files of the recording, the newest last; only who may edit (it says when somebody was at home and what was switched)"""
    if not await can_edit(request):
        return forbidden()
    s = validate_settings(read_settings(request))
    rec = request.app[KEY_TIMELINE].get("rec")
    tz = rec.tz if rec else None
    folder = timeline_dir(request)
    want = request.query.get("day") or tl.day_of(time.time(), tz)
    if not tl.DAY.match(want):
        return web.json_response({"error": "bad day"}, status=400)
    try:
        n = max(1, min(31, int(request.query.get("days") or 1)))
    except ValueError:
        n = 1
    days = await asyncio.to_thread(tl.list_days, folder)
    pick = [d["day"] for d in days if d["day"] <= want and (n > 1 or d["day"] == want)][:n][::-1]      # the oldest first
    if rec:
        await asyncio.to_thread(rec.flush)              # what happened in the last seconds is in the file too
    lines = []
    for d in pick:
        lines += await asyncio.to_thread(tl.read_day, folder, d)
    resp = web.json_response({"days": days, "day": want, "n": n, "from": pick[0] if pick else want, "events": dl.events(lines), "on": s["timelineOn"],
                              "keepDays": s["timelineKeepDays"], "recording": bool(rec and rec.day), "ha": bool(SUPERVISOR_TOKEN), "now": time.time(),
                              "version": (mf.load_manifest(Path(__file__).parent) or {}).get("version")})
    resp.enable_compression()
    return resp


async def get_timeline_day(request):
    """One day: {day, start, end, lines} (start/end: epoch seconds of its midnights). ?download=1: the file itself."""
    if not await timeline_allowed(request):
        return forbidden()
    day = request.match_info["day"]
    if not tl.DAY.match(day):
        return web.json_response({"error": "bad day"}, status=400)
    folder = timeline_dir(request)
    p = folder / f"{day}.jsonl"
    if not p.is_file():
        return web.json_response({"error": "not recorded"}, status=404)
    if request.query.get("download"):
        return web.FileResponse(p, headers={"Content-Disposition": f'attachment; filename="floorplan3d-timeline-{day}.jsonl"',
                                            "Content-Type": "application/x-ndjson"})
    rec = request.app[KEY_TIMELINE].get("rec")
    tz = rec.tz if rec else None
    if rec:
        await asyncio.to_thread(rec.flush)              # what happened in the last seconds is in the file too
    lines = await asyncio.to_thread(tl.read_day, folder, day)
    resp = web.json_response({"day": day, "start": tl.day_start(day, tz), "end": tl.day_start(tl.next_day(day), tz), "now": time.time(), "lines": lines})
    resp.enable_compression()
    return resp


# ---------- version and checksums: is this really the version I think it is? ----------
CHANNEL = chn.channel_of(os.environ.get("FP_CHANNEL"))   # "stable" (the normal add-on), "beta" or "" (a test): channel.py
# the normal add-on compares itself with the last released version, the beta with the newest one
MANIFEST_URL = os.environ.get("MANIFEST_URL") or chn.manifest_url(CHANNEL)
KEY_CHANNEL = web.AppKey("channel", chn.Watch)


def beta_paused(request) -> bool:
    """True while this is the beta and the normal add-on runs too (or the beta has not asked yet): it switches nothing by itself then"""
    w = app_state(request).get(KEY_CHANNEL)
    return bool(w and w.paused())


async def channel_watcher(app):
    """Background task: the normal add-on says it runs, the beta listens (channel.py). Only with Home Assistant."""
    app[KEY_CHANNEL] = chn.Watch(CHANNEL, (mf.load_manifest(Path(__file__).parent) or {}).get("version"), ha=bool(SUPERVISOR_TOKEN))
    task = asyncio.create_task(chn.run(app[KEY_CHANNEL], connect=_HaSocket)) if SUPERVISOR_TOKEN and CHANNEL else None
    yield
    if task:
        task.cancel()


async def get_channel(request):
    """normal or beta, and whether the beta pauses: {channel, state, stable}"""
    w = request.app.get(KEY_CHANNEL)
    return web.json_response(w.info() if w else {"channel": CHANNEL or None, "state": None, "stable": None})


CONNECTOR_HEADER = "X-Floorplan3d-Connector"            # the Container integration's version, on every request it passes on (#744)
VERSION_TEXT = re.compile(r"^\d{1,4}(\.\d{1,4}){1,3}([-+][0-9A-Za-z.-]{1,20})?$")


def connector_version(request):
    """the version of the Home Assistant integration 3D Floorplan (Container) this request came through, or None (not through it)"""
    v = request.headers.get(CONNECTOR_HEADER, "").strip()
    return v if VERSION_TEXT.match(v) else None


async def get_version(request):
    """Version, build checksum, the check of the files that are really installed and the checksums of the files the browser loads.
    `connector`: the version of the Container integration the page is opened through (#744; the dialog says when it differs)."""
    m = mf.load_manifest(Path(__file__).parent)
    connector = connector_version(request)
    if not m:
        return web.json_response({"known": False, "version": "?", "buildHash": "", "short": "?", "channel": CHANNEL or None,
                                  "connector": connector})
    server = await asyncio.to_thread(mf.compare, Path(__file__).parent, m)
    static = {k[len("static/"):]: v for k, v in m["files"].items() if k.startswith("static/") and not k.startswith("static/vendor/")}
    return web.json_response({"known": True, "version": m["version"], "buildHash": m["buildHash"], "short": m["buildHash"][:7],
                              "server": server, "staticFiles": static, "channel": CHANNEL or None, "connector": connector})


async def auth_version(request):
    """Only the version and the channel, without a login (under /auth/, like the login itself): the Home Assistant integration
    3D Floorplan (Container) compares it with its own and says in Settings → Repairs which of the two to update (#744)."""
    m = mf.load_manifest(Path(__file__).parent)
    return web.json_response({"version": (m or {}).get("version") or "?", "channel": CHANNEL or None},
                             headers={"Cache-Control": "no-store"})


async def get_version_remote(request):
    """Compare this add-on with the manifest on GitHub (main: the newest version, or for the normal add-on the last released one). Only for
    editors: it makes a request to the internet."""
    if not await can_edit(request):
        return forbidden()
    local = mf.load_manifest(Path(__file__).parent)
    if not local:
        return web.json_response({"state": "unknown"})
    try:
        async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=8)) as sess:
            async with sess.get(MANIFEST_URL, headers={"Cache-Control": "no-cache"}) as r:
                if r.status != 200:
                    return web.json_response({"state": "unreachable", "status": r.status})
                remote = json.loads(await r.text())
        if not isinstance(remote, dict) or not isinstance(remote.get("buildHash"), str):
            return web.json_response({"state": "unreachable"})
    except (aiohttp.ClientError, asyncio.TimeoutError, ValueError, OSError):
        return web.json_response({"state": "unreachable"})
    return web.json_response({"state": mf.relation(local, remote), "version": str(remote.get("version", "")), "short": remote["buildHash"][:7]})


# ---------- property import (JSON / GeoJSON -> new house) and export ----------
APP_DIR = Path(__file__).parent
EXAMPLE_NAME = re.compile(r"^[a-z0-9_-]{1,40}$")
GEOJSON_TYPES = {"FeatureCollection", "Feature", "Polygon", "MultiPolygon", "GeometryCollection"}


def _import_response(report, summary, **extra):
    return {"summary": summary, "warnings": report.warnings, "errors": report.errors, **extra}


async def post_import(request):
    """Build a NEW house from a property description. ?dryRun=1 only checks and reports. Existing houses are never touched."""
    if not await can_edit(request):
        return forbidden()
    try:
        data = await request.json()
    except ValueError:
        return web.json_response({"error": "invalid JSON", "errors": [{"path": "$", "message": "not valid JSON"}], "warnings": []}, status=400)
    converted = False
    if isinstance(data, dict) and data.get("type") in GEOJSON_TYPES:
        try:
            data = importer.geojson_to_property(data, str(request.query.get("name") or "Haus vom Grundstück")[:60])
            converted = True
        except ValueError as err:
            return web.json_response({"error": str(err), "errors": [{"path": "$", "message": str(err)}], "warnings": []}, status=400)
    layout, plot, report, summary = importer.build_layout(data)
    if layout is None:
        return web.json_response(_import_response(report, summary, error="the description has errors", ok=False), status=400)
    name = str(request.query.get("name") or (data.get("name") if isinstance(data, dict) else "") or "Importiertes Haus").strip()[:60] or "Importiertes Haus"
    if request.query.get("dryRun") in ("1", "true"):
        return web.json_response(_import_response(report, summary, ok=True, dryRun=True, name=name, fromGeoJSON=converted))
    houses = houses_index(request)
    if len(houses) >= MAX_HOUSES:
        return web.json_response({"error": "too many houses", "errors": [{"path": "$", "message": f"at most {MAX_HOUSES} houses"}], "warnings": []}, status=400)
    hid = secrets.token_hex(4)
    write_json_atomic(house_file(request, hid), layout)
    houses.append({"id": hid, "name": name})
    save_houses(request, houses)
    return web.json_response(_import_response(report, summary, ok=True, id=hid, name=name, fromGeoJSON=converted))


async def get_export_property(request):
    """The house as property JSON (walls explicit), so it can be edited by hand or by a script and imported again."""
    if not await can_edit(request):
        return forbidden()
    hid = pick_house(request)
    if hid is None:
        return web.json_response({"error": "unknown house"}, status=404)
    name = next((h["name"] for h in houses_index(request) if h["id"] == hid), "Haus")
    data = importer.layout_to_property(read_json(house_file(request, hid), EMPTY_LAYOUT), name)
    return web.Response(text=json.dumps(data, ensure_ascii=False, indent=1), content_type="application/json",
                        headers={"Content-Disposition": f'attachment; filename="floorplan3d-property-{hid}.json"'})


async def get_import_schema(request):
    return web.FileResponse(APP_DIR / "property.schema.json")


async def get_import_example(request):
    name = request.match_info["name"]
    path = APP_DIR / "examples" / f"{name}.json"
    if not EXAMPLE_NAME.match(name) or not path.is_file():
        return web.json_response({"error": "unknown example"}, status=404)
    return web.FileResponse(path)


# ---------- 🎬 the video guide (guide.py): a copy for without internet, saved by an admin ----------

KEY_GUIDE = web.AppKey("guide", vg.Job)


def guide_dir(request) -> Path:
    return request.app[KEY_DATA] / "guide"


async def get_guide(request):
    """is there a saved copy of the video guide, is a download running (only for those who may edit: the button is theirs)"""
    if not await can_edit(request):
        return forbidden()
    return web.json_response(vg.status(guide_dir(request), request.app[KEY_GUIDE]))


async def post_guide(request):
    """📥 save the guide in one language (de or en) into the add-on; runs in the background, GET api/guide tells how far"""
    if not await can_edit(request):
        return forbidden()
    job = request.app[KEY_GUIDE]
    body = await request.json() if request.can_read_body else {}
    lang = body.get("lang") if body.get("lang") in vg.LANGS else "en"
    if not job.running():
        job.start(lang)
        timeout = aiohttp.ClientTimeout(total=1800, sock_read=60)
        job.task = asyncio.create_task(vg.download(guide_dir(request), lang, job, lambda: aiohttp.ClientSession(timeout=timeout), vg.URL))
    return web.json_response(vg.status(guide_dir(request), job))


async def delete_guide(request):
    """🗑 remove the saved copy (the button then opens the guide on the internet again)"""
    if not await can_edit(request):
        return forbidden()
    job = request.app[KEY_GUIDE]
    if job.task and not job.task.done():
        job.task.cancel()
    shutil.rmtree(guide_dir(request), ignore_errors=True)
    job.state, job.error = "idle", None
    return web.json_response(vg.status(guide_dir(request), job))


async def get_guide_file(request):
    """the saved copy: guide/ (its page), guide/guide.json, guide/<lang>/<clip>.small.mp4 and .jpg; nothing else"""
    name = request.match_info.get("name") or "index.html"
    f = guide_dir(request) / name
    if not vg.allowed(name) or not f.is_file():
        raise web.HTTPNotFound()
    return web.FileResponse(f, headers={"Cache-Control": "no-cache"})


def make_app(data_path: Path | None = None, config_path: Path | None = None) -> web.Application:
    app = web.Application(client_max_size=max(MAX_LAYOUT_BYTES, MAX_BG_BYTES + 1024 * 1024), middlewares=[login_gate])
    app[KEY_DATA] = Path(data_path or os.environ.get("DATA_DIR", "./data"))
    app[KEY_CONFIG] = Path(config_path or os.environ.get("CONFIG_DIR") or ("/config" if Path("/config").is_dir() else app[KEY_DATA] / "addon_config"))
    app[KEY_LIVE] = LiveHub()
    app[KEY_TIMELINE] = {}
    app[KEY_PAGES] = {}
    app[KEY_FULL] = {}
    app[KEY_GUIDE] = vg.Job()
    app.on_startup.append(seed_users_file)
    app.on_response_prepare.append(no_stale_files)
    app.on_cleanup.append(stop_live)
    app.cleanup_ctx.append(channel_watcher)            # first: the others ask it whether the beta pauses
    app.cleanup_ctx.append(backup_scheduler)
    app.cleanup_ctx.append(timeline_recorder)
    app.cleanup_ctx.append(rename_watcher)
    app.cleanup_ctx.append(alarm_notifier)
    app.cleanup_ctx.append(guard_watcher)
    app.cleanup_ctx.append(household_teller)
    app.cleanup_ctx.append(month_reporter)
    app.cleanup_ctx.append(garden_timer)
    app.cleanup_ctx.append(rules_runner)
    app.add_routes([
        web.get("/", index),                              # with fingerprints; /index.html stays the plain file (the version check compares it)
        web.get("/auth/login", auth_login),
        web.get("/auth/callback", auth_callback),
        web.get("/auth/logout", auth_logout),
        web.get("/auth/version", auth_version),            # no login: for the Container integration's version check (#744)
        web.get("/api/users-file", get_users_file),
        web.post("/api/users-file/sync", sync_users_file),
        web.get("/api/layout", get_layout),
        web.put("/api/layout", put_layout),
        web.get("/api/houses", get_houses),
        web.post("/api/houses", post_house),
        web.patch("/api/houses/{id}", patch_house),
        web.delete("/api/houses/{id}", delete_house),
        web.get("/api/backup", get_backup),
        web.post("/api/backup", post_backup),               # the restore: no size limit (post_backup, #693)
        web.get("/api/version", get_version),
        web.get("/api/version/remote", get_version_remote),
        web.get("/api/channel", get_channel),
        web.get("/api/backups", get_backups),
        web.post("/api/backups", post_backups),
        web.post("/api/backups/test", post_backups_test),
        web.post("/api/backups/restore", post_backups_restore),
        web.get("/api/timeline", get_timeline),
        web.get("/api/log", get_log),                       # 📜 Protokoll (devlog.py)
        web.get("/api/timeline/{day}", get_timeline_day),
        web.get("/api/backups/{name}", get_backup_file),
        web.delete("/api/backups/{name}", delete_backup_file),
        web.post("/api/import", post_import),
        web.get("/api/import/schema", get_import_schema),
        web.get("/api/import/examples/{name}", get_import_example),
        web.get("/api/export/property", get_export_property),
        web.get("/api/me", get_me),
        web.get("/api/users", get_users),
        web.get("/api/settings", get_settings),
        web.put("/api/settings", put_settings),
        web.get("/api/models", list_models),
        web.post("/api/models", upload_model),
        web.get("/api/models/{name}", get_model),
        web.delete("/api/models/{name}", delete_model),
        web.post("/api/backgrounds", upload_background),
        web.get("/api/backgrounds/{name}", get_background),
        web.delete("/api/backgrounds/{name}", delete_background),
        web.get("/api/entities", get_entities),
        web.get("/api/live", live_ws),
        web.get("/api/areas", get_areas),
        web.get("/api/batteries", get_batteries),
        web.get("/api/signals", get_signals),
        web.post("/api/signals/on", post_signals_on),          # 📡 "Alle einschalten" (5.28.2)
        web.get("/api/energy/prefs", get_energy_prefs),
        web.get("/api/energy/meters", get_energy_meters),
        web.get("/api/monthreport", get_month_report),
        web.post("/api/monthreport/send", post_month_report_send),
        web.get("/api/energy/counters", get_energy_counters), web.post("/api/energy/counter", make_energy_counter),
        web.post("/api/energy/stats", post_energy_stats),
        web.post("/api/energy/levels", post_energy_levels),
        web.get("/api/forecast", get_forecast),
        web.get("/api/calendars", get_calendars),
        web.get("/api/agenda", get_agenda),
        web.get("/api/calendar/events", get_calendar_events),
        web.get("/api/history", get_history),
        web.get("/api/family", get_family),
        web.get("/api/family/{entity}/picture", get_family_picture),
        web.get("/api/pinboard", get_pinboard),
        web.post("/api/pinboard", post_pinboard),
        web.delete("/api/pinboard/{id}", delete_pinboard),
        web.get("/api/media/{entity}/picture", get_media_picture),
        web.get("/api/household", get_household),
        web.post("/api/household/ack", post_household_ack),
        web.post("/api/household/tell", post_household_tell),
        web.get("/api/garden", get_garden),
        web.post("/api/garden/water", post_garden_water),
        web.get("/api/todo", get_todo),
        web.get("/api/voice", get_voice),
        web.post("/api/voice/stt", post_voice_stt),
        web.post("/api/todo", post_todo),
        web.get("/api/notify", get_notify),
        web.put("/api/notify", put_notify),
        web.post("/api/notify/test", test_notify),
        web.post("/api/notify/tgchats", find_tg_chats),
        web.get("/api/piccards", get_piccards),                  # 🖼 Bildkarten fürs Handy (5.33.0)
        web.put("/api/piccards", put_piccards),
        web.post("/api/piccards/preview", preview_piccard),
        web.post("/api/piccards/test", test_piccard),
        web.get("/api/guard", get_guard),
        web.put("/api/guard", put_guard),
        web.post("/api/guard/arm", arm_guard),
        web.post("/api/guard/disarm", disarm_guard),
        web.get("/api/fullscreen", get_fullscreen),
        web.put("/api/fullscreen", put_fullscreen),
        web.post("/api/fullscreen/unlock", unlock_fullscreen),
        web.get("/api/rules", get_rules),
        web.get("/api/rules/trace", get_rules_trace),
        web.put("/api/rules", put_rules),
        web.post("/api/rules/room", post_rules_room),
        web.post("/api/rules/run", post_rules_run),
        web.get("/api/related", get_related),
        web.get("/api/automations", get_automations),
        web.get("/api/uses", get_uses),
        web.post("/api/scenes/try", post_scene_try),
        web.get("/api/train", get_train),
        web.get("/api/scenes/{id}", get_scene),
        web.put("/api/scenes/{id}", put_scene),
        web.delete("/api/scenes/{id}", delete_scene),
        web.delete("/api/automations/{id}", delete_automation),
        web.post("/api/ha-restore", post_ha_restore),
        web.post("/api/service", call_service),
        web.post("/api/tablet/screen", post_tablet_screen),
        web.get("/api/camera/{entity}", get_camera),
        web.get("/api/camera/{entity}/hls", get_camera_hls),
        web.get("/api/hls/{token}/{name:.+}", get_hls),
        web.get("/api/guide", get_guide),                   # 🎬 video guide (guide.py)
        web.post("/api/guide", post_guide),
        web.delete("/api/guide", delete_guide),
        web.get("/guide/", get_guide_file),
        web.get("/guide/{name:.+}", get_guide_file),
        web.static("/", STATIC_DIR, show_index=False),
    ])
    return app


if __name__ == "__main__":
    logging.basicConfig(level=os.environ.get("LOG_LEVEL", "info").upper())
    web.run_app(make_app(), host="0.0.0.0", port=PORT)
