import * as THREE from './vendor/three.module.min.js';
import { OrbitControls } from './vendor/controls/OrbitControls.js';
import { initImport } from './import.js';
import { initToolbar, TOOLS } from './toolbar.js';
import { decorate as decorateTools, markGroups } from './toolicons.js';
import { DEFAULT_LEGS } from './kitchen.js';
import { closetPreset } from './closet.js';
import { initAlertsUi } from './alertsui.js';
import { initSearch } from './search.js';
import { initBackups } from './backups.js';
import { initGuide } from './guideui.js';
import { initVersion } from './version.js';
import { initPower } from './power.js';
import { initEnergyUi } from './energyui.js';
import { initEnergyFlow } from './energyflowui.js';
import { energyBalance } from './energycalc.js';
import { energyUnits } from './energyunits.js';
import { initEnergyUnitsUi } from './energyunitsui.js';
import { initCompass } from './compass.js';
import { initOffline } from './offline.js';
import { leaveOut, unwatched, noWatchMarks, floorButtonName } from './nowatch.js';
import { initBadges } from './badges.js';
import { initKiosk } from './kiosk.js';
import { initTabletExtras } from './tabletextras.js';
import { kioskFor } from './kioskprefs.js';
import { initKioskForm } from './kioskprefsui.js';
import { rightAllows, rightsCss } from './userrights.js';
import { HOME } from './tabs.js';
import { cardOptions, initCardMode } from './cardmode.js';
import { initPhoneMenu, phoneView } from './phonemenu.js';
import { baseTheme, glassShown, initGlassWall, skyColors } from './glasstheme.js';
import { initModeBarFit } from './modebarfit.js';
import { initGlassDock } from './glassdock.js';
import { initPhoneNav } from './phonenav.js';
import { initPhoneStatus, PHONE_QUERY } from './phonestatus.js';
import { initSafeArea } from './safearea.js';
import { initCameras } from './cameras.js';
import { initRadar } from './radarui.js';
import { initFloorCards, columnZoom } from './floorcards.js';
import { initFloorRail } from './floorrail.js';
import { initHouses } from './houses.js';
import { initSettingsUi } from './settingsui.js';
import { initStartView } from './startview.js';
import { initBackground } from './background.js';
import { initPalettes } from './palettes.js';
import { floorOpenings as floorOpeningsOf, initBlocks } from './blocks.js';
import { initPlotUi } from './plotui.js';
import { buildYards } from './yard3d.js';
import { buildPlateaus } from './plateau3d.js';
import { groundAt, plateausOf, groundCut } from './levels.js';
import { YARD } from './yarddeco.js';
import { memoField, standsOn } from './terrain.js';
import { drapeLine } from './terrain3d.js';
import { initStairTool } from './stairtool.js';
import { initLiveControls, roomEntityIds as domainIds, scenesWith } from './livecontrols.js';
import { initLivePopup } from './livepopup.js';
import { initRoomPanel, roomOpeningSpans } from './roompanel.js';
import { initSheetView, roomViewDist } from './sheetview.js';
import { initPropFields } from './propfields.js';
import { initEntityPicker } from './entitypicker.js';
import { initObjList } from './objlist.js';
import { initRoomEntities } from './roomentities.js';
import { initProps, propsTitleKey } from './props.js';
import { initUiV2 } from './uiv2ui.js';
import { initOpenings, openKind, OPEN_KINDS, paneEntity, openingEntities } from './openings.js';
import { tiltEntity } from './windowtilt.js';
import { linkedEntities } from './shutters.js';
import { initCutaway } from './cutaway.js';
import { initSettings } from './settings.js';
import { initFloorPanel, newFloor } from './floorpanel.js';
import { hexVec, colorFromStops, roomLightMat as makeRoomLightMat, fillLights as fillRoomLights } from './roomlight.js';
import { paintFloor } from './floortex.js';                                      // floor coverings (#427)
import { initFacadeUi } from './finishui.js';                                    // the facade in the settings (#448)
import { initDoorSettings } from './looksui.js';                                // the house's doors in the settings (#754)
import { sweepTextures } from './finishtex.js';                                   // finishes of floors and walls (#448)
import { initRoomLabels } from './roomlabels.js';
import { lampLights, lampRgb } from './lamplight.js';
import { initEarth } from './earth.js';
import { initLightWells } from './lightwell3d.js';
import { wellsSvg } from './lightwell2d.js';
import { initSky } from './skyui.js';
import { roomReading, roomEntityIds, roomSummary, thermostatParts, roomLightIds } from './roomtiles.js';
import { sourceOf, sourceChoices } from './roomsource.js';   // where a room's temperature / humidity come from (#705)
import { initRoomTiles } from './roomtilesui.js';
import { initLightGroups } from './lightgroupsui.js';
import { initFavorites } from './favoritesui.js';
import { initWelcome } from './welcome.js';
import { initFirstSteps } from './firststepsui.js';
import { toPlace, firstUnlinked } from './firststeps.js';
import { nameMatches } from './roomname.js';
import { initTopMore } from './topmore.js';
import { openNanoEditor, DEFAULT_PANELS } from './nanoleaf.js';
import { canMoreInfo, openMoreInfo } from './moreinfo.js';
import { planPlacement, classify } from './autoplace.js';
import { RING_DEFAULT_INSET } from './ledring.js';
import { sectionEntity, pieceEntities, entityDevices as placedEntities, switchEntities } from './ledzones.js';
import { DEVICE_TYPES, catOf, makeModel, isCustom, baseSize } from './models.js';
import {
  OPENING_DEFAULTS, wallLength, projectOnWall, clampOpeningPos, openingOverlaps, fitOpeningWidth,
} from './walls.js';
import { t, setLanguage, loadLanguage, onLanguageLoaded, applyI18n, currentLanguage, fmtArea, fmtNum } from './i18n.js';
import { airLimit } from './climate.js';
import { createPlan } from './plan2d.js';
import { detectRooms, distToPoly, polyArea } from './rooms.js';
import { initRoofs } from './roofs.js';
import { initBalconies } from './balcony3d.js';
import { syncDormerWindows, openingWalls, dormerWindows, eaveOntoWall } from './dormerwin.js';
import { coverRoofFloor } from './attic.js';
import { initPlanRotate } from './planview.js';
import { initMultiSelect } from './multisel.js';
import { initNeighbors } from './neighbor.js';
import { WALL_TYPES, LED_LIKE, snapPoint, snapToWall as snapOnWall, ringAround } from './placement.js';
import { initNav, floorBoundsOf, houseBoundsOf, wallsCenterOf, findRoomByName as findRoomIn } from './nav.js';
import { stopMove as stopAtWalls, STOP_EXEMPT_BASE } from './collide.js';
import { badgeText, stateText as plainStateText } from './badgetext.js';
import { toWorld, stairHandles, stairLocal } from './stairs.js';
import { floorLabels, CARD_FIELDS } from './viewprefs.js';
import { applyLocks, lockedSettings } from './userlocks.js';
import { initTabsUi } from './tabsui.js';
import { initFullscreen } from './fullscreenui.js';
import { initCameraPage } from './pagecameras.js';
import { initEnergyPage } from './pageenergy.js';
import { initTodayPage } from './pagetoday.js';
import { initClimatePage } from './pageclimate.js';
import { initRoutinesPage } from './pageroutines.js';
import { initLogPage } from './pagelog.js';
import { initRulesUi } from './rulesui.js';
import { initFamilyPage } from './pagefamily.js';
import { initMediaPage } from './pagemedia.js';
import { initHouseholdPage } from './pagehousehold.js';
import { initMediaPrefs } from './mediaprefs.js';
import { placeOf } from './guard.js';
import { initPinboard } from './pinboardui.js';
import { initRoutinePrefs } from './routineprefs.js';
import { initDashboards } from './dashboards.js';
import { meterPart } from './energymetersui.js';
import { initTodayPrefs } from './todayprefs.js';
import { initPresencePrefs } from './presenceprefs.js';
import { initGuestUi } from './guestui.js';
import { initGuestView } from './guestview.js';
import { initAppUi } from './appui.js';
import { initHouseSpin } from './housespinui.js';
import { initCheckPage } from './pagecheck.js';
import { radioRows } from './radiomap.js';
import { appMode, PREF_KEY, START, ROOMS } from './appshell.js';
import { alarmPanel, weatherEntity } from './today.js';
import { roomIcon } from './roomgroups.js';
import { initDoorbellUi } from './doorbellui.js';
import { initDoorbellPrefs } from './doorbellprefs.js';
import { initOutdoorPrefs } from './outdoorprefs.js';
import { initVoiceUi } from './voiceui.js';
import { initVoicePrefs } from './voiceprefs.js';
import { initVoiceCheck } from './voicecheck.js';
import { initTapBalls } from './tapballs.js';
import { initLiveChannel, fetchAreas, fetchBatteries, fetchSignals, switchSignalsOn } from './livechannel.js';
import { initRadioUi } from './radioui.js';
import { initDeviceList } from './devicelist.js';
import { initTimeline } from './timelineui.js';
import { replayEntities } from './timeline.js';
import { initPersist } from './persist.js';
import { initFloorBuild, OUTDOOR } from './floorbuild.js';
import { initEditItems } from './edititems.js';
import { initUndoToast } from './undotoast.js';
import { initShortcuts } from './shortcuts.js';
import { initClipboard } from './clipboard.js';
import { initEnergySetup } from './energysetup.js';
import { initNotifyUi } from './notifyui.js';
import { initPicCards } from './piccardsui.js';
import { initMonthReportUi } from './monthreportui.js';
import { initSetGroups, openSettingsAt as openGroup, reveal } from './setgroups.js';
import { initSetControls } from './setcontrols.js';
import { initSetSections } from './setsections.js';
import { initGuardUi } from './guardui.js';
import { initVacationUi } from './vacationui.js';
import { viewOf, floorHas, roofOwner, roomOwners, pickBuilding, inheritedBuilding, areaShown } from './buildings.js';
import { cardShows, pageShows } from './buildingents.js';
import { initBuildingScope } from './buildingscope.js';
import { initBuildingsUi } from './buildingsui.js';
import { initPicking } from './picking.js';
import { batchModels, unbatch } from './meshmerge.js';
import { initLiveBatch } from './livebatch.js';
import { northOf } from './sunshade.js';
import { initPictures } from './picture.js';
import { initDraw3d } from './draw3d.js';
import { frameDue, shadowDue, dampingFor, MAX_STEP, IDLE_AFTER } from './frameloop.js';
import { initPerfHud } from './perfhud.js';
import { canvasSmooth } from './edges.js';
import { startEdges, initSmoothEdges } from './smoothedges.js';
import { floorsMode, floorElev, hasSlab, isCovered, underRoof, drawnFloors, liveFloors, initHouseFloors, storeyHeight } from './housefloors.js';
import { initHouseLoad } from './houseload.js';
import { roofRects, moveRoof, tagRoofMeshes, panelsOn, setRoofBox, stepTarget } from './roofmove.js';
import { defaultSettings, startup, toDisp as toDispOf, fromDisp as fromDispOf, fmtLen as fmtLenOf } from './appstate.js';
import { pointInPoly } from './roomclip.js';
import { HOLO, ringLook } from './modelfx.js';
import { textSprite as makeTextSprite, labelRes } from './labels.js';
import { heatMode, heatLook, paintHeat, pillTone, RUNNING } from './heating.js';
import { initOfflineMarks, offlineMarks } from './offlinemarks.js';
import { fxRgb as fxRgbOf, toState as toStateOf } from './entitystate.js';
import { normalizeLayout as normalizeLayoutOf, localizeDefaults as localizeDefaultsOf } from './layoutnorm.js';
import { initRenames } from './renames.js';
import { initMeasureTool } from './measuretool.js';
import { initLogin } from './login.js';
import { initRoomLock } from './roomlockui.js';
import { initRoofEdit } from './roofeditui.js';
import { showStatus } from './statusline.js';
import { setIconMode, setIconText } from './icons.js';
window.fp3dBooted = true;           // every module is loaded: the boot guard (bootguard.js) stands down (#328)
window.fp3dReadySupported = true;   // init() will report fp3dReady: the integration's boot splash can wait for it instead of guessing

/* ================= State ================= */
const floorH = () => storeyHeight(layout);   // the storey height (Geschosshöhe) of this house, 3 m unless set (#671, housefloors.js)
const params = new URLSearchParams(location.search);
const card = cardOptions(params);         // opened by the dashboard card (#13, cardmode.js): its options, else null

let settings = defaultSettings();      // the stored settings come over these (appstate.js)
const DEFAULT_LOOK = defaultSettings();
let layout = { version: 1, floors: [] };
let floorIdx = 0;
let returnToTool = null;          // after placing a device the Select tool is active for one click, then this tool comes back
let welcomeUi = null;           // the welcome card of an empty house (set up further down)
let firstSteps = null;          // 🧭 Erste Schritte (set up after the welcome card)
let mode = 'edit';                 // 'edit' | 'live'
let tool = 'select';
let uiV2 = null;                   // „Oberfläche 2“ (uiv2ui.js), set further down
let roomLocks = null;              // locked rooms and „Grundriss fertig“ (roomlockui.js, 5.1.0), set further down
let roomCtx = null;                // room whose entity list stays visible while one of its objects is selected
let lockedSel = false;            // selected from the side list: only that object reacts to the mouse
let selection = null;              // { kind: 'wall'|'room'|'device'|'opening', id }
let multiSel = null;               // Shift + click: several things at once (#211), see multisel.js
let deviceType = 'light';
let openingType = 'door';
let entityChoice = '';
let entities = [];
let areas = [];                      // Home Assistant areas: [{id, name, entities[]}]
let areaOf = {};                     // entity_id -> area id
let batteryOf = {};                  // entity_id -> the battery entity of its device (#376, the device overview)
let signals = { of: {}, off: [], offOf: {}, links: {}, matter: '' };   // 📡 the radio signal entity of each entity's device, the ones switched off (radioui.js, 5.17.0)
let offReasons = new Map();          // device / opening id -> why it is offline (offline.js), for the device overview
const fxRgb = (name) => fxRgbOf(name, settings.effectColors);            // the colour of a light effect (entitystate.js)
let states = {};                   // entity_id -> { state, unit }
let replayBack = null;             // security view: the mode and live states from before (timelineui.js), null while live
let lowWalls = false;
let halfCut = false;                   // half section: every wall is cut at half height, only the lower half stays
let is2d = false;                  // legacy top-down camera flag (the real 2D editor is plan2d.js)
let plan = null;                   // 2D blueprint editor
let layoutMode = '3d';             // '3d' | '2d' | 'split'
let me = { user: '', canEdit: true, room: null, view: 'all' };
let locks = new Set();                                    // what this user may not use (userlocks.js, from api/me)
let rights = {};                                          // what this user may switch per kind of device (userrights.js, from api/me, 5.13.0)
let tabletRoom = null;             // room name this screen is locked to (one tablet per room)

const $ = (s) => document.querySelector(s);
const uid = () => Math.random().toString(36).slice(2, 9);
const floor = () => layout.floors[floorIdx];
const groundIdx = () => Math.max(0, layout.floors.findIndex((f) => f.kind !== 'basement'));   // first floor above ground
const WALL_SEE = 0.3;                  // opacity of a wall between the camera and the room when the walls are made see-through
/** height of floor i; the whole-house view can pull the floors apart or stack them like a real house (setting houseFloors, housefloors.js) */
const elev = (i = floorIdx) => floorElev(i, groundIdx(), floorH(), floorsMode(settings, houseMode));
/** how clearly the floors below the open one show: dimmed (the setting), fully (stacked) */
const belowVis = () => (settings.belowMode === 'stacked' ? 1 : settings.belowVisibility);
let houseMode = false;                 // "whole house" view: every floor solid, nothing ghosted
const isLive = () => mode === 'live';

/* unit helpers – data is always stored in meters */
const imperial = () => settings.units === 'imperial';
const toDisp = (m) => toDispOf(m, imperial());       // metres <-> what is shown (appstate.js)
const fromDisp = (v) => fromDispOf(v, imperial());
const fmtLen = (m) => fmtLenOf(m, imperial());
/* input fields of the side panel and the entity picker: the code lives in propfields.js and entitypicker.js */
const { field, inp, lenInput, pickerField } = initPropFields({ snapshot: () => snapshot(), changed: () => changed(), toDisp: (m) => toDisp(m), fromDisp: (v) => fromDisp(v), imperial: () => imperial() });
const { entityPicker, addEntityOptions } = initEntityPicker({ t, areas: () => areas, areaOf: () => areaOf });

/* ================= Three.js setup ================= */
const canvas = $('#view');
/* Low-power mode for tablets / kiosk screens (Fire tablets ...): lower resolution, no antialiasing or shadows, 30 fps (every frame while
   the camera is moved by hand) and only ~2 fps while nothing happens (frameloop.js). Automatic for ?kiosk, ?room and touch screens;
   ⚙ "Performance on this device" (kept in this browser) or ?perf=high / ?perf=low overrides. */
const PERF_KEY = 'fp.perf';
let perfStored = 'auto';
try { perfStored = localStorage.getItem(PERF_KEY) || 'auto'; } catch { /* no storage */ }
const perfParam = params.get('perf') || (perfStored !== 'auto' ? perfStored : null);
const LOW = perfParam ? perfParam === 'low' : !!(params.get('kiosk') || params.get('room') || matchMedia('(pointer: coarse)').matches);
document.body.classList.toggle('low', LOW);
const EDGES = startEdges(params.get('edges'), LOW);              // how the edges are smoothed, ⚙ per device (#560, edges.js)
const renderer = new THREE.WebGLRenderer({ canvas, antialias: canvasSmooth(EDGES), alpha: true, powerPreference: 'high-performance' });
renderer.localClippingEnabled = true;                      // the ground is cut open on the camera's side
renderer.setPixelRatio(perfParam === 'low' ? 1 : LOW ? Math.min(devicePixelRatio, 1.25) : Math.min(devicePixelRatio, 3));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;                           // the sun stands still: shadows are drawn again only after a change (markShadows, #253)
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 500);
camera.position.set(9, 10, 12);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.minDistance = 1.5;
controls.maxPolarAngle = Math.PI / 2.02;

scene.add(new THREE.HemisphereLight(0xffffff, 0x334455, 0.9));
const sun = new THREE.DirectionalLight(0xffffff, 1.1);
sun.position.set(8, 16, 6);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -25, right: 25, top: 25, bottom: -25, near: 1, far: 60 });
scene.add(sun);

let grid = null;
const world = new THREE.Group();
/** empty a group and free the graphics memory of what was in it (geometry and textures). Without this every rebuild of
 *  the scene (a room or floor tapped, a state that needs a rebuild) kept the old copy on the graphics card, and tablets
 *  got slower and slower. Materials are left to the garbage collector, so their compiled shaders stay cached. */
function clearGroup(g) {
  g.traverse((o) => {
    if (o === g) return;
    o.geometry?.dispose();
    if (o.material) [].concat(o.material).forEach((m) => { for (const k of ['map', 'alphaMap', 'emissiveMap']) if (!m[k]?.userData.shared) m[k]?.dispose?.(); });   // the floor patterns are shared (#427)
  });
  g.clear();
}
const temp = new THREE.Group();
scene.add(world, temp);
let selHelper = null;
let sheetView = null;               // phones: shifts the picture above the room sheet (set up with the room panel)

function resize() {
  const r = canvas.getBoundingClientRect();
  if (!r.width || !r.height) return;
  renderer.setSize(r.width, r.height, false);
  camera.aspect = r.width / r.height;
  camera.updateProjectionMatrix();
  sheetView?.apply();                  // the phone's room sheet: keep the picture shifted to the new size
}
new ResizeObserver(resize).observe(canvas);

function themeColors() {
  if (settings.theme === 'holo') return { scene: 0x050d1c, gridA: 0x2a9fd6, gridB: 0x14508a };
  const dark = baseTheme(settings.theme) === 'dark';               // 🍏 Glas dunkel / hell build on dark / light (glasstheme.js)
  return { scene: dark ? 0x0f1419 : 0xe9edf1, gridA: dark ? 0x3a4756 : 0xb7c0c9, gridB: dark ? 0x232d38 : 0xd5dbe1 };
}
function rebuildGrid() {
  if (grid) { scene.remove(grid); grid.geometry.dispose(); }
  const c = themeColors();
  // a drawing aid in 3D only (the snapping uses settings.grid): lines at least 50 cm apart and see-through, else the many fine lines melt
  // into a dark floor that hides the lawn when seen from further away (#320)
  const size = 60, div = Math.round(size / Math.max(settings.grid, 0.5));
  grid = new THREE.GridHelper(size, isHolo() ? 60 : div, c.gridA, c.gridB);
  [].concat(grid.material).forEach((m) => { m.transparent = true; m.opacity = isHolo() ? 0.28 : 0.45; m.depthWrite = false; });
  scene.add(grid);
}

/* ================= Scene from data ================= */
const registry = new Map();       // id -> Object3D
const pickables = [];
const labelSprites = new Map();   // device id -> sprite
const tapBalls = initTapBalls({ ceiling: () => settings.wallHeight || 2.6, deviceClass: (e) => states[e]?.dc,
  labelsIn: (g) => [...labelSprites.values()].filter((sp) => sp.parent === g && sp.visible && !sp.userData.atWindow).map((sp) => sp.position) });   // live mode: a ball over everything that can be tapped (#238); a shutter's label is over its own ball (#335)
const openingHandles = new Map();   // opening id -> { mesh, outline }: unscaled hit boxes that stay usable when the wall is lowered
let cutawayWalls = [];            // { group, mid:[x,z], n:[nx,nz] } for the active floor

function mat(color, ghost, extra = {}) {
  return new THREE.MeshStandardMaterial({
    color, roughness: 0.85, metalness: 0.05, transparent: ghost || extra.opacity < 1,
    ...extra, opacity: ghost ? Math.min(0.25, extra.opacity ?? 0.25) : (extra.opacity ?? 1),
  });
}

/** a text label in the scene: plain, as a dark pill on a device or as a glowing badge (labels.js) */
function textSprite(text, opts) { return makeTextSprite(text, renderer.capabilities.getMaxAnisotropy(), { res: labelRes(LOW), ...opts }); }
const isHolo = () => settings.theme === 'holo';

/* ---- Room lighting: each lit lamp shines from its own position (shaders and colour scales live in roomlight.js) ---- */
const roomLightMat = (kind, alpha = 1, ghost = false) => makeRoomLightMat(kind, alpha, ghost, HOLO.floor);
const fillLights = (m, lights, k = 1) => fillRoomLights(m, lights, k, settings);
/** every placed entity as its own entry: a TV's backlight, each section of an LED ring and each LED zone with its own entity (ledzones.js) */
let placedMemo = null;                     // while the states are applied: the devices of each floor worked out once, not again for every room (#494)
const entityDevices = (f) => {
  if (placedMemo?.has(f)) return placedMemo.get(f);
  const v = placedEntities(f.devices, t('dev.ledring'), (d, key) => `${d.name || t(`dev.${d.type}`)} · ${t(`led.${key}`)}`);
  placedMemo?.set(f, v);
  return v;
};
const roomMeshes = new Map();     // room id -> { mesh, room }

/* ---- Ground: earth around the basement with lawn on top, cut open on the camera's side like a section drawing; the code lives in earth.js ---- */
/* ---- ⛰ The ground on a slope (#629): the height of the ground from the spot heights of the plot (terrain.js); the panel: terrainui.js ---- */
const groundOf = memoField();
const terrainHere = () => groundOf(layout.plot?.terrain);
const GARDEN = new Set([...OUTDOOR, ...Object.keys(YARD)]);           // garden things stand on the ground even close to the house
const lightWells = initLightWells({ layout: () => shownLayout(), groundIdx: () => groundIdx(), floorH, terrain: terrainHere,   // 🕳 light wells at the basement windows (#786), lightwell3d.js
  drawn: (i) => !isolatedRoom() && (houseMode || (i <= floorIdx && !(settings.belowMode === 'hidden' && i < floorIdx))) });
const earth = initEarth({ layout: () => shownLayout(), groundIdx: () => groundIdx(), floorH, settings: () => settings, houseMode: () => houseMode, terrain: terrainHere, wells: () => lightWells.rings() });
const sky = initSky({ $, t, canvas, params, settings: () => settings, states: () => states, isLive: () => isLive(), isHolo: () => isHolo(),   // sky and weather (#418, #419), skyui.js
  low: () => perfParam === 'low', earthTint: (c) => earth.setTint(c), camera, target: () => controls.target, north: () => northOf(layout), phone: LOW,
  resting: () => performance.now() - lastActive > IDLE_AFTER.normal, covered: () => layoutMode === '2d' || tabsUi.covered() || !!cardUi?.panelOnly() });
let plotLoop = null;                  // the plot outline: a drawing aid, only in edit mode
const liveBatch = initLiveBatch({ isLive: () => isLive(), batch: batchModels, unbatch });   // the models of a floor drawn together in the live mode (#138, livebatch.js)
/** the grid is a drawing aid (never in live mode, under any ground only while drawing, on the level of the floor shown); the earth cut follows the camera */
function updateEarthCut() {
  if (grid) {
    grid.visible = !isLive() && !(earth.ground() && (houseMode || tool === 'select'));
    grid.position.y = houseMode ? 0 : elev() - 0.01;
  }
  earth.updateCut(camera.position);
}



/** Isolation: while a room is focused only that room, its walls and its devices are drawn (clipping in roomclip.js). */
function isolatedRoom() { return focusedRoom ? floor()?.rooms.find((r) => r.id === focusedRoom) ?? null : null; }
/* ---- Several buildings in one plan (#409): the plan as the building shown sees it, worked out at every build (buildings.js); what is drawn,
 *  framed and listed comes from it, what is edited stays the plan itself. The switch and the panel live in buildingsui.js ---- */
