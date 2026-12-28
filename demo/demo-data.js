/* Demo mode: replaces the add-on backend with in-memory data so the editor runs from a single HTML file.
 * Installed as window.fetch shim before the app starts. Nothing is sent anywhere and nothing is persisted. */
import flatExample from '../floorplan3d/rootfs/app/examples/flat.json';
import houseExample from '../floorplan3d/rootfs/app/examples/house.json';
import showcaseExample from '../floorplan3d/rootfs/app/examples/showcase.json';
import propertySchema from '../floorplan3d/rootfs/app/property.schema.json';
import { approxSun, skyTimeOf } from '../floorplan3d/rootfs/app/static/sky.js';
import { pauseChoices } from '../floorplan3d/rootfs/app/static/heatpause.js';
import { defaultCards, renderCard, samplePlace } from './piccard.js';
import { cleanCard } from '../floorplan3d/rootfs/app/static/piccards.js';

const W = (id, a, b, thickness, openings = []) => ({ id, a, b, thickness, height: 2.6, openings });
const D = (id, pos, extra = {}) => ({ id, type: 'door', pos, width: 0.9, height: 2.05, sill: 0, ...extra });
const Win = (id, pos, extra = {}) => ({ id, type: 'window', pos, width: 1.2, height: 1.2, sill: 0.9, ...extra });

const layout = {
  version: 1,
  plot: { boundary: [[-7, -6], [29, -6], [29, 14], [-7, 14]],    // the plot (Grundstück): the house stands in the lawn, the basement in the earth; the neighbour house too
    // ⛰ a house on a hillside (#629, the owner: "EG ist quasi normal mit dem Rasen … dann geht quasi der Hang schräg runter und unten ist dann UG, wie zum
    // Beispiel die Garage", and his picture: the whole plot one slope): the lawn falls from the garden (1 m over the ground floor) along the house
    // (from the ground floor at its back to the basement at its front, 3 m) down to the street (4.2 m under the ground floor); both houses have a basement
    terrain: { points: [{ id: 'tp1', x: -7, z: -6, h: -4.2 }, { id: 'tp2', x: 29, z: -6, h: -4.2 }, { id: 'tp3', x: -7, z: 0, h: -3 }, { id: 'tp4', x: 29, z: 0, h: -3 },
      { id: 'tp5', x: -7, z: 7, h: 0 }, { id: 'tp6', x: 29, z: 7, h: 0 }, { id: 'tp7', x: -7, z: 14, h: 1 }, { id: 'tp8', x: 29, z: 14, h: 1 }] },
    areas: [                                                       // the areas on it (#538): the drive, the yard, a bed, a pond, a path of gravel
      { id: 'ya1', name: 'Einfahrt', surface: 'paving', points: [[10.5, -6], [14.5, -6], [14.5, 0], [10.5, 0]] },
      { id: 'ya2', name: 'Hof', surface: 'cobble', points: [[1, -2.6], [10.5, -2.6], [10.5, 0], [1, 0]] },
      { id: 'ya3', name: 'Beet', surface: 'bed', points: [[1, -5.1], [9, -5.1], [9, -3.6], [1, -3.6]] },
      { id: 'ya4', name: 'Teich', surface: 'water', points: [[-6, 9], [-3, 8.5], [-2.4, 11], [-5, 12.6], [-6.5, 11.2]] },
      { id: 'ya5', name: 'Kiesweg', surface: 'gravel', points: [[4, 7], [5, 7], [5, 13.6], [4, 13.6]] },
    ] },
  neighbors: [{ house: 'nachbar', x: 19, z: 0, rot: 0, y: 0.4 }],   // #220/#222: the second demo house stands next to this one, its upper floor 0.4 m higher
  floors: [{
    id: 'kg', name: 'Keller', kind: 'basement',
    rooms: [
      { id: 'k1', name: 'Hobbyraum',  color: '#8f8a7e', points: [[0, 0], [6, 0], [6, 4.5], [0, 4.5]] },
      { id: 'k2', name: 'Technik',    covering: 'concrete', color: '#7d8590', points: [[6, 0], [10, 0], [10, 4.5], [6, 4.5]] },
      { id: 'k3', name: 'Waschküche', covering: 'concrete', color: '#8a96a0', points: [[0, 4.5], [10, 4.5], [10, 7], [0, 7]] },
      { id: 'gr1', name: 'Garage',     covering: 'concrete', color: '#8d9096', points: [[10, 0], [15, 0], [15, 6], [10, 6]] },   // at the street, under the ground floor (a house on a hillside)
    ],
    walls: [
      W('k_w1', [0, 0], [10, 0], 0.3, [Win('k_o1', 1.6), Win('k_o7', 4.4), Win('k_o8', 8, { width: 0.9 })]),   // the front at the street: real windows
      W('k_w2', [10, 0], [10, 7], 0.3, [D('k_o6', 2, { name: 'Tür zur Garage' })]),
      W('g_w1', [10, 0], [15, 0], 0.3, [D('g_o1', 2.5, { width: 2.6, height: 2.1, style: 'garage', entity: 'cover.garagentor', name: 'Garagentor' })]),
      W('g_w2', [15, 0], [15, 6], 0.3, []),
      W('g_w3', [15, 6], [10, 6], 0.3, []),
      W('k_w3', [10, 7], [0, 7], 0.3, [Win('k_o9', 7, { width: 1, height: 0.6, sill: 1.6, name: 'Kellerfenster Waschküche' })]),   // under the lawn at the back: a light well (#786)
      W('k_w4', [0, 7], [0, 0], 0.3, []),
      W('k_i1', [6, 0], [6, 4.5], 0.12, [D('k_o2', 3.2)]),
      W('k_i2', [0, 4.5], [10, 4.5], 0.12, [D('k_o3', 3), D('k_o4', 8)]),
    ],
    devices: [
      { id: 'gt5', type: 'car',     x: 12.5, z: 3.0,  y: 0, rot: 0, scale: 1,   name: 'Auto', entity: '' },
      { id: 'gg1', type: 'light',   x: 12.5, z: 3.0,  y: 2.55, rot: 0, scale: 1.2, name: 'Garagenlicht', entity: 'light.garage' },
      { id: 'k_d1', type: 'light',   x: 3,   z: 2.25, y: 2.55, rot: 0,   scale: 1.2, name: 'Licht Hobbyraum', entity: 'light.keller' },
      { id: 'k_d2', type: 'sofa',    x: 3,   z: 3.6,  y: 0,    rot: 180, scale: 1,   name: 'Sofa', entity: '' },
      { id: 'k_d3', type: 'table',   x: 3,   z: 2.3,  y: 0,    rot: 0,   scale: 0.7, name: 'Tisch', entity: '' },
      { id: 'k_d4', type: 'shelf',   x: 0.35, z: 2,   y: 0,    rot: 90,  scale: 1,   name: 'Regal', entity: '' },
      { id: 'k_d5', type: 'boiler',  x: 9.4, z: 0.6,  y: 0,    rot: 0,   scale: 1,   name: 'Warmwasserspeicher', entity: '' },
      { id: 'k_d6', type: 'radiator', x: 7.5, z: 0.25, y: 0.3,  rot: 0,   scale: 1,   name: 'Heizung', entity: '' },
      { id: 'k_d7', type: 'washer',  x: 1,   z: 6.4,  y: 0,    rot: 180, scale: 1,   name: 'Waschmaschine', entity: '' },
      { id: 'k_d8', type: 'washer',  x: 1.8, z: 6.4,  y: 0,    rot: 180, scale: 1,   name: 'Trockner', entity: '' },
      { id: 'k_d9', type: 'sensor',  x: 9.8, z: 5.8,  y: 1.6,  rot: 270, scale: 1,   name: 'Luftfeuchte Keller', entity: 'sensor.keller_feuchte' },
      { id: 'k_d10', type: 'light',  x: 5,   z: 5.75, y: 2.55, rot: 0,   scale: 1.2, name: 'Licht Waschküche', entity: 'light.waschkueche' },
      { id: 'k_m1', type: 'watermeter', x: 6.7, z: 0.4, y: 0.5, rot: 0,  scale: 1, name: 'Wasserzähler', entity: 'sensor.wasserzaehler' },
      { id: 'k_m2', type: 'gasmeter',   x: 9.8, z: 2.4, y: 1.2, rot: 270, scale: 1, name: 'Gaszähler', entity: 'sensor.gaszaehler' },
      { id: 'k_m3', type: 'heatmeter',  x: 9.8, z: 3.5, y: 1.4, rot: 270, scale: 1, name: 'Wärmemengenzähler', entity: 'sensor.waermemenge' },
    ],
  }, {
    id: 'eg', name: 'Erdgeschoss',
    stairs: [{ id: 'st1', name: 'Treppe', type: 'straight', x: 6.5, z: 3.9, rot: 0, w: 1.0, tread: 0.2, turn: 'right', dir: 'up' },
      { id: 'st2', name: 'Wendeltreppe zur Dachterrasse', type: 'spiral', x: 14.1, z: 5.05, rot: 180, w: 0.9, turn: 'right', dir: 'up', floors: 1 }],
    rooms: [
      { id: 'r1', name: 'Wohnzimmer',    area: 'wohnzimmer', tempFrom: 'climate', covering: 'herringbone', wallLook: { pattern: 'woodchip' }, color: '#b89b74', points: [[0, 0], [6, 0], [6, 4.5], [0, 4.5]] },
      { id: 'r2', name: 'Küche',         covering: 'tilesLarge', floorLook: { color: '#b9b5ad' }, wallLook: { pattern: 'paint', color: '#b4c2ad' }, wallBelow: { pattern: 'wMetro', height: 1.4 }, color: '#c9c2b4', points: [[6, 0], [10, 0], [10, 4.5], [6, 4.5]] },
      { id: 'r3', name: 'Bad',           covering: 'hexFloor', wallLook: { pattern: 'paint', color: '#f4f2ee' }, wallBelow: { pattern: 'wTiles', color: '#6f8fa8', height: 1.2 }, color: '#8fb1c2', points: [[0, 4.5], [3, 4.5], [3, 7], [0, 7]] },
      { id: 'r4', name: 'Schlafzimmer',  area: 'schlafzimmer', covering: 'carpet', floorLook: { color: '#c7bba8' }, wallLook: { pattern: 'wpLeaves' }, color: '#a99bb8', points: [[3, 4.5], [7, 4.5], [7, 7], [3, 7]] },
      { id: 'r5', name: 'Büro',          area: 'buero', covering: 'parquetDark', wallLook: { pattern: 'plaster', color: '#ece6da' }, color: '#9db39a', points: [[7, 4.5], [10, 4.5], [10, 7], [7, 7]] },
      { id: 'hw1', name: 'Hauswirtschaft', covering: 'tilesLarge', color: '#a9a49a', points: [[10, 0], [15, 0], [15, 6], [10, 6]] },   // over the garage
    ],
    walls: [
      W('w1', [0, 0], [6, 0], 0.24, [Win('o1', 1.6, { entity: 'binary_sensor.fenster_wohnzimmer', name: 'Fenster Wohnzimmer' }), Win('o2', 4.4, { style: 'single', hinge: 'left', entity: 'binary_sensor.fenster_wz_offen', tiltEntity: 'binary_sensor.fenster_wz_gekippt', name: 'Fenster Terrasse' })]),   // #624: open and tilted
      W('w2', [6, 0], [10, 0], 0.24, [Win('o3', 2, { entity: 'binary_sensor.fenster_kueche', name: 'Fenster Küche', shutter: true, shutterEntity: 'cover.rollladen_kueche' })]),   // #331: window with a contact and a roller shutter
      W('w3', [10, 0], [10, 4.5], 0.24, [D('o4', 2.25, { name: 'Tür Hauswirtschaft' })]),
      W('w4', [10, 4.5], [10, 7], 0.24, []),
      W('h_w1', [10, 0], [15, 0], 0.24, [Win('h_o1', 2.5)]),
      W('h_w2', [15, 0], [15, 6], 0.24, [Win('h_o2', 3)]),
      W('h_w3', [15, 6], [10, 6], 0.24, []),
      W('w5', [10, 7], [7, 7], 0.24, [D('o6', 1.5, { entity: 'binary_sensor.tuer_buero', name: 'Bürotür' })]),
      W('w6', [7, 7], [3, 7], 0.24, [Win('o7', 2, { shutter: true, shutterEntity: 'cover.rollladen_schlafzimmer' })]),
      W('w7', [3, 7], [0, 7], 0.24, [Win('o8', 1.5, { width: 0.7, height: 0.8, sill: 1.3 })]),
      W('w8', [0, 7], [0, 4.5], 0.24),
      W('w9', [0, 4.5], [0, 0], 0.24, [Win('o9', 2.25, { width: 1.6 }), Win('o15', 3.8, { style: 'single', hinge: 'left', width: 0.8, height: 2.2, sill: 0, fixedBelow: 1.1, name: 'Fenster Wohnzimmer bodentief' })]),   // #679: only the top opens
      W('i1', [0, 4.5], [6, 4.5], 0.12, [D('o10', 1.5), D('o11', 4.5)]),
      W('i2', [6, 4.5], [10, 4.5], 0.12, [D('o12', 2)]),
      W('i3', [6, 0], [6, 4.5], 0.12, [D('o13', 2.25, { width: 1.3, entity: 'binary_sensor.tuer_wohnzimmer_kueche', name: 'Tür Wohnzimmer-Küche' })]),
      W('i4', [3, 4.5], [3, 7], 0.12),
      W('i5', [7, 4.5], [7, 7], 0.12, [D('o14', 1.2)]),
    ],
    devices: [
      { id: 'd1',  type: 'tv_wall',    x: 2.5, z: 0.16, y: 1.2,  rot: 0,   scale: 1,   name: 'Fernseher',       entity: 'media_player.tv', ledEntity: 'light.tv_led' },
      { id: 'dc_sp', type: 'speaker',  x: 5.6, z: 0.4,  y: 0,    rot: 0,   scale: 1,   name: 'Lautsprecher Wohnzimmer', entity: 'media_player.sonos_wz' },   // #406: music, vacuum, fan, alarm, choice list
      { id: 'dc_fan', type: 'fan_stand', x: 0.6, z: 4.0, y: 0,    rot: 45,  scale: 1,   name: 'Standventilator', entity: 'fan.ventilator_wz' },
      { id: 'dc_vac', type: 'vacuum',  x: 6.9, z: 1.2,  y: 0,    rot: 0,   scale: 1,   name: 'Saugroboter', entity: 'vacuum.robo' },   // in front of the kitchen counter, not under the stairs (#473)
      { id: 'dc_al', type: 'switch',   x: 9.86, z: 5.3, y: 1.4,  rot: 270, scale: 1,   name: 'Alarmanlage (Code 1234)', entity: 'alarm_control_panel.haus' },
      { id: 'dc_hm', type: 'switch',   x: 7.08, z: 6.55, y: 1.1, rot: 90,  scale: 1,   name: 'Hausmodus', entity: 'input_select.hausmodus' },   // inner wall of the office, away from the meters' labels (#474)
      { id: 'd2',  type: 'sofa',       x: 2.5, z: 3.5,  y: 0,    rot: 180, scale: 1.1, name: 'Sofa',            entity: '' },
      { id: 'd3',  type: 'table',      x: 2.5, z: 2.2,  y: 0,    rot: 0,   scale: 0.6, name: 'Couchtisch',      entity: '' },
      { id: 'd4',  type: 'light',      x: 3,   z: 2.25, y: 2.55, rot: 0,   scale: 1.2, name: 'Deckenlicht',     entity: 'light.wohnzimmer' },
      { id: 'd20', type: 'strip',      x: 2.5, z: 3.95, y: 0.12, rot: 0,   scale: 2.2, name: 'LED unter dem Sofa (unsichtbar)', entity: 'light.sofa_led', hideModel: true },
      { id: 'd21', type: 'nanoleaf',   x: 0.14, z: 0.85, y: 1.5, rot: 90, scale: 1, name: 'Nanoleaf Shapes', entity: 'light.shapes_wz',
        panels: [{"s":"hex","x":0.0114,"y":0.0599,"r":0},{"s":"tri","x":0.1964,"y":0.0163,"r":0},{"s":"tri","x":-0.1739,"y":0.103,"r":300},{"s":"tri","x":0.0114,"y":0.2415,"r":0},{"s":"tri","x":0.0117,"y":-0.1221,"r":60},{"s":"tri2","x":0.1014,"y":0.2938,"r":60},{"s":"tri","x":0.1315,"y":-0.1916,"r":0},{"s":"sq","x":-0.1525,"y":-0.2166,"r":30}] },
      { id: 'd5',  type: 'lamp',       x: 5.2, z: 3.9,  y: 0,    rot: 0,   scale: 1,   name: 'Stehlampe',       entity: 'light.stehlampe' },
      { id: 'd6',  type: 'thermostat', x: 0.2, z: 3.4,  y: 0.2,  rot: 90,  scale: 1,   name: 'Heizung',         entity: 'climate.wohnzimmer' },
      { id: 'd7c', type: 'switch', x: 1.2, z: 0.2, y: 1.0, rot: 0, scale: 1, name: 'Rollladen', entity: 'cover.wohnzimmer' },
      { id: 'd7w', type: 'sensor', x: 4.5, z: 0.4, y: 1.4, rot: 0, scale: 1, name: 'Leistung', entity: 'sensor.wohnzimmer_leistung' },
      { id: 'd7',  type: 'plant',      x: 0.7, z: 0.7,  y: 0,    rot: 0,   scale: 1.2, name: 'Pflanze',         entity: '' },
      { id: 'd8',  type: 'sensor',     x: 5.75, z: 0.9, y: 1.6,  rot: 90,  scale: 1,   name: 'Temperatur Wohnzimmer', entity: 'sensor.wohnzimmer_temp' },
      // a light switch that measures too (#705, like the dingz of Miicki): its own warmth makes it 23,1 °C; the room shows its thermostat (tempFrom)
      { id: 'd8s', type: 'sensor',     x: 3.85, z: 4.42, y: 1.05, rot: 180, scale: 0.8, name: 'Lichtschalter Wohnzimmer', entity: 'sensor.lichtschalter_wohnzimmer_temp' },
      // outside on the back wall over the door of the office, looking into the garden (the owner, 2026-11-04: the camera in the living room
      // "im Video stört", it belongs outside)
      { id: 'cam1', type: 'camera', x: 7.9, z: 7.22, y: 2.4, rot: 0, scale: 1.4, name: 'Kamera Garten', entity: 'camera.garten', fov: 90, range: 4.2, motionEntity: 'binary_sensor.garten_bewegung' },
      { id: 'cam2', type: 'camera', x: 9.82, z: 6.82, y: 2.3, rot: 225, scale: 1.4, name: 'Kamera Büro', entity: 'camera.buero', fov: 80, range: 3.6 },
      { id: 'd8c', type: 'sensor',     x: 5.75, z: 2.4, y: 1.6,  rot: 90,  scale: 1,   name: 'CO₂ Wohnzimmer', entity: 'sensor.wohnzimmer_co2' },
      { id: 'd9',  type: 'diningtable', x: 8,   z: 2.2,  y: 0,    rot: 0,   scale: 1, name: 'Esstisch',        entity: '' },
      { id: 'd10', type: 'light',      x: 8,   z: 2.25, y: 2.55, rot: 0,   scale: 1.2, name: 'Küchenlicht',     entity: 'light.kueche' },
      { id: 'd11', type: 'sensor',     x: 9.85, z: 0.8, y: 1.6,  rot: 270, scale: 1,   name: 'Temperatur Küche', entity: 'sensor.kueche_temp' },
      { id: 'n1', type: 'kitchenrun', x: 8, z: 0.42, y: 0, rot: 0, scale: 1, name: 'Küchenzeile', entity: '', legs: [['base', 'sink', 'dish', 'stove', 'fridge']], upper: true, depth: 0.6 },
      { id: 'rd1', type: 'radiator', x: 0.22, z: 2.2, y: 0.3, rot: 90, scale: 1, name: 'Heizkörper Wohnzimmer', entity: 'climate.wohnzimmer' },
      { id: 'n3', type: 'bathtub', x: 0.5, z: 5.5, y: 0, rot: 90, scale: 0.9, name: 'Badewanne', entity: '' },
      { id: 'n4', type: 'toilet', x: 2.6, z: 6.5, y: 0, rot: 180, scale: 1, name: 'WC', entity: '' },
      { id: 'n5', type: 'basin', x: 2.6, z: 5.0, y: 0, rot: 0, scale: 1, name: 'Waschtisch', entity: '' },
      { id: 'n6', type: 'wardrobe', x: 6.2, z: 6.65, y: 0, rot: 180, scale: 1, name: 'Schrank', entity: '' },
      { id: 'n7', type: 'armchair', x: 1.0, z: 3.6, y: 0, rot: 135, scale: 1, name: 'Sessel', entity: '' },
      { id: 'n8', type: 'carpet', x: 2.5, z: 2.8, y: 0, rot: 0, scale: 1.2, name: 'Teppich', entity: '' },
      { id: 'n9', type: 'shelf', x: 5.5, z: 1.2, y: 0, rot: 270, scale: 1, name: 'Regal', entity: '' },
      { id: 'd12', type: 'bed',        x: 5,   z: 5.95, y: 0,    rot: 180, scale: 1,   name: 'Bett',            entity: '' },
      { id: 'd13', type: 'light',      x: 5,   z: 5.75, y: 2.55, rot: 0,   scale: 1.2, name: 'Schlafzimmerlicht', entity: 'light.schlafzimmer' },
      { id: 'd14', type: 'sensor',     x: 3.15, z: 5.3, y: 1.6,  rot: 90,  scale: 1,   name: 'Temperatur Schlafzimmer', entity: 'sensor.schlafzimmer_temp' },
      { id: 'd14c', type: 'sensor',    x: 3.15, z: 6.3, y: 1.6,  rot: 90,  scale: 1,   name: 'CO₂ Schlafzimmer', entity: 'sensor.schlafzimmer_co2' },
      { id: 'd15', type: 'light',      x: 1.5, z: 5.75, y: 2.55, rot: 0,   scale: 1.2, name: 'Badlicht',        entity: 'light.bad' },
      { id: 'd16', type: 'sensor',     x: 2.85, z: 5.0, y: 1.6,  rot: 270, scale: 1,   name: 'Luftfeuchte Bad', entity: 'sensor.bad_feuchte' },
      { id: 'd17', type: 'desk',       x: 8.6, z: 6.0,  y: 0,    rot: 90,  scale: 1,   name: 'Schreibtisch',    entity: '' },
      { id: 'p1',  type: 'presence',   x: 4.4, z: 3.6, y: 0,    rot: 0,   scale: 1,   name: 'Anna',            entity: 'person.anna' },
      { id: 'p2',  type: 'presence',   x: 8.9, z: 5.1, y: 0,    rot: 0,   scale: 1,   name: 'Büro Anwesenheit', entity: 'binary_sensor.buero_praesenz' },
      { id: 'rad1', type: 'radar',     x: 9.88, z: 1.35, y: 1.8, rot: 270, scale: 1,   name: 'Radar Küche', targets: [1, 2, 3].map((n) => ({ x: `sensor.radar_kueche_target_${n}_x`, y: `sensor.radar_kueche_target_${n}_y` })), range: 5 },   // somebody walks in the kitchen (walkRadar)
      { id: 'p3',  type: 'presence',   x: 7.5, z: 3.2, y: 0,    rot: 0,   scale: 1,   name: 'Max',             entity: 'person.max' },
      { id: 'd22', type: 'ledring',    x: 5, z: 5.75, y: 2.5, rot: 0, scale: 1, name: 'Voute Schlafzimmer', entity: 'light.voute_bett', room: 'r4', inset: 0.15, closed: true,
        pts: [[-1.85, -1.1], [1.85, -1.1], [1.85, 1.1], [-1.85, 1.1]], segs: [{}, { entity: 'light.voute_fenster' }, {}, { entity: 'light.voute_fenster' }] },
      { id: 'd18', type: 'light',      x: 8.6, z: 5.75, y: 2.55, rot: 0,   scale: 1.2, name: 'Bürolicht',       entity: 'light.buero' },
      { id: 'dc_ac', type: 'ac_wall',  x: 9.2, z: 4.68, y: 2.0,  rot: 0,   scale: 1,   name: 'Klimaanlage Büro', entity: 'climate.klima_buero' },   // one that can cool (test 54.6: the living room's thermostat only heats)
      { id: 'd19', type: 'switch',     x: 9.4, z: 6.88, y: 1.1,  rot: 0,   scale: 1,   name: 'Flurschalter',    entity: 'switch.flur' },
      { id: 'pw_he', type: 'houseentry', x: 9, z: 7.7, y: 0, rot: 0, scale: 1, name: 'Hausanschluss', entity: 'sensor.netz_leistung', cables: [{ id: 'c1', to: 'pw_zm', route: 'floor' }] },
      { id: 'pw_zm', type: 'powermeter', x: 9.82, z: 6.2, y: 1.4, rot: 270, scale: 1, name: 'Stromzähler', entity: 'sensor.netz_leistung', cables: [{ id: 'c2', to: 'pw_zk', route: 'floor' }] },
      { id: 'pw_zk', type: 'fusebox', x: 9.82, z: 5.4, y: 1.4, rot: 270, scale: 1, name: 'Zählerkasten', entity: '', cables: [{ id: 'c7', to: 'pw_bt', route: 'floor', kind: 'battery', entity: 'sensor.batterie_leistung' }] },
      { id: 'pw_wr', type: 'inverter', x: 10.14, z: 5.2, y: 1.2, rot: 90, scale: 1, name: 'Wechselrichter', entity: 'sensor.pv_leistung', cables: [{ id: 'c3', to: 'pw_zk', route: 'floor' }] },
      { id: 'pw_bt', type: 'battery', x: 10.3, z: 4.1, y: 0, rot: 90, scale: 1, name: 'Hausbatterie', entity: 'sensor.batterie_ladung', batPower: 'sensor.batterie_leistung' },
      { id: 'pw_s1', type: 'solarpanel', x: 16.2, z: 1.2, y: 0, rot: 90, scale: 1, name: 'PV Modul 1', entity: 'sensor.pv_string1', cables: [{ id: 'c4', to: 'pw_wr', route: 'floor' }] },
      { id: 'pw_s2', type: 'solarpanel', x: 16.2, z: 2.6, y: 0, rot: 90, scale: 1, name: 'PV Modul 2', entity: 'sensor.pv_string2', cables: [{ id: 'c5', to: 'pw_wr', route: 'floor' }] },
      { id: 'pw_s3', type: 'solarpanel', x: 16.2, z: 4.0, y: 0, rot: 90, scale: 1, name: 'PV Modul 3', entity: 'sensor.pv_string3', cables: [{ id: 'c6', to: 'pw_wr', route: 'floor' }] },
      { id: 'gt1', type: 'tree',    x: -4,   z: -3.2, y: 0, rot: 0,  scale: 1.1, name: 'Apfelbaum', entity: '' },
      { id: 'gt2', type: 'tree',    x: 14.5, z: -3.5, y: 0, rot: 0,  scale: 1.3, name: 'Linde', entity: '' },
      { id: 'gt3', type: 'bush',    x: -5,   z: 5.5,  y: 0, rot: 0,  scale: 1,   name: 'Hecke', entity: '' },
      { id: 'gt4', type: 'terrace', x: -2.6, z: 2.5,  y: 0, rot: 90, scale: 1.1, name: 'Terrasse', entity: '' },
      { id: 'gt6', type: 'fence',   x: 5,    z: -5.6, y: 0, rot: 0,  scale: 1, sx: 7.8, name: 'Zaun', entity: '' },
      { id: 'gd1', type: 'parasol', x: -1.4, z: 1.2, y: 0, rot: 0, scale: 1, name: 'Sonnenschirm', entity: '' },   // garden things (#538, yarddeco.js)
      { id: 'gd2', type: 'grill_kettle', x: -4.6, z: 1.2, y: 0, rot: 0, scale: 1, name: 'Grill', entity: '' },
      { id: 'gd3', type: 'trampoline', x: 1.2, z: 10.8, y: 0, rot: 0, scale: 1, name: 'Trampolin', entity: '' },
      { id: 'gd4', type: 'garden_shed', x: 8.4, z: 12.2, y: 0, rot: 180, scale: 1, name: 'Gartenhaus', entity: '' },
      { id: 'gd5', type: 'raised_bed', x: 11.6, z: 9, y: 0, rot: 0, scale: 1, name: 'Hochbeet', entity: '' },
      { id: 'gd6', type: 'garden_gnome', x: -3.1, z: 9.9, y: 0, rot: 230, scale: 1, name: 'Gartenzwerg', entity: '' },
      { id: 'gd7', type: 'garden_lamp', x: 10.1, z: -1.5, y: 0, rot: 0, scale: 1, name: 'Wegeleuchte', entity: '' },
      { id: 'gd8', type: 'garden_lamp', x: 10.1, z: -4.2, y: 0, rot: 0, scale: 1, name: 'Wegeleuchte', entity: '' },
      { id: 'gd9', type: 'mailbox', x: 9.7, z: -5.6, y: 0, rot: 0, scale: 1, name: 'Briefkasten', entity: '' },
      { id: 'gd10', type: 'bird_bath', x: 6.6, z: 10.4, y: 0, rot: 0, scale: 1, name: 'Vogeltränke', entity: '' },
      { id: 'gd11', type: 'flowers', x: 2.4, z: -4.4, y: 0, rot: 0, scale: 1, name: 'Blumen', entity: '' },
      { id: 'gd12', type: 'flowers', x: 6.2, z: -4.3, y: 0, rot: 40, scale: 1, name: 'Blumen', entity: '' },
      { id: 'gd13', type: 'sun_lounger', x: -1, z: 10.6, y: 0, rot: 200, scale: 1, name: 'Liege', entity: '' },
    ],
  }, {
    id: 'og', name: 'Obergeschoss',   // over the whole house like a real one (the owner, 2026-11-03: "dass es nach einem richtigen Haus aussieht")
    rooms: [
      { id: 'q1', name: 'Kinderzimmer', covering: 'parquetLight', wallLook: { pattern: 'wpDots' }, color: '#a0b8d8', points: [[0, 0], [5, 0], [5, 4], [0, 4]] },
      { id: 'q2', name: 'Gästezimmer', covering: 'chevron', wallLook: { pattern: 'wpStripes' }, color: '#c8b0a0', points: [[5, 0], [10, 0], [10, 4], [5, 4]] },
      { id: 'q5', name: 'Bad oben', covering: 'hexFloor', wallLook: { pattern: 'paint', color: '#f4f2ee' }, wallBelow: { pattern: 'wTiles', color: '#7f9db0', height: 1.2 }, color: '#8fb1c2', points: [[0, 4], [4, 4], [4, 7], [0, 7]] },
      { id: 'q6', name: 'Flur', covering: 'parquetLight', color: '#b3aca0', points: [[4, 4], [6.5, 4], [6.5, 7], [4, 7]] },
      { id: 'q7', name: 'Arbeitszimmer', covering: 'parquetDark', wallLook: { pattern: 'plaster', color: '#e9e3d6' }, color: '#9db39a', points: [[6.5, 4], [10, 4], [10, 7], [6.5, 7]] },
      { id: 'q3', name: 'Dachterrasse', covering: 'deck', color: '#a58a63', terrace: true, points: [[10, 0], [15, 0], [15, 6], [10, 6]] },
      { id: 'q4', name: 'Balkon', covering: 'deck', color: '#a58a63', terrace: true, rail: 'glass', points: [[5.8, -1.5], [9.2, -1.5], [9.2, -0.12], [5.8, -0.12]] },   // a balcony with a glass railing (#646)
    ],
    walls: [
      W('u1', [0, 0], [10, 0], 0.24, [Win('u5', 2.5), Win('u6', 7.5, { style: 'double', width: 1.8, height: 2.1, sill: 0, name: 'Balkontür' })]),
      W('u2', [10, 0], [10, 7], 0.24, [D('u7', 2, { width: 1.8, height: 2.1, style: 'sliding', name: 'Terrassentür', shutter: true, shutterParts: 2, shutterEntity: 'cover.terrasse_links', shutterMore: ['cover.terrasse_rechts'] }), Win('u15', 5.5)]),   // #779: a sliding door with two roller shutters
      W('u12', [10, 7], [0, 7], 0.24, [Win('u16', 1.75), Win('u17', 4.75, { width: 0.9 }), Win('u18', 8, { width: 0.8, height: 0.9, sill: 1.2 })]),
      W('u4', [0, 7], [0, 0], 0.24, [Win('u10', 5)]),
      W('u3', [10, 4], [0, 4], 0.12, [D('u8', 4.2), D('u9', 5.5)]),
      W('u11', [5, 0], [5, 4], 0.12, []),
      W('u13', [4, 4], [4, 7], 0.12, [D('u19', 1.5)]),
      W('u14', [6.5, 4], [6.5, 7], 0.12, [D('u20', 1.5)]),
    ],
    devices: [
      { id: 'e1', type: 'bed', x: 2.5, z: 1.6, y: 0, rot: 0, scale: 1, name: 'Bett', entity: '' },
      { id: 'e2', type: 'light', x: 2.5, z: 2, y: 2.55, rot: 0, scale: 1.2, name: 'Licht Kinderzimmer', entity: 'light.schlafzimmer' },
      { id: 'e4', type: 'sensor', x: 4.8, z: 1, y: 1.6, rot: 90, scale: 1, name: 'Temperatur Kinderzimmer', entity: 'sensor.kinder_temp' },
      { id: 'e5', type: 'sensor', x: 5.2, z: 1, y: 1.6, rot: 270, scale: 1, name: 'Temperatur Gästezimmer', entity: 'sensor.gast_temp' },
      { id: 'e4c', type: 'sensor', x: 0.2, z: 3, y: 1.6, rot: 270, scale: 1, name: 'CO₂ Kinderzimmer', entity: 'sensor.kinder_co2' },
      { id: 'e3', type: 'table', x: 7.5, z: 1.5, y: 0, rot: 0, scale: 0.8, name: 'Schreibtisch', entity: '' },
      { id: 'e6', type: 'shower', x: 0.7, z: 6.3, y: 0, rot: 0, scale: 1, name: 'Dusche', entity: '' },
      { id: 'e7', type: 'sink', x: 2.6, z: 6.7, y: 0, rot: 180, scale: 1, name: 'Waschbecken', entity: '' },
      { id: 'e8', type: 'toilet', x: 3.6, z: 6.6, y: 0, rot: 180, scale: 1, name: 'WC oben', entity: '' },
      { id: 'e9', type: 'desk', x: 8.3, z: 6.5, y: 0, rot: 180, scale: 1, name: 'Schreibtisch Arbeitszimmer', entity: '' },
      { id: 'e10', type: 'officechair', x: 8.3, z: 5.8, y: 0, rot: 0, scale: 1, name: 'Bürostuhl', entity: '' },
      { id: 'e11', type: 'plant', x: 6.9, z: 4.4, y: 0, rot: 0, scale: 1, name: 'Pflanze', entity: '' },
      { id: 'e12', type: 'dresser', x: 5.25, z: 6.75, y: 0, rot: 180, scale: 1, name: 'Kommode', entity: '' },
      { id: 'te1', type: 'diningtable', x: 12.8, z: 2.6, y: 0, rot: 0, scale: 0.8, name: 'Terrassentisch', entity: '' },
      { id: 'te2', type: 'plant', x: 14.5, z: 0.6, y: 0, rot: 0, scale: 1.3, name: 'Pflanze', entity: '' },
      { id: 'te3', type: 'plant', x: 10.6, z: 5.4, y: 0, rot: 0, scale: 1.3, name: 'Pflanze', entity: '' },
      { id: 'br1', type: 'bridge', x: 17, z: 3, y: 0, rot: 0, scale: 1, len: 4, w: 1.4, rise: 0.4, name: 'Brücke zum Nachbarhaus', entity: '' },
    ],
  }, {
    id: 'dg', name: 'Dachgeschoss',   // under the slopes of the roof (a knee wall of 1 m, roof.knee): the whole house, as a real one
    holes: [{ id: 'h1', points: [[3.6, 0.9], [5.4, 0.9], [5.4, 1.9], [3.6, 1.9]] }],
    rooms: [
      { id: 'p1', name: 'Studio', covering: 'plankWide', wallLook: { pattern: 'brickWhite' }, color: '#b0c8a0', points: [[0, 0], [6, 0], [6, 7], [0, 7]] },
      { id: 'p2', name: 'Atelier', covering: 'plankWide', wallLook: { pattern: 'paint', color: '#efe9de' }, color: '#c8bfa8', points: [[6, 0], [10, 0], [10, 7], [6, 7]] },
    ],
    walls: [
      W('t1', [0, 0], [10, 0], 0.24, []),
      W('t2', [10, 0], [10, 7], 0.24, [Win('t8', 3.5)]),
      W('t3', [10, 7], [0, 7], 0.24, []),
      W('t4', [0, 7], [0, 0], 0.24, [Win('t5', 3.5)]),
      W('t7', [6, 0], [6, 7], 0.12, [D('t6', 4.5)]),
    ],
    devices: [
      { id: 'g3', type: 'sensor', x: 0.2, z: 5, y: 1.6, rot: 270, scale: 1, name: 'Temperatur Studio', entity: 'sensor.studio_temp' },
      { id: 'g1', type: 'sofa', x: 3, z: 4.2, y: 0, rot: 180, scale: 1, name: 'Sofa', entity: '' },
      { id: 'g2', type: 'lamp', x: 1.2, z: 2.6, y: 0, rot: 0, scale: 1, name: 'Stehlampe Studio', entity: 'light.stehlampe' },
      { id: 'g4', type: 'armchair', x: 8, z: 3.5, y: 0, rot: 270, scale: 1, name: 'Sessel', entity: '' },
      { id: 'schrank_dach', type: 'closet', x: 2.2, z: 0.66, y: 0, rot: 0, scale: 1, name: 'Schrank unter der Schräge', entity: 'light.schrank_dach',   // the cabinet builder: fitted under the slope
        cab: { cols: [{ w: 0.6, fill: 'drawers', n: 3 }, { w: 0.6, fill: 'shelves', n: 2, front: 'glass' }, { w: 0.6, fill: 'rail', front: 'door', hinge: 'r' }], h: 1.67, d: 0.6, plinth: 0.08,
          slopes: [{ side: 'back', low: 1.25, deg: 35 }], body: '#f1efe9', front: '#b48a5c', handle: 'long', metal: 'black', doors: 'hinged', led: true } },
    ],
  }, {
    id: 'dach', name: 'Dach', kind: 'roof', walls: [], blocks: [], stairs: [],
    rooms: [],                                            // no loft room: the roof starts in the attic floor below (knee), its outline comes from the floors below
    devices: [{ id: 'pv_dach', type: 'solarpanel', x: 3.6, z: 5.3, y: 0, rot: 0, scale: 1, cols: 5, rows: 2, name: 'PV Dach', entity: 'sensor.pv_dach' }],
    roof: { type: 'gable', pitch: 35, overhang: 0.5, knee: 1, ridge: 'x',   // over the whole house, starting on a knee wall of the attic floor below (#260)
      // two dormers with windows on the street side (side 0), set back 1 m from the roof's edge, the roof window between them
      dormers: [{ side: 0, pos: 0.2, eave: 1, window: { id: 'gw1', type: 'window', style: 'double', name: 'Gaubenfenster', shutter: true, shutterEntity: 'cover.rollladen_gaube' } },
        { side: 0, pos: 0.8, eave: 1, w: 2.0, type: 'flat', window: { id: 'gw2', type: 'window', style: 'double', name: 'Gaubenfenster Atelier' } }],
      skylights: [{ id: 'sky1', side: 0, pos: 0.5, w: 0.78, h: 1.18, eave: 1.3, window: { id: 'dfw1', type: 'window', style: 'single', hinge: 'top', openOutward: true, name: 'Dachfenster', entity: 'binary_sensor.dachfenster' } }] },   // #643: a roof window without a dormer   // #331: a dormer window with a roller shutter
  }],
};

// The second demo house (#220): a small house next door with a roof terrace on its upper floor, reached over the bridge from the
// terrace of the demo house; inside a wall stair with a landing after its bend (#210).
const neighbor = {
  version: 1,
  // its own meters and price (⚡ Rechnung) and a sensor of what it uses now: "⚖ Vergleichen" on ⚡ Energie (#495) shows both houses
  energy: { meters: { from: ['sensor.nachbar_netz_kwh'] }, price: { buy: 0.3 }, house: { entity: 'sensor.nachbar_leistung' },
    battery: { level: 'sensor.nachbar_batterie' } },        // #515: a battery of its own, for the card "🔋 Ladestand" of two houses
  floors: [{
    id: 'n_kg', name: 'Keller', kind: 'basement',   // on the hillside its front door is down at the street
    rooms: [{ id: 'n_k1', name: 'Diele unten', color: '#9a958c', points: [[0, 0], [8, 0], [8, 7], [0, 7]] }],
    walls: [
      W('n_kw1', [0, 0], [8, 0], 0.3, [Win('n_ko1', 2), D('n_o3', 5.8, { name: 'Haustür Nachbar' })]),
      W('n_kw2', [8, 0], [8, 7], 0.3, []),
      W('n_kw3', [8, 7], [0, 7], 0.3, []),
      W('n_kw4', [0, 7], [0, 0], 0.3, []),
    ],
    devices: [{ id: 'n_kd1', type: 'light', x: 4, z: 3.5, y: 2.55, rot: 0, scale: 1.2, name: 'Licht Diele unten', entity: '' }],
  }, {
    id: 'n_eg', name: 'Erdgeschoss',
    stairs: [{ id: 'n_st1', name: 'Wandtreppe', type: 'wall', x: 7.76, z: 0.9, rot: 0, w: 0.9, turn: 'right', dir: 'up', floors: 1, landing: 1, path: [[0, 0], [0, 5.85], [-2.4, 5.85]] }],
    rooms: [
      { id: 'n_r1', name: 'Wohnen', color: '#b8a58a', points: [[0, 0], [5, 0], [5, 7], [0, 7]] },
      { id: 'n_r2', name: 'Diele', color: '#a9a39a', points: [[5, 0], [8, 0], [8, 7], [5, 7]] },
    ],
    walls: [
      W('n_w1', [0, 0], [8, 0], 0.24, [Win('n_o1', 1.5), Win('n_o2', 3.6), Win('n_o7', 6.2)]),
      W('n_w2', [8, 0], [8, 7], 0.24, []),
      W('n_w3', [8, 7], [0, 7], 0.24, [Win('n_o4', 5.5)]),
      W('n_w4', [0, 7], [0, 0], 0.24, [Win('n_o5', 3.5, { width: 1.6 })]),
      W('n_i1', [5, 0], [5, 7], 0.12, [D('n_o6', 1.2)]),
    ],
    devices: [
      { id: 'n_d1', type: 'sofa', x: 2.5, z: 5.6, y: 0, rot: 180, scale: 1, name: 'Sofa', entity: '' },
      { id: 'n_d2', type: 'table', x: 2.5, z: 4.3, y: 0, rot: 0, scale: 0.6, name: 'Tisch', entity: '' },
      { id: 'n_d3', type: 'light', x: 2.5, z: 3.5, y: 2.55, rot: 0, scale: 1.2, name: 'Licht Wohnen', entity: 'light.nachbar_wohnen' },
      { id: 'n_d4', type: 'plant', x: 0.6, z: 0.6, y: 0, rot: 0, scale: 1.2, name: 'Pflanze', entity: '' },
    ],
  }, {
    id: 'n_og', name: 'Obergeschoss',
    rooms: [
      { id: 'n_q1', name: 'Dachterrasse', color: '#a58a63', terrace: true, points: [[0, 0], [3, 0], [3, 7], [0, 7]] },
      { id: 'n_q2', name: 'Schlafen', color: '#a99bb8', points: [[3, 0], [8, 0], [8, 4], [3, 4]] },
      { id: 'n_q3', name: 'Flur', color: '#b3aca0', points: [[3, 4], [8, 4], [8, 7], [3, 7]] },
    ],
    walls: [
      W('n_u1', [3, 0], [8, 0], 0.24, [Win('n_u5', 2.5)]),
      W('n_u2', [8, 0], [8, 7], 0.24, []),
      W('n_u3', [8, 7], [3, 7], 0.24, [Win('n_u6', 1.5)]),
      W('n_u4', [3, 7], [3, 0], 0.24, [D('n_u7', 5, { width: 1.8, height: 2.1, style: 'sliding', name: 'Terrassentür' })]),
      W('n_u8', [3, 4], [8, 4], 0.12, [D('n_u9', 1.2)]),
    ],
    devices: [
      { id: 'n_e1', type: 'bed', x: 5.5, z: 1.6, y: 0, rot: 0, scale: 1, name: 'Bett', entity: '' },
      { id: 'n_e2', type: 'diningtable', x: 1.5, z: 4.5, y: 0, rot: 90, scale: 0.7, name: 'Terrassentisch', entity: '' },
      { id: 'n_e3', type: 'plant', x: 2.5, z: 0.6, y: 0, rot: 0, scale: 1.3, name: 'Pflanze', entity: '' },
    ],
  }, {
    id: 'n_dach', name: 'Dach', kind: 'roof', walls: [], rooms: [], devices: [], blocks: [], stairs: [],
    roof: { type: 'hip', pitch: 30, overhang: 0.4 },
  }],
};
const layouts = { main: layout, nachbar: neighbor };
const houses = [{ id: 'main', name: 'Demo-Haus' }, { id: 'nachbar', name: 'Nachbarhaus' }];