let view = null, owners = null, roofViews = new Map();
function refreshView() {
  const b = buildingsUi?.shown();
  owners = b ? roomOwners(layout) : null;
  view = b ? viewOf(layout, b, owners) : null;
  roofViews = new Map();
  energyUnitsUi?.invalidate();                                     // power per building: the rooms and devices of each may have changed
}
const shownLayout = () => view || layout;
/** the areas of the plot that show with the building shown: a plateau goes with the building on it (5.14.0, buildings.js areaOwner) */
const shownAreas = () => { const b = buildingsUi?.shown(); return b ? plotUi.areas().filter((a) => areaShown(layout, a, b, owners)) : plotUi.areas(); };
const shownFloor = () => shownLayout().floors[floorIdx];
/** a roof is drawn: it belongs to the building shown or to all of them */
function roofShown(i, R) {
  const b = buildingsUi?.shown(), f = layout.floors[i];
  if (!b || !f) return true;
  const o = roofOwner(layout, i, R.tag === 'main' ? f.roof : R.spec, R.bb, owners || roomOwners(layout));
  return o === null || o === b;
}
/** the floors the main roof of roof floor i takes its size from: those of its own building, or of the building shown (null: all) */
function roofFloors(i) {
  const b = pickBuilding(layout, layout.floors[i]?.roof?.building) || buildingsUi?.shown();
  if (!b) return null;
  if (!roofViews.has(b)) roofViews.set(b, viewOf(layout, b, owners || roomOwners(layout)).floors);
  return roofViews.get(b);
}
/** floor i has something of the building shown (its buttons show), the open floor always (strict: also the open floor only then) */
function floorShown(i, strict = false) {
  if (!view || (i === floorIdx && !strict)) return true;
  const vf = view.floors[i];
  return floorHas(vf) || (vf?.kind === 'roof' && roofList(i).some((R) => roofShown(i, R)));
}
/** a room drawn while one building is shown belongs to it (unless the floors above or below give it another one); known: the rooms there were */
let knownRooms = new Set();
const roomIds = () => new Set(layout.floors.flatMap((f) => (f.rooms || []).map((r) => r.id)));
function claimNewRooms() {
  const b = buildingsUi?.shown();
  if (b) layout.floors.forEach((f, fi) => (f.rooms || []).forEach((r) => {
    if (!knownRooms.has(r.id) && !r.building && [null, b].includes(inheritedBuilding(layout, fi, r))) r.building = b;
  }));
  knownRooms = roomIds();
}
let buildingsUi = null, energyUnitsUi = null;


/** Doors/windows live inside their wall group, which is scaled down when the wall is lowered. This unscaled
 *  hit box (with an outline shown only while the wall is lowered) keeps them selectable, movable and tappable. */
function makeOpeningHandle(w, o, group) {
  const L = wallLength(w) || 1;
  const k = o.pos / L;
  const geo = new THREE.BoxGeometry(o.width, o.height, w.thickness + 0.1);
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ visible: false }));
  mesh.position.set(w.a[0] + (w.b[0] - w.a[0]) * k, o.sill + o.height / 2, w.a[1] + (w.b[1] - w.a[1]) * k);
  mesh.rotation.y = -Math.atan2(w.b[1] - w.a[1], w.b[0] - w.a[0]);
  mesh.userData = { kind: 'opening', id: o.id, handle: true };
  const outline = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: 0xffb04a }));
  outline.visible = false;
  mesh.add(outline);
  group.add(mesh);
  pickables.push(mesh);
  const h = { mesh, outline };
  openingHandles.set(o.id, h);
  return h;
}

/* ---- Roofs: roof box, roof surfaces with dormers and further roofs, terrace railing, solar panels on the roof, fading; the code lives in roofs.js ---- */
const roofsUi = initRoofs({
  groundAt: (x, z) => groundAt(plateausOf(plotUi.areas()), x, z),   // a roof over a house on a plateau goes up with it (#566)
  layout: () => layout, elev: (i) => elev(i), mat: (...a) => mat(...a), HOLO, camera: () => camera, settings: () => settings, wallSee: WALL_SEE,
  roofShown: (i, R) => roofShown(i, R), roofFloors: (i) => roofFloors(i),
  editingRoof: () => !houseMode && floor()?.kind === 'roof',     // the roof floor is open: the roof (and its dormers) must stay clearly visible
  fast: () => LOW, floorH,                                     // the facade on a gable wall (#628): one colour, no pictures; the gap under it
});
const roofBox = (i) => roofsUi.box(i), autoRoofBox = (i) => roofsUi.autoBox(i), roofList = (i) => roofsUi.list(i);
/* moving roofs on the open roof floor (#255); the code lives in roofmove.js */
const roofRectsHere = () => roofRects(floor(), autoRoofBox(floorIdx), roofsUi.spec(floorIdx));
const roofRectOf = (id) => roofRectsHere().find((r) => r.id === id) || null;
function moveRoofBy(id, dx, dz) { return moveRoof(floor(), id, dx, dz, autoRoofBox(floorIdx)); }
const roofParts = new Map();          // roof id -> its drawn meshes (the roof and its dormers) on the open roof floor
/** while a roof is dragged (#257): only the drawn roof and the solar panels on it move; the house is built again once, when it is let go */
function dragRoofBy(id, dx, dz) {
  const r = roofRectOf(id);
  if (!r) return false;
  const panels = panelsOn(floor(), r.box);
  if (!moveRoofBy(id, dx, dz)) return false;
  (roofParts.get(id) || []).forEach((m) => { m.position.x += dx; m.position.z += dz; });
  panels.forEach((d) => liveMove(d));
  markShadows(); refreshSelHelper();
  return true;
}
function updateRoofFade() { roofsUi.updateFade(); }
/* ---- Neighbour house (#220): another house of the list drawn next to this one; the code lives in neighbor.js ---- */
const neighbors = initNeighbors({
  $, t, houses: () => hs.list(), houseId: () => hs.id(), label: (h) => hs.label(h), layout: () => layout, floorH, mat: (...a) => mat(...a), HOLO,
  bridges: () => layout.floors.flatMap((f, i) => (f.devices || []).filter((d) => d.type === 'bridge').map((d) => ({ d, y: elev(i) }))),
  camera: () => camera, settings: () => settings, wallSee: WALL_SEE, snapshot: () => snapshot(), changed: () => changed(), build: () => build(), fields: { field, lenInput, inp },
});

/* a balcony that hangs free (#646): its plate and supports; the code lives in balcony3d.js (rules: balcony.js) */
const balconies = initBalconies({ layout: () => shownLayout(), groundIdx: () => groundIdx(), terrain: () => terrainHere(), elev: (i) => elev(i), mat: (...a) => mat(...a),
  groundAt: (x, z) => groundAt(plateausOf(plotUi.areas()), x, z) });
/* a floor in 3D: room floors, floor opening rims, blocks, stairs, walls and devices; the code lives in floorbuild.js */
const floorBuild = initFloorBuild({
  plotAreas: () => plotUi.areas(),                                // a plateau lifts what stands on it (levels.js, #566)
  groundIdx: () => groundIdx(),                                   // from the ground floor up, never a basement (#713)
  terrainFor: (f) => standsOn(terrainHere(), f, layout.floors[groundIdx()], GARDEN),   // on a slope the garden things stand on the ground (#629)
  settings: () => settings, floorIdx: () => floorIdx, topView: () => is2d, imperial: () => imperial(), belowVis: () => belowVis(), fast: () => LOW,
  mat: (...a) => mat(...a), roomLightMat: (...a) => roomLightMat(...a), textSprite: (...a) => textSprite(...a), railing: (...a) => roofsUi.railing(...a),
  balcony: (...a) => balconies.build(...a), freeParts: (i) => balconies.free(i),
  lowWalls: () => lowWalls, roomMeshes, alerts: { hasRoom: (id) => alertsUi.hasRoom(id), get pulses() { return alertsUi.pulses; } },
  registry, pickables, floorOpenings: (i) => floorOpenings(i), floorH, holoEdge: HOLO.edge,
  houseMode: () => houseMode, halfCut: () => halfCut, elev: (i) => elev(i), stairMesh: (...a) => stairTool.build(...a),
  cutawayInfo: (w, wg) => wallCutawayInfo(w, wg), openingHandle: (w, o, g) => makeOpeningHandle(w, o, g), cutawayWalls: () => cutawayWalls,
  makeModel: (...a) => makeModel(...a), setPicture: (m, d) => setPicture(m, d), placeSolar: (...a) => roofsUi.placeSolar(...a),
  tapBalls, cams: { addCone: (d) => cams.addCone(d) }, radar: { add: (...a) => radar.add(...a) }, labelSprites, modelLoaded: () => { applyStates(); refreshSelHelper(); },
  roomName: (f, id, sp) => roomLabels.nameSprite(f, id, sp),
});
function build() {
  localizeDefaults(); welcomeUi?.update();
  wake();
  refreshView();
  plan?.render();
  liveBatch.reset();                    // the parts back in the scene: clearGroup frees them
  clearGroup(world);
  registry.clear(); pickables.length = 0; roofParts.clear(); labelSprites.clear(); tapBalls.clear(); offMarks.clear(); radio.clear(); cams.clear(); radar.clear(); cutawayWalls = []; roofsUi.reset(); roomMeshes.clear(); openingHandles.clear(); alertsUi.pulses.length = 0; roomLabels.clear();
  syncDormerWindows(layout.floors, roofList, elev, uid);   // dormer windows are real windows on the floor they belong to (dormerwin.js)
  const holo = isHolo();
  const iso = isolatedRoom();
  if (houseMode && settings.earth === 'off') {    // ground reference for the plot (with earth the lawn is the ground)
    const hb = houseBounds(), sz = Math.ceil(Math.max(hb.size * 2, 20) / 2) * 2;
    const grid = new THREE.GridHelper(sz, sz, holo ? HOLO.edge : 0x6c8a5c, holo ? 0x1a4fb8 : 0x88a878);
    grid.position.set(hb.cx, -0.03, hb.cz);
    grid.material.transparent = true; grid.material.opacity = 0.35;
    world.add(grid);
  }
  earth.reset(); plotLoop = null;
  const withEarth = settings.earth !== 'off' && (houseMode || floorIdx >= groundIdx()) && !iso;
  if (withEarth) { earth.build(world, holo); updateEarthCut(); }          // the house stands in the ground: lawn on top, the basement inside the earth
  if (layout.plot?.boundary?.length >= 3) {      // the plot (Grundstück): outline + a faint ground area
    const pb = layout.plot.boundary, shape = new THREE.Shape(pb.map(([x, z]) => new THREE.Vector2(x, -z)));
    const hf = terrainHere(), onGround = houseMode || floorIdx >= groundIdx();
    const loop = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(hf && onGround ? drapeLine(pb, hf, 0.005) : pb.map(([x, z]) => new THREE.Vector3(x, withEarth ? 0.005 : (onGround ? -0.035 : elev(floorIdx) - 0.035), z))), new THREE.LineBasicMaterial({ color: holo ? 0x3dffb0 : 0x3f7a35 }));
    if (!withEarth && floorIdx >= groundIdx() && !hf) {       // not while looking at the basement: this area lies at ground level, above it
      const ground = new THREE.Mesh(new THREE.ShapeGeometry(shape).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: holo ? 0x1a8f6a : 0x6aa05a, transparent: true, opacity: holo ? 0.1 : 0.35, depthWrite: false, side: THREE.DoubleSide }));
      ground.position.y = -0.04;
      world.add(ground);
    }
    loop.visible = !isLive();
    plotLoop = loop;
    world.add(loop);
  }
  if ((houseMode || floorIdx >= groundIdx()) && !iso && shownAreas().length) {   // the areas of the plot (#538): yard, terrace, drive ... on the ground
    const hf = terrainHere(), shown = shownAreas();              // on a slope they lie on the ground, a plateau stays level (#629); one building: its plateau
    const gf = houseMode || floorIdx === groundIdx() ? shownLayout().floors[groundIdx()] : null;   // its rooms drawn (not dimmed): no area under their floors
    buildYards(world, shown, { y: withEarth ? -0.014 : -0.034, holo, low: perfParam === 'low', clip: earth.cut() ? earth.plane : null, hf, wells: lightWells.rings(), rooms: (gf?.rooms || []).map((r) => r.points) });
    buildPlateaus(world, shown, { y: withEarth ? -0.014 : -0.034, holo, clip: earth.cut() ? earth.plane : null, hf, wells: lightWells.rings() });   // their walls or banks (#566), round the light wells (#844)
  }
  if (tool === 'plot') plotUi.render();
  const stacked = floorsMode(settings, houseMode) === 'stacked' && !iso;   // like a real house: ceilings between the floors (housefloors.js)
  const drawn = drawnFloors(layout.floors.length, floorIdx, houseMode, settings.belowMode === 'hidden');
  layout.floors.forEach((_, i) => {
    const f = shownLayout().floors[i];           // only the building shown (#409)
    if (i > floorIdx && !houseMode) return;
    if (iso && i < floorIdx) return;            // no floors below while isolated
    if (!houseMode && settings.belowMode === 'hidden' && i < floorIdx) return;   // floors below hidden by choice
    const ghost = (i < floorIdx && !houseMode) || (houseMode && f.kind === 'basement' && settings.earth !== 'solid');   // with solid earth the cut shows the basement as it is
    const labelsHere = floorLabels(settings, i, floorIdx, houseMode);   // the floors below can do without their names and labels (#249)
    const edgeMaterial = holo ? new THREE.LineBasicMaterial({ color: HOLO.edge, transparent: true, opacity: ghost ? 0.08 + 0.55 * belowVis() : 0.95 }) : null;
    const g = new THREE.Group();
    g.position.y = elev(i);
    world.add(g);
    const holes = floorOpenings(i);
    const stack = stacked ? { covered: isCovered(layout.floors, i, drawn.top), slab: hasSlab(layout.floors, i, drawn.lowest), upTo: underRoof(layout.floors, i) ? roofBox(i + 1) : null } : null;
    if (stack?.covered) Object.assign(g.userData, { covered: true, ceiling: settings.wallHeight || 2.6 });   // its balls and labels stay in its rooms
    if (f.kind === 'roof' && !iso) {
      roofsUi.build(g, i, f, holo, ghost);
      if (!ghost && !houseMode && i === floorIdx) tagRoofMeshes(g, f, (m, id) => { pickables.push(m); if (!registry.has(id)) registry.set(id, m); roofParts.set(id, [...(roofParts.get(id) || []), m]); });   // the roofs of the open roof floor can be picked and moved (#255)
    }
    const roofsHere = f.kind === 'roof' ? roofList(i) : null;

    const part = { holo, ghost, iso, labels: labelsHere, holes, stack, i, roofClip: f.kind === 'roof' ? roofsUi.wallClip(i) : null };   // rooms, floor opening rims and blocks: floorbuild.js; the loft ends at the slopes (#786)
    floorBuild.slab(g, f, i, { ...part, edge: edgeMaterial });
    floorBuild.rooms(g, f, part);
    floorBuild.holeRims(g, f, part);
    floorBuild.blocks(g, f, i, part);

    floorBuild.stairs(g, f, i, { ...part, edge: edgeMaterial });   // stairs and walls: floorbuild.js
    floorBuild.walls(g, f, i, { ...part, edge: edgeMaterial, roofClip: roofsUi.wallClip(i) });   // under the roof the walls follow the slope (#260)
    if (i < groundIdx()) lightWells.build(g, i, { holo });   // 🕳 light wells outside its windows under the ground (#786); not cut with the earth: on the cut side they show in front of the basement

    floorBuild.devices(g, f, { ...part, roofs: roofsHere });       // devices, tap balls, camera cones, value labels: floorbuild.js
    if (!ghost && !holo) liveBatch.add(g, f.devices.map((d) => registry.get(d.id)).filter(Boolean));
    floorBuild.inside(g, part);
    if (!ghost && !houseMode && i === floorIdx) roomLocks?.draw3d(g, f, iso);   // locked rooms hatched while editing; a room on its own: only its own (roomlockui.js)
  });
  roomLocks?.update();
  const overRi = houseMode ? -1 : coverRoofFloor(layout.floors, floorIdx);   // the roof over the floor shown (not drawn yet: it is a floor above), see-through
  if (iso ? overRi >= 0 && roofsUi.overRoom(overRi, floorIdx, iso.points) : overRi > floorIdx) { const g = new THREE.Group(); g.position.y = elev(overRi); world.add(g); roofsUi.over(g, overRi, iso ? iso.points : null, holo); }   // a focused room: only the part over it, and only under a slope or a dormer (#306)
  if (!iso) neighbors.build(world, { upTo: houseMode ? Infinity : elev(floorIdx), holo });   // the neighbour house next to this one (#220)
  if (earth.cut()) {                              // garden things at ground level are cut open with the earth, so nothing lies over the basement
    layout.floors.slice(0, groundIdx() + 1).forEach((f) => f.devices.forEach((d) => {
      if (!(OUTDOOR.has(d.type) || YARD[d.type]) || d.type === 'picture') return;   // the garden things of yarddeco.js too (#538)
      registry.get(d.id)?.traverse((o) => { if (o.material) [].concat(o.material).forEach((m) => { m.clippingPlanes = [earth.plane]; m.needsUpdate = true; }); });
    }));
  }
  applyStates();
  liveBatch.apply();                    // after the states: who is not at home is hidden by now
  refreshSelection();
  buildNav();
  floorRail.schedule();
  sweepTextures();                                // pictures of finishes no longer shown are freed when there are many (#448)
}

/** is this entity "on" for the glow of its device? A thermostat only while it really heats or cools (hvac_action), else by its state */
const isOnNow = (e) => { const s = states[e]; if (!s) return false; if (e.startsWith('climate.') && s.hvac) return RUNNING.has(s.hvac); return ON_STATES.has(s.state); };   // a thermostat / an air conditioner: while it runs (heating.js)
const ON_STATES = new Set(['on', 'open', 'playing', 'heat', 'cool', 'heat_cool', 'dry', 'fan_only', 'unlocked', 'home']);

/** texts for the value badges and state lines (badgetext.js) */
function labelText(entityId, type) { return badgeText(states[entityId], entityId, t, type); }
function stateText(entityId) { return plainStateText(states[entityId], t, entityId); }

/* ---- ⚡ power per building (4.70.0): what the overview, the energy flow, ☀ Heute and the tab "⚡ Rechnung" count with: the plan, the
 *  building shown, or every building apart (energyunitsui.js, energyunits.js) ---- */
energyUnitsUi = initEnergyUnitsUi({
  $, t, layout: () => layout, shown: () => buildingsUi?.shown() ?? null, setShown: (id) => buildingsUi?.setShown(id),
  snapshot: () => snapshot(), changed: () => changed(false), refresh: () => applyHouseStates(), rerender: () => energyUi.render(),
  setStatus: (x) => setStatus(x), confirm: (x) => confirm(x),
});
/* ---- power add-on (#136): cables, power editor, energy overview; the code lives in power.js and powerlogic.js ---- */
const power = initPower({
  $, t, scene, camera, canvas, ray: () => picking.ray, registry,
  layout: () => layout, states: () => states, entities: () => entities,
  getSelection: () => selection, setSelection: (s) => { selection = s; }, refreshSelection: () => refreshSelection(), renderProps: () => renderProps(),
  plan: () => plan, setStatus: (x) => setStatus(x), uid: () => uid(), snapshot: () => snapshot(), changed: () => changed(), wake: () => wake(),
  clearGroup: (g) => clearGroup(g), textSprite: (...a) => textSprite(...a),
  getTool: () => tool, setTool: (x) => setTool(x), getDeviceType: () => deviceType, setDeviceType: (v) => { deviceType = v; },
  setPaletteCat: (v) => palettes.setCat(v), rebuildPalette: () => palettes.build(),
  deleteItem: (sel) => deleteItem(sel),
  field: (...a) => field(...a), pickerField: (...a) => pickerField(...a), entityPicker: (...a) => entityPicker(...a), roomAt: (x, z) => roomAt(x, z),
  powerUnits: () => energyUnitsUi.shown(),
});
/* the tab "⚡ Rechnung" of the power editor (#378): which sensor is what and how it is counted; the code lives in energyui.js and energycalc.js */
/* the top of the tab: take over the energy dashboard of Home Assistant, the setup check list (energysetup.js, #407) */
const energySetup = initEnergySetup({
  $, t, layout: () => layout, units: energyUnitsUi, states: () => states, entities: () => entities, snapshot: () => snapshot(), changed: () => changed(false),
  refresh: () => power.update(), rerender: () => energyUi.render(), floor: () => floor(), center: () => floorBounds(), uid, setStatus,
  deviceY: (type) => DEVICE_TYPES[type]?.y || 0, onWall: (d) => { if (WALL_TYPES.has(d.type)) snapToWall(d, 100); }, placed: () => changed(),
});
const energyFlow = initEnergyFlow({ $, t, settings: () => settings, states: () => states, layout: () => layout, units: () => energyUnitsUi.shown(),   // the energy flow as a picture (#420), energyflowui.js
  low: () => perfParam === 'low', toggleCables: () => power.toggle(), commitSettings: () => commitSettings(), cablesShown: () => power.cablesShown() });
const energyUi = initEnergyUi({
  $, t, layout: () => layout, states: () => states, entities: () => entities, areaOf: () => areaOf, pointInPoly: (...a) => pointInPoly(...a),
  entityPicker: (...a) => entityPicker(...a), pickerField: (...a) => pickerField(...a), snapshot: () => snapshot(), changed: () => changed(false), refresh: () => power.update(),
  setup: energySetup, meterPart,                          // the meters of the page ⚡ Energie (#481, energymetersui.js)
  units: energyUnitsUi,                                   // per building (4.70.0): where to write, what to count
});

let viewMode = 'normal';           // normal | temp | humid | co2 (room colouring by sensor values)
const VIEW_STOPS = { temp: ['tempStops', '°C'], humid: ['humidStops', '%'], co2: ['co2Stops', 'ppm'] };
/* Temperature / humidity / CO₂ of a room: average of every matching sensor placed in it or assigned to its HA area, a thermostat only
 * without one (roomtiles.js); or what the room says it comes from (#705, roomsource.js) */
function roomHeat(room, f) {
  const v = roomReading(roomEntityIds(room, entityDevices(f), areaEntitiesOf(room)), states, viewMode, partOf(), sourceOf(room, viewMode));
  return v === null ? null : colorFromStops(settings[VIEW_STOPS[viewMode][0]], v);
}
const areaEntitiesOf = (room) => (room.area ? areas.find((x) => x.id === room.area)?.entities || [] : []);
/* only what belongs to the building shown at the top, on every page (#677, buildingents.js; buildingscope.js puts the plan, the areas and
 * what the automations use together) */
const buildingScope = initBuildingScope({ layout: () => layout, shown: () => buildingsUi?.shown() ?? null, areas: () => areas, states: () => states,
  devices: (f) => entityDevices(f).map((d) => d.entity), openings: (f) => openingWalls(f).flatMap((w) => (w.openings || []).flatMap((o) => openingEntities(o))),
  changed: () => { buildingsUi?.renderPanel(); if (buildingsUi?.shown()) { roomTiles.update(); tabsUi.update(); } } });
const inBuilding = buildingScope.shows;
const roomInBuilding = (id) => shownLayout().floors.some((f) => (f.rooms || []).some((r) => r.id === id));
let partsOf = [null, {}];                                        // the sensors of thermostats' devices, worked out once per list of areas
const partOf = () => (partsOf[0] === areas ? partsOf[1] : (partsOf = [areas, thermostatParts(areas)])[1]);
/* favourites (#471): buttons in front of the room tiles, ☆ on a device's card, the list in ⚙ → "Quick access"; favoritesui.js */
const favorites = initFavorites({ $, t, settings: () => settings, states: () => states, ready: () => entities.length > 0, entities: () => entities,
  nameOf: (e) => entities.find((x) => x.entity_id === e)?.name, callService: (e, svc) => live.callService(e, svc),
  canEdit: () => me.canEdit, save: () => settingsStore.save(), changed: () => roomTiles.update(), commit: () => commitSettings(), shows: (e) => inBuilding(e) });
/* light groups (#471): "💡 n an" at the top, the whole house or a group of rooms off with two taps; lightgroupsui.js */
const isLit = (e) => ON_STATES.has(states[e]?.state);
const lightGroups = initLightGroups({ $, t, layout: () => shownLayout(), plan: () => layout, settings: () => settings, placed: (f) => entityDevices(f),
  areaEntities: areaEntitiesOf, isOn: isLit, callService: (e, svc) => live.callService(e, svc), canEdit: () => me.canEdit, setStatus: (x) => setStatus(x),
  occupied: (r, f) => roomSummary(r, f, { placed: entityDevices(f), areaEntities: areaEntitiesOf(r), states, isOn: isLit, isOpen: (e) => isOpen(e), openingEntities: (o) => openingEntities(o) }).occupied,
  openSettings: () => openSettingsAt('quick'), commit: () => commitSettings(), isOpen: () => !$('#lightsMenu').hidden, close: () => toggleMenu($('#lightsMenu'), $('#lightsPill'), false) });
const picCards = initPicCards({                                  // 🖼 Bildkarten fürs Handy (5.33.0, piccardsui.js): a part of ▶ Abläufe
  t, canEdit: () => me.canEdit, states: () => states, names: () => namesOf(/./), floors: () => (layout.floors || []).map((f) => ({ id: f.id, name: f.name })), flows: () => rulesUi.rules.get()?.flows || [],
  notify: () => notifyUi.cfg(), loadNotify: () => notifyUi.load(), changed: () => routinesPage.update(),
});
const rulesUi = initRulesUi({                                    // the add-on's own heating rules and routines, 🔎 Wird benutzt (#546, rulesui.js)
  t, lang: () => currentLanguage(), settings: () => settings, states: () => states, entities: () => entities, nameOf: (e) => entities.find((x) => x.entity_id === e)?.name,
  canEdit: () => me.canEdit, locked: () => locks.has('control'), locks: () => locks, callService: (e, svc, data) => live.callService(e, svc, data), houseId: () => hs.id(),
  layout: () => shownLayout(), details: (e) => live.detailsButton(e, true), tabs: () => tabsUi, climate: () => climatePage, routines: () => routinesPage,
  redraw: () => { roomTiles.update(); roomLabels.update(); tabsUi.update(); }, partOf, areas: () => areas, areaOf: () => areaOf,   // ▶ Abläufe by room (#590)
  shows: inBuilding,                                             // only the routines, automations and scenes of the building shown (#677)
  north: () => northOf(layout), setNorth: (v) => { snapshot(); layout.north = v; changed(false); },   // ☀ where north is (sunshade.js), no new drawing
  cards: () => picCards.list(),                                  // 🖼 a routine's message as a picture card (5.33.0)
});
const roomTiles = initRoomTiles({ $, t, layout: () => shownLayout(), floorIdx: () => floorIdx, houseMode: () => houseMode, focusedRoom: () => focusedRoom,   // room tiles (#421), roomtilesui.js
  settings: () => settings, states: () => states, isLive: () => isLive(), placed: (f) => entityDevices(f), areaEntities: areaEntitiesOf, partOf,
  isOn: (e) => ON_STATES.has(states[e]?.state), isOpen: (e) => isOpen(e), openingEntities: (o) => openingEntities(o), commitSettings: () => commitSettings(),
  lang: () => currentLanguage(), imperial: () => settings.units === 'imperial',
  openRoom: (fi, id) => { if (houseMode) { switchFloor(fi); focusRoom(id); roomPanel.open(id); } else liveSelect({ kind: 'room', id }); }, goLive: () => setMode('live'), favorites,
  mark: (id) => rulesUi.mark(id) });                              // "⏸️ pausiert" of the heating rules (#546)
const roomLabels = initRoomLabels({ $, t, layout: () => shownLayout(), floorIdx: () => floorIdx, houseMode: () => houseMode, focusedRoom: () => focusedRoom,   // labels over the rooms (#430), roomlabels.js
  settings: () => settings, states: () => states, isLive: () => isLive(), view3d: () => layoutMode !== '2d', elev: (i) => elev(i), camera, canvas,
  placed: (f) => entityDevices(f), areaEntities: areaEntitiesOf, partOf, isOn: (e) => ON_STATES.has(states[e]?.state), isOpen: (e) => isOpen(e),
  openingEntities: (o) => openingEntities(o), commitSettings: () => commitSettings(), lang: () => currentLanguage(), imperial: () => settings.units === 'imperial',
  quiet: (q) => tapBalls.quiet(q), changed: () => applyStates(), openRoom: (id) => liveSelect({ kind: 'room', id }), goLive: () => setMode('live'),
  mark: (id) => rulesUi.mark(id) });

/* ---- Doors, gates and windows with a contact sensor: the code lives in openings.js ---- */
const openings = initOpenings({
  $, t, layout: () => shownLayout(), states: () => states, onStates: ON_STATES, registry, pointInPoly, distToPoly, show: (target) => offline.show(target),
  tapBalls, isLive: () => isLive(), floorIdx: () => floorIdx, labelSprites, labelsOn: () => settings.labelMode !== 'none' && !roomLabels.quiet(),   // the balls and labels of the windows' roller shutters (#331); not while the room labels show (#430, the whole house: #464)
});
const isOpen = (entity) => openings.isOpen(entity);
const openText = (entity) => openings.openText(entity);
function applyOpenings() { openings.apply(); }
function animateOpenings() { return openings.animate(); }

/* ================= Cameras (#69): cones, overview, still images; the code lives in cameras.js ================= */
const cams = initCameras({
  $, t, settings: () => lockedSettings(settings, [...locks]), layout: () => shownLayout(), states: () => states, onStates: ON_STATES, pointInPoly: (...a) => pointInPoly(...a), isHolo: () => isHolo(),   // the building shown (#677)
  openMoreInfo: (id) => openMoreInfo(id), setStatus: (x) => setStatus(x), showDevice: (fi, id) => offline.show({ floor: fi, kind: 'device', id }), closeMenu: () => toggleMenu(camMenu, camPillBtn, false),
});

const radar = initRadar({ isLive: () => isLive(), states: () => states, makeModel: (type) => makeModel(type), cams });   // the people a radar sensor sees (radarui.js)

/* ================= Value badges: keep them from covering each other; the code lives in badges.js ================= */
const declutterLabels = initBadges({ settings: () => settings, labelSprites, camera, canvas });

/* ---- other floors as coloured outlines in the 2D plan: off | below (all lower floors) | all (every other floor) ---- */
const PLAN_FLOORS = ['off', 'below', 'all'];
let planFloors = 'below';
try { const v = localStorage.getItem('fp3d.planFloors'); if (PLAN_FLOORS.includes(v)) planFloors = v; } catch { /* no storage: the default stays */ }
const FLOOR_COLS = ['#ff9d2e', '#2ad0a0', '#b06aff', '#ff5e8a', '#4aa8ff', '#ffd84a', '#8fe36b'];   // one colour per floor outline
/** the floors drawn as outlines in the plan (lowest first) */
function ghostFloors() {
  if (planFloors === 'off') return [];
  return layout.floors.map((fl, i) => ({ fl, i, col: FLOOR_COLS[i % FLOOR_COLS.length], name: fl.name || `#${i + 1}` }))
    .filter(({ fl, i }) => i !== floorIdx && (planFloors === 'all' || i < floorIdx) && fl.kind !== 'roof' && fl.walls.length);
}
/** the little box in the corner of the plan: the switch and the colour legend (always visible, unlike the View menu) */
function renderPlanFloorsChip() {
  const btn = $('#planFloorsBtn'), list = $('#planFloorsList');
  if (!btn) return;
  btn.textContent = `▦ ${t('nav.planFloors')}: ${t(`nav.planFloors.${planFloors}`)}`;
  btn.classList.toggle('active', planFloors !== 'off');
  list.replaceChildren(...ghostFloors().reverse().map((g) => {
    const li = document.createElement('li');
    const sw = document.createElement('i'); sw.style.background = g.col;
    li.append(sw, document.createTextNode(g.name));
    return li;
  }));
}
function updatePlanFloorsToggle() {
  const b = $('#planFloorsToggle');
  b.textContent = `${t('nav.planFloors')}: ${t(`nav.planFloors.${planFloors}`)}`;
  b.classList.toggle('active', planFloors !== 'off');
  renderPlanFloorsChip();
}
function cyclePlanFloors() {
  planFloors = PLAN_FLOORS[(PLAN_FLOORS.indexOf(planFloors) + 1) % PLAN_FLOORS.length];
  try { localStorage.setItem('fp3d.planFloors', planFloors); } catch { /* not stored */ }
  updatePlanFloorsToggle(); plan?.render();
}
/* ---- the 2D plan turns with the 3D view (in 2D + 3D, switchable, #212); the code lives in planview.js ---- */
const planRotate = initPlanRotate({ $, plan: () => plan, camera, controls, layoutMode: () => layoutMode });
$('#planFloorsToggle').addEventListener('click', cyclePlanFloors);
$('#planFloorsBtn').addEventListener('click', cyclePlanFloors);