const SPEAKER = 1 | 4 | 8 | 16 | 32 | 128 | 256 | 512 | 2048 | 16384 | 524288;   // what the demo's speakers can do (#490: play a station, play together)
const entities = {
  'light.wohnzimmer':        { name: 'Wohnzimmer Deckenlicht', state: 'on', brightness: 70, rgb: [255, 140, 110], kmin: 2000, kmax: 6500 },
  'light.stehlampe':         { name: 'Stehlampe',              state: 'on', kel: 2700, kmin: 2200, kmax: 6500 },   // #564: in its white mode
  'light.schrank_dach':      { name: 'Schrank Licht',          state: 'on' },   // the LED light in the cabinet under the roof
  'light.kueche':            { name: 'Küche Licht',            state: 'off' },
  'light.keller':            { name: 'Hobbyraum Licht',        state: 'on', rgb: [255, 196, 120], brightness: 70 },
  'light.waschkueche':       { name: 'Waschküche Licht',       state: 'off' },
  'sensor.keller_feuchte':   { name: 'Keller Luftfeuchte',     state: '58', unit: '%' },
  'light.schlafzimmer':      { name: 'Schlafzimmer Licht',     state: 'on', rgb: [130, 170, 255], kmin: 2700, kmax: 6500 },
  'light.bad':               { name: 'Bad Licht',              state: 'off' },
  'person.anna':             { name: 'Anna', state: 'home' },
  'person.max':              { name: 'Max', state: 'not_home' },
  'person.lena':             { name: 'Lena', state: 'Schule' },      // 4.5: a zone of Home Assistant (the page 👨‍👩‍👧 Familie, #483)
  // who is really at home (#495): the phones' trackers (GPS of the app, the FRITZ!Box), the app's Wi-Fi name and a Bluetooth room
  'device_tracker.anna_handy': { name: 'Annas Handy', state: 'home' },
  'device_tracker.anna_fritz': { name: 'Annas Handy (FRITZ!Box)', state: 'home' },
  'sensor.anna_handy_wifi_connection': { name: 'Annas Handy WLAN', state: 'Zuhause-5G' },
  'sensor.anna_handy_area':  { name: 'Annas Handy Raum', state: 'Wohnzimmer' },
  'device_tracker.lena_handy': { name: 'Lenas Handy', state: 'Schule' },
  'device_tracker.lena_fritz': { name: 'Lenas Handy (FRITZ!Box)', state: 'not_home' },
  'device_tracker.max_handy': { name: 'Max Handy', state: 'not_home' },
  'device_tracker.max_fritz': { name: 'Max Handy (FRITZ!Box)', state: 'not_home' },
  ...Object.fromEntries([1, 2, 3].flatMap((n) => ['x', 'y'].map((k) => [`sensor.radar_kueche_target_${n}_${k}`, { name: `Radar Küche Ziel ${n} ${k.toUpperCase()}`, state: '0', unit: 'mm' }]))),
  'binary_sensor.buero_praesenz': { name: 'Büro Anwesenheit', state: 'on' },
  'light.buero':             { name: 'Büro Licht',             state: 'on', rgb: [255, 226, 110], kmin: 2700, kmax: 6500 },
  'light.voute_bett':        { name: 'Voute Bettseite',        state: 'on', rgb: [190, 80, 255], brightness: 60 },
  'light.voute_fenster':     { name: 'Voute Fensterseite',     state: 'on', rgb: [60, 160, 255], brightness: 60 },
  'light.shapes_wz':         { name: 'Nanoleaf Shapes',        state: 'on', rgb: [120, 90, 255], brightness: 80, fx: ['Nordlicht', 'Sonnenuntergang', 'Wald', 'Pulsierend', 'Regenbogen'], fxc: 'Nordlicht' },
  'light.tv_led':            { name: 'TV Hintergrundlicht',    state: 'on', rgb: [255, 60, 160], brightness: 60, fx: ['Kino', 'Gaming', 'Sonnenuntergang', 'Aus'], fxc: 'Gaming' },
  'light.sofa_led':          { name: 'LED Sofa',               state: 'on', rgb: [255, 170, 80], brightness: 45 },
  // a scene's state is the time it was last turned on (4.45: the scene bar marks the one that ran last, #597)
  'scene.wz_gemuetlich':     { name: 'Wohnzimmer Gemütlich',   state: new Date(Date.now() - 2 * 3600000).toISOString() },
  'scene.wz_aus':            { name: 'Wohnzimmer Aus',         state: new Date(Date.now() - 26 * 3600000).toISOString() },
  // 4.45 (#597): a light group of Home Assistant (its lamps open below it on a light card), a lamp that only switches, one that is gone
  'light.wohnzimmer_alle':   { name: 'Wohnzimmer (alle)',      group: ['light.wohnzimmer', 'light.stehlampe', 'light.sofa_led'] },
  'light.flur_decke':        { name: 'Flur Deckenlicht',       state: 'on', dim: false },
  'light.terrasse':          { name: 'Terrasse',               state: 'unavailable' },
  'cover.wohnzimmer':        { name: 'Rollladen Wohnzimmer',   state: 'open', position: 60 },
  'cover.terrasse_links':    { name: 'Rollladen Terrasse links',  state: 'open', position: 100 },   // #779: the two roller shutters of the sliding door
  'cover.terrasse_rechts':   { name: 'Rollladen Terrasse rechts', state: 'open', position: 35 },
  'switch.flur':             { name: 'Flur Schalter',          state: 'off' },
  'media_player.tv':         { name: 'Fernseher',              state: 'playing', app: 'Netflix', ctl: { vol: 25, muted: false, title: 'Die Serie – Folge 3', sources: ['HDMI 1', 'HDMI 2', 'Netflix', 'YouTube'], source: 'Netflix' } },
  'media_player.sonos_wz':   { name: 'Lautsprecher Wohnzimmer', state: 'playing', ctl: { vol: 35, muted: false, title: 'Sommerregen', artist: 'Die Demo-Band', sources: ['Radio', 'Spotify', 'Line-in'], source: 'Spotify', sf: SPEAKER } },
  // 🎵 Musik & TV (#490): a kitchen radio for the stations, a speaker in the children's room; the speakers can play together
  'media_player.kueche_radio': { name: 'Küchenradio',          state: 'off', ctl: { vol: 30, muted: false, sf: SPEAKER } },
  'media_player.kinderzimmer': { name: 'Lautsprecher Kinderzimmer', state: 'paused', ctl: { vol: 18, muted: false, title: 'Folge 214', artist: 'Die drei ???', sf: SPEAKER } },
  // 🧺 Haushalt (#490): the washing machine tells its state itself (like Home Connect), dryer and dishwasher only have a plug that measures
  'sensor.waschmaschine_status': { name: 'Waschmaschine Status', state: 'run' },
  'sensor.waschmaschine_programm': { name: 'Waschmaschine Programm', state: 'Baumwolle 40°' },
  'sensor.waschmaschine_leistung': { name: 'Waschmaschine Leistung', state: '412', unit: 'W', dc: 'power' },
  'sensor.trockner_leistung': { name: 'Trockner Leistung',     state: '0.8', unit: 'W', dc: 'power' },
  'sensor.spuelmaschine_leistung': { name: 'Spülmaschine Leistung', state: '1.2', unit: 'W', dc: 'power' },
  'todo.einkaufsliste':      { name: 'Einkaufsliste',          state: '4' },
  'fan.ventilator_wz':       { name: 'Standventilator',        state: 'on', ctl: { pct: 67, step: 33.33, osc: true, presets: ['Normal', 'Natur', 'Nacht'], preset: 'Normal' } },
  'vacuum.robo':             { name: 'Saugroboter',            state: 'docked', bat: 92, ctl: { speeds: ['Leise', 'Standard', 'Stark', 'Turbo'], speed: 'Standard' } },
  'alarm_control_panel.haus': { name: 'Alarmanlage',           state: 'disarmed', ctl: { code: 'number', codeArm: false } },
  'input_select.hausmodus':  { name: 'Hausmodus',              state: 'Zu Hause', ctl: { options: ['Zu Hause', 'Abwesend', 'Urlaub', 'Nacht'] } },
  'climate.klima_buero':     { name: 'Klimaanlage Büro',       state: 'cool', hvac: 'cooling', ct: 23.0, ch: 50, tt: 21, tmin: 16, tmax: 30, tstep: 0.5, modes: ['off', 'cool', 'heat', 'dry', 'fan_only', 'auto'], ctl: { presets: ['none', 'eco', 'boost', 'sleep'], preset: 'none', fans: ['auto', 'low', 'medium', 'high'], fan: 'auto' } },
  'climate.wohnzimmer':      { name: 'Heizung Wohnzimmer',     state: 'off', hvac: 'off', ct: 21.4, ch: 48, tt: 22, tmin: 16, tmax: 26, tstep: 0.5, modes: ['off', 'heat', 'auto'], ctl: { presets: ['eco', 'comfort', 'away', 'boost'], preset: 'comfort' } },   // off: paused by the window rule, its window is open (#546)
  'sensor.netz_leistung':    { name: 'Netzbezug',              state: '450',  unit: 'W' },
  'sensor.nachbar_leistung': { name: 'Nachbarhaus Verbrauch',  state: '840',  unit: 'W', dc: 'power' },   // #495: ⚖ Vergleichen
  'sensor.nachbar_netz_kwh': { name: 'Nachbarhaus Netzbezug',  state: '5321.4', unit: 'kWh', dc: 'energy' },
  'sensor.nachbar_batterie': { name: 'Hausspeicher',           state: '64',   unit: '%' },          // #515: 🔋 Ladestand of two houses
  'sensor.pv_leistung':      { name: 'PV Wechselrichter',      state: '3.2',  unit: 'kW' },
  'sensor.pv_string1':       { name: 'PV Modul 1',             state: '1100', unit: 'W' },
  'sensor.pv_string2':       { name: 'PV Modul 2',             state: '1050', unit: 'W' },
  'sensor.pv_string3':       { name: 'PV Modul 3',             state: '1050', unit: 'W' },
  'sensor.batterie_ladung':  { name: 'Hausbatterie',           state: '82',   unit: '%' },
  'sensor.batterie_leistung': { name: 'Batterie Leistung',     state: '600', unit: 'W' },
  'sensor.wohnzimmer_temp':  { name: 'Wohnzimmer Temperatur',  state: '21.4', unit: '°C' },
  'sensor.lichtschalter_wohnzimmer_temp': { name: 'Lichtschalter Wohnzimmer Temperatur', state: '23.1', unit: '°C', dc: 'temperature' },   // #705: warm from itself
  'number.heizung_wohnzimmer_local_temperature_calibration': { name: 'Heizung Wohnzimmer Local temperature calibration', state: '-3.2', unit: '°C' },   // #573: its offset, set by 🌡 Raumfühler
  'sensor.kueche_temp':      { name: 'Küche Temperatur',       state: '22.1', unit: '°C' },
  'sensor.schlafzimmer_temp':{ name: 'Schlafzimmer Temperatur', state: '18.6', unit: '°C' },
  'sensor.wohnzimmer_leistung': { name: 'Wohnzimmer Leistung',   state: '168', unit: 'W' },
  'binary_sensor.fenster_wohnzimmer': { name: 'Fenster Wohnzimmer', state: 'on' },
  'binary_sensor.fenster_kueche': { name: 'Fenster Küche', state: 'off' },
  'binary_sensor.dachfenster': { name: 'Dachfenster', state: 'off' },                     // #643: the roof window over the studio
  'binary_sensor.fenster_wz_offen': { name: 'Fenster Terrasse offen', state: 'off' },       // #624: one pane, two contacts: it is tilted
  'binary_sensor.fenster_wz_gekippt': { name: 'Fenster Terrasse gekippt', state: 'on' },
  'binary_sensor.tuer_buero': { name: 'Bürotür', state: 'off' },
  'binary_sensor.tuer_wohnzimmer_kueche': { name: 'Tür Wohnzimmer-Küche', state: 'on' },
  'sensor.kinder_temp':     { name: 'Kinderzimmer Temperatur', state: '20.2', unit: '°C' },
  'sensor.gast_temp':       { name: 'Gästezimmer Temperatur',  state: '17.4', unit: '°C' },
  'sensor.studio_temp':     { name: 'Studio Temperatur',       state: '24.6', unit: '°C' },
  'sensor.buero_temp':      { name: 'Büro Temperatur',         state: '23.0', unit: '°C', dc: 'temperature' },
  'camera.garten':           { name: 'Kamera Garten',          state: 'idle' },
  'camera.buero':            { name: 'Kamera Büro',            state: 'idle' },
  'camera.haustuer':         { name: 'Kamera Haustür',         state: 'idle' },   // 🔔 the doorbell (4.22): its camera
  'sensor.auto_ladestand':   { name: 'Auto Ladestand',         state: '64', unit: '%', dc: 'battery' },   // 🚗 the car (4.25, #533): found by its names
  'sensor.auto_reichweite':  { name: 'Auto Reichweite',        state: '312', unit: 'km' },
  'binary_sensor.auto_laedt': { name: 'Auto lädt',             state: 'on', dc: 'battery_charging' },
  'sensor.wallbox_leistung': { name: 'Wallbox Leistung',       state: '3.2', unit: 'kW', dc: 'power' },
  'sensor.auto_voll_um':     { name: 'Auto voll um',           state: new Date(Date.now() + 150 * 60000).toISOString(), dc: 'timestamp' },
  'sensor.zweitwagen_ladestand': { name: 'Zweitwagen Ladestand', state: '82', unit: '%' },   // 🚗 a second car (4.57, #631): ⚙ → „＋ Weiteres Auto“
  'select.evcc_garage_mode': { name: 'Wallbox Modus',          state: 'now', ctl: { options: ['off', 'now', 'minpv', 'pv'] } },   // evcc: ☀ = pv
  'valve.rasen':             { name: 'Rasen',                  state: 'closed' },   // 🌱 the garden (4.25, #533): two zones and the soil
  'switch.bewaesserung_beet': { name: 'Bewässerung Beet',      state: 'off' },
  'switch.steckdose_fernseher': { name: 'Steckdose Fernseher',  state: 'on' },     // 🔌 Stromfresser: the plugs of the energy dashboard's devices
  'switch.steckdose_buero_pc': { name: 'Steckdose Büro-PC',     state: 'on' },
  'sensor.boden_feuchte':    { name: 'Rasen Bodenfeuchte',     state: '34', unit: '%', dc: 'moisture' },
  'event.haustuer_klingel':  { name: 'Haustür Klingel',        state: new Date(Date.now() - 3 * 3600000).toISOString(), dc: 'doorbell' },   // ... it rings: a new time (?klingel=1)
  'binary_sensor.wohnzimmer_bewegung': { name: 'Bewegung Wohnzimmer', state: 'on' },
  'binary_sensor.garten_bewegung': { name: 'Bewegung Garten', state: 'on' },
  'cover.garagentor':        { name: 'Garagentor',             state: 'closed', position: 0 },
  'cover.rollladen_kueche':  { name: 'Rollladen Küche',        state: 'closed', position: 0 },
  'cover.rollladen_schlafzimmer': { name: 'Rollladen Schlafzimmer', state: 'open', position: 40 },
  'cover.rollladen_gaube':   { name: 'Rollladen Gaube',        state: 'open', position: 100 },
  'light.garage':            { name: 'Garage Licht',           state: 'off' },
  'script.filmabend':        { name: 'Filmabend',              state: 'off' },
  // 4.5 (#483): more for the page ▶ Abläufe: a morning script, the night scene that "Gute Nacht" starts, automations to switch, the front door lock
  'script.guten_morgen':     { name: 'Guten Morgen',           state: 'off' },
  'scene.gute_nacht':        { name: 'Gute Nacht',             state: new Date(Date.now() - 20 * 3600000).toISOString() },
  'automation.flurlicht_bewegung': { cid: '1700000000101', name: 'Flurlicht bei Bewegung', state: 'on', at: Math.round(Date.now() / 1000) - 12 * 60, run: 1 },
  'automation.rollladen_abends': { cid: '1700000000102', name: 'Rollläden bei Sonnenuntergang', state: 'on', at: Math.round(Date.now() / 1000) - 15 * 3600 },
  'automation.urlaub_licht': { cid: '1700000000103', name: 'Urlaub: Licht zufällig',  state: 'off', at: Math.round(Date.now() / 1000) - 21 * 86400 },
  'automation.heizung_morgens': { cid: '1700000000104', name: 'Heizung morgens hoch', state: 'on', at: Math.round(Date.now() / 1000) - 2 * 3600 },
  'lock.haustuer':           { name: 'Haustür',                state: 'unlocked' },
  'water_heater.warmwasser': { name: 'Warmwasser (Wärmepumpe)', state: 'heat_pump', ct: 48, tt: 50 },   // the page 🌡 Klima: in no room
  'sensor.bad_feuchte':      { name: 'Bad Luftfeuchte',        state: '64', unit: '%' },
  'sensor.wohnzimmer_co2':   { name: 'Wohnzimmer CO₂',         state: '920', unit: 'ppm', dc: 'carbon_dioxide' },
  'sensor.schlafzimmer_co2': { name: 'Schlafzimmer CO₂',       state: '1350', unit: 'ppm', dc: 'carbon_dioxide' },
  'sensor.kinder_co2':       { name: 'Kinderzimmer CO₂',       state: '640', unit: 'ppm', dc: 'carbon_dioxide' },
  'sensor.wasserzaehler':    { name: 'Wasserzähler',           state: '1234.6', unit: 'm³', dc: 'water' },
  'sensor.gaszaehler':       { name: 'Gaszähler',              state: '845.2', unit: 'm³', dc: 'gas' },
  'sensor.waermemenge':      { name: 'Wärmemengenzähler',      state: '5321', unit: 'kWh', dc: 'energy' },
  'sensor.wasser_garten':    { name: 'Wasserzähler Garten',    state: '87.3', unit: 'm³', dc: 'water' },
  // the total counters of the energy dashboard (⚡ Rechnung showed only their ids and "–" without them)
  'sensor.netz_bezug_kwh':        { name: 'Netz Bezug gesamt',        state: '18342.7', unit: 'kWh', dc: 'energy' },
  'sensor.netz_einspeisung_kwh':  { name: 'Netz Einspeisung gesamt',  state: '6120.4', unit: 'kWh', dc: 'energy' },
  'sensor.pv_ertrag_kwh':         { name: 'PV Ertrag gesamt',         state: '21456.9', unit: 'kWh', dc: 'energy' },
  'sensor.batterie_geladen_kwh':  { name: 'Batterie geladen gesamt',  state: '4210.3', unit: 'kWh', dc: 'energy' },
  'sensor.batterie_entladen_kwh': { name: 'Batterie entladen gesamt', state: '3987.1', unit: 'kWh', dc: 'energy' },
  'sensor.pv_dach':          { name: 'PV Dach',                state: '4100', unit: 'W', dc: 'power' },
  'light.nachbar_wohnen':    { name: 'Nachbar Wohnen Licht',   state: 'on', rgb: [255, 200, 140] },
  // the weather in the sky (#419); ?weather=rainy (snowy, cloudy, pouring ...) shows another one, ?wind=50 its wind in km/h. No sun.sun: the demo's sky follows the clock (#418)
  'weather.zuhause':         { name: 'Zuhause', state: new URLSearchParams(location.search).get('weather') || 'partlycloudy', wx: { t: 14, tu: '°C', w: +(new URLSearchParams(location.search).get('wind') || 12), wu: 'km/h' } },
  'zone.home':               { name: 'Zuhause', state: '2', geo: { lat: 50.6, lon: 9.7 } },   // where the demo house is (Fulda): the moon's place in the sky (moon.js)
  // the batteries of the sensors' devices (#376: "Geräte" → "Batterie"); the kitchen window contact and the basement sensor are nearly empty
  'sensor.fenster_wohnzimmer_batterie': { name: 'Fenster Wohnzimmer Batterie', state: '84', unit: '%', dc: 'battery' },
  'sensor.fenster_kueche_batterie':     { name: 'Fenster Küche Batterie',      state: '12', unit: '%', dc: 'battery' },
  'sensor.tuer_buero_batterie':         { name: 'Bürotür Batterie',            state: '63', unit: '%', dc: 'battery' },
  'sensor.tuer_wz_kueche_batterie':     { name: 'Tür Wohnzimmer-Küche Batterie', state: '91', unit: '%', dc: 'battery' },
  'sensor.buero_praesenz_batterie':     { name: 'Büro Anwesenheit Batterie',   state: '47', unit: '%', dc: 'battery' },
  'sensor.bad_feuchte_batterie':        { name: 'Bad Luftfeuchte Batterie',    state: '35', unit: '%', dc: 'battery' },
  'sensor.keller_feuchte_batterie':     { name: 'Keller Luftfeuchte Batterie', state: '8', unit: '%', dc: 'battery' },
};
// the sun makes nothing at night (4.21.3: "☀ 3,2 kW" at 23 o'clock looked wrong): the solar power of the demo follows the sun of its
// sky (the clock, or ?skytime=21:30 like the sky), full from 25° up; the battery then gives what the house needs, the grid stays 450 W
(function sunPower() {
  const at = skyTimeOf(new URLSearchParams(globalThis.location?.search || '').get('skytime'), new Date()) || new Date();
  const sin = (deg) => Math.sin((Math.max(0, deg) * Math.PI) / 180), k = Math.min(1, sin(approxSun(at).elev) / sin(25));
  const set = (id, w) => { entities[id].state = String(Math.round(w)); };
  if (k >= 0.999) return;                                            // the made-up numbers of a sunny day as they are
  entities['sensor.pv_leistung'].state = String(Math.round(32 * k) / 10);   // kW
  set('sensor.pv_string1', 1100 * k); set('sensor.pv_string2', 1050 * k); set('sensor.pv_string3', 1050 * k); set('sensor.pv_dach', 4100 * k);
  const bat = k >= 0.35 ? 600 : -650, load = 1100 + 1950 * k;          // the house: 3,05 kW in the sun, 1,1 kW at night (heat pump, fridge)
  set('sensor.batterie_leistung', bat); set('sensor.netz_leistung', load - Math.round(32 * k) * 100 + bat);
})();
// api/batteries: the battery entity of each sensor's device, as the add-on reads it from Home Assistant's registries
const batteryOf = {
  'binary_sensor.fenster_wohnzimmer': 'sensor.fenster_wohnzimmer_batterie', 'binary_sensor.fenster_kueche': 'sensor.fenster_kueche_batterie',
  'binary_sensor.tuer_buero': 'sensor.tuer_buero_batterie', 'binary_sensor.tuer_wohnzimmer_kueche': 'sensor.tuer_wz_kueche_batterie',
  'binary_sensor.buero_praesenz': 'sensor.buero_praesenz_batterie', 'sensor.bad_feuchte': 'sensor.bad_feuchte_batterie',
  'sensor.keller_feuchte': 'sensor.keller_feuchte_batterie',
};