/* ================= Top bar: view menu (Auto, half section, pull apart, walls) and the cameras overview ================= */
const viewMenu = $('#viewMenu'), viewMenuBtn = $('#viewMenuBtn'), camMenu = $('#camMenu'), camPillBtn = $('#camPill');
$('#roomMenuBtn').addEventListener('click', (e) => { e.stopPropagation(); toggleMenu($('#roomMenu'), $('#roomMenuBtn')); });
const dropdowns = [[viewMenu, viewMenuBtn], [camMenu, camPillBtn], [$('#roomMenu'), $('#roomMenuBtn')], [$('#lightsMenu'), $('#lightsPill')]];       // only one of the drop-downs is open at a time
function toggleMenu(menu, btn, open = menu.hidden) {
  dropdowns.forEach(([m, b]) => { const on = m === menu && open; m.hidden = !on; b.classList.toggle('active', on); b.setAttribute('aria-expanded', String(on)); });
  if (menu === camMenu && open) cams.renderMenu();
  if (menu.id === 'lightsMenu' && open) lightGroups.render();
  lightGroups.update();                     // "💡 n an" stays while its list is open, also with no light on
}
$('#lightsPill').addEventListener('click', (e) => { e.stopPropagation(); toggleMenu($('#lightsMenu'), $('#lightsPill')); });
const openSettingsAt = (group) => openGroup($, group);   // the settings with one group open (setgroups.js)
const toggleViewMenu = (open) => toggleMenu(viewMenu, viewMenuBtn, open);
viewMenuBtn.addEventListener('click', (e) => { e.stopPropagation(); toggleViewMenu(); });
camPillBtn.addEventListener('click', (e) => { e.stopPropagation(); if (tabsUi.has('cameras')) tabsUi.show('cameras'); else toggleMenu(camMenu, camPillBtn); });   // with the tab bar: its camera page
document.addEventListener('click', (e) => { dropdowns.forEach(([m, b]) => { if (!m.hidden && !m.contains(e.target) && e.target !== b) toggleMenu(m, b, false); }); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') dropdowns.forEach(([m, b]) => { if (!m.hidden) toggleMenu(m, b, false); }); });

/* ================= Tab bar at the bottom (#479): the house and pages beside it; the code lives in tabs.js, tabsui.js and page*.js ================= */
/** a room of a page (Klima, an own card "Raum"): to the house, its floor, the room open */
const openRoomAt = (fi, id) => { tabsUi.show('house'); if (houseMode || fi !== floorIdx) switchFloor(fi); if (focusedRoom !== id) liveSelect({ kind: 'room', id }); };
const dash = initDashboards({                                    // the pages arranged by an admin, own cards and pages (#484, dashboards.js)
  $, t, lang: () => currentLanguage(), settings: () => settings, save: () => settingsStore.save(), canEdit: () => me.canEdit,
  states: () => states, entities: () => entities, areas: () => areas, nameOf: (e) => entities.find((x) => x.entity_id === e)?.name, stateText: (e) => stateText(e),
  callService: (e, svc, data) => live.callService(e, svc, data), layout: () => shownLayout(), placed: (f) => entityDevices(f), areaEntities: areaEntitiesOf, partOf,
  isOn: (e) => ON_STATES.has(states[e]?.state), isOpen: (e) => isOpen(e), openingEntities: (o) => openingEntities(o), openRoom: openRoomAt,
  camImage: (e) => cams.camImage(e, 'oc-img'), openCamera: (e) => { camPage.big(e); tabsUi.show('cameras'); },
  builtin: (k) => todayPage.card(k.split(':')[1]), tabsUi: () => tabsUi,
  live: () => live,                                              // a lamp's controls in the window of a button card (#495)
  usedBy: (e) => rulesUi.usedBy.button(e),                       // 🔎 Wird benutzt in that window (#546)
  me: () => me, refill: () => settingsStore.fill(),              // the own versions of a page per user (#507)
  locked: () => locks.has('control'),                            // no scene bar for who may not switch (#597)
  pause: rulesUi.pause,                                          // ⏸️ Heizplan aussetzen under − / + of every thermostat (heatpauseui.js)
  shows: inBuilding, building: () => buildingsUi?.shown() ?? null,   // only what belongs to the building shown (#677): own cards, pages, scene bar
  cardShows: (c, ents) => cardShows(c, ents, inBuilding, roomInBuilding), pageShows: (p) => pageShows(p, buildingsUi?.shown() ?? null),
});
const board = dash.board;
const camPage = initCameraPage({
  t, el: $('#tabPages [data-page=cameras]'), cams, layout: () => layout, settings: () => lockedSettings(settings, [...locks]), board, shows: inBuilding,
  showDevice: (fi, id) => { tabsUi.show('house'); offline.show({ floor: fi, kind: 'device', id }); },
  haCameras: () => entities.filter((e) => e.entity_id.startsWith('camera.') && states[e.entity_id]?.state !== 'unavailable').map((e) => ({ entity: e.entity_id, name: e.name })),   // 5.36.0
});
const namesOf = (re) => Object.fromEntries(entities.filter((e) => re.test(e.entity_id)).map((e) => [e.entity_id, e.name]));
const pinboard = initPinboard({ t, lang: () => currentLanguage(), changed: () => { if (tabsUi.open() === 'today') todayPage.update(); if (tabsUi.open() === 'family') familyPage.changed(); } });   // the pinboard (#483, pinboardui.js)
const todayPage = initTodayPage({                                // ☀ Heute (pagetoday.js, today.js)
  t, el: $('#tabPages [data-page=today]'), lang: () => currentLanguage(), settings: () => settings, states: () => states, layout: () => layout,
  powerUnits: () => energyUnitsUi.shown(), names: () => namesOf(/^(person|alarm_control_panel)\./),
  summary: () => ({ open: openings.items().map((x) => x.name), lights: lightGroups.count(), low: deviceList.low(),
    offline: offline.devices().filter((x) => x.reason !== 'unlinked').length }),
  act: (k) => todayAct(k), pinboard, family: () => tabsUi.has('family'), board,
});
const climatePage = initClimatePage({                            // 🌡 Klima (pageclimate.js, climate.js, #483)
  t, el: $('#tabPages [data-page=climate]'), lang: () => currentLanguage(), settings: () => settings, states: () => states, layout: () => shownLayout(),
  placed: (f) => entityDevices(f), areaEntities: areaEntitiesOf, partOf, isOpen: (e) => isOpen(e), nameOf: (e) => entities.find((x) => x.entity_id === e)?.name,
  callService: (e, svc, data) => live.callService(e, svc, data), openRoom: openRoomAt, board, thermo: dash.thermo, shows: inBuilding,   // the thermostat as a circle (#495)
  heat: rulesUi.heat, plan: rulesUi.plan, diag: rulesUi.diag, sun: rulesUi.sun,   // 📋 Heiz-Regeln, 📅 Heizplan (#546), 🩺 Protokoll (#579), ☀ Sonnenschutz
});
const routinesPage = initRoutinesPage({                          // ▶ Abläufe (pageroutines.js, routines.js, #483)
  t, el: $('#tabPages [data-page=routines]'), states: () => states, settings: () => settings, canEdit: () => me.canEdit,
  names: () => namesOf(/^(scene|script|button|input_button|media_player|lock|automation)\./),
  openNames: () => openings.items().map((x) => x.name), litLights: () => lightGroups.lit(),
  callService: (e, svc, data) => live.callService(e, svc, data), board, own: rulesUi.own, shows: inBuilding,   // the own routines (#546)
  groups: rulesUi.groups, areaOf: () => areaOf,                   // by room (#590)
  cards: picCards,                                               // 🖼 Bildkarten fürs Handy (5.33.0)
});
const roomOf = (e) => placeOf(layout, e)?.room || areas.find((a) => a.id === areaOf[e])?.name || '';   // the room of a device: in the plan, else its area
const checkPage = initCheckPage({                                // 🩺 Haus-Check with 🔧 Wartung (pagecheck.js, housecheck.js, 5.24.0)
  t, el: $('#tabPages [data-page=check]'),
  data: () => ({
    batteries: deviceList.rows().flatMap((f) => f.rooms.flatMap((r) => r.items)).filter((x) => x.battery?.low).map((x) => ({ id: x.id, name: x.name, level: x.battery.level })),
    offline: offline.devices().filter((x) => x.reason !== 'unlinked').map((x) => ({ id: x.id, name: x.name || x.entity, room: x.room })),
    radio: radioRows(shownLayout(), states, signals?.of || {}, (f) => openingWalls(f).flatMap((w) => w.openings || []), signals?.links || {}),
    updates: Object.entries(states).filter(([e, st]) => e.startsWith('update.') && st?.state === 'on').map(([e]) => ({ id: e, name: entities.find((x) => x.entity_id === e)?.name || e })),
  }),
  reminders: () => settings.maintenance || [], save: (list) => { settings.maintenance = list; settingsStore.save(); }, canEdit: () => me.canEdit,
  devices: () => shownLayout().floors.flatMap((f) => (f.devices || []).filter((d) => !unwatched(f, d)).map((d) => ({ id: d.id, name: d.name || '', type: d.type, entity: d.entity || '', dc: states[d.entity]?.dc }))),   // 🔕 not the flat of someone else (#780)
  locate: (id) => { tabsUi.show('house'); setTimeout(() => locateDevice(id), 50); },
});
function locateDevice(id) {                                      // fly to a device or window of the plan, as the search does
  const fl = shownLayout().floors, fi = fl.findIndex((x) => (x.devices || []).some((d) => d.id === id) || openingWalls(x).some((w) => (w.openings || []).some((o) => o.id === id)));
  if (fi >= 0) search.goTo({ kind: (fl[fi].devices || []).some((d) => d.id === id) ? 'device' : 'opening', id, floor: fi });
}
const logPage = initLogPage({                                    // 📜 Protokoll (pagelog.js, devlog.js): who switched what, for who may edit
  t, el: $('#tabPages [data-page=log]'), states: () => states, nameOf: (e) => entities.find((x) => x.entity_id === e)?.name, roomOf,
  rooms: () => [...new Set(shownLayout().floors.flatMap((f) => (f.rooms || []).map((r) => r.name).filter(Boolean)))],
  openings: () => new Set(shownLayout().floors.flatMap((f) => openingWalls(f).flatMap((w) => (w.openings || []).flatMap((o) => openingEntities(o))))),
  canEdit: () => me.canEdit, deg: (c) => { const v = settings.units === 'imperial' ? c * 9 / 5 + 32 : c; return `${v.toLocaleString(currentLanguage(), { maximumFractionDigits: 1 })}°`; },
  usedBy: () => rulesUi.usedBy, shows: inBuilding,
});
const mediaPage = initMediaPage({                                // 🎵 Musik & TV (pagemedia.js, media.js, #490)
  t, el: $('#tabPages [data-page=media]'), states: () => states, names: () => namesOf(/^media_player\./), roomOf, settings: () => settings,
  canEdit: () => me.canEdit, callService: (e, svc, data) => live.callService(e, svc, data), board, shows: inBuilding,
});
const householdPage = initHouseholdPage({                        // 🧺 Haushalt (pagehousehold.js, household.js, #490)
  t, el: $('#tabPages [data-page=household]'), lang: () => currentLanguage(), states: () => states, names: () => namesOf(/^vacuum\./),
  entities: () => entities, settings: () => settings,   // 🚗 the car and 🌱 the garden (#533)
  callService: (e, svc, data) => live.callService(e, svc, data), locked: () => locks.has('control'), builtin: (k) => todayPage.card(k),
  changed: () => tabsUi.update(), board, shows: inBuilding,
});
const familyPage = initFamilyPage({                              // 👨‍👩‍👧 Familie with the pinboard (pagefamily.js, family.js, #483)
  t, el: $('#tabPages [data-page=family]'), lang: () => currentLanguage(), states: () => states, names: () => namesOf(/^person\./), pinboard, board,
  presence: () => settings.presence,                                                            // who is really at home (#495)
  rooms: () => shownLayout().floors.flatMap((f) => (f.rooms || []).filter((r) => r.name).map((r) => ({ name: r.name,
    occupied: roomSummary(r, f, { placed: entityDevices(f), areaEntities: areaEntitiesOf(r), states, isOn: isLit, isOpen: (e) => isOpen(e), openingEntities: (o) => openingEntities(o) }).occupied }))),
});
const energyPage = initEnergyPage({                              // ⚡ Energie (pageenergy.js, energyhistory.js)
  t, el: $('#tabPages [data-page=energy]'), lang: () => currentLanguage(), layout: () => layout, houseId: () => hs.id(),
  houses: () => hs.list().map((h) => ({ id: h.id, name: hs.label(h) })), changed: () => tabsUi.update(), board, states: () => states,
  units: (l, h, withHouse) => energyUnits(l, h, { withHouse, unnamed: t('bld.unnamed') }), shownBuilding: () => buildingsUi?.shown() ?? null,   // per building (4.70.0)
  nameOf: (e) => entities.find((x) => x.entity_id === e)?.name,
  canEdit: () => me.canEdit, editFlow: (f) => { tabsUi.show('routines'); rulesUi.flowEdit.open(f); },   // 🔌 Stromfresser: ⏰ Nachts abschalten
});
/** a tap on a row of "Im Haus" on the page ☀ Heute: to the house and what the row is about (the power: to the page ⚡ Energie) */
function todayAct(k) {
  if (k === 'lights' && dash.openLightsWindow()) return;          // a light card set to open from here (#597)
  if (k === 'power' && tabsUi.has('energy')) { tabsUi.show('energy'); return; }
  if (k === 'family') { tabsUi.show('family'); return; }                       // the pinboard card (#483)
  tabsUi.show('house');
  setTimeout(() => {                                              // after the tap: the drop-downs close on a tap outside of them
    if (k === 'open') { openings.renderList(); $('#openDialog').showModal(); }
    else if (k === 'lights') toggleMenu($('#lightsMenu'), $('#lightsPill'), true);
    else if (k === 'low') { deviceList.setFilter('battery'); deviceList.open(); }
    else if (k === 'offline') $('#offlinePill').click();
  });
}
const full = initFullscreen({ $, t, locks: () => locks, changed: () => tabsUi.redraw() });   // ⛶, kept on for a user with the lock (#487)
/* 📱 the phone as an app (5.22.0, appshell.js / appui.js): Start, Räume, 3D-Haus, Energie, Mehr; a room as a page of its own */
let appPref = 'app';
try { appPref = localStorage.getItem(PREF_KEY) || 'app'; } catch { /* storage may be blocked */ }
const appOn = () => appMode({ phone: phoneMenu.isPhone(), live: isLive(), card: !!card, guest: document.body.classList.contains('guestview'), roomTablet: !!tabletRoom, pref: appPref });
let appBack = START;                                              // where "‹ Zurück" of a room page goes
/** 📷 on Start (5.36.0, the owner: "der Reiter Kamera … sehe ihn nirgends mehr"; on the phone it is under "Mehr"): the cameras, what moves */
function appCams() {
  return tabsUi.has('cameras') ? camPage.count() : { cams: 0, motion: 0 };
}
function appRooms() {
  const l = shownLayout();
  return l.floors.flatMap((f, fi) => (floorShown(fi) ? (f.rooms || []) : []).filter((r) => r.name && !r.terrace).map((r) => {
    const s = roomSummary(r, f, { placed: entityDevices(f), areaEntities: areaEntitiesOf(r), states, isOn: isLit, isOpen: (e) => isOpen(e), openingEntities: (o) => openingEntities(o), partOf: partOf() });
    return { fi, floor: f.name, id: r.id, key: `${f.id || fi}/${r.id}`, name: r.name, temp: s.temp, lights: s.lights, all: s.all, rgb: s.rgb, open: s.open, occupied: !!s.occupied };
  }));
}
/** a room of the building shown and the lights in it, as the 3D picture lights it (roomtiles.js roomLightIds, 5.36.0) */
function appRoomLights(fi, id) {
  const f = shownLayout().floors[fi], r = f?.rooms.find((x) => x.id === id);
  return r ? { f, r, lights: roomLightIds(r, f, entityDevices(f), areaEntitiesOf(r)) } : null;
}
function appOpenRoom(fi, id) {
  appBack = tabsUi.open() === 'house' ? START : tabsUi.open();
  document.body.classList.add('appRoom');
  tabsUi.show('house');
  resize();                                                       // the picture is only the top part now (style.css)
  switchFloor(fi); focusRoom(id); roomPanel.open(id);
  camera.position.lerp(controls.target, 0.3); controls.update();  // the room bigger in the picture on top (docs/ideen-5.23 C)
  if (!roomPanel.full()) roomPanel.show(roomPanel.tab());        // the whole card at once
  controls.autoRotate = true; controls.autoRotateSpeed = 1.2;     // the owner: the room on top, turning slowly, the controls below
  let back = $('#appBack');
  if (!back) {
    back = Object.assign(document.createElement('button'), { id: 'appBack', type: 'button' });
    back.addEventListener('click', appCloseRoom);
    document.body.append(back);
  }
  back.textContent = `‹ ${t(appBack === ROOMS ? 'app.tab.rooms' : 'app.tab.start')}`;
  back.hidden = false;
  appHero(fi, id);
}
/** the room page's picture (the owner's choice docs/ideen-5.23 C): the room big on top, faded out at the bottom, its name and values in it */
function appHero(fi, id) {
  let hero = $('#appHero');
  if (!hero) { hero = Object.assign(document.createElement('div'), { id: 'appHero' }); document.body.append(hero); }
  const r = appRooms().find((x) => x.fi === fi && x.id === id);
  hero.hidden = !r;
  if (!r) return;
  const sub = [r.temp == null ? '' : `${fmtNum(r.temp, 1, 1)} °C`, r.lights ? t('app.nOn', { n: r.lights }) : t('app.off'), r.open ? `🪟 ${t('app.open', { n: r.open })}` : ''].filter(Boolean).join(' · ');
  const b = document.createElement('b'), sm = document.createElement('small');
  setIconText(b, `${roomIcon(r.name)} ${r.name}`); sm.textContent = sub;
  hero.replaceChildren(Object.assign(document.createElement('i'), { className: 'fade' }), b, sm);
  hero.dataset.room = `${fi}/${id}`;
}
setInterval(() => { const h = $('#appHero'); if (h && !h.hidden && document.body.classList.contains('appRoom')) { const [fi, id] = h.dataset.room.split('/'); appHero(+fi, id); } }, 5000);
/** another tab while a room page is open: the room page ends without going anywhere */
function appCloseRoomSoft() {
  if (!document.body.classList.contains('appRoom')) return;
  document.body.classList.remove('appRoom');
  if ($('#appHero')) $('#appHero').hidden = true;
  controls.autoRotate = false; resize();
  const back = $('#appBack'); if (back) back.hidden = true;
}
function appCloseRoom() {
  if (!document.body.classList.contains('appRoom')) return;
  document.body.classList.remove('appRoom');
  if ($('#appHero')) $('#appHero').hidden = true;
  controls.autoRotate = false; resize();
  const back = $('#appBack'); if (back) back.hidden = true;
  roomPanel.close(); if (focusedRoom) focusRoom(null);
  tabsUi.show(appBack);
}
/* the room keeps turning on its page: a touch elsewhere stops the turning (kiosk.js), it starts again 4 s after the last touch of the picture */
let appTouched = 0;
canvas.addEventListener('pointerdown', () => { appTouched = Date.now(); });
setInterval(() => { if (document.body.classList.contains('appRoom') && !controls.autoRotate && Date.now() - appTouched > 4000) { controls.autoRotate = true; wake(); } }, 1000);
/* 🏠 the Start page's picture: the whole building shown, turning (housespinui.js, 5.28.0); drawn instead of the hidden 3D view */
const spinning = () => booted && appOn() && tabsUi.open() === START;
let spinIn = false;                                               // the 3D view opened from the picture: it turns on until the first touch
const houseSpin = initHouseSpin({
  renderer, scene, canvas, fov: camera.fov,
  ready: () => { if (!houseMode) { setHouseMode(true); applyHouseStates(); } },   // the whole house, as "3D-Haus" then shows it too
  house: () => ({ ...houseBounds(), y0: elev(groundIdx()), y1: elev(layout.floors.length - 1) + floorH() }),
  prepare: (cam) => {                                             // the walls in front sink for this camera (cutaway.js), doors move
    const keep = camera.position.clone();
    camera.position.copy(cam.position); updateCutaway(); camera.position.copy(keep);
    animateOpenings(); liveBatch.check();
    if (shadowDirty) { renderer.shadowMap.needsUpdate = true; shadowDirty = false; }
  },
});
canvas.addEventListener('pointerdown', () => { if (spinIn) { spinIn = false; controls.autoRotate = false; } });
const appUi = initAppUi({
  t, lang: () => currentLanguage(), host: $('#tabPages'), rooms: appRooms, ground: () => groundIdx(), icon: roomIcon, num: (v) => fmtNum(v, 1, 1),
  status: () => {
    const al = alarmPanel(states), w = weatherEntity(settings, states), tw = states[w]?.wx?.t;
    return { lightsOn: lightGroups.count(), alarm: al ? (al.state === 'disarmed' ? 'disarmed' : 'armed') : null, open: openings.items().length,
      offline: offline.devices().filter((x) => x.reason !== 'unlinked').length, low: deviceList.low(), check: tabsUi.has('check') ? checkPage.badge() : 0, temp: Number.isFinite(tw) ? tw : null,
      ...appCams() };
  },
  act: (k) => (k === 'check' || k === 'cams' ? tabsUi.show(k === 'cams' ? 'cameras' : 'check') : k === 'alarm' || k === 'temp' ? tabsUi.show(k === 'temp' && tabsUi.has('today') ? 'today' : 'house') : todayAct(k)),
  openRoom: appOpenRoom,
  lightsOff: (fi, id) => appRoomLights(fi, id)?.lights.filter((e) => isLit(e)).forEach((e) => live.callService(e, 'turn_off')),
  lightsOn: (fi, id) => appRoomLights(fi, id)?.lights.filter((e) => !isLit(e) && states[e] && states[e].state !== 'unavailable').forEach((e) => live.callService(e, 'turn_on')),   // 5.36.0
  scenes: (fi, id) => {                                           // the room's scenes and scripts: placed in it, of its area, setting one of its lights
    const x = appRoomLights(fi, id);
    if (!x) return [];
    const env = { devices: entityDevices(x.f), areas, states, pointInPoly };
    return [...new Set([...domainIds(env, x.r, 'scene'), ...scenesWith(states, x.lights), ...domainIds(env, x.r, 'script')])].filter((e) => states[e])
      .map((e) => ({ id: e, name: entities.find((y) => y.entity_id === e)?.name || e }));
  },
  scene: (e) => live.callService(e, 'turn_on'), house: () => hs.id() || 'main',
  spin: () => houseSpin.el,
  openHouse: () => { appCloseRoom(); tabsUi.show('house'); if (houseMode) spinIn = houseSpin.handOff(camera, controls); },
  show: (k) => { appCloseRoom(); tabsUi.show(k); }, tabs: () => tabsUi.tabs(), tabName: (x) => x.name || t(`tab.${x.key}`),
  canSettings: () => !locks.has('settings'), openSettings: () => $('#settingsBtn').click(),
  // 5.23.0 (docs/ideen-5.22): the house and the building from the selects of the tool bar (they switch as always)
  places: () => {
    const opts = (sel) => { const el = $(sel); return el && !el.closest('[hidden]') ? [...el.options].map((o) => ({ id: o.value, name: o.textContent.trim(), on: o.value === el.value })) : []; };
    const houses = opts('#houseSelect'), bsel = $('#buildingSelect');
    return { houses: houses.length ? houses : [{ id: hs.id(), name: hs.label(hs.list().find((h) => h.id === hs.id()) || {}), on: true }],
      buildings: bsel && !bsel.hidden && bsel.options.length > 1 ? opts('#buildingSelect') : [] };
  },
  pickHouse: (id) => { const el = $('#houseSelect'); if (el && el.value !== id) { el.value = id; el.dispatchEvent(new Event('change', { bubbles: true })); } },
  pickBuilding: (id) => { const el = $('#buildingSelect'); if (el && el.value !== id) { el.value = id; el.dispatchEvent(new Event('change', { bubbles: true })); } },
  chipList: (k) => {
    if (k === 'lights') {
      const lit = lightGroups.lit(), name = (e) => entities.find((x) => x.entity_id === e)?.name || e;
      return { title: `💡 ${t('app.lightsOn', { n: lit.length })}`, empty: t('app.allLightsOff'), items: lit.map((e) => ({ icon: '💡', text: name(e), right: '⏻', keep: false, act: () => live.callService(e, 'turn_off') })),
        foot: lit.length ? { text: t('app.allOff2'), ask: t('app.offAllAsk', { n: lit.length }), act: () => lit.forEach((e) => live.callService(e, 'turn_off')) } : null };
    }
    if (k === 'open') {
      const list = openings.items();
      return { title: `🪟 ${t('app.open', { n: list.length })}`, items: list.map((o) => ({ icon: o.kind === 'door' ? '🚪' : '🪟', text: o.name, right: o.room, act: () => todayAct('open') })) };
    }
    if (k === 'offline') {
      const list = offline.devices().filter((x) => x.reason !== 'unlinked');
      return { title: `📴 ${t('app.offline', { n: list.length })}`, items: list.map((x) => ({ icon: '📴', text: x.name || x.entity, right: x.room, act: () => todayAct('offline') })) };
    }
    return null;
  },
  menu: () => [['✏️', 'app.edit', '#modeSwitch [data-mode=edit]'], ['🎬', 'app.guide', '#guideBtn'], ['🗄️', 'app.backup', '#backupBtn'], ['🛡️', 'app.timeline', '#timelineBtn']]
    .filter(([, , sel]) => { const el = $(sel); return el && !el.hidden && !el.closest('.edit-only') && getComputedStyle(el).display !== 'none' || (el && sel.includes('modeSwitch') && me.canEdit); })
    .map(([icon, key, sel]) => ({ icon, text: t(key), act: () => $(sel).click(), data: { act: key.replace('app.', 'menu-') } })),
  houseButtons: () => [{ key: 'colors', icon: '🎨', title: t('app.colors'), source: () => $('#modeBar') }, { key: 'view', icon: '👁', title: t('app.view'), source: () => $('#viewMenu') },
    ...($('#sceneBar')?.querySelector('button') ? [{ key: 'scenes', icon: '🎬', title: t('app.scenes'), source: () => $('#sceneBar') }] : [])],
  classic: () => { appPref = 'classic'; try { localStorage.setItem(PREF_KEY, 'classic'); } catch { /* not kept */ } toAppBtn.hidden = false; tabsUi.redraw(); tabsUi.show('house'); },
});
/** in the classic view on a phone: the way back to the app (in the ☰ menu, phonemenu.js folds #toolbar) */
const toAppBtn = Object.assign(document.createElement('button'), { type: 'button', id: 'toAppBtn', className: 'phoneOnly', hidden: appPref !== 'classic' });
toAppBtn.dataset.i18n = 'app.toApp';
toAppBtn.addEventListener('click', () => { appPref = 'app'; try { localStorage.removeItem(PREF_KEY); } catch { /* not kept */ } toAppBtn.hidden = true; tabsUi.redraw(); tabsUi.home(); });
$('#toolbar').append(toAppBtn);
const tabsUi = initTabsUi({
  app: { on: appOn, more: () => appUi.openMore() },
  $, t, settings: () => settings, isLive: () => isLive(), card: !!card && !card.tabs, me: () => dash.variants.me(me), full,   // "Ansehen als" (#507)
  pages: () => ({ today: { el: $('#tabPages [data-page=today]'), ...todayPage }, energy: { el: $('#tabPages [data-page=energy]'), ...energyPage },
    climate: { el: $('#tabPages [data-page=climate]'), ...climatePage }, cameras: { el: $('#tabPages [data-page=cameras]'), ...camPage },
    media: { el: $('#tabPages [data-page=media]'), ...mediaPage }, household: { el: $('#tabPages [data-page=household]'), ...householdPage },
    routines: { el: $('#tabPages [data-page=routines]'), ...routinesPage }, family: { el: $('#tabPages [data-page=family]'), ...familyPage },
    log: { el: $('#tabPages [data-page=log]'), ...logPage }, check: { el: $('#tabPages [data-page=check]'), ...checkPage },
    ...dash.customPages(), ...appUi.pages() }),
  edit: dash.edit, tabEdit: dash.tabEdit, after: dash.after,      // the scene bar, an open light window (#597)
  onShow: (tab, was) => { if (tab !== 'house') appCloseRoomSoft(); if (tab !== 'house' && spinIn) { spinIn = false; controls.autoRotate = false; } if (spinning()) applyStates(); document.body.classList.toggle('appMode', appOn()); document.body.classList.toggle('pageOpen', tab !== 'house'); appUi.houseFabs(appOn() && tab === 'house'); if (tab !== 'house') { popup.close(); roomPanel.close(); search.close(); toggleViewMenu(false); } else if (was !== 'house') applyStates(); wake(); },   // back to the house: it catches up on the states (#494)
});

/* ================= Floor cards (whole-house view): the code lives in floorcards.js ================= */
const floorCards = initFloorCards({
  $, t, camera, canvas, layout: () => shownLayout(), states: () => states, onStates: ON_STATES, settings: () => settings, isOpen: (e) => isOpen(e), houseMode: () => houseMode,
  layoutMode: () => layoutMode, roomFocused: () => !!focusedRoom, elev: (i) => elev(i), floorH, switchFloor: (i) => switchFloor(i),
});

/* colour scale at the edge while a room colouring is on */
let legendKey = '';
function updateViewLegend() {
  const el = $('#viewLegend');
  if (!el) return;
  const vs = VIEW_STOPS[viewMode];
  const stops = vs && settings[vs[0]];
  const key = stops ? JSON.stringify([viewMode, stops, settings.language]) : '';
  if (key === legendKey) return;
  legendKey = key;
  el.hidden = !stops;
  if (!stops) return;
  const lo = stops[0].v, hi = stops[stops.length - 1].v, pct = (v) => (((v - lo) / (hi - lo || 1)) * 100).toFixed(1);
  const grad = stops.map((s) => `${s.c} ${pct(s.v)}%`).join(', ');
  const title = { temp: t('vm.temp'), humid: t('vm.humid'), co2: t('vm.co2') }[viewMode];
  // a vertical scale like a thermometer: high values on top, every colour stop labelled
  el.innerHTML = `<b>${title}</b><div class="lg"><i style="background:linear-gradient(0deg, ${grad})"></i><div class="lgv">${stops.map((s) => `<span style="bottom:${pct(s.v)}%">${s.v} ${vs[1]}</span>`).join('')}</div></div>`;
}
/** new states (or a new look): what shows them is brought up to date. While a page of the tab bar lies over the house only what can be
 *  seen over it (the warnings, the page; the low batteries for ☀ Heute); the house catches up when it is shown again (onShow of the tab
 *  bar, #494) */
function applyStates() {
  const own = !placedMemo;
  if (own) placedMemo = new Map();
  try {
    if (tabsUi.covered() && !spinning()) { alertsUi.update(); deviceList.update(); tabsUi.update(); }   // 🏠 the turning house on Start shows the states
    else applyHouseStates();
  } finally { if (own) placedMemo = null; }
}
function applyHouseStates() {
  if (plan?.isVisible()) plan.render();
  updateViewLegend();
  power.update();
  energyFlow.update();                    // the energy flow as a picture (#420)
  roomTiles.update();                     // the room tiles (#421) and the favourites in front of them (#471)
  lightGroups.update();                   // "💡 n an" and its list (#471)
  roomLabels.update();                    // the labels over the rooms (#430)
  energyUi.update();                      // the tab "⚡ Rechnung" while it is open (#378)
  cams.updateCones();
  radar.update();
  cams.updatePill();
  tabsUi.update();                        // the tab bar and its open page (#479)
  floorCards.update();
  const offList = offline.update(), offIds = offlineMarks(offList);   // what is offline or linked to nothing: a sign in 3D too (#375)
  offReasons = new Map(); offList.forEach((x) => { if (!offReasons.has(x.id) || offReasons.get(x.id) === 'unlinked') offReasons.set(x.id, x.reason); });
  deviceList.update();                    // the device overview (#376): its button, and the list while it is open
  alertsUi.update();
  sky.apply();                            // the sky of the hour and the weather (#418, #419)
  if (!layout.floors[floorIdx]) return;
  applyOpenings();
  const bv = belowVis();
  liveFloors(layout.floors.length, floorIdx, houseMode).forEach((fi) => {   // the whole-house view: every floor, not only the one opened last (#392)
    const f = layout.floors[fi];
    f.devices.forEach((d) => {
      const obj = registry.get(d.id);
      if (!obj) return;
      const ghost = houseMode ? !!obj.userData.ghost : fi < floorIdx;   // dimmed: below the open floor (whole house: a see-through basement)
      const on = d.entity && isOnNow(d.entity);
      const rgb = on ? lampRgb(d, states[d.entity]) : null;   // lit parts take the light's colour (or the one set on a lamp that reports none, #367)
      if (obj.userData.heat) paintHeat(obj.userData, heatLook(heatMode(d.entity, states[d.entity], on, d.type)));   // a radiator: red while it heats, cool blue while not; an air conditioner's outlet (heating.js)
      obj.userData.glow?.forEach((m) => {
        m.emissive.set(on ? (rgb ? new THREE.Color(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255) : (m.userData.on ?? 0xffd27a)) : 0x000000);   // on: a part's own colour (a sauna's stones, a screen)
        m.emissiveIntensity = on ? 1.4 : 0;
      });
      const hg = obj.userData.holoGlow;
      if (hg) {
        const solid = obj.userData.solid, onOp = ghost ? 0.12 + 0.5 * bv : (solid ? 1 : 0.8), offOp = ghost ? 0.03 + 0.2 * bv : (solid ? 0.8 : 0.38);
        hg.fill.forEach((m) => { if (on && rgb) m.color.setRGB(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255); else m.color.setHex(on ? HOLO.on : HOLO.fill); m.opacity = on ? onOp : offOp; });
        hg.edge.forEach((m) => { if (on && rgb) m.color.setRGB(Math.min(1, rgb[0] / 255 + 0.35), Math.min(1, rgb[1] / 255 + 0.35), Math.min(1, rgb[2] / 255 + 0.35)); else m.color.setHex(on ? HOLO.onEdge : HOLO.edge); });
      }
      if (obj.userData.led) {                                  // the TV's own backlight, driven by a second entity
        const lon = !!d.ledEntity && ON_STATES.has(states[d.ledEntity]?.state), lrgb = lon && Array.isArray(states[d.ledEntity]?.rgb) ? states[d.ledEntity].rgb : null;
        obj.userData.ledParts.forEach((m) => { m.visible = !!d.ledEntity; });
        obj.userData.led.forEach((m) => { m.emissive.set(lon ? (lrgb ? new THREE.Color(lrgb[0] / 255, lrgb[1] / 255, lrgb[2] / 255) : 0xffd27a) : 0x000000); m.emissiveIntensity = lon ? 1.4 : 0; });
        const hl = obj.userData.holoLed;
        if (hl) {
          hl.fill.forEach((m) => { if (lon && lrgb) m.color.setRGB(lrgb[0] / 255, lrgb[1] / 255, lrgb[2] / 255); else m.color.setHex(lon ? HOLO.on : HOLO.fill); m.opacity = lon ? 1 : 0.5; });
          hl.edge.forEach((m) => { if (lon && lrgb) m.color.setRGB(Math.min(1, lrgb[0] / 255 + 0.35), Math.min(1, lrgb[1] / 255 + 0.35), Math.min(1, lrgb[2] / 255 + 0.35)); else m.color.setHex(lon ? HOLO.onEdge : HOLO.edge); });
        }
      }
      if (obj.userData.segs) ringLook(obj, obj.userData.segs.map((_, i) => {   // LED ring and LED zones: every section shows its own light, editing: its colour (modelfx.js)
        const e = sectionEntity(d, i), son = !!e && ON_STATES.has(states[e]?.state);
        return { on: son, rgb: son && Array.isArray(states[e]?.rgb) ? states[e].rgb : null };
      }), { ghost, bv, edit: !isLive() });
      obj.visible = !obj.userData.cutHidden && !(d.hideModel && isLive()) && !(d.type === 'presence' && isLive() && d.entity && !on)      // a person who is not there is not drawn in live mode
        && !power.hides(d.id);                                  // the power editor shows nothing but the power things (#174: the next state update brought them all back)          // invisible lights (LED strips ...) still shine, they just are not drawn in live mode
      const ballOn = on || pieceEntities(d).some((e) => isOnNow(e));   // a piece with LED zones: lit while one of them is
      tapBalls.update(d.id, ballOn, rgb, isLive() && !ghost, obj.visible, offIds.get(d.id)?.reason);   // the ball to tap in the live mode, lit while on (#238), the offline sign (#375)
      const sp = labelSprites.get(d.id);
      if (sp) { sp.visible = settings.labelMode !== 'none' && obj.visible && !roomLabels.quiet(); sp.userData.setText(labelText(d.entity, d.type), isHolo() && states[d.entity]?.unit === 'W', pillTone(d, states[d.entity], on)); }   // a heater's temperature: red / blue
    });
  });
  tapBalls.settle();                      // tap balls that would cover each other move apart (#244)
  const nwMarks = isLive() ? new Map() : noWatchMarks(shownLayout());   // 🔕 in the editor: what is left out of the watching (nowatch.js, #780)
  offMarks.update(new Map([...offIds, ...nwMarks]), new Map([...offList.map((x) => [x.id, x.floor]), ...[...nwMarks].map(([id, m]) => [id, m.floor])]));   // the offline sign over what has no ball showing it (offlinemarks.js)
  radio.update();                         // 📡 the signal signs while „Funk“ is on (radioui.js)
  buildNav();                             // room pills show a dot while somebody is in the room
  {                                       // lit rooms: light spreads from each lamp, in the lamp's colour (hologram: tints the floor itself, other themes: a glow layer on top)
    const holo = isHolo();
    roomMeshes.forEach(({ mesh, room, wash, glow, f, ghost }) => {
      const target = holo ? mesh : glow;
      const U = target?.material.uniforms;
      if (!U) return;
      const k = ghost ? 0.3 + 0.6 * bv : 1;
      const heat = viewMode === 'normal' ? null : roomHeat(room, f);
      if (!holo) paintFloor(mesh.material, room, heat);      // solid themes: the floor itself takes the temperature / humidity colour, else its pattern (#427, floortex.js)
      const lights = heat ? [] : lampLights(entityDevices(f), room, { states, onStates: ON_STATES, rooms: f.rooms, settings });   // a TV's backlight and each LED ring section are lights of their own (lamplight.js)
      fillLights(target.material, lights, holo ? 1 : (ghost ? k : 1));
      if (holo) U.uBase.value.copy(heat != null ? hexVec(heat) : hexVec(HOLO.floor));
      else glow.visible = lights.length > 0;
      if (wash) { fillLights(wash.material, lights, k); wash.visible = lights.length > 0; }
    });
  }
  if (popup.current()) popup.render();
  if (roomPanel.current() && !document.activeElement?.matches?.('#roomPanel input, #roomPanel select')) roomPanel.render(true);   // (renders the heating panel too) only when what it shows changed (roompanel.js)
  markShadows();                                                   // things may have shown, hidden or moved (also after every build)
}

/* ---- The device overview (#376): the code lives in devicelist.js; only the building shown (#451) ---- */
const deviceList = initDeviceList({
  $, t, layout: () => shownLayout(), states: () => states, batteryOf: () => batteryOf, offline: () => offReasons, onStates: ON_STATES,
  pointInPoly: (...a) => pointInPoly(...a), distToPoly, nameOf: (e) => entities.find((x) => x.entity_id === e)?.name, ready: () => entities.length > 0,
  show: (target) => offline.show(target), narrow: () => matchMedia(PHONE_QUERY).matches,
});
/* ---- Offline devices: the code lives in offline.js, their signs in 3D in offlinemarks.js (#375) ---- */
const offMarks = initOfflineMarks({ registry, labelSprites, ballShown: (id) => tapBalls.shown(id), floorShown: (fi) => houseMode || fi === floorIdx });
const radio = initRadioUi({ $, t, registry, layout: () => shownLayout(), states: () => states, signals: () => signals,   // 📡 Funk-Karte (radioui.js)
  canEdit: () => me.canEdit, switchOn: (list) => switchSignalsOn(list), reload: async () => { signals = await fetchSignals(); },   // 📡 Alle einschalten (5.28.2)
  openings: (f) => openingWalls(f).flatMap((w) => w.openings || []), floorShown: (fi) => houseMode || fi === floorIdx, wake: () => wake(),
  locate: (id) => {                                              // a tap on a row of the card: fly to it, as the search does
    const fl = shownLayout().floors, fi = fl.findIndex((x) => (x.devices || []).some((d) => d.id === id));
    if (fi >= 0) search.goTo({ kind: 'device', id, floor: fi });
    else search.goTo({ kind: 'opening', id, floor: fl.findIndex((x) => openingWalls(x).some((w) => (w.openings || []).some((o) => o.id === id))) });
  } });
const offline = initOffline({
  $, t, layout: () => shownLayout(), entities: () => entities, states: () => states, catOf, pointInPoly: (...a) => pointInPoly(...a), currentLanguage: () => currentLanguage(),
  houseMode: () => houseMode, floorIdx: () => floorIdx, switchFloor: (i) => switchFloor(i), isLive: () => isLive(), liveSelect: (h) => liveSelect(h),
  selectLocked: (sel) => { selection = sel; lockedSel = true; refreshSelection(); }, jump: (x) => search.goTo(x),
  canEdit: () => me.canEdit, leaveOut: (x) => { snapshot(); if (leaveOut(layout, x)) { changed(); renderFloorPanel(); refreshSelection(); } },   // 🔕 Nicht überwachen (nowatch.js, #780)
});

/* ================= Warnings (#58) and the "Where is ...?" search (#62): the code lives in alertsui.js and search.js ================= */
const alertsUi = initAlertsUi({
  $, t, layout: () => layout, entities: () => entities, settings: () => settings, areaOf: () => areaOf, pointInPoly: (...a) => pointInPoly(...a),
  openingEntities: (o) => openingEntities(o), build: () => build(), isLive: () => isLive(), houseMode: () => houseMode, floorIdx: () => floorIdx,
  switchFloor: (i) => switchFloor(i), focusRoom: (id) => focusRoom(id), openRoomPanel: (id) => roomPanel.open(id), kioskTouched: () => kiosk.touched(),
});
const search = initSearch({
  $, t, layout: () => shownLayout(), entities: () => entities, pointInPoly: (...a) => pointInPoly(...a), houseMode: () => houseMode, floorIdx: () => floorIdx,
  switchFloor: (i) => switchFloor(i), focusRoom: (id) => focusRoom(id), focusedRoom: () => focusedRoom, openRoomPanel: (id) => roomPanel.open(id),
  isLive: () => isLive(), liveSelect: (h) => liveSelect(h), elev: (i) => elev(i), scene, camera, controls,
  selectLocked: (sel) => { selection = sel; lockedSel = true; refreshSelection(); }, wake: () => wake(),
});

/* ================= Wall tablet (#61): the code lives in kiosk.js ================= */
const phoneMenu = initPhoneMenu({ $, onPhone: () => applyViewPolicy() });   // phones: the tool bar folds into a ☰ menu, live only 3D (phonemenu.js, #299, #624)
initSafeArea();   // the iPhone's home bar strip: not kept clear twice in the Home Assistant app (safearea.js)
const tabletSettings = () => kioskFor(settings, me.kiosk);   // the settings with this tablet's own values over them (kioskprefs.js, 5.13.0)
const tabletExtras = initTabletExtras({    // 🧽 cleaning and the brightness of Fully Kiosk (tabletextras.js, 5.13.0)
  $, t, settings: tabletSettings, isPhone: () => phoneMenu.isPhone(), closePopups: () => { popup.close(); search.close(); },
});
const kiosk = initKiosk({
  $, t, lang: () => currentLanguage(), controls, settings: tabletSettings, states: () => states, isLive: () => isLive(),
  layout: () => layout, floorIdx: () => floorIdx, onScreen: (x) => tabletExtras.onScreen(x),   // the screen saver "floors", 🧽 and Fully Kiosk (5.13.0)
  closeLivePopup: () => popup.close(), closeRoomPanel: () => roomPanel.close(), closeSearch: () => search.close(),
  tabletRoom: () => tabletRoom, findRoomByName: (n) => findRoomByName(n), switchFloor: (i) => switchFloor(i), focusRoom: (id) => focusRoom(id), focusedRoom: () => focusedRoom,
  openRoomPanel: (id) => roomPanel.open(id), groundIdx: () => groundIdx(), fitCamera: () => fitCamera(),
  applyStart: () => cardUi?.start() ?? (me.start ? startView.apply(me.start) : null),             // the card's floor (#13), else a saved start view (#315)
  homeTab: () => tabsUi.home(),                                                                    // the start tab of the tab bar (#479)
  houseTab: () => { if (tabsUi.covered()) tabsUi.show(HOME); },                                    // the turning house of the screen saver must be seen
});
/* ---- Dashboard card (#13): the floor to start with, the room colouring, without room panel or bars, only one room or only its panel; the code lives in cardmode.js ---- */
const cardUi = card && initCardMode({
  $, t, opts: card, layout: () => layout, groundIdx: () => groundIdx(), tabletRoom: () => tabletRoom, switchFloor: (i) => switchFloor(i), setHouseMode: (on) => setHouseMode(on),
  floorIdx: () => floorIdx, focusedRoom: () => focusedRoom, focusRoom: (id) => focusRoom(id), room: () => (tabletRoom && findRoomByName(tabletRoom)) || null,
  openRoomPanel: (id) => roomPanel.open(id),
});

function refreshSelHelper() {
  if (selHelper) { scene.remove(selHelper); selHelper = null; }
  multiSel?.outline();
  const obj = selection && (selection.kind === 'opening' ? openingHandles.get(selection.id)?.mesh : registry.get(selection.id));
  if (!obj) return;
  selHelper = new THREE.BoxHelper(obj, 0x3fa9f5);
  scene.add(selHelper);
}
function refreshSelection() {
  plan?.render();
  // keep the selection even when the object is not drawn (e.g. hidden by a focused room or off screen), so it can still be found, moved to view or deleted
  if (selection && !registry.get(selection.id)) {
    const f = floor();
    const exists = (selection.kind === 'cable' && power.findCable(selection.id)) || plotUi.pointsOf(selection.kind, selection.id) || f && [openingWalls(f), f.rooms, f.devices, f.blocks, f.stairs, f.holes].some((l) => (l || []).some((q) => q.id === selection.id || (q.openings || []).some((o) => o.id === selection.id)));
    if (!exists) selection = null;
  }
  if (!selection) lockedSel = false;
  if (returnToTool && !selection) { const back = returnToTool; setTool(back); }   // the placed device is deselected: carry on placing
  document.body.classList.toggle('locksel', lockedSel);
  refreshSelHelper();
  renderProps();
  if (tool === 'plot') plotUi.render();                               // the list of the areas marks the selected one (#538)
}


/* ---- Several things at once (Shift + click, Delete removes them all, #211); the code lives in multisel.js ---- */
multiSel = initMultiSelect({
  $, t, scene, registry, openingMesh: (id) => openingHandles.get(id)?.mesh, selection: () => selection,
  setSelection: (sel) => { selection = sel; refreshSelection(); }, deleteItem: (sel, batch) => deleteItem(sel, batch),
  snapshot: () => snapshot(), changed: () => changed(), setStatus: (x) => setStatus(x),
});
/* ---- Cutaway: walls between the camera and the interior sink down (or turn see-through) so you can look inside; the code lives in cutaway.js ---- */
const cutaway = initCutaway({
  camera, elev: () => elev(), settings: () => settings, lowWalls: () => lowWalls, halfCut: () => halfCut, isLive: () => isLive(), walls: () => cutawayWalls,
  center: () => wallsCenter(), roofsCount: () => roofsUi.faded.length, updateRoofFade: () => updateRoofFade(), updateEarthCut: () => updateEarthCut(), wallSee: WALL_SEE,
});
const wallCutawayInfo = (w, group) => cutaway.info(w, group);
function updateCutaway() { return cutaway.update(); }

/* ---- Compass: the ring stands still, the needle turns with the camera; the code lives in compass.js ---- */
const compass = initCompass({ $, t, camera, controls, north: () => northOf(layout) });

/* ================= Changes, undo, save: the undo list and the autosave live in persist.js ================= */
const persist = initPersist({
  t, layout: () => layout, url: () => hs.url(), autosaveSeconds: () => settings.autosaveSeconds, setStatus: (x) => setStatus(x),
  conflict: () => houseLoad.askConflict(), reopen: (l) => { layout = l; normalizeLayout(); showPlan(layout); renderObjList(); refreshSelection(); },   // another screen saved meanwhile (#403)
});
/* "Gelöscht · ↶ Rückgängig" for a few seconds after a deletion (#471), undotoast.js; it goes with the next change, undo or redo */
const undoToast = initUndoToast({ $, t, undo: () => undo() });
function snapshot() { persist.snapshot(); undoToast.changed(); }
/** another state of the plan replaces the open one (undo, redo, the plan loaded again): the floor stays, nothing is selected */
function showPlan(l) {
  layout = l;
  floorIdx = Math.min(floorIdx, layout.floors.length - 1);
  selection = null; focusedRoom = null; multiSel.clear(); clearFocusOutline();
  knownRooms = roomIds();
  fillFloorSelect(); build(); bgUi.render(); renderFloorPanel(); neighbors.renderUi(); historyButtons();
  buildingsUi?.renderSwitch(); buildingsUi?.renderPanel();
}
function undo() { undoToast.hide(); const prev = persist.popUndo(); if (prev) { showPlan(prev); scheduleSave(); } }
function redo() { undoToast.hide(); const next = persist.popRedo(); if (next) { showPlan(next); scheduleSave(); } }      // #404
/** the ↶ / ↷ buttons can be pressed only while there is something to undo / do again */
function historyButtons() { $('#undoBtn').disabled = !persist.canUndo(); $('#redoBtn').disabled = !persist.canRedo(); }
function changed(rebuild = true) {
  claimNewRooms();
  if (rebuild) build();
  renderObjList();
  scheduleSave();
  buildingsUi?.renderPanel();                                      // a new room shows up in "Buildings in this plan" (#409)
}
function setStatus(txt) { showStatus($('#status'), txt, isLive()); }   // statusline.js: in the live view it goes again after a few seconds
function scheduleSave() { persist.schedule(); historyButtons(); }
/* ================= Resizable side panel (drag its left edge) ================= */
(() => {
  const bar = $('#panelResizer'), root = document.documentElement;
  const apply = (w) => root.style.setProperty('--panel-w', `${Math.max(240, Math.min(Math.round(window.innerWidth * 0.7), w))}px`);
  try { const w = +localStorage.getItem('fp.panelW'); if (w) apply(w); } catch { /* private mode */ }
  bar.addEventListener('pointerdown', (e) => {
    bar.setPointerCapture(e.pointerId); bar.classList.add('drag');
    const move = (ev) => apply(window.innerWidth - ev.clientX);
    const up = () => {
      bar.classList.remove('drag'); bar.removeEventListener('pointermove', move); bar.removeEventListener('pointerup', up);
      try { localStorage.setItem('fp.panelW', parseInt(getComputedStyle($('#panel')).width, 10)); } catch { /* ignore */ }
      resize?.();
    };
    bar.addEventListener('pointermove', move); bar.addEventListener('pointerup', up);
  });
})();

/* ================= Houses (several floor plans): list, drop-down and buttons live in houses.js; loading a plan stays here ================= */
const hs = initHouses({ $, t, params, save: () => save(), switchHouse: (id) => switchHouse(id), alert: (x) => alert(x) });
const houseLoad = initHouseLoad({
  $, t, hs, hasLayout: () => !!layout, flush: async () => { if (persist.touched()) await save(); }, load: () => persist.load(), setStatus: (x) => setStatus(x),
  alert: (x) => alert(x), confirm: (x) => confirm(x), reload: () => location.reload(),
  opened: (l) => {                                                 // a plan was opened: the ground floor, nothing selected, a fresh undo list
    layout = l;
    normalizeLayout();
    persist.clearUndo(); historyButtons();
    buildingsUi.opened(); knownRooms = roomIds();                  // the building this screen shows in this plan (#409)
    floorIdx = groundIdx(); selection = null; lockedSel = false; focusedRoom = null; houseMode = false; document.body.classList.remove('house');   // open on the ground floor, not in the basement
    clearFocusOutline(); hs.renderUi(); neighbors.renderUi();
    build(); fitCamera(); buildNav(true); bgUi.render(); renderFloorPanel(); renderObjList(); refreshSelection();
    if (booted) setTimeout(() => glassWall.update(), 1500);      // 🍏 another house: its own picture behind the pages
  },
});
function switchHouse(id) { return houseLoad.switchHouse(id); }
buildingsUi = initBuildingsUi({
  $, t, layout: () => layout, houseId: () => hs.id(), houses: () => hs.list(), houseLabel: (h) => hs.label(h), uid: () => uid(), floorH,
  snapshot: () => snapshot(), changed: () => changed(), setStatus: (x) => setStatus(x), confirm: (x) => confirm(x),
  areas: () => areas, scope: () => buildingScope.info(), refresh: () => buildingScope.load(true), nameOf: (e) => entities.find((x) => x.entity_id === e)?.name,   // the areas of Home Assistant per building
  shownChanged: () => {                                            // another building shown: its floor (the ground floor when the open one has nothing of it), framed
    refreshView();
    if (tabsUi) { tabsUi.redraw(); tabsUi.render(tabsUi.open()); }   // the pages show only what belongs to it (#677)
    if (view && !floorShown(floorIdx, true)) {
      const ok = view.floors.map((_, i) => i).filter((i) => floorShown(i, true));
      if (ok.length) floorIdx = ok.find((i) => i >= groundIdx()) ?? ok[0];
    }
    selection = null; lockedSel = false; focusedRoom = null; multiSel.clear(); clearFocusOutline();
    build(); fitCamera(); buildNav(true); renderObjList(); refreshSelection(); floorCards.update(); renderFloorPanel();
  },
});
initImport({ t, lang: () => currentLanguage(), houseId: () => hs.id(), onImported: (j) => houseLoad.openImported(j) });
welcomeUi = initWelcome({
  t, getLayout: () => layout, isEdit: () => !isLive(), loaded: () => planLoaded,
  draw: () => { firstSteps?.open(); $('#viewSplit').click(); setTool('wall'); },     // each way in also opens 🧭 Erste Schritte
  example: () => { firstSteps?.open(); return houseLoad.openExample(); },
  ai: () => { firstSteps?.open(); $('#importOpen').click(); },                     // the import dialog with its three steps (5.30.0, #779)
  importJson: () => { firstSteps?.open(); $('#importOpen').click(); $('#importFile').click(); },   // a ready-made file: straight to choosing it
});
welcomeUi.update();
/* 🧭 Erste Schritte (5.25.0): the four steps from the empty plan to the finished house (firststeps.js, firststepsui.js) and the "⋯" menu
   of the editor's top bar (topmore.js) */
const placedEverywhere = () => {
  const s = new Set();
  layout.floors.forEach((f) => {
    entityDevices(f).forEach((d) => { if (d.entity) s.add(d.entity); });
    openingWalls(f).forEach((w) => (w.openings || []).forEach((o) => linkedEntities(o).forEach((e) => s.add(e))));
  });
  return s;
};
const stillToPlace = () => toPlace(layout, areas, placedEverywhere(), (id) => !!classify(entityInfo(id)));
const selectRoomAt = (fi, id) => { if (houseMode || fi !== floorIdx) switchFloor(fi); selection = { kind: 'room', id }; lockedSel = false; refreshSelection(); };
firstSteps = initFirstSteps({
  t, host: $('#welcome').parentElement,
  stats: () => {
    const rooms = layout.floors.flatMap((f) => f.rooms || []);
    return { rooms: rooms.length, linked: rooms.filter((r) => r.area).length, areas: areas.length, toLink: nameMatches(areas, layout).length,
      unplaced: stillToPlace().reduce((n, x) => n + x.ids.length, 0), devices: layout.floors.reduce((n, f) => n + (f.devices || []).length, 0) };
  },
  show: () => !isLive() && planLoaded && me.canEdit !== false && $('#welcome').hidden,
  ai: () => $('#importOpen').click(),                       // 🤖 from the floor plan by AI: the import dialog (5.30.0, #779)
  draw: () => { $('#viewSplit').click(); setTool('wall'); },
  example: () => houseLoad.openExample(),
  linkAll: () => {
    const todo = nameMatches(areas, layout);
    if (!todo.length) return;
    snapshot(); todo.forEach(({ room, area }) => { room.area = area.id; }); changed();
    setStatus(t('fs.linked', { n: todo.length }));
  },
  linkOne: () => { const x = firstUnlinked(layout); if (x) selectRoomAt(x.fi, x.room.id); },
  placeAll: () => {
    const list = stillToPlace();
    if (!list.length) return;
    snapshot();
    const n = list.reduce((sum, { fi, room, ids }) => sum + autoPlace(room, ids, layout.floors[fi], false).devices.length, 0);
    changed(); build();
    setStatus(t(n === 1 ? 'fs.placed1' : 'fs.placed', { n }));
  },
  placeOne: () => { const x = stillToPlace()[0]; if (x) selectRoomAt(x.fi, x.room.id); },
  goLive: () => setMode('live'),
  settings: () => $('#settingsBtn').click(),
  video: () => $('#guideBtn').click(),
  busy: () => tool !== 'select',
});
initTopMore({ $, t, firstSteps: () => firstSteps.open() });
setInterval(() => firstSteps.update(), 1500);                       // follows the house: rooms drawn, linked, devices set

function save() { return persist.save(); }

/* ================= Picking / snapping: the ray into the scene and what it hits live in picking.js ================= */
const picking = initPicking({
  canvas, camera, pickables, isLive: () => isLive(), elev: () => elev(), floor: () => floor(), layout: () => layout,
  power: { hides: (id) => power.hides(id), isMode: () => power.isMode(), pick: (e, hits) => power.pick(e, hits) }, findOpening: (id) => findOpening(id),
  hasBall: (id) => tapBalls.shown(id),                                 // live mode: a device with a ball is tapped on its ball only (#262)
});
function setRay(e) { picking.setRay(e); }
function groundPoint(e) { return picking.groundPoint(e); }
function pickHit(e) { return picking.pickHit(e); }
function pick(e) { return picking.pick(e); }

function snap(p, fine = false) { return snapPoint(p, floor().walls, fine ? 0.05 : settings.grid); }
const findWall = (id) => floor().walls.find((w) => w.id === id);
const findOpening = (id) => {
  for (const w of openingWalls(floor())) {
    const o = (w.openings || []).find((x) => x.id === id);
    if (o) return { wall: w, opening: o };
  }
  return null;
};

/* ================= Drawing and dragging in 3D: the code (and the drawing state) lives in draw3d.js, set up at "Pointer events" ================= */
let draw3d = null;
function endDrawing() { draw3d.endDrawing(); }

/** a new device of the chosen type at (x, z), with the chosen entity; wall things click onto the nearest wall */
function newDevice(x, z) {
  const custom = isCustom(deviceType);
  const def = custom ? { y: 0 } : DEVICE_TYPES[deviceType];
  const ent = entities.find((v) => v.entity_id === entityChoice);
  const d = {
    id: uid(), type: deviceType, x, z, y: def.y || 0, rot: 0, scale: 1,
    name: ent?.name || (custom ? deviceType.slice(4) : t(`dev.${deviceType}`)), entity: entityChoice || '',
  };
  palettes.used(deviceType);                                     // "last used" on top of the library (#471)
  if (deviceType === 'nanoleaf') d.panels = DEFAULT_PANELS.map((p) => ({ ...p }));
  if (deviceType === 'kitchenrun') Object.assign(d, { legs: DEFAULT_LEGS(), upper: true, depth: 0.6 });
  if (deviceType === 'closet') d.cab = closetPreset('wardrobe3');     // a cabinet to build: a three-door wardrobe to start from (closet.js)
  if (deviceType === 'ledring') Object.assign(d, ringAt(x, z));     // all around the room it is placed in, just under the ceiling
  if (WALL_TYPES.has(deviceType)) snapToWall(d, 0.8);          // wall-hung things click onto the nearest wall
  if (power.isMode() && !power.shows(deviceType)) { power.setMode(false); setTool('device'); setStatus(t('power.editorOff')); }   // the power editor would hide it at once (#207)
  return d;
}
/** a meter of the energy dashboard put into the plan (#407): on the floor shown, in its middle (on the nearest wall when it hangs on one) */
/** LED ring along the walls of the room at (x, z), `inset` metres from the room outline; a 2 x 2 m square outside rooms */
function ringAt(x, z, inset = RING_DEFAULT_INSET) { return ringAround(roomAt(x, z), x, z, inset, settings.wallHeight); }
/** the entities a double click / quick action switches: an LED ring all of its sections, a piece all of its LED zones (ledzones.js) */
const deviceEntities = (d) => switchEntities(d);
/** put the device flat on the closest wall (within `maxDist`), facing the side it is on (or, with `keepFacing`, the way it already faces); placement.js */
function snapToWall(d, maxDist = 2, keepFacing = false) { return snapOnWall(d, floor().walls, floor().rooms, pointInPoly, maxDist, keepFacing); }
/* ---- a picture on the wall: frame, image, upload; the code lives in picture.js ---- */
const pictures = initPictures({ snapshot: () => snapshot(), changed: () => changed(), renderProps: () => renderProps() });
function setPicture(model, d) { pictures.setPicture(model, d); }
function uploadPicture(file, d) { return pictures.uploadPicture(file, d); }
/* ---- locked rooms and „Grundriss fertig“ (5.1.0): what may not move and why; the code lives in roomlockui.js and roomlock.js ---- */
roomLocks = initRoomLock({ $, t, layout: () => layout, floor: () => floor(), setStatus: (x) => setStatus(x), snapshot: () => snapshot(), changed: () => { changed(); renderProps(); },
  isAdmin: () => me.admin !== false, isLive: () => isLive() });
const lockCtx = { lockWhy: (k, id) => roomLocks.why(k, id), pointsLockWhy: (pts) => roomLocks.pointsWhy(pts), sayLock: (w) => roomLocks.say(w) };
/* ---- measuring (tool "Messen", key M): distance of two points, distance / angle of two walls; the code lives in measuretool.js and measure.js ---- */
const measureTool = initMeasureTool({ ...lockCtx,
  $, t, floor: () => floor(), floorIdx: () => floorIdx, elev: (i) => elev(i), scene, textSprite: (...a) => textSprite(...a), fmtLen: (m) => fmtLen(m),
  toDisp, fromDisp, imperial, snapshot: () => snapshot(), changed: () => changed(), setStatus: (x) => setStatus(x), renderPlan: () => plan?.render(),
});
/* ================= Pointer events: select, drag, draw, place, double click; the code lives in draw3d.js ================= */
draw3d = initDraw3d({ ...lockCtx,
  canvas, controls, temp, t, setStatus: (x) => setStatus(x), fmtLen: (m) => fmtLen(m), clearGroup: (g) => clearGroup(g), elev: () => elev(),
  tool: () => tool, openingType: () => openingType, isLive: () => isLive(), houseMode: () => houseMode, lockedSel: () => lockedSel,
  selection: () => selection, setSelection: (s) => { selection = s; }, refreshSelection: () => refreshSelection(), floor: () => floor(), settings: () => settings,
  uid: () => uid(), findOpening: (id) => findOpening(id), findWall: (id) => findWall(id), pick: (e) => pick(e), pickHit: (e) => pickHit(e),
  groundPoint: (e) => groundPoint(e), snap: (p, fine) => snap(p, fine), snapshot: () => snapshot(), changed: (r) => changed(r), build: () => build(),
  moveDeviceTo: (d, x, z) => moveDeviceTo(d, x, z), multi: { toggle: (h) => multiSel.toggle(h), clear: () => multiSel.clear() }, liveTap: (e) => handleLiveTap(e),
  cableClick: (id) => power.cableClick(id), deleteItem: (sel) => deleteItem(sel), newDevice: (x, z) => newDevice(x, z), holdPlaced: () => holdPlaced(),
  editNano: (d) => editNano(d), switchDevice: (d) => deviceEntities(d).forEach((e) => live.quickAction(e)),   // #251
  roofBox: (id) => roofRectOf(id)?.box || null, dragRoof: (id, dx, dz) => dragRoofBy(id, dx, dz), measure: measureTool,
  roofPart: { start: (d) => roofEdit.roofPart.start(d), move: (dx, dz) => roofEdit.roofPart.move(dx, dz), end: () => roofEdit.roofPart.end() },   // 5.1.0
});

/** a device was just placed: it stays selected and can be moved at once; the next click on empty space deselects it and placing goes on */
function holdPlaced() {
  const placed = selection?.kind === 'device' ? floor().devices.find((v) => v.id === selection.id) : null;
  if (placed?.type === 'closet') props.editCloset(placed);          // a new cabinet: its editor opens at once (closetui.js)
  if (tool !== 'device' || !settings.placeSelect) return;
  returnToTool = 'device'; setTool('select');
}
function editNano(d) {
  openNanoEditor({ panels: d.panels, t, onSave: (panels) => { snapshot(); d.panels = panels; changed(); renderProps(); } });
}
/* ---- Copy, paste, duplicate (Ctrl+C / V / D, #405): the code lives in clipboard.js ---- */
const clipboard = initClipboard({
  t, floor: () => floor(), items: () => (multiSel.items().length ? multiSel.items() : selection ? [selection] : []),
  select: (items) => multiSel.selectOnly(items), snapshot: () => snapshot(), changed: () => changed(), setStatus: (x) => setStatus(x), uid: () => uid(),
});
/* ---- Delete, arrow keys, Q / E and the shortcut keys; the code lives in edititems.js ---- */
const editItems = initEditItems({ ...lockCtx,
  t, floor: () => floor(), floorIdx: () => floorIdx, floors: () => layout.floors.length, settings: () => settings,
  selection: () => selection, setSelection: (s) => { selection = s; }, isLive: () => isLive(), tool: () => tool,
  snapshot: () => snapshot(), changed: () => changed(), setStatus: (x) => setStatus(x), undo: () => undo(), redo: () => redo(), clip: clipboard,
  moveDeviceTo: (d, x, z) => moveDeviceTo(d, x, z), deleted: () => undoToast.deleted(), help: () => keysHelp.open(),
  power: { deleteCable: (id) => power.deleteCable(id), dropCablesTo: (id) => power.dropCablesTo(id) }, multi: { items: () => multiSel.items(), deleteAll: () => multiSel.deleteAll() },
  switchFloor: (i) => switchFloor(i), setTool: (x) => setTool(x), yard: { remove: (k, id) => plotUi.remove(k, id), pointsOf: (k, id) => plotUi.pointsOf(k, id) },
  finishDraft: () => { if (!plan?.hasDraft()) return false; plan.finishRoom(); return true; }, moveRoof: (id, dx, dz) => moveRoofBy(id, dx, dz),
  escape: () => { plan?.cancel(); endDrawing(); popup.close(); setStatus(''); if (bgUi.mode()) bgUi.setMode(null); if (lockedSel) releaseLock(); if (multiSel.items().length) { multiSel.clear(); selection = null; refreshSelection(); } },
});
/** the plan object behind a selection handle (wall, room, opening, device, stair, block) */
function itemOf(kind, id) { return editItems.itemOf(kind, id); }
function deleteItem(sel, batch = false) { editItems.deleteItem(sel, batch); }      // batch: several in a row (#211), the caller rebuilds once
const keysHelp = initShortcuts({ $, t, mac: /Mac|iPhone|iPad/.test(navigator.platform || '') });   // "?" or ⌨: every key of the editor (#471), shortcuts.js

/* ================= Live control: the code lives in livecontrols.js (switching, light controls, scenes), livepopup.js and roompanel.js ================= */
const live = initLiveControls({
  t, states: () => states, entities: () => entities, areas: () => areas, floor: () => floor(), entityDevices: (f) => entityDevices(f), pointInPoly,
  onStates: ON_STATES, setStatus: (x) => setStatus(x), afterService: () => { if (!liveChan.ok()) setTimeout(liveChan.poll, 400); },   // with the live channel the new state arrives by itself
  canEdit: () => me.canEdit, settings: () => settings, saveEffectColors: () => saveEffectColors(), canMoreInfo, openMoreInfo,
  locked: (k) => locks.has(k) || (k === 'control' && !!replayBack),   // security view only shows the past
  refused: (e, svc, data) => !rightAllows(rights, e.split('.')[0], svc, data, states[e]?.dc),   // only on / off or only look for this kind (5.13.0)
});
const popup = initLivePopup({
  $, t, lang: () => currentLanguage(), live, floor: () => floor(), findOpening: (id) => findOpening(id), stateText: (id) => stateText(id), openText: (e) => openText(e), windowText: (o) => openings.windowText(o), cams,
  settings: () => settings, pointInPoly, states: () => states, onStates: ON_STATES, star: (e) => favorites.star(e),   // ☆ favourite (#471)
  usedBy: (e) => rulesUi.usedBy.button(e, true),                // 🔎 Wird benutzt (#546)
});
const roomPanel = initRoomPanel({
  $, t, live, floor: () => floor(), states: () => states, entities: () => entities, areas: () => areas, entityDevices: (f) => entityDevices(f), pointInPoly,
  onStates: ON_STATES, imperial: () => imperial(), stateText: (id) => stateText(id), cams, settings: () => settings,
  openings: { entities: (o) => openingEntities(o), kind: (o) => openKind(o), KINDS: OPEN_KINDS, pane: (o, i) => paneEntity(o, i), isOpen: (e) => isOpen(e), text: (e) => openText(e),
    tilt: (o) => tiltEntity(o), contactText: (o, e) => openings.contactText(o, e), windowText: (o) => openings.windowText(o) },   // #624
  closeLivePopup: () => popup.close(), leaveFocus: () => { if (focusedRoom) focusRoom(null); },
  off: () => cardUi?.roomPanel() === false,                                  // a dashboard card without the room panel (#13)
  alone: () => !!cardUi?.panelOnly() || document.body.classList.contains('guestview') || document.body.classList.contains('appRoom'),   // ... or 👥 the guest's screen: the card stays (guestview.js)                                        // a dashboard card with nothing but the room panel (#356)
  num: (v, d) => fmtNum(v, d), co2Limit: () => airLimit(settings.co2Stops),
  heat: {                                                                    // what the heating rules do in the room, in 🌡 Klima of the room card (5.10.0)
    extras: (id, climate) => rulesUi.heat.roomExtras({ id, climate }), line: (id) => rulesUi.line(id),
    sig: (id, climate) => rulesUi.heat.sig({ id, climate }) + rulesUi.pause.sig(climate), pause: (e) => rulesUi.pause.button(e), busy: () => rulesUi.pause.busy(),
  },
});
/* ---- Phones: the room shows above the room sheet, not behind it; the code lives in sheetview.js ---- */
sheetView = initSheetView({ camera, canvas, panel: $('#roomPanel'), side: () => floorCards.column() });   // side: the floor cards' column (phones)
function handleLiveTap(e) { liveSelect(pick(e)); }
function liveSelect(h) {
  if (h?.kind === 'device' || h?.kind === 'opening') popup.show(h.id, h.seg ?? null);
  else if (h?.kind === 'room') {
    popup.close();
    if (cardUi?.locked()) return;                                                 // a dashboard card for one room never leaves it (#356)
    if (focusedRoom === h.id) { leaveRoomView(); return; }                      // a second tap into the same room: back to the view before
    if (focusedRoom === null) roomBackView = { room: h.id, house: houseMode, floor: floorIdx, pos: camera.position.clone(), target: controls.target.clone() };
    focusRoom(h.id); roomPanel.open(h.id);
  }
  else popup.close();
}
function leaveRoomView() {
  const back = roomBackView && roomBackView.room === focusedRoom ? roomBackView : null;
  roomBackView = null;
  roomPanel.close();
  if (!back) { focusRoom(null); return; }
  if (back.house) setHouseMode(true); else if (floorIdx !== back.floor || houseMode) switchFloor(back.floor); else focusRoom(null);
  camera.position.copy(back.pos); controls.target.copy(back.target); controls.update();
}
async function saveEffectColors() {
  Object.values(states).forEach((v) => { v.rgb = fxRgb(v.fxc) || v.rgbRaw; });
  applyStates();
  await settingsStore.save();
}
const entityInfo = (id) => entities.find((e) => e.entity_id === id) || { entity_id: id, domain: id.split('.')[0] };
/** put the given entities into the room where they belong (see autoplace.js); one undo step; returns the plan */
function autoPlace(room, ids, f = floor(), snap = true) {   // f: the room's floor (🧭 Erste Schritte places on every floor), snap: own undo step
  const existing = f.devices.filter((d) => pointInPoly(d.x, d.z, room.points)).map((d) => ({
    x: d.x, z: d.z, layer: WALL_TYPES.has(d.type) || d.type === 'sensor' ? 'wall' : (d.y || 0) > 1.8 ? 'ceiling' : 'floor',
  }));
  const plan = planPlacement(room, ids.map(entityInfo), { openings: roomOpeningSpans(room, f), existing, wallHeight: settings.wallHeight });
  if (!plan.devices.length && !plan.openings.length) return plan;
  if (snap) snapshot();
  plan.devices.forEach((p) => {
    const d = { id: uid(), type: p.type, x: p.x, z: p.z, y: p.y ?? DEVICE_TYPES[p.type]?.y ?? 0, rot: p.rot || 0, scale: 1, name: entityInfo(p.entity).name || p.entity, entity: p.entity };
    if (p.wall && WALL_TYPES.has(d.type)) snapToWall(d, 0.6, true);       // flat onto the wall face
    f.devices.push(d);
    p.id = d.id;
  });
  plan.openings.forEach((o) => { const fo = openingWalls(f).flatMap((w) => w.openings || []).find((x) => x.id === o.id); if (fo) fo.entity = o.entity; });
  changed();
  return plan;
}

/* ================= Tools, views, mode ================= */
function setTool(next) {
  if (next !== 'select') { lockedSel = false; returnToTool = null; }
  power.cancelCable();
  tool = next; endDrawing(); plan?.reset(); document.body.dataset.tool = next; setStatus('');
  if (bgUi.mode()) bgUi.setMode(null);
  document.querySelectorAll('#tools button[data-tool]').forEach((b) => b.classList.toggle('active', b.dataset.tool === next));   // only the tools: the power editor keeps its own highlight
  $('#hintText').textContent = t(`hint.${next}`);
  $('#devicePalette').hidden = !(next === 'device' || (next === 'select' && returnToTool === 'device'));   // the palette stays while a just placed device is selected
  $('#openingPalette').hidden = next !== 'opening';
  $('#stairPalette').hidden = next !== 'stairs';
  $('#blockPalette').hidden = next !== 'block';
  $('#plotPalette').hidden = next !== 'plot';
  if (next === 'plot') { plotUi.open(); plan?.fit(); }                // the whole plot in view (#538)
  $('#measurePanel').hidden = next !== 'measure';
  if ((next === 'block' || next === 'stairs' || next === 'plot' || next === 'hole' || next === 'measure') && !isLive() && plan && !plan.isVisible()) $('#viewSplit').click();   // drawn (measured) in the 2D plan
  canvas.style.cursor = next === 'select' ? 'default' : 'crosshair';
  uiV2?.homeSync();                                                 // the new panel: the tree only with the select tool
}
document.querySelectorAll('#tools button[data-tool]').forEach((b) => b.addEventListener('click', () => setTool(b.dataset.tool)));
/** tool bar button "Dormers": jump to the roof floor and open its dormer section (creates the roof floor when there is none) */
$('#dormerBtn').addEventListener('click', () => {
  let i = layout.floors.findIndex((f) => f.kind === 'roof');
  if (i < 0) { addFloorOf('roof'); i = layout.floors.findIndex((f) => f.kind === 'roof'); }
  if (i < 0) return;                                        // the name prompt was cancelled
  if (floorIdx !== i) switchFloor(i);
  $('#floorPanel').open = true;
  renderFloorPanel();
  $('#floorPanel').scrollIntoView({ block: 'start', behavior: 'smooth' });
});
$('#importBtn').addEventListener('click', () => $('#importOpen').click());
decorateTools(TOOLS.map(([id]) => id), (id) => $('#tools').querySelector(TOOLS.find(([k]) => k === id)[1]), $('#toolsMoreBtn'));   // icons and groups (#422), toolicons.js
const toolbarUi = initToolbar({ t, onApply: (shown) => markGroups(shown, t) });

function setMode(next) {
  mode = next;
  if (power.isMode() && next === 'live') power.setMode(false);
  document.body.classList.toggle('live', isLive());
  syncGlass();                                                     // 🍏 the glass design only in the live view
  document.body.classList.toggle('appMode', appOn());              // 📱 the app view only while live (editing has ☰ again)
  document.querySelectorAll('#modeSwitch button').forEach((b) => b.classList.toggle('active', b.dataset.mode === next));
  popup.close(); roomPanel.close(); selection = null; lockedSel = false; plan?.reset();
  if (isLive()) {
    setTool('select');
    $('#hintText').textContent = t('hint.live');
    canvas.style.cursor = 'pointer';
  } else setTool(tool);
  refreshSelection();
  if (isLive()) tapBalls.remeasure();                                 // devices may have been moved while editing
  stairTool.showUpper(scene, !isLive());                              // stairs over several floors: whole height only in the editor (#246)
  if (plotLoop) plotLoop.visible = !isLive();
  roomLocks?.showHatch(!isLive()); roomLocks?.closePop();
  applyViewPolicy();
  applyStates();
  liveBatch.apply();
  welcomeUi?.update();                                              // the welcome card is for the editor only
  if (isLive()) firstSteps?.sawLive();                              // 🧭 step 4: the live view was seen
  firstSteps?.update();
  requestAnimationFrame(resize);
}
document.querySelectorAll('#modeSwitch button').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode)));

/** what the camera frames: the floor shown (or the isolated room), the centre of its walls, the whole house (nav.js) */
function floorBounds() {
  const f = shownFloor(), iso = isolatedRoom();
  return floorBoundsOf(f, shownLayout().floors, { iso, rb: !iso && f.kind === 'roof' ? roofBox(floorIdx) : null });   // a roof has no walls of its own: frame the house below it
}
/** centre of the walls of the floor shown. Garden things and lamps outside the house must not pull it away: it decides which walls face the camera (see-through / lowering) */
function wallsCenter() { return (!isolatedRoom() && wallsCenterOf(shownFloor())) || floorBounds(); }
function houseBounds() { return houseBoundsOf(shownLayout().floors); }
function fitCamera() {
  const { cx, cz, size } = houseMode ? houseBounds() : floorBounds();
  const midY = houseMode ? (elev(layout.floors.length - 1) + elev(0)) / 2 + floorH() / 2 : elev();
  const span = houseMode ? Math.max(size, elev(layout.floors.length - 1) - elev(0) + floorH()) : size;   // pulled-apart floors are tall
  sheetView?.apply();                  // phones, whole house: the picture moves left, the cards get a column on the right (floorcards.js)
  const dist = (span * 1.25 + 2) * Math.max(1, 1.0 / (camera.aspect || 1)) * columnZoom(canvas.clientWidth, floorCards.column());
  controls.target.set(cx, midY, cz);
  if (is2d) camera.position.set(cx, midY + dist * 1.2, cz + 0.001);
  else camera.position.set(cx + dist * 0.4, midY + dist * 0.95 + (houseMode ? size * 0.3 : 0), cz + dist * 0.7);
  controls.update();
}
function applyViewPolicy() {          // live mode: only the 3D view unless the user was given more (settings → users)
  const phone = phoneMenu.isPhone(), lock = isLive() && (me.view !== 'all' || phone);   // phones: live only 3D, editing may use 2D (#624)
  document.body.classList.toggle('viewlock', lock);
  if (lock) setLayoutMode(phoneView(phone, { mode, layoutMode: ['2d', 'split'].includes(me.view) ? me.view : '3d' }).layoutMode);
}
function setLayoutMode(m) {
  layoutMode = m;
  document.body.classList.toggle('v-2d', m === '2d');
  document.body.classList.toggle('v-split', m === 'split');
  $('#view2d').classList.toggle('active', m === '2d');
  $('#view3d').classList.toggle('active', m === '3d');
  $('#viewSplit').classList.toggle('active', m === 'split');
  plan.show(m !== '3d');
  requestAnimationFrame(() => { resize(); if (m !== '2d') fitCamera(); planRotate.sync(); });
}
$('#view2d').addEventListener('click', () => setLayoutMode('2d'));
$('#view3d').addEventListener('click', () => setLayoutMode('3d'));
$('#viewSplit').addEventListener('click', () => setLayoutMode('split'));
$('#fitBtn').addEventListener('click', () => { if (layoutMode !== '3d') plan.fit(); if (layoutMode !== '2d') fitCamera(); });
$('#wallToggle').addEventListener('click', () => setLowWalls(!lowWalls));
$('#halfToggle').addEventListener('click', () => { halfCut = !halfCut; updateNavToggles(); build(); });
function updateNavToggles() {
  updatePlanFloorsToggle();
  $('#halfToggle').classList.toggle('active', halfCut);
  $('#wallToggle').textContent = t(lowWalls ? 'view.wallsLow' : 'view.wallsHigh');
  $('#wallToggle').classList.toggle('active', !lowWalls);
  $('#autoToggle').classList.toggle('active', !!settings.cutaway);
  $('#seeToggle').classList.toggle('active', !!settings.seeThrough);
  $('#belowLabelsToggle').classList.toggle('active', settings.belowLabels !== false);
  houseFloors.update();
}
function setLowWalls(v) {
  lowWalls = v;
  updateNavToggles();
  build();
}
$('#saveBtn').addEventListener('click', save);
$('#undoBtn').addEventListener('click', () => undo());
$('#redoBtn').addEventListener('click', () => redo());