/* Security (🛡️ Sicherheit): two recorded days, yesterday and today until now. Every day the same story in the demo house: up in the
 * morning, Anna leaves by car, a window is aired, Max comes home, the living room evening, lights out. Lines as in the add-on's files
 * (timeline.py): first a snapshot of every state, then one line per change. */
const isoDay = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
function recordedDay(iso) {
  const [y, m, d] = iso.split('-').map(Number), start = new Date(y, m - 1, d).getTime() / 1000, end = new Date(y, m - 1, d + 1).getTime() / 1000;
  const off = { state: 'off' }, at = (hh, mm) => start + hh * 3600 + mm * 60;
  const snap = Object.fromEntries(['light.wohnzimmer', 'light.stehlampe', 'light.kueche', 'light.schlafzimmer', 'light.bad', 'light.buero',
    'light.shapes_wz', 'light.tv_led', 'light.sofa_led', 'light.voute_bett', 'light.voute_fenster', 'light.garage', 'binary_sensor.fenster_wohnzimmer',
    'binary_sensor.fenster_kueche', 'binary_sensor.tuer_buero', 'binary_sensor.tuer_wohnzimmer_kueche', 'binary_sensor.buero_praesenz'].map((e) => [e, off]));
  Object.assign(snap, { 'person.anna': { state: 'home' }, 'person.max': { state: 'not_home' }, 'cover.garagentor': { state: 'closed', position: 0 } });
  const ev = [[6, 40, 'light.bad', { state: 'on' }], [6, 55, 'light.kueche', { state: 'on' }], [7, 20, 'light.bad', off], [7, 35, 'light.kueche', off],
    [7, 45, 'cover.garagentor', { state: 'open', position: 100 }], [7, 46, 'person.anna', { state: 'not_home' }], [7, 52, 'cover.garagentor', { state: 'closed', position: 0 }],
    [11, 5, 'binary_sensor.fenster_kueche', { state: 'on' }], [11, 40, 'binary_sensor.fenster_kueche', off], [17, 10, 'cover.garagentor', { state: 'open', position: 100 }],
    [17, 11, 'person.max', { state: 'home' }], [17, 14, 'cover.garagentor', { state: 'closed', position: 0 }], [17, 20, 'light.kueche', { state: 'on' }],
    [17, 45, 'binary_sensor.fenster_wohnzimmer', { state: 'on' }], [18, 30, 'light.wohnzimmer', { state: 'on', brightness: 70, rgb: [255, 140, 110] }],
    [18, 31, 'light.stehlampe', { state: 'on' }], [18, 50, 'person.anna', { state: 'home' }], [19, 5, 'light.tv_led', { state: 'on', rgb: [255, 60, 160] }],
    [19, 6, 'light.shapes_wz', { state: 'on', rgb: [120, 90, 255] }], [19, 30, 'light.buero', { state: 'on', rgb: [255, 226, 110] }],
    [19, 31, 'binary_sensor.buero_praesenz', { state: 'on' }], [19, 40, 'light.kueche', off], [21, 50, 'light.voute_bett', { state: 'on', rgb: [190, 80, 255] }],
    [22, 30, 'light.wohnzimmer', off], [22, 31, 'light.stehlampe', off], [22, 32, 'light.tv_led', off], [22, 33, 'light.shapes_wz', off], [23, 10, 'light.voute_bett', off]];
  const now = Date.now() / 1000;
  const lines = [{ t: start + 1, snap }, ...ev.map(([hh, mm, e, s]) => ({ t: at(hh, mm), e, s })).filter((l) => l.t <= now)];
  return { day: iso, start, end, now, lines };
}
const recordedDays = () => { const d = new Date(); const today = isoDay(d); d.setDate(d.getDate() - 1); return [today, isoDay(d)]; };
/* 📜 Protokoll (devlog.py): the made-up day of 🛡 Sicherheit as the events of api/log, each with who it was, and the add-on's commands
 * (the window rule, the schedule, a routine, a button of a page; one Home Assistant did not take, a motion sensor that stopped reporting) */
const LOG_WHO = { 'light.bad': { k: 'dev' }, 'light.kueche': { k: 'user', n: 'Anna' }, 'cover.garagentor': { k: 'auto', n: 'Garage mit dem Auto' },
  'binary_sensor.fenster_kueche': { k: 'dev' }, 'binary_sensor.fenster_wohnzimmer': { k: 'dev' }, 'light.wohnzimmer': { k: 'auto', n: 'Licht am Abend' },
  'light.stehlampe': { k: 'addon', src: 'flow', n: 'Flurlicht nachts', ago: 1 }, 'light.tv_led': { k: 'addon', src: 'page', n: 'Anna', ago: 1 },
  'light.shapes_wz': { k: 'addon', src: 'scene', n: 'Gemütlich', ago: 2 }, 'light.buero': { k: 'user', n: 'Max' }, 'binary_sensor.buero_praesenz': { k: 'dev' },
  'light.voute_bett': { k: 'dev' }, 'person.anna': { k: 'dev' }, 'person.max': { k: 'dev' } };
const shownOf = (x) => Object.fromEntries(['state', 'brightness', 'position', 'tt'].filter((k) => x && x[k] != null).map((k) => [k, x[k]]));
function logDay(iso) {
  const r = recordedDay(iso), cur = { ...r.lines[0].snap }, at = (hh, mm, ss = 0) => r.start + hh * 3600 + mm * 60 + ss, out = [];
  r.lines.slice(1).forEach((l) => {
    const a = cur[l.e]; cur[l.e] = l.s;
    out.push({ t: l.t, k: 's', e: l.e, a: a ? shownOf(a) : null, b: shownOf(l.s), w: LOG_WHO[l.e] || { k: 'dev' } });
  });
  const cmd = (t, src, n, e, sv, v, ok = true, err = null, u = null) => ({ t, k: 'c', src, n, e, sv, v, ok, err, u });
  out.push(cmd(at(6, 0), 'heat', 'schedule', ['climate.wohnzimmer'], 'climate.set_temperature', { temperature: 21 }),
    { t: at(6, 0, 38), k: 's', e: 'climate.wohnzimmer', a: { state: 'heat', tt: 17 }, b: { state: 'heat', tt: 21 }, w: { k: 'addon', src: 'heat', n: 'schedule', ago: 38 } },
    cmd(at(18, 30, 1), 'page', null, ['light.tv_led'], 'light.turn_on', { brightness_pct: 40 }, true, null, 'Anna'),
    cmd(at(18, 31), 'flow', 'Flurlicht nachts', ['light.stehlampe'], 'light.turn_on', { brightness_pct: 20 }),
    cmd(at(19, 6), 'scene', 'Gemütlich', ['light.shapes_wz', 'light.tv_led'], 'scene.apply', {}, true, null, 'Anna'),
    cmd(at(19, 15), 'flow', 'Rollläden am Abend', ['cover.wohnzimmer'], 'cover.close_cover', {}, false, '500 Gerät nicht verfügbar'),
    { t: at(19, 20), k: 's', e: 'binary_sensor.wohnzimmer_bewegung', a: { state: 'off' }, b: { state: 'unavailable' }, w: { k: 'off' } },
    cmd(at(17, 47), 'heat', 'window', ['climate.wohnzimmer'], 'climate.set_hvac_mode', { hvac_mode: 'off' }),
    { t: at(17, 47, 12), k: 's', e: 'climate.wohnzimmer', a: { state: 'heat', tt: 21 }, b: { state: 'off', tt: 21 }, w: { k: 'addon', src: 'heat', n: 'window', ago: 12 } },
    { t: at(14, 57), k: 'x', err: "WSServerHandshakeError: 502, message='Invalid response status'" });
  return out.filter((x) => x.t <= r.now).sort((a, b) => a.t - b.t);
}
function logAnswer(q) {
  const days = recordedDays(), want = q.get('day') || days[0], n = Math.max(1, Math.min(31, Number(q.get('days')) || 1));
  const pick = days.filter((d) => d <= want && (n > 1 || d === want)).slice(0, n).reverse();
  return { days: days.map((day) => ({ day, size: 40000 })), day: want, n, from: pick[0] || want, events: pick.flatMap(logDay), on: true, keepDays: 7, recording: true, ha: true,
    now: Date.now() / 1000, version: demoVersion() };
}

/* 🚆 the card "Zug" (#550): made-up departures of Fulda towards Frankfurt from the moment the demo opened, every 8 to 12 minutes for four
 * hours; "mein Zug" leaves about a quarter of an hour after opening, 4 minutes late and from another platform */