/* ================= Floors, rooms, navigation pills ================= */
let focusedRoom = null;
let roomBackView = null;               // the view before a tap zoomed into a room (floor / whole house, camera), so a second tap can go back
const focusGroup = new THREE.Group();
scene.add(focusGroup);
/* ---- Floor pills, room menu, scroll arrows, the tablet's room button; the code lives in nav.js ---- */
const nav = initNav({
  $, t, layout: () => shownLayout(), floorShown: (i) => floorShown(i), floorIdx: () => floorIdx, houseMode: () => houseMode, focusedRoom: () => focusedRoom, settings: () => settings, tabletRoom: () => tabletRoom,
  isOn: (e) => ON_STATES.has(states[e]?.state), states: () => states, pointInPoly, switchFloor: (i) => switchFloor(i), setHouseMode: (on) => setHouseMode(on), focusRoom: (id) => focusRoom(id),
  get roomPanel() { return roomPanel; }, toggleMenu: (m, b, o) => toggleMenu(m, b, o), floorRail: () => floorRail, renderPlanFloorsChip: () => renderPlanFloorsChip(),
  phoneNav: () => phoneNav, floorName: (f) => floorButtonName(f, !isLive()),   // 🔕 on a floor left out of the watching, in the editor (#780)
});
/* ---- Phones: the floors as a drop-down next to ☰ and the room button; the code lives in phonenav.js ---- */
const phoneNav = initPhoneNav({
  $, t, layout: () => layout, floorShown: (i) => floorShown(i), floorIdx: () => floorIdx, houseMode: () => houseMode,
  switchFloor: (i) => switchFloor(i), setHouseMode: (on) => setHouseMode(on), closeOthers: () => dropdowns.forEach(([m, b]) => toggleMenu(m, b, false)),
  floorName: (f) => floorButtonName(f, !isLive()),
});
/* ---- Phones held upright: power, water / gas, offline, open and cameras fold into one drop-down; the code lives in phonestatus.js ---- */
initPhoneStatus({ $, closeOthers: () => { dropdowns.forEach(([m, b]) => toggleMenu(m, b, false)); phoneNav.close(); } });
function buildNav(force = false) { nav.build(force); }
function updateHouseToggle() { nav.updateHouseToggle(); }
const findRoomByName = (name) => findRoomIn(layout.floors, name);

/* ================= Floor rail: side bar with a thumbnail per floor; the code lives in floorrail.js ================= */
const floorRail = initFloorRail({
  $, t, layout: () => shownLayout(), floorShown: (i) => floorShown(i), floorIdx: () => floorIdx, houseMode: () => houseMode, isHolo: () => isHolo(), settings: () => settings,
  roofBox: (i) => roofBox(i), switchFloor: (i) => switchFloor(i), setHouseMode: (on) => setHouseMode(on), floorName: (f) => floorButtonName(f, !isLive()),
});

function fillFloorSelect() { buildNav(true); }

/* the floors of the whole-house view: as built, pulled apart or stacked like a real house (buttons in the view menu); housefloors.js */
const houseFloors = initHouseFloors({
  $, settings: () => settings, houseMode: () => houseMode, floorCount: () => layout.floors.length,
  choose: (m) => { $('#setHouseFloors').value = m; commitSettings(); },
});
function setHouseMode(on) {
  houseMode = on; selection = null; lockedSel = false; focusedRoom = null; multiSel.clear(); document.body.classList.toggle('house', on);
  clearFocusOutline(); build(); fitCamera(); refreshSelection(); buildNav(true);
  floorCards.update(); houseFloors.update();
}
function switchFloor(i) {
  houseMode = false; document.body.classList.remove('house'); floorCards.update(); houseFloors.update();
  floorIdx = i; selection = null; lockedSel = false; focusedRoom = null; multiSel.clear(); endDrawing(); popup.close(); roomPanel.close();
  clearFocusOutline(); build(); fitCamera(); refreshSelection();
  if (bgUi.mode()) bgUi.setMode(null); else bgUi.render();
  renderFloorPanel();
}

function clearFocusOutline() { clearGroup(focusGroup); }
function focusRoom(id) {
  focusedRoom = id;
  document.body.classList.toggle('iso', !!id);
  clearFocusOutline();
  build();                                   // isolate: only this room is drawn
  if (id && !isLive()) { selection = { kind: 'room', id }; refreshSelection(); }   // edit mode: show the room's entity list
  const room = id && floor().rooms.find((r) => r.id === id);
  if (room) {
    const pts = [...room.points, room.points[0]].map(([x, z]) => new THREE.Vector3(x, elev() + 0.06, z));
    focusGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x3df2ff })));
    const xs = room.points.map((p) => p[0]), zs = room.points.map((p) => p[1]);
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cz = (Math.min(...zs) + Math.max(...zs)) / 2;
    const size = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...zs) - Math.min(...zs), 2.5);
    const dir = camera.position.clone().sub(controls.target).normalize();
    controls.target.set(cx, elev(), cz);
    camera.position.copy(controls.target).addScaledVector(dir, roomViewDist(size, camera.aspect));   // phones: further back (sheetview.js)
    controls.update();
  } else fitCamera();
  buildNav();
}

function liveMove(d) {
  markShadows();                                                   // a device is dragged: its shadow goes along
  const obj = registry.get(d.id);
  if (obj) { obj.position.x = d.x; obj.position.z = d.z; }
  if (obj?.userData.onRoof) roofsUi.placeSolar(obj, d, roofList(floorIdx));   // follows the roof while it is moved (the mount itself changes on the next build)
  const sp = labelSprites.get(d.id);
  if (sp) sp.position.set(d.x, sp.position.y, d.z);
  offMarks.refresh();                                              // its offline sign goes along
  cams.cones.get(d.id)?.mesh.position.set(d.x, 0, d.z);          // the field of view of a camera moves with it
  if (d.type === 'radar') radar.update();                          // and the people a radar sensor sees
  refreshSelHelper();
}
/* ---- Wall stop: the code lives in collide.js ---- */
const STOP_EXEMPT = new Set([...STOP_EXEMPT_BASE, ...OUTDOOR]);
function stopMove(members, dx, dz) { return settings.wallStop ? stopAtWalls(members, dx, dz, floor().walls, (m) => plan.footOf(m), STOP_EXEMPT) : [dx, dz]; }
function moveDeviceTo(d, x, z) {
  const ms = [d];
  if (ms.some((m) => m.locked)) return;                          // locked things stay where they are
  const [dx, dz] = stopMove(ms, x - d.x, z - d.z);
  if (!dx && !dz) return;
  ms.forEach((m) => { m.x = +(m.x + dx).toFixed(4); m.z = +(m.z + dz).toFixed(4); liveMove(m); });
}
/* ---- Floor panel: name, kind, order, basement / roof, the roof with its dormers and further roofs; the code lives in floorpanel.js ---- */
const floorPanel = initFloorPanel({
  $, t, layout: () => layout, floor: () => floor(), floorIdx: () => floorIdx, setFloorIdx: (i) => { floorIdx = i; }, fields: { field, inp, lenInput },
  snapshot: () => snapshot(), build: () => build(), fitCamera: () => fitCamera(), buildNav: (force) => buildNav(force), renderObjList: () => renderObjList(),
  scheduleSave: () => scheduleSave(), switchFloor: (i) => switchFloor(i), clearSelection: () => { selection = null; }, roofBox: (i) => roofBox(i),
  autoRoofBox: (i) => autoRoofBox(i), groundIdx: () => groundIdx(), uid: () => uid(), refreshSelection: () => refreshSelection(),
  openTerrain: () => { switchFloor(groundIdx()); setTool('plot'); plotUi.setMode('terrain'); $('#plotPalette')?.scrollIntoView({ block: 'start' }); },   // a basement half out of the ground (#691)
  dormerOntoWall: (d) => { const x = dormerWindows(layout.floors, roofList, elev).find((q) => q.d === d); return x ? eaveOntoWall(layout.floors[x.fi].walls, x.n, x.win) : null; },
});
function renderFloorPanel() { floorPanel.render(); }
/* ---- the new roof editor (5.1.0): a click on the roof, the roof floor in the tree; the code lives in roofeditui.js, roofedit.js, rooftemplates.js ---- */
const roofEdit = initRoofEdit({ t, layout: () => layout, floorIdx: () => floorIdx, roofBox: (i) => roofBox(i), roofInto: (box, f, r) => floorPanel.roofInto(box, f, r),
  fields: { inp, lenInput }, snapshot: () => snapshot(), changed: () => changed(), preview: () => build(), settings: () => settings, saveSettings: () => commitSettings(),
  uid: () => uid(), fmtLen: (m) => fmtLen(m), select: (sel) => { selection = sel; lockedSel = false; refreshSelection(); }, houseName: () => hs.current()?.name || '',
  setStatus: (x) => setStatus(x), deleteRoof: (id) => { snapshot(); deleteItem({ kind: 'roof', id }); } });
const addFloorOf = (kind) => floorPanel.addFloorOf(kind);
const moveFloor = (dir) => floorPanel.moveFloor(dir);
/* Automatic rooms (#17): one room for every closed loop of walls that is not a room yet */
$('#autoRooms').addEventListener('click', () => {
  const f = floor(), found = detectRooms(f.walls, f.rooms);
  if (!found.length) { setStatus(t('rooms.none')); return; }
  snapshot();
  found.forEach((r) => f.rooms.push({ id: uid(), name: `${t('prop.room')} ${f.rooms.length + 1}`, color: '#8a7f70', points: r.points }));
  changed();
  setStatus(t('rooms.found', { n: found.length }));
});
document.querySelectorAll('#modeBar button[data-vm]').forEach((b) => b.addEventListener('click', () => {
  viewMode = b.dataset.vm;
  document.querySelectorAll('#modeBar button[data-vm]').forEach((x) => x.classList.toggle('active', x === b));
  applyStates();
}));
$('#autoToggle').addEventListener('click', () => {
  $('#setCutaway').checked = !settings.cutaway;
  commitSettings();
});
$('#seeToggle').addEventListener('click', () => {
  $('#setSeeThrough').checked = !settings.seeThrough;
  commitSettings();
});
$('#belowLabelsToggle').addEventListener('click', () => {                 // names and labels of the floors below (#249)
  $('#setBelowLabels').checked = settings.belowLabels === false;
  commitSettings();
});

/* ================= Palettes: devices, custom models; the code lives in palettes.js ================= */
const palettes = initPalettes({ $, t, getType: () => deviceType, setType: (k) => { deviceType = k; }, alert: (x) => alert(x) });   // the last pieces placed on top (#471)
/* ================= Placeholder blocks and stairs: the code lives in blocks.js and stairtool.js ================= */
const floorOpenings = (i) => floorOpeningsOf(shownLayout().floors, i, floorH());
const blocks = initBlocks({
  $, t, layout: () => layout, floor: () => floor(), floorIdx: () => floorIdx, setFloorIdx: (i) => { floorIdx = i; }, snapshot: () => snapshot(), changed: (...a) => changed(...a),
  setStatus: (x) => setStatus(x), select: (sel) => { selection = sel; }, uid: () => uid(), plan: () => plan, fillFloorSelect: () => fillFloorSelect(),
});
/* ---- The plot (Grundstück) and the areas on it (#538): the palette of the tool and their side panel live in plotui.js ---- */
const plotUi = initPlotUi({
  $, t, layout: () => layout, snapshot: () => snapshot(), changed: () => changed(), setStatus: (x) => setStatus(x), uid: () => uid(),
  select: (sel) => { multiSel.clear(); selection = sel; refreshSelection(); }, selection: () => selection, fmtLen: (m) => fmtLen(m), imperial: () => imperial(),
  toDisp: (m) => toDisp(m), fromDisp: (v) => fromDisp(v), fields: { field, inp, lenInput }, deleteItem: (sel) => deleteItem(sel),
  hint: (x) => { $('#hintText').textContent = x; }, cancelDraft: () => plan?.cancel(), floorIdx: () => floorIdx,
  floorH, planRender: () => plan?.render(),                // the mode "Gelände": a slope of one storey, the plan drawn again (#629)
});
const stairTool = initStairTool({
  $, t, settings: () => settings, layout: () => layout, floor: () => floor(), floorIdx: () => floorIdx, floorH, snapshot: () => snapshot(), changed: (...a) => changed(...a),
  select: (sel) => { selection = sel; }, setTool: (x) => setTool(x), plan: () => plan, uid: () => uid(), mat: (...a) => mat(...a), isLive: () => isLive(),
  ui: { field: (...a) => field(...a), inp: (...a) => inp(...a), lenInput: (...a) => lenInput(...a) }, fmtLen: (m) => fmtLen(m), imperial: () => imperial(), fast: () => LOW,
});

/* ================= Background image (template to trace): the code lives in background.js ================= */
const bgUi = initBackground({
  $, t, floor: () => floor(), plan: () => plan, snapshot: () => snapshot(), changed: (...a) => changed(...a), setStatus: (x) => setStatus(x),
  imperial: () => imperial(), fromDisp: (v) => fromDisp(v), fmtLen: (m) => fmtLen(m), field: (...a) => field(...a), inp: (...a) => inp(...a), lenInput: (...a) => lenInput(...a), alert: (x) => alert(x),
});

document.querySelectorAll('#openingPalette button').forEach((b) => b.addEventListener('click', () => {
  openingType = b.dataset.opening;
  document.querySelectorAll('#openingPalette button').forEach((x) => x.classList.toggle('active', x === b));
}));

const roomAt = (x, z) => floor()?.rooms.find((r) => pointInPoly(x, z, r.points));

function fillEntities(filter = '') {
  const sel = $('#entitySelect');
  sel.innerHTML = '';
  sel.add(new Option(t('panel.noEntity'), ''));
  const q = filter.toLowerCase();
  const list = entities.filter((e) => !q || e.entity_id.includes(q) || e.name.toLowerCase().includes(q) || (areas.find((x) => x.id === areaOf[e.entity_id])?.name || '').toLowerCase().includes(q)).slice(0, 300);
  addEntityOptions(sel, list, floor()?.rooms.find((r) => r.id === focusedRoom) || null, entityChoice);
  sel.value = entityChoice;
}
$('#entitySearch').addEventListener('input', (e) => fillEntities(e.target.value));
$('#entitySelect').addEventListener('change', (e) => { entityChoice = e.target.value; });

/* ================= Properties panel: the code lives in props.js (fields per object type), objlist.js (object list),
   roomentities.js (entities of the selected room), propfields.js (input fields) and entitypicker.js ================= */
function releaseLock() {                 // back to the room (if the object came from its list) or to no selection
  lockedSel = false;
  selection = roomCtx && floor()?.rooms.some((r) => r.id === roomCtx) ? { kind: 'room', id: roomCtx } : null;
  refreshSelection();
}
const objList = initObjList({ planBox: () => roomLocks.planBox('Obj'),
  $, t, floor: () => shownFloor(), isLive: () => isLive(), selection: () => selection, locked: () => lockedSel, lockTo: (sel) => { selection = sel; lockedSel = true; refreshSelection(); },
  releaseLock: () => releaseLock(), registry, tool: () => tool, setTool: (x) => setTool(x), itemOf: (k, id) => itemOf(k, id), snapshot: () => snapshot(), changed: () => changed(),
  renderProps: () => renderProps(), plan: () => plan, pointInPoly,
});
const roomEnts = initRoomEntities({
  $, t, floor: () => floor(), roomCtx: () => roomCtx, selection: () => selection, locked: () => lockedSel, lockTo: (sel) => { selection = sel; lockedSel = true; refreshSelection(); },
  select: (sel) => { selection = sel; }, releaseLock: () => releaseLock(), refreshSelection: () => refreshSelection(), entityDevices: (f) => entityDevices(f), pointInPoly,
  stateText: (id) => stateText(id), areas: () => areas, areaOf: () => areaOf, openingEntities: (o) => linkedEntities(o), classify, entityInfo: (id) => entityInfo(id),   // contacts and roller shutters count as placed
  autoPlace: (room, ids) => autoPlace(room, ids), setStatus: (x) => setStatus(x), snapshot: () => snapshot(), changed: () => changed(), uid: () => uid(),
  deviceY: (type) => DEVICE_TYPES[type]?.y || 0,
});
/* „Oberfläche 2“ (4.73.0): the switch old / new and the new order of the same fields (uiv2ui.js) */
uiV2 = initUiV2({
  $, t, selection: () => selection, select: (sel) => { selection = sel; lockedSel = false; refreshSelection(); }, floor: () => floor(), houseName: () => hs.current()?.name || '',
  findOpening: (id) => findOpening(id), roomAt: (x, z) => roomAt(x, z), catOf, stateText: (e) => stateText(e), entityName: (e) => entities.find((x) => x.entity_id === e)?.name || e,
  fmtLen: (m) => fmtLen(m), imperial: () => imperial(), snapshot: () => snapshot(), changed: () => changed(), renderProps: () => renderProps(), setStatus: (x) => setStatus(x),
  propsTitle: (k, it) => t(propsTitleKey(k, it)),
  layout: () => layout, floorIdx: () => floorIdx, isLive: () => isLive(), tool: () => tool, switchFloor: (i) => switchFloor(i),   // the tree (5.0.0)
  houses: () => hs.list(), houseId: () => hs.id(), switchHouse: (id) => switchHouse(id), addFloorOf: (k) => addFloorOf(k),
  moveFloorTo: (a, b) => floorPanel.moveFloorTo(a, b), renderFloorPanel: () => renderFloorPanel(), storeyText: () => fmtLen(floorH()), floorH: () => floorH(),
  fmtArea: (m2) => fmtArea(m2, imperial()), roomLock: roomLocks, roofEdit,   // 🔒 at a room, the locks in the tree, the roof editor (5.1.0)
});
const props = initProps({
  wellInfo: (op, wall) => lightWells.info(floorIdx, wall, op),   // 🕳 the light well of a basement window (#786)
  multiBox: () => multiSel.box(), roofInfo: (id) => roofRectOf(id), v2: (...a) => uiV2.decorate(...a), v2Reset: () => uiV2?.reset(),
  roofEdit, lockRow: (r) => roomLocks.roomRow(r), lockFreeze: (body, r) => roomLocks.freeze(body, r), lockWhy: (k, id) => roomLocks.why(k, id), sayLock: (w) => roomLocks.say(w),
  $, t, floor: () => floor(), isLive: () => isLive(), selection: () => selection, roomCtx: () => roomCtx, setRoomCtx: (id) => { roomCtx = id; },
  fields: { field, inp, lenInput, pickerField }, entityPicker: (...a) => entityPicker(...a), entities: () => entities, areas: () => areas,
  findOpening: (id) => findOpening(id), snapshot: () => snapshot(), changed: () => changed(), build: () => build(), refreshSelection: () => refreshSelection(), layout: () => layout,
  deleteItem: (sel) => deleteItem(sel), applyStates: () => applyStates(), setStatus: (x) => setStatus(x), renderObjList: () => renderObjList(),
  renderRoomEntities: () => renderRoomEntities(), stateText: (id) => stateText(id), roomAt: (x, z) => roomAt(x, z), pointInPoly, controlsTarget: () => controls.target,
  wallTypes: WALL_TYPES, ledLike: LED_LIKE, catOf, baseDims: (type, dev) => baseSize(type, dev), snapToWall: (...a) => snapToWall(...a), editNano: (d) => editNano(d),
  uploadPicture: (f, d) => uploadPicture(f, d), floorH, settings: () => settings, power: () => power, stairTool: () => stairTool, fmtLen: (m) => fmtLen(m), toDisp: (m) => toDisp(m), imperial: () => imperial(),
  fromDisp: (v) => fromDisp(v), uid: () => uid(), defaultLightColor: () => settings.defaultLightColor, yardProps: (...a) => plotUi.props(...a),
  roomSources: (r, mode, chosen) => { const f = layout.floors.find((x) => x.rooms.includes(r)) || floor(); return sourceChoices(roomEntityIds(r, entityDevices(f), areaEntitiesOf(r)), states, mode, partOf(), chosen); },   // 🌡 #705
  lang: () => currentLanguage(),
  plateauHere: () => floorIdx === groundIdx() && plateausOf(layout.plot?.areas).length > 0,   // „🚗 Steht unten auf dem Rasen“ (a garage, 5.14.0)
  groundCut: (room, on) => groundCut(layout, groundIdx(), room, on, uid),   // a long wall past its corner is split there (5.28.5)
  balconyFree: (id) => balconies.freeness(floorIdx, id),        // a balcony that hangs free, all of it or a part (#646, #703): its fields say so
  select: (s) => { multiSel.clear(); selection = s; refreshSelection(); },   // the window above / below a door (#694, openingstackui.js)
  previewTilt: (id) => openings.preview(id), allOpenings: () => layout.floors.flatMap((f) => openingWalls(f).flatMap((w) => w.openings || [])),   // "Kippwinkel" (tiltui.js)
  closetRoof: (d) => { const planes = roofsUi.slopesAt(floorIdx, d.x, d.z); return planes ? { planes, baseY: elev(floorIdx) + (d.y || 0) } : null; },   // a cabinet fits under the roof over it (closet.js; an L-shaped house: the wing's roof, #621)
});
function renderObjList() { objList.render(); uiV2?.homeSync(); }   // nothing selected: the new panel's tree follows
function renderRoomEntities() { roomEnts.render(); }
function renderEntState() { props.renderEntState(); }
function renderProps() { props.render(); }

/* ================= Settings: form, loading, saving and the users dialog live in settings.js (tablet rows and colour scales in settingsui.js);
   applying them to the house and the view stays here ================= */
const kioskForm = initKioskForm({ $, t, entities: () => entities, states: () => states });   // a tablet's own values and rights in ⚙ → Benutzer & Tablets (kioskprefsui.js, 5.13.0)
const settingsUi = initSettingsUi({
  $, t, settings: () => settings, defaults: DEFAULT_LOOK, layout: () => layout, houses: () => hs.list(), houseId: () => hs.id(), houseName: () => hs.current()?.name || '', commit: () => commitSettings(),
  captureView: () => startView.capture(), kioskForm,
});
/* the start view (#315): saved for everybody in the settings, per user in the users dialog; the code lives in startview.js */
const startView = initStartView({
  $, t, settings: () => settings, commit: () => settingsStore.save(), houseId: () => hs.id(), houses: () => hs.list(), layout: () => layout,
  houseMode: () => houseMode, floorIdx: () => floorIdx, focusedRoom: () => focusedRoom, camera, controls,
  setHouseMode: (on) => setHouseMode(on), switchFloor: (i) => switchFloor(i), focusRoom: (id) => focusRoom(id), switchHouse: (id) => switchHouse(id),
});
const todayPrefs = initTodayPrefs({ $, t });             // ⚙ → "Reiter unten": the calendars of the page ☀ Heute (#481, todayprefs.js)
const routinePrefs = initRoutinePrefs({ $, t, entities: () => entities });   // ... and the buttons of ▶ Abläufe (#483, routineprefs.js)
const mediaPrefs = initMediaPrefs({ $, t, entities: () => entities });       // ... the radio stations, the shopping list and the machines (#490, mediaprefs.js)
const guestUi = initGuestUi({ $, t, lang: () => currentLanguage(), layout: () => layout, houseId: () => hs.id() });   // 👥 Gäste-Zugang in ⚙ → Benutzer (guestui.js)
const presencePrefs = initPresencePrefs({ $ });                                // ... who counts as at home (#495, presenceprefs.js)
const doorbell = initDoorbellUi({ $, t, lang: () => currentLanguage(), settings: () => settings, entities: () => entities, states: () => states, isLive: () => isLive(),   // 🔔 the camera when somebody rings (doorbellui.js)
  locked: (k) => locks.has(k), replaying: () => !!replayBack, callService: (e, svc) => live.callService(e, svc), cams, wake: () => kiosk.touched() });
const outdoorPrefs = initOutdoorPrefs({ $, t, entities: () => entities });   // ... 🚗 the car and 🌱 the garden (#533, outdoorprefs.js)
const doorbellPrefs = initDoorbellPrefs({ $, t, entities: () => entities, test: () => doorbell.test() });   // ... its settings in ⚙ → 📱 Wandtablet
/* the voice search (#509): 🎤, a sentence understood and answered in the search box (voiceui.js, voicequery.js, voiceinput.js) */
const voiceUi = initVoiceUi({
  $, t, search, lang: () => currentLanguage(), settings: () => settings, user: () => me.user, locks: () => locks, layout: () => layout, shown: () => shownLayout(),
  houseId: () => hs.id(), houses: () => hs.list().map((h) => ({ id: h.id, name: hs.label(h) })), switchHouse: (id) => switchHouse(id),
  switchFloor: (i) => switchFloor(i), houseMode: () => houseMode, setHouseMode: (on) => setHouseMode(on), floorIdx: () => floorIdx,
  focusRoom: (id) => focusRoom(id), openRoomPanel: (id) => roomPanel.open(id), isLive: () => isLive(), rows: () => deviceList.rows(), states: () => states,
  reading: (id, mode) => { const f = layout.floors.find((x) => x.rooms.some((r) => r.id === id)), r = f?.rooms.find((x) => x.id === id); return r ? roomReading(roomEntityIds(r, entityDevices(f), areaEntitiesOf(r)), states, mode, partOf(), sourceOf(r, mode)) : null; },
  colorMode: (m) => { const b = $(`#modeBar [data-vm=${m}]`); if (!b) return false; b.click(); return true; }, imperial: () => imperial(),
  callService: (e, svc) => live.callService(e, svc), replaying: () => !!replayBack,   // 🗣 switching by voice (#532)
  openCheck: () => { openSettingsAt('voice'); reveal($('#vkBox')); },
});
const voiceCheck = initVoiceCheck({ $, t, voice: voiceUi, version: () => $('#versionPill').textContent, changed: () => voicePrefs.status() });   // ⚙ → 🎤 → 🩺 Mikrofon-Test (#511)
const voicePrefs = initVoicePrefs({ $, t, voice: voiceUi, check: voiceCheck, settings: () => settings, houseId: () => hs.id(), commit: () => commitSettings(),   // ⚙ → 🎤 Sprachsuche (voiceprefs.js)
  tryIt: () => { $('#settingsDialog').close(); voiceUi.listen(); } });
const settingsStore = initSettings({
  $, t, get: () => settings, set: (next) => { settings = next; }, ui: settingsUi, toDisp: (m) => toDisp(m), fromDisp: (v) => fromDisp(v), layout: () => layout,
  entities: () => entities, perfStored, perfKey: PERF_KEY, setStatus: (x) => setStatus(x), alert: (x) => alert(x), reload: () => location.reload(),
  facadeUi: initFacadeUi({ $, t }),                    // the facade (#448)
  doorsUi: initDoorSettings({ $, t }),                 // the colours of the house's doors (#754)
  parts: [guestUi, favorites, lightGroups, todayPrefs, routinePrefs, mediaPrefs, presencePrefs, voicePrefs, doorbellPrefs, outdoorPrefs, initSetControls({ $, t })],   // the last: buttons, sliders, units, "mehr …" (5.8.0)   // ⚙ → "Quick access": favourites and light groups (#471); ⚙ → "Reiter unten": the calendars of ☀ Heute (#481); ⚙ → 🎤 (#509)
  ready: (next) => loadLanguage(next.language),       // a newly chosen language: its texts first, then apply (no English in between)
  committed: (prev) => {
    if (prev.lowWalls !== settings.lowWalls) lowWalls = settings.lowWalls;
    if (Math.abs(settings.wallHeight - prev.wallHeight) > 1e-6) {        // the wall height applies to every wall, not only to new ones
      snapshot();
      layout.floors.forEach((f) => f.walls.forEach((w) => { w.height = settings.wallHeight; }));
      changed();
    }
    applySettings(prev);
    build();
    if (houseMode && floorsMode(prev, true) !== floorsMode(settings, true)) fitCamera();   // pulled apart the house is taller
    voiceUi.update();                                                   // the 🎤 with the recognition chosen (#509)
  },
});
const loadSettings = () => settingsStore.load();
const notifyUi = initNotifyUi({ $, t, entities: () => entities, cards: () => picCards.list(), loadCards: () => picCards.load() }); // settings: a message on alarm by WhatsApp (#414) and the alarm panels, notifyui.js; 🖼 a card per alarm
const monthReportUi = initMonthReportUi({ t, settings: () => settings, save: () => settingsStore.save(), canEdit: () => me.canEdit });   // 📊 Monatsbericht (5.26.0)
$('#settingsBtn').addEventListener('click', () => monthReportUi.render());
initSetGroups({ $, t });                         // settings in groups that fold open, with a search, setgroups.js
const guardUi = initGuardUi({ $, t, entities: () => entities, layout: () => layout,   // the holiday alarm: 🛡 button, lock screen, its settings (#456), guardui.js
  vacation: initVacationUi({ t, rules: () => rulesUi.rules, entities: () => entities }) });   // 🏠 Urlaubs-Licht in its settings (vacationui.js)
initSetSections({ $, t, guard: () => guardUi.info?.(), notify: () => notifyUi.cfg?.() });   // "Reiter unten" by page, "Warnungen & Alarm" as cards (5.8.0)
const commitSettings = () => settingsStore.commit();
initModeBarFit({ bar: $('#modeBar'), stage: $('#stage') });   // the room tiles above the view buttons, also when these wrap (modebarfit.js)
initGlassDock({ app: $('#app'), stage: $('#stage'), scene: $('#sceneBar'), tabs: $('#tabBar') });   // 🍏 scenes and tabs as one floating capsule in glass (glassdock.js)
const glassWall = initGlassWall({ canvas, render: () => renderer.render(scene, camera), houseId: () => hs.id(), theme: () => (isLive() ? settings.theme : baseTheme(settings.theme)),   // 🍏 the house, blurred, behind the pages of the glass designs
  sky: () => skyColors(sky.css() || getComputedStyle(canvas).backgroundImage, [settings.bgTop || '#3b4a7a', settings.bgBottom || '#c9a98a']), ready: () => booted });
onLanguageLoaded(() => { if (booted) applySettings(); });   // a language that came later (i18n.js): every text again
function syncGlass() {                                // 🍏 glass only while live, editing stays plain dark / light (glassShown)
  const g = glassShown(settings.theme, isLive());
  if (g) document.documentElement.dataset.glass = g; else delete document.documentElement.dataset.glass;
  glassWall.update();
}
function applySettings(prev = {}) {
  setLanguage(settings.language);
  document.documentElement.dataset.theme = baseTheme(settings.theme);   // 🍏 the glass designs: dark / light plus data-glass (glasstheme.js)
  setIconMode(settings.symbols === 'icons');                          // ⚙ → Symbole: emojis or icons (icons.js), the buttons of the page at once
  if (prev.symbols !== settings.symbols) { tabsUi.redraw(); tabsUi.render(tabsUi.open()); }   // … the bar and the open page too (a page that opens later draws anew)
  syncGlass();
  const rs = document.documentElement.style;
  rs.setProperty('--bg-top', settings.bgTop); rs.setProperty('--bg-bottom', settings.bgBottom); rs.setProperty('--bg-glow', settings.bgGlow); rs.setProperty('--bg-glow-s', String(settings.bgGlowStrength ?? 0));
  applyI18n();
  toolbarUi.apply();                                  // the captions of the tool groups in the new language (#422)
  scene.background = isHolo() || sky.on() ? null : new THREE.Color(themeColors().scene);   // the sky shows through the canvas (#418)
  renderer.shadowMap.enabled = settings.shadows && !LOW;
  sun.castShadow = settings.shadows && !LOW;
  markShadows();
  world.traverse((o) => { if (o.material) o.material.needsUpdate = true; });
  if (prev.grid !== settings.grid || prev.theme !== settings.theme || !grid) rebuildGrid();
  palettes.build(); fillEntities($('#entitySearch').value); renderProps();
  $('#hintText').textContent = isLive() ? t('hint.live') : t(`hint.${tool}`);
  updateNavToggles(); buildNav(true);
  applyStates();
}
initBackups({ t, commitSettings, prepare: async () => { if (!settingsStore.loaded()) await loadSettings(); settingsStore.fill(); },
  onOpen: () => timeline.renderSetDays() });                       // 🗄️ backup dialog in the top bar (backups.js, #321)
initVersion({ t, active: () => !isLive() && !!settings.updateCheck, auto: () => !isLive() });   // the browser check: not at the start (version.js)
initGuide({ $, t, lang: () => currentLanguage(), ui: () => uiV2?.shown() });   // 🎬 video guide in the top bar (guideui.js, only for editors)

/* ================= Data loading ================= */
async function loadAreas() { let a; [a, batteryOf, signals] = await Promise.all([fetchAreas(), fetchBatteries(), fetchSignals()]); ({ areas, areaOf } = a); buildingScope.load(); radio.update(); }   // Home Assistant's areas and which entity is in which (livechannel.js)

function toState(e) { return toStateOf(e, settings.effectColors); }       // what is kept of an entity (entitystate.js)

/* ---- Entities renamed in Home Assistant: the plan of this view follows (renames.js) ---- */
const renamed = initRenames({
  layout: () => layout, mapUndo: (fn) => persist.mapUndo(fn), refresh: () => { build(); renderObjList(); renderProps(); },
  refetchSettings: () => settingsStore.refetch(), poll: () => liveChan.poll(),
});
/* ---- Live channel: pushed state changes, polling while it is down; the code lives in livechannel.js ---- */
const liveChan = initLiveChannel({
  paused: () => !!replayBack,
  entities: () => entities, setEntities: (x) => { entities = x; }, states: () => states, setStates: (x) => { states = x; }, toState: (e) => toState(e),
  wake: () => poke(), redraw: () => { rulesUi.applySensors(); applyStates(); renderRoomEntities(); renderEntState(); doorbell.update(); }, pushed: (list) => doorbell.pushed(list),   // a sensor that reports every second must not keep the picture at full speed (#494); the sensors in the rooms (#573)
  firstLoad: async () => { await loadAreas(); fillEntities(); renderProps(); },
  renamed: (d) => { persist.renamed(d.revs?.[hs.id() || 'main']); renamed(d); },   // the stored plan was rewritten too: its new version tag (#403)
  rules: (d) => rulesUi.pushed(d),                               // what the heating rules and routines do now (#546)
});
/* ---- Security view: a recorded day played back in the same view, nothing can be switched (timelineui.js, timeline.js) ---- */
const timeline = initTimeline({
  $, t, lang: () => currentLanguage(), name: (id) => entities.find((e) => e.entity_id === id)?.name || id, status: (x) => setStatus(x),
  enter: () => { replayBack = { mode, states, entities }; setMode('live'); },
  exit: () => {
    const back = replayBack; replayBack = null; ({ states, entities } = back);
    liveChan.poll(); if (back.mode !== mode) setMode(back.mode); else applyStates();
  },
  show: (rec) => {                                                     // the house as it was: the entity list and states of that moment
    entities = replayEntities(replayBack.entities, rec);
    states = Object.fromEntries(entities.map((e) => [e.entity_id, toState(e)]));
    wake(); applyStates(); renderRoomEntities(); renderEntState();
  },
});

/** the add-on's "Erdgeschoss" of a new house in the user's language; every list of the plan in place (layoutnorm.js) */
function localizeDefaults() { localizeDefaultsOf(layout, t('floor.default')); }
function normalizeLayout() { layout = normalizeLayoutOf(layout, t('floor.default'), uid); }

plan = createPlan({
  stage: $('#stage'),
  floor: () => floor(), layout: () => layout, getFloorIdx: () => floorIdx, settings: () => settings,
  shownFloor: () => shownFloor(), shownLayout: () => shownLayout(),   // what is drawn and picked: one building of several (#409)
  getTool: () => tool, getOpeningType: () => openingType, isLive: () => isLive(), isLocked: () => lockedSel,
  getSelection: () => selection,
  holdPlaced,
  setSelection: (h) => { multiSel.clear(); selection = h ? { kind: h.kind, id: h.id } : null; refreshSelection(); }, toggleMulti: (h) => multiSel.toggle(h), addMulti: (items) => multiSel.addAll(items), multiItems: () => multiSel.items(),
  snapshot, commit: () => changed(), deleteItem, rebuild3d: () => build(), calibrate: (a, b) => bgUi.calibrate(a, b),
  bgChanged: () => bgUi.render(), floorH, neighborOutlines: () => neighbors.outlines(elev(floorIdx)), ghostFloors: () => ghostFloors(), addBlock: blocks.addBlock, addHole: blocks.addHole, setPlot: (p) => plotUi.drawn(p), placeStair: (x, z) => stairTool.place(x, z), getStairTemplate: () => ({ id: 'tpl', ...stairTool.template() }), placeWallStair: (pts) => stairTool.placeWall(pts), wallStairDraft: (pts) => stairTool.wallDraft(pts),
  moveDeviceTo: (d, x, z) => moveDeviceTo(d, x, z), isItemLocked: (k, id) => roomLocks.isLocked(k, id), ...lockCtx,   // locked rooms, the plan (roomlockui.js)
 
  liveMoveDevice: (d) => liveMove(d),
  roofRects: () => roofRectsHere(), dragRoof: (id, dx, dz) => dragRoofBy(id, dx, dz),   // roofs on the roof floor (#255, #257)
  resizeRoof: (id, b) => setRoofBox(floor(), id, b, autoRoofBox(floorIdx)),                // its size, at the corners and sides (#259)
  roofStepTarget: (id) => stepTarget(floor(), id, roofsUi.box(floorIdx)),                     // steps in the eaves of the main roof (#342)
  liveTap: (h) => liveSelect(h),
  deviceDoubleClick: (id) => deviceEntities(floor().devices.find((v) => v.id === id)).forEach((e) => live.quickAction(e)),   // #251: lives in livecontrols.js
  allDevices: () => layout.floors.flatMap((f, fi) => f.devices.map((d) => ({ d, fi }))), floorIndex: () => floorIdx, floorName: (i) => layout.floors[i]?.name || '',
  powerMode: () => power.isMode(), showCables: () => power.cablesShown(), isPowerType: (type) => power.isType(type), cablesOf: (d) => power.cablesOf(d), cableColor: (d, c) => power.cableColor(d, c), cableClick: (id) => power.cableClick(id),
  newDevice, findOpening, projectOnWall, clampOpeningPos, openingOverlaps, fitOpeningWidth, OPENING_DEFAULTS, uid, pointInPoly,
  roomHeat: (room, f) => (viewMode === 'normal' ? null : roomHeat(room, f)),
  states: () => states, isOn: (e) => ON_STATES.has(states[e]?.state), stateText, openText, windowText: (o) => openings.windowText(o), fmtLen, t, setStatus, measure: measureTool,
  area: (p) => fmtArea(polyArea(p), imperial()),
  yards: () => shownAreas(), yardShown: () => tool === 'plot' || floorIdx === groundIdx(), plotRect: () => plotUi.rect(),   // the plot and its areas (#538)
  groundIdx: () => groundIdx(),                                   // a plateau lifts the ground floor and the floors over it, not a basement (#713)
  wells2d: (o) => wellsSvg({ ...o, wells: lightWells.wells(floorIdx) }),   // 🕳 light wells (#786)
  terrainMode: () => tool === 'plot' && plotUi.mode() === 'terrain', terrainSvg: (o) => plotUi.terrain.svg(o), terrainHit: (x, z, tol) => plotUi.terrain.hit(x, z, tol),   // ⛰ spot heights (#629, terrainui.js)
  terrainMove: (id, x, z) => plotUi.terrain.move(id, x, z), terrainPick: (id) => plotUi.terrain.pick(id), terrainClick: (x, z) => plotUi.terrain.click(x, z),
});