const DEMO_TRAIN = (() => {
  const d = new Date(), start = Math.ceil((d.getHours() * 60 + d.getMinutes()) / 5) * 5, hm = (m) => `${String(Math.floor((m % 1440) / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  const kinds = [['RB 15', 'Gelnhausen', '2'], ['RE 50', 'Frankfurt (Main) Hbf', '3'], ['ICE 1576', 'Frankfurt (Main) Hbf', '1'], ['RE 4711', 'Frankfurt (Main) Hbf', '3']];
  const rows = [];
  for (let m = start + 3, i = 0; m < start + 240; m += [8, 12, 10][i % 3], i++) {
    const [train, dest, platform] = kinds[i % kinds.length];
    rows.push({ at: hm(m), delay: i === 1 ? 4 : i === 3 ? 8 : 0, platform: i === 1 ? '4' : platform, planned: platform, train, dest,
      cancelled: i === 2, notes: i === 1 ? ['Verspätung eines vorausfahrenden Zuges'] : i === 2 ? ['Fahrt fällt aus'] : [], via: ['Hanau Hbf'] });
  }
  return { rows, mine: rows[1].at };
})();
let settings = {
  language: 'auto', theme: 'dark', symbols: 'emoji', units: 'metric', grid: 0.25, wallHeight: 2.6, wallThickness: 0.2,
  shadows: true, autosaveSeconds: 1.5, lowWalls: false, labelMode: 'important', belowMode: 'dim', cameraImages: true,
  houseFloors: 'stacked',                                  // the owner, 2026-11-03: a real house, the floors on top of each other, no gap
  cutaway: false, seeThrough: true,                         // 4.54: walls facing the camera turn see-through instead of sinking (the owner: "sieht geiler aus")
  windowFrames: 'anthracite',                               // 3.99: the demo shows the dark window frames (#428)
  facade: 'plaster',                                        // 4.0: plaster outside, finishes on the walls inside (#448)
  favorites: ['scene.wz_gemuetlich', 'scene.wz_aus', 'light.stehlampe', 'light.kueche'],   // 4.2: favourites and light groups (#471)
  presence: { rule: 'any', ssids: ['Zuhause-5G'] },                                           // who is really at home (#495)
  customTabs: [{ id: 'p_knoepfe', name: 'Knöpfe', icon: '🔘' }],                             // a page of buttons in every look (#495)
  pageLayouts: { p_knoepfe: { cards: [
    { id: 'c_wohnen', type: 'button', entity: 'light.wohnzimmer', name: 'Wohnzimmer', icon: '🛋', onColor: 'lamp', show: ['name', 'state', 'bar'], hold: 'more' },
    { id: 'c_schlafen', type: 'button', entity: 'light.schlafzimmer', name: 'Schlafzimmer', icon: '🛏', show: ['name', 'state', 'since'] },
    { id: 'c_heizung', type: 'button', entity: 'climate.wohnzimmer', name: 'Heizung', icon: '🔥', onColor: 'orange', shape: 'round' },
    { id: 'c_kino', type: 'button', entity: 'scene.wz_gemuetlich', name: 'Kino', icon: '🎬', shape: 'round', onColor: 'purple' },
    { id: 'c_kueche', type: 'button', entity: 'light.kueche', name: 'Küche', icon: '💡', shape: 'pill', width: 2, show: ['name', 'state', 'since'] },
    { id: 'c_tuer', type: 'button', entity: 'lock.haustuer', name: 'Haustür', icon: '🔒', shape: 'pill', width: 2, onColor: 'red', tap: 'more' },
    { id: 'c_nacht', type: 'button', entity: 'scene.gute_nacht', name: 'Gute Nacht', icon: '🌙', shape: 'pill', bsize: 'xl', width: 2, onColor: 'blue' },
    { id: 'c_fernseher', type: 'button', entity: 'media_player.tv', icon: '📺', shape: 'icon' },
    { id: 'c_musik', type: 'button', entity: 'media_player.sonos_wz', icon: '🎵', shape: 'icon', onColor: 'green' },
    { id: 'c_robo', type: 'button', entity: 'vacuum.robo', name: 'Saugroboter', icon: '🏠', bsize: 's', tap: 'more' },
    { id: 'c_lichtknopf', type: 'button', entity: 'light.wohnzimmer_alle', name: 'Alle Lichter', icon: '💡', onColor: 'lamp', tap: 'lights', card: 'c_licht' },   // 4.45: opens the light window (#597)
    { id: 'c_lichter', type: 'lights', name: 'Lichter', width: 2, allOff: true, rows: [{ e: 'light.wohnzimmer_alle', name: 'Wohnzimmer' },
      { e: 'light.kueche', icon: '🍳' }, { e: 'light.schlafzimmer', icon: '🛏' }, { e: 'light.flur_decke', name: 'Flur' }, { e: 'light.terrasse' }, { e: 'light.tv_led', name: 'TV' },
      { e: 'light.voute_bett', more: ['light.voute_fenster'], name: 'Voute', icon: '✨' }] }] },   // 4.47: two lamps in one bar
  today: {                                                                       // the calendar card on ☀ Heute after the weather (#495), the train card (#550)
    order: ['clock', 'weather', 'c_zug', 'c_kalender', 'pinboard', 'agenda', 'waste', 'people', 'house', 'power'],
    cards: [{ id: 'c_licht', type: 'lights', name: 'Lichtsteuerung', allOff: true, popup: true, hook: true,   // 4.45: "💡 n Lichter an" opens it (#597)
      rows: [{ e: 'light.wohnzimmer_alle', name: 'Wohnzimmer' }, { e: 'light.kueche', icon: '🍳' }, { e: 'light.schlafzimmer', icon: '🛏' }, { e: 'light.buero', icon: '🖥' },
        { e: 'light.flur_decke', name: 'Flur' }, { e: 'light.terrasse' }, { e: 'light.tv_led', name: 'TV' },
        { e: 'light.voute_bett', more: ['light.voute_fenster'], name: 'Voute', icon: '✨' }] },          // 4.47: two lamps in one bar
      { id: 'c_zug', type: 'train', name: 'Mein Zug zur Arbeit', width: 2, station: 'Fulda', via: 'Frankfurt (Main) Hbf', mine: DEMO_TRAIN.mine, count: 4, sensor: '' },
      { id: 'c_kalender', type: 'calendar', name: 'Diese Woche', width: 4, days: 7, view: 'week', add: true,
      cals: [{ id: 'calendar.familie', color: 'blue' }, { id: 'calendar.arbeit_anna', color: 'orange' }, { id: 'calendar.schule', color: 'green' }, { id: 'calendar.geburtstage', color: 'red' }] }] } },
  lightGroups: [{ id: 'g_wohnen', name: 'Wohnen', rooms: ['r1', 'r2'] }, { id: 'g_oben', name: 'Oben', rooms: ['q1', 'q2'] }, { id: 'g_keller', name: 'Keller', rooms: ['k1', 'k2', 'k3'] }],
  voice: { engine: 'auto', aliases: [                      // the voice search (#509): code words of the demo
    { say: 'Stube', house: 'main', floor: '', rooms: ['r1'], user: '' }, { say: 'Werkstatt', house: 'main', floor: '', rooms: ['k1'], user: '' },
    { say: 'Schlafräume', house: 'main', floor: '', rooms: ['r4', 'q1', 'q2'], user: '' }, { say: 'beim Nachbarn', house: 'nachbar', floor: '', rooms: [], user: '' }] },
  radioStations: [{ name: 'SWR3', url: 'https://radio.example/swr3.mp3' }, { name: 'Bayern 3', url: 'https://radio.example/bayern3.mp3' },   // 4.8: 🎵 (#490)
    { name: '1LIVE', url: 'https://radio.example/1live.mp3' }, { name: 'Deutschlandfunk', url: 'https://radio.example/dlf.mp3' }, { name: 'Klassik Radio', url: 'https://radio.example/klassik.mp3' }],
  doorbell: { on: true, sound: true, bells: [{ entity: 'event.haustuer_klingel', camera: 'camera.haustuer', open: 'lock.haustuer', name: 'Haustür' }] },   // 🔔 (4.22)
  routines: [], routineLeave: '', routineNight: 'scene.gute_nacht',   // 4.5: ▶ Abläufe shows every scene and script, "Gute Nacht" then starts the night scene (#483)
  sceneBar: { on: true, pages: {}, items: [                 // 4.45: the scene bar over the tab bar (#597)
    { e: 'scene.wz_gemuetlich', name: 'Wohnzimmer gemütlich', icon: '🛋', color: 'amber' }, { e: 'scene.tv_abend', icon: '📺', color: 'purple' },
    { e: 'script.filmabend', icon: '🎬' }, { e: 'script.guten_morgen', icon: '☀️', color: 'orange' }, { e: 'scene.wz_aus', name: 'Wohnzimmer aus', icon: '🌙' },
    { e: 'scene.gute_nacht', icon: '🛏', color: 'blue' }] },
};
// 4.5 (#483): the page 👨‍👩‍👧 Familie: the people as the add-on finds them (since when, the phone's battery; no pictures: the letters) and the pinboard
// a time of today, or of yesterday while it has not come yet (4.21.3: at night the demo said "seit 11:02" and pinned a note at 11:48)
const todayAt = (h, m) => { const d = new Date(); d.setHours(h, m, 0, 0); if (d > new Date()) d.setDate(d.getDate() - 1); return d.toISOString(); };
const family = () => ({ people: [
  { id: 'person.anna', name: 'Anna', state: entities['person.anna'].state, since: todayAt(11, 2), picture: false, battery: 78, charging: false,
    sources: [src('gps', 'device_tracker.anna_handy', 11, 2), src('room', 'sensor.anna_handy_area', 11, 40), src('ssid', 'sensor.anna_handy_wifi_connection', 11, 2), src('wifi', 'device_tracker.anna_fritz', 11, 1)] },
  { id: 'person.max', name: 'Max', state: entities['person.max'].state, since: todayAt(8, 10), picture: false, battery: 45, charging: false,
    sources: [src('gps', 'device_tracker.max_handy', 8, 10), src('wifi', 'device_tracker.max_fritz', 8, 8)] },
  { id: 'person.lena', name: 'Lena', state: entities['person.lena'].state, since: todayAt(7, 45), picture: false, battery: 18, charging: false,
    sources: [src('gps', 'device_tracker.lena_handy', 7, 45), src('wifi', 'device_tracker.lena_fritz', 7, 41)] },
] });
/** a source of a person (#495: pages.py person_sources) with its state now */
function src(kind, entity, h, m) { return { kind, entity, state: entities[entity]?.state ?? '', since: todayAt(h, m) }; }
const pinboard = [
  { id: 'a1b2c3d4e5f60001', text: 'Bin um 6 da 🚗', by: 'Max', at: todayAt(11, 48), color: 'yellow' },
  { id: 'a1b2c3d4e5f60002', text: 'Katze füttern! 🐱', by: 'Anna', at: todayAt(8, 10), color: 'green' },
  { id: 'a1b2c3d4e5f60003', text: 'Lena: Training fällt Do aus', by: 'Anna', at: new Date(Date.now() - 26 * 3600000).toISOString(), color: 'blue' },
];

const notify = { on: false, kinds: ['alarm', 'smoke', 'gas', 'co', 'water'], via: 'whatsapp', phone: '', services: [], entities: [], tgMode: 'user', tgUsers: [], clear: false, apikey: '', tgkey: '',
  bottoken: '', botChats: [], plan: true, camera: true };   // api/notify in the demo (📸 the own Telegram bot: 5.16.0)
let fullCode = '1234';
// 🧺 Haushalt (#490): the washing machine runs (started 48 minutes ago, 42 to go), the dryer ran yesterday, the dishwasher is done
const t0 = Date.now(), hhAck = {}, hhTell = {}, gardenTimers = {}, gardenOff = {};
const shopping = [{ uid: 'a1', summary: 'Milch', done: false }, { uid: 'a2', summary: 'Brot', done: false }, { uid: 'a3', summary: 'Kaffee', done: true },
  { uid: 'a4', summary: 'Katzenfutter', done: false }];
function demoAppliances() {
  const iso = (ms) => new Date(ms).toISOString(), y = new Date(t0); y.setDate(y.getDate() - 1); y.setHours(19, 40, 0, 0);
  const dishEnd = t0 - 40 * 60000, washEnd = t0 + 42 * 60000;
  return [
    Date.now() < washEnd ? { kind: 'washer', phase: 'running', since: iso(t0 - 48 * 60000), endsAt: iso(washEnd), progress: null, program: 'Baumwolle 40°', state: 'run', power: 412 }
      : { kind: 'washer', phase: hhAck.washer > washEnd ? 'off' : 'done', since: iso(washEnd), endsAt: null, progress: null, program: 'Baumwolle 40°', state: 'finished', power: 1 },
    { kind: 'dryer', phase: 'off', since: iso(y.getTime()), endsAt: null, progress: null, program: null, state: null, power: 1 },
    { kind: 'dishwasher', phase: hhAck.dishwasher > dishEnd ? 'off' : 'done', since: iso(dishEnd), endsAt: null, progress: null, program: null, state: null, power: 1 },
  ];
}                                  // the code that ends a kept full screen (#487), kept only in this tab
// the holiday alarm (#456) in the demo: set up with the code 1234; armed for 25 s, a "burglar" opens the office door (the whole flow can be seen)
const guard = { cfg: { sensors: ['binary_sensor.tuer_buero', 'binary_sensor.fenster_kueche', 'binary_sensor.fenster_wohnzimmer'], offline: true, delay: 20, actions: [],
  notify: true, report: true, code: '1234' }, st: { phase: 'off', since: 0, due: 0, by: '', what: null }, armedAt: 0 };
function guardView() {
  const g = guard, now = Date.now() / 1000;
  if (g.st.phase === 'arming' && now >= g.st.due) { g.st = { ...g.st, phase: 'armed', due: 0 }; g.armedAt = now; }
  if (g.st.phase === 'armed' && g.armedAt && now - g.armedAt >= 25 && g.cfg.sensors.includes('binary_sensor.tuer_buero')) {
    entities['binary_sensor.tuer_buero'].state = 'on';
    g.st = { ...g.st, phase: g.cfg.delay ? 'entry' : 'alarm', due: now + g.cfg.delay, what: { entity: 'binary_sensor.tuer_buero', name: 'Bürotür', why: 'open', at: now } };
  }
  if (g.st.phase === 'entry' && now >= g.st.due) g.st = { ...g.st, phase: 'alarm', due: 0 };
  return { phase: g.st.phase, left: ['arming', 'entry'].includes(g.st.phase) ? Math.max(0, Math.round(g.st.due - now)) : 0, since: g.st.since, by: g.st.by, what: g.st.what };
}
const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });
let demoCards = defaultCards('de');                     // 🖼 Bildkarten fürs Handy (5.33.0): the three a house starts with
/** the demo's entities as Home Assistant's states (for the picture cards: device_class from the unit, the weather's temperature) */
const haLikeStates = () => Object.fromEntries(Object.entries(entities).map(([e, x]) => [e, { entity_id: e, state: x.state, attributes: {
  friendly_name: x.name, unit_of_measurement: x.unit, temperature: x.wx?.t,
  device_class: x.unit === '°C' ? 'temperature' : x.unit === '%' && /feucht|humid/i.test(x.name || '') ? 'humidity' : undefined } }]));
/* ---- the add-on's own heating rules and routines (#546): in the demo the window rule paused the living room (its window is open), the
 * schedule runs there, two own routines; nothing runs by itself here (the add-on does that), a boost or "Trotzdem heizen" shows at once ---- */
const workDay = [[0, 'night'], [360, 'comfort'], [480, 'eco'], [930, 'comfort'], [1350, 'night']], homeDay = [[0, 'night'], [480, 'comfort'], [1350, 'night']];
const rulesDemo = {
  heat: { window: { on: true, delay: 2, doors: true, skip: [] }, away: { on: false, delay: 30, temp: 17 }, night: { on: true, from: '22:30', to: '06:00', temp: 17, rooms: { 'main/r4': 16 } },
    schedule: { on: true, levels: { night: 17, eco: 19, comfort: 21 }, pre: 30, hand: 10, rooms: { 'main/r1': { days: [workDay, workDay, workDay, workDay, workDay, homeDay, homeDay] } } },
    summer: { on: false, above: 18, hours: 6 }, boost: { on: true, minutes: 30, temp: 24 }, holiday: { on: false, temp: 15, until: '', back: '14:00', guard: false },
    warm: { on: true, above: 1, down: 5, skip: [] },                                                            // 🔥 Zu warm
    pause: { on: true, opts: ['30', '45', '60', 'block', 'day'], window: true, warm: false, levels: false },   // ⏸️ Heizplan aussetzen (held on a thermostat)
    sensors: { on: true, every: 10, min: 0.5, map: { 'climate.wohnzimmer': { s: 'sensor.wohnzimmer_temp', way: 'auto' } } } },   // 🌡 Raumfühler (#573)
  flows: [
    { id: 'f_flur', name: 'Flurlicht nachts', on: true, ha: true, lanes: [{ id: 'l1', blocks: [{ k: 'state', ents: ['binary_sensor.wohnzimmer_bewegung'], to: 'on' }, { k: 'if_sun', is: 'dark' },
      { k: 'switch', ents: ['light.stehlampe'], same: false, do: 'on', pct: 20 }, { k: 'wait', s: 120 }, { k: 'switch', ents: ['light.stehlampe'], same: false, do: 'off' }] }] },
    { id: 'f_abend', name: 'Rollläden am Abend', on: true, ha: false, lanes: [{ id: 'l1', blocks: [{ k: 'sun', ev: 'set', off: 0 }, { k: 'cover', ents: ['cover.wohnzimmer'], same: false, do: 'close' }] }] },
    { id: 'f_morgen', name: 'Rollläden am Morgen', on: true, ha: false, lanes: [                       // 📅 an besonderen Tagen nur halb hoch
      { id: 'l1', blocks: [{ k: 'time', at: '07:00', days: [] }, { k: 'if_special', is: 'no', days: ['d_xmas', 'd_ft'] }, { k: 'cover', ents: ['cover.wohnzimmer', 'cover.rollladen_schlafzimmer'], same: false, do: 'open' }] },
      { id: 'l2', blocks: [{ k: 'time', at: '07:00', days: [] }, { k: 'if_special', is: 'yes', days: ['d_xmas', 'd_ft'] }, { k: 'cover', ents: ['cover.wohnzimmer', 'cover.rollladen_schlafzimmer'], same: false, do: 'pos', v: 50 }] }] },
    { id: 'f_kino', name: 'Kinoabend', on: true, ha: true, lanes: [{ id: 'l1', blocks: [{ k: 'button' }, { k: 'switch', ents: ['light.wohnzimmer'], same: false, do: 'off' },
      { k: 'cover', ents: ['cover.wohnzimmer'], same: false, do: 'close' }, { k: 'switch', ents: ['light.tv_led'], same: false, do: 'on', pct: 40 }] }] },
  ],
  days: [{ id: 'd_ft', kind: 'holidays', name: '', icon: '🎉', region: 'BW' }, { id: 'd_xmas', kind: 'date', name: 'Heiligabend', icon: '🎄', md: '12-24' },   // 📅 Besondere Tage
    { id: 'd_hw', kind: 'date', name: 'Halloween', icon: '🎃', md: '10-31' }],
  boost: {}, skip: {}, pause: {}, log: [],
};
const nowS = () => Math.round(Date.now() / 1000);
(() => {                                               // what happened today, as the add-on would have written it
  const t0 = nowS();
  rulesDemo.log = [
    { t: t0 - 7 * 3600, src: 'heat', ent: 'climate.wohnzimmer', act: 'temp', v: 21, why: 'schedule', room: 'main/r1' },
    { t: t0 - 19 * 60, src: 'flow', id: 'f_flur', name: 'Flurlicht nachts', lane: 'l1', act: 'start', ent: 'binary_sensor.wohnzimmer_bewegung' },
    { t: t0 - 19 * 60, src: 'flow', id: 'f_flur', name: 'Flurlicht nachts', lane: 'l1', act: 'switch', ent: 'light.stehlampe', do: 'turn_on', v: 20 },
    { t: t0 - 17 * 60, src: 'flow', id: 'f_flur', name: 'Flurlicht nachts', lane: 'l1', act: 'switch', ent: 'light.stehlampe', do: 'turn_off', v: null },
    { t: t0 - 3 * 60, src: 'heat', ent: 'climate.wohnzimmer', act: 'off', v: 'off', why: 'window', room: 'main/r1' },
  ];
})();
const pausedSince = nowS() - 3 * 60;
function rulesStatus() {
  const t = nowS(), open = entities['binary_sensor.fenster_wohnzimmer']?.state === 'on', h = rulesDemo.heat;
  const rooms = {};
  const boost = rulesDemo.boost['main/r1'] > t;
  const paused = h.pause?.on && rulesDemo.pause['main/r1'] > t;                                               // ⏸️ held on the thermostat
  const room = Number(entities['sensor.wohnzimmer_temp']?.state), w = h.warm || {};
  const hot = w.on && !(w.skip || []).includes('main/r1') && room >= 21 + (w.above || 1) && (!paused || h.pause.warm);   // 🔥 too warm: after window and boost
  const wz = h.window.on && open && !rulesDemo.skip['main/r1'] && (!paused || h.pause.window) ? 'window' : boost ? 'boost' : hot ? 'warm' : paused ? 'pause'
    : h.schedule.on ? 'schedule' : null;
  rooms['main/r1'] = { why: wz, temp: wz === 'schedule' || wz === 'warm' ? 21 : null, level: wz === 'schedule' || wz === 'warm' ? 'comfort' : null, since: wz === 'window' ? pausedSince : null,
    until: wz === 'boost' ? rulesDemo.boost['main/r1'] : null, back: wz === 'window' || wz === 'boost' ? 22 : wz === 'warm' ? 21 : null, open: open ? ['binary_sensor.fenster_wohnzimmer'] : [],
    waiting: false, skip: !!rulesDemo.skip['main/r1'], climates: ['climate.wohnzimmer'], warm: wz === 'warm' ? { wish: 21, room, to: 21 - (w.down || 5) } : null,
    pause: paused ? rulesDemo.pause['main/r1'] : null };
  rooms['main/r5'] = { why: null, temp: null, level: null, open: [], waiting: false, skip: false, climates: ['climate.klima_buero'] };   // an air conditioner: only the window rule
  const lanes = {};
  rulesDemo.flows.filter((f) => !f.ha).forEach((f) => f.lanes.forEach((l) => { lanes[`${f.id}/${l.id}`] = { running: false, wait: null, until: null, passed: {}, stop: null, end: null, t0: null, test: false }; }));
  if (!rulesDemo.flows.find((f) => f.id === 'f_flur')?.ha) lanes['f_flur/l1'] = { running: false, wait: null, until: null, passed: { 0: t - 19 * 60, 1: t - 19 * 60, 2: t - 19 * 60, 3: t - 17 * 60, 4: t - 17 * 60 }, stop: null, end: t - 17 * 60, t0: t - 19 * 60, test: false };
  return { rooms, lanes, ...sensorsDemo() };
}
/* 🌡 Raumfühler (#573): what the add-on would do. The living room's thermostat measures 24,6° at the radiator and has an offset (Zigbee2MQTT):
 * the offset follows its sensor at once (the add-on: at most every 10 minutes), the thermostat then reports the room's temperature; the air
 * conditioner of the office has none, its target would be moved. */
const DEMO_CAL = { 'climate.wohnzimmer': 'number.heizung_wohnzimmer_local_temperature_calibration' };
const DEMO_RAW = { 'climate.wohnzimmer': 24.6 };
const DEMO_PLAT = { 'climate.wohnzimmer': 'mqtt', 'climate.klima_buero': 'tuya' };
const r1 = (v) => Math.round(v * 10) / 10;
function sensorsDemo() {
  const c = rulesDemo.heat.sensors || {}, out = {}, map = c.on === false ? {} : c.map || {};
  Object.entries(DEMO_CAL).forEach(([e, cal]) => {
    if (!map[e] || (map[e].way !== 'auto' && map[e].way !== 'cal')) { entities[cal].state = '0'; entities[e].ct = DEMO_RAW[e]; }   // taken away: as before
  });
  Object.entries(map).forEach(([e, x]) => {
    const th = entities[e], s = entities[x.s];
    if (!th) return;
    const v = s && Number.isFinite(parseFloat(s.state)) ? parseFloat(s.state) : null, cal = DEMO_CAL[e];
    const way = x.way === 'auto' ? (cal ? 'cal' : 'shift') : x.way === 'cal' && !cal ? 'show' : x.way;
    const st = out[e] = { s: x.s, v, meas: th.ct ?? null, way, lost: v === null, ...(x.way === 'cal' && !cal ? { nocal: true } : {}) };
    if (way === 'cal') {
      const off = v === null ? parseFloat(entities[cal].state) : r1(v - DEMO_RAW[e]);
      entities[cal].state = String(off); th.ct = r1(DEMO_RAW[e] + off);
      Object.assign(st, { kind: 'off', ent: cal, name: entities[cal].name, off, raw: DEMO_RAW[e], want: off, meas: th.ct, wait: false, edge: false });
    }
    if (way === 'shift') Object.assign(st, { wish: th.tt, set: th.tt, want: v === null ? th.tt : Math.round((th.tt + Math.max(-8, Math.min(8, th.ct - v))) * 2) / 2, wait: false });
  });
  return { sensors: out, cal: DEMO_CAL, plat: DEMO_PLAT };
}
/* #548: a routine with ha: true is an automation of Home Assistant; here the demo makes the automation's entity (automation.<name>, cid
 * fp3d_<routine>_<lane>) as Home Assistant would, and deletes it with the routine */
const slug = (x) => x.toLowerCase().replace(/[äöüß]/g, (c) => ({ ä: 'ae', ö: 'oe', ü: 'ue', ß: 'ss' }[c])).replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'ablauf';
function haSyncDemo() {
  const want = {}, out = {};
  rulesDemo.flows.filter((f) => f.ha).forEach((f) => {
    out[f.id] = { ok: true, ids: [], problems: [] };
    f.lanes.forEach((l, n) => {
      const cid = `fp3d_${f.id.slice(2)}_${l.id}`, name = f.lanes.length > 1 ? `${f.name} · ${n + 1}` : f.name;
      want[cid] = { name, on: f.on };
      out[f.id].ids.push(cid);
    });
  });
  Object.keys(entities).filter((e) => /^fp3d_/.test(entities[e].cid || '') && !want[entities[e].cid]).forEach((e) => { delete entities[e]; });
  Object.entries(want).forEach(([cid, w]) => {
    const e = Object.keys(entities).find((x) => entities[x].cid === cid) || `automation.${slug(w.name)}`;
    entities[e] = { ...(entities[e] || { at: null, run: 0 }), name: w.name, state: w.on ? 'on' : 'off', cid };
  });
  return out;
}
haSyncDemo();                                          // the demo starts with two routines in Home Assistant
/* #549: the scenes of Home Assistant's editor (scenes.yaml): one made in the dashboard (fp3d_…), one made in Home Assistant (a copy can be
 * edited); the editor's model as scenes.py keeps it */
const demoScenes = {
  fp3d_stvabend: { name: 'TV-Abend', ents: { 'light.tv_led': { on: true, pct: 35, rgb: [170, 80, 255], fx: 'Kino' }, 'light.wohnzimmer': { on: false }, 'light.stehlampe': { on: true, pct: 25, kelvin: 2700 } } },
  1700000000001: { name: 'Wohnzimmer Gemütlich', ents: { 'light.wohnzimmer': { on: true, pct: 40, kelvin: 2700 }, 'light.stehlampe': { on: true, pct: 60, kelvin: 2700 }, 'light.tv_led': { on: true, pct: 30, rgb: [255, 130, 20] } } },
};
entities['scene.tv_abend'] = { name: 'TV-Abend', state: new Date(Date.now() - 3 * 86400000).toISOString(), cid: 'fp3d_stvabend', members: Object.keys(demoScenes.fp3d_stvabend.ents) };
Object.assign(entities['scene.wz_gemuetlich'], { cid: '1700000000001', members: Object.keys(demoScenes[1700000000001].ents) });
const kelvinRgbDemo = (k) => [255, Math.round(170 + 75 * Math.max(0, Math.min(1, (k - 2000) / 4500))), Math.round(80 + 175 * Math.max(0, Math.min(1, (k - 2000) / 4500)))];
const demoBackups = {};                                 // #564: what was deleted, for "↶ Wiederherstellen" ({ 'scene/<id>' | 'automation/<id>': { … } })
function sceneShow(m) {                                 // ▶ Ausprobieren and ▶ of a scene: the lights take it at once
  Object.entries(m.ents).forEach(([e, x]) => {
    const d = entities[e]; if (!d) return;
    d.state = e.startsWith('cover.') ? (x.on ? 'open' : 'closed') : x.on ? 'on' : 'off';
    if (x.pct != null) d.brightness = x.pct;
    if (x.rgb) { d.rgb = x.rgb; d.kel = null; }
    if (x.kelvin) { d.rgb = kelvinRgbDemo(x.kelvin); d.kel = x.kelvin; }
    if (x.fx) d.fxc = x.fx;
    if (x.pos != null) d.position = x.pos;
  });
}
entities['automation.flurlicht_nachts'].at = nowS() - 17 * 60;
/* 📡 Funk-Karte (5.17.0): the radio signal of some devices, as Home Assistant's registries would give them (renames.signal_of): Zigbee
 * lights and contacts with their linkquality (LQI), two WiFi devices in dBm; the bath is far from the router (weak), one is switched off */
// 📡 three of the plan switched off, like Zigbee2MQTT ships them (5.28.2)
const signalDemo = { of: {}, off: ['sensor.keller_linkquality', 'sensor.keller_feuchte_linkquality', 'sensor.kueche_temp_linkquality', 'sensor.rauchmelder_flur_linkquality'],
  offOf: { 'light.keller': 'sensor.keller_linkquality', 'sensor.keller_feuchte': 'sensor.keller_feuchte_linkquality', 'sensor.kueche_temp': 'sensor.kueche_temp_linkquality' },
  matter: 'ok', links: {   // 📡 Matter (5.28.3): two sensors upstairs over Thread, from Home Assistant's Matter map (no entity for their reception)
    'sensor.kinder_temp': { q: 'mid', strength: 'medium', network: 'thread', rssi: -74, lqi: 2 },
    'sensor.studio_temp': { q: 'bad', strength: 'weak', network: 'thread', rssi: -89, lqi: 1 } } };
/** 📡 "Alle einschalten" (5.28.2) in the demo: the add-on would ask Home Assistant; here they report at once */
function signalsOnDemo(list) {
  const on = (Array.isArray(list) ? list : []).filter((sig) => signalDemo.off.includes(sig));
  on.forEach((sig, i) => {
    const e = Object.keys(signalDemo.offOf).find((k) => signalDemo.offOf[k] === sig);
    entities[sig] = { name: `${sig.split('.')[1].replace(/_/g, ' ')}`, state: String([96, 44, 150][i % 3]), unit: 'lqi' };
    if (e) { signalDemo.of[e] = sig; delete signalDemo.offOf[e]; }
  });
  signalDemo.off = signalDemo.off.filter((sig) => !on.includes(sig));
  return { on, failed: [] };
}
[['light.wohnzimmer', 168], ['light.stehlampe', 142], ['light.kueche', 74], ['light.schlafzimmer', 121], ['light.bad', 31], ['light.buero', 96],
  ['binary_sensor.fenster_wohnzimmer', 118], ['binary_sensor.fenster_kueche', 58], ['sensor.bad_feuchte', 22], ['climate.wohnzimmer', 131],
  ['media_player.tv', -54, 'dBm'], ['climate.klima_buero', -83, 'dBm']].forEach(([e, v, unit = 'lqi']) => {
  const sig = `sensor.${e.split('.')[1]}_${unit === 'dBm' ? 'wifi_signal' : 'linkquality'}`;
  entities[sig] = { name: `${e.split('.')[1]} ${unit === 'dBm' ? 'WiFi signal' : 'Linkquality'}`, state: String(v), unit };
  signalDemo.of[e] = sig;
});
/* ☀ Sonnenschutz (5.15.0, sunshade.py): the windows with a shutter as the add-on works them out of this plan (roommap.rooms_of), the sun
 * of the demo's clock (or ?skytime=…), and what the rule does while it is switched on (the shutter in the sun goes down at once) */
const sunDemo = { on: false, elev: 15, angle: 75, out: 22, inside: 24, pos: 30, back: 20, open: true, clouds: true, skip: [] };
const sunWindowsDemo = [
  { cover: 'cover.rollladen_kueche', room: 'main/r2', house: 'main', name: 'Küche', plan: 0, bearing: 0, dir: 'N' },
  { cover: 'cover.rollladen_schlafzimmer', room: 'main/r4', house: 'main', name: 'Schlafzimmer', plan: 180, bearing: 180, dir: 'S' },
  { cover: 'cover.rollladen_gaube', room: 'main/p1', house: 'main', name: 'Studio', plan: null, bearing: null, dir: null },
];
function sunPosDemo() {
  const at = skyTimeOf(new URLSearchParams(globalThis.location?.search || '').get('skytime'), new Date()) || new Date();
  const h = at.getHours() + at.getMinutes() / 60;
  return { az: Math.round(((h - 12) * 15 + 180 + 360) % 360), elev: Math.round(48 * Math.sin(Math.PI * (h - 7) / 11)) };
}
function sunStatusDemo() {
  if (!sunDemo.on) return {};
  const sun = sunPosDemo(), out = {};
  sunWindowsDemo.filter((w) => w.bearing != null && !sunDemo.skip.includes(w.cover)).forEach((w) => {
    const d = Math.abs((((sun.az - w.bearing) % 360) + 360) % 360), on = sun.elev >= sunDemo.elev && Math.min(d, 360 - d) <= sunDemo.angle;
    const e = entities[w.cover];
    if (on && e && (e.position ?? 100) > sunDemo.pos) { e.position = sunDemo.pos; e.state = 'open'; }
    out[w.cover] = { room: w.room, name: w.name, bearing: w.bearing, dir: w.dir, sun: on, why: on ? 'sun' : 'shade', pos: e?.position ?? null, down: on, hand: false, until: null };
  });
  return out;
}
/* 🏠 Urlaubs-Licht (5.18.0, vacation.py): set up with the holiday alarm; the demo shows a made-up plan for tonight (as learned from the
 * evenings of the last 14 days), the holiday alarm is not armed here */
const vacDemo = { on: false, lights: [], covers: [], jitter: 30 };
const VAC_EVENINGS = { 'light.wohnzimmer': [[350, 650]], 'light.kueche': [[365, 440], [550, 575]], 'light.bad': [[500, 512], [645, 660]], 'light.schlafzimmer': [[630, 700]] };
function vacStatusDemo() {
  if (!vacDemo.on) return { on: false };
  const plan = {}, learned = {};
  vacDemo.lights.forEach((e, i) => { plan[e] = VAC_EVENINGS[e] || [[370 + i * 7, 640 - i * 9]]; learned[e] = VAC_EVENINGS[e] ? 12 : 0; });
  return { on: true, armed: false, plan, learned, ours: [], left: [] };
}
function rulesAnswer() {
  return { heat: rulesDemo.heat, flows: rulesDemo.flows, days: rulesDemo.days, sun: sunDemo, vac: vacDemo, sunWindows: sunWindowsDemo, sunPos: sunPosDemo(),
    status: { ...rulesStatus(), sun: sunStatusDemo(), vac: vacStatusDemo() }, log: rulesDemo.log.slice(-100), running: true, active: true, ha: true, canEdit: true, now: nowS(), haLink: '' };
}
/* 🩺 Protokoll (#579): every room as the add-on sees it (roommap.py) and the journal of today, as the add-on would have written it: the
 * schedule, a turn at the thermostat and back, Home Assistant starting again, the kitchen door (between two rooms: it does not count), the
 * window opening and the pause */
const traceRooms = [
  { key: 'main/r1', house: 'main', name: 'Wohnzimmer', floor: 0, climates: ['climate.wohnzimmer'], windows: ['binary_sensor.fenster_wohnzimmer'], outer: [], inner: ['binary_sensor.tuer_wohnzimmer_kueche'] },
  { key: 'main/r2', house: 'main', name: 'Küche', floor: 0, climates: [], windows: ['binary_sensor.fenster_kueche'], outer: [], inner: ['binary_sensor.tuer_wohnzimmer_kueche'] },
  { key: 'main/r5', house: 'main', name: 'Büro', floor: 0, climates: ['climate.klima_buero'], windows: [], outer: ['binary_sensor.tuer_buero'], inner: [] },
];
let traceDemo = null;
function traceList() {                                 // made at the first look (demoVersion is defined further down)
  if (traceDemo) return traceDemo;
  const t0 = nowS(), m = (n) => t0 - n * 60, wz = 'climate.wohnzimmer';
  traceDemo = [
    { t: m(420), k: 'start', v: demoVersion() }, { t: m(420), k: 'link', on: true },
    { t: m(420), k: 'room', room: 'main/r1', why: 'schedule', level: 'night', temp: 17, first: true }, { t: m(420), k: 'room', room: 'main/r5', why: null, first: true },
    { t: m(400), k: 'room', room: 'main/r1', why: 'schedule', level: 'comfort', temp: 21 },
    { t: m(400), k: 'rule', ent: wz, act: 'temp', v: 21, why: 'schedule', room: 'main/r1' },
    { t: m(400), k: 'call', ent: wz, dom: 'climate', svc: 'set_temperature', v: 21, ok: true, src: 'heat' },
    { t: m(400) + 38, k: 'climate', ent: wz, room: 'main/r1', mode: null, temp: [17, 21], by: 'addon', ago: 38 },
    { t: m(240), k: 'link', on: false, err: "WSServerHandshakeError: 502, message='Invalid response status'", n: 3, t2: m(238) },
    { t: m(238), k: 'link', on: true },
    { t: m(238), k: 'contact', ent: 'binary_sensor.fenster_kueche', s: 'unavailable', was: 'off', rooms: [['main/r2', 'window', 'noclimate']] },
    { t: m(237), k: 'contact', ent: 'binary_sensor.fenster_kueche', s: 'off', was: 'unavailable', rooms: [['main/r2', 'window', 'noclimate']] },
    { t: m(55), k: 'climate', ent: wz, room: 'main/r1', mode: null, temp: [21, 23], by: 'device' },
    { t: m(55), k: 'room', room: 'main/r1', why: 'schedule', level: 'comfort', temp: 21, hand: m(45) },
    { t: m(45), k: 'rule', ent: wz, act: 'temp', v: 21, why: 'schedule', room: 'main/r1' },
    { t: m(45), k: 'call', ent: wz, dom: 'climate', svc: 'set_temperature', v: 21, ok: true, src: 'heat' },
    { t: m(45), k: 'room', room: 'main/r1', why: 'schedule', level: 'comfort', temp: 21, sent: 21 },
    { t: m(44), k: 'climate', ent: wz, room: 'main/r1', mode: null, temp: [23, 21], by: 'addon', ago: 52 },
    { t: m(44), k: 'room', room: 'main/r1', why: 'schedule', level: 'comfort', temp: 21 },
    { t: m(30), k: 'call', ent: 'number.heizung_wohnzimmer_local_temperature_calibration', dom: 'number', svc: 'set_value', v: -3.2, ok: true, src: 'sensor' },
    { t: m(25), k: 'contact', ent: 'binary_sensor.tuer_wohnzimmer_kueche', s: 'on', was: 'off', rooms: [['main/r1', 'inner', 'inner'], ['main/r2', 'inner', 'inner']] },
    { t: m(5), k: 'contact', ent: 'binary_sensor.fenster_wohnzimmer', s: 'on', was: 'off', rooms: [['main/r1', 'window', null]] },
    { t: m(5), k: 'room', room: 'main/r1', why: 'schedule', level: 'comfort', temp: 21, waiting: true },
    { t: m(3), k: 'room', room: 'main/r1', why: 'window', was: 'schedule' },
    { t: m(3), k: 'rule', ent: wz, act: 'off', v: 'off', why: 'window', room: 'main/r1' },
    { t: m(3), k: 'call', ent: wz, dom: 'climate', svc: 'set_hvac_mode', v: 'off', ok: true, src: 'heat' },
    { t: m(3) + 12, k: 'climate', ent: wz, room: 'main/r1', mode: ['heat', 'off'], temp: null, by: 'addon', ago: 12 },
  ];
  return traceDemo;
}
function traceAnswer() {
  const ents = [...new Set(traceRooms.flatMap((r) => [...r.climates, ...r.windows, ...r.outer, ...r.inner]).concat(['sensor.wohnzimmer_temp']))];
  const states = Object.fromEntries(ents.map((e) => { const x = entities[e]; return [e, x ? { s: x.state, n: x.name, t: x.tt, c: x.ct, m: x.modes } : null]; }));
  const trace = traceList();
  return { rooms: traceRooms, loose: [], states, trace, houses: { main: 'Haus' }, running: true, since: [...trace].reverse().find((x) => x.k === 'link' && x.on).t, ha: true, now: nowS(),
    version: demoVersion() };
}
/** who uses a device in the demo (#546): the thermostat of the living room is used by an automation of Home Assistant too */
function relatedDemo(e) {
  const own = [];
  if (e === 'climate.wohnzimmer' || e === 'binary_sensor.fenster_wohnzimmer') {
    if (rulesDemo.heat.window.on) own.push({ kind: 'heat', rule: 'window', room: 'main/r1' });
    if (e === 'climate.wohnzimmer') {
      if (rulesDemo.heat.schedule.on) own.push({ kind: 'heat', rule: 'schedule', room: 'main/r1' });
      if (rulesDemo.heat.night.on) own.push({ kind: 'heat', rule: 'night', room: 'main/r1' });
    }
  }
  rulesDemo.flows.forEach((f) => { if (f.lanes.some((l) => l.blocks.some((b) => (b.ents || []).includes(e)))) own.push({ kind: 'flow', id: f.id, name: f.name, on: f.on }); });
  const rows = [];
  const auto = (id, sum) => (entities[id] ? { entity: id, kind: 'automation', name: entities[id].name, on: entities[id].state === 'on', running: (entities[id].run || 0) > 0, last: entities[id].at, gone: false, sum } : null);   // null: deleted (#564)
  if (e === 'climate.wohnzimmer') {
    rows.push(auto('automation.heizung_morgens', { when: [{ k: 'time', at: ['06:00'] }], more: 0, checks: 1, do: [{ k: 'call', svc: 'climate.set_temperature', ents: ['climate.wohnzimmer'], temperature: 22 }] }));
    rows.push({ entity: 'script.guten_morgen', kind: 'script', name: entities['script.guten_morgen'].name, on: null, running: false, last: nowS() - 90 * 60, gone: false,
      sum: { when: [], more: 0, checks: 0, do: [{ k: 'call', svc: 'cover.open_cover', ents: ['cover.wohnzimmer'] }, { k: 'call', svc: 'climate.set_temperature', ents: ['climate.wohnzimmer'], temperature: 22 }] } });
    rows.push({ entity: 'scene.gute_nacht', kind: 'scene', name: entities['scene.gute_nacht'].name, on: null, running: false, last: nowS() - 13 * 3600, gone: false, sum: null });
  }
  if (e === 'light.stehlampe' || e === 'binary_sensor.wohnzimmer_bewegung') {
    rows.push(auto('automation.flurlicht_bewegung', { when: [{ k: 'state', ents: ['binary_sensor.wohnzimmer_bewegung'], to: 'on', for: false }], more: 0, checks: 0, do: [{ k: 'call', svc: 'light.turn_on', ents: ['light.stehlampe'], brightness_pct: 30 }] }));
  }
  if (e === 'cover.wohnzimmer') rows.push(auto('automation.rollladen_abends', { when: [{ k: 'sun', ev: 'sunset' }], more: 0, checks: 0, do: [{ k: 'call', svc: 'cover.close_cover', ents: ['cover.wohnzimmer'] }] }));
  return { entity: e, rows: rows.filter(Boolean), own, parts: e === 'climate.wohnzimmer' ? [{ entity: 'switch.heizung_wohnzimmer_fenster', name: 'Fenster-Erkennung Heizung Wohnzimmer', state: 'off' }] : [], ha: true };
}
const autosDemo = () => ({ rows: [
  { entity: 'automation.flurlicht_bewegung', uses: ['binary_sensor.wohnzimmer_bewegung', 'light.stehlampe'], sum: { when: [{ k: 'state', ents: ['binary_sensor.wohnzimmer_bewegung'], to: 'on', for: false }], more: 0, checks: 0, do: [{ k: 'call', svc: 'light.turn_on', ents: ['light.stehlampe'], brightness_pct: 30 }] } },
  { entity: 'automation.heizung_morgens', uses: ['climate.wohnzimmer'], sum: { when: [{ k: 'time', at: ['06:00'] }], more: 0, checks: 1, do: [{ k: 'call', svc: 'climate.set_temperature', ents: ['climate.wohnzimmer'], temperature: 22 }] } },
  { entity: 'automation.rollladen_abends', uses: ['cover.wohnzimmer'], sum: { when: [{ k: 'sun', ev: 'sunset' }], more: 0, checks: 0, do: [{ k: 'call', svc: 'cover.close_cover', ents: ['cover.wohnzimmer'] }] } },
  { entity: 'automation.urlaub_licht', uses: ['light.wohnzimmer', 'light.schlafzimmer'], sum: { when: [{ k: 'pattern' }], more: 0, checks: 1, do: [{ k: 'call', svc: 'light.toggle', ents: ['light.wohnzimmer', 'light.schlafzimmer'] }] } },
].filter((r) => entities[r.entity])                    // #564: deleted ones are gone
  .map((r) => ({ ...r, kind: 'automation', name: entities[r.entity].name, on: entities[r.entity].state === 'on', running: (entities[r.entity].run || 0) > 0, last: entities[r.entity].at, gone: false })) });
const file = (text, name, type) => new Response(text, { status: 200, headers: { 'Content-Type': type, 'Content-Disposition': `attachment; filename="${name}"` } });
/* ---- the pages of the tab bar (#479): a made-up but plausible house for ⚡ Energie and ☀ Heute ---- */
const DEMO_METERS = {
  meters: { from: ['sensor.netz_bezug_kwh'], to: ['sensor.netz_einspeisung_kwh'], solar: ['sensor.pv_ertrag_kwh'], batIn: ['sensor.batterie_geladen_kwh'],
    batOut: ['sensor.batterie_entladen_kwh'], gas: ['sensor.gaszaehler'], water: ['sensor.wasserzaehler', 'sensor.wasser_garten'] },
  devices: [{ id: 'sensor.waermepumpe_kwh', name: 'Wärmepumpe' }, { id: 'sensor.waschmaschine_kwh', name: 'Waschmaschine' },
    { id: 'sensor.fernseher_kwh', name: 'Fernseher' }, { id: 'sensor.kuehlschrank_kwh', name: 'Kühlschrank' }, { id: 'sensor.buero_pc_kwh', name: 'Büro (PC)' }],
  price: { buy: 0.32, sell: 0.08 },
  plugs: { 'sensor.fernseher_kwh': 'switch.steckdose_fernseher', 'sensor.buero_pc_kwh': 'switch.steckdose_buero_pc' },   // 🔌 Stromfresser: the switch of each device's plug
  levels: ['sensor.batterie_ladung'],                         // the charge of the battery in the energy dashboard (stat_soc, #515)
};
/** the radar sensor in the kitchen: somebody walks to and fro between the counter and the table, half a minute each round */
function walkRadar() {
  const a = (Date.now() / 30000) * 2 * Math.PI;
  entities['sensor.radar_kueche_target_1_x'].state = String(Math.round(100 * Math.sin(2 * a)));
  entities['sensor.radar_kueche_target_1_y'].state = String(Math.round(1600 + 800 * Math.sin(a)));
}
const wobble = (a, b) => { const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return x - Math.floor(x); };
/** one day of the made-up house, hour by hour: what the meters count (kWh, gas and water in m³) */
function demoDay(day) {
  const doy = Math.floor((day - new Date(day.getFullYear(), 0, 1)) / 86400000), dn = Math.floor(+day / 86400000);
  const season = 0.55 + 0.45 * Math.cos(((doy - 172) / 365) * 2 * Math.PI), sunny = 0.45 + 0.55 * wobble(dn, 99);
  let soc = 3;                                                     // kWh in a 10 kWh battery at midnight
  return Array.from({ length: 24 }, (_, h) => {
    const solar = h >= 7 && h <= 18 ? Math.max(0, Math.sin((Math.PI * (h - 7)) / 11)) * 2.6 * season * sunny : 0;
    const wp = (0.05 + 0.35 * (1 - season)) * (h < 6 || h > 20 ? 0.6 : 1), wm = h === 10 && dn % 3 === 0 ? 0.9 : 0, tv = h >= 19 && h <= 22 ? 0.12 : 0.018;   // 18 W standby at night (🔌 Stromfresser)
    const fridge = 0.04, pc = h >= 9 && h <= 17 && (day.getDay() % 6) ? 0.09 : 0.022;
    const use = 0.18 + wp + wm + tv + fridge + pc + (h >= 6 && h <= 8 ? 0.35 : 0) + (h >= 17 && h <= 21 ? 0.45 : 0) + 0.1 * wobble(dn, h);
    let surplus = solar - use, batIn = 0, batOut = 0;
    if (surplus > 0) { batIn = Math.min(surplus, 1.2, 10 - soc); soc += batIn; surplus -= batIn; } else { batOut = Math.min(-surplus, 0.8, soc - 1); batOut = Math.max(0, batOut); soc -= batOut; surplus += batOut; }
    return { from: Math.max(0, -surplus), to: Math.max(0, surplus), solar, batIn, batOut, gas: (0.03 + 0.2 * (1 - season)) * (h >= 5 && h <= 22 ? 1 : 0.3),
      water: (h === 7 || h === 19 ? 0.06 : h >= 6 && h <= 22 ? 0.008 : 0.001) * (0.7 + 0.6 * wobble(dn, h + 50)), garden: h === 20 && season > 0.6 ? 0.08 : 0,
      wp, wm, tv, fridge, pc,
      nb: 0.12 + (h >= 6 && h <= 8 ? 0.4 : 0) + (h >= 18 && h <= 22 ? 0.55 : 0) + (h === 12 ? 0.3 : 0) + 0.08 * wobble(dn, h + 7) };   // the neighbour house (#495)
  });
}
const DEMO_KEY = { 'sensor.netz_bezug_kwh': 'from', 'sensor.netz_einspeisung_kwh': 'to', 'sensor.pv_ertrag_kwh': 'solar', 'sensor.batterie_geladen_kwh': 'batIn',
  'sensor.batterie_entladen_kwh': 'batOut', 'sensor.gaszaehler': 'gas', 'sensor.wasserzaehler': 'water', 'sensor.wasser_garten': 'garden',
  'sensor.waermepumpe_kwh': 'wp', 'sensor.waschmaschine_kwh': 'wm', 'sensor.fernseher_kwh': 'tv', 'sensor.kuehlschrank_kwh': 'fridge', 'sensor.buero_pc_kwh': 'pc',
  'sensor.nachbar_netz_kwh': 'nb' };
/** Home Assistant's long-term statistics of the made-up house: { stats: { id: [[start ms, change]] }, units } up to now */
function demoStats(q) {
  const start = new Date(q.start), end = new Date(q.end), now = new Date(), out = {}, ids = (q.ids || []).filter((i) => DEMO_KEY[i]);
  ids.forEach((i) => { out[i] = []; });
  const days = new Map();
  const dayOf = (d) => { const k = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`; if (!days.has(k)) days.set(k, demoDay(new Date(d.getFullYear(), d.getMonth(), d.getDate()))); return days.get(k); };
  const sum = (a, b, key) => { let v = 0; for (let t = new Date(a); t < b && t < now; t = new Date(t.getFullYear(), t.getMonth(), t.getDate(), t.getHours() + 1)) v += dayOf(t)[t.getHours()][key]; return v; };
  const step = (d) => (q.period === 'hour' ? new Date(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours() + 1) : q.period === 'month' ? new Date(d.getFullYear(), d.getMonth() + 1, 1)
    : q.period === 'week' ? new Date(d.getFullYear(), d.getMonth(), d.getDate() + 7) : new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1));
  for (let a = new Date(start); a < end && a < now; a = step(a)) {
    const b = step(a);
    ids.forEach((i) => out[i].push([+a, Math.round(sum(a, b, DEMO_KEY[i]) * 1000) / 1000]));
  }
  return { stats: out, units: { 'sensor.gaszaehler': 'm³', 'sensor.wasserzaehler': 'm³', 'sensor.wasser_garten': 'm³' } };
}
/* ---- the charge of the batteries (#515, the card "🔋 Ladestand"): the house battery fills with the sun from 9 to 15 o'clock (more on a
 * sunny day) and empties in the evening and at night, the neighbour's charges at night; both go on without a jump from one day to the
 * next and end at their state now (the last 8 hours lead there) ---- */