var planLoaded = false;                                   // the plan came from the add-on: only then an empty house is really empty (the welcome card)
var booted = false;                                       // init() is through: layout, models and first scene are there (test hook ready())
async function init() {
  if (params.get('kiosk') || card) document.body.classList.add('kiosk');
  // everything the start needs is asked for at once, not one after another (5.13.1: a slow tablet waited for six answers in a row)
  const settingsLoad = loadSettings(), modelsLoad = palettes.loadModels();
  const layoutLoad = hs.load().then(() => persist.load()).then((l) => ({ l }), () => null);
  try { me = await (await fetch('api/me')).json(); } catch { /* standalone */ }
  const start = startup(me, params);                      // wall tablet, room tablet, read-only, live (appstate.js)
  tabletRoom = start.tabletRoom;
  document.body.classList.toggle('kiosk', start.kiosk);
  if (tabletRoom) document.body.classList.add('roomtablet');
  if (start.readonly) document.body.classList.add('readonly');
  if (!me.canEdit && me.adminCheck === false) setStatus(t('me.noAdminCheck'));
  if (!(await settingsLoad)) setStatus(t('set.notLoaded'));
  settingsStore.usePreset(card ? { ...me.preset, ...card.look } : me.preset, card ? CARD_FIELDS : undefined);   // this user's / tablet's own start values for the look (#250), and the dashboard card's (#13): never saved
  locks = applyLocks(document, me.locks);                 // and what this user may not use: hidden here, control / cameras refused by the server
  rights = me.rights || {};                               // ... and what he may switch per kind of device (5.13.0): refused by the server too
  if (rightsCss(rights)) document.head.append(Object.assign(document.createElement('style'), { id: 'userRights', textContent: rightsCss(rights) }));
  lowWalls = settings.lowWalls;
  await loadLanguage(settings.language);                  // fr, es, it, nl, pl, zh: fetched only when chosen (i18n.js)
  setLanguage(settings.language);
  initLogin(me, t);                                       // without the Supervisor: logged in with Home Assistant (#489)
  full.refresh();                                         // a full screen kept on for this user (#487), in this language
  voiceUi.update();                                       // the 🎤 where this browser can listen and the user may (#509)
  const got = await layoutLoad;
  if (got) { layout = got.l; planLoaded = true; } else setStatus(t('loadFailed'));
  normalizeLayout();
  buildingsUi.start(me.building, (me.locks || []).includes('building'));   // one building of several: this user's / tablet's, maybe kept to it (#409)
  knownRooms = roomIds();
  floorIdx = groundIdx();                                 // start on the ground floor, not in the basement
  hs.renderUi(); neighbors.renderUi();
  await modelsLoad;
  applySettings();
  fillFloorSelect(); fillEntities(); setTool('select'); resize(); build(); fitCamera(); bgUi.render(); renderFloorPanel();
  if (start.live || phoneMenu.isPhone()) setMode('live');
  if (tabletRoom) {
    const hit = findRoomByName(tabletRoom);
    if (hit) { switchFloor(hit.floor); focusRoom(hit.room.id); roomPanel.open(hit.room.id); }
    updateHouseToggle();
  }
  initGuestView({ t, lang: () => currentLanguage(), roomPanel, findRoomByName, switchFloor, focusRoom }).start(me);   // 👥 the guest: only their room's card (guestview.js)
  if (cardUi?.start()) updateHouseToggle();               // the dashboard card's floor or whole house (#13)
  else if (await startView.apply(me.start)) {             // a saved start view (#315): the user's own or everybody's
    const hit = tabletRoom && findRoomByName(tabletRoom);
    if (hit && focusedRoom === hit.room.id) roomPanel.open(hit.room.id);
    updateHouseToggle();
  }
  cardUi?.heat();                                         // the card's room colouring (temperature, humidity, CO2)
  tabsUi.update(); tabsUi.home();                         // the tab bar (#479): this user's / tablet's start tab
  liveChan.start();                                         // first full list, the live channel, polling while it is down
  booted = true;
  setTimeout(() => glassWall.update(), 1500);             // 🍏 the picture behind the pages, once the house is drawn (glass designs only)
  window.fp3dReady = true;      // the plan is built and on screen: the integration's boot splash
                                // (container/custom_components/floorplan3d/splash.py) ends on this, not on the modules alone
}

var lastActive = performance.now(), lastFrame = 0, lastMove = -Infinity, lastDrawn = 0;
var shadowDirty = true, wallsSank = false, lastShadow = 0;       // the shadow map is drawn again only when something changed (frameloop.js, #253)
function markShadows() { shadowDirty = true; }
function wake() { lastActive = performance.now(); }
function moved() { lastActive = lastMove = performance.now(); }  // the camera is moved: every frame, also in the low-power mode (frameloop.js)
function poke() { lastFrame = 0; }                                // one frame now, without waking the picture: a state from Home Assistant (#494)
['pointerdown', 'pointermove', 'wheel', 'keydown', 'touchstart', 'touchmove'].forEach((ev) => addEventListener(ev, wake, { passive: true }));
controls.addEventListener('start', moved);
controls.addEventListener('change', () => (controls.autoRotate ? wake() : moved()));   // the screen saver turning the house stays at 30 frames on a tablet
const edges = initSmoothEdges({ $, renderer, mode: EDGES, target: () => controls.target, reload: () => location.reload() });   // smooth edges (smoothedges.js)
const perfHud = initPerfHud({ $, renderer, low: LOW, param: params.get('fps'), lang: currentLanguage, onChange: wake, edges: edges.info });   // FPS and more, chosen in the View menu (perfhud.js)
function animate(now = performance.now()) {
  requestAnimationFrame(animate);
  if (document.hidden || cardUi?.panelOnly()) return;             // screen off / tab in background / a card with only the room panel: draw nothing
  if (tabsUi.covered()) { if (spinning()) houseSpin.frame(now); return; }   // a page of the tab bar: nothing, on 📱 Start the turning house
  const due = frameDue(now, lastActive, lastFrame, LOW, lastMove);   // nothing happens or a weak tablet: a few frames a second are enough (frameloop.js)
  if (!due.draw) return;
  if (due.throttled) lastFrame = now;
  const dt = Math.min(now - lastDrawn, MAX_STEP);
  lastDrawn = now;
  const frameStart = performance.now();
  if (cams.pulse(now)) wake();   // a camera sees movement
  if (radar.animate(now)) wake();                                // somebody a radar sensor sees walks
  const pulsing = alertsUi.animate(now), finding = search.animate(now);       // pulsing warnings and the search ring move
  if (pulsing || finding || controls.autoRotate) wake();
  controls.dampingFactor = dampingFor(dt);                       // the camera glides the same per second at 60 or 30 frames, even or uneven
  controls.update(dt / 1000);                                    // (and the screen saver turns at the same speed)
  const sinking = updateCutaway();                               // walls sinking or rising: their shadows change, now and then and when they stand
  wallsSank ||= sinking;
  compass.update();
  if (animateOpenings()) { markShadows(); wake(); }              // a door or window leaf moving: smoothly to its end (a state only pokes one frame, #494)
  power.animate(now);
  selHelper?.update();
  declutterLabels();
  tapBalls.declutter(camera, canvas.clientWidth, canvas.clientHeight);   // tap balls that land on each other on the screen move apart (#314)
  floorCards.place();
  roomLabels.place();                                            // the labels over the rooms follow the camera (#430)
  if (shadowDue(shadowDirty, now, lastShadow, { sinking, sank: wallsSank, lastMove })) {   // shadows only when something changed (#253)
    renderer.shadowMap.needsUpdate = true; shadowDirty = wallsSank = false; lastShadow = now;
  }
  liveBatch.check();                                             // a model hidden, shown or moved since the merge is drawn by itself again (#138)
  if (layoutMode !== '2d') { edges.render(scene, camera, now); sky.fx.shot(now); }  // only the 2D plan shows: the hidden 3D picture is not drawn (#542); edges: #560
  perfHud.frame(now, due, frameStart);
}
init().finally(() => $('#bootLoad')?.remove());         // the loading sign over the half-built page goes (also when the start failed: the status line says why)
animate();

/* Test hook: only active with ?debug=1, used by the browser tests to find objects on screen. */
if (params.get('debug')) {
  window.__fp = {
    ready: () => booted,
    openRoomPanel(id) { roomPanel.open(id); },
    showPopup(id) { popup.show(id); },                // the live card of a device, as a tap opens it
    setStatus: (txt) => setStatus(txt),               // the status line (statusline.js), for tests
    powerLinks: () => power.links(),
    lightWells: () => { const out = []; world.traverse((o) => { if (o.userData.lightWell) out.push({ id: o.userData.lightWell, x: o.position.x, z: o.position.z }); }); return out; },   // 🕳 (#786), for tests
    wellRings: () => lightWells.rings(),
    powerInfo: () => power.info(),
    energy: () => energyBalance(states, layout),
    energyUnits: () => energyUnitsUi.shown().map((u) => ({ bid: u.bid, name: u.name, bal: energyBalance(states, u.layout) })),   // per building (4.70.0), for tests
    ledShown(id) { return !!registry.get(id)?.userData.ledParts?.[0]?.visible; },
    isShown(id) { return !!registry.get(id)?.visible; },
    editNano(id) { const d = floor().devices.find((v) => v.id === id); if (d) editNano(d); },
    editCloset(id) { const d = floor().devices.find((v) => v.id === id); if (d) props.editCloset(d); },
    screenOf(id) {
      const obj = registry.get(id);
      if (!obj) return null;
      const v = obj.getWorldPosition(new THREE.Vector3()).project(camera);
      const r = canvas.getBoundingClientRect();
      return { x: r.left + ((v.x + 1) / 2) * r.width, y: r.top + ((1 - v.y) / 2) * r.height };
    },
    get layout() { return layout; }, settings: () => settings, offline: () => offline.devices(), alerts: () => alertsUi.list(), alertPulsing: () => alertsUi.pulses.length, kioskTick: () => kiosk.tick(), kioskIdle: (ms) => kiosk.idle(ms), kioskSaver: () => kiosk.saver(), cleaning: () => tabletExtras.cleaning(), kioskWake: () => kiosk.checkWake(), autoRotate: () => controls.autoRotate, findItems: (q) => search.findItems(q), findMarks: () => search.marks(), voiceAsk: (x) => voiceUi.ask(x), navArrows: () => [!$('#navLeft').hidden, !$('#navRight').hidden], navBar: () => $('#navBar'),
    wxfx: () => sky.fx.info(), edges: () => edges.info(), edgesCompare: () => edges.compare(scene, camera),   // #560, for tests
    renderer, scene, frame: () => { const t0 = performance.now(); liveBatch.check(); controls.update(); updateCutaway(); animateOpenings(); selHelper?.update(); const t1 = performance.now(); renderer.render(scene, camera); return [t1 - t0, performance.now() - t1]; },
    houseId: () => hs.id(), states: () => states,
    bellOpen: () => doorbell.isOpen(), bells: () => doorbell.bells(), bellTest: () => doorbell.test(), bellClose: () => doorbell.close(),   // 🔔, for tests
    batchedParts: () => liveBatch.parts(), batchedMeshes: () => liveBatch.meshes(), batchRestless: (id) => liveBatch.restless(registry.get(id)), unbatchAll: () => liveBatch.undo(), rebatch: () => liveBatch.apply(),   // #138, for tests
    radarPlaces: (id) => radar.places(id), coneShown: (id) => !!cams.cones.get(id)?.mesh.visible,   // for tests
    coneScreen(id) {                                          // screen point in the middle of a camera cone (for tests)
      const v = cams.coneCenter(id);
      if (!v) return null;
      v.project(camera);
      const r = canvas.getBoundingClientRect();
      return { x: r.left + ((v.x + 1) / 2) * r.width, y: r.top + ((1 - v.y) / 2) * r.height };
    },
    elev: (i) => elev(i),
    looksOf: (id) => {                                        // the colours of a stair, door or window in 3D (#753, #754), for tests
      const g = registry.get(id), out = new Map();
      g?.traverse((m) => [].concat(m.material || []).forEach((x) => { if (x.color) out.set(x.uuid, { color: `#${x.color.getHexString()}`, map: !!x.map }); }));
      return { mats: [...out.values()], tint: Object.fromEntries((g?.userData.tint || []).map(({ k, base }) => [k, `#${base.toString(16).padStart(6, '0')}`])) };
    },
    roofMeshes: () => { const out = []; scene.traverse((o) => { if (o.userData?.roofPart) { const w = new THREE.Vector3(); o.getWorldPosition(w); out.push({ tag: o.userData.roofPart, y: +w.y.toFixed(3), tris: (o.geometry?.attributes?.position?.count || 0) / 3, part: o.userData.dormerPart || (o.userData.skylightPart ? `skylight-${o.userData.skylightPart}` : null) || (o.userData.gableWall ? 'gablewall' : null) || (o.userData.roofEdge ? 'edge' : null), box: ((b3) => [b3.min.x, b3.max.x, b3.min.z, b3.max.z].map((v) => +v.toFixed(3)))(new THREE.Box3().setFromObject(o)) }); } }); return out; },
    heatGlow: (id) => registry.get(id)?.userData.heat?.[0]?.emissiveIntensity ?? -1,
    cutInfo: () => cutawayWalls.map((c) => ({ id: c.group.userData.id, n: c.n, fade: c.fade ?? 1, low: c.low })), camAt: (x, y, z, tx = controls.target.x, tz = controls.target.z, ty = controls.target.y) => { controls.target.set(tx, ty, tz); camera.position.set(x, y, z); controls.update(); },   // for tests (ty: the height looked at, for pictures)
    liveHitAt: (x, y) => { const h = pickHit({ clientX: x, clientY: y }); return h ? { kind: h.data.kind, id: h.data.id, ball: !!h.data.tapBall } : null; },   // ball: a tap ball or a heater's temperature was hit
    touchSize: (id) => { let m = 0; registry.get(id)?.children.forEach((c) => { if (c.userData.touchOnly) { c.geometry.computeBoundingBox(); const s = c.geometry.boundingBox.getSize(new THREE.Vector3()); m = Math.min(s.x, s.y, s.z); } }); return m; },
    addRoofForTest: () => { layout.floors.push(newFloor('roof', 'Dach', uid())); build(); }, viewShift: () => (camera.view?.enabled ? camera.view.offsetY : 0), camFar: () => { camera.position.set(controls.target.x, 60, controls.target.z + 60); controls.update(); }, roofFactor: () => Math.max(...roofsUi.faded.flatMap((r) => r.mats.map((m) => m.x.opacity / (m.base || 1)))),
    liveTapRoom: (id) => liveSelect({ kind: 'room', id }), roomTab: (k) => roomPanel.show(k), roomCard: () => ({ tab: roomPanel.tab(), full: roomPanel.full() }), liveTap: (id) => liveSelect({ kind: 'device', id }), focusedRoom: () => focusedRoom, cam: () => camera.position.toArray(),   // for tests
    select(kind, id) { selection = { kind, id }; refreshSelection(); },
    selectMany: (items) => multiSel.selectOnly(items),               // several things selected at once (for tests, #405)
    houseCards: () => [...document.querySelectorAll('.floorCard')].map((e) => e.innerText),
    rebuild: () => build(), applyStates: () => applyStates(),
    switchHouse,
    paneTargets: (id) => (registry.get(id)?.userData.panePivots || []).map((p) => p.userData?.target ?? 0),   // a fixed pane has no target: 0
    tiltTargets: (id) => (registry.get(id)?.userData.tiltPivots || []).map((p) => p?.userData?.target ?? 0),   // a tilted pane (#624), its angle
    sashes: (id) => (registry.get(id)?.userData.panePivots || []).map((p) => p.children.some((c) => c.userData?.sash)),   // a pane with a sash (sash.js)
    fixedGlass: (id) => { const out = []; registry.get(id)?.traverse((m) => { if (m.userData?.fixedGlass) { m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox; out.push({ y0: +(m.position.y + b.min.y).toFixed(3), y1: +(m.position.y + b.max.y).toFixed(3), hex: m.material.color.getHex() }); } }); return out; },   // #679: in the window's own frame (a lowered wall does not count)
    wallSolidAt: (id, along, y) => {                           // #694: is there wall `along` m from its start and `y` m over its floor (a ray straight through it)
      const g = registry.get(id), w = layout.floors.flatMap((f) => f.walls || []).find((v) => v.id === id);
      if (!g || !w) return null;
      g.updateMatrixWorld(true);
      const x = along - wallLength(w) / 2, from = g.localToWorld(new THREE.Vector3(x, y, 2)), to = g.localToWorld(new THREE.Vector3(x, y, -2));
      const hits = new THREE.Raycaster(from, to.sub(from).normalize()).intersectObject(g, true);
      return hits.some((h) => { if (!h.object.material?.visible) return false; for (let o = h.object; o && o !== g; o = o.parent) if (o.userData?.kind === 'opening') return false; return true; });
    },
    openLook: (id) => registry.get(id)?.userData.look ?? null,                                                 // 'open', 'tilted', 'closed' …
    shutterScale: (id) => { const sh = registry.get(id)?.userData.shutter; const p = Array.isArray(sh) ? sh[0] : sh; return p?.userData.target ?? null; },   // how far a window's cover closes (#331)
    shutterScales: (id) => [].concat(registry.get(id)?.userData.shutter || []).map((p) => +p.userData.target.toFixed(4)),   // every part of a door's / window's roller shutters (#779), for tests
    liveOk: () => liveChan.ok(),
    underFloors: (id) => { let ok = false; registry.get(id)?.traverse((o) => { if (o.isMesh) ok = o.renderOrder < 0 && [].concat(o.material).every((m) => !m.depthWrite); }); return ok; },
    bounds: () => floorBounds(), roofBox: (i) => roofBox(i), roofSpec: (i) => roofsUi.spec(i),
    switchFloor: (i) => switchFloor(i),
    blockOpen: (id) => { const sh = [].concat(registry.get(id)?.geometry?.parameters?.shapes || []); return sh.length > 1 || sh.some((x) => x.holes.length > 0); },
    solidShape: (id) => { let ok = false; registry.get(id)?.traverse((o) => { if (o.isMesh && [].concat(o.material).some((m) => !m.transparent || m.opacity > 0.3)) ok = true; }); return ok; },
    roofCut: (id) => { let n = 0; registry.get(id)?.traverse((o) => { if (o.material) [].concat(o.material).forEach((m) => { n = Math.max(n, m.userData.attic || 0); }); }); return n; },   // roof planes cutting wall id (#260)
    roofKeep: (id) => { let n = 0; registry.get(id)?.traverse((o) => { if (o.material) [].concat(o.material).forEach((m) => { n = Math.max(n, m.userData.atticU?.atticNR.value || 0); }); }); return n; },
    roofRise: (id) => { let n = 0; registry.get(id)?.traverse((o) => { if (o.material) [].concat(o.material).forEach((m) => { n = Math.max(n, ...(m.userData.atticU?.atticRise.value || []).map((v) => v.x)); }); }); return n; },   // a shed dormer's sloping ceiling over wall id (#339)   // dormer rooms kept on wall id (#265)
    clipped: (id) => { let n = 0; registry.get(id)?.traverse((o) => { if (o.material && [].concat(o.material).some((m) => m.clippingPlanes?.includes(earth.plane))) n++; }); return n; },
    earthDbg: () => ({ n: earth.plane.normal.toArray(), c: earth.plane.constant, solid: earth.lawn(), cut: earth.cut(), capVisible: !!earth.info()?.cap.visible, capVerts: earth.info()?.cap.geometry.getAttribute('position')?.count || 0, gridShown: !!grid?.visible, box: earth.box(), ground: earth.ground(), pads: earth.pads(), plinths: earth.plinths(), sloped: !!terrainHere() }),
    terrainAt: (x, z) => terrainHere()?.(x, z) ?? 0,               // the height of the ground on a slope (#629)
    stateOf: (e) => states[e]?.state,
    fakeState(e, st, unit) { states[e] = { ...(states[e] || {}), state: st, ...(unit ? { unit } : {}) }; applyOpenings(); },
    has: (id) => registry.has(id),
    upper: (id) => { const u = registry.get(id)?.userData.upper; return u ? u.visible : null; },   // the storeys of a stair above the open floor (#246)
    stairGeo: (id) => { const st = layout.floors.flatMap((f) => f.stairs || []).find((s) => s.id === id); if (!st) return null;   // #623: its steps
      const g = stairLocal(st, floorH()); return { treads: g.treads.length, winders: g.treads.filter((x) => x.winder).length, thin: g.treads.filter((x) => x.thin).length,
        order: g.treads.filter((x) => !x.storey).map((x) => (x.winder ? 'w' : 's')).join(''), top: Math.max(...g.treads.map((x) => x.top)),   // #671: the steps of one storey in order (w winder, s straight)
        walkway: g.treads.some((x) => x.walkway), rails: (g.rails || []).length }; },   // 5.28.5: a spiral's walkway at the top, its hand rails
    badge: (id) => labelSprites.get(id)?.userData.text ?? null,
    badgePill: (id) => !!labelSprites.get(id)?.userData.pill,
    badgeScreen: (id) => {                                           // the value badge of a device on the screen, null while it does not show
      const sp = labelSprites.get(id);
      if (!sp?.visible) return null;
      const v = sp.getWorldPosition(new THREE.Vector3()).project(camera), r = canvas.getBoundingClientRect();
      return { x: r.left + ((v.x + 1) / 2) * r.width, y: r.top + ((1 - v.y) / 2) * r.height };
    },
    selection: () => selection,
    multi: () => multiSel.items(),
    ballScreen: (id) => {                                            // the tap ball of a device on the screen, null while it does not show (#238)
      const b = tapBalls.ball(id);
      if (!b?.visible) return null;
      const v = b.getWorldPosition(new THREE.Vector3()).project(camera), r = canvas.getBoundingClientRect();
      const w = b.getWorldPosition(new THREE.Vector3()), px = (r.height / 2 / Math.tan((camera.fov * Math.PI) / 360)) / w.distanceTo(camera.position);
      return { x: r.left + ((v.x + 1) / 2) * r.width, y: r.top + ((1 - v.y) / 2) * r.height, r: ((b.children[0]?.scale.x || 0) / 2) * px };   // r: radius in pixels (#314)
    },
    ballSize: (id) => { const s = tapBalls.ball(id)?.children[0]; return s ? +s.scale.x.toFixed(3) : null; },   // the shown size of a tap ball (m, #262)
    ballIcon: (id) => tapBalls.icon(id),
    ballOff: (id) => tapBalls.off(id),                               // the offline sign on a tap ball: 'offline' | 'unlinked' | null (#375)
    offMark: (id) => (offMarks.shown(id) ? offMarks.reason(id) : null),   // the offline sign over a thing without a ball (#375)
    radioMark: (id) => (radio.shown(id) ? radio.quality(id) : null),   // 📡 the signal sign over a thing (radioui.js, 5.17.0)
    openingLook: (id) => registry.get(id)?.userData.look ?? null,    // a door / window: open (red), closed (green frame), offline (amber), #375                             // the icon of a tap ball ('switch': the drawn light switch, #366)
    roomLights: (id) => {                                            // the lamps lighting a room now: reach (m) and colour (0..1), #367
      const rm = roomMeshes.get(id), U = (isHolo() ? rm?.mesh : rm?.glow)?.material.uniforms;
      return U?.uCount ? Array.from({ length: U.uCount.value }, (_, i) => ({ r: +U.uPos.value[i].w.toFixed(3), c: U.uCol.value[i].toArray().map((v) => +v.toFixed(3)) })) : null;
    },
    ballY: (id) => { const b = tapBalls.ball(id); return b ? +b.position.y.toFixed(3) : null; },
    labelY: (id) => { const sp = labelSprites.get(id); return sp ? +sp.position.y.toFixed(3) : null; },   // height of a value label over its floor (a shutter's, #697)   // height of a tap ball over its floor (a shutter's: over the window, #335)
    neighborCount: () => world.children.filter((c) => c.userData.neighbor).length, neighborOutlines: () => neighbors.outlines(elev(floorIdx)).length,
    devPose: (id) => { const o = registry.get(id); if (!o) return null; o.updateWorldMatrix(true, true); const n = new THREE.Vector3(0, 1, 0).applyQuaternion(o.getWorldQuaternion(new THREE.Quaternion())), bx = new THREE.Box3(); o.children.forEach((c) => { if (!c.userData.proxy) bx.expandByObject(c); }); const sz = bx.getSize(new THREE.Vector3()); return { y: +o.getWorldPosition(new THREE.Vector3()).y.toFixed(3), n: n.toArray().map((v) => +v.toFixed(3)), mount: o.userData.onRoof || null, size: [+sz.x.toFixed(2), +sz.z.toFixed(2)], h: +sz.y.toFixed(2), minY: +bx.min.y.toFixed(3), visible: o.visible }; },
    roomArea(id) {                                                  // floor area actually built (test helper: shows cut-outs)
      const pos = roomMeshes.get(id)?.mesh.geometry.getAttribute('position');
      if (!pos) return null;
      let a = 0;
      for (let i = 0; i + 2 < pos.count; i += 3) a += Math.abs((pos.getX(i + 1) - pos.getX(i)) * (pos.getZ(i + 2) - pos.getZ(i)) - (pos.getX(i + 2) - pos.getX(i)) * (pos.getZ(i + 1) - pos.getZ(i))) / 2;
      return +a.toFixed(3);
    },
    stairHandle(id, k) { const st = floor().stairs.find((v) => v.id === id); const h = st && stairHandles(st, floorH())[k]; return h ? toWorld(st, h[0], h[1]) : null; },
    objInfo(id) { const o = registry.get(id); return o && { rx: o.rotation.x, rz: o.rotation.z, sx: o.scale.x }; },
    moveDevice: (id, x, z) => { const d = floor().devices.find((v) => v.id === id); moveDeviceTo(d, x, z); return [d.x, d.z]; },
    setWallStop: (v) => { settings.wallStop = v; },
    snapPicture: (id) => { const d = floor().devices.find((v) => v.id === id); snapToWall(d, 3, true); return [d.x, d.z, d.rot]; },
    LOW, houseMode: () => houseMode, setHouseMode, moveFloor, addFloorOf, floorIdx: () => floorIdx,
    holeCount: (i) => floorOpenings(i).length,
    plan: () => plan, measure: () => measureTool,
    topDown() { is2d = true; controls.enableRotate = false; build(); fitCamera(); },     // test helper: orthogonal-ish camera above the floor
    pickAt(x, y) { const h = pickHit({ clientX: x, clientY: y }); return h ? { kind: h.data.kind, id: h.data.id, seg: h.data.seg } : null; },
    ringGlow: (id) => (registry.get(id)?.userData.segs || []).map((sg) => sg.glow[0].emissiveIntensity > 0),
    glowColors: (id) => (registry.get(id)?.userData.glow || []).map((m) => (m.emissiveIntensity > 0 ? `#${m.emissive.getHexString()}` : null)),   // the lit parts of a device: their colour, null while off
    ringSegScreen(id, i) {                                        // screen position of the middle of an LED ring section
      const v = registry.get(id)?.children[i]?.getObjectByName('mid')?.getWorldPosition(new THREE.Vector3());
      if (!v) return null;
      v.project(camera); const r = canvas.getBoundingClientRect();
      return { x: r.left + ((v.x + 1) / 2) * r.width, y: r.top + ((1 - v.y) / 2) * r.height };
    },
    rayHits(x, y) { setRay({ clientX: x, clientY: y }); return picking.ray.intersectObjects(pickables, true).map((h) => { let o = h.object; while (o && !o.userData.kind) o = o.parent; return `${o?.userData.kind}:${o?.userData.id}@${h.distance.toFixed(2)}${h.object.userData.proxy ? 'P' : ''}`; }); },
    openingCenter(id) {                 // screen position of the middle of a door/window (not its base)
      const o = registry.get(id); if (!o) return null;
      const fo = findOpening(id); const v = o.getWorldPosition(new THREE.Vector3()); v.y += fo.opening.sill + fo.opening.height / 2;
      v.project(camera); const r = canvas.getBoundingClientRect();
      return { x: r.left + ((v.x + 1) / 2) * r.width, y: r.top + ((1 - v.y) / 2) * r.height };
    },
  };
}