const DEMO_LEVELS = { 'sensor.batterie_ladung': 'main', 'sensor.nachbar_batterie': 'nb' };
const smooth = (x) => { const k = Math.max(0, Math.min(1, x)); return k * k * (3 - 2 * k); };
const dayNo = (d) => Math.round(+new Date(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
const peakOf = (n) => 55 + 43 * wobble(n, 99), lowOf = (n) => 12 + 10 * wobble(n, 31);
const endOf = (n) => peakOf(n) - (peakOf(n) - lowOf(n + 1)) * 0.55;          // at midnight: on the way down from the day's peak
function socBase(kind, ms) {
  if (kind === 'nb') return 52 + 28 * Math.sin((2 * Math.PI * (ms / 3600000 + 1 - 9)) / 24) + 7 * Math.sin((2 * Math.PI * ms) / (3.3 * 86400000));   // a wave: no clock
  // the hours since midnight that really passed: on the day of the time change in October 2 to 3 o'clock comes twice, by the clock the
  // line jumped back (5 %) at the second 2 o'clock; that day has 25 hours, the last one stays at the day's end
  const d = new Date(ms), h = (ms - +new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 3600000;
  const n = dayNo(d), lo = lowOf(n), hi = peakOf(n);
  if (h < 7) return endOf(n - 1) + (lo - endOf(n - 1)) * smooth(h / 7);
  if (h < 9) return lo;
  if (h < 15) return lo + (hi - lo) * smooth((h - 9) / 6);
  if (h < 18) return hi;
  return hi + (endOf(n) - hi) * smooth((h - 18) / 6);
}
function socAt(id, ms, now) {
  const kind = DEMO_LEVELS[id], live = parseFloat(entities[id]?.state), base = socBase(kind, ms);
  const pull = Number.isFinite(live) && ms <= now ? (live - socBase(kind, now)) * Math.max(0, 1 - (now - ms) / 28800000) : 0;
  return Math.max(0, Math.min(100, base + pull));
}
/** recorder/statistics_during_period (mean, min, max) of the demo's charge sensors: only rows that are over, as in Home Assistant */
function demoLevels(q) {
  const start = +new Date(q.start), end = +new Date(q.end), now = Date.now(), stats = {};
  const step = q.period === '5minute' ? 300000 : q.period === 'day' ? 86400000 : 3600000;
  (q.ids || []).filter((i) => DEMO_LEVELS[i]).forEach((id) => {
    const rows = [];
    for (let a = start; a < end && a + step <= now; a = q.period === 'day' ? +new Date(new Date(a).getFullYear(), new Date(a).getMonth(), new Date(a).getDate() + 1) : a + step) {
      const vals = Array.from({ length: 7 }, (_, k) => socAt(id, a + (k / 6) * step, now)), mean = vals.reduce((x, y) => x + y, 0) / vals.length;
      rows.push([a, Math.round(mean * 10) / 10, Math.round(Math.min(...vals) * 10) / 10, Math.round(Math.max(...vals) * 10) / 10]);
    }
    stats[id] = rows;
  });
  return { stats, hist: {} };
}
/** five days of weather from today */
function demoForecast() {
  const d0 = new Date(); d0.setHours(12, 0, 0, 0);
  return [['partlycloudy', 15, 7, 10], ['rainy', 11, 6, 80], ['cloudy', 12, 5, 30], ['sunny', 16, 4, 0], ['partlycloudy', 14, 6, 20]]
    .map(([c, hi, lo, pp], i) => ({ t: new Date(+d0 + i * 86400000).toISOString(), c, hi, lo, p: pp / 20, pp }));
}
/** the family calendar and the waste collection around today */
function demoAgenda() {
  const day = (n, h, m = 0) => { const d = new Date(); d.setDate(d.getDate() + n); d.setHours(h, m, 0, 0); return d; };
  const date = (n) => { const d = day(n, 12); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const at = (n, h, m, title, len = 1) => ({ s: day(n, h, m).toISOString(), e: day(n, h + len, m).toISOString(), allDay: false, title, cal: 'calendar.familie' });
  const all = (n, title, cal = 'calendar.familie', len = 1) => ({ s: date(n), e: date(n + len), allDay: true, title, cal });
  return [at(0, 15, 0, 'Zahnarzt Anna'), at(0, 17, 30, 'Fußball-Training Max', 2), all(0, 'Herbstferien', 'calendar.familie', 5), at(1, 19, 0, 'Elternabend'),
    at(1, 8, 15, 'Handwerker (Heizung)'), all(1, 'Gelber Sack', 'calendar.muellabfuhr'), all(3, 'Restmüll', 'calendar.muellabfuhr'), all(6, 'Papier', 'calendar.muellabfuhr')];
}
/** the calendars of Home Assistant in the demo: the family, Anna's work, the school, the birthdays, the waste collection */
const DEMO_CALENDARS = [{ entity_id: 'calendar.familie', name: 'Familie' }, { entity_id: 'calendar.arbeit_anna', name: 'Arbeit Anna' },
  { entity_id: 'calendar.schule', name: 'Schule' }, { entity_id: 'calendar.geburtstage', name: 'Geburtstage' }, { entity_id: 'calendar.muellabfuhr', name: 'Müllabfuhr' }];
const demoNewEvents = [];                                    // what "＋ Termin" put in (#495)
/** the events of the calendar card (#495): those of ☀ Heute and more of the other calendars over a month, in the days asked for */
function demoCalendar(ids, start, end) {
  const day = (n, h, m = 0) => { const d = new Date(); d.setDate(d.getDate() + n); d.setHours(h, m, 0, 0); return d; };
  const date = (n) => { const d = day(n, 12); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const at = (n, h, m, title, cal, len = 1) => ({ s: day(n, h, m).toISOString(), e: day(n, h + len, m).toISOString(), allDay: false, title, cal });
  const all = (n, title, cal, len = 1) => ({ s: date(n), e: date(n + len), allDay: true, title, cal });
  const work = [1, 4, 5, 6, 7, 8, 11, 12, 13, 14, 15, 18, 19].map((n) => at(n, 8, 0, 'Büro', 'calendar.arbeit_anna', 8));
  const ev = [...demoAgenda(), ...work, at(1, 9, 0, 'Team-Termin', 'calendar.arbeit_anna'), at(5, 13, 0, 'Mittag mit Jan', 'calendar.arbeit_anna'),
    at(12, 10, 30, 'Kundentermin', 'calendar.arbeit_anna', 2), all(2, 'Oma wird 70 🎂', 'calendar.geburtstage'), all(21, 'Lena wird 9 🎂', 'calendar.geburtstage'),
    all(-6, 'Opa Karl 🎂', 'calendar.geburtstage'), at(2, 14, 0, 'Kaffee bei Oma', 'calendar.familie', 3), at(3, 10, 0, 'Laufen', 'calendar.familie'),
    at(5, 9, 30, 'Arzt Max', 'calendar.familie'), at(6, 18, 0, 'Chor', 'calendar.familie', 2), at(13, 18, 0, 'Chor', 'calendar.familie', 2),
    at(4, 16, 0, 'Schwimmen Lena', 'calendar.schule'), at(11, 16, 0, 'Schwimmen Lena', 'calendar.schule'), at(-3, 16, 0, 'Schwimmen Lena', 'calendar.schule'),
    at(7, 19, 30, 'Elternsprechtag', 'calendar.schule', 2), all(12, 'Wandertag', 'calendar.schule'), all(16, 'Projektwoche', 'calendar.schule', 5), ...demoNewEvents];
  const time = (s) => new Date(/^\d{4}-\d{2}-\d{2}$/.test(s) ? `${s}T00:00:00` : s);
  return ev.filter((x) => ids.includes(x.cal) && time(x.s) < end && time(x.e || x.s) > start);
}
/** when a demo entity's state last changed (seconds, "seit wann" of a button card, #495): when the demo saw it change, else a made-up time */
const changedAt = new Map();
function lastChanged(id, state) {
  const was = changedAt.get(id);
  if (!was || was.state !== state) changedAt.set(id, { state, at: was ? Math.floor(Date.now() / 1000) : Math.floor(Date.now() / 1000) - 600 - (id.length * 397) % 7200 });
  return changedAt.get(id).at;
}
/** the counters (kWh) of the demo's power sensors per kind of meter (#501) */
const DEMO_COUNTER_NAMES = { 'sensor.pv_ertrag_kwh': 'PV Ertrag gesamt', 'sensor.netz_bezug_kwh': 'Netz Bezug gesamt', 'sensor.netz_einspeisung_kwh': 'Netz Einspeisung gesamt',
  'sensor.batterie_geladen_kwh': 'Batterie geladen gesamt', 'sensor.batterie_entladen_kwh': 'Batterie entladen gesamt' };
const DEMO_COUNTERS = { 'solar|sensor.pv_leistung': 'sensor.pv_ertrag_kwh', 'solar|sensor.pv_dach': 'sensor.pv_ertrag_kwh', 'solar|sensor.pv_string1': 'sensor.pv_ertrag_kwh',
  'from|sensor.netz_leistung': 'sensor.netz_bezug_kwh', 'to|sensor.netz_leistung': 'sensor.netz_einspeisung_kwh',
  'batIn|sensor.batterie_leistung': 'sensor.batterie_geladen_kwh', 'batOut|sensor.batterie_leistung': 'sensor.batterie_entladen_kwh' };
const ONLY_ADDON = 'In der Demo nicht verfügbar (nur im Add-on).';
const examples = { flat: flatExample, house: houseExample, showcase: showcaseExample };
const demoVersion = () => (typeof __DEMO_VERSION__ === 'undefined' ? 'demo' : __DEMO_VERSION__);
/** 'stable' (the demo of the normal add-on), 'beta' (the beta demo, GitHub Pages /beta/) or '' (the committed file: as before), build.mjs */
const demoChannel = () => (typeof __DEMO_CHANNEL__ === 'undefined' ? '' : __DEMO_CHANNEL__);

export function installDemoBackend() {
  window.__fpNoLive = true;                                  // no add-on server behind the demo: no live channel, states change only here
  if (new URLSearchParams(location.search).has('klingel')) {   // 🔔 (4.22): ?klingel=1 opens "Live" and rings at the front door after 8 seconds (the next poll shows it)
    const q = new URLSearchParams(location.search);
    if (!q.has('mode')) { q.set('mode', 'live'); history.replaceState(null, '', `${location.pathname}?${q}${location.hash}`); }
    setTimeout(() => { entities['event.haustuer_klingel'].state = new Date().toISOString(); }, 8000);
  }
  // links into the add-on (🗄️ Backup → "Backup herunterladen", ⬇ of a recorded day, "Als Datei exportieren"): answered here too and saved
  // as a file. Opened as a page they left the demo (a GitHub error page, an empty tab from the file)
  document.addEventListener('click', async (e) => {
    const a = e.target.closest?.('a[href]'), href = a?.getAttribute('href') || '';
    if (!href.startsWith('api/')) return;
    e.preventDefault();
    const r = await window.fetch(href);
    if (!r.ok) { window.alert((await r.json().catch(() => ({}))).error || ONLY_ADDON); return; }
    const name = /filename="([^"]+)"/.exec(r.headers.get('Content-Disposition') || '')?.[1] || a.getAttribute('download') || 'floorplan3d.json';
    const blob = URL.createObjectURL(await r.blob()), dl = Object.assign(document.createElement('a'), { href: blob, download: name });
    document.body.append(dl); dl.click(); dl.remove();
    setTimeout(() => URL.revokeObjectURL(blob), 10000);
  }, true);
  const realFetch = window.fetch.bind(window);
  window.fetch = async (input, init = {}) => {
    const url = typeof input === 'string' ? input : input.url;
    const path = url.replace(/^.*?(api\/)/, '$1').split('?')[0];
    if (!path.startsWith('api/')) return realFetch(input, init);
    const method = (init.method || 'GET').toUpperCase();

    if (path.startsWith('api/camera/') && path.endsWith('/hls')) return json({ error: ONLY_ADDON }, 404);   // no live stream in the demo: the still pictures at once
    if (path.startsWith('api/camera/')) {                       // a drawn "camera picture" that changes every time, so the refresh can be seen
      const now = new Date().toLocaleTimeString();          // no name in the picture: the pages write it on top (#492)
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a4a5c"/><stop offset="1" stop-color="#151b22"/></linearGradient></defs><rect width="640" height="360" fill="url(#g)"/><rect x="0" y="250" width="640" height="110" fill="#2a2f36"/><rect x="60" y="90" width="150" height="150" fill="#1d252e" stroke="#556" stroke-width="3"/><rect x="420" y="170" width="170" height="80" rx="10" fill="#4a3a30"/><text x="624" y="344" fill="#9fe" font-family="monospace" font-size="16" text-anchor="end">DEMO ${now}</text></svg>`;
      return new Response(svg, { status: 200, headers: { 'Content-Type': 'image/svg+xml' } });
    }
    if (path === 'api/layout') {                              // several houses (#220): ?house=id; edits live only in this tab
      const hid = new URL(url, location.href).searchParams.get('house') || houses[0].id;
      if (!layouts[hid]) return json({ error: 'unknown house' }, 404);
      if (method === 'PUT') { layouts[hid] = JSON.parse(init.body); return json({ ok: true }); }
      return json(layouts[hid]);
    }
    if (path === 'api/houses') {
      if (method === 'POST') {                                  // a new (empty) house or a copy, kept until the tab is closed
        const body = JSON.parse(init.body || '{}'), id = `h${Date.now().toString(36)}`;
        layouts[id] = body.copyFrom && layouts[body.copyFrom] ? structuredClone(layouts[body.copyFrom]) : { version: 1, floors: [{ id: 'f1', name: 'Erdgeschoss', walls: [], rooms: [], devices: [] }] };
        houses.push({ id, name: String(body.name || '').trim() });
        return json({ id, name: houses.at(-1).name });
      }
      return json(houses);
    }
    if (path.startsWith('api/houses/')) {
      const id = decodeURIComponent(path.slice('api/houses/'.length)), h = houses.find((x) => x.id === id);
      if (!h) return json({ error: 'unknown house' }, 404);
      if (method === 'PATCH') { h.name = String(JSON.parse(init.body || '{}').name || h.name).trim(); return json({ ok: true }); }
      if (method === 'DELETE' && houses.length > 1) { houses.splice(houses.indexOf(h), 1); delete layouts[id]; return json({ ok: true }); }
      return json({ error: 'cannot delete' }, 400);
    }
    if (path === 'api/energy/prefs') {                   // the energy dashboard of Home Assistant (#407), as in a real one: the battery counted plus = discharging there,
      return json({ prefs: { energy_sources: [               // so its sensor (plus = charging here) is the inverted one; the garden water meter is not in the plan yet
        { type: 'grid', stat_energy_from: 'sensor.netz_bezug_kwh', stat_energy_to: 'sensor.netz_einspeisung_kwh', stat_rate: 'sensor.netz_leistung' },
        { type: 'solar', stat_energy_from: 'sensor.pv_ertrag_kwh', stat_rate: 'sensor.pv_leistung' },
        { type: 'battery', stat_energy_from: 'sensor.batterie_entladen_kwh', stat_energy_to: 'sensor.batterie_geladen_kwh', stat_soc: 'sensor.batterie_ladung',
          power_config: { stat_rate_inverted: 'sensor.batterie_leistung' } },
        { type: 'gas', stat_energy_from: 'sensor.gaszaehler' },
        { type: 'water', stat_energy_from: 'sensor.wasserzaehler' },
        { type: 'water', stat_energy_from: 'sensor.wasser_garten' },
      ], device_consumption: [] }, siblings: {} });
    }
    // the pages of the tab bar (#479): the meters of the energy dashboard, their history, the forecast, calendars (all made up, see below)
    if (path === 'api/energy/meters') return json(DEMO_METERS);
    if (path === 'api/monthreport') {                    // 📊 Monatsbericht (5.26.0): the numbers of docs/ideen-5.15 picture 11
      const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - 1);
      const month = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const names = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
      const rooms = [{ name: 'Wohnzimmer', heat: 41, power: 22 }, { name: 'Küche', heat: 18, power: 31 }, { name: 'Büro', heat: 12, power: 19 }, { name: 'Bad', heat: 23, power: 4 }, { name: 'Schlafzimmer', heat: 9, power: 3 }];
      const text = [`📊 Dein Haus im ${names[d.getMonth()]}`, `🔥 Heizung 103 € · ⚡ Strom 79 € · 12 % weniger als ${names[d.getMonth()]} ${d.getFullYear() - 1}`, '',
        ...rooms.map((r) => `${r.name}: 🔥 ${r.heat} € · ⚡ ${r.power} €`), '', '🌡 Wohnzimmer war 1,5° wärmer als eingestellt'].join('\n');
      return json({ month, heat: 103, power: 79, heatUnit: '€', powerUnit: '€', change: -12, rooms, warm: { room: 'Wohnzimmer', d: 1.5 }, text });
    }
    if (path === 'api/monthreport/send') return json({ ok: false, error: ONLY_ADDON }, 501);
    if (path === 'api/energy/counters') {                // "⤵ Von oben übernehmen" (#501): the demo's counters of its power sensors
      const q = new URL(url, location.href).searchParams, found = {};
      ['from', 'to', 'solar', 'batIn', 'batOut'].forEach((k) => {
        const ids = (q.get(k) || '').split(',').filter(Boolean);
        if (ids.length) found[k] = ids.map((p) => { const c = DEMO_COUNTERS[`${k}|${p}`] || Object.keys(entities).find((e) => entities[e].source === p);
          return { power: p, power_name: entities[p]?.name || p, unit: entities[p]?.unit || null, stats: true, counter: c ? { entity_id: c, name: entities[c]?.name || DEMO_COUNTER_NAMES[c] || c, how: 'device' } : null }; });
      });
      return json({ found });
    }
    if (path === 'api/energy/counter' && method === 'POST') {    // "＋ Zähler anlegen": a counter in kWh made from the power sensor
      const { source } = JSON.parse(init.body || '{}'), p = entities[source];
      if (!p) return json({ error: 'not a power sensor' }, 400);
      const name = /leistung/i.test(p.name) ? p.name.replace(/\bLeistung\b/i, 'Energie') : `${p.name} Energie`;
      const id = `sensor.${name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')}`;
      entities[id] = { name, state: '0.0', unit: 'kWh', source };
      return json({ entity_id: id, name });
    }
    if (path === 'api/energy/stats' && method === 'POST') return json(demoStats(JSON.parse(init.body || '{}')));
    if (path === 'api/energy/levels' && method === 'POST') return json(demoLevels(JSON.parse(init.body || '{}')));
    if (path === 'api/forecast') return json({ forecast: demoForecast() });
    if (path === 'api/calendars') return json(DEMO_CALENDARS);
    if (path === 'api/calendar/events') {               // the calendar card (#495)
      const q = new URL(url, location.href).searchParams;
      return json({ events: demoCalendar((q.get('ids') || '').split(','), new Date(q.get('start')), new Date(q.get('end'))), failed: [] });
    }
    if (path === 'api/agenda') return json({ events: demoAgenda(), waste: 'calendar.muellabfuhr' });
    if (path === 'api/family') return json(family());
    if (path === 'api/voice') return json({ assist: false, locked: false });    // the voice search (#509): the browser's own recognition; no Assist in the demo
    if (path === 'api/voice/stt') return json({ error: ONLY_ADDON }, 501);
    if (path === 'api/guide') return method === 'GET' ? json({ local: false, demo: true, state: 'idle' }) : json({ error: ONLY_ADDON }, 501);   // 🎬 the guide comes from the internet in the demo (no copy to save)
    if (path === 'api/history') {                           // #484: a card "Verlauf": made-up numbers around the value now, one per hour (more for 7 / 30 days)
      const q = new URL(url, location.href).searchParams, e = entities[q.get('entity')], hours = Number(q.get('hours')) || 24;
      const now = Date.now(), base = parseFloat(e?.state) || 10, n = Math.min(240, hours), step = (hours * 3600000) / n;
      return json({ points: Array.from({ length: n + 1 }, (_, i) => { const t = now - (n - i) * step, h = new Date(t).getHours();
        return [t, Math.round((base + base * 0.15 * Math.sin(((h - 9) / 24) * 2 * Math.PI) + Math.sin(i * 1.7) * base * 0.02) * 10) / 10]; }) });
    }
    if (path.startsWith('api/family/')) return json({ error: 'no picture' }, 404);   // the demo's people have none: the page shows their letters
    if (path === 'api/pinboard') {                          // kept only in this tab; "auch aufs Handy" sends nothing in the demo
      if (method === 'POST') {
        const b = JSON.parse(init.body || '{}'), text = String(b.text || '').trim().slice(0, 300);
        if (!text) return json({ error: 'the note is empty' }, 400);
        pinboard.unshift({ id: Math.random().toString(16).slice(2, 10).padEnd(8, '0') + Date.now().toString(16).slice(-8), text, by: 'Demo', at: new Date().toISOString(),
          color: ['yellow', 'green', 'blue', 'pink'].includes(b.color) ? b.color : 'yellow' });
        pinboard.splice(30);
        return json({ notes: pinboard, canSend: false, sent: b.send ? false : null });
      }
      return json({ notes: pinboard, canSend: false });
    }
    if (path.startsWith('api/pinboard/') && method === 'DELETE') {
      const i = pinboard.findIndex((n) => n.id === decodeURIComponent(path.slice('api/pinboard/'.length)));
      if (i >= 0) pinboard.splice(i, 1);
      return json({ notes: pinboard, canSend: false });
    }
    // ?vollbild=1: this screen as a tablet whose full screen is kept on (#487): only the code (1234 in the demo) ends it
    const hhAnswer = () => ({ appliances: demoAppliances(), tell: { ...hhTell }, canTell: true });   // 🔔 (#531): the demo sends nothing, it only keeps the wish
    if (path === 'api/household') return json(hhAnswer());
    if (path === 'api/household/ack' && method === 'POST') { hhAck[JSON.parse(init.body || '{}').kind] = Date.now(); return json(hhAnswer()); }
    if (path === 'api/garden') return json({ timers: { ...gardenTimers } });   // 🌱 (#533): "💧 gießen" opens a zone, it closes again when the time is up
    if (path === 'api/garden/water' && method === 'POST') {
      const b = JSON.parse(init.body || '{}'), e = entities[b.entity];
      if (!e || !/^(valve|switch)\./.test(b.entity)) return json({ error: 'not a watering zone of the garden' }, 400);
      const on = !b.stop, valve = b.entity.startsWith('valve.');
      e.state = on ? (valve ? 'open' : 'on') : (valve ? 'closed' : 'off');
      clearTimeout(gardenOff[b.entity]); delete gardenTimers[b.entity];
      if (on) { gardenTimers[b.entity] = Date.now() + b.minutes * 60000; gardenOff[b.entity] = setTimeout(() => { e.state = valve ? 'closed' : 'off'; delete gardenTimers[b.entity]; }, b.minutes * 60000); }
      return json({ ok: true, timers: { ...gardenTimers } });
    }
    if (path === 'api/household/tell' && method === 'POST') { const b = JSON.parse(init.body || '{}'); if (b.on === false) delete hhTell[b.kind]; else hhTell[b.kind] = true; return json(hhAnswer()); }
    if (path === 'api/todo') {                              // the shopping list (#490), kept only in this tab
      if (method === 'POST') {
        const b = JSON.parse(init.body || '{}'), it = shopping.find((x) => x.uid === b.uid);
        if (b.action === 'add' && String(b.item || '').trim()) shopping.push({ uid: `n${Date.now()}`, summary: String(b.item).trim().slice(0, 200), done: false });
        if (it && (b.action === 'done' || b.action === 'undo')) it.done = b.action === 'done';
        if (b.action === 'clear') shopping.splice(0, shopping.length, ...shopping.filter((x) => !x.done));
        entities['todo.einkaufsliste'].state = String(shopping.filter((x) => !x.done).length);
      }
      return json({ lists: [{ entity: 'todo.einkaufsliste', name: 'Einkaufsliste' }], entity: 'todo.einkaufsliste',
        items: [...shopping.filter((x) => !x.done), ...shopping.filter((x) => x.done)], ok: true });
    }
    if (path.startsWith('api/media/')) return json({ error: 'no picture' }, 404);   // the demo's players have no pictures: the ♪ shows
    if (path === 'api/me') {
      const q = new URLSearchParams(location.search), gast = q.get('gast');
      if (gast) {                                             // 👥 ?gast=1: what the guest "gast" sees (the guest access, 5.21.0); ?gast=aus: when it is over
        const locks = ['heatPause', 'alarm', 'guard', 'details', 'cameras', 'energy', 'colorModes', 'viewMenu', 'floorGap', 'views', 'houses', 'building', 'search',
          'voice', 'settings', 'timeline', 'doorbell', ...(gast === 'aus' ? ['control'] : [])];
        const until = new Date(Date.now() + 2 * 86400000); until.setHours(12, 0, 0, 0);
        return json({ user: 'gast', canEdit: false, admin: false, room: 'Wohnzimmer', view: '3d', locks,
          guest: { room: 'Wohnzimmer', house: null, until: until.toISOString(), active: gast !== 'aus' } });
      }
      return json({ user: 'demo', canEdit: true, admin: true, room: null, view: 'all', locks: q.has('vollbild') ? ['fullscreen'] : [] });
    }
    if (path === 'api/fullscreen') {
      if (method === 'PUT') {
        const c = String(JSON.parse(init.body || '{}').code ?? '');
        if (c && !/^[0-9]{4,8}$/.test(c)) return json({ error: 'the code needs 4 to 8 digits' }, 400);
        fullCode = c;
      }
      return json({ hasCode: !!fullCode });
    }
    if (path === 'api/fullscreen/unlock') {
      if (!fullCode) return json({ error: 'no code' }, 409);
      return JSON.parse(init.body || '{}').code === fullCode ? json({ ok: true }) : json({ error: 'code', left: 4 }, 403);
    }
    if (path === 'api/users') return json([{ username: 'admin', name: 'Admin', admin: true }, { username: 'tablet_wohnzimmer', name: 'Tablet Wohnzimmer', admin: false }, { username: 'familie', name: 'Familie', admin: false }]);
    if (path === 'api/users-file') return json({ file: 'users.json', exists: true, fileUsers: 2, users: 2, inSync: true });
    if (path === 'api/users-file/sync') return json(settings);
    if (path === 'api/settings') {
      if (method === 'PUT') { settings = { ...settings, ...JSON.parse(init.body) }; return json(settings); }
      return json(settings);
    }
    if (path === 'api/areas') {
      return json([
        { id: 'wohnzimmer', name: 'Wohnzimmer', entities: ['light.wohnzimmer', 'light.stehlampe', 'light.shapes_wz', 'light.tv_led', 'light.sofa_led', 'scene.wz_gemuetlich', 'scene.wz_aus', 'media_player.tv', 'cover.wohnzimmer', 'climate.wohnzimmer', 'sensor.wohnzimmer_leistung'] },
        { id: 'schlafzimmer', name: 'Schlafzimmer', entities: ['light.schlafzimmer', 'light.voute_bett', 'light.voute_fenster'] },
        { id: 'buero', name: 'Büro', entities: ['light.buero', 'sensor.buero_temp', 'climate.klima_buero'] },
        { id: 'kueche', name: 'Küche', entities: [] },               // areas no room is linked to yet: the room's drop-down "HA-Bereich" offers them
        { id: 'bad', name: 'Bad', entities: [] },                    // and "🔗 2 Räume heißen wie ein Bereich" links Küche and Bad (roomnameui.js)
        { id: 'flur', name: 'Flur', entities: [] },
        { id: 'kinderzimmer', name: 'Kinderzimmer', entities: [] },
        { id: 'garage', name: 'Garage', entities: [] },
      ]);
    }
    if (path === 'api/entities') {
      walkRadar();
      Object.values(entities).filter((e) => e.group).forEach((g) => {     // a light group (#597): on while one of its lamps is, their mean brightness
        const on = g.group.map((m) => entities[m]).filter((m) => m?.state === 'on');
        Object.assign(g, { state: on.length ? 'on' : 'off', members: g.group, brightness: on.length ? Math.round(on.reduce((a, m) => a + (m.brightness ?? 100), 0) / on.length) : null,
          rgb: on[0]?.rgb ?? null, kel: on[0]?.kel ?? null });
      });
      return json(Object.entries(entities).map(([entity_id, e]) => ({
        entity_id, name: e.name, domain: entity_id.split('.')[0], state: e.state, unit: e.unit ?? null,
        dc: e.dc ?? null, brightness: e.brightness ?? null, rgb: e.rgb ?? null, position: e.position ?? null, fx: e.fx ?? null, fxc: e.fxc ?? null, ct: e.ct ?? null, ch: e.ch ?? null, app: e.app ?? null,
        kel: e.kel ?? null, kmin: e.kmin ?? null, kmax: e.kmax ?? null, dim: e.dim ?? (entity_id.startsWith('light.') ? true : null),
        hvac: e.hvac ?? null, tt: e.tt ?? null, tmin: e.tmin ?? null, tmax: e.tmax ?? null, tstep: e.tstep ?? null, modes: e.modes ?? null,
        bat: e.bat ?? null, ctl: e.ctl ? structuredClone(e.ctl) : null, wx: e.wx ?? null, sun: e.sun ?? null, at: e.at ?? null, run: e.run ?? null,
        ...(e.cid ? { cid: e.cid } : {}), members: e.members ?? null, lc: lastChanged(entity_id, e.state) })));
    }
    if (path === 'api/version') {                       // so that the version pill shows in the demo too; the file checks do not apply to a single file
      return json({ known: true, version: demoVersion(), buildHash: 'demo', short: 'demo', server: { ok: true, files: 0, changed: [], missing: [], extra: [] }, staticFiles: {},
        ...(demoChannel() ? { channel: demoChannel() } : {}) });   // the pill says "Beta" in the beta demo, the window which add-on it shows
    }
    if (path === 'api/channel') return json({ channel: demoChannel() || null, state: null, stable: null });   // the beta demo never pauses
    if (path === 'api/version/remote') return json({ state: 'same', version: demoVersion(), short: 'demo' });   // built from GitHub's newest main
    if (path === 'api/service' && method === 'POST') {
      const { service, entity_id: id, data } = JSON.parse(init.body);
      if (service === 'create_event' && DEMO_CALENDARS.some((c) => c.entity_id === id)) {   // "＋ Termin" of the calendar card (#495)
        const allDay = !!data?.start_date;
        demoNewEvents.push({ s: allDay ? data.start_date : data.start_date_time, e: allDay ? data.end_date : data.end_date_time, allDay, title: data.summary, cal: id });
        return json({ ok: true });
      }
      const e = entities[id];
      if (!e || e.state === 'unavailable') return json({ ok: false }, 502);
      if (e.group) {                                        // a light group (#597): the call goes to its lamps
        e.group.forEach((m) => { const x = entities[m]; if (!x) return; if (service === 'toggle') x.state = e.state === 'on' ? 'off' : 'on'; else x.state = service === 'turn_off' ? 'off' : 'on'; if (data?.brightness_pct != null) x.brightness = data.brightness_pct; });
        return json({ ok: true });
      }
      if (id.startsWith('scene.')) e.state = new Date().toISOString();   // a scene's state is when it was last turned on (#597)
      if (id === 'scene.gute_nacht') {                     // the night scene (#483): every light and the TV off
        Object.keys(entities).filter((k) => (k.startsWith('light.') || k === 'media_player.tv') && entities[k].state !== 'unavailable').forEach((k) => { entities[k].state = 'off'; });
        return json({ ok: true });
      }
      if (id.startsWith('script.') && service === 'turn_on') {  // a script runs a moment (▶ Abläufe shows "läuft …")
        e.state = 'on'; e.at = nowS(); setTimeout(() => { e.state = 'off'; }, 3000);
        return json({ ok: true });
      }
      if (id.startsWith('scene.') && demoScenes[e.cid]) { sceneShow(demoScenes[e.cid]); return json({ ok: true }); }   // a scene of the editor (#549)
      if (id.startsWith('scene.')) {                      // demo scenes: switch the living room lights
        const wz = ['light.wohnzimmer', 'light.stehlampe', 'light.shapes_wz'];
        wz.forEach((l) => { if (id.endsWith('_aus')) entities[l].state = 'off'; else { entities[l].state = 'on'; entities[l].rgb = [255, 170, 90]; } });
        return json({ ok: true });
      }
      if (service === 'turn_on' && data?.effect) e.fxc = data.effect;
      if (service === 'toggle') e.state = id.startsWith('cover.') ? (e.state === 'open' ? 'closed' : 'open') : e.state === 'on' ? 'off' : 'on';   // a favourite (#471)
      if (service === 'toggle' && id.startsWith('cover.')) e.position = e.state === 'open' ? 100 : 0;
      if (service === 'turn_on') {
        e.state = 'on'; if (data?.brightness_pct != null) e.brightness = data.brightness_pct;
        if (data?.rgb_color) { e.rgb = data.rgb_color; e.kel = null; }
        if (data?.color_temp_kelvin) { e.rgb = kelvinRgbDemo(data.color_temp_kelvin); e.kel = data.color_temp_kelvin; }   // the white tone in Kelvin (#564)
      }
      if (service === 'trigger' && id.startsWith('automation.')) { e.at = nowS(); return json({ ok: true }); }   // ▶ run it now (#564)
      if (service === 'set_cover_position') { e.position = data.position; e.state = data.position > 0 ? 'open' : 'closed'; }
      if (service === 'open_cover') { e.state = 'open'; e.position = 100; }
      if (service === 'close_cover') { e.state = 'closed'; e.position = 0; }
      if (service === 'turn_off') e.state = 'off';
      const hvacNow = () => ({ off: 'off', dry: 'drying', fan_only: 'fan' }[e.state]                  // what a thermostat does now; an air conditioner also cools
        || (e.ct > e.tt && (e.state === 'cool' || (e.state !== 'heat' && e.modes?.includes('cool'))) ? 'cooling' : e.state !== 'cool' && e.ct < e.tt ? 'heating' : 'idle'));
      if (service === 'set_temperature') { e.tt = data.temperature; e.hvac = hvacNow(); }
      if (service === 'set_hvac_mode') { e.state = data.hvac_mode; e.hvac = hvacNow(); }
      const c = e.ctl || (e.ctl = {});                          // #406: music, vacuum, fan, alarm, choice list, presets
      if (id.startsWith('media_player.') && service === 'turn_on') e.state = 'paused';
      if (service === 'media_play_pause') e.state = e.state === 'playing' ? 'paused' : 'playing';
      if (service === 'media_pause') e.state = 'paused';                // "Alles stopp" (#490)
      if (service === 'media_stop') e.state = 'idle';
      if (service === 'media_next_track' || service === 'media_previous_track') {
        const songs = ['Sommerregen', 'Abendlicht', 'Nordwind', 'Kaffee am Morgen'], i = songs.indexOf(c.title);
        c.title = songs[(Math.max(0, i) + (service === 'media_next_track' ? 1 : songs.length - 1)) % songs.length]; e.state = 'playing';
      }
      if (service === 'play_media') {                       // a radio station of ⚙ (#490)
        const st = (settings.radioStations || []).find((x) => x.url === data.media_content_id);
        e.state = 'playing'; c.title = st?.name || 'Radio'; c.artist = '';
      }
      if (service === 'join') {                             // rooms together (#490): the others play what the leader plays
        const grp = [id, ...data.group_members];
        grp.forEach((m) => { const x = entities[m]; if (!x) return; x.ctl = { ...(x.ctl || {}), grp }; if (m !== id) { x.state = e.state; x.ctl.title = c.title; x.ctl.artist = c.artist; } });
      }
      if (service === 'unjoin' && c.grp) {
        const rest = c.grp.filter((m) => m !== id);
        rest.forEach((m) => { if (entities[m]?.ctl) entities[m].ctl.grp = rest.length > 1 ? rest : null; });
        c.grp = null; e.state = 'paused';
      }
      if (service === 'volume_set') c.vol = Math.round(data.volume_level * 100);
      if (service === 'volume_mute') c.muted = data.is_volume_muted;
      if (service === 'select_source') c.source = data.source;
      if (service === 'start') e.state = 'cleaning';
      if (service === 'pause') e.state = 'paused';
      if (service === 'stop') e.state = 'idle';
      if (service === 'return_to_base') { e.state = 'returning'; setTimeout(() => { if (e.state === 'returning') e.state = 'docked'; }, 4000); }
      if (service === 'set_fan_speed') c.speed = data.fan_speed;
      if (service === 'set_percentage') { c.pct = data.percentage; e.state = data.percentage > 0 ? 'on' : 'off'; }
      if (service === 'oscillate') c.osc = data.oscillating;
      if (service === 'set_preset_mode') c.preset = data.preset_mode;
      if (service === 'set_fan_mode') c.fan = data.fan_mode;
      if (service.startsWith('alarm_arm_')) e.state = `armed_${service.slice(10)}`;
      if (service === 'alarm_disarm') { if (data?.code !== '1234') return json({ ok: false }, 502); e.state = 'disarmed'; }   // the demo's code
      if (service === 'select_option') e.state = data.option;
      if (service === 'lock' || service === 'unlock') e.state = `${service}ed`;
      return json({ ok: true });
    }
    if (path === 'api/notify') {                         // the message on alarm (#414): shown in the demo too, kept only in this tab, never sent
      if (method === 'PUT') {
        const b = JSON.parse(init.body || '{}'), keep = (k) => (typeof b[k] === 'string' && b[k].trim() ? b[k].trim() : notify[k]);
        const list = (v) => (Array.isArray(v) ? v : String(v || '').split(/[\s,;|]+/)).filter(Boolean);
        Object.assign(notify, b, { apikey: keep('apikey'), tgkey: keep('tgkey'), bottoken: keep('bottoken'), botChats: Array.isArray(b.botChats) ? b.botChats : notify.botChats, services: list(b.services ?? notify.services),
          entities: list(b.entities ?? notify.entities).filter((e) => /^notify\.[a-z0-9_]+$/.test(e)),
          tgUsers: list(b.tgUsers ?? notify.tgUsers).map((u) => (/^[@+]/.test(u) ? u : `@${u}`)) });
      }
      const n = notify, ready = !n.on ? 'off' : n.via === 'ha' ? (n.services.length || n.entities.length ? null : 'service')
        : n.via === 'telegram' ? (n.tgMode === 'group' ? (n.tgkey ? null : 'tgkey') : (n.tgUsers.length ? null : 'tguser'))
        : n.via === 'tgbot' ? (!n.bottoken ? 'bottoken' : n.botChats.length ? null : 'botchat')
        : !n.phone ? 'phone' : n.apikey ? null : 'apikey';
      return json({ on: n.on, kinds: n.kinds, via: n.via, phone: n.phone, services: n.services, entities: n.entities,
        available: [{ id: 'mobile_app_handy', name: 'mobile_app_handy', origin: 'app', platform: '' },     // where each one comes from (#460)
          { id: 'notify.telegram_bot_familie', name: 'Familien-Chat', origin: 'integration', platform: 'telegram_bot' },
          { id: 'telegram_familie', name: 'telegram_familie', origin: 'yaml', platform: '' }, { id: 'whatsapp', name: 'whatsapp', origin: 'yaml', platform: '' }],
        tgMode: n.tgMode, tgUsers: n.tgUsers, clear: n.clear, hasKey: !!n.apikey, hasTgKey: !!n.tgkey, hasBot: !!n.bottoken, botChats: n.botChats, plan: n.plan, camera: n.camera, botName: n.botName || '', ready });
    }
    if (path === 'api/guard') {
      if (method === 'PUT') {
        const b = JSON.parse(init.body || '{}');
        ['sensors', 'actions', 'offline', 'notify', 'report', 'delay'].forEach((k) => { if (k in b) guard.cfg[k] = b[k]; });
        if (/^[0-9]{4,8}$/.test(b.code || '')) guard.cfg.code = b.code;
      }
      const { code, ...pub } = guard.cfg, ready = !pub.sensors.length ? 'sensors' : code ? null : 'code';
      const cfg = { ...pub, hasCode: !!code };
      // ?wand=1 shows it as on a wall tablet (a user who may not edit): the lock screen instead of the strip (#460)
      const wall = new URLSearchParams(location.search).has('wand');
      return json(method === 'PUT' ? { cfg, ready } : { view: guardView(), ready, sensors: pub.sensors, delay: pub.delay, locked: false, canEdit: !wall, cfg });
    }
    if (path === 'api/guard/arm' || path === 'api/guard/disarm') {
      const b = JSON.parse(init.body || '{}'), now = Date.now() / 1000;
      if (b.code !== guard.cfg.code) return json({ error: 'code', left: 4 }, 403);
      if (path.endsWith('/arm') && guard.st.phase === 'off') guard.st = { phase: guard.cfg.delay ? 'arming' : 'armed', since: now, due: now + guard.cfg.delay, by: 'demo', what: null };
      if (path.endsWith('/disarm')) { guard.st = { phase: 'off', since: now, due: 0, by: 'demo', what: null }; guard.armedAt = 0; entities['binary_sensor.tuer_buero'].state = 'off'; }
      if (guard.st.phase === 'armed') guard.armedAt = now;
      return json({ view: guardView() });
    }
    if (path === 'api/rules') {                              // the heating rules and routines (#546): kept in this tab
      if (method === 'PUT') {
        const b = JSON.parse(init.body || '{}');
        if (b.heat) rulesDemo.heat = b.heat;
        if (b.sun) Object.assign(sunDemo, b.sun);                               // ☀ Sonnenschutz
        if (b.vac) Object.assign(vacDemo, b.vac);                               // 🏠 Urlaubs-Licht
        if (Array.isArray(b.days)) rulesDemo.days = b.days;                    // 📅 Besondere Tage (the add-on cleans them, specialdays.py)
        if (Array.isArray(b.flows)) return json({ ...rulesAnswer(), flows: (rulesDemo.flows = b.flows), haSync: haSyncDemo() });
      }
      return json(rulesAnswer());
    }
    if (path === 'api/rules/trace') return json(traceAnswer());   // 🩺 Protokoll (#579)
    if (path === 'api/rules/room' && method === 'POST') {
      const b = JSON.parse(init.body || '{}'), t = nowS();
      if (b.act === 'boost') rulesDemo.boost[b.room] = rulesDemo.boost[b.room] > t ? 0 : t + rulesDemo.heat.boost.minutes * 60;
      if (b.act === 'skip') rulesDemo.skip[b.room] = true;
      if (b.act === 'pause' || b.act === 'more' || b.act === 'resume') {                          // ⏸️ Heizplan aussetzen
        const c = pauseChoices(rulesDemo.heat, b.room, new Date()).find((x) => x.k === b.for);
        if (b.act === 'pause' && c) { rulesDemo.pause[b.room] = Math.round(c.until / 1000); delete rulesDemo.boost[b.room]; }
        if (b.act === 'more' && rulesDemo.pause[b.room] > t) rulesDemo.pause[b.room] += 15 * 60;
        if (b.act === 'resume') delete rulesDemo.pause[b.room];
        if (b.act === 'pause' && !c) return json({ error: 'not offered' }, 400);
        return json({ ok: true });
      }
      const heatOn = b.act === 'skip' || rulesDemo.boost[b.room] > t;
      if (b.room === 'main/r1') { entities['climate.wohnzimmer'].state = heatOn || !entities['binary_sensor.fenster_wohnzimmer'] || entities['binary_sensor.fenster_wohnzimmer'].state !== 'on' ? 'heat' : 'off'; entities['climate.wohnzimmer'].hvac = entities['climate.wohnzimmer'].state === 'heat' ? 'heating' : 'off'; }
      rulesDemo.log.push({ t, src: 'heat', ent: 'climate.wohnzimmer', act: b.act === 'boost' && heatOn ? 'temp' : 'mode', v: b.act === 'boost' && heatOn ? rulesDemo.heat.boost.temp : 'heat', why: b.act === 'boost' ? 'boost' : 'back', room: b.room });
      return json({ ok: true });
    }
    if (path === 'api/rules/run' && method === 'POST') {
      const b = JSON.parse(init.body || '{}'), f = rulesDemo.flows.find((x) => x.id === b.flow), t = nowS();
      if (!f) return json({ error: 'no such routine' }, 404);
      if (f.ha && !b.test) {                                 // Home Assistant runs it: its automation ran just now
        const e = Object.keys(entities).find((x) => entities[x].cid === `fp3d_${f.id.slice(2)}_${b.lane}`);
        if (e) entities[e].at = t;
        return json({ ok: !!e });
      }
      rulesDemo.log.push({ t, src: 'flow', id: f.id, name: f.name, lane: b.lane, act: 'start', ent: '', test: !!b.test });
      return json({ ok: true });
    }
    if (path === 'api/related') return json(relatedDemo(new URL(url, location.href).searchParams.get('entity') || ''));
    if (path === 'api/automations') return json(autosDemo());
    if (path === 'api/uses') return json({ uses: Object.fromEntries(autosDemo().rows.map((r) => [r.entity, r.uses])) });   // what the automations use: the building at the top (5.5.0, buildingscope.js)
    if (path === 'api/train') return json({ rows: DEMO_TRAIN.rows, source: 'dbf', error: '', at: Math.round(Date.now() / 1000) });   // 🚆 (#550)
    if (path === 'api/scenes/try' && method === 'POST') { sceneShow(JSON.parse(init.body || '{}')); return json({ ok: true }); }
    if (path.startsWith('api/scenes/')) {                     // the scene editor (#549): kept in this tab, as Home Assistant would keep it
      let cid = decodeURIComponent(path.slice('api/scenes/'.length));
      if (method === 'GET') return demoScenes[cid] ? json({ id: cid, ours: cid.startsWith('fp3d_'), scene: structuredClone(demoScenes[cid]), kept: 0 }) : json({ error: 'not found' }, 404);
      if (method === 'DELETE') {                              // also one made in Home Assistant (#564), kept for "↶ Wiederherstellen"
        if (!demoScenes[cid]) return json({ error: 'yaml' }, 404);
        const ent = Object.keys(entities).find((e) => entities[e].cid === cid);
        demoBackups[`scene/${cid}`] = { m: demoScenes[cid], ent, e: ent && entities[ent] };
        delete demoScenes[cid];
        if (ent) delete entities[ent];
        return json({ ok: true });
      }
      if (cid === 'new') cid = `fp3d_s${Math.random().toString(16).slice(2, 10)}`;
      else if (!demoScenes[cid]) return json({ error: 'yaml' }, 404);
      const m = JSON.parse(init.body || '{}');
      if (!m.name || !Object.keys(m.ents || {}).length) return json({ error: 'a name and at least one device expected' }, 400);
      demoScenes[cid] = m;
      const e = Object.keys(entities).find((x) => entities[x].cid === cid) || `scene.${slug(m.name)}`;
      entities[e] = { name: m.name, state: 'unknown', cid, members: Object.keys(m.ents) };
      return json({ ok: true, id: cid, entity: e, missing: false });
    }
    if (path.startsWith('api/automations/') && method === 'DELETE') {   // an automation of Home Assistant deleted (#564)
      const cid = decodeURIComponent(path.slice('api/automations/'.length)), ent = Object.keys(entities).find((e) => e.startsWith('automation.') && entities[e].cid === cid);
      if (!ent || cid.startsWith('fp3d_')) return json({ error: ent ? 'routine' : 'yaml' }, ent ? 403 : 404);
      demoBackups[`automation/${cid}`] = { ent, e: entities[ent] };
      delete entities[ent];
      return json({ ok: true });
    }
    if (path === 'api/ha-restore' && method === 'POST') {    // "↶ Wiederherstellen" (#564)
      const b = JSON.parse(init.body || '{}'), kept = demoBackups[`${b.kind}/${b.id}`];
      if (!kept) return json({ error: 'no backup' }, 404);
      if (b.kind === 'scene') demoScenes[b.id] = kept.m;
      if (kept.ent) entities[kept.ent] = kept.e;
      delete demoBackups[`${b.kind}/${b.id}`];
      return json({ ok: true });
    }
    if (path === 'api/batteries') return json(batteryOf);
    if (path === 'api/signals') return json(signalDemo);                // 📡 Funk-Karte (5.17.0)
    if (path === 'api/signals/on' && method === 'POST') return json(signalsOnDemo(JSON.parse(init.body || '{}').entities));   // 📡 Alle einschalten (5.28.2)
    if (path === 'api/log') return json(logAnswer(new URL(url, location.href).searchParams));   // 📜 Protokoll
    if (path === 'api/timeline') {
      return json({ days: recordedDays().map((day) => ({ day, size: JSON.stringify(recordedDay(day).lines).length })), on: true, keepDays: 7, recording: true,
        ha: true, folder: 'addon_configs/…_floorplan3d/timeline' });
    }
    if (path.startsWith('api/timeline/')) {
      const day = path.slice('api/timeline/'.length);
      if (!recordedDays().includes(day)) return json({ error: 'not recorded' }, 404);
      const rec = recordedDay(day);
      if (/[?&]download=/.test(url)) return file(rec.lines.map((l) => JSON.stringify(l)).join('\n') + '\n', `floorplan3d-timeline-${day}.jsonl`, 'application/x-ndjson');
      return json(rec);
    }
    if (path === 'api/backup') {                         // the demo's houses and settings as a backup file of the add-on; restoring one needs the add-on
      if (method === 'POST') return json({ error: ONLY_ADDON }, 501);
      return file(JSON.stringify({ format: 'floorplan3d-backup', version: 1, exported: new Date().toISOString(), houses: houses.map((h) => ({ ...h, layout: layouts[h.id] })),
        settings, backgrounds: {}, models: {} }), 'floorplan3d-backup-demo.json', 'application/json');
    }
    if (path === 'api/import/schema') return json(propertySchema);
    if (path.startsWith('api/import/examples/')) {         // the examples of the import dialog, the AI prompt's lists: the same as in the add-on
      const ex = examples[path.slice('api/import/examples/'.length)];
      return ex ? json(ex) : json({ error: 'unknown example' }, 404);
    }
    if (path === 'api/import') return json({ error: ONLY_ADDON }, 501);   // building a house from JSON is the add-on's (importer.py)
    if (path === 'api/notify/test') return json({ error: 'in der Demo wird nichts gesendet' }, 501);
    if (path === 'api/piccards') {                       // 🖼 Bildkarten fürs Handy (5.33.0): kept only in this tab
      if (method === 'PUT') demoCards = (JSON.parse(init.body || '{}').cards || []).slice(0, 20).map(cleanCard);
      return json({ cards: demoCards, edit: true });
    }
    if (path === 'api/piccards/preview') {               // drawn by the browser (demo/piccard.js), as the add-on draws it with Pillow
      const b = JSON.parse(init.body || '{}'), card = b.card || demoCards.find((c) => c.id === b.id) || demoCards[0];
      const lay = layouts[houses[0].id], states = haLikeStates();
      const place = samplePlace(lay, b.ent);              // also for a routine: {room}, {floor}, {name} as samples (5.34.1)
      const camBlock = (card.blocks || []).find((x) => x.k === 'camera');
      const blob = await renderCard(card, { kind: b.kind || 'water', title: b.title || card.name, text: b.text || '', name: place ? 'Keller Luftfeuchte' : '', place, floors: lay.floors,
        house: houses[0].name, states, lang: /^en/.test(navigator.language) && settings.language === 'auto' ? 'en' : settings.language === 'en' ? 'en' : 'de', now: new Date(), preview: true,
        cameraName: camBlock?.ent ? entities[camBlock.ent]?.name.replace(/^Kamera\s*/, '') : place?.room?.name || '' });
      return new Response(blob, { status: 200, headers: { 'Content-Type': 'image/png' } });
    }
    if (path === 'api/piccards/test') return json({ error: 'in der Demo wird nichts gesendet' }, 501);
    if (path === 'api/notify/tgchats') {                 // 📸 nothing goes to Telegram from the demo; the key typed in the field counts, as in the add-on (5.32.1)
      const typed = String(JSON.parse(init.body || '{}').bottoken || '').trim(), tok = /^[0-9]{5,12}:[A-Za-z0-9_-]{30,64}$/.test(typed) ? typed : notify.bottoken;
      return json(tok ? { bot: '@demo_haus_bot', chats: [{ id: '4711', name: 'Demo' }] } : { error: 'bottoken' }, tok ? 200 : 400);
    }
    if (path === 'api/backgrounds' && method === 'POST') return json({ error: 'Upload ist in der Demo deaktiviert' }, 501);
    if (path === 'api/models') {
      if (method === 'POST') return json({ error: 'Upload ist in der Demo deaktiviert' }, 501);
      return json([]);
    }
    return json({ error: ONLY_ADDON }, 404);
  };
}
